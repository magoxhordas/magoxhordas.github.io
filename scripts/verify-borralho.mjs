// Borralho (onda 23 e Modo Chefão): roda a classe de verdade sem tela e confere o que o jogador sente.
// Todo golpe avisa antes, sair da marca resolve, a esquiva tira o herói de dentro do slime e, depois de
// gastar o fogo, ele vira pedra e fica exposto.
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
const tela=new Proxy({},{get:(o,k)=>k in o?o[k]:nada,set:(o,k,v)=>(o[k]=v,true)});
const ctx={console,W:1056,H:949,gameMode:1,wave:23,difficulty:'medium',player:heroi(0,700,430),player2:null,enemies:[],bossMajor:null,bossRushMode:false,state:'playing',ctx:tela,
  performance:{now:()=>1000},Image:class{},MXWorld:{arena:'volcano',w:1168,h:711,bounds:{l:56,r:1112,t:205,b:667},cfg:{}},
  campaignStatusEffects:{updateFrozen(b,dt){b.frozenTimer-=dt*1000;b.frozen=b.frozenTimer>0}},spawnParts:nada,spawnLevelUpNotice:(x,y,t)=>avisos.push(t),triggerScreenShake:nada,drawHPBar:nada,pagarAmeacaDoChefe:nada,
  clampCampaignEntity(p){const b=ctx.MXWorld.bounds;p.x=Math.max(b.l,Math.min(b.r,p.x));p.y=Math.max(b.t,Math.min(b.b,p.y));return p},danoChefe:(c,p,a,q)=>p.takeDmg(a,q)};
ctx.window=ctx;ctx.globalThis=ctx;ctx.campaignSharedPlayers=()=>[ctx.player,ctx.player2].filter(Boolean);
vm.createContext(ctx);
for(const f of ['src/rendering/limbs.js','src/bosses/kraken.js','src/bosses/borralho-frames.js','src/bosses/borralho.js','src/campaign/campaign-objectives.js'])vm.runInContext(read(f),ctx,{filename:f});
const {MXBorralho,BossBorralho,MXBorralhoFolhas,CampaignObjectives}=ctx,{CFG}=MXBorralho,p=ctx.player,{l,r,t,b}=ctx.MXWorld.bounds;
ctx.MXKraken.espolio=(q,id)=>saque.push(id);
const passo=1/60;let brasa;
const passa=(seg,quadro=nada)=>{for(let q=0;q<seg-1e-9;q+=passo){for(const h of ctx.campaignSharedPlayers()){h.invT=Math.max(0,h.invT-passo*1000);if(!h.invT)h.inv=false;h.chip=Math.max(0,h.chip-passo*1000)}
  if(!brasa.dead)brasa.update(passo,p.x,p.y);MXBorralho.tick(passo);quadro();
  ok(Number.isFinite(brasa.x+brasa.y+brasa.z)&&brasa.x>=l&&brasa.x<=r&&brasa.y>=t&&brasa.y<=b,'O chefe saiu da arena em '+brasa.est)}};
const ate=(cond,seg=9)=>{for(let q=0;q<seg&&!cond();q+=passo)passa(passo);ok(cond(),'Situação esperada não aconteceu: '+cond)};
const arma=(q,dx,dy=0,{vida=.95,furia=false,x=560,y=430}={})=>{ // luta nova com um golpe só
  MXBorralho.reset();brasa=ctx.bossMajor=new BossBorralho(23);brasa.phase2=furia;brasa.hp=brasa.maxHp*vida;brasa.x=x;brasa.y=y;
  Object.assign(p,{x:x+dx,y:y+dy,hp:1000,dano:0,golpes:0,inv:false,invT:0,chip:0,dead:false,_dashActive:false,slowed:false,slowTimer:0});
  brasa.troca('anda');brasa.golpeCd=1e9;brasa.comeca(q,dx,dy);brasa.golpeTimer=1e9;
};

