// Oficina: a bigorna é a mesma no mapa e na tela, a cena da forja fica na grade em
// qualquer largura e estado, e os três painéis têm um arquivo de estilo só.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {telaFalsa,documentoFalso} from './lib/tela-falsa.mjs';

let checagens=0;
const ok=(c,m)=>{assert.ok(c,m);checagens++;};
const ler=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const g={console,document:documentoFalso()};
g.window=g;vm.createContext(g);
for(const f of ['src/ui/vigil-icons.js','src/camp/forge-view.js'])vm.runInContext(ler(f),g,{filename:f});
const F=g.ForgeView,inteiro=r=>r.slice(1,5).every(Number.isInteger)&&r[3]>0&&r[4]>0;

// ── a bigorna ──
const peca=telaFalsa(),pontos=new Map();
F.bigorna((u,v,w,h,cor)=>{
  ok([u,v,w,h].every(Number.isInteger)&&w>0&&h>0,`bigorna: retângulo fora da grade (${[u,v,w,h]})`);
  for(let i=0;i<w;i++)for(let j=0;j<h;j++)pontos.set(`${u+i},${v+j}`,cor);
},1);
const xs=[...pontos.keys()].map(k=>+k.split(',')[0]),ys=[...pontos.keys()].map(k=>+k.split(',')[1]);
ok(Math.min(...xs)<-12,'a bigorna perdeu o chifre');
ok(Math.max(...ys)<=0&&Math.min(...ys)>=-26,`a bigorna saiu do lugar (${Math.min(...ys)}..${Math.max(...ys)})`);
ok(new Set(pontos.values()).size>=12,'a bigorna ficou sem volume');
const topo=F.CORPO.reduce((m,l)=>Math.max(m,l[2]-l[1]),0),cintura=F.CORPO.reduce((m,l)=>Math.min(m,l[2]-l[1]),99);
ok(topo>=cintura*2,'a face da bigorna precisa ser bem mais larga que a cintura');

// ── a cena ──
const defs=ler('src/camp/workshop.js')+ler('index.html');
const dados=fs.readdirSync('src/camp').filter(f=>f.endsWith('.js')).map(f=>ler('src/camp/'+f)).find(s=>/WORKSHOP_DEFS\s*=/.test(s))||defs;
const icones=[...new Set([...dados.slice(dados.indexOf('WORKSHOP_DEFS')).matchAll(/pixelIcon:'(\w+)'/g)].map(m=>m[1]))];
ok(icones.length>=6,'não achei as peças da oficina');
for(const icone of icones)ok(g.VigilIcons.has(icone),`a peça ${icone} não tem desenho`);
for(const W of [84,112,128,140])for(const estado of ['pronto','falta','maximo'])for(const golpe of [-1,0,60,130,200,280,420,700,F.GOLPES*F.PASSO+50,F.TOTAL+5]){
  const cv=telaFalsa(W,F.ALT);
  F.cena(cv,{icone:icones[0],estado,golpe,t:1234.5});
  const r=cv.chamadas.filter(c=>c[0]==='fillRect');
  ok(r.length>300,`cena vazia (${W}, ${estado}, ${golpe})`);
  ok(r.every(inteiro),`cena fora da grade (${W}, ${estado}, ${golpe}): ${r.find(c=>!inteiro(c))}`);
}
{ // parado (movimento reduzido): dois instantes diferentes dão o mesmo quadro
  const a=telaFalsa(128,F.ALT),b=telaFalsa(128,F.ALT);
  F.cena(a,{icone:icones[0],t:10,parado:true});F.cena(b,{icone:icones[0],t:9000,parado:true});
  ok(JSON.stringify(a.chamadas)===JSON.stringify(b.chamadas),'a cena parada continua se mexendo');
}

// ── estilo e página ──
const css=ler('src/ui/ledger.css'),html=ler('index.html'),painel=ler('src/ui/camp.js');
const fora=['src/ui/camp.css','src/ui/lunar.css','src/styles/14-theme-hades.css','src/styles/16-journey-v39.css'].filter(f=>/\.rv-(book|list|seal|spend)/.test(ler(f)));
ok(!fora.length,`o molde dos painéis voltou a se espalhar: ${fora}`);
ok(!/\d(\.\d+)?v[wh]\b/.test(css),'ledger.css deve medir em --um, não pela janela');
for(const classe of ['rv-book','rv-pages','rv-list','rv-detail','rv-custo','rv-usos','rv-forja','rv-spend'])
  ok(css.includes('.'+classe)&&painel.includes(classe),`${classe} não está nos dois lados (estilo e tela)`);
ok(painel.includes('rv-still'),'a forja ignora a opção de movimento reduzido');
const pos=s=>{const i=html.indexOf(s);ok(i>=0,`o index.html não carrega ${s}`);return i;};
ok(pos('src/camp/forge-view.js')<pos('src/camp/village-art.js'),'a bigorna precisa carregar antes do mapa');
ok(pos('src/ui/ledger.css')<pos('src/ui/vigil.css'),'o vigil.css precisa ser o último estilo');
ok(/ForgeView\.bigorna\(/.test(ler('src/camp/village-art.js')),'o mapa deixou de usar a bigorna da oficina');
console.log(`Oficina: ${checagens} checagens, ${icones.length} peças.`);
