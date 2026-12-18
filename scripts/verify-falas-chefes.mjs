/* Verificador das FALAS DOS CHEFES E DOS HERÓIS.
 *
 * O jogador reclamou que o mesmo chefe repetia sempre a mesma conversa. Aqui o
 * sorteio de verdade roda por dezenas de encontros, com o baralho indo e
 * voltando do save, e nenhuma fala pode voltar antes de as outras saírem.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ler=a=>fs.readFileSync(path.join(root,a),'utf8').replace(/\r\n/g,'\n');
let checagens=0;
const exigir=(ok,m)=>{ if(!ok) throw new Error('FALHA: '+m); checagens++; };

/* ── 1. Ordem de carga: elenco, falas e só depois a cena ── */
const ordem=['boss-voices.js','voices/mage.js','voices/warrior.js','voices/archer.js','voices/viking.js',
  'voices/necromancer.js','voices/bosses.js','boss-talk.js'].map(a=>'src/campaign/'+a);
const html=ler('index.html'),lugares=ordem.map(a=>html.indexOf(`<script src="${a}"></script>`));
exigir(lugares.every((p,i)=>p>0&&(!i||p>lugares[i-1])),'falas fora de ordem no index.html');

const ctx=vm.createContext({console});
for(const arquivo of ordem.slice(0,-1)) vm.runInContext(ler(arquivo),ctx,{filename:arquivo});
const {book,heroes,classes,names,lines,taunt}=ctx.MXBossVoices;
const chefes=Object.keys(book);
const limpa=t=>t.toLowerCase().replace(/[^\p{L}\p{N}{}]+/gu,' ').trim();

/* ── 2. Quantidade, repetição e marcadores ── */
const LIMITE=92;       // duas linhas da caixa, no computador e no celular deitado
const donos=new Map();
function registrar(lista,onde,marcas=[]){
  for(const fala of lista){
    exigir(typeof fala==='string'&&fala.trim()===fala&&fala,`fala vazia em ${onde}`);
    const usadas=(fala.match(/\{[^}]*\}?/g)||[]);
    exigir(usadas.every(m=>marcas.includes(m)),`marcador estranho em ${onde}: ${fala}`);
    const pronta=fala.replaceAll('{nome}','Necromante').replaceAll('{outro}','Necromante').replaceAll('{pet}','Zéfiro');
    exigir(pronta.length<=LIMITE,`fala longa (${pronta.length}) em ${onde}: ${fala}`);
    exigir(!pronta.includes('»'),`deixa mal escrita em ${onde}: ${fala}`);
    const chave=limpa(fala);
    exigir(!donos.has(chave),`fala repetida em ${onde} e ${donos.get(chave)}: ${fala}`);
    donos.set(chave,onde);
  }
}
const total={};
for(const heroi of classes){
  const h=heroes[heroi];
  registrar(h.any,heroi+'/any'); registrar(h.won,heroi+'/won'); registrar(h.lost,heroi+'/lost');
  registrar(h.duo,heroi+'/duo',['{outro}']); registrar(h.pet,heroi+'/pet',['{pet}']);
  exigir(h.duo.length>=8&&h.duo.some(f=>f.includes('{outro}')),heroi+' sem falas de dupla');
  let n=h.any.length+h.won.length+h.lost.length+h.duo.length+h.pet.length;
  for(const id of chefes){
    const proprias=h.says[id],deixas=h.cued[id],ouvidas=book[id].call[heroi];
    exigir(proprias?.length>=2&&proprias.length+deixas.length>=5,`${heroi} quase não responde a ${id}`);
    exigir(ouvidas.length>=3,`${id} quase não fala com ${heroi}`);
    registrar(proprias,`${heroi}/${id}`); registrar(deixas.map(d=>d.text),`${heroi}/${id}`);
    registrar(ouvidas,`${id}→${heroi}`);
    for(const d of deixas) for(const trecho of d.cues)
      exigir(ouvidas.some(o=>o.toLowerCase().includes(trecho)),`${id} nunca diz "${trecho}" a ${heroi}`);
    n+=proprias.length+deixas.length;
  }
  total[heroi]=n;
  exigir(n>=200,`${heroi} tem só ${n} falas próprias`);
}
for(const id of chefes){
  const b=book[id];
  for(const grupo of ['won','lost','again']) registrar(b[grupo],`${id}/${grupo}`,['{nome}']);
  registrar(b.duo,`${id}/duo`,['{nome}','{outro}']);
  for(const grupo of ['answer','high','low','long','hurt']) registrar(b[grupo],`${id}/${grupo}`);
  exigir([...b.won,...b.lost].every(f=>f.includes('{nome}')),`${id} não chama o herói pelo nome`);
  exigir(b.answer.length>=8&&b.high.length>=4&&b.low.length>=4&&b.long.length>=2&&b.hurt.length>=2,`${id} com poucas falas`);
}

