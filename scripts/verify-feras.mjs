// Os vinte golpes das criaturas selvagens: cada um avisa, acerta quem erra, poupa quem
// segue a dica, termina sozinho e desenha todos os quadros, até como primeiro da luta.
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');let checks=0;
const ok=(c,m)=>{assert.ok(c,m);checks++},equal=(a,b,m)=>{assert.equal(JSON.stringify(a),JSON.stringify(b),m);checks++},nada=()=>{};
// Lápis falso que reclama de número inválido: um NaN some calado na tela de verdade.
const lapis=()=>new Proxy({globalAlpha:1},{get:(o,k)=>k in o?o[k]:k==='createImageData'?(w,h)=>({data:new Uint8ClampedArray(w*h*4)}):k==='measureText'?()=>({width:50}):['fillRect','drawImage','translate','scale','clearRect'].includes(k)?(...a)=>{for(const n of a)if(typeof n==='number'&&!Number.isFinite(n))throw Error(k+' com número inválido')}:nada,set:(o,k,v)=>{if(k==='globalAlpha'&&!Number.isFinite(v))throw Error('transparência inválida');o[k]=v;return true}});
const heroi=(idx,x,y)=>({idx,x,y,radius:16,hp:1000,maxHp:1000,dead:false,dano:0,inv:false,invT:0,chip:0,dir:'down',classId:'mage',_dashActive:false,
  takeDmg(a,continuo){if(this.inv||continuo&&this.chip>0)return 0;if(continuo)this.chip=300;else{this.inv=true;this.invT=600}this.dano+=a;this.hp-=a;return a}});
const tela=lapis(),avisos=[];
const ctx={console,W:1056,H:640,gameMode:1,wave:8,difficulty:'medium',player:heroi(0,700,430),player2:null,enemies:[],bossRushMode:false,state:'playing',ctx:tela,capturedPets:{},petBoss:null,currentPet:null,bossMajor:null,
  performance:{now:()=>agora},Image:class{constructor(){this.naturalWidth=896}decode(){return Promise.resolve()}},document:{createElement:()=>({getContext:()=>lapis()}),getElementById:()=>({style:{},classList:{add:nada,remove:nada},textContent:''})},
  MXWorld:{arena:'castle',w:1168,h:711,elapsed:9,bounds:{l:56,r:1112,t:205,b:667},cfg:{particles:true,flash:true,shake:true}},MXCamera:{x:200,y:150,z:1},MXView:{w:854,h:480},
  campaignStatusEffects:{updateFrozen(b,dt){b.frozenTimer-=dt*1000;b.frozen=b.frozenTimer>0}},spawnParts:nada,spawnLevelUpNotice:(x,y,t)=>avisos.push(t),triggerScreenShake:nada,DIFF:{medium:{bossHp:1}},Audio:{reforged:nada},
  MXBodyFx:{paint:(b,c,t,d)=>d(c),tonto:nada},MXAnimation:{draw:()=>true},SaveSystem:{readText:()=>'',writeText:nada,readJson:()=>null},
  clampCampaignEntity(p,m=0){const b=ctx.MXWorld.bounds,k=Math.max(0,Math.max(p.radius||0,m)-16);p.x=Math.max(b.l+k,Math.min(b.r-k,p.x));p.y=Math.max(b.t+k,Math.min(b.b-k,p.y));return p},danoChefe:(c,p,a,q)=>p.takeDmg(a,q)};
let agora=1000;ctx.window=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
// Sorteio com semente: o teste joga sempre as mesmas lutas. SEMENTE=n experimenta outras.
vm.runInContext(`{let s=${Number(process.env.SEMENTE)||7};Math.random=()=>{s=s*16807%2147483647;return s/2147483647}}`,ctx);
for(const f of ['src/rendering/pixel-fx.js','src/animation/familiars.js','src/pets/feras.js','src/pets/feras-fx.js','src/campaign/boss-duels.js','src/animation/duel-fx.js'])vm.runInContext(read(f),ctx,{filename:f});
const companheiros=read('src/pets/companions.js'),defs=companheiros.slice(companheiros.indexOf('const PET_DEFS'),companheiros.indexOf('// Pet state')),classe=companheiros.slice(companheiros.indexOf('class PetWildBoss'),companheiros.indexOf('class PetCompanion'));
vm.runInContext(defs+classe+';globalThis.PET_DEFS=PET_DEFS;globalThis.PetWildBoss=PetWildBoss',ctx);
const {MXFeras:F,MXDuels:D,PET_DEFS,PetWildBoss}=ctx,p=ctx.player,{l,r,t,b}=ctx.MXWorld.bounds,passo=1/60;let fera;

