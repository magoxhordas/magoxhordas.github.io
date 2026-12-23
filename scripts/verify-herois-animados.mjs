// Confere as animações dos cinco heróis: folha completa, golpes que se alternam, pernas soltas
// do corpo no ataque, pose de pesca e o fio do machado sempre na frente do movimento.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),raiz=fileURLToPath(new URL('../',import.meta.url)),ler=f=>fs.readFileSync(raiz+f,'utf8');
let n=0;const ok=(v,m)=>{n++;assert.ok(v,m)},igual=(a,b,m)=>{n++;assert.equal(a,b,m)};

const g={window:null,performance:{now:()=>0},Audio:{reforged(){}},currentArena:'crypt',MXCore:{settings:{}}};
g.window=g.globalThis=g;vm.createContext(g);
for(const f of ['assets/atlases/heroes.js','src/animation/poses.js','src/animation/controller.js'])vm.runInContext(ler(f),g,{filename:f});
const {MXAtlas,MXPoses,MXAnimation}=g,classes=['mage','warrior','archer','viking','necromancer'];
const QUADROS={idle:8,walk:8,dash:4,land:3,hurt:4,passo:8};
for(let v=0;v<3;v++)Object.assign(QUADROS,{['prep'+v]:3,['base_prep'+v]:3,['atk'+v]:8,['base_atk'+v]:8});
const {VISTA,QUADROS:CENAS}=require('./lib/herois-cenas.cjs');

for(const id of classes){
 const spec=MXAtlas[id],png=fs.readFileSync(raiz+`assets/atlases/${id}.png`),W=png.readUInt32BE(16),H=png.readUInt32BE(20);
 for(const [x,y,w,h] of spec.quadros)ok(w>0&&h>0&&x>=0&&y>=0&&x+w<=W&&y+h<=H,`${id}: quadro fora da folha`);
 for(const dir of ['down','up','side']){
  for(const [nome,q] of Object.entries(QUADROS)){
   const c=spec.clips[dir+'_'+nome];igual(c?.length,q,`${id} ${dir}_${nome}`);
   // Só a camada de pernas pode ficar vazia, em quem a túnica esconde os pés.
   for(const i of c)ok(i<spec.quadros.length&&(i>=0||/base|passo/.test(nome)),`${id} ${dir}_${nome}: índice ${i}`);
  }
  ok(new Set(spec.clips[dir+'_walk']).size>=4,`${id} ${dir}: as pernas quase não mexem ao andar`);
  // De lado, cada golpe tem também a versão para baixo (D) e para cima (U).
  if(dir==='side')for(const m of ['D','U'])for(let v=0;v<3;v++)for(const [e,q] of [['prep',3],['atk',8]]){
   const c=spec.clips[`side_${m}_${e}${v}`];igual(c?.length,q,`${id} side_${m}_${e}${v}`);
   for(const i of c)ok(i>=0&&i<spec.quadros.length,`${id} side_${m}_${e}${v}: índice ${i}`);
   if(e==='atk')ok(c.join()!==spec.clips['side_atk'+v].join(),`${id}: golpe ${v} não se inclina para ${m}`);
  }
  const golpes=[0,1,2].map(v=>spec.clips[`${dir}_atk${v}`].join());
  ok(new Set(golpes).size>=(id==='mage'&&dir==='up'?2:3),`${id} ${dir}: golpes repetidos`);
 }
 // Morte e volta têm uma vista só, a mais bonita de cada classe.
 igual(spec.vista,VISTA[id],`${id}: vista das cenas`);
 for(const [nome,q] of Object.entries(CENAS)){
  const c=spec.clips[nome];igual(c?.length,q,`${id} ${nome}`);
  for(const i of c)ok(i>=0&&i<spec.quadros.length,`${id} ${nome}: índice ${i}`);
  ok(new Set(c).size>=q-6,`${id} ${nome}: quadros repetidos demais`);
 }
 ok(!Object.keys(spec.clips).some(k=>k.includes('fall')),`${id}: sobrou a queda antiga`);
 igual(spec.pesca.length,7,`${id}: poses de pesca`);
 for(const [i,x,y] of spec.pesca)ok(spec.quadros[i]&&x<=8&&x>-30&&y<0&&y>-60,`${id}: mão fora do corpo na pesca`);
}

