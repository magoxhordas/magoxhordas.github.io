/* Verificador das CONVERSAS COM OS CHEFES.
 *
 * O jogador reclamou de duas coisas: o chefe repetia a mesma conversa, e as falas,
 * sorteadas uma a uma, não respondiam umas às outras. Agora cada conversa é uma cena
 * escrita inteira. Aqui o sorteio de verdade roda por dezenas de encontros, com o
 * baralho indo e voltando do save, e nenhuma cena pode voltar antes das outras.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {readIndexHtml} from './lib/game-html.cjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ler=a=>fs.readFileSync(path.join(root,a),'utf8').replace(/\r\n/g,'\n');
let checagens=0;
const exigir=(ok,m)=>{ if(!ok) throw new Error('FALHA: '+m); checagens++; };

/* ── 1. Ordem de carga: elenco, cenas e só depois a tela ── */
const ordem=['boss-voices.js','voices/mage.js','voices/warrior.js','voices/archer.js','voices/viking.js',
  'voices/necromancer.js','voices/bosses.js','boss-talk.js'].map(a=>'src/campaign/'+a);
const html=readIndexHtml(),lugares=ordem.map(a=>html.indexOf(`<script src="${a}"></script>`));
exigir(lugares.every((p,i)=>p>0&&(!i||p>lugares[i-1])),'falas fora de ordem no index.html');

const ctx=vm.createContext({console});
for(const arquivo of ordem.slice(0,-1)) vm.runInContext(ler(arquivo),ctx,{filename:arquivo});
const {book,heroes,classes,names,kinds,scene,taunt,retort}=ctx.MXBossVoices;
const chefes=Object.keys(book),principais=chefes.filter(id=>/^boss_(skel_king|aracne|frost|sandworm|balrog|brute|white_wolf|dune_breaker|borralho|kraken|hydra|chimera|medusa)$/.test(id));
const menores=['boss_orc','boss_skel','spider'];
const limpa=t=>t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();

/* ── 2. Cada cena tem começo, resposta e desfecho ── */
const LIMITE=92;       // duas linhas da caixa, no computador e no celular deitado
const donos=new Map();
function registrar(fala,onde){
  exigir(typeof fala==='string'&&fala.trim()===fala&&fala,`fala vazia em ${onde}`);
  exigir(fala.length<=LIMITE,`fala longa (${fala.length}) em ${onde}: ${fala}`);
  exigir(!/[{}»]/.test(fala),`marcador estranho em ${onde}: ${fala}`);
  // Respostas curtas como "Não." podem voltar. Frase de verdade, não.
  const chave=limpa(fala);
  if(chave.split(' ').length<4)return;
  exigir(!donos.has(chave),`fala repetida em ${onde} e ${donos.get(chave)}: ${fala}`);
  donos.set(chave,onde);
}
const total={};let cenas=0;
for(const heroi of classes){
  const h=heroes[heroi];let n=0;
  for(const id of chefes){
    const s=h.scenes[id];
    exigir(s,`${heroi} não conversa com ${id}`);
    const [any,won,lost]=principais.includes(id)?[4,2,2]:menores.includes(id)?[3,1,0]:[3,1,1];
    exigir(s.any.length>=any&&s.won.length>=won&&s.lost.length>=lost,`${heroi}×${id}: faltam cenas`);
    for(const [tipo,lista] of Object.entries(s)) lista.forEach((cena,i)=>{
      const onde=`${heroi}×${id}/${tipo}[${i}]`;
      exigir(cena.length>=4&&cena.length<=5,`${onde}: a cena tem ${cena.length} falas`);
      cena.forEach((fala,j)=>{
        exigir(fala.who===(j%2?'hero':'boss'),`${onde}: os dois não se alternam`);
        registrar(fala.text,onde); if(fala.who==='hero')n++;
      });
      cenas++;
    });
  }
  for(const tipo of kinds){ exigir(h.fight[tipo].length>=4,`${heroi} sem resposta para ${tipo}`); h.fight[tipo].forEach(f=>{registrar(f,heroi+'/'+tipo);n++;}); }
  for(const outro of classes.filter(c=>c!==heroi)){
    exigir(h.duo[outro]?.length>=4,`${heroi} não implica com ${outro}`);
    h.duo[outro].forEach(f=>{registrar(f,heroi+'→'+outro);n++;});
  }
  total[heroi]=n;
  exigir(n>=190,`${heroi} tem só ${n} falas próprias`);
}
for(const id of chefes){
  exigir(book[id].jeito?.length>15,`${id} sem personalidade descrita`);
  const minimo=principais.includes(id)?[4,4,2,2]:menores.includes(id)?[2,2,1,1]:[3,3,2,2];
  kinds.forEach((tipo,i)=>{ exigir(book[id][tipo].length>=minimo[i],`${id} com poucas provocações de ${tipo}`); book[id][tipo].forEach(f=>registrar(f,id+'/'+tipo)); });
}

