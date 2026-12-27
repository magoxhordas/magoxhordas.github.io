/* Exército do Necromante e baús: arte inteira, quadro certo na hora certa e nenhuma
 * mudança nas regras.
 *
 * O código do jogo roda de verdade num vm, com imagens que "carregam" e um canvas que
 * anota de qual quadro da folha cada desenho saiu.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';

const raiz=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ler=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let total=0;
const ok=(c,m)=>{total++;assert(c,m)};

/* ── Folhas: tamanho certo, nenhum quadro vazio ou cortado na borda ── */
function png(rel){
 const b=fs.readFileSync(path.join(raiz,rel));let i=8,w=0,h=0,cor=0,bits=0,trns=null;const idat=[];
 while(i<b.length){const n=b.readUInt32BE(i),t=b.toString('ascii',i+4,i+8),d=b.subarray(i+8,i+8+n);if(t==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);bits=d[8];cor=d[9]}else if(t==='tRNS')trns=d;else if(t==='IDAT')idat.push(d);i+=12+n}
 // Com paleta (mais leve) ou RGBA; nos dois casos com transparência de verdade.
 ok(bits===8&&(cor===6||cor===3&&trns),rel+' precisa de transparencia: tipo '+cor+', '+bits+' bits');
 const cru=zlib.inflateSync(Buffer.concat(idat)),z=cor===3?1:4,p=w*z,px=Buffer.alloc(h*p);let o=0;
 for(let y=0;y<h;y++){const f=cru[o++];for(let x=0;x<p;x++){const a=x>=z?px[y*p+x-z]:0,c=y?px[(y-1)*p+x]:0,e=x>=z&&y?px[(y-1)*p+x-z]:0;let v=cru[o++];
  if(f===1)v+=a;else if(f===2)v+=c;else if(f===3)v+=(a+c)>>1;else if(f===4){const A=Math.abs(c-e),B=Math.abs(a-e),D=Math.abs(a+c-2*e);v+=A<=B&&A<=D?a:B<=D?c:e}px[y*p+x]=v}}
 return {w,h,alfa:(x,y)=>z===1?trns[px[y*w+x]]??255:px[(y*w+x)*4+3]};
}
function quadro(im,x0,y0,w,h){
 let n=0,borda=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(im.alfa(x0+x,y0+y)>40){n++;if(!x||!y||x===w-1||y===h-1)borda++}
 return {n,borda};
}
const ALIADOS={guerreiro:6,reanimado:6,espirito:8,arqueiro:6,abominacao:6,cavaleiro:6},FRAMES=['idle','walk','hit','surge','morte'];
for(const [nome,parado] of Object.entries(ALIADOS)){
 const rel='assets/necromancer/exercito/'+nome+'.png',im=png(rel);
 ok(im.w===1152&&im.h===1440,rel+': tamanho '+im.w+'x'+im.h);
 FRAMES.forEach((est,e)=>['south','north','side'].forEach((dir,d)=>{
  const n={idle:parado,walk:8,hit:12,surge:8,morte:8}[est];
  for(let i=0;i<n;i++){
   const q=quadro(im,i*96,(e*3+d)*96,96,96),onde=`${nome} ${est} ${dir} ${i}`;
   ok(q.borda===0,onde+': o desenho encosta na borda do quadro e sai cortado');
   if(est==='idle'||est==='walk'||est==='hit')ok(q.n>450,onde+': quadro quase vazio ('+q.n+')');
  }
 }));
}
for(const tipo of ['amaldicoado','profanado','ancestral','comum']){
 const rel='assets/objects/baus/'+tipo+'.png',im=png(rel);
 ok(im.w===704&&im.h===480,rel+': tamanho '+im.w+'x'+im.h);
 for(let l=0;l<4;l++)for(let q=0;q<8;q++)ok(quadro(im,q*88,l*80,88,80).n>1300,`${tipo} linha ${l} quadro ${q}: baú quase vazio`);
 ok(quadro(im,3*88,3*80,88,80).n>quadro(im,3*88,0,88,80).n*1.2,tipo+': aberto precisa ser mais alto que fechado');
 for(const l of [4,5])ok(quadro(im,7*88,l*80,88,80).n<90,tipo+': no fim da cena o baú já sumiu');
}