// ── Folhas: cada quadro cabe na imagem, nas três direções, e o fogo azul tem o mesmo tamanho ──
{const medida=f=>{const a=fs.readFileSync(path.join(root,'assets/bosses/borralho',f));return [a.readUInt32BE(16),a.readUInt32BE(20)]},[w,h]=medida('corpo.png');
 equal(medida('corpo_azul.png'),[w,h],'A folha azul não casa com a normal');equal(medida('pecas_azul.png'),medida('pecas.png'),'As peças azuis não casam');
 for(const [e,dirs] of Object.entries(MXBorralhoFolhas.mapa)){equal(dirs.map(d=>d.length),[0,0,0].map(()=>MXBorralhoFolhas.total[e]),`${e} sem as três direções completas`);
  ok(dirs.flat().every(([x,y,q,z])=>x>=0&&y>=0&&q>0&&z>0&&x+q<=w&&y+z<=h),`${e} passa da folha`)}
 const [pw,ph]=medida('pecas.png');ok(MXBorralhoFolhas.pecas.every(([a,c,y,n])=>a*n<=pw&&y+c<=ph),'Uma peça passa da folha');
 for(const d of ['south','side','north'])ok([4,5,6,7].every(i=>MXBorralhoFolhas.pontos[d].chicote[i])&&MXBorralhoFolhas.pontos[d].sopro[5],`Sem o ponto da mão ou da boca em ${d}`)}
// ── Números ──
brasa=new BossBorralho(23);equal([brasa.maxHp,+brasa.damage.toFixed(1)],[5706,99.8],'Números base da onda 23');

// ── Cada golpe avisa, acerta quem fica parado e termina ──
const solto=['idle','walk','rola'];
const golpes=[['gosma',190,0,CFG.gosma.derrete+CFG.gosma.mira+CFG.gosma.voa],['chicote',230,20,CFG.chicote.arma],['sopro',150,10,CFG.sopro.arma],['chuva',150,20,CFG.chuva.arma+CFG.chuva.cai],
  ['cospe',240,30,CFG.cospe.arma+CFG.cospe.pulo],['palma',160,20,CFG.palma.arma],['tapa',70,20,CFG.tapa.arma],['rola',210,40,CFG.rola.derrete+CFG.rola.mira],['abraco',220,10,CFG.abraco.derrete+CFG.abraco.mira]];
for(const furia of [false,true])for(const [q,dx,dy,aviso] of golpes){
  arma(q,dx,dy,{furia,vida:furia?.45:.95});ok(/!/.test(avisos.at(-1)||''),`${q} sem nome na tela`);
  passa(aviso/1000-.05);equal(p.dano,0,`${q} machuca antes de o aviso acabar`);
  passa(12,()=>{const o=brasa.pose(),n=MXBorralhoFolhas.total[o[0]];ok(n&&Number.isFinite(o[1]),`${q}: sem desenho para ${o[0]}`);if(!solto.includes(o[0]))ok(o[1]>=0&&o[1]<n,`${q}: quadro ${o[1]} fora de ${o[0]}`)});
  ok(p.dano>0,`${q} não acerta quem fica parado`);equal(brasa.est,'anda',`${q} não termina`);
  ok(p.x>=l&&p.x<=r&&p.y>=t&&p.y<=b,`${q} joga o herói para fora`);ok(p.dano<620,`${q} tira dano demais de uma vez: ${p.dano}`);
}

// ── Pulos de slime: sair da marca escapa, cada queda deixa uma poça e no fim ele vira pedra ──
arma('gosma',200);ate(()=>brasa.sub==='mira');ok(brasa.gosmento&&brasa.semCorpo,'Derretido, ele é um slime sem corpo para esbarrar');
for(let n=1;n<=CFG.gosma.saltos;n++){ate(()=>brasa.sub==='voa');ok(brasa.alvo&&Math.hypot(brasa.alvo.x-p.x,brasa.alvo.y-p.y)<40,'O salto mira o herói');p.x+=115;ate(()=>brasa.saltos===n);equal(p.dano,0,`Sair da marca escapa do salto ${n}`)}
equal(MXBorralho.pocas.length,CFG.gosma.saltos,'Cada queda deixa uma poça');p.x=l+30;p.y=t+20;ate(()=>brasa.est==='apagado');equal(p.dano,0,'De longe a explosão não alcança');
ok(brasa.aberto&&/APAGOU/.test(avisos.at(-1)),'Apagado, ele fica exposto e o jogo avisa');{const v=brasa.hp;brasa.takeDmg(100);equal(Math.round(v-brasa.hp),125,'Feito pedra, ele sente 25% mais')}
passa((CFG.gosma.apaga-CFG.acende)/1000+.05);ok(!brasa.aberto,'Quando a brasa acende a brecha acaba');ate(()=>brasa.est==='anda',2);
arma('gosma',200,0,{furia:true,vida:.45});ate(()=>brasa.saltos===1);equal(MXBorralho.gotas.length,CFG.gosma.gotas,'Fervendo, a queda espirra gotas');ate(()=>brasa.sub==='reforma',12);equal(brasa.saltos,CFG.gosma.saltosF,'E ele salta uma vez a mais');
// Poça: prende os pés e queima aos poucos, e some sozinha.
arma('gosma',300);ate(()=>MXBorralho.pocas.length===1);{brasa.troca('anda');const q=MXBorralho.pocas[0];p.x=q.x;p.y=q.y;p.dano=0;p.inv=false;passa(1);ok(p.slowed&&p.dano>0&&p.dano<30,'A poça prende e queima aos poucos');const d=p.dano;p.x=l+20;passa(1);equal(p.dano,d,'Fora da poça não há dano');passa(5);equal(MXBorralho.pocas.length,0,'A poça some')}