/* ── 3. O sorteio: nenhuma conversa volta antes da hora ── */
let semente=7;
const dado=()=>(semente=(semente*16807)%2147483647)/2147483647;
const textos=cena=>cena.map(f=>f.text).join('|');
for(const heroi of classes) for(const id of chefes){
  const s=heroes[heroi].scenes[id];
  // Sem desfecho guardado só entram as cenas que não falam de um encontro anterior.
  let deck={},anterior='';
  const vistas=new Set(),livres=new Set(s.any.map(textos));
  for(let visita=0;visita<s.any.length*3;visita++){
    const cena=textos(scene(id,heroi,{memory:{visits:visita,party:[heroi],outcome:''},deck,random:dado}));
    exigir(livres.has(cena),`${heroi}×${id}: lembrou de uma luta que não houve`);
    exigir(cena!==anterior,`${heroi}×${id}: repetiu no encontro seguinte`);
    if(visita<s.any.length){ exigir(!vistas.has(cena),`${heroi}×${id}: repetiu cedo demais`); vistas.add(cena); }
    anterior=cena; deck=JSON.parse(JSON.stringify(deck));      // como o save devolve
  }
  // Com desfecho, o chefe comenta a última luta até acabar o assunto, e só depois volta às outras.
  for(const fim of ['won','lost']){
    if(!s[fim].length)continue;
    deck={};const memory={visits:3,party:[heroi],outcome:fim},saiu=[];
    for(let i=0;i<s[fim].length+s.any.length;i++)saiu.push(textos(scene(id,heroi,{memory,deck,random:dado})));
    exigir(new Set(saiu).size===saiu.length,`${heroi}×${id}/${fim}: repetiu antes de esgotar`);
    exigir(saiu.slice(0,s[fim].length).every(c=>s[fim].some(x=>textos(x)===c)),`${heroi}×${id}: ignorou a última luta`);
  }
  // Quem não esteve na última luta não ouve sobre ela.
  const outro=classes.find(c=>c!==heroi);
  exigir(livres.has(textos(scene(id,heroi,{memory:{visits:5,hero:outro,party:[outro],outcome:'lost'},deck:{},random:dado}))),`${id} confundiu ${heroi} com ${outro}`);
}
// Na dupla, a conversa é a mesma, e o parceiro fecha implicando com quem falou.
for(const heroi of classes) for(const outro of classes.filter(c=>c!==heroi)){
  const deck={},fins=new Set();
  for(let i=0;i<heroes[outro].duo[heroi].length;i++){
    const cena=scene('boss_brute',heroi,{other:outro,deck,random:dado});
    exigir(cena.at(-1).who==='other'&&cena.slice(0,-1).every(f=>f.who!=='other'),'o parceiro falou fora de hora');
    fins.add(cena.at(-1).text);
  }
  exigir(fins.size===heroes[outro].duo[heroi].length,`${outro} repetiu a implicância com ${heroi}`);
}
exigir(scene('boss_brute','mage',{other:'mage',random:dado}).every(f=>f.who!=='other'),'dois heróis iguais não implicam um com o outro');
// Save antigo ou estragado não pode derrubar a cena.
for(const memory of [{visits:3,hero:'viking',outcome:'won',last:'x'},{visits:2},{}])
  exigir(scene('boss_brute','viking',{memory,deck:{'viking/boss_brute/any':'?','viking/boss_brute/won':[99]},random:dado}).length>=4,'save antigo quebrou a conversa');
// Provocações e respostas: todas saem antes de repetir.
for(const tipo of kinds){
  for(const id of chefes){ const deck={},n=book[id][tipo].length; exigir(new Set(Array.from({length:n},()=>taunt(id,tipo,deck,dado))).size===n,`${id}/${tipo} repetiu antes da hora`); }
  for(const h of classes){ const deck={},n=heroes[h].fight[tipo].length; exigir(new Set(Array.from({length:n},()=>retort(h,tipo,deck,dado))).size===n,`${h}/${tipo} repetiu antes da hora`); }
}

/* ── 4. A tela segue a cena e solta os controles sem trocar o objeto do teclado ── */
const cena=ler('src/campaign/boss-talk.js');
exigir((cena.match(/s\.lines\.length-1/g)||[]).length===2&&!/s\.step<2/.test(cena),'a tela não acompanha o número de falas');
exigir((cena.match(/freeHands\(\)/g)||[]).length===3&&/InputManager\.releaseAll\(/.test(cena),'a conversa não solta os controles');
const fontes=[];
(function varrer(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const p=path.join(dir,e.name); if(e.isDirectory()) varrer(p); else if(e.name.endsWith('.js')) fontes.push(p);
}})(path.join(root,'src'));
for(const p of fontes) exigir(!/(?<!const )(?<![\w.$])keys\s*=\s*\{/.test(fs.readFileSync(p,'utf8')),
  `${path.relative(root,p)} troca o objeto keys: o herói para de andar`);

console.log(`OK: ${cenas} conversas inteiras — falas por herói: ${classes.map((c,i)=>names[i]+' '+total[c]).join(', ')}; ${checagens} checagens.`);
