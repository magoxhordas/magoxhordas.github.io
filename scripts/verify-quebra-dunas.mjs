// Quebra-Dunas (onda 18 e Modo Chefão): roda a classe de verdade sem tela e confere o que o jogador
// sente. Todo golpe avisa antes, sair da marca resolve, virar areia protege e errar deixa ele exposto.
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
const ctx={console,W:1056,H:949,gameMode:1,wave:18,difficulty:'medium',player:heroi(0,700,430),player2:null,enemies:[],bossMajor:null,bossRushMode:false,state:'playing',ctx:tela,
  performance:{now:()=>1000},Image:class{},MXWorld:{arena:'desert',w:1168,h:711,bounds:{l:56,r:1112,t:205,b:667},cfg:{}},
  campaignStatusEffects:{updateFrozen(b,dt){b.frozenTimer-=dt*1000;b.frozen=b.frozenTimer>0}},spawnParts:nada,spawnLevelUpNotice:(x,y,t)=>avisos.push(t),triggerScreenShake:nada,drawHPBar:nada,pagarAmeacaDoChefe:nada,
  clampCampaignEntity(p){const b=ctx.MXWorld.bounds;p.x=Math.max(b.l,Math.min(b.r,p.x));p.y=Math.max(b.t,Math.min(b.b,p.y));return p},danoChefe:(c,p,a,q)=>p.takeDmg(a,q)};
ctx.window=ctx;ctx.globalThis=ctx;ctx.campaignSharedPlayers=()=>[ctx.player,ctx.player2].filter(Boolean);
vm.createContext(ctx);
for(const f of ['src/rendering/limbs.js','src/bosses/kraken.js','src/bosses/dune-breaker-frames.js','src/bosses/dune-breaker.js','src/campaign/campaign-objectives.js'])vm.runInContext(read(f),ctx,{filename:f});
const {MXRino,BossDuneBreaker,MXRinoFolhas,CampaignObjectives}=ctx,{CFG}=MXRino,p=ctx.player,{l,r,t,b}=ctx.MXWorld.bounds;
ctx.MXKraken.espolio=(q,id)=>saque.push(id);
const passo=1/60;let rino;
const passa=(seg,quadro=nada)=>{for(let q=0;q<seg-1e-9;q+=passo){for(const h of ctx.campaignSharedPlayers()){h.invT=Math.max(0,h.invT-passo*1000);if(!h.invT)h.inv=false;h.chip=Math.max(0,h.chip-passo*1000)}
  if(!rino.dead)rino.update(passo,p.x,p.y);MXRino.tick(passo);quadro();
  ok(Number.isFinite(rino.x+rino.y)&&rino.x>=l&&rino.x<=r&&rino.y>=t&&rino.y<=b,'O chefe saiu da arena em '+rino.est)}};
const ate=(cond,seg=9)=>{for(let q=0;q<seg&&!cond();q+=passo)passa(passo);ok(cond(),'Situação esperada não aconteceu: '+cond)};
const arma=(q,dx,dy=0,{vida=.95,furia=false,x=560,y=430}={})=>{ // luta nova com um golpe só
  MXRino.reset();rino=ctx.bossMajor=new BossDuneBreaker(18);rino.phase2=furia;rino.hp=rino.maxHp*vida;rino.x=x;rino.y=y;
  Object.assign(p,{x:x+dx,y:y+dy,hp:1000,dano:0,golpes:0,inv:false,invT:0,chip:0,dead:false,_dashActive:false,slowed:false,slowTimer:0});
  rino.troca('anda');rino.golpeCd=1e9;rino.comeca(q,dx,dy);rino.golpeTimer=1e9;
};

// ── Folhas: cada quadro cabe na imagem e toda pose usada existe nas três direções ──
{const a=fs.readFileSync(path.join(root,'assets/bosses/dunebreaker/corpo.png')),w=a.readUInt32BE(16),h=a.readUInt32BE(20);
 for(const [e,dirs] of Object.entries(MXRinoFolhas.mapa)){equal(dirs.map(d=>d.length),[0,0,0].map(()=>MXRinoFolhas.total[e]),`${e} sem as três direções completas`);
  ok(dirs.flat().every(([x,y,q,z])=>x>=0&&y>=0&&q>0&&z>0&&x+q<=w&&y+z<=h),`${e} passa da folha`)}}
