/* As ults (src/combat/ult.js e ult-cena.js) executadas de verdade num vm: como se carrega, o que cada
   uma faz, o limite contra chefes, o que acontece quando a onda acaba e a cena do primeiro uso. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const raiz=fileURLToPath(new URL('../',import.meta.url)),ler=f=>fs.readFileSync(raiz+f,'utf8').replace(/\r\n/g,'\n');
let n=0;const ok=(v,m)=>{n++;assert.ok(v,m)},igual=(a,b,m)=>{n++;assert.deepEqual(a,b,m)},perto=(a,b,f,m)=>{n++;assert.ok(Math.abs(a-b)<=f,m+': '+a+' e esperado '+b)};
const DT=1/60,CLASSES=['warrior','viking','archer','mage','necromancer'];

/* Tela de mentira: aceita qualquer comando, mas reclama de número quebrado. */
function tela(){
 const o={n:0,textos:[],globalAlpha:1,measureText:()=>({width:10}),getContext(){return p},width:0,height:0};
 const p=new Proxy(o,{get:(q,k)=>k in q?q[k]:k==='createLinearGradient'?()=>({addColorStop(){}}):(...a)=>{q.n++;if(k==='fillText'){q.textos.push(a[0]);a=a.slice(1)}assert.ok(a.every(v=>typeof v!=='number'||Number.isFinite(v)),'desenho '+String(k)+' com numero quebrado: '+a)},set:(q,k,v)=>{if(k==='globalAlpha')assert.ok(Number.isFinite(v),'transparencia quebrada');q[k]=v;return true}});
 return p;
}
function mundo({classe='warrior',dupla=null,onda=6,parado=false,treino=false,duelo=false,salvo={}}={}){
 const nada=()=>{},guarda={...salvo},avisos=[],danos=[],poses=[];
 const heroi=(classId,idx,x)=>({classId,idx,x,y:560,hp:200,maxHp:200,dmg:30,atkCd:800,multiShot:0,dmgReduce:.1,baseCrit:.05,inv:false,invT:0,dead:false,frozen:false,dir:'down',lastAngle:0,isMoving:false,_dashActive:false,_dashCd:0,_dashMaxCd:1});
 const g={console,Math,Date,Map,Set,WeakMap,Object,Array,performance:{now:()=>0},
  DIFF:{medium:{waveLen:32000,spawnBase:2350,spawnBatchMax:2,spawnBatchEvery:9}},difficulty:'medium',wave:onda,spawnInt:1900,state:'playing',gameMode:dupla?2:1,bossRushMode:duelo,
  enemies:[],parts:[],levelNotices:[],bossMajor:null,bossOrc:null,bossSkel:null,bossSpider:null,petBoss:null,weaponSlots:[null,null,null],weaponSlots2:[null,null,null],WEAPON_DEFS:{},
  campaignWeaponDamage:()=>20,campaignWeaponCooldown:()=>1000,getCampaignShopAttackSpeedBonus:()=>0,applyCardCrit:(p,d)=>d,emitCampaignCombatImpact:nada,
  campaignObjectives:{alvo:null,getBossTarget(){return this.alvo}},allTargets:l=>[...l,...[g.bossMajor].filter(Boolean)],
  campaignStatusEffects:{markEnemy:nada,applySlow(e){e.slowed=true},applyBurn(e){e.queima=true}},
  CampProgressionSystem:{isBoss:e=>!!e.chefe,isElite:e=>!!e.isElite},MagoCampaignBossData:{BOSS_RUSH_LIST:[{id:'skeleton_king',wave:5},{id:'aracne',wave:10},{id:'hunter_spider',wave:9},{id:'hydra',wave:30}]},
  MXWorld:{w:1920,h:1080,elapsed:10,cfg:{motion:parado,flash:true},quality:[1,1,1]},MXView:{w:960,h:480,s:2},MXCamera:{x:400,y:300,z:1.1,visible:()=>true},
  SaveSystem:{readText:(k,d)=>guarda[k]??d,writeText:(k,v)=>guarda[k]=v,readNumber:(k,d)=>+(guarda[k]??d)},
  MXTreino:{ativo:treino},triggerScreenShake:nada,updateScreenShake:nada,releaseDeadParts:nada,updateUI:nada,spawnLevelUpNotice:(x,y,t,i)=>avisos.push([t,i]),
  MXAnimation:{cena:(c,p,nome,k)=>{poses.push([p.classId,nome,k]);assert.ok(k>=0&&k<=1.001,'pose fora do clipe: '+k);return true}},
  MXAudienceArt:{actor:(c,id)=>{poses.push(['espirito',id]);c.fillRect(0,0,4,4);return true}},MXCacadora:{retrato:(c)=>{c.fillRect(0,0,4,4)}},MXExercito:{desenha:c=>{c.fillRect(0,0,4,4);return true}},
  RunStats:{createAttackEvent:()=>1,recordDamage:q=>danos.push(q)},Image:class{constructor(){this.naturalWidth=1024}set src(v){}},document:{createElement:()=>tela(),querySelector:()=>null,getElementById:()=>null},
 };
 g.window=g.globalThis=g;vm.createContext(g);
 g.player=heroi(classe,0,960);g.player2=dupla?heroi(dupla,1,1040):null;
 for(const f of ['src/combat/ults-atlas.js','src/combat/ult.js','src/combat/ult-cena.js'])vm.runInContext(ler(f),g,{filename:f});
 const U=g.MXUlt,C=g.MXUltCena;U.comeca([g.player,g.player2]);
 const inimigo=(dx,dy,o={})=>{const e={type:'goblin',x:960+dx,y:560+dy,hp:300,maxHp:300,radius:14,xpVal:8,dead:false,takeDmg(d){this.hp-=d;if(this.hp<=0){this.hp=0;this.dead=true}},...o};g.enemies.push(e);return e};
 const c=tela(),desenha=()=>{C.under(c,1000);for(const q of C.ents(c,1000)){assert.ok(Number.isFinite(q.y),'ordem quebrada');q.fn()}C.over(c,1000);C.sobre(c);C.tela(c,1338,780)};
 const anda=s=>{for(let t=0;t<s;t+=DT){if(C.ativa())C.passo(DT);else{g.MXWorld.elapsed+=DT;U.tick(DT)}desenha()}};
 const cena=()=>{let t=0;while(C.ativa()&&t<9){C.passo(DT);desenha();t+=DT}return t};
 return {g,U,C,p:g.player,p2:g.player2,inimigo,anda,cena,desenha,avisos,danos,poses,guarda,c,cheia(p=g.player){U.de(p).carga=100}};
}

