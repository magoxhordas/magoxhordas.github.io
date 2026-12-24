// Lobo Branco (onda 14 e Modo Chefão): roda a classe de verdade sem tela e confere o que o jogador
// sente. Todo golpe avisa antes, a esquiva resolve, a transformação cura um quarto e ninguém pula fase.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root=path.resolve(import.meta.dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
let checks=0;
const ok=(c,m)=>{assert.ok(c,m);checks++;},equal=(a,b,m)=>{assert.equal(JSON.stringify(a),JSON.stringify(b),m);checks++;};
const nada=()=>{};
/* Mesma regra do jogo: golpe comum deixa invencível por 600 ms e golpe contínuo, por 300 ms. */
const heroi=(idx,x,y)=>({idx,x,y,radius:16,hp:1000,maxHp:1000,dead:false,dano:0,golpes:0,inv:false,invT:0,chip:0,
  takeDmg(a,continuo){if(this.inv||continuo&&this.chip>0)return;if(continuo)this.chip=300;else{this.inv=true;this.invT=600}this.dano+=a;this.golpes++}});
const avisos=[],saque=[];
const ctx={console,W:640,H:480,gameMode:1,wave:14,difficulty:'medium',player:heroi(0,700,430),player2:null,enemies:[],bossMajor:null,bossRushMode:false,state:'playing',
  performance:{now:()=>1000},Image:class{},MXWorld:{arena:'snow',w:1168,h:711,bounds:{l:56,r:1112,t:205,b:667},cfg:{}},
  campaignStatusEffects:{updateFrozen(b,dt){b.frozenTimer-=dt*1000;b.frozen=b.frozenTimer>0}},spawnParts:nada,spawnLevelUpNotice:(x,y,t)=>avisos.push(t),triggerScreenShake:nada,drawHPBar:nada,pagarAmeacaDoChefe:nada,
  clampCampaignEntity(p){const b=ctx.MXWorld.bounds;p.x=Math.max(b.l,Math.min(b.r,p.x));p.y=Math.max(b.t,Math.min(b.b,p.y));return p},danoChefe:(c,p,a,q)=>p.takeDmg(a,q)};
ctx.window=ctx;ctx.globalThis=ctx;ctx.campaignSharedPlayers=()=>[ctx.player,ctx.player2].filter(Boolean);
vm.createContext(ctx);
for(const f of ['src/rendering/limbs.js','src/bosses/kraken.js','src/bosses/white-wolf-frames.js','src/bosses/white-wolf.js','src/campaign/campaign-objectives.js'])vm.runInContext(read(f),ctx,{filename:f});
const {MXLobo,BossWhiteWolf,MXLoboFolhas,CampaignObjectives}=ctx,{CFG}=MXLobo,p=ctx.player,{l,r,t,b}=ctx.MXWorld.bounds;
ctx.MXKraken.espolio=(q,id)=>saque.push(id);
const passo=1/60;let lobo;
const passa=(seg,quadro=nada)=>{for(let q=0;q<seg-1e-9;q+=passo){for(const h of ctx.campaignSharedPlayers()){h.invT=Math.max(0,h.invT-passo*1000);if(!h.invT)h.inv=false;h.chip=Math.max(0,h.chip-passo*1000)}
  if(!lobo.dead)lobo.update(passo,p.x,p.y);MXLobo.tick(passo);quadro();
  ok(Number.isFinite(lobo.x+lobo.y+lobo.z)&&lobo.x>=l&&lobo.x<=r&&lobo.y>=t&&lobo.y<=b,'O lobo saiu da arena em '+lobo.est)}};
const arma=(q,fera,dx,dy=0,sede=false)=>{ // luta nova com um golpe só
  MXLobo.reset();lobo=ctx.bossMajor=new BossWhiteWolf(14);lobo.fera=lobo.phase2=fera;if(fera)lobo.hp=lobo.maxHp*.6;lobo.x=560;lobo.y=430;
  Object.assign(p,{x:560+dx,y:430+dy,hp:sede?300:1000,dano:0,golpes:0,inv:false,invT:0,chip:0,dead:false,_dashActive:false,slowed:false});
  lobo.farejar();lobo.troca('anda');lobo.golpeCd=1e9;lobo.comeca(q,dx,dy);lobo.golpeTimer=1e9;
};