/* ── Mundo de mentira com imagens prontas ── */
let ultimo=null;
function tela(){
 const c={globalAlpha:1,fillStyle:'',log:[],imageSmoothingEnabled:true,save(){},restore(){},translate(){},scale(){},rotate(){},transform(){},setTransform(){},clearRect(){},beginPath(){},fill(){},stroke(){},arc(){},ellipse(){},moveTo(){},lineTo(){},
  fillRect(x,y,w,h){ok(Number.isFinite(x+y+w+h),'retangulo com numero invalido')},
  drawImage(im,...r){ok(r.every(Number.isFinite),'imagem com numero invalido');c.log.push(im.src?{src:im.src,sx:r[0],sy:r[1]}:im.origem||{});if(im.src)c.dono&&(c.dono.origem={src:im.src,sx:r[0],sy:r[1]})},
  getTransform:()=>({a:2,b:0,c:0,d:2,e:0,f:0})};
 return c;
}
class Imagem{constructor(){this.complete=true;this.naturalWidth=1}}
const mundo={console,Math,Map,WeakMap,Set,Number,Object,Array,JSON,Infinity,Date,performance:{now:()=>0},Image:Imagem,
 document:{createElement:()=>{const el={width:0,height:0},c=tela();c.dono=el;el.getContext=()=>c;return el}}};
mundo.window=mundo.globalThis=mundo;vm.createContext(mundo);
const rodar=f=>vm.runInContext(ler(f),mundo,{filename:f});
mundo.ctx=tela();mundo.MXWorld={cfg:{particles:true,shake:true,flash:true,motion:false},elapsed:0,bounds:{l:40,t:120,r:1160,b:690}};mundo.Audio={reforged(){}};
for(const f of ['src/rendering/pixel-fx.js','src/rendering/body-fx.js','src/classes/necromancer/necromancer-data.js','src/classes/necromancer/necromancer-system.js','src/classes/necromancer/bone-totem-fx.js',
 'src/enemies/enemy-sprites.js','src/enemies/biome-enemy-sprites.js','src/classes/necromancer/necromancer-army.js','src/classes/necromancer/necromancer-summons.js','src/campaign/chest-art.js','src/campaign/campaign-events.js'])rodar(f);
const N=mundo.NecromancerSystem,E=mundo.MXExercito,B=mundo.MXBaus;
let alvos=[];
N.configure({servo:false,getTargets:()=>alvos,getPlayers:()=>[],modifyDamage:(o,a,d)=>d,notifyDamage(){},notifyHit(){},spawnParts(){},playSfx(){},getGlobalAttackSpeedBonus:()=>0,getGlobalCritChance:()=>0});
const dono=()=>({idx:0,classId:'necromancer',x:600,y:400,hp:98,maxHp:98,dmg:21,dead:false,shopEffects:{}});
const inimigo=(x,y,hp=1e6)=>({x,y,hp,maxHp:hp,radius:14,damage:0,dead:false,golpes:0,takeDmg(d){this.golpes++;this.hp-=d}});
/* Qual estado, vista e coluna da folha saíram neste quadro. */
function visto(fn){const c=tela();fn(c);const q=c.log.filter(l=>l.src).at(-1);if(!q)return null;const l=q.sy/96;return {src:q.src,est:FRAMES[Math.floor(l/3)],vista:['south','north','side'][l%3],q:q.sx/96}}
const olhar=s=>visto(c=>ok(E.desenha(c,s,1000)===true,s.type+' nao foi desenhado'));
const TIPOS={skeleton_warrior:'guerreiro',reanimated:'reanimado',spirit:'espirito',skeleton_archer:'arqueiro',abomination:'abominacao',death_knight:'cavaleiro'};

