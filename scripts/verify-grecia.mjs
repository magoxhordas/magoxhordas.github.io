// Capítulo VII, Arena das Górgonas: joga os quatro inimigos, as ondas 32 e 34, a Quimera e a Medusa com o
// código de verdade, num palco sem tela. Todo golpe avisa antes, acerta quem fica parado e acaba.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root=path.resolve(import.meta.dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
let checks=0;const ok=(c,m)=>{assert.ok(c,m);checks++},equal=(a,b,m)=>{assert.equal(JSON.stringify(a),JSON.stringify(b),m);checks++};
const nada=()=>{},DT=1/60;

function mundo(arena='greece'){
 let hud=null,fim=null;const heroi=(idx,x,y)=>({idx,x,y,radius:16,hp:1000,maxHp:1000,dead:false,dano:0,cura:0,takeDmg(a){this.dano+=a;this.hp=Math.max(1,this.hp-a)}});
 const g={console,W:1168,H:711,gameMode:1,wave:32,difficulty:'medium',state:'playing',kills:0,player:heroi(0,584,560),player2:null,enemies:[],structures:[],bossMajor:null,bossRushMode:false,
  performance:{now:()=>1000},Image:class{decode(){return Promise.resolve()}},MXTempo:{agora:()=>1000},
  MXWorld:{arena,w:1168,h:711,bounds:{l:56,r:1112,t:205,b:667},cfg:{motion:false,particles:true},quality:[1,1],props:[],free:p=>p},
  spawnParts:nada,spawnLevelUpNotice:nada,triggerScreenShake:nada,clampCampaignEntity:e=>{const b=g.MXWorld.bounds;e.x=Math.max(b.l,Math.min(b.r,e.x));e.y=Math.max(b.t,Math.min(b.b,e.y));return e},drawHPBar:nada,pagarAmeacaDoChefe:nada,marcarElemento:nada,campaignStatusEffects:{updateEnemy:()=>1,updateFrozen:(b,dt)=>{b.frozenTimer-=dt*1000;if(b.frozenTimer<=0)b.frozen=false}},
  danoChefe:(chefe,p,a)=>p.takeDmg(a),corposDeCenario:()=>[...g.MXWorld.props,...(g.MXGrecia?.solidos()||[])],campaignSharedPlayers:()=>[g.player,g.player2].filter(p=>p&&!p.dead)};
 g.window=g.globalThis=g;vm.createContext(g);
 for(const f of ['assets/source/greece-ground.js','src/rendering/limbs.js','src/rendering/tentacle.js','src/rendering/serpents.js','src/enemies/pirates.js','src/enemies/greeks.js','src/campaign/greece-campaign.js','src/bosses/kraken.js','src/bosses/greek-tools.js','src/bosses/chimera.js','src/bosses/medusa-frames.js','src/bosses/medusa.js','src/campaign/campaign-objectives.js'].filter(f=>fs.existsSync(path.join(root,f))))vm.runInContext(read(f),g,{filename:f});
 g.saque=[];g.MXKraken.espolio=(b,id,...r)=>g.saque.push([id,...r]);
 const obj=g.campaignObjectives=g.CampaignObjectives.create({random:()=>.5,getPlayers:()=>g.campaignSharedPlayers(),getEnemies:()=>g.enemies,getWave:()=>g.wave,getArena:()=>arena,isBossRush:()=>g.bossRushMode,isDungeon:()=>false,isCampaignActive:()=>!g.bossRushMode,getObjectiveHpScale:()=>1,
  spawnEnemy:nada,spawnMiniboss:nada,spawnParts:nada,spawnNotice:(x,y,t)=>g.avisos.push(t),showChoice:nada,hideChoice:nada,setHud:v=>{hud=v},setAction:nada,now:()=>1000,damagePlayer:(p,a)=>p.takeDmg(a),addCoins:n=>{g.moedas=(g.moedas||0)+n},addXp:nada,addCampResource:nada,setWaveTimer:v=>{g.waveTimer=v},requestWaveEnd:nada});
 g.avisos=[];
 const passa=(seg,cada=nada)=>{for(let t=0;t<seg-1e-9;t+=DT){obj.update(DT);g.MXGrecia.tick(DT);const p=g.player;for(const e of g.enemies)if(!e.dead)g.MXGregos.step(e,DT,p.x,p.y);if(g.bossMajor&&!g.bossMajor.dead)g.bossMajor.update(DT,p.x,p.y);if(cada()===false)return false}return true};
 return {g,obj,passa,heroi,hud:()=>hud,faz:c=>vm.runInContext(c,g)};
}
const zera=p=>{p.dano=0;p.hp=p.maxHp;p.frozen=false;p.frozenTimer=0;p._pedra=false};
const inimigo=(type,x,y)=>({type,x,y,hp:900,maxHp:900,damage:20,speed:60,radius:type==='minotauro'?20:14,dead:false,dir:'down',takeDmg(a){this.hp-=a;if(this.hp<=0)this.dead=true}});