// ── Braço elástico: a mão presa é brecha; fervendo são dois golpes ──
arma('chicote',230);passa(CFG.chicote.arma*CFG.chicote.trava/1000+.05);p.y+=120;ate(()=>brasa.sub==='preso');equal(p.dano,0,'Sair da faixa escapa do braço');ok(brasa.aberto,'Com a mão presa ele fica exposto');
for(const [furia,n] of [[false,1],[true,2]]){arma('chicote',230,0,{furia,vida:furia?.45:.95});let v=0,antes='';passa(6,()=>{if(brasa.sub==='vai'&&antes!=='vai')v++;antes=brasa.sub});equal(v,n,`São ${n} golpe(s) de braço`)}
arma('chicote',230);for(let n=0;n<90;n++){p._dashActive=brasa.sub==='vai';passa(passo)}p._dashActive=false;equal(p.dano,0,'A esquiva atravessa o braço');

// ── Bafo: varre para um lado; de costas para ele não queima ──
arma('sopro',150);passa(CFG.sopro.arma/1000);p.x=560-120;passa(3);equal(p.dano,0,'Dar a volta escapa do bafo');
// ── Chuva de cabelo: careca é brecha ──
arma('chuva',160);passa(CFG.chuva.arma/1000+.05);ok(brasa.aberto&&/CARECA/.test(avisos.at(-1)),'Careca, ele sente mais');equal(MXBorralho.brasas.length,CFG.chuva.n,'Sete tufos caem');p.x=l+20;p.y=b-20;ok(MXBorralho.brasas.every(q=>q.x>l&&q.x<r&&q.y>t&&q.y<b),'Nenhum tufo cai fora da arena');
// ── Crias: seguem o herói, a esquiva estoura, e nenhuma fica para sempre ──
arma('cospe',330);ate(()=>MXBorralho.crias.some(q=>q.pulo===1));equal(MXBorralho.crias.length,CFG.cospe.n,'São duas crias');
for(let n=0;n<700&&MXBorralho.crias.length;n++){p.x=l+30+(n*3)%900;p.y=n%400<200?t+30:b-30;passa(passo)}equal(MXBorralho.crias.length,0,'As crias acabam sozinhas');
arma('cospe',200);ate(()=>MXBorralho.crias.some(q=>q.pulo===1&&q.ms>60));{const q=MXBorralho.crias.find(q=>q.pulo===1),n=MXBorralho.crias.length;p.x=q.x;p.y=q.y;p._dashActive=true;passa(passo*2);p._dashActive=false;ok(MXBorralho.crias.length<n&&p.dano===0,'A esquiva estoura a cria sem dano')}
// ── Paredes de fogo: no vão não acerta, fora dele acerta uma vez; fervendo vêm dos dois sentidos ──
for(let n=0;n<12;n++){arma('palma',160,n%2?90:-90);const q=MXBorralho.paredes[0];ok(q.y+q.vao>t+20&&q.y+q.vao<b-20,'O vão nasce dentro da arena');p.x=q.x;p.y=q.y+q.vao;ate(()=>!MXBorralho.paredes.length,4);equal(p.dano,0,'No vão não acerta')}
arma('palma',160);ate(()=>!MXBorralho.paredes.length,4);equal(p.golpes,1,'Fora do vão acerta uma vez só');
arma('palma',160,0,{furia:true,vida:.45});passa(CFG.palma.arma/1000+.05);equal(MXBorralho.paredes.map(q=>q.eixo),[0,1],'Fervendo, a segunda vem do outro sentido');ok(MXBorralho.paredes[1].ms<-600,'E também avisa antes');