// ── Folhas: todo estado usado tem quadros nas três direções ──
for(const f of ['lobo','fera'])for(const [e,[folha,linha,n]] of Object.entries(MXLoboFolhas.mapa[f])){
  const a=fs.readFileSync(path.join(root,'assets/bosses/whitewolf',folha+'.png'));
  ok(a.readUInt32BE(16)>=n*MXLoboFolhas.w&&a.readUInt32BE(20)>=(linha+3)*MXLoboFolhas.h,`${f}/${e} passa da folha`);
}
// ── Números ──
lobo=new BossWhiteWolf(14);equal([lobo.maxHp,+lobo.damage.toFixed(1)],[4140,69.6],'Números base da onda 14');

// ── Cada golpe avisa, acerta quem fica parado e termina ──
const golpes=[['bote',false,190,0,CFG.bote.arma],['corrida',false,200,20,CFG.corrida.arma],['sacode',false,50,10,CFG.sacode.arma],['matilha',false,220,30,CFG.matilha.arma+CFG.matilha.aviso],
  ['garras',true,80,10,CFG.garras.tempos[0]],['cacada',true,260,20,CFG.cacada.arma],['crava',true,180,0,CFG.crava.arma],['arremesso',true,240,40,CFG.arremesso.solta+CFG.arremesso.voo],['uivo',true,170,0,CFG.uivo.solta]];
for(const [q,fera,dx,dy,aviso] of golpes){
  arma(q,fera,dx,dy);const n=avisos.length;ok(n&&/!$/.test(avisos[n-1]),`${q} sem nome na tela`);
  let quadros=new Set();passa(aviso/1000-.04,()=>quadros.add(lobo.pose().slice(0,2).join()));
  equal(p.dano,0,`${q} machuca antes de o aviso acabar`);
  passa(6,()=>{const [f,e,i]=lobo.pose(),m=MXLoboFolhas.mapa[f][e];ok(m,`${q}: sem desenho para ${f}/${e}`);if(!['anda','tonto','agarra','corrida','sacode'].includes(lobo.est))ok(i>=0&&i<m[2],`${q}: quadro ${i} fora de ${e}`)});
  ok(p.dano>0,`${q} não acerta quem fica parado`);equal(lobo.est,'anda',`${q} não termina`);
  ok(p.x>=l&&p.x<=r&&p.y>=t&&p.y<=b,`${q} joga o herói para fora`);
  ok(p.dano<700,`${q} tira dano demais de uma vez: ${p.dano}`);
}
// Quem anda para longe das marcas escapa.
arma('bote',false,190);passa(CFG.bote.arma/1000);p.y+=110;passa(1.4);equal(p.dano,0,'Sair do círculo escapa do bote');
arma('arremesso',true,240);passa(1.1);p.x+=130;p.y-=130;passa(.65);equal(p.golpes,0,'Sair do círculo escapa do bloco');
arma('garras',true,80);passa(.45);p.x=lobo.x-120;passa(.2);equal(p.dano,0,'Ir para trás escapa da primeira garra');
{arma('matilha',false,220,30);passa(CFG.matilha.arma/1000+.05);const ys=[...new Set(MXLobo.vultos.map(v=>Math.round(v.y)))].sort((a,b)=>a-b),primeira=ys.filter((_,i)=>i%2===0);
 ok(MXLobo.vultos.length>=4,'A matilha vem em duas levas');ok(primeira.every((y,i)=>!i||y-primeira[i-1]>=CFG.matilha.larg*2+32+10),'Não há vão entre os vultos de uma leva')}

// ── Caçada: pega, rasga cinco vezes, cura e joga ──
const pega=(dx=260)=>{arma('cacada',true,dx,20);for(let n=0;n<150&&!lobo.preso;n++)passa(passo);ok(lobo.preso===p,'A caçada pega quem fica na faixa')};
pega();equal(p.dano,0,'O bote em si não machuca: quem fere são as garras');ok(lobo.semCorpo,'Agarrado, não há empurrão de corpo');
{const vida=lobo.hp,x=p.x;passa(CFG.cacada.ritmo*CFG.cacada.cortes/1000+.1);equal([p.golpes,lobo.cortes],[5,5],'São cinco arranhões e todos valem');ok(Math.abs(p.x-x)<60,'Preso, o herói não sai do lugar');
 ok(lobo.hp>vida,'Cada arranhão cura um pouco');passa(.3);equal(p.golpes,6,'O arremesso final fecha a caçada');ok(!lobo.preso&&lobo.est==='anda','Depois do arremesso ele solta')}