// ── Os quatro inimigos: aviso, golpe, fim ──
for(const [tipo,dist,aviso] of [['minotauro',60,'arma'],['carpideira',150,'puxa'],['argos',220,'mira'],['hoplita',80,'arma']]){
 const {g,passa}=mundo(),p=g.player,C=g.MXGregos.CFG[tipo],e=inimigo(tipo,p.x-dist,p.y);g.enemies=[e];g.MXGregos.TIPOS.includes(tipo)||ok(false,tipo);
 let comecou=0,tempo=0,cedo=0,acabou=false;passa(16,()=>{if(e._gol&&!/estatua|acorda/.test(e._gol)){if(!comecou)comecou=1;tempo+=DT*1000;if(p.dano&&!cedo)cedo=tempo}else if(comecou&&p.dano){acabou=true;return false}});
 ok(comecou,tipo+' nunca ataca');ok(cedo>=C[aviso]*.8,`${tipo} fere ${Math.round(cedo)} ms depois de começar, sem dar tempo de sair`);ok(acabou,tipo+' não termina o golpe');
}
{ // O raio da Cria de Argos para na coluna, e o segundo toque dói menos que o primeiro.
 const {g,passa}=mundo(),p=g.player,e=inimigo('argos',p.x-220,p.y);g.enemies=[e];g.MXWorld.props=[{x:p.x-100,y:p.y,type:'pillar',radius:26}];const fica=()=>{e.x=p.x-220;e.y=p.y};let raios=0;passa(6,()=>{fica();raios+=e._gol==='raio'?1:0});ok(raios>20,'a Cria de Argos precisa atirar');equal(p.dano,0,'a coluna precisa segurar o raio');
 g.MXWorld.props=[];const golpes=[],d=p.takeDmg;p.takeDmg=function(a){golpes.push(a);d.call(this,a)};passa(9,fica);const C=g.MXGregos.CFG.argos,e1=v=>golpes.filter(a=>Math.abs(a-20*v)<.01).length;
 ok(golpes[0]===20*C.dano&&e1(C.resto)>=1&&e1(C.resto)+e1(C.dano)===golpes.length&&C.resto<C.dano/2,'raio: '+golpes.slice(0,3));
}
{ // O escudo do Hoplita vale só pela frente; a casca de pedra, por todo lado.
 const {g}=mundo(),e=inimigo('hoplita',500,400);e._ang=0;e._lastDamageSource='direct';const b=x=>{e._lastDamageOwner={x,y:400};return g.MXGregos.bloqueia(e,100)};
 ok(b(600)<100&&b(400)===100,'o escudo precisa ter costas');
}