// ── Ricochete: a rota fica na arena, não volta pela mesma linha e termina apagado ──
for(let n=0;n<240;n++){const a=n/240*Math.PI*2,q=MXBorralho.rota(200+n*3,260+n,a,4,2100);ok(q.length>=3&&q.every(o=>o.x>=l+49&&o.x<=r-49&&o.y>=t+39&&o.y<=b-37),'A rota sai da arena');
 for(let i=1;i<q.length-1;i++){const g=Math.cos(q[i].a-q[i-1].a);ok(g>-.93,`O ricochete volta pela mesma linha (${g.toFixed(2)})`)}}
arma('rola',210,40);ate(()=>brasa.sub==='corre');p.x=l+10;p.y=t+5;ate(()=>brasa.est==='apagado',8);ok(MXBorralho.chamas.length>4,'O ricochete deixa um rastro de fogo');ok(brasa.aberto,'E ele termina exposto');

// ── Abraço: errar apaga; quem é pego sai com a esquiva; sem esquiva é cuspido vivo ──
arma('abraco',220);ate(()=>brasa.sub==='voa');p.y+=p.y>430?-170:170;ate(()=>brasa.est==='apagado');equal(p.dano,0,'Sair da faixa escapa do abraço');ok(/NINGUÉM ABRAÇOU/.test(avisos.at(-1)),'Sem abraço, ele se apaga');
arma('abraco',220);ate(()=>brasa.sub==='aperta');ok(/ESQUIVE/.test(avisos.at(-1)),'O jogo ensina a sair');passa(.35);{const x=p.x;p.x+=80;passa(passo);ok(Math.abs(p.x-brasa.x)<12,'Dentro do slime o herói não anda');void x}
p._dashActive=true;passa(passo);p._dashActive=false;ate(()=>brasa.sub==='reforma',2);ok(p.dano<=brasa.damage*CFG.abraco.dano*2.01+.1&&avisos.includes('ESCAPOU!'),'A esquiva solta o herói depois de dois apertos');ate(()=>brasa.est==='apagado',2);
arma('abraco',220);ate(()=>brasa.sub==='aperta');ate(()=>brasa.sub==='reforma',4);ok(p.dano>brasa.damage*.5&&p.dano<brasa.damage,'Sem esquiva ele aperta e cospe');ok(!brasa.preso,'E solta o herói');ate(()=>brasa.est==='anda',2);
arma('abraco',220);ate(()=>brasa.sub==='aperta');p.dead=true;passa(.1);equal(brasa.preso,null,'Se o herói cai, ele solta');p.dead=false;
arma('abraco',220);ate(()=>brasa.sub==='aperta');brasa.hp=0;passa(.1);equal([brasa.dead,brasa.preso],[true,null],'Se ele morre, o herói fica livre');equal(saque.at(-1),'borralho','A morte paga o saque e a conquista');

// ── Metade da vida: ferve, não sente golpes e passa a queimar azul ──
arma('sopro',240);brasa.hp=brasa.maxHp*.49;passa(.4);equal([brasa.phase2,brasa.azul],[false,false],'Ele termina o golpe antes de ferver');ate(()=>brasa.est==='urro');ok(brasa.phase2&&!brasa.azul,'Primeiro ele treme');
{const v=brasa.hp;equal(brasa.takeDmg(500),0,'Fervendo ele não sente');equal(brasa.hp,v,'A vida não desce no urro')}passa(CFG.urro.solta/1000+.05);ok(brasa.azul,'Depois do urro o fogo é azul');ate(()=>brasa.est==='anda',2);
// Congelado, ele vira pedra na forma em que estiver.
brasa.frozen=true;equal(brasa.pose()[0],'apagado','Congelado de pé');brasa.est='gosma';brasa.sub='mira';equal(brasa.pose()[0],'gelada','Congelado em slime');brasa.frozen=false;brasa.troca('anda');
for(const f of ['under','ents','over'])MXBorralho[f](tela,1000);brasa.draw(1000);checks++;
// Cada golpe como o primeiro da luta, desenhado em todos os quadros: o aviso nunca pode sair antes de ter alvo.
for(const q of ['gosma','chicote','sopro','chuva','cospe','palma','tapa','rola','abraco'])for(const furia of [false,true]){arma(q,230,40,{furia});passa(2.6,()=>{for(const f of ['under','ents','over'])MXBorralho[f](tela,1000);brasa.draw(1000)});checks++}