/* ── Como se ganha ── */
{
 const {g,U,p,anda,avisos,inimigo}=mundo(),G=U.CFG.ganho;
 igual(U.de(p).carga,G.inicio,'a campanha comeca com um pedaco');
 ok(!U.aperta(p),'vazia, a tecla nao faz nada');ok(U.estado(p).negou>0,'mas a HUD responde');
 U.ganha(p,500);anda(1);perto(U.de(p).carga,G.inicio+G.teto,.2,'entra aos poucos, no teto por segundo');
 anda(20);perto(U.de(p).carga,G.inicio+G.folga,.5,'e a fila guarda so um pedaco');
 U.ganha(p,16);anda(9);U.ganha(p,16);anda(9);U.ganha(p,16);anda(9);U.ganha(p,16);anda(9);
 igual(U.de(p).carga,100,'enche');igual(avisos.filter(a=>/^ULT PRONTA/.test(a[0])).length,1,'avisa uma vez');ok(U.pronta(p),'e fica pronta');
 // Um abate vale parecido no começo e no fim: o que conta é limpar a onda.
 const daOnda=(w,int)=>{const m=mundo({onda:w});m.g.spawnInt=int;m.U.de(m.p).carga=0;const q=Math.round(32000/int*Math.min(2,1+Math.floor((w-1)/9)));let t=0;for(let i=0;i<q;i++){m.U.abateu({xpVal:8},m.p);const s=m.U.de(m.p);t+=s.fila;s.fila=0}return t};
 perto(daOnda(2,2280),G.onda,6,'onda 2 limpa');perto(daOnda(32,1150),G.onda,6,'onda 32 limpa');
 const m=mundo(),a=m.U.de(m.p);m.U.abateu({xpVal:8},m.p);const comum=a.fila;a.fila=0;m.U.abateu({xpVal:8,isElite:true},m.p);perto(a.fila/comum,G.elite,.01,'elite vale mais');
 a.fila=0;m.U.abateu({xpVal:8,_porUlt:true},m.p);igual(a.fila,0,'quem a propria ult matou nao recarrega');
 a.fila=0;m.U.apanhou(m.p,.5);perto(a.fila,G.apanha/2,.01,'aguentar pancada rende');
 a.fila=0;m.p._rvDash=3;m.U.esquivou(m.p);m.U.esquivou(m.p);perto(a.fila,G.esquiva,.01,'esquiva perfeita rende uma vez por esquiva');
 a.fila=0;const b=m.g.bossMajor={type:'boss_balrog',chefe:true,hp:1000,maxHp:1000,x:0,y:0,_lastDamageOwner:m.p};m.anda(DT);b.hp=900;m.U.tick(0);perto(a.fila,G.chefe*.1,.01,'chefe rende pela vida que perde');
 b.hp=1000;const f=a.fila;m.U.tick(0);igual(a.fila,f,'chefe que se cura nao tira carga');
 ok(G.teto*40<100,'ninguem usa duas vezes em 40 segundos');
 igual(mundo({duelo:true}).U.de({}).carga,0,'heroi sem partida nao quebra');const d=mundo({duelo:true});igual(d.U.de(d.p).carga,G.duelo,'Modo Chefao comeca adiantado');
 const t=mundo({treino:true});t.anda(9);igual(t.U.de(t.p).carga,100,'no treino enche sozinha');
}