{ // Investida do Minotauro: corre, deixa rastro, bate na parede, fica tonto; as marcas somem sozinhas.
 const {g,passa}=mundo(),p=g.player,e=inimigo('minotauro',p.x-200,p.y),G=g.MXGregos,b=g.MXWorld.bounds;g.MXWorld.props=[];p.x=b.r-60;e.x=p.x-190;e._acordado=true;g.enemies=[e];G.step(e,DT,p.x,p.y);e._cd=0;
 const viu=new Set(),quadros=new Set();passa(6,()=>{if(e._gol)viu.add(e._gol);if(e._pose)quadros.add(e._pose+e._poseQ);for(const m of G.marcas)viu.add('m:'+m.tipo);if(viu.has('tonto')&&!e._gol)return false});
 for(const n of ['raspa','corre','tonto','m:casco','m:poeira','m:fenda'])ok(viu.has(n),'investida sem '+n);
 for(let q=3;q<=11;q++)ok(quadros.has('surge'+q),'investida não usa o quadro '+q);
 g.enemies=[];passa(3);equal(G.marcas.length,0,'as marcas do chão precisam sumir');for(let i=0;i<9;i++)G.acordar({_gol:'estatua',type:'hoplita',x:1,y:1,radius:14});ok(G.marcas.length<=45,'marcas demais');G.reset();equal(G.marcas.length,0,'marcas depois de recomeçar');
}

// ── Onda 32: a vontade do público ──
{
 const {g,obj,passa}=mundo(),p=g.player;g.wave=32;g.MXGrecia.novaOnda(32);ok(obj.startWave(32),'a onda 32 começa');ok(!obj.canEndWave(32),'sem aplauso não acaba');passa(.1);
 let mortos=0;while(!obj.canEndWave(32)&&mortos<60){g.kills++;mortos++;passa(1)}ok(mortos>=10&&mortos<=26,'a plateia pede '+mortos+' abates');
}
{
 const {g,obj,passa}=mundo(),p=g.player;g.MXGrecia.novaOnda(32);obj.startWave(32);passa(.1);passa(7);equal(p.dano,0,'vaia cedo demais');passa(12);ok(p.dano>0,'parado, a plateia joga tomate');
}

// ── Onda 34: os Olhos da Górgona ──
{
 const {g,obj,passa}=mundo(),p=g.player;g.wave=34;g.MXGrecia.novaOnda(34);ok(obj.startWave(34)&&!obj.canEndWave(34),'a onda 34 espera os ídolos');passa(3);
 const V=g.MXGrecia;equal(V.inteiros().length,3,'três estátuas de abrigo');const alvos=obj.getCombatTargets();equal(alvos.length,3,'três ídolos');
 // Quem fica no leque vira pedra; quem fica atrás da estátua, não.
 const luz=(a,b)=>{const o={x:a.x,y:a.y,a:Math.atan2((b.y-a.y)/.86,b.x-a.x),meio:.5,alcance:900};return V.vePessoa(o,b)};
 const e=V.inteiros()[1],fonte={x:e.x,y:e.y-190};ok(!luz(fonte,{x:e.x,y:e.y+46,radius:16}),'atrás da estátua é sombra');ok(luz(fonte,{x:e.x,y:e.y-70,radius:16}),'na frente da estátua não é');
 let pedra=false;p.x=584;p.y=430;passa(16,()=>{if(p._pedra){pedra=true;return false}});ok(pedra&&p.frozen&&p.frozenTimer<=1200,'o olhar vira pedra, e solta em pouco tempo');
 zera(p);p.hp=400;for(const t of alvos){const antes=p.hp;t.takeDmg(1e6);ok(p.hp>antes,'o ídolo quebrado devolve vida')}ok(obj.canEndWave(34),'com os três quebrados a onda libera');
}