// ── Repertório: cinco feras, quatro golpes cada, nenhum nome ou dica repetido ──
equal(Object.keys(F.ORDEM).sort(),Object.keys(PET_DEFS).sort(),'Falta fera no repertório');
const todos=Object.values(F.ORDEM).flat(),campo=k=>todos.map(n=>F.GOLPES[n][k]);equal(todos.length,20,'São vinte golpes');
for(const l of Object.values(F.ORDEM))equal(l.length,4,'Cada fera tem quatro golpes');
for(const k of ['nome','dica','texto'])ok(new Set(campo(k)).size===20&&campo(k).every(v=>v.length>5),`Há ${k} repetido ou vazio`);
ok(campo('dica').every(d=>d===d.toUpperCase()&&d.length<=40),'A dica precisa caber na faixa do celular');
const regras=todos.map(n=>String(F.GOLPES[n].faz));ok(new Set(regras).size===20,'Dois golpes usam a mesma regra');
for(const [id,d] of Object.entries(PET_DEFS)){equal(d.bossSpecial,F.nomes(id)[0],`A ficha de ${id} cita um golpe que não abre a luta`);equal(D.names(id),F.nomes(id),'O motor dos duelos e as feras discordam');equal(F.ficha(id).length,4,'Ficha incompleta')}
const chefes=[...read('src/campaign/boss-duels.js').matchAll(/'([^']+)'/g)].map(m=>m[1]);ok(campo('nome').every(n=>!chefes.includes(n)),'Um golpe de fera tem nome de golpe de chefe');

const desenha=()=>{F.under(tela,fera,agora);for(const e of F.ents(tela,agora)){ok(Number.isFinite(e.y),'Peça sem lugar na fila');e.fn()}F.over(tela,agora);ctx.MXFamiliars.wild(tela,fera);ctx.MXDuelFX.hud(tela,fera,320,86)};
const anda=(seg,quadro=nada,pinta=true)=>{for(let q=0;q<seg-1e-9;q+=passo){agora+=passo*1000;for(const h of [p,ctx.player2])if(h){h.invT=Math.max(0,h.invT-passo*1000);if(!h.invT)h.inv=false;h.chip=Math.max(0,h.chip-passo*1000);if(h.frozen&&(h.frozenTimer-=passo*1000)<=0)h.frozen=false}
  if(quadro()===false)return;fera.update(passo,p.x,p.y);ctx.clampCampaignEntity(fera,fera.radius);if(pinta)desenha();ok(Number.isFinite(fera.x+fera.y+p.x+p.y)&&p.x>=l&&p.x<=r&&p.y>=t&&p.y<=b,'Alguém saiu da arena em '+F.atual(fera)?.golpe)}};
const luta=(nome,{furia=false,dx=170,dy=30,x=560,y=420}={})=>{const id=F.GOLPES[nome].fera;fera=ctx.petBoss=new PetWildBoss(id,8);fera.introTimer=0;fera.x=x;fera.y=y;if(furia)fera.hp=fera.maxHp*.3;fera._forca=nome;
  Object.assign(p,{x:x+dx,y:y+dy,hp:1000,dano:0,inv:false,invT:0,chip:0,dead:false,frozen:false,slowed:false,_dashActive:false});anda(1.05,()=>!F.atual(fera));return F.atual(fera)};
const ate=(cond,seg=16,quadro=nada)=>{let n=0;while(!cond()&&n++<seg*60)anda(passo,quadro);ok(cond(),'Não aconteceu: '+cond)};

