// Pescaria: cada peixe tem desenho próprio, inteiro dentro da grade e nadando;
// a boia cai sempre na água livre, entre o píer e o painel.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {documentoFalso} from './lib/tela-falsa.mjs';

let checagens=0;
const ok=(c,m)=>{assert.ok(c,m);checagens++;};
const ler=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const g={console,innerWidth:0,innerHeight:0,document:documentoFalso(),MXWorld:{cfg:{}}};
g.window=g;vm.createContext(g);
for(const f of ['fish-art','fishing-view','fishing'])vm.runInContext(ler(`src/camp/${f}.js`),g,{filename:f});
const jogo=ler('src/camp/fishing-minigame.js');
const DEFS=vm.runInContext('('+jogo.match(/const FISH_DEFS = (\[[\s\S]*?\n\]);/)[1]+')',g);
const A=g.CampFishArt,{LARG,ALT,QUADROS}=A;

// ── os peixes ──
ok(DEFS.length===10,'mudou a quantidade de espécies: confira os desenhos');
ok(DEFS.every(f=>A.tem(f.id)),'existe peixe sem desenho próprio');
ok(A.IDS.every(id=>DEFS.some(f=>f.id===id)),'existe desenho de peixe que ninguém pesca');
const retratos=new Set();
for(const {id} of DEFS){
  const quadros=new Set();
  for(let q=0;q<QUADROS;q++){
    const m=A.grade(id,q);
    ok(m.length===LARG*ALT,`${id}: grade de tamanho errado`);
    let n=0;const cores=new Set();
    for(const cor of m)if(cor){n++;cores.add(cor);}
    ok(n>140&&cores.size>=6,`${id}: desenho pobre (${n} pixels, ${cores.size} cores)`);
    quadros.add(m.join());
  }
  ok(quadros.size===QUADROS,`${id}: o nado tem quadros repetidos`);
  const silhueta=A.grade(id,0).map(c=>c?1:0).join('');
  // Só o contorno pode encostar na borda da grade; outra cor ali é peixe cortado.
  for(let q=0;q<QUADROS;q++){
  const m=A.grade(id,q),em=(x,y)=>x<0||y<0||x>=LARG||y>=ALT?'':m[y*LARG+x],porFora={},naBorda=[];
  for(let y=0;y<ALT;y++)for(let x=0;x<LARG;x++){
    const cor=em(x,y);if(!cor)continue;
    if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>!em(x+a,y+b)))porFora[cor]=(porFora[cor]||0)+1;
    if(!x||!y||x===LARG-1||y===ALT-1)naBorda.push(cor);
  }
  const contorno=Object.entries(porFora).sort((a,b)=>b[1]-a[1])[0][0];
  ok(naBorda.every(cor=>cor===contorno),`${id}: quadro ${q} cortado na borda (${naBorda})`);
  }
  ok(!retratos.has(silhueta),`${id}: silhueta igual à de outro peixe`);retratos.add(silhueta);
  for(const largura of [LARG/2,LARG,LARG*2]){
    const svg=A.html(id,{largura,quadrado:true});
    ok(svg.startsWith('<svg')&&svg.includes('<path'),`${id}: sem ícone em ${largura}`);
    ok(svg.includes('crispEdges')===(largura>=LARG),`${id}: nitidez errada em ${largura}`);
  }
}
ok(A.html('nenhum')==='','peixe desconhecido devia voltar vazio');

// ── a boia ──
for(const [w,h,painel] of [[1056,949,.52],[1920,1080,.6],[1366,768,.53],[901,700,.52],[844,390,.43],[640,360,.43],[390,844,0]]){
  g.innerWidth=w;g.innerHeight=h;
  const emPe=w<901&&h>w,left=w*painel;
  g.document.getElementById=id=>id==='fish-panel-wrap'?{getBoundingClientRect:()=>({left})}:null;
  let antes=-1;
  for(const forca of [0,.25,.5,.75,1]){
    const p=g.ValleyFishing.alvo(forca),onde=`${w}×${h}, força ${forca}`;
    ok(p.x>=w*g.ValleyFishing.cais(w,h),`${onde}: a boia cai no píer`);
    ok(p.x<=(emPe?w:left)-16,`${onde}: a boia cai atrás do painel (${p.x} de ${Math.round(left)})`);
    ok(p.y>0&&p.y<h,`${onde}: a boia sai da tela`);
    ok(p.x>=antes,`${onde}: mais força devia lançar mais longe`);antes=p.x;
  }
}

// ── ligação na página ──
const html=ler('index.html'),pos=s=>{const i=html.indexOf(s);ok(i>=0,`o index.html não carrega ${s}`);return i;};
const ordem=['src/camp/fish-art.js','src/camp/fishing-view.js','src/camp/fishing-minigame.js'].map(pos);
ok(ordem[0]<ordem[1]&&ordem[1]<ordem[2],'os desenhos da pesca precisam vir antes da tela');
ok(pos('src/camp/fishing.css')<pos('src/ui/vigil.css'),'o vigil.css precisa ser o último estilo');
console.log(`Pescaria: ${checagens} checagens, ${DEFS.length} peixes.`);
