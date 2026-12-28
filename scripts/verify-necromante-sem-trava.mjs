/* Necromante sem trava, totem que dura e herói sempre presente na tela de capítulo.
 *
 * O jogo congelava quando um aliado apanhava: o desenho ligava ctx.filter e pintava o
 * boneco pixel a pixel, e o navegador refazia o filtro da tela inteira a cada pixel.
 * Aqui o código roda de verdade, com um canvas que conta o que foi pedido.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const raiz=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ler=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let total=0;
const ok=(c,m)=>{total++;assert(c,m)};

/* ── Nenhum filtro no canvas da arena ── */
const andar=d=>fs.readdirSync(path.join(raiz,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?andar(d+'/'+e.name):e.name.endsWith('.js')?[d+'/'+e.name]:[]);
for(const f of andar('src')){
 const s=ler(f).replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
 ok(!/\b(?:ctx|renderCtx|g)\.filter\s*=/.test(s),f+': ctx.filter na arena congela o jogo; tinja uma imagem pequena antes');
}

/* ── Canvas de mentira ── */
function tela(){
 const n={retangulos:0,imagens:0,filtros:0,sombras:0};
 const c={canvas:{width:640,height:480},globalAlpha:1,fillStyle:'',n,
  save(){},restore(){},translate(){},scale(){},rotate(){},transform(){},setTransform(){},clearRect(){},beginPath(){},fill(){},stroke(){},arc(){},ellipse(){},moveTo(){},lineTo(){},
  fillRect(x,y,w,h){n.retangulos++;ok(Number.isFinite(x+y+w+h),'retangulo com numero invalido')},
  drawImage(im,...r){n.imagens++;ok(r.every(Number.isFinite),'imagem com numero invalido')},
  getTransform:()=>({a:2,b:0,c:0,d:2,e:0,f:0})};
 Object.defineProperty(c,'filter',{set(){n.filtros++}});
 Object.defineProperty(c,'shadowBlur',{get:()=>0,set(v){if(v)n.sombras++}});
 return c;
}
const pedidas=[];
class Imagem{constructor(){pedidas.push(this);this.naturalWidth=0}}
let relogio=0;
const mundo={console,Math,Map,WeakMap,Set,Number,Object,Array,JSON,Infinity,Date,
 performance:{now:()=>relogio},Image:Imagem,
 document:{createElement:()=>{const c=tela();return {width:0,height:0,getContext:()=>c}}}};
mundo.window=mundo.globalThis=mundo;
vm.createContext(mundo);
const rodar=(f,s=ler(f))=>vm.runInContext(s,mundo,{filename:f});
mundo.ctx=tela();
mundo.MXWorld={cfg:{particles:true,shake:true,flash:true,motion:false},elapsed:0,bounds:{l:40,t:120,r:1160,b:690}};
mundo.MXActors={companion(){},hero(){}};
mundo.Audio={reforged(){}};
for(const f of ['src/rendering/pixel-fx.js','src/rendering/body-fx.js','src/classes/necromancer/necromancer-data.js','src/classes/necromancer/necromancer-system.js',
 'src/classes/necromancer/bone-totem-fx.js','src/enemies/enemy-sprites.js','src/enemies/biome-enemy-sprites.js','src/classes/necromancer/necromancer-army.js','src/classes/necromancer/necromancer-summons.js'])rodar(f);

const N=mundo.NecromancerSystem,tipos=['reanimated','skeleton_warrior','skeleton_archer','spirit','abomination','death_knight'];
const dono=()=>({idx:0,classId:'necromancer',x:600,y:400,hp:98,maxHp:98,dmg:21,dead:false,shopEffects:{}});
let alvos=[];
N.configure({getTargets:()=>alvos,getPlayers:()=>[],modifyDamage:(o,a,d)=>d,notifyDamage(){},notifyHit(){},spawnParts(){},playSfx(){},getGlobalAttackSpeedBonus:()=>0,getGlobalCritChance:()=>0});
const inimigo=(x,y,hp=1e6)=>({x,y,hp,maxHp:hp,radius:14,damage:8,dead:false,golpes:0,takeDmg(d){this.golpes++;this.hp-=d}});

/* ── Custo do desenho, inteiro e apanhando: com a folha ainda baixando e com ela pronta ── */
for(const pronta of [false,true])for(const tipo of tipos)for(const estado of ['parado','golpe','ferido','nascendo']){
 const p=dono();N.resetRun([p]);alvos=[];
 const s=N.spawnSummon(p,tipo,{permanent:true,family:tipo});
 ok(s,tipo+' nao foi invocado');
 s.spawnAnim=estado==='nascendo'?200:0;s.target=inimigo(s.x+40,s.y);
 if(estado==='golpe')s.attackAnim=150;
 if(estado==='ferido'){s.hurtAnim=180;mundo.MXBodyFx.golpe(s,{forca:1,el:'shadow',ang:0});}
 const fila=N.corpos(mundo.ctx,1000);
 ok(fila.length===1&&fila[0].y===s.y,'a invocacao precisa entrar na fila de profundidade');
 fila[0].fn();                              // primeira vez: pede a folha e monta a imagem pequena
 if(pronta){for(const im of pedidas){im.complete=true;im.naturalWidth=1152}N.corpos(mundo.ctx,1005)[0].fn();ok(s.topo>30,tipo+': a arte propria nao entrou com a folha pronta');}
 const c=tela();N.corpos(c,1010)[0].fn();
 ok(c.n.imagens>=1,`${tipo} ${estado}: o corpo nao foi desenhado`);
 ok(c.n.filtros===0&&c.n.sombras===0,`${tipo} ${estado}: filtro ou sombra borrada por pixel`);
 ok(c.n.retangulos<420,`${tipo} ${estado}: ${c.n.retangulos} retangulos por quadro`);
}

/* ── Apanhar de verdade liga a reação da silhueta ── */
{
 const p=dono();N.resetRun([p]);const s=N.spawnSummon(p,'reanimated',{lifeBound:true});
 const e=inimigo(s.x+5,s.y);alvos=[e];s.hitTimer=0;const vida=s.hp;
 N.update(.016);
 ok(s.hp<vida&&s.hurtAnim>0,'o contato do inimigo nao feriu a invocacao');
 ok(s._golpe?.el==='shadow','o golpe no aliado precisa reagir pela silhueta');
}

/* ── Quem deixa de ser alvo é largado na hora: o casulo da onda 8 vira o herói resgatado ── */
for(const tipo of tipos){
 const p=dono();N.resetRun([p]);const s=N.spawnSummon(p,tipo,{lifeBound:true});s.spawnAnim=0;s.attackTimer=0;
 const casulo=inimigo(s.x+20,s.y),orc=inimigo(s.x-60,s.y);alvos=[casulo,orc];
 N.update(.016);ok(s.target===casulo,tipo+' precisa abrir o casulo, que é o alvo mais perto');
 alvos=[orc];casulo.damageable=false;const golpes=casulo.golpes;    // abriu: mesmo objeto, agora é gente
 for(let i=0;i<200;i++)N.update(.016);
 ok(casulo.golpes===golpes&&s.target===orc,tipo+' continuou batendo no herói resgatado');
 ok(orc.golpes>0,tipo+' não voltou a atacar os inimigos');
}

/* ── Totem: dura o prometido e chega aos bônus ── */
const usar=(p,alvo,tier)=>N.attackWeapon(p,[alvo],'x',alvo,{type:'necromancer_bone_totem'},'necromancer_bone_totem',
 {getDefinition:()=>({range:260,baseDmg:17,color:'#fff'}),getTier:()=>tier,nearestTargets:()=>[alvo]});
for(const [tier,dura] of [[0,8000],[1,9000],[2,9500],[3,9500],[4,9500]]){
 const p=dono();N.resetRun([p]);
 const a=inimigo(700,400),b=inimigo(760,440),c=inimigo(1120,650);alvos=[a,b,c];
 usar(p,a,tier);
 const st=N.stateFor(p),t=st.totems[0];
 ok(st.totems.length===1&&t.duration===dura,'tempo do totem');
 let lascas=0,pulsos=0,ms=0,mudou=false;
 while(!t.dead&&ms<12000){
  const antes=t.lascas.length,pulso=t.pulso;
  N.update(.02);ms+=20;
  if(t.lascas.length>antes)lascas++;
  if(t.pulso>pulso)pulsos++;
  if(ms%1320===0&&!t.dead){usar(p,a,tier);if(st.totems[0]!==t)mudou=true;}
  if(ms%500===0)for(const x of N.corpos(mundo.ctx,ms))x.fn();
 }
 ok(!mudou,'usar a arma de novo trocou o totem que ainda estava de pe');
 ok(Math.abs(ms-dura)<=40,`o totem durou ${ms} ms e deveria durar ${dura}`);
 ok(t.shots>=11&&lascas>=11,`o totem so deu ${t.shots} tiros (${lascas} lascas)`);
 ok(tier>=4?pulsos>=2:pulsos===0,'Pulso dos Mortos so na raridade maxima, e precisa acontecer');
 if(tier<3)ok(b.golpes===0,'fragmento apareceu antes da raridade certa');
 else ok(b.golpes>=2,'os fragmentos do 4o tiro nunca sairam');
 ok(c.golpes===0,'fragmento acertou inimigo fora do alcance do totem');
}
{
 const p=dono();N.resetRun([p]);const perto=inimigo(700,400),longe=inimigo(1100,640);alvos=[perto,longe];
 usar(p,perto,0);const t=N.stateFor(p).totems[0];
 // Um alvo novo fora do alcance nao troca o totem enquanto ele ainda tem em quem atirar.
 N.attackWeapon(p,alvos,'x',longe,{type:'necromancer_bone_totem'},'necromancer_bone_totem',{getDefinition:()=>({range:260,baseDmg:17}),getTier:()=>0,nearestTargets:()=>[longe,perto]});
 ok(N.stateFor(p).totems[0]===t,'o totem trocou de lugar com inimigo ainda ao alcance');
 p.x=1000;p.y=640;usar(p,longe,0);const novo=N.stateFor(p).totems[0];
 ok(novo!==t&&N.stateFor(p).totems.length===1,'o totem precisa acompanhar quando a luta se afasta');
 p.x=45;p.y=125;const canto=inimigo(20,60);alvos=[canto];usar(p,canto,0);const q=N.stateFor(p).totems[0];
 ok(q.x>=40&&q.y>=120,'o totem nasceu dentro da parede');
}

/* ── Herói na tela de capítulo ── */
rodar('assets/atlases/heroes.js');
pedidas.length=0;
rodar('src/animation/controller.js');
const classes=['mage','warrior','archer','viking','necromancer'];
for(const id of classes)ok(pedidas.some(i=>i.src.split('?')[0]==='assets/atlases/'+id+'.png'),id+': a folha precisa baixar com o jogo, antes do primeiro desenho');
const A=mundo.MXAnimation,folha=pedidas.find(i=>/necromancer/.test(i.src));
vm.runInContext("var HERO_IMG_SETS={necromancer:{frame:64,feet:52}};var _avulso=null;function heroImg(){return _avulso}",mundo);
const c=tela();
ok(A.camp(c,'necromancer','up',false,0,0,true,0)===false,'sem imagem nenhuma o chamador precisa saber');
mundo._avulso={naturalWidth:64};
ok(A.camp(c,'necromancer','up',false,0,0,true,0)===true&&c.n.imagens===1,'sem a folha, o heroi aparece pelos quadros avulsos');
const antes=pedidas.length;
folha.onerror();relogio+=100;A.camp(c,'necromancer','up',false,0,0,false,0);
ok(pedidas.length===antes,'nao pode pedir a folha de novo a cada quadro');
relogio+=700;A.camp(c,'necromancer','up',false,0,0,false,0);
ok(pedidas.length===antes+1&&/necromancer\.png\?.*\br=1$/.test(pedidas.at(-1).src),'download que falhou precisa ser tentado de novo');
pedidas.at(-1).naturalWidth=384;let heroi=0;mundo.MXActors.hero=()=>heroi++;
ok(A.camp(c,'necromancer','up',false,0,0,false,0)===true&&heroi===1,'com a folha pronta volta a animacao completa');

/* ── Ligações ── */
ok(/NecromancerSystem\.corpos\(ctx,t\)/.test(ler('src/core/game-loop.js')),'totem e aliados fora da fila de desenho');
ok(ler('index.html').includes('src/classes/necromancer/bone-totem-fx.js'),'index nao carrega o totem');
console.log(`OK: Necromante sem trava, totem e heroi do capitulo (${total} verificacoes).`);
