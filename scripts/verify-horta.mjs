// Horta do acampamento: as plantas cabem no desenho, crescem a cada fase, ficam na grade de
// dois pixels e têm profundidade. Nenhum poste fica em cima de um canteiro.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {telaFalsa,documentoFalso} from './lib/tela-falsa.mjs';

let checagens=0;
const ok=(c,m)=>{assert.ok(c,m);checagens++;};
const cfg={motion:false,particles:true};
const g={console,performance:{now:()=>0},MXWorld:{cfg}};
g.window=g;vm.createContext(g);
for(const f of ['collision-map','layout-data','farming-data','crop-art','farming-system'])
  vm.runInContext(fs.readFileSync(`src/camp/${f}.js`,'utf8'),g,{filename:f});
// Só depois de carregar: layout-data.js liga um painel se já houver página.
g.document=documentoFalso();
const A=g.CampCropArt,{SEMENTES,NOME_SEM,ACAO}=g.CampFarmingData,{HORTA}=g.CampLayoutData;
ok(SEMENTES.every(s=>A.culturaDe(s)===s),'existe semente sem desenho próprio');

// Pinta cada planta numa grade para medir altura, limites e cores.
function pintar(semente,fase,v){
  const pontos=new Map();
  A.CULTURAS[semente].pintar((x,y,w,h,cor)=>{
    ok([x,y,w,h].every(Number.isInteger)&&w>0&&h>0,`${semente} ${fase}: retângulo fora da grade (${[x,y,w,h]})`);
    for(let i=0;i<w;i++)for(let j=0;j<h;j++)pontos.set(`${x+i},${y+j}`,cor);
  },fase,v);
  const xs=[],ys=[];
  for(const k of pontos.keys()){const [x,y]=k.split(',').map(Number);xs.push(x);ys.push(y);}
  return {pontos,esq:Math.min(...xs),dir:Math.max(...xs),topo:Math.min(...ys),pe:Math.max(...ys),cores:new Set(pontos.values())};
}
const maduras=new Map();
for(const s of SEMENTES){
  const altura=[];
  for(let fase=0;fase<5;fase++)for(let v=0;v<4;v++){
    const p=pintar(s,fase,v),onde=`${s}, fase ${fase}, variação ${v}`;
    // Sobra para a inclinação do vento e para o contorno de um pixel.
    ok(A.CX+p.esq-A.DOBRA-2>=0&&A.CX+p.dir+A.DOBRA+2<A.LARG,`${onde}: cortada dos lados (${p.esq}..${p.dir})`);
    ok(A.BASE+p.topo-1>=0,`${onde}: cortada no alto (${p.topo})`);
    ok(p.pe<=0&&p.pe>=-1,`${onde}: não encosta na terra (${p.pe})`);
    altura[fase]=Math.max(altura[fase]||0,-p.topo);
    if(fase===4){ok(p.cores.size>=6,`${onde}: pobre em cores (${p.cores.size})`);if(!v)maduras.set(s,[...p.cores].sort().join());}
  }
  for(let f=1;f<5;f++)ok(altura[f]>=altura[f-1],`${s}: encolheu da fase ${f-1} para a ${f} (${altura})`);
  ok(altura[4]>altura[0]+3,`${s}: quase não cresce (${altura})`);
  const faixa=A.CULTURAS[s];
  ok(faixa.fileiras.every(f=>A.FILEIRAS[f]>0)&&faixa.passos.length>=3,`${s}: fileiras inválidas`);
}
ok(new Set(maduras.values()).size===SEMENTES.length,'duas culturas prontas usam as mesmas cores');

// A fase acompanha as ondas.
const fase=(state,wavesWatered=0,wavesToGrow=4)=>A.faseDe({state,wavesWatered,wavesToGrow});
ok([fase('planted'),fase('watered',0),fase('watered',2),fase('watered',3),fase('ready',4)].join()==='0,1,2,3,4','fases fora de ordem');
ok(fase('watered',0,0)===1,'canteiro de save antigo sem prazo quebrou a fase');