// ── Números ──
rino=new BossDuneBreaker(18);equal([rino.maxHp,+rino.damage.toFixed(1)],[4884,84.8],'Números base da onda 18');

// ── Cada golpe avisa, acerta quem fica parado e termina ──
const solto=['idle','walk','corre','gira','espera','tonto'];
const golpes=[['sumico',190,0,CFG.sumico.some+240+CFG.sumico.marca],['investida',230,20,CFG.investida.arma],['chifrada',70,20,CFG.chifrada.arma],['muralha',200,30,CFG.muralha.arma],
  ['giro',150,20,CFG.giro.arma],['arremesso',240,40,CFG.arremesso.arma],['pisa',60,10,CFG.pisa.arma],['miragem',200,10,CFG.miragem.some+CFG.miragem.sobe+CFG.miragem.segura]];
for(const furia of [false,true])for(const [q,dx,dy,aviso] of golpes){
  if(q==='miragem'&&!furia)continue;
  arma(q,dx,dy,{furia,vida:furia?.45:.95});ok(avisos.at(-1)&&/!|\?/.test(avisos.at(-1)),`${q} sem nome na tela`);
  passa(aviso/1000-.05);equal(p.dano,0,`${q} machuca antes de o aviso acabar`);
  passa(furia?11:8,()=>{const o=rino.pose();if(!o){ok(rino.embaixo||rino.sub==='marca',`${q}: sumiu fora da areia`);return}const n=MXRinoFolhas.total[o[0]];ok(n&&Number.isFinite(o[1]),`${q}: sem desenho para ${o[0]}`);if(!solto.includes(o[0]))ok(o[1]>=0&&o[1]<n,`${q}: quadro ${o[1]} fora de ${o[0]}`)});
  ok(p.dano>0,`${q} não acerta quem fica parado`);equal(rino.est,'anda',`${q} não termina`);
  ok(p.x>=l&&p.x<=r&&p.y>=t&&p.y<=b,`${q} joga o herói para fora`);ok(p.dano<620,`${q} tira dano demais de uma vez: ${p.dano}`);
}

// ── Virar areia: nada acerta, ele surge do lado e o martelo cai na marca ──
arma('sumico',300,0);ate(()=>rino.sub==='corre');{const v=rino.hp;equal(rino.takeDmg(500),0,'Virado em areia ele não sente');equal(rino.hp,v,'A vida não desce debaixo da areia');ok(rino.semCorpo&&rino.diveState==='diving','Debaixo da areia não há empurrão de corpo')}
ate(()=>rino.sub==='marca');ok(Math.hypot(rino.alvo.x-p.x,rino.alvo.y-p.y)<14,'A marca nasce onde o herói está');ok(Math.abs(rino.x-p.x)>50,'Ele surge ao lado, não em cima');
p.x+=130;passa(CFG.sumico.marca/1000+.1);equal([rino.sub,p.dano],['preso',0],'Sair da marca escapa do martelo');ok(rino.aberto,'Com o martelo cravado é a hora de bater');
{const v=rino.hp;rino.takeDmg(100);equal(Math.round(v-rino.hp),125,'Exposto, ele sente 25% mais')}
for(const [vida,furia,n] of [[.95,false,1],[.7,false,2],[.45,true,3]]){arma('sumico',200,0,{vida,furia});let v=0,antes='';passa(9,()=>{if(rino.sub==='preso'&&antes!=='preso')v++;antes=rino.sub});equal(v,n,`Com ${vida*100}% de vida são ${n} marteladas`)}
// No canto da arena ele ainda acha chão do outro lado.
arma('sumico',0,0,{x:r-20,y:b-20});ate(()=>rino.sub==='marca');ok(Math.abs(rino.x-rino.alvo.x)>40,'No canto ele surge do lado que tem chão');