for(const [tipo,arte] of Object.entries(TIPOS)){
 const p=dono();N.resetRun([p]);alvos=[];
 const s=N.spawnSummon(p,tipo,{permanent:true,family:tipo});s.x=700;s.y=400;
 // Nascer: sai da terra do primeiro ao último quadro e não anda enquanto isso.
 const longe=inimigo(1000,400);alvos=[longe];const x0=s.x;let q=olhar(s);
 ok(q.est==='surge'&&q.src.endsWith(arte+'.png'),tipo+': nasce com a arte dele');
 let antes=-1;while(s.spawnAnim>0){q=olhar(s);ok(q.est==='surge'&&q.q>=antes,tipo+': o nascimento voltou para tras');antes=q.q;N.update(.02)}
 ok(antes>=6,tipo+': o nascimento parou no meio');ok(Math.abs(s.x-x0)<=s.speed*.02+.01,tipo+': andou enquanto saia da terra');
 // Andar: o quadro vem do chão percorrido, e de lado quando o alvo está de lado.
 longe.x=s.x+300;const vistos=new Set();for(let i=0;i<40&&s.x<longe.x-s.range-60;i++){N.update(.02);q=olhar(s);if(q.est==='walk')vistos.add(q.q)}
 if(!E.SERES[tipo].voo){ok(vistos.size>=5&&q.vista==='side',tipo+': caminhada travada ('+vistos.size+' quadros)')}
 // Golpe: arma antes, acerta junto com o dano, volta depois.
 const perto=inimigo(s.x+s.range*.6,s.y);alvos=[perto];s.target=perto;s.attackAnim=0;s.attackTimer=700;let armou=0,bateu=null;
 for(let i=0;i<80&&!bateu;i++){q=olhar(s);if(q.est==='hit')armou=Math.max(armou,q.q);const g=perto.golpes;N.update(.02);if(perto.golpes>g)bateu=olhar(s)}
 ok(armou>=4,tipo+': o golpe sai sem armar (chegou ao quadro '+armou+')');
 ok(bateu?.est==='hit'&&bateu.q>=5&&bateu.q<=7,tipo+': o dano saiu fora do quadro do acerto ('+bateu?.q+')');
 ok(bateu.vista==='side','de lado para o alvo ao lado');
 let fim=0;for(let i=0;i<14;i++){q=olhar(s);if(q.est==='hit')fim=Math.max(fim,q.q);N.update(.02)}ok(fim>=9,tipo+': o golpe nao termina');
 // Costas quando o alvo está acima.
 perto.x=s.x;perto.y=s.y-s.range*.6;s.attackAnim=200;ok(olhar(s).vista==='north',tipo+': precisa virar de costas');
 ok(s.topo>30&&s.topo<80,tipo+': a barra de vida perdeu a altura da cabeca');
 // Queda: só cena. Sai das contas na hora e some sozinha.
 alvos=[];s.hp=0;N.update(.02);const st=N.stateFor(p);
 ok(st.summons.length===0&&st.fallen.length===1&&N.getHud(p).permanent===0,tipo+': quem caiu ainda conta como aliado');
 ok(N.getEnemyAggroTarget({x:s.x,y:s.y,type:'runner_goblin'})===null,tipo+': inimigo persegue quem ja caiu');
 let morte=-1;for(let i=0;i<60&&st.fallen.length;i++){const f=N.corpos(tela(),0);if(f.length){const v=visto(c=>N.corpos(c,0)[0].fn());ok(v.est==='morte'&&v.q>=morte,tipo+': queda fora de ordem');morte=v.q}N.update(.02)}
 ok(morte===7&&N.stateFor(p).fallen.length===0,tipo+': a queda nao terminou ('+morte+')');
}
{
 const p=dono();N.resetRun([p]);const s=N.spawnSummon(p,'reanimated',{lifeBound:true});s.hp=0;N.update(.02);
 ok(N.stateFor(p).fallen.length===1,'a queda precisa existir');N.clearWorld({preservePermanent:true});ok(N.stateFor(p).fallen.length===0,'troca de mapa deixou ossos do mapa anterior');
 for(let i=0;i<40;i++){const t=N.spawnSummon(p,'reanimated',{lifeBound:true});if(t){t.hp=0;N.update(.001)}}ok(N.stateFor(p).fallen.length<=14,'as quedas precisam de limite');
}

/* ── Baús: quadro, fila e fim de cena ── */
const LINHAS=['fechado','perto','abre','aberto','some','vai'];
const bau=fn=>{const c=tela();fn(c);const q=c.log.find(l=>l.src);return q&&{tipo:path.basename(q.src,'.png'),est:LINHAS[q.sy/80],q:q.sx/88}};
const fila=t=>B.ents(tela(),t),deFila=t=>{const c=tela(),l=B.ents(c,t);l.forEach(e=>e.fn());const q=c.log.find(x=>x.src);return q&&{tipo:path.basename(q.src,'.png'),est:LINHAS[q.sy/80],q:q.sx/88,y:l[0].y}};
ok(bau(c=>B.agora(c,'comum',50,50,0)).est==='fechado','baú parado começa fechado');
ok(bau(c=>B.agora(c,'comum',50,50,0,{perto:true})).est==='perto','quem chega perto acorda o baú');
{let a=-1;for(let ms=0;ms<600;ms+=40){const v=bau(c=>B.agora(c,'comum',50,50,ms,{aberto:ms}));ok(v.est==='abre'&&v.q>=a,'a tampa voltou no meio da abertura');a=v.q}ok(a===7&&bau(c=>B.agora(c,'comum',50,50,0,{aberto:700})).est==='aberto','a tampa nao terminou de abrir')}
ok(B.agora(tela(),'inexistente',0,0,0)===false,'tipo desconhecido precisa cair na reserva');
fila(0);ok(B.por('comum',300,420,{})===true&&fila(16)[0].y===403&&fila(32).length===0,'o baú vale por um quadro e entra pela altura do pé');
B.partir('ancestral',300,420,{abrir:true});
{const seq=[];let t=1000;fila(t);while(B.restos()&&t<9000){t+=40;const v=deFila(t);if(v&&seq.at(-1)!==v.est)seq.push(v.est)}ok(seq.join()==='abre,aberto,some','o baú ancestral precisa abrir, mostrar e sumir: '+seq);ok(t>3200&&t<4400,'a cena do baú durou '+(t-1000)+' ms')}
B.partir('comum',0,0);fila(20000);fila(90000);ok(B.restos()===1,'pausar o jogo engoliu a cena do baú');B.limpar();ok(B.restos()===0,'limpar precisa tirar os restos');

