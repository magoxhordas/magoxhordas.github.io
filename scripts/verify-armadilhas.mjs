/* Os círculos do chão (src/world/armadilhas.js), executados de verdade num vm:
   onde pegam, quem pegam, quantas vezes e o que fazem em cada região. E o laço no corpo
   (src/rendering/body-fx.js) desenhado em cada tipo: um erro ali apaga a tela no meio do quadro. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const raiz=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ler=a=>fs.readFileSync(path.join(raiz,a),'utf8').replace(/\r\n/g,'\n');
let n=0;const ok=(c,m)=>{assert.ok(c,m);n++},igual=(a,b,m)=>{assert.deepEqual(a,b,m);n++};

function tela(){
 const c={pontos:0,copias:0,canvas:null,globalAlpha:1,getTransform:()=>({a:2,b:0,c:0,d:2,e:0,f:0}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})};
 return new Proxy(c,{get:(o,k)=>k in o?o[k]:k==='fillRect'?(...a)=>{assert.ok(a.every(Number.isFinite),'retangulo com numero quebrado: '+a);o.pontos++}:k==='drawImage'?()=>{o.copias++}:()=>({addColorStop(){}}),set:(o,k,v)=>(o[k]=v,true)});
}
function jogo(){
 const avisos=[],feridos=[],marcas=[],esquivas=[];
 const w={arena:'forest',elapsed:100,zones:[],cfg:{motion:false},dist:(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)};
 const m={console,Math,performance:{now:()=>5000},MXWorld:w,avisos,feridos,marcas,esquivas,horda:[],servos:[],evento:false,bossRushMode:false,
  document:{createElement:()=>{const c=tela();const el={width:0,height:0,getContext:()=>c};c.canvas=el;return el}},
  MXCamera:{visible:()=>true},campaignEvents:{isActive:()=>m.evento},
  campaignStatusEffects:{markEnemy:(e,q)=>marcas.push([e,q])},MXCombat:{dodge:p=>esquivas.push(p)},
  spawnLevelUpNotice:(x,y,t,i)=>avisos.push([t,i]),spawnParts(){},
  NecromancerSystem:{hurtSummon:(s,d)=>feridos.push([s,d])},
  MXDevorador:{horda:()=>m.horda,servos:()=>m.servos,fereHorda:(e,d)=>feridos.push([e,d])}};
 m.globalThis=m;m.window=m;vm.createContext(m);vm.runInContext(ler('src/world/armadilhas.js'),m);return m;
}
const heroi=(x=0,y=0)=>({classId:'warrior',idx:0,x,y,hp:100,maxHp:100,radius:14,danos:[],takeDmg(d){this.danos.push(d);this.hp-=d}});
const zona=()=>({x:0,y:0,radius:39,phase:0});
const noBote=(m,volta=20)=>{m.MXWorld.elapsed=volta*m.MXArmadilhas.CICLO+m.MXArmadilhas.BOTE+.1};
const ARENAS={crypt:'dano',forest:'teia',snow:'gelo',desert:'areia',volcano:'dano',ship:'corda',greece:'serpente'};

/* ── Onde pega: o pé dentro do aro, em todas as regiões ── */
for(const [arena,efeito] of Object.entries(ARENAS)){
 const m=jogo(),A=m.MXArmadilhas;m.MXWorld.arena=arena;let mudas=0,longe=0,volta=20;
 for(let y=-70;y<=70;y+=5)for(let x=-60;x<=60;x+=5){
  const p=heroi(x,y),z=zona();m.MXWorld.zones=[z];noBote(m,volta++);A.tick([p]);
  const pegou=Boolean(p._laco)||p.hp<100,d=Math.hypot(x,y+14);
  if(d<=39&&!pegou)mudas++;if(d>44&&pegou)longe++;
 }
 igual([mudas,longe],[0,0],arena+': todo pe dentro do circulo e pego, e nenhum de fora');
 const p=heroi(0,-14);m.MXWorld.zones=[zona()];
 for(const t of [1,4,5]){m.MXWorld.elapsed=A.CICLO*300+t;A.tick([p]);ok(!p._laco&&p.hp===100,arena+': dormindo ou avisando nao pega')}
 m.marcas.length=0;noBote(m,301);A.tick([p]);
 if(efeito==='dano'){ok(p.hp<100&&!p._laco,arena+' fere');igual(m.marcas.length,1,arena+' marca o corpo')}
 else{igual(p._laco.tipo,efeito,arena+' prende com '+efeito);ok(p._rvSnare>m.MXWorld.elapsed+1&&p.hp===100,arena+' segura o passo');igual(A.preso(p).tipo,efeito,arena+' aparece no corpo')}
 igual(m.avisos.at(-1)[0],A.REGIAO[arena].nome,arena+' diz o nome');
 const antes=p.danos.length;m.MXWorld.elapsed+=.2;A.tick([p]);igual(p.danos.length,antes,arena+': um disparo pega uma vez');

 /* Horda e exército do Necromante também pisam. */
 const e={x:5,y:0,radius:16,hp:200,maxHp:200},s={x:-5,y:0,radius:12,hp:50,maxHp:50},fora={x:90,y:0,radius:16,hp:200,maxHp:200};
 m.horda=[e,fora];m.servos=[s];m.feridos.length=0;noBote(m,302);A.tick([]);
 if(efeito==='dano')igual(m.feridos.map(q=>q[0]),[e,s],arena+' fere horda e exercito');
 else{ok(e._laco&&s._laco&&!fora._laco,arena+' prende horda e exercito');ok(e._veilRoot>=1,arena+': o inimigo preso para no lugar')}
 const quantos=m.feridos.length;m.MXWorld.elapsed+=.2;A.tick([]);igual(m.feridos.length,quantos,arena+': a horda tambem so uma vez');
}