// ── Cada golpe, calmo e em fúria, com o herói parado e com ele rodando pela arena ──
const relatorio=[];
for(const nome of todos)for(const furia of [false,true]){
  const c=luta(nome,{furia});equal(c?.golpe,nome,`${nome} não começou`);equal([c.furia,c.name],[furia,F.GOLPES[nome].nome],`${nome} começou errado`);desenha();
  let primeiro=0;const seg=()=>{if(p.dano&&!primeiro)primeiro=c.time};
  while(!c.fim&&c.time<19000)anda(passo,seg);ok(c.fim,`${nome} não termina`);const parado=p.dano;
  ok(D.current(fera)===c&&c.last<=c.time,`${nome} não abre a guarda`);ok(D.counter(fera,p)&&!D.counter(fera,p),`${nome} sem contra-ataque único`);
  if(nome!=='estatua'&&nome!=='sombra'&&nome!=='bola')ok(parado>0,`${nome} não acerta quem fica parado${furia?' em fúria':''}`);
  if(primeiro)ok(primeiro>=560,`${nome} machuca sem aviso: ${primeiro}`);ok(parado<330,`${nome} tira dano demais de quem fica parado: ${parado}`);
  anda(2.7);ok(!F.atual(fera)||F.atual(fera)!==c,`${nome} não devolve a fera`);
  luta(nome,{furia,dx:-190,dy:-60});const d=F.atual(fera);let k=0;while(!d.fim&&d.time<19000)anda(passo,()=>{k+=passo;p.x+=Math.cos(k*1.1)*190*passo;p.y+=Math.sin(k*1.7)*150*passo;ctx.clampCampaignEntity(p,16)});ok(d.fim,`${nome} trava com o herói correndo`);
  relatorio.push(`${nome}${furia?'!':''} ${(c.last/1000).toFixed(1)}s ${Math.round(parado)}`);
}