/* ── Eventos: cada um com o seu baú, e o estado seguindo a fase ── */
for(const [id,tipo] of [['cursed_chest','amaldicoado'],['profaned_treasure','profanado']]){
 const heroi={x:320,y:300,radius:14,idx:0,dead:false,hp:90,maxHp:90},vivos=[];
 const ev=mundo.CampaignEvents.create({random:()=>.5,getPlayers:()=>[heroi],getWave:()=>7,getArena:()=>'castle',spawnEnemy:(type,x,y)=>{const e={type,x,y,hp:50,maxHp:50,damage:5,dead:false};vivos.push(e);return e}});
 delete mundo.MXWorld.free;mundo.MXWorld.free=p=>p;mundo.MXWorld.confine=p=>p;mundo.MXWorld.props=[];mundo.MXWorld.origin={x:300,y:300};mundo.MXWorld.w=640;
 const cena=t=>{ev.draw(tela(),t);return deFila(t)};
 ev.forceStart(id);const no=ev.getNode();heroi.x=no.x+300;ok(cena(100).tipo===tipo&&cena(120).est==='fechado',id+': longe, o baú fica fechado');
 heroi.x=no.x+40;heroi.y=no.y;ok(cena(140).est==='perto',id+': perto, o baú reage');
 ok(ev.handleActionDown(0)===true,id+': nao abriu');ev.update(.1);ok(cena(160).est==='abre',id+': a tampa precisa abrir com o evento');
 ev.update(.7);ok(cena(180).est==='aberto',id+': o baú precisa ficar aberto durante o evento');
 vivos.forEach(e=>e.dead=true);for(let i=0;i<300&&ev.isActive();i++){vivos.forEach(e=>e.dead=true);ev.update(.1)}
 ok(!ev.isActive()&&B.restos()===1&&deFila(220).est==='some',id+': no fim o baú se desfaz em cena');
 ev.resetRun();ok(B.restos()===0,id+': partida nova com baú da partida anterior');
 // Ignorado: some fechado, sem nunca ter aberto.
 ev.forceStart(id);heroi.x=5000;for(let i=0;i<400&&ev.isActive();i++)ev.update(.1);ok(!ev.isActive()&&deFila(260).est==='vai',id+': ignorado, some sem abrir');B.limpar();
 ev.forceStart(id);ev.cleanup('chapter');ok(B.restos()===0,id+': troca de capitulo nao pode levar o baú junto');
}

/* ── Ligações ── */
const html=ler('index.html'),laco=ler('src/core/game-loop.js');
ok(html.includes('src/classes/necromancer/necromancer-army.js')&&html.includes('src/campaign/chest-art.js'),'index nao carrega o exercito ou os baus');
ok(/NecromancerSystem\.corpos\(ctx,t\)[\s\S]{0,120}MXBaus\?\.ents\(ctx,t\)/.test(laco),'os baus precisam da fila de profundidade');
ok(laco.indexOf('campaignEvents.draw(ctx,t,true)')>0&&laco.indexOf('campaignEvents.draw(ctx,t,true)')<laco.indexOf('MXBaus?.ents'),'a fila dos baus precisa vir depois de quem os pede');
ok(/MXBaus\?\.por\('ancestral'/.test(ler('src/campaign/campaign-objectives.js'))&&/MXBaus\?\.partir\('ancestral',[^)]*abrir:true/.test(ler('src/campaign/campaign-objectives.js')),'bau ancestral sem a arte nova');
ok(/MXBaus\?\.agora\(c,'comum'/.test(ler('src/dungeon/dungeon-system.js')),'bau da masmorra sem a arte nova');
console.log(`OK: exército do Necromante e baús (${total} verificações).`);