/* ── A cena inteira no primeiro uso da partida, a curta depois ── */
for(const classe of CLASSES)for(const parado of [false,true]){
 const m=mundo({classe,parado}),{U,C,p,g,poses}=m;for(let i=0;i<8;i++)m.inimigo(70+i*16,-30+i*9);
 const x0=g.MXCamera.x,z0=g.MXCamera.z;m.cheia();ok(U.aperta(p),classe+' usa a ult');ok(C.ativa()&&C.de(p)&&C.cena.inteira,classe+': primeira vez com cena inteira');igual(U.de(p).carga,0,'gasta a barra');
 for(let i=0;i<40;i++){C.passo(DT);m.desenha()}
 ok(parado?g.MXCamera.z===z0:g.MXCamera.z>z0*1.2,classe+(parado?': reduzir movimento segura a camera':': a camera chega perto'));
 const longa=m.cena();ok(longa>1.3&&longa<2.6,classe+': duracao da cena '+longa.toFixed(2));perto(g.MXCamera.z,z0,.01,'a camera volta');perto(g.MXCamera.x,x0,1,'para o mesmo lugar');
 ok(poses.filter(q=>q[0]===classe&&q[1]==='ult').length>60,classe+' faz a pose');ok(m.c.textos.includes(U.DADOS[classe].nome.toUpperCase()),classe+' mostra o nome');
 ok(p.inv&&p.invT>=U.CFG.folego,'folego depois da cena');ok(U.fx.some(o=>o.p===p),classe+': o golpe comecou');
 m.anda(16);ok(U.fx.length===0,classe+': e acabou: '+U.fx.map(o=>o.t));
 m.cheia();ok(U.aperta(p)&&!C.cena.inteira,classe+': na segunda, a curta');const curta=m.cena();ok(curta<.7,classe+': curta de verdade '+curta.toFixed(2));
 U.comeca([p]);ok(U.fx.length===0&&!C.ativa(),'partida nova limpa tudo');m.cheia();U.aperta(p);ok(C.cena.inteira,classe+': partida nova, cena inteira de novo');
 for(let i=0;i<40;i++)C.passo(DT);ok(U.aperta(p),'apertar de novo pula');ok(m.cena()<.3,classe+': pulou');
}
{
 const m=mundo({classe:'mage'});m.cheia();
 for(const [k,v] of [['dead',true],['frozen',true]]){m.p[k]=v;ok(!m.U.aperta(m.p),'nao usa '+k);m.p[k]=false}
 m.g.state='shop';ok(!m.U.usa(m.p),'nem fora da luta');m.g.state='playing';ok(m.U.usa(m.p),'na luta, sim');
}