// ── Quimera e Medusa ──
const luta=(classe,onda)=>{const m=mundo(),{g,passa,faz}=m;g.wave=onda;const b=g.bossMajor=faz(`new ${classe}(${onda})`);m.obj.startWave(onda);b.takeDmg=function(a){this.hp-=a};ok(!passa(3,()=>b.est!=='anda'),classe+' chega e anda');return Object.assign(m,{b})};
function golpe(m,q,dx,dy,arma){
 const {g,b,passa}=m,p=g.player;if(!g.MXGrecia.inteiros().length){g.MXGrecia.erguerAbrigos(true);passa(1)}for(const l of ['MXQuimera','MXMedusa'])g[l].reset();
 b.x=560;b.y=400;p.x=560+dx;p.y=400+dy;zera(p);b.hp=b.maxHp*(b.phase2?.4:.9);b.fim();b.golpeTimer=1e9;b.garraCd=b.mordeCd=1e9;b.comeca(q,dx,dy);
 passa(arma/1000-.07);equal(p.dano,0,`${b.type} ${q}: machuca antes de o aviso acabar`);passa(9,()=>p.dano>0?false:undefined);ok(p.dano>0,`${b.type} ${q}: não acerta quem fica parado`);
 passa(13,()=>b.est==='anda'?false:undefined);equal(b.est,'anda',`${b.type} ${q}: não termina`);const B=g.MXWorld.bounds;ok(p.x>=B.l&&p.x<=B.r&&p.y>=B.t&&p.y<=B.b,`${b.type} ${q}: joga o herói para fora`);
}
{
 const m=luta('BossChimera',33),{g,b,passa}=m,C=g.MXQuimera.CFG;equal([b.maxHp,g.CampaignObjectives.MINI_HP[33]],[7854,24000],'vida da Quimera');
 for(const [q,x,y] of [['garra',70,10],['coice',-80,10],['arcos',170,30],['voluta',120,30],['bola',150,40],['berro',140,20],['laco',160,40]])golpe(m,q,x,y,C[q].arma);
 b.fim();b.golpeTimer=1e9;b.hp=b.maxHp*.49;passa(3);ok(b.phase2,'na metade a juba pega fogo');for(const [q,x,y] of [['final',130,30],['arcos',190,30],['laco',150,30]])golpe(m,q,x,y,C[q].arma);
 // As brechas existem: ela fica parada e exposta com os chifres do bode presos.
 let brecha=0;b.fim();b.comeca('voluta',90,0);passa(6,()=>{if(b.aberto)brecha+=DT});ok(brecha>1,'chifres presos: brecha de '+brecha.toFixed(1)+' s');
 b.hp=0;passa(.1);ok(b.dead,'a Quimera cai');equal(g.saque.length,1,'o prêmio sai uma vez');
}
{
 const m=luta('BossMedusa',35),{g,b,passa}=m,C=g.MXMedusa.CFG,p=g.player;equal(b.maxHp,10150,'vida da Medusa');
 const {UM:um,DOIS:dois}=g.MXMedusa;equal([um.length,dois.length],[5,5],'cinco golpes de rodízio por fase');ok(!um.some(q=>dois.includes(q)),'a fúria troca todos os golpes');
 for(const [q,x,y] of [['martelo',90,10],['bloco',200,20],['solta',200,60],['conta',170,60],['gira',130,20],['esculpe',170,40]])golpe(m,q,x,y,C[q].arma);
 // Estátua: parado ninguém vira pedra, andando vira, e atrás da estátua pode andar à vontade.
 const rodada=(anda,onde)=>{b.fim();b.golpeTimer=1e9;g.MXMedusa.reset();zera(p);p.x=620;p.y=560;onde?.();b.comeca('conta',p.x-b.x,p.y-b.y);g.MXMedusa.cinzeis.length=0;let pedra=false;passa(4,()=>{p.isMoving=b.sub==='olha'&&anda===true;if(b.sub==='olha'&&anda)p.x+=(Math.floor(b.subMs/160)%2?1:-1)*2;if(p._pedra)pedra=true;return b.est==='conta'&&b.volta_===0?undefined:false});return pedra};
 b.x=560;b.y=400;ok(!rodada(false),'quem fica parado não vira pedra');ok(rodada(true),'quem se mexe com os olhos abertos vira pedra');
 ok(!rodada('empurrado'),'levar empurrão parado não vira pedra');
 // Congelada de olhos abertos: quem andou nesse meio tempo não é castigado quando o gelo solta.
 {b.fim();b.golpeTimer=1e9;g.MXMedusa.reset();zera(p);p.x=620;p.y=560;b.comeca('conta',60,160);g.MXMedusa.cinzeis.length=0;passa(4,()=>!(b.sub==='olha'&&b.subMs>300));ok(b.sub==='olha','os olhos abriram');b._degelo=0;b.frozen=true;b.frozenTimer=400;passa(.35,()=>{p.isMoving=true;p.x+=3});ok(b.frozen,'ainda congelada');p.isMoving=false;const v=b.volta_;passa(.4,()=>b.volta_===v&&b.est==='conta');ok(!p._pedra,'andar com a Medusa congelada não vira pedra')}
 {const e=g.MXGrecia.inteiros()[0];b.x=e.x;b.y=e.y-150;ok(!rodada(true,()=>{p.x=e.x;p.y=e.y+44}),'atrás da estátua pode se mexer')}
 // Rastro: a trança passa por onde o herói passou e não encosta em quem segue em frente.
 {b.fim();b.golpeTimer=1e9;g.MXMedusa.reset();zera(p);p.x=360;p.y=600;b.x=360;b.y=330;b.comeca('solta',0,270);passa(3.4,()=>{b.golpeTimer=1e9;p.x+=2.6});equal(p.dano,0,'andando em linha reta a trança não alcança');ok(g.MXMedusa.trancas.length===1,'a trança ainda está atrás dele');g.MXMedusa.trancas.length=0}
 // A cobra que ela arranca aparece no ar desde que sai da mão, e cai longe do pé do herói.
 {const palco=new Proxy({},{get:(o,k)=>k in o?o[k]:nada,set:(o,k,v)=>(o[k]=v,true)});b.fim();b.golpeTimer=1e9;g.MXMedusa.reset();zera(p);p.x=620;p.y=560;b.x=420;b.y=360;b.comeca('solta',p.x-b.x,p.y-b.y);const S=g.MXSerpe,era=S.inteira;let noAr=0,vista=0,perto=1e9;S.inteira=()=>{vista++};passa(2.4,()=>{b.golpeTimer=1e9;const q=g.MXMedusa.trancas[0];if(q?.est!=='voa')return;noAr++;perto=Math.min(perto,Math.hypot(q.x-p.x,q.y-p.y));g.MXMedusa.ents(palco,0).forEach(e=>e.fn())});S.inteira=era;ok(noAr>5&&vista===noAr,`a cobra arremessada some no ar: ${vista} de ${noAr}`);ok(perto>60,'a cobra cai em cima do herói: '+Math.round(perto));g.MXMedusa.trancas.length=0}
 // As pontas de cauda e de língua são as últimas linhas da folha das cobras.
 {const f=fs.readFileSync(path.join(root,'assets/bosses/medusa/serpes.png'));equal([f.readUInt32BE(16),f.readUInt32BE(20)],[16*64,(Math.max(...Object.values(g.MXSerpe.PONTAS))+1)*64],'folha das cobras com 16 direções e todas as pontas')}
 // Cópias que se batem quebram as duas, sem ferir ninguém.
 {b.fim();b.golpeTimer=1e9;g.MXMedusa.reset();zera(p);p.x=700;p.y=600;const k=(x,i)=>({p,x,y:470,e:[-1,1],ms:0,dono:b,est:'viva',dir:'down',anda:0,i});g.MXMedusa.copias.push(k(400,0),k(420,1));passa(.1);equal([g.MXMedusa.copias.length,p.dano],[0,0],'duas cópias que se encostam quebram')}
 // Na metade da vida a máscara cai, com a vida que ela tinha; acima disso, não.
 {const n=luta('BossMedusa',35),c=n.b;c.fim();c.golpeTimer=1e9;c.hp=c.maxHp*.52;n.passa(.3);ok(!c.phase2&&c.est==='anda','cedo demais para virar');c.hp=c.maxHp*.49;n.passa(.1);equal(c.est,'vira','na metade da vida ela se transforma');n.passa(5);ok(c.phase2&&Math.abs(c.hp/c.maxHp-.49)<.01,'a segunda fase começa com a outra metade da vida: '+c.hp/c.maxHp)}
 // Nenhum golpe pula a segunda fase.
 b.fim();b.golpeTimer=1e9;b.hp=-1e6;passa(.1);ok(!b.dead&&b.hp>=1&&b.intocavel,'um golpe enorme não pula a transformação');passa(6);ok(b.phase2&&b.est!=='vira','ela se transforma');ok(b.hp>=b.maxHp*.4,'quem tentou pular ainda encara a segunda fase inteira');equal(g.saque.length,0,'sem prêmio na troca de fase');
 // A obra-prima: quem tem uma pedra na frente escapa do clarão.
 {b.x=560;b.y=330;b.fim();b.golpeTimer=1e9;g.MXMedusa.reset();zera(p);p.x=560;p.y=520;b.comeca('obra',0,190);b.caiu=C.obra.pedras;b.proxima=-1e9;b.parte('encolhe');g.MXGrecia.extras.push({x:560,y:470,radius:25,type:'abrigo',estado:'inteiro',ms:0,dead:false,golpes:0,solto:true});passa((C.obra.encolhe+C.obra.clarao)/1000-.05);ok(!p._pedra&&!p.dano,'a pedra caída protege do clarão');passa(.6);equal([g.MXGrecia.extras.length,b.est],[0,'tonto'],'depois do clarão a pedra some e a vista cansa')}
 for(const [q,x,y] of [['arpao',200,20],['espelhos',160,40],['pente',200,30],['aperta',150,40],['obra',160,60]])golpe(m,q,x,y,C[q].arma);
 // Rodízio: cinco golpes seguidos, cinco diferentes.
 const vistos=[],c=b.comeca;b.comeca=function(q,...r){vistos.push(q);return c.call(this,q,...r)};b.fim();b.golpeTimer=0;b.fila=[];for(let i=0;i<60&&vistos.length<5;i++){zera(p);p.x=700;p.y=520;b.hp=b.maxHp*.4;passa(1)}equal([...vistos].sort(),[...dois].sort(),'rodízio da fúria');
 b.comeca=c;b.fim();b.golpeTimer=1e9;b.hp=0;passa(.1);ok(b.dead,'a Medusa cai');equal([g.saque.length,g.saque[0].includes('escama_gorgona')],[1,true],'a escama sai uma vez');
}
{ // Dupla: quem caiu não é alvo.
 const m=luta('BossMedusa',35),{g,b,passa,heroi}=m;g.gameMode=2;g.player2=heroi(1,680,430);g.player.dead=true;g.player.dano=0;b.x=560;b.y=400;b.fim();b.golpeTimer=1e9;b.comeca('pente',120,30);
 const p1=g.player;g.player={...g.player2,takeDmg:nada};g.player=p1;for(let i=0;i<180;i++){g.MXGrecia.tick(DT);b.update(DT,g.player2.x,g.player2.y)}ok(g.player2.dano>0&&!g.player.dano,'só quem está de pé apanha');
}