// ── Quem segue a dica sai ileso ──
const foge=(nome,mexe,{furia=false,...o}={})=>{const c=luta(nome,{furia,...o});while(!c.fim&&c.time<19000)anda(passo,()=>mexe(c),false);return [c,p.dano]};
const VEL=125,vai=(x,y,v=VEL)=>{const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);if(d>2){const n=Math.min(d,v*passo);p.x+=dx/d*n;p.y+=dy/d*n;ctx.clampCampaignEntity(p,16)}};
{const [,d]=foge('memoria',c=>{const k=c.time>c.T1-300?c.ordem[Math.min(c.feitos,c.ordem.length-1)]:c.ordem[0],q=[0,1,2].find(i=>i!==k&&i!==c.ordem[c.feitos+1])??[0,1,2].find(i=>i!==k),a=c.base+q*Math.PI*2/3;vai(c.cx+Math.cos(a)*70,c.cy+Math.sin(a)*70*.72-10)});equal(d,0,'Decorar a ordem não salva')}
{const [,d]=foge('lava',c=>{const [w,h]=F.GOLPES.lava.CEL,i=Math.floor((p.x-c.x0)/w),j=Math.floor((p.y+10-c.y0)/h);if(c.feitos>=c.n)return;let m=null,e=1e9;for(let a=0;a<9;a++)for(let z=0;z<7;z++)if(!F.GOLPES.lava.quente(c,c.feitos,a,z)){const q=Math.hypot(a-i,z-j);if(q<e){e=q;m=[a,z]}}vai(c.x0+(m[0]+.5)*w,c.y0+(m[1]+.5)*h-10)});equal(d,0,'A pedra fria não salva')}
{const [c,d]=foge('pararaios',c=>{const q=c.penas[0];vai(q.x,q.y-10)});equal(d,0,'A pena não segura o raio');ok(c.tonto&&fera.hp<fera.maxHp,'O raio não volta na águia')}
{const [,d]=foge('olho',c=>vai(c.ox,c.oy-10));equal(d,0,'O olho da tempestade não protege')}
{const [,d]=foge('oito',c=>vai(c.cx+c.A*.62*c.lado*-1,c.cy-10));equal(d,0,'O meio do laço não é seguro')}
{const [,d]=foge('estatua',c=>{if(c.fase==='costas'&&c.ms<900)vai(p.x+(c.vez%2?-60:60),p.y)});equal(d,0,'Ficar parado na hora certa não salva')}
{const [,d]=foge('estatua',()=>vai(p.x+(p.x>900?-400:400),p.y));ok(d>0&&avisos.includes('MEXEU!'),'Quem se mexe na frente dela sai ileso')}
{const [c,d]=foge('bola',()=>{const a=Math.atan2(p.y-fera.y-26,p.x-fera.x)+.5;vai(fera.x+Math.cos(a)*102,fera.y+26+Math.sin(a)*78)});ok(c.tonto&&d===0,'Dar a volta na loba não joga a bola nela')}
{const [,d]=foge('sombra',c=>{const a=c.time*.0006;vai(560+Math.cos(a)*240,430+Math.sin(a)*150)});equal(d,0,'Andar em volta larga não escapa da sombra');const [,e]=foge('sombra',c=>vai(c.time%1500<750?500:760,430));ok(e>0,'Voltar pelo mesmo caminho deveria doer')}
{const [,d]=foge('relogio',c=>{const a=c.maos[0].a-Math.PI*.5*1;let m=0,e=-1;for(let i=0;i<48;i++){const z=i*Math.PI/24,q=Math.min(...c.maos.map(h=>Math.abs(F.util.volta(z-h.a))))-Math.abs(F.util.volta(z-Math.atan2((p.y+10-c.cy)/.72,p.x-c.cx)))*.55;if(q>e||i===0){e=q;m=z}}vai(c.cx+Math.cos(m)*96,c.cy+Math.sin(m)*96*.72-10)});ok(d<=30,'Andar com os ponteiros não ajuda: '+d)}
{const [c]=foge('escudo',c=>{const q=Math.atan2((p.y-fera.y-26)/.72,p.x-fera.x),a=Math.abs(F.util.volta(q-c.a))<2?q+.6:q;vai(fera.x+Math.cos(a)*108,fera.y+26+Math.sin(a)*108*.72);const h=fera.hp;fera._lastDamageOwner=p;if(c.fase==='marcha')fera.takeDmg(4);if(c.fase==='marcha'&&Math.abs(F.util.volta(Math.atan2((p.y-fera.y-26)/.72,p.x-fera.x)-c.a))<1)ok(h-fera.hp<1,'O escudo não apara pela frente')});ok(c.tonto,'Bater pelas costas não quebra o escudo')}
{luta('escudo');anda(1);const h=fera.hp;fera._lastDamageOwner=p;fera.takeDmg(100);ok(Math.abs(h-fera.hp-10)<.01,'O escudo deveria aparar nove décimos')}
{const [,d]=foge('sol',c=>{if(c.fase!=='carga')return;const q=c.colunas.filter(o=>o.racha<2).sort((x,y)=>Math.hypot(x.x-p.x,x.y-p.y)-Math.hypot(y.x-p.x,y.y-p.y))[0],a=Math.atan2((q.y-fera.y-36)/.72,q.x-fera.x);vai(q.x+Math.cos(a)*34,q.y+Math.sin(a)*34*.72-10)});equal(d,0,'A sombra da coluna não protege')}
{const [c,d]=foge('selos',c=>{const q=c.selos.filter(o=>!o.em).sort((x,y)=>Math.hypot(x.x-p.x,x.y-p.y)-Math.hypot(y.x-p.x,y.y-p.y))[0];if(q)vai(q.x,q.y-10)});ok(c.tonto&&d<40,'Pisar nos selos não cala o rugido')}
{const [,d]=foge('luas',c=>{const q=c.grupos[0].l.find(o=>o.est==='mira');if(q){const s=1;p.x+=-q.dy*VEL*passo*s;p.y+=q.dx*VEL*passo*s*.72}});ok(d<=60,'Sair da linha da lua não adianta: '+d)}
{const [,d]=foge('floco',c=>{const f=c.flocos.at(-1);if(f&&f.ms<200){const a0=c.feitos%2?0:Math.PI/6,X=p.x-f.x,Y=(p.y+10-f.y)/.72,k=Math.round((Math.atan2(Y,X)-a0-(c.feitos%2?Math.PI/6:0))/(Math.PI/3)),a=(c.feitos%2?Math.PI/6:0)+k*Math.PI/3;vai(f.x+Math.cos(a)*185,f.y+Math.sin(a)*185*.72-10)}});ok(d<=30,'Entre os braços do floco não há abrigo: '+d)}