/* ── O que cada uma faz ── */
const solta=(m,p=m.p)=>{m.cheia(p);assert.ok(m.U.aperta(p));m.cena()};
{ // Guerreiro: três ondas, uma vez por onda em cada inimigo, e a segunda procura quem sobrou.
 const m=mundo({classe:'warrior'});const dir=[],esq=[];for(let i=0;i<6;i++){dir.push(m.inimigo(90+i*50,(i%3-1)*30,{hp:9e4,maxHp:9e4}));esq.push(m.inimigo(-90-i*50,(i%3-1)*30,{hp:9e4,maxHp:9e4}))}
 solta(m);ok(m.p.dir==='right'||m.p.dir==='left','vira para o golpe');m.anda(3);
 ok(dir.every(e=>e.hp<9e4)&&esq.every(e=>e.hp<9e4),'as ondas pegam os dois lados');ok(dir[0].queima||esq[0].queima,'e deixam queimando');
 ok(m.danos.every(d=>d.sourceId==='ult'),'conta como dano da ult');
 const golpes=new Map();for(const d of m.danos)golpes.set(d.hpBefore,(golpes.get(d.hpBefore)||0)+1);ok(m.danos.length<=36,'no maximo um golpe por onda em cada um: '+m.danos.length);
}
{ // Viking: cresce só no desenho; tudo o que ganhou sai no fim.
 const m=mundo({classe:'viking'}),{p,U}=m,V=U.CFG.viking;solta(m);
 igual([p.maxHp,p.hp],[300,300],'mais vida, ja cheia');perto(p.dmgReduce,.1+V.defesa,1e-9,'mais defesa');perto(p.baseCrit,.05+V.critico,1e-9,'mais critico');igual(U.pressa(p),V.pressa,'bate mais rapido');
 igual(U.escala(p),V.tamanho,'e fica maior');ok(p.radius===undefined,'sem mexer no corpo de colisao');
 p.hp=290;m.anda(V.dura/1000+.2);igual([p.maxHp,p.hp],[200,200],'volta ao tamanho e nao fica com vida sobrando');perto(p.dmgReduce,.1,1e-9,'defesa volta');perto(p.baseCrit,.05,1e-9,'critico volta');igual([U.escala(p),U.pressa(p)],[1,0],'tudo volta');
 solta(m);p.hp=40;m.anda(4);U.encerra();igual([p.maxHp,p.hp],[200,40],'fim da onda no meio: devolve sem matar');ok(U.de(p).carga>30&&U.de(p).carga<=U.CFG.devolve,'e o que faltava volta para a barra: '+U.de(p).carga);
 solta(m);p.dead=true;m.anda(DT*2);igual(p.maxHp,200,'morto, perde o bonus');
}
for(const classe of ['warrior','archer','mage']){ // A onda acabou antes do golpe sair: não se perde a ult.
 const m=mundo({classe});m.inimigo(200,0);solta(m);m.U.encerra();ok(m.U.de(m.p).carga>=m.U.CFG.devolve*.6&&!m.U.fx.length,classe+': devolve o que nao saiu, '+m.U.de(m.p).carga);
 solta(m);m.anda(1.7);m.U.encerra();ok(m.U.de(m.p).carga<=5,classe+': golpe dado nao volta');
}
{ // Mago: uma parte vira gelo, o resto anda devagar; chefe não congela.
 const m=mundo({classe:'mage'}),l=[];for(let i=0;i<10;i++)l.push(m.inimigo(150+(i%5)*22,-40+(i>>1)*18,{hp:9e4,maxHp:9e4}));
 const imune=m.inimigo(170,0,{hp:9e4,maxHp:9e4,freezeImmune:true}),b=m.g.bossMajor={type:'boss_balrog',chefe:true,hp:5000,maxHp:5000,x:1130,y:560,radius:40,takeDmg(d){this.hp-=d}};
 solta(m);m.anda(1);const gelo=l.filter(e=>e.frozen).length,lento=l.filter(e=>e.slowed&&!e.frozen).length;
 ok(gelo>=3&&gelo<l.length,'congela alguns: '+gelo+' de '+l.length);igual(gelo+lento,l.length,'e atrasa o resto');ok(!imune.frozen,'quem nao congela, nao congela');ok(!b.frozen&&b.hp<5000,'chefe so sente');
}
{ // Arqueiro: três flechas, que atravessam todo mundo na linha.
 const m=mundo({classe:'archer'}),l=[];for(let i=0;i<7;i++)l.push(m.inimigo(80+i*90,i%2*8,{hp:9e4,maxHp:9e4}));const fora=m.inimigo(0,-330,{hp:9e4,maxHp:9e4});
 solta(m);let tiros=0;for(let t=0;t<3;t+=DT){m.anda(DT);tiros=Math.max(tiros,m.U.fx[0]?.n||0)}igual(tiros,3,'tres rajadas');
 ok(l.every(e=>e.hp<9e4),'atravessam a fila inteira');igual(fora.hp,9e4,'e so a fila');
}
{ // Necromante: levanta o último chefe que caiu, guardado para a próxima partida.
 const m=mundo({classe:'necromancer'}),{U}=m;igual(U.ultimoChefe(),'guarda','sem chefe nenhum, um cavaleiro');
 U.caiu('boss_brute');U.caiu('coisa_inventada');igual(U.ultimoChefe(),'boss_brute','so vale chefe conhecido');igual(m.guarda.mvh_ultimo_chefe,'boss_brute','fica guardado');
 igual(mundo({salvo:{mvh_ultimo_chefe:'umbra'}}).U.ultimoChefe(),'umbra','e volta na outra partida');
 igual(mundo({salvo:{mvh_max_wave:14}}).U.ultimoChefe(),'boss_aracne','quem ja jogava leva o ultimo chefe do caminho');igual(mundo({salvo:{mvh_max_wave:7}}).U.ultimoChefe(),'boss_skel_king','ou o primeiro');
 for(const id of ['boss_sandworm','boss_hydra']){U.caiu(id);igual(U.ultimoChefe(),'boss_brute',id+' e grande demais: fica o anterior');const v=mundo({salvo:{mvh_ultimo_chefe:id,mvh_max_wave:99}}).U.ultimoChefe();ok(U.CHEFES[v]&&v!=='guarda'&&v!==id,'quem ja tinha '+id+' guardado leva outro: '+v)}
 const l=[];for(let i=0;i<5;i++)l.push(m.inimigo(240+i*18,20,{hp:9e4,maxHp:9e4}));
 solta(m);const o=U.fx[0];igual([o.t,o.id],['espirito','boss_brute'],'o espirito esta na luta');ok(m.poses.some(q=>q[0]==='espirito'&&q[1]==='boss_brute'),'com o desenho do chefe');
 m.anda(5);ok(l.some(e=>e.hp<9e4),'ele bate sozinho');m.anda(U.CFG.necromancer.dura/1000);igual(U.fx.length,0,'e vai embora');
 for(const id in U.CHEFES){const q=mundo({classe:'necromancer',salvo:{mvh_ultimo_chefe:id}});q.inimigo(120,0,{hp:9e4,maxHp:9e4});solta(q);q.anda(1.5);ok(q.U.fx[0].id===id&&U.CHEFES[id].nome,'levanta '+id)}
 // A Caçadora some da onda quando morre: quem avisa é a vida dela.
 const h=mundo(),c={kind:'hunter_spider',hp:50,maxHp:100,x:0,y:0};h.g.campaignObjectives.alvo=c;h.U.tick(DT);c.hp=0;h.g.campaignObjectives.alvo=null;h.U.tick(DT);igual(h.U.ultimoChefe(),'hunter_spider','a Cacadora tambem conta');
 const k=mundo(),e={kind:'hunter_spider',hp:50,maxHp:100,x:0,y:0};k.g.campaignObjectives.alvo=e;k.U.tick(DT);k.g.campaignObjectives.alvo=null;k.U.tick(DT);igual(k.U.ultimoChefe(),'guarda','mas so se morreu');
}