// ── Modo Chefão e saída: nada da arena fica para trás ──
{
 const {g,passa}=mundo();g.MXGrecia.erguerAbrigos();passa(1);ok(g.MXGrecia.solidos().length,'as estátuas são sólidas');g.MXWorld.arena='crypt';passa(.1);equal([g.MXGrecia.solidos().length,g.MXGrecia.abrigos.length],[0,0],'trocar de mapa guarda as estátuas');
}
{ // Congelada no meio do puxão: a língua solta e o herói fica onde está.
 const m=luta('BossMedusa',35),{g,b,passa}=m,p=g.player;b.phase2=true;b.fim();b.golpeTimer=1e9;zera(p);b.x=400;b.y=420;p.x=700;p.y=430;b.comeca('arpao',300,10);passa(3,()=>!(b.sub==='puxa'&&b.subMs>120));equal(b.sub,'puxa','a língua fisgou');
 b._degelo=0;b.frozen=true;b.frozenTimer=300;passa(.2);p.x=760;passa(.6);ok(p.x>=755,'depois do gelo o herói voltou puxado para '+p.x.toFixed(0));
 // A barra do painel enche conforme ela perde vida, como nos outros chefes.
 b.hp=b.maxHp*.25;equal(g.MXMedusa.hud().progress,.75,'painel da Medusa ao contrário');
 // Ela dá a volta nas estátuas.
 g.MXWorld.random??=()=>()=>.5;vm.runInContext(read('src/ai/director.js'),g,{filename:'src/ai/director.js'});
 const e=g.MXGrecia.inteiros()[0];let menor=1e9;b.fim();b.hp=b.maxHp;b.x=e.x-150;b.y=e.y+4;zera(p);p.x=e.x+190;p.y=e.y;passa(5,()=>{b.golpeTimer=1e9;if(b.est==='anda')menor=Math.min(menor,Math.hypot(b.x-e.x,b.y-e.y))});ok(b.x>e.x,'ficou presa atrás da estátua');ok(menor>44,'passou por dentro da estátua: '+menor.toFixed(0));
}
{ // Cria de Argos congelada com o raio aceso: ele apaga e não volta.
 const {g,passa}=mundo(),p=g.player,e=inimigo('argos',p.x-200,p.y);g.enemies.push(e);passa(9,()=>!e._raio);ok(e._raio,'o raio saiu');const anda=g.MXGregos.step;g.MXGregos.step=(q,...r)=>q.frozen||anda(q,...r);
 e.frozen=true;passa(.1);ok(!e._raio,'raio aceso com a Cria congelada');e.frozen=false;zera(p);passa(.5);ok(!e._raio&&!p.dano,'o raio voltou depois do gelo');g.MXGregos.step=anda;
 // Na queda do chefe nada disso é desenhado por cima da cena.
 e._raio={x:0,y:0,a:0,L:90,x2:90,y2:0};g.MXDerrota={ativa:()=>true};equal(g.MXGregos.ents({},0).length,0,'raio no meio do golpe final');g.MXDerrota=null;ok(g.MXGregos.ents({},0).length===1,'fora da cena o raio aparece');
}
{ // Onda 32: a festa tem tempo de aparecer e o presente que sobrou vai para o bolso.
 const {g,obj,passa}=mundo();g.MXGrecia.novaOnda(32);obj.startWave(32);passa(.1);g.waveTimer=0;for(let i=0;i<5;i++)g.MXGrecia.mudarFavor(30);ok(obj.canEndWave(32),'plateia conquistada');ok(g.waveTimer>3000,'a onda acabou antes da festa');
 const E=g.MXGrecia.estado(),l=E.voando.filter(o=>o.bom&&o.tipo!==2).length;ok(l>4,'choveu presente');const antes=g.moedas;obj.onWaveEnd(32);equal(g.moedas-antes,l*g.MXGrecia.CFG.favor.moeda,'presente perdido no fim da onda');equal([E.voando.length,E.caidos.length],[0,0],'sobrou presente para a onda seguinte');
 // Morrer ou trocar de mapa não paga nada.
 obj.startWave(32);for(let i=0;i<5;i++)g.MXGrecia.mudarFavor(30);const m=g.moedas;g.MXGrecia.reset();equal(g.moedas,m,'recomeçar pagou presente');
}
{ // A luz do olhar fica no piso e o nome do golpe, dentro da tela.
 const {g}=mundo(),b=g.MXWorld.bounds,pts=[],c=new Proxy({},{get:(o,k)=>k==='lineTo'?(x,y)=>pts.push([x,y]):nada,set:()=>true});g.MXGrecia.pintarOlhar(c,{x:b.l+60,y:b.t+30,a:0,meio:Math.PI,alcance:900},1,true,0);
 ok(pts.length>20&&pts.every(([x,y])=>x>=b.l-14&&x<=b.r+14&&y>=b.t-18&&y<=b.b+12),'luz do olhar na arquibancada');
 const v=[];g.spawnLevelUpNotice=(x,y,t)=>v.push([x,y,t]);g.MXView={w:900,h:480};g.MXCamera={z:1,point:(x,y)=>({x:100+x,y:50+y})};g.MXArena.fala({x:60,y:120},'TRANÇA VIVA · NÃO PISE NO SEU RASTRO!',235);ok(v[0][0]>=100+150&&v[0][1]>=50+90,'nome do golpe fora da tela: '+v[0]);
}
// ── Encaixes ──
// O fogo fica nos muros e o círculo do centro, inteiro à vista: nenhum sorteio do mapa põe objeto ou armadilha em cima.
{const m={console,Math};m.globalThis=m.window=m;vm.createContext(m);for(const f of ['src/world/arena-collision.js','src/world/atlas.js'])try{vm.runInContext(read(f),m,{filename:f})}catch(e){if(f.includes('atlas'))throw e}
 for(let s=1;s<=60;s++){const w=m.MXWorld,area=[2,4,6,9][s%4];w.configure('greece',{left:56,right:56,top:250,bottom:52},area,s*97);const longe=o=>Math.hypot(o.x-w.origin.x,(o.y-w.origin.y-12)/.56)>208+18;ok(!w.props.some(o=>o.type==='torch'),'fogueira no meio da arena');ok(w.props.filter(o=>o.type==='ruin').length>=(area<4?0:6),'sem coluna para se esconder: semente '+s);ok(area<4||[...w.props.filter(o=>o.type==='ruin'),...w.zones].every(longe),'objeto em cima do círculo: semente '+s)}}