// ── Investida: quem fica na faixa voa; quem sai faz ele bater na borda ──
arma('investida',230,0);ate(()=>p.golpes>0);{const x=p.x;ok(x>560+230,'A chifrada joga o herói para a frente');equal(rino.sub,'ergue','Acertar interrompe a corrida')}
arma('investida',200,0,{x:760});passa(CFG.investida.arma*CFG.investida.trava/1000+.05);p.y+=150;ate(()=>rino.est==='tonto');equal(p.dano,0,'Sair da faixa escapa da investida');
ok(rino.aberto&&avisos.at(-1).includes('BATEU'),'Bater na borda deixa ele tonto e avisa');ok(rino.x<=r-60,'Ele para antes de sair da tela');passa(CFG.investida.tonto/1000+.1);equal(rino.est,'anda','A tontura passa');
arma('investida',200,0);for(let n=0;n<200&&rino.est==='investida';n++){p._dashActive=rino.sub==='corre';passa(passo)}p._dashActive=false;equal(p.dano,0,'A esquiva atravessa a investida');

// ── Muralha: uma parede larga, ou três com vão na fúria ──
arma('muralha',230);passa(.9);equal(MXRino.muros.length,1,'Antes da fúria é uma parede só');
arma('muralha',240,0,{furia:true,vida:.45});passa(CFG.muralha.arma*.6/1000+.05);p.x=560+Math.cos(.33)*240;p.y=430+Math.sin(.33)*240;passa(CFG.muralha.arma*.4/1000+.05);equal(MXRino.muros.length,3,'Na fúria são três');passa(2.2);equal(p.dano,0,'Dá para passar no vão entre as paredes');

// ── Giro, arremesso e areia movediça ──
arma('giro',420,0);for(let n=0;n<240&&rino.est==='giro';n++){p.x=Math.min(r-10,p.x+3);p.y=n>90?Math.max(t+20,p.y-3):p.y;passa(passo)}equal([rino.est,p.dano],['tonto',0],'Correr dele basta: no fim ele fica tonto');
arma('arremesso',240,0);ate(()=>MXRino.martelos.length>0);passa(.1);ok(rino.semMartelo&&rino.aberto,'Sem o martelo ele fica indefeso');ate(()=>rino.sub==='pega');equal([MXRino.martelos.length,rino.aberto],[0,false],'O martelo volta para a mão');
arma('pisa',160,0);ate(()=>MXRino.pocos.length>0);ok(MXRino.pocos.length>=3,'A pisada abre poças de areia movediça');{const x=p.x,y=p.y;passa(CFG.poco.abre/1000-.15);equal([p.dano,p.slowed],[0,false],'A poça avisa antes de prender');passa(.6);ok(p.slowed&&p.dano>0,'Dentro dela o herói fica lento e se machuca aos poucos');ok(Math.hypot(p.x-x,p.y-y)<CFG.poco.puxa*.7,'Ela puxa devagar, dá para sair');
 p.x=l+20;p.y=t+20;const d=p.dano;passa(1);equal(p.dano,d,'Fora da poça não há dano')}
passa(8);equal(MXRino.pocos.length,0,'As poças somem');

// ── Miragem: três cópias, só o verdadeiro sente golpes e bate por último ──
for(const altura of [949,480]){ctx.H=altura;arma('miragem',200,10,{furia:true,vida:.45});ate(()=>rino.sub==='sobe');equal(MXRino.copias.length,3,'São três cópias');ok(MXRino.copias.every(q=>q.bate<rino.golpe.bate),'O verdadeiro bate por último');
 const todos=[...MXRino.copias,rino.golpe];ok(todos.every((q,i)=>todos.every((o,j)=>j<=i||Math.hypot(q.x-o.x,q.y-o.y)>90)),'Ninguém nasce por cima do outro');
 const horas=todos.map(q=>q.bate).sort((m,n)=>m-n);ok(horas.every((h,i)=>!i||h-horas[i-1]>=300),'As marteladas vêm uma de cada vez')}
ctx.H=949;rino.hp=0;passa(.1);equal([rino.dead,MXRino.copias.length],[true,0],'Se ele cai, as cópias somem');equal(saque.at(-1),'dune_breaker','A morte paga o saque e a conquista');

// ── Metade da vida: urro, invulnerável, e a tempestade começa ──
arma('muralha',240);rino.hp=rino.maxHp*.49;passa(.4);equal(rino.phase2,false,'Ele termina o golpe antes de urrar');ate(()=>rino.est==='urro');ok(rino.phase2,'Com metade da vida a tempestade começa');
{const v=rino.hp;equal(rino.takeDmg(500),0,'Urrando ele não sente');equal(rino.hp,v,'A vida não desce no urro')}ate(()=>rino.est==='anda',2);
for(const f of ['under','ents','over'])MXRino[f](tela,1000);rino.draw(1000);checks++;