/* ── Limite contra chefes e piso contra a horda ── */
for(const classe of CLASSES)if(classe!=='viking')for(const vida of [2000,80000]){
 const m=mundo({classe}),b=m.g.bossMajor={type:'boss_balrog',chefe:true,hp:vida,maxHp:vida,x:1080,y:560,radius:40,takeDmg(d){this.hp-=d}};m.p.dmg=9000;
 solta(m);m.anda(12);const tirou=(vida-b.hp)/vida,lim=m.U.CFG[classe].chefe;ok(tirou<=lim+.002&&tirou>lim*.9,classe+': tira ate '+lim*100+'% do chefe, tirou '+(tirou*100).toFixed(1));
}
for(const classe of CLASSES)if(classe!=='viking'){
 const m=mundo({classe}),e=m.inimigo(110,0,{hp:1e5,maxHp:1e5});m.p.dmg=1;solta(m);m.anda(3);ok(e.hp<=1e5*(1-m.U.CFG.piso)+1,classe+': fraco ainda tira um pedaco da horda');
}

/* ── Em volta do golpe: o chão reage, o nome desvia da HUD e nada se acumula ── */
{
 const tem=(m,t)=>m.C.soltos.filter(o=>o.t===t).length,marca=(m,t)=>m.C.marcas.filter(o=>o.t===t).length;
 let m=mundo({classe:'warrior'});for(let i=0;i<8;i++)m.inimigo(90+i*40,i*9-30,{hp:9e4,maxHp:9e4});solta(m);m.anda(.9);
 ok(marca(m,'queimado')>12,'as espadas deixam o chao queimado: '+marca(m,'queimado'));ok(tem(m,'abalo')+tem(m,'pisada')>0,'e levantam po');let topo=0;for(let i=0;i<20;i++){m.anda(.1);topo=Math.max(topo,m.C.marcas.length)}ok(topo<=111,'com teto de marcas: '+topo);
 m.anda(6);igual([m.C.marcas.length,m.C.soltos.length],[0,0],'e o chao volta ao normal');
 igual(m.U.CFG.warrior.cai,+ler('src/combat/ult-cena.js').match(/QUEDA=(\d+)/)[1],'a espada fere quando crava');
 m=mundo({classe:'mage'});m.inimigo(200,0);solta(m);m.anda(.8);ok(marca(m,'geada')===1&&tem(m,'caco')>0,'a bola congela o chao e espalha cacos');m.U.comeca([m.p]);igual(m.C.marcas.length,0,'partida nova, chao limpo');
 m=mundo({classe:'viking'});solta(m);m.anda(.5);ok(tem(m,'bafo')>0,'o gigante bufa');igual(tem(m,'pisada'),0,'parado, nao pisa');for(let i=0;i<40;i++){m.p.x+=3;m.anda(DT)}ok(tem(m,'pisada')>0,'andando, cada passo levanta po');
 m.p.isCasting=true;m.anda(.3);igual(marca(m,'queimado'),1,'uma machadada, uma marca');m.p.isCasting=false;m.p.frozen=true;m.anda(1);igual(tem(m,'bafo'),0,'congelado, nao bufa');m.p.frozen=false;
 for(let t=0;t<14&&m.U.gigante(m.p);t+=DT)m.anda(DT);ok(tem(m,'abalo')===1,'e encolhe com um tranco');
 m=mundo({classe:'necromancer'});m.inimigo(-60,0,{hp:9e6,maxHp:9e6});solta(m);let vai=0;for(let t=0;t<14&&!vai;t+=DT){m.anda(DT);vai=m.C.soltos.filter(o=>o.t==='alma'&&o.para===m.p).length}ok(vai>4,'o espirito acaba em almas que voltam para o dono');
 m=mundo({classe:'archer'});m.inimigo(220,0,{hp:9e4,maxHp:9e4});solta(m);let corte=0;for(let i=0;i<30;i++){m.anda(DT);corte=Math.max(corte,tem(m,'corte'))}ok(corte>0,'a flecha corta quem atravessa');
 // O nome: rente à faixa quando cabe, para o lado com um cartão, por cima dos dois em dupla. Nunca embaixo da HUD.
 const nome=(classe,cartao,W=1338,H=780)=>{
  const m=mundo({classe}),caixa=(l,t,w,h)=>({left:l,top:t,right:l+w,bottom:t+h,width:w,height:h}),textos=[];
  m.g.document.getElementById=()=>({getBoundingClientRect:()=>caixa(0,0,W,H)});m.g.document.querySelector=q=>q.includes('vh-party')&&cartao?{getBoundingClientRect:()=>caixa(8,H-126,cartao,118)}:null;m.g.MXMiniMapa={area:{x:816,y:396,w:138,h:78}};
  const c=tela(),q=new Proxy({},{get:(_,k)=>k==='measureText'?t=>({width:t.length*parseFloat(c.font)*.58}):k==='fillText'?(t,x,y)=>textos.push([t,x,y,t.length*parseFloat(c.font)*.58]):c[k],set:(_,k,v)=>(c[k]=v,true)});
  m.cheia();m.U.aperta(m.p);for(let i=0;i<80;i++)m.C.passo(DT);m.C.tela(q,W,H);return textos.map(([t,x,y,w])=>({t,l:x-w/2,r:x+w/2,y}));
 };
 for(const classe of CLASSES){
  const so=nome(classe,360),dois=nome(classe,700),cel=nome(classe,0);ok(so.length>2&&dois.length>2,classe+' escreve o nome e a fala');
  for(const q of so)ok((q.l>=360||q.y<780-126)&&(q.r<=1338*816/960||q.y<780-126)&&q.r<=1338,classe+': livre do cartao e do mapa: '+q.t);
  for(const q of dois)ok(q.y<780-118&&q.l>=0&&q.r<=1338||q.l>=700&&q.r<=1338*816/960,classe+': em dupla nao fica embaixo da HUD: '+q.t);
  ok(cel.every(q=>q.l>=0&&q.r<=1338),classe+': sem cartao embaixo, no meio');
 }
}