/* ── 3. O sorteio: nada volta antes da hora ── */
let semente=7;
const dado=()=>(semente=(semente*16807)%2147483647)/2147483647;
const desfechos=['won','lost','','won'];
for(const heroi of classes) for(const id of chefes){
  let deck={},memoria={},ultimas=[];
  const respostas=new Set(),fins=new Set();
  for(let visita=0;visita<40;visita++){
    const [abertura,resposta,fim]=lines(id,heroi,{memory:memoria,deck,random:dado});
    exigir([abertura,resposta,fim].every(f=>f&&!/[{}»]/.test(f)),`${heroi}×${id}: fala quebrada`);
    exigir(![abertura,resposta,fim].some(f=>ultimas.includes(f)),`${heroi}×${id}: repetiu no encontro seguinte`);
    exigir(!respostas.has(resposta),`${heroi}×${id}: herói repetiu "${resposta}" na visita ${visita}`);
    respostas.add(resposta);
    if(visita<book[id].answer.length) exigir(!fins.has(fim),`${id}: fim repetido cedo demais: ${fim}`);
    fins.add(fim); ultimas=[abertura,resposta,fim];
    memoria={visits:visita+1,hero:heroi,party:[heroi],outcome:desfechos[visita%4],last:abertura};
    deck=JSON.parse(JSON.stringify(deck));      // como o save devolve
  }
  exigir(fins.size===book[id].answer.length,`${id}: alguma última fala nunca sai`);
}
// Campanhas inteiras seguidas, com dupla e pet: o herói não repete entre chefes diferentes.
const campanha=['boss_skel_king','boss_aracne','boss_frost','boss_sandworm','boss_balrog','boss_brute'];
for(const heroi of classes){
  const deck={},ditas=new Set(),outro=classes[(classes.indexOf(heroi)+1)%5];
  for(let i=0;i<60;i++){
    const r=lines(campanha[i%6],heroi,{other:outro,pet:'Ignis',memory:{visits:i,party:[heroi,outro],outcome:'won'},deck,random:dado})[1];
    exigir(!ditas.has(r),`${heroi} repetiu entre chefes: ${r}`); ditas.add(r);
  }
}
// Save antigo: não tem baralho nem a dupla gravada, e lixo não pode derrubar a cena.
for(const memory of [{visits:3,hero:'viking',outcome:'won',last:'x'},{visits:2},{}])
  exigir(lines('boss_brute','viking',{memory,deck:{'viking/any':'?','boss_brute/answer':[99]},random:dado}).length===3,'save antigo quebrou a conversa');
// A deixa manda: se o chefe falou das moedas, o Viking responde sobre as moedas.
const deixa={'boss_skel_king/call/viking':[1,2,3,4,5]};
exigir(lines('boss_skel_king','viking',{deck:deixa,random:dado}).slice(0,2).every(f=>/moedas/i.test(f)),'a resposta ignorou a deixa');
// Provocações: todas saem antes de repetir.
for(const id of chefes) for(const tipo of ['high','low','long','hurt']){
  const deck={},n=book[id][tipo].length,saiu=new Set(Array.from({length:n},()=>taunt(id,tipo,deck,dado)));
  exigir(saiu.size===n,`${id}/${tipo} repetiu antes da hora`);
}

/* ── 4. A cena solta os controles sem trocar o objeto que o teclado preenche ── */
const cena=ler('src/campaign/boss-talk.js');
exigir((cena.match(/freeHands\(\)/g)||[]).length===3&&/InputManager\.releaseAll\(/.test(cena),'a conversa não solta os controles');
const fontes=[];
(function varrer(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const p=path.join(dir,e.name); if(e.isDirectory()) varrer(p); else if(e.name.endsWith('.js')) fontes.push(p);
}})(path.join(root,'src'));
for(const p of fontes) exigir(!/(?<!const )(?<![\w.$])keys\s*=\s*\{/.test(fs.readFileSync(p,'utf8')),
  `${path.relative(root,p)} troca o objeto keys: o herói para de andar`);

const doChefe=donos.size-Object.values(total).reduce((a,b)=>a+b,0);
console.log(`OK: ${donos.size} falas únicas — ${classes.map((c,i)=>names[i]+' '+total[c]).join(', ')}, chefes ${doChefe}; ${checagens} checagens.`);