// ── Luta inteira: sorteia tudo, sem travar nem sair da arena ──
MXRino.reset();rino=ctx.bossMajor=new BossDuneBreaker(18);Object.assign(p,{x:700,y:430,hp:1000});const vistos=new Set();let k=0;
for(let s=0;s<170&&!rino.dead;s+=.5){const a=k++*.35;p.x=584+Math.cos(a)*260;p.y=430+Math.sin(a)*150;p.hp=1000;passa(.5,()=>{vistos.add(rino.est);if(k%6===0){rino.draw(k*500);for(const f of ['under','ents','over'])MXRino[f](tela,k*500)}});rino.takeDmg(rino.maxHp*.0065)}
equal(rino.dead,true,'A luta termina');for(const e of ['sumico','investida','muralha','giro','tonto','arremesso','pisa','urro','miragem'])ok(vistos.has(e),`${e} nunca saiu na luta`);
for(let n=0;n<300;n++)MXRino.tick(passo);equal(['cristas','muros','martelos','pocos','copias','aneis','marcas'].map(q=>MXRino[q].length),[0,0,0,0,0,0,0],'Nada fica no chão depois da morte');

// ── Onda 18, e a tempestade que mudou para a 16 ──
let hud=null;ctx.bossMajor=null;
const objetivos=CampaignObjectives.create({random:()=>.5,getPlayers:()=>ctx.campaignSharedPlayers(),getEnemies:()=>[],getWave:()=>18,getArena:()=>'desert',isBossRush:()=>false,isDungeon:()=>false,isCampaignActive:()=>true,getObjectiveHpScale:()=>1.5,
  spawnEnemy:nada,spawnMiniboss:nada,getMiniboss:()=>ctx.bossMajor,spawnDuneBreaker:v=>{const w=ctx.bossMajor=new BossDuneBreaker(18);w.hp=w.maxHp=v;return w},spawnParts:nada,spawnNotice:nada,showChoice:nada,hideChoice:nada,setHud:v=>{hud=v},setAction:nada,now:()=>1000,
  damagePlayer:nada,addCoins:nada,addXp:nada,addCampResource:nada,setWaveTimer:nada,requestWaveEnd:nada});
ok(objetivos.startWave(18),'A onda 18 chama o Quebra-Dunas');equal(ctx.bossMajor.maxHp,Math.round(CampaignObjectives.MINI_HP[18]*1.5),'A vida segue a dificuldade');objetivos.update(passo);
ok(!objetivos.canEndWave(18),'A onda espera a luta');ok(/borda da arena/.test(hud.detail),'O objetivo ensina a brecha da investida');
ctx.bossMajor.phase2=true;objetivos.update(.5);ok(/olhos acesos/.test(hud.detail),'O objetivo ensina a achar o verdadeiro');
ctx.bossMajor.dead=true;ctx.bossMajor=null;objetivos.update(passo);ok(objetivos.canEndWave(18),'Vencer libera a onda');
equal([CampaignObjectives.OBJECTIVE_WAVES[16].id,CampaignObjectives.OBJECTIVE_WAVES[16].required],['sandstorm',false],'A tempestade de areia fica na onda 16, sem travar');
ok(objetivos.startWave(16),'A onda 16 começa a tempestade');objetivos.update(.5);ok(!/outro herói/.test(hud.detail),'Jogando só, a tempestade não fala de outro herói');

// ── Ligações no jogo ──
const html=read('index.html'),loop=read('src/core/game-loop.js');
ok(html.indexOf('dune-breaker-frames.js')<html.indexOf('dune-breaker.js')&&html.indexOf('kraken.js')<html.indexOf('dune-breaker.js'),'Ordem dos scripts do chefe');
for(const f of ['tick','under','ents','over'])ok(loop.includes(`MXRino?.${f}(`),`O laço do jogo não chama ${f}`);
equal(read('src/world/expedition.js').split('MXRino?.reset()').length,3,'Trocar de mapa limpa os restos da luta');
console.log(`OK: Quebra-Dunas com 8 golpes avisados, sumiço na areia, brechas, miragem, tempestade e onda 18 (${checks} verificações).`);