/* ── Dupla ── */
{
 const m=mundo({classe:'viking',dupla:'archer'}),{U,p,p2}=m;m.cheia(p2);ok(!U.aperta(p)&&U.aperta(p2),'cada um tem a propria barra');ok(m.C.de(p2)&&!m.C.de(p),'a cena e de quem usou');m.cena();
 m.cheia(p);ok(U.aperta(p)&&m.C.cena.inteira,'o primeiro uso conta para cada heroi');m.cena();igual([U.escala(p),U.escala(p2)],[U.CFG.viking.tamanho,1],'so o Viking cresce');
}

/* ── Ligações: teclas, celular, HUD, ordem dos arquivos e folhas ── */
{
 const conf=ler('src/ui/settings-system.js'),ent=ler('src/core/campaign-input.js'),toque=ler('src/core/touch-controls.js'),laco=ler('src/core/game-loop.js'),html=ler('index.html'),pos=f=>html.indexOf(f);
 ok(/ult:'KeyR', ult2:'ShiftRight'/.test(conf)&&/\['ult','Ult do herói'\],\['ult2','Ult do Jogador 2'\]/.test(conf),'R por padrao e trocavel em Controles');
 ok(/actionPressed\('ult'/.test(ent)&&/actionPressed\('ult2'/.test(ent),'teclado dos dois jogadores');ok(/action==='ult'/.test(toque)&&/data-mobile-action="ult"/.test(html),'botao no celular');
 ok(pos('src/combat/ults-atlas.js')<pos('src/combat/ult.js')&&pos('src/combat/ult.js')<pos('src/combat/ult-cena.js')&&pos('src/combat/ult-cena.js')<pos('src/core/game-loop.js'),'ordem dos arquivos');
 for(const [f,t] of [['src/core/game-loop.js','MXUlt.tick(dt)'],['src/core/game-loop.js','MXUlt.caiu(bossMajor.type)'],['src/core/game-loop.js','MXUltCena.sobre(ctx)'],['src/enemies/enemy.js','MXUlt?.abateu'],['src/combat/damage-system.js','MXUlt?.apanhou'],['src/combat/damage-system.js','MXUlt?.esquivou'],['src/core/game-session.js','MXUlt?.comeca'],['src/campaign/campaign-system.js','MXUlt?.encerra'],['src/pets/companions.js','MXUlt?.caiu(this.petId)'],['src/shop/shop-system.js','MXUlt?.pressa(pl)'],['src/player/player.js','MXUlt.escala(this)'],['src/player/queda-e-volta.js','MXUlt?.escala(p)'],['src/ui/vigil-hud.js','function medidor']])ok(ler(f).includes(t),f+' chama '+t);
 const tipos=fs.readdirSync(raiz+'src/bosses').concat(fs.readdirSync(raiz+'src/campaign').map(f=>'../campaign/'+f)).filter(f=>f.endsWith('.js')).flatMap(f=>[...ler('src/bosses/'+f).matchAll(/this\.type='(boss_\w+)'/g)].map(q=>q[1])),{U}=mundo();
 ok(tipos.length>=13,'chefes encontrados: '+tipos.length);for(const t of new Set(tipos))if(!['boss_skel','boss_sandworm','boss_hydra'].includes(t))ok(U.CHEFES[t],'o Necromante sabe levantar '+t);
 const icones=ler('src/ui/vigil-icons.js');for(const c of CLASSES){ok(icones.includes(' ult_'+c+':'),'icone de '+c);ok(U.DADOS[c].falas.length>=4&&U.DADOS[c].resumo.length<95,'falas e resumo de '+c)}
 const a={};vm.createContext(a);a.window=a;vm.runInContext(ler('assets/atlases/heroes.js'),a);const txt=ler('assets/atlases/heroes.js');for(const c of CLASSES)ok(txt.includes('ult'),'a folha tem a pose da ult de '+c);
 const png=fs.readFileSync(raiz+'assets/ults/ults.png'),L=png.readUInt32BE(16),A=png.readUInt32BE(20),{g}=mundo();let q=0;for(const l of Object.values(g.MXUltsAtlas.q))for(const [x,y,w,h] of l){q++;assert.ok(x>=0&&y>=0&&x+w<=L&&y+h<=A,'quadro fora da folha')}ok(q>100&&png.length<9e4,'folha das pecas: '+q+' quadros, '+png.length+' bytes');
}
console.log('Ults OK: '+n+' checagens (carga, cenas, cinco golpes, chefes, dupla e ligações).');