/* ── Quem escapa, e quando o disparo não pode ser gasto à toa ── */
{
 const m=jogo(),A=m.MXArmadilhas,p=heroi(0,-14);m.MXWorld.zones=[zona()];
 p._dashActive=true;noBote(m,30);A.tick([p]);ok(!p._laco&&m.esquivas.length===1,'a esquiva escapa');
 p._dashActive=false;noBote(m,31);A.tick([p]);ok(p._laco,'sem esquiva, prende');
 p._dashActive=true;m.MXWorld.elapsed+=.1;A.tick([p]);ok(!p._laco&&!p._rvSnare,'a esquiva arrebenta o laco');
 const q=heroi(0,-14);m.MXWorld.arena='volcano';q.inv=true;noBote(m,40);A.tick([q]);igual(q.hp,100,'piscando nao sofre');
 q.inv=false;m.MXWorld.elapsed+=.3;A.tick([q]);ok(q.hp<100,'e o circulo aceso ainda pega quando ele volta');
 // Um evento começa com o círculo aceso e pausa a conta: a volta seguinte tem de disparar.
 const r=heroi(0,-14);noBote(m,50);A.tick([r]);const hp=r.hp;noBote(m,54);A.tick([r]);ok(r.hp<hp,'depois de um evento o circulo dispara de novo');
 const elite={x:0,y:0,radius:20,hp:900,maxHp:900,isElite:true,slowImmune:true};m.MXWorld.arena='forest';m.horda=[elite];noBote(m,60);A.tick([]);ok(!elite._laco,'elite que nada segura nao prende');
 const v=heroi(0,-14);noBote(m,70);A.tick([v]);m.MXWorld.elapsed+=A.PRENDE+.01;igual(A.preso(v),null,'o laco solta sozinho');igual(v._laco,null,'e nao fica guardado');
 const u=heroi(0,-14);noBote(m,80);A.tick([u]);m.MXWorld.elapsed=2;igual(A.preso(u),null,'laco de outra arena nao vale depois do relogio zerar');
 const [d,l]=[heroi(0,-14),heroi(6,-14)];l.idx=1;noBote(m,90);A.tick([d,l]);ok(d._laco&&l._laco,'em dupla, os dois sao pegos');
}

/* ── O bote desenhado ── */
for(const arena of Object.keys(ARENAS)){
 const m=jogo(),A=m.MXArmadilhas;m.MXWorld.arena=arena;m.MXWorld.zones=[zona()];
 const f=A.folha(arena);ok(f.width===496&&f.height===128&&f.getContext('2d').pontos>300,arena+': folha do bote desenhada');ok(A.folha(arena)===f,arena+': uma vez so');
 noBote(m,20);A.tick([]);const l=A.ents(tela());igual(l.length,2,arena+': metade atras, metade na frente');ok(l[0].y<l[1].y,arena+': na ordem');for(const q of l)q.fn();
 m.evento=true;igual(A.ents(tela()).length,0,arena+': some durante o evento');
}

/* ── O laço no corpo, em herói e em inimigo ── */
{
 const m=jogo();Object.assign(m,{ctx:tela(),ArcanumAccessibility:undefined});
 for(const a of ['src/rendering/pixel-fx.js'])if(fs.existsSync(path.join(raiz,a)))vm.runInContext(ler(a),m);
 vm.runInContext(ler('src/rendering/body-fx.js'),m);const B=m.MXBodyFx;
 for(const tipo of ['teia','gelo','areia','corda','serpente'])for(const classId of ['mage',undefined])for(const resta of [1.2,.6,.05]){
  const e={classId,type:'spider',x:80,y:80,radius:16,hp:9,maxHp:9,_laco:{tipo,de:m.MXWorld.elapsed-(1.25-resta),ate:m.MXWorld.elapsed+resta}};
  let pintou=0;ok(B.precisa(e),tipo+' pede pintura');
  assert.doesNotThrow(()=>B.paint(e,tela(),100,()=>{pintou++;return true},{lado:40,cima:50,baixo:30,pe:14}),tipo+' '+(classId||'inimigo'));n++;igual(pintou,1,tipo+': o corpo e desenhado uma vez');
 }
}

/* ── Ligado no jogo ── */
const exp=ler('src/world/expedition.js'),pl=ler('src/player/player.js'),necro=ler('src/classes/necromancer/necromancer-system.js'),laco=ler('src/core/game-loop.js'),idx=ler('index.html');
ok(exp.includes('MXArmadilhas.tick(heroes)')&&exp.includes('delete p._laco'),'a expedicao move os circulos e limpa o laco ao trocar de arena');
ok(pl.includes('MXArmadilhas.LENTO'),'o heroi preso anda mais devagar');ok(necro.includes('MXArmadilhas?.preso(summon)'),'o exercito preso nao anda');ok(laco.includes('MXArmadilhas.ents(ctx)'),'o bote entra na fila de desenho');
ok(idx.indexOf('world/armadilhas.js')>idx.indexOf('world/atlas.js')&&idx.indexOf('world/armadilhas.js')<idx.indexOf('world/expedition.js'),'carregado entre o mapa e a expedicao');
console.log('Armadilhas do chao verificadas: '+n+' checagens.');