// Cena: 13 canteiros prontos, herói no meio.
const S={x:504,y:312,camX:37,camY:21,aviso:'',avisoAte:0,canteiro:null};
const px=r=>({x:r.fx*1447,y:r.fy*1087,w:r.fw*1447,h:r.fh*1087});
const dentro=(x,y,r)=>{const b=px(r);return x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;};
g.farmCells=Array.from({length:15},(_,i)=>({tilled:true,state:'ready',seed:SEMENTES[i%5],wavesToGrow:4,wavesWatered:4}));
const horta=g.CampFarmingSystem.create({HORTA,SEMENTES,NOME_SEM,ACAO,S,px,dentro});
for(const t of [0,700,5400,91000]){
  const tela=telaFalsa(920,754),c=tela.getContext(),camadas=horta.camadasDasPlantas(c,t);
  const esperado=horta.CANTEIROS.reduce((n,k)=>n+A.CULTURAS[SEMENTES[k.idx%5]].fileiras.length,0);
  ok(camadas.length===esperado,`faltou fileira: ${camadas.length} de ${esperado}`);
  ok(camadas.some(k=>k.y<S.y)&&camadas.some(k=>k.y>S.y),'sem profundidade: o herói precisa ter plantas atrás e na frente');
  horta.desenharHorta(c,t);for(const k of camadas)k.draw();
  const copias=tela.chamadas.filter(k=>k[0]==='drawImage');
  ok(copias.length>60,'a horta cheia quase não desenhou');
  for(const [,,x,y,w,h] of copias)
    ok((x+S.camX)%2===0&&(y+S.camY)%2===0&&w%2===0&&h%2===0,`desenho fora da grade de dois pixels: ${x},${y}`);
}
// Com o movimento reduzido nada balança nem brilha.
cfg.motion=true;
const retrato=t=>{const tela=telaFalsa(920,754),c=tela.getContext();horta.desenharHorta(c,t);for(const k of horta.camadasDasPlantas(c,t))k.draw();return tela.chamadas.map(k=>k.slice(2).join()).join('|');};
ok(retrato(0)===retrato(4321),'movimento reduzido ainda anima a horta');
cfg.motion=false;
// O canteiro escolhido ganha cantoneiras; os outros não.
const marcas=k=>{S.canteiro=k;const tela=telaFalsa(920,754);horta.desenharHorta(tela.getContext(),0);S.canteiro=null;return tela.chamadas.filter(k=>k[0]==='fillRect').length;};
ok(marcas(horta.CANTEIROS[5])===marcas(null)+36,'a marca do canteiro escolhido sumiu');

// Postes, bandeiras e espantalho fora dos canteiros, com a mesma posição no desenho e na colisão.
const colisao=fs.readFileSync('src/camp/collision-map.js','utf8'),arte=fs.readFileSync('src/camp/village-art.js','utf8');
const lista=[...colisao.slice(colisao.indexOf('const posts='),colisao.indexOf('function create(F,E)')).matchAll(/\[(\d+),(\d+)\]/g)].map(m=>[+m[1],+m[2]]);
ok(lista.length===24,`quantidade de postes mudou: ${lista.length}`);
for(const [x,y] of lista)for(const k of horta.CANTEIROS){
  const b=px(k);
  ok(!(x>b.x-6&&x<b.x+b.w+6&&y>b.y&&y-84<b.y+b.h&&y<b.y+b.h+60&&Math.abs(x-b.x-b.w/2)<b.w/2),`poste (${x},${y}) cobre o canteiro ${k.idx}`);
}
ok(arte.includes('scarecrow(334,298)')&&lista.some(p=>p.join()==='334,298'),'espantalho sem colisão no mesmo lugar');
console.log(`OK: horta com cinco culturas em cinco fases, grade de pixel, profundidade e postes livres (${checagens} verificações).`);