// A esquiva na hora do salto passa por ele, e ele fica tonto.
arma('cacada',true,260,20);for(let n=0;n<200&&lobo.est==='cacada';n++){p._dashActive=lobo.ms>CFG.cacada.arma;passa(passo)}p._dashActive=false;
equal([lobo.est,p.dano],['tonto',0],'Esquivar do salto deixa o lobo tonto');ok(lobo.aberto,'Tonto é a hora de bater');
{const v=lobo.hp;lobo.takeDmg(100);equal(Math.round(v-lobo.hp),120,'Tonto, ele sente 20% mais')}passa(1.3);equal(lobo.est,'anda','A tontura passa');
// A esquiva durante o agarrão solta depois do segundo arranhão, mesmo apertada antes.
pega();p._dashActive=true;passa(passo);ok(lobo.solto&&!p._dashActive&&lobo.preso===p,'Esquivar cedo fica guardado');passa(CFG.cacada.ritmo*2/1000);
equal([lobo.preso,lobo.est,p.golpes],[null,'tonto',2],'A esquiva solta o herói com dois arranhões');ok(p.inv&&p.invT>0,'Quem escapa tem um instante de folga');
// Se o preso cai, ou se o lobo morre, o herói é solto.
pega();p.dead=true;passa(.1);equal([lobo.preso,lobo.est],[null,'anda'],'Herói caído é solto');p.dead=false;
pega();lobo.hp=0;passa(.1);ok(lobo.dead&&!lobo.preso,'Morto, ele não segura ninguém');equal(saque.at(-1),'white_wolf','A morte paga o saque e a conquista');
pega();lobo.frozen=true;lobo.frozenTimer=lobo.freezeTimer=900;passa(passo);ok(!lobo.preso,'Congelar o lobo solta o herói');

// ── Transformação ──
MXLobo.reset();lobo=ctx.bossMajor=new BossWhiteWolf(14);p.hp=1000;p.inv=false;
lobo.takeDmg(1e6);equal([lobo.hp,lobo.dead],[lobo.maxHp/2,false],'Um golpe enorme para na metade');
passa(passo);equal([lobo.est,lobo.fera],['muda',false],'Na metade ele começa a mudar');
lobo.takeDmg(500);equal(lobo.hp,lobo.maxHp/2,'Mudando, ele não sente golpes');ok(lobo.semCorpo,'Mudando, ele não machuca por contato');
let menor=1e9;passa((CFG.muda.treme+CFG.muda.cresce)/1000+.1,()=>{menor=Math.min(menor,lobo.hp)});
equal([lobo.fera,lobo.phase2,lobo.est],[true,true,'anda'],'Ele termina em pé');equal([menor,lobo.hp],[lobo.maxHp/2,lobo.maxHp*.75],'Recupera um quarto da vida, sem passar disso');
lobo.takeDmg(lobo.maxHp*.5);ok(lobo.hp<=lobo.maxHp*.26,'Em pé, a vida desce normalmente');passa(1);ok(lobo.fera,'A transformação acontece uma vez só');

// ── Sede de sangue ──
{const calmo=new BossWhiteWolf(14);p.hp=1000;calmo.farejar();const v=calmo.ritmo;ok(!calmo.sede,'Com vida alta não há sede');
 p.hp=330;calmo.farejar();ok(calmo.sede&&calmo.ritmo>v*1.25,'Abaixo de 35% ele corre mais');ok(avisos.at(-1).includes('SANGUE'),'A sede tem aviso');
 p.hp=400;calmo.farejar();ok(calmo.sede,'Entre 35% e 45% ela continua');p.hp=460;calmo.farejar();ok(!calmo.sede,'Curar-se acalma o lobo')}