// As estátuas e os ídolos têm lugar guardado: nem coluna, nem santuário, nem selo do piso por baixo.
{const m={console,Math,Image:class{},performance:{now:()=>0}};m.globalThis=m.window=m;vm.createContext(m);for(const f of ['src/world/atlas.js','assets/source/greece-ground.js'])vm.runInContext(read(f),m,{filename:f});
 for(let s=1;s<=120;s++){const w=m.MXWorld,area=[2,4,6,9][s%4];w.configure('greece',{left:56,right:56,top:250,bottom:52},area,s*37);const G=m.MXGreciaChao,perto=(l,n)=>l.some(a=>[...w.props,...w.zones].some(o=>Math.hypot(o.x-a.x,o.y-a.y)<n));ok(!perto(G.abrigos(w),92),'algo embaixo de uma estátua: semente '+s+' área '+area);ok(!perto(G.idolos(w),86),'algo embaixo de um ídolo: semente '+s+' área '+area);ok(area<4||w.props.filter(o=>o.type==='ruin').length>=2,'arena sem coluna: semente '+s)}}
// Chave repetida numa tabela apaga a primeira sem avisar.
for(const f of ['src/bosses/medusa.js','src/bosses/chimera.js','src/enemies/greeks.js','src/campaign/greece-campaign.js'])for(const [,l] of read(f).split('const CFG=')[1].split('\n });')[0].replace(/\{[^{}]*(\{[^{}]*\}[^{}]*)*\}/g,'0').matchAll(/^([^]*)$/g)){const k=[...l.matchAll(/(?:^|[,{\s])([a-z]\w*):/gi)].map(v=>v[1]);equal(new Set(k).size,k.length,f+': chave repetida em CFG: '+k.filter((v,i)=>k.indexOf(v)!==i))}
const html=read('index.html');for(const f of ['assets/source/greece-ground.js','src/enemies/greeks.js','src/campaign/greece-campaign.js','src/bosses/greek-tools.js','src/bosses/chimera.js','src/bosses/medusa.js','src/bosses/golpe-final.js','src/campaign/arena-crossing.js'])ok(html.includes(f),'fora do index: '+f);
const spawn={};vm.createContext(spawn);vm.runInContext(read('src/enemies/spawn.js').split('\n}\n')[0]+'\n}\nglobalThis.pickType=pickType;',spawn);for(let w=31;w<=35;w++){const v=new Set();for(let i=0;i<400;i++)v.add(spawn.pickType(w));equal([...v].sort(),['argos','carpideira','hoplita','minotauro'],'inimigos da onda '+w)}
const codex=read('src/ui/menu-codex-system.js');for(const n of ['Quimera','Medusa','Carpideira','Minotauro','Cria de Argos','Hoplita de Pedra'])ok(codex.includes(n),'fora do Códex: '+n);
const atlas=read('assets/atlases/heroes.js');ok((atlas.match(/"?final"?:/g)||[]).length>=5,'algum herói está sem o golpe final');
console.log(`OK: arena validou quatro inimigos, plateia, ídolos, Quimera e as duas fases da Medusa (${checks} verificações).`);