// ── Luta inteira: sorteia tudo, sem travar nem sair da arena ──
MXBorralho.reset();brasa=ctx.bossMajor=new BossBorralho(23);Object.assign(p,{x:700,y:430,hp:1000});const vistos=new Set();let k=0;
for(let s=0;s<190&&!brasa.dead;s+=.5){const a=k++*.35;p.hp=1000;p.x=584+Math.cos(a)*260;p.y=430+Math.sin(a)*150;passa(.5,()=>{vistos.add(brasa.est);if(k%6===0){brasa.draw(k*500);for(const f of ['under','over'])MXBorralho[f](tela,k*500);for(const q of MXBorralho.ents(tela,k*500))q.fn()}});brasa.takeDmg(brasa.maxHp*.0055)}
equal(brasa.dead,true,'A luta termina');for(const e of ['gosma','chicote','sopro','chuva','cospe','palma','rola','abraco','apagado','urro'])ok(vistos.has(e),`${e} nunca saiu na luta`);
for(let n=0;n<300;n++)MXBorralho.tick(passo);equal(['pocas','chamas','brasas','gotas','crias','paredes','colunas','marcas'].map(q=>MXBorralho[q].length),[0,0,0,0,0,0,0,0],'Nada fica no chão depois da morte');

// ── Onda 23, e o altar que mudou para a 21 ──
let hud=null;ctx.bossMajor=null;
const objetivos=CampaignObjectives.create({random:()=>.5,getPlayers:()=>ctx.campaignSharedPlayers(),getEnemies:()=>[],getWave:()=>23,getArena:()=>'volcano',isBossRush:()=>false,isDungeon:()=>false,isCampaignActive:()=>true,getObjectiveHpScale:()=>1.5,
  spawnEnemy:nada,spawnMiniboss:nada,getMiniboss:()=>ctx.bossMajor,spawnBorralho:v=>{const w=ctx.bossMajor=new BossBorralho(23);w.hp=w.maxHp=v;return w},spawnParts:nada,spawnNotice:nada,showChoice:nada,hideChoice:nada,setHud:v=>{hud=v},setAction:nada,now:()=>1000,
  damagePlayer:nada,addCoins:nada,addXp:nada,addCampResource:nada,setWaveTimer:nada,requestWaveEnd:nada});
ok(objetivos.startWave(23),'A onda 23 chama o Borralho');equal(ctx.bossMajor.maxHp,Math.round(CampaignObjectives.MINI_HP[23]*1.5),'A vida segue a dificuldade');objetivos.update(passo);
ok(!objetivos.canEndWave(23),'A onda espera a luta');ok(/vira pedra/.test(hud.detail),'O objetivo ensina a brecha');
ctx.bossMajor.phase2=true;objetivos.update(.5);ok(/esquiva/.test(hud.detail),'O objetivo ensina a sair do abraço');
ctx.bossMajor.dead=true;ctx.bossMajor=null;objetivos.update(passo);ok(objetivos.canEndWave(23),'Vencer libera a onda');
equal([CampaignObjectives.OBJECTIVE_WAVES[21].id,CampaignObjectives.OBJECTIVE_WAVES[21].required],['demon_altar',false],'O altar demoníaco fica na onda 21, sem travar');Object.assign(ctx.MXWorld,{project:(x,y)=>({x,y}),free:q=>q,props:[]});ok(objetivos.startWave(21),'A onda 21 começa com o altar');

// ── Ligações no jogo ──
const html=read('index.html'),loop=read('src/core/game-loop.js');
ok(html.indexOf('borralho-frames.js')<html.indexOf('bosses/borralho.js')&&html.indexOf('kraken.js')<html.indexOf('bosses/borralho.js'),'Ordem dos scripts do chefe');
for(const f of ['tick','under','ents','over'])ok(loop.includes(`MXBorralho?.${f}(`),`O laço do jogo não chama ${f}`);
equal(read('src/world/expedition.js').split('MXBorralho?.reset()').length,3,'Trocar de mapa limpa os restos da luta');
console.log(`OK: Borralho com 9 golpes avisados, slime, brechas de pedra, abraço com saída, fogo azul e onda 23 (${checks} verificações).`);