arma('crava',true,180,0,true);equal(lobo.raios().length,5,'Com sede, o rasgo abre cinco fileiras');arma('crava',true,180);equal(lobo.raios().length,3,'Sem sede são três');
// Em dupla, ele procura quem está ferido, não quem está perto.
ctx.gameMode=2;const q=ctx.player2=heroi(1,960,430);q.hp=200;MXLobo.reset();lobo=ctx.bossMajor=new BossWhiteWolf(14);lobo.fera=lobo.phase2=true;lobo.hp=lobo.maxHp*.6;Object.assign(lobo,{x:560,y:430});Object.assign(p,{x:500,y:430,hp:1000});
lobo.troca('anda');lobo.golpeTimer=1e9;passa(.8);ok(lobo.x>700,'Com sede, ele vai atrás do ferido');ctx.gameMode=1;ctx.player2=null;

// ── Luta inteira: sorteia tudo, sem travar nem sair da arena ──
MXLobo.reset();lobo=ctx.bossMajor=new BossWhiteWolf(14);Object.assign(p,{x:700,y:430,hp:1000});const vistos=new Set();let k=0;
for(let s=0;s<150&&!lobo.dead;s+=.5){const a=k++*.35;p.x=584+Math.cos(a)*260;p.y=430+Math.sin(a)*150;p.hp=k%60>40?300:1000;p._dashActive=false;passa(.5,()=>vistos.add(lobo.est));lobo.takeDmg(lobo.maxHp*.0065)}
equal(lobo.dead,true,'A luta termina');for(const e of ['bote','corrida','sacode','matilha','muda','cresce','garras','cacada','crava','arremesso','uivo'])ok(vistos.has(e),`${e} nunca saiu na luta`);
for(let n=0;n<300;n++)MXLobo.tick(passo);equal([MXLobo.lascas.length,MXLobo.vultos.length,MXLobo.espinhos.length,MXLobo.blocos.length,MXLobo.ondas.length],[0,0,0,0,0],'Nada fica no chão depois da morte');

// ── Onda 14 ──
let hud=null;ctx.bossMajor=null;
const objetivos=CampaignObjectives.create({random:()=>.5,getPlayers:()=>ctx.campaignSharedPlayers(),getEnemies:()=>[],getWave:()=>14,getArena:()=>'snow',isBossRush:()=>false,isDungeon:()=>false,isCampaignActive:()=>true,getObjectiveHpScale:()=>1.5,
  spawnEnemy:nada,spawnMiniboss:nada,getMiniboss:()=>ctx.bossMajor,spawnWhiteWolf:v=>{const w=ctx.bossMajor=new BossWhiteWolf(14);w.hp=w.maxHp=v;return w},spawnParts:nada,spawnNotice:nada,showChoice:nada,hideChoice:nada,setHud:v=>{hud=v},setAction:nada,now:()=>1000,
  damagePlayer:nada,addCoins:nada,addXp:nada,addCampResource:nada,setWaveTimer:nada,requestWaveEnd:nada});
ok(objetivos.startWave(14),'A onda 14 chama o Lobo Branco');equal(ctx.bossMajor.maxHp,Math.round(CampaignObjectives.MINI_HP[14]*1.5),'A vida segue a dificuldade');objetivos.update(passo);
ok(!objetivos.canEndWave(14),'A onda espera a luta');ok(/metade da vida/.test(hud.detail),'O objetivo explica a primeira forma');
ctx.bossMajor.fera=true;objetivos.update(.5);ok(/esquiva/.test(hud.detail),'O objetivo ensina a escapar na segunda');
ctx.bossMajor.dead=true;ctx.bossMajor=null;objetivos.update(passo);ok(objetivos.canEndWave(14),'Vencer o lobo libera a onda');

// ── Ligações no jogo ──
const html=read('index.html'),loop=read('src/core/game-loop.js');
ok(html.indexOf('white-wolf-frames.js')<html.indexOf('white-wolf.js')&&html.indexOf('kraken.js')<html.indexOf('white-wolf.js'),'Ordem dos scripts do lobo');
for(const f of ['tick','under','ents','over'])ok(loop.includes(`MXLobo?.${f}(`),`O laço do jogo não chama ${f}`);
equal(read('src/world/expedition.js').split('MXLobo?.reset()').length,3,'Trocar de mapa limpa os restos da luta');
console.log(`OK: Lobo Branco com duas formas, 9 golpes avisados, caçada com fuga, transformação, sede de sangue e onda 14 (${checks} verificações).`);