// Três ataques seguidos passam pelos três golpes, e o que foi armado é o que sai.
for(const id of classes){
 const p={classId:id,x:0,y:0,atkTimer:0,isCasting:false},vistos=[];
 for(let k=0;k<4;k++){
  p.isCasting=false;MXAnimation.step(p,.2);const armado=MXAnimation.pose(p).prox||0;
  p.isCasting=true;p.castTimer=300;MXAnimation.step(p,.016);igual(MXAnimation.pose(p).golpe,armado,id+': golpe trocado no meio');
  vistos.push(MXAnimation.pose(p).golpe);p.castTimer=200;MXAnimation.step(p,.016);igual(MXAnimation.pose(p).golpe,vistos.at(-1),id+': golpe muda sozinho');
 }
 igual(vistos.join(),'0,1,2,0',id+': ordem dos golpes');
}

// Atacando parado as pernas ficam firmes; andando, elas seguem o passo, também de ré.
{
 const spec=MXAtlas.warrior,p={isCasting:true},q={state:'attack',golpe:1,passo:2,mx:-3,my:0},pernas=()=>MXPoses.escolhe(spec,p,q,'side',false,.5,0).pernas;
 ok(spec.clips.side_base_atk1.includes(pernas()),'parado usa a base do golpe');
 q.anda=true;igual(pernas(),spec.clips.side_passo[2],'andando usa o passo');
 q.mx=3;igual(pernas(),spec.clips.side_passo[5],'de ré o passo volta');
}

// O golpe de lado segue o ângulo do inimigo: reto, para baixo ou para cima, dos dois lados.
{
 const spec=MXAtlas.warrior,q={state:'attack',golpe:1,passo:0},corpo=ang=>MXPoses.escolhe(spec,{isCasting:true,lastAngle:ang},q,'side',false,.3,0).corpo,tem=(nome,i,m)=>ok(spec.clips['side_'+nome+'atk1'].includes(i),m);
 for(const x of [0,Math.PI]){const s=x?-1:1;tem('',corpo(x),'reto');tem('D_',corpo(x+s*.79),'diagonal de baixo');tem('U_',corpo(x-s*.79),'diagonal de cima')}
 const {noInstante}=require('./lib/herois-poses.cjs'),B=require('./lib/herois-boneco.cjs');
 for(const cls of ['warrior','viking'])for(let v=0;v<3;v++){
  const pinta=B.ARMA[cls],mede=m=>{let d;B.ARMA[cls]=(t,mao,a)=>{d=a};noInstante(cls,'side',v,.12,undefined,false,m);return Math.atan2(d[1],-d[0])};
  const reto=mede('');for(const [m,s] of [['D',1],['U',-1]]){const g=(mede(m)-reto)*s;ok(g>.5&&g<1,`${cls} golpe ${v} ${m}: a arma girou ${g.toFixed(2)}`)}
  B.ARMA[cls]=pinta;
 }
}

// O fio do machado olha para onde a arma gira.
{
 const {noInstante}=require('./lib/herois-poses.cjs'),B=require('./lib/herois-boneco.cjs'),pinta=B.ARMA.viking;
 for(const [dir,mira] of [['down'],['side'],['side','D'],['side','U'],['up']])for(let v=0;v<3;v++){
  const l=[];B.ARMA.viking=(t,m,d,vira)=>{l.push([Math.atan2(d[1],d[0]),Math.hypot(...d),vira])};
  for(let k=-.06;k<=.24;k+=.02)noInstante('viking',dir,v,k,undefined,false,mira);
  B.ARMA.viking=pinta;let giro=0;
  for(let i=1;i<l.length;i++)if(l[i][1]>4&&l[i-1][1]>4)giro+=Math.atan2(Math.sin(l[i][0]-l[i-1][0]),Math.cos(l[i][0]-l[i-1][0]));
  igual(l[0][2],giro<0?-1:1,`viking ${dir} golpe ${v}: fio virado para trás`);
  ok(l.every(x=>x[2]===l[0][2]),`viking ${dir} golpe ${v}: o fio troca de lado no meio`);
 }
}
console.log(`Animações dos heróis: ${n} checagens, ${classes.length} heróis, 3 golpes cada.`);