// ── Pausa, gelo, captura e cooperativo ──
for(const nome of todos){const c=luta(nome);anda(.7);const antes=[c.time,p.dano,fera.x];for(let i=0;i<20;i++){fera.update(0,p.x,p.y);desenha()}equal([c.time,p.dano,fera.x],antes,`${nome} anda com o jogo pausado`);
  fera.frozen=true;fera.frozenTimer=400;const T=c.time;anda(.3);equal(c.time,T,`${nome} anda congelado`);anda(.3);ok(c.time>T,`${nome} não volta do gelo`)}
// Postura rompida corta o golpe no meio, sem dar dano extra de tontura.
for(const nome of todos){const c=luta(nome);anda(.9);if(c.oculto||c.fim)continue;fera._rvBroken=ctx.MXWorld.elapsed+1;anda(.1);ok(c.fim&&!c.tonto,`${nome} não é cortado pela postura rompida`);fera._rvBroken=0;anda(2.6);ok(F.atual(fera)!==c,`${nome} não se recupera da quebra`)}
{luta('buscar');const s=F.estado(fera);ate(()=>s.fogo.length>8);fera.takeDmg(1e6);fera.update(passo,p.x,p.y);ok(fera.tamed&&!F.atual(fera),'A fera domada continua atacando');desenha();ctx.petBoss=null;equal(F.ents(tela,agora),[],'Sobrou peça depois da luta');F.over(tela,agora);checks++}
ctx.gameMode=2;for(const nome of todos){ctx.player2=heroi(1,430,470);const c=luta(nome,{furia:true});while(!c.fim&&c.time<19000)anda(passo);ok(c.fim,`${nome} trava com dois heróis`);p.dead=true;const e=luta(nome);p.dead=true;while(e&&!e.fim&&e.time<19000){anda(passo);p.dead=true}ok(!e||e.fim,`${nome} trava com um herói caído`)}ctx.gameMode=1;ctx.player2=null;p.dead=false;
ctx.MXWorld.cfg.motion=true;for(const nome of todos){const c=luta(nome);while(!c.fim&&c.time<19000)anda(passo);ok(c.fim,`${nome} trava com movimento reduzido`)}ctx.MXWorld.cfg.motion=false;
// Perto dos cantos nenhum golpe sai da arena nem trava.
for(const nome of todos)for(const [x,y] of [[130,280],[1040,600]]){const c=luta(nome,{x,y,dx:x<500?-60:60,dy:y<400?-50:50,furia:true});while(!c.fim&&c.time<19000)anda(passo);ok(c.fim,`${nome} trava no canto`)}
// ── A luta sorteia sem repetir e abre com o golpe da ficha ──
for(const id of Object.keys(PET_DEFS)){fera=ctx.petBoss=new PetWildBoss(id,8);fera.introTimer=0;Object.assign(p,{x:660,y:430,hp:1e6,maxHp:1e6,dead:false});fera.x=520;fera.y=430;const vistos=[];let ultimo=null;for(let i=0;i<60*75&&vistos.length<9;i++){anda(passo,nada,false);const c=F.atual(fera);if(c&&c!==ultimo){ultimo=c;vistos.push(c.golpe)}}p.maxHp=1000;
  equal(vistos[0],F.ORDEM[id][0],`${id} não abre com o golpe da ficha`);ok(vistos.every((v,i)=>v!==vistos[i-1]),`${id} repete golpe em seguida: ${vistos}`);ok(new Set(vistos.slice(0,4)).size===4,`${id} repete antes de mostrar os quatro golpes: ${vistos}`)}
if(process.argv.includes('--tempos'))console.log(relatorio.join('\n'));
console.log(`Feras: ${checks} verificações ok.`);
