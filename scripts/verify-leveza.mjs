/* Verificador da LEVEZA: o que fazia o jogo travar não pode voltar escondido.
 *
 * Três coisas pesavam mais que o próprio desenho: refazer a labareda de cada corpo em todo
 * quadro, repintar a aba Conquistas a cada golpe e mexer em nós da página que fazem o
 * navegador reavaliar tudo. Aqui cada uma é medida contando chamadas, sem depender da máquina.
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

/* ── 1. Labareda guardada ── */
let refeitas=0,relogio=1000,desenhos=0,zoom=1;
function novaTela(){
  let op='source-over';
  const c={globalAlpha:1,fillStyle:'',canvas:{width:640,height:480},save(){},restore(){},
    getTransform:()=>({a:zoom,b:0,c:0,d:zoom,e:0,f:0}),drawImage(){desenhos++;},
    get globalCompositeOperation(){return op;},
    // Cada labareda termina recortando o miolo: contar os recortes é contar as formas refeitas.
    set globalCompositeOperation(v){op=v;if(v==='destination-out')refeitas++;}};
  for(const n of ['setTransform','translate','scale','transform','clearRect','fillRect'])c[n]=()=>{};
  return c;
}
const caixa=vm.createContext({console,performance:{now:()=>relogio},MXWorld:{cfg:{}},
  document:{createElement(){const c=novaTela();return {width:0,height:0,getContext:()=>c};}}});
vm.runInContext('let ctx=null; function trocar(c){ctx=c}',caixa);
for(const a of ['pixel-fx','body-fx'])vm.runInContext(ler('src/rendering/'+a+'.js'),caixa);
const {paint,quadro}=caixa.MXBodyFx,tela=novaTela();caixa.trocar(tela);
const alvo=(i=0)=>({x:50+i*7,y:50,radius:16,hp:10,maxHp:10,elementFx:{fire:9e9}});
const cena=(corpos,ms,caixaFixa)=>{relogio+=ms;quadro();refeitas=0;desenhos=0;for(const e of corpos)paint(e,tela,relogio,()=>true,caixaFixa);return refeitas;};

const um=[alvo()];
exigir(cena(um,16)===1,'o fogo não acendeu no primeiro quadro');
let total=0;for(let i=0;i<60;i++)total+=cena(um,16);
exigir(total>=8&&total<=16,`em um segundo a labareda deveria mudar de forma umas 12 vezes, mudou ${total}`);
cena(um,2);const parado=desenhos;exigir(cena(um,1)===0&&desenhos<=parado&&desenhos<8,`fogo parado ainda custa ${desenhos} desenhos por quadro`);

const horda=Array.from({length:14},(_,i)=>alvo(i));
for(let i=0;i<8;i++)exigir(cena(horda,200)<=3,'num aparelho lento todas as labaredas são refeitas no mesmo quadro');
const vistas=[];for(let i=0;i<7;i++)vistas.push(cena(horda,200));
exigir(vistas.reduce((a,b)=>a+b)>=14,'no rodízio, alguma labareda fica parada para sempre');

cena(horda,1);zoom=1.012;exigir(cena(horda,1)<=3,'o tranco de zoom do golpe refaz todas as labaredas de uma vez');
zoom=1.5;exigir(cena(horda,1)>=14,'a tela mudou de tamanho e a labareda ficou na escala antiga');zoom=1;

const chefe=[{...alvo(),radius:60}],larga={lado:200,cima:200,baixo:60,pe:40},justa={lado:120,cima:200,baixo:60,pe:40};
cena(chefe,16,larga);cena(chefe,1,larga);
exigir(cena(chefe,1,justa)===1,'o chefe muda de pose e a chama da pose antiga sobra na tela');

/* ── 2. Página: nada de varrer tudo no meio da luta ── */
const estilos=[];(function anda(d){for(const f of fs.readdirSync(path.join(root,d),{withFileTypes:true}))f.isDirectory()?anda(d+'/'+f.name):f.name.endsWith('.css')&&estilos.push(d+'/'+f.name);})('src');
for(const f of estilos)exigir(!/:has\([^{]*\[style/.test(ler(f)),`${f}: :has(...[style]) faz a página inteira ser reavaliada a cada barra que muda`);

const no=t=>({nodeType:3,_d:t,trocas:0,get data(){return this._d;},set data(v){this._d=v;this.trocas++;}});
const elem=t=>{const n=t===null?null:no(t);return {firstChild:n,lastChild:n,recriou:0,get textContent(){return n?n._d:'';},set textContent(v){this.recriou++;}};};
const hud=vm.createContext({document:{getElementById:()=>null}});
vm.runInContext(ler('src/ui/hud-update.js').split('function updateUI(')[0],hud);
const vida=elem('98 / 98');
hud.txtSeMudou(vida,'98 / 98');exigir(vida.firstChild.trocas===0,'texto igual foi reescrito');
hud.txtSeMudou(vida,'97 / 98');exigir(vida.firstChild._d==='97 / 98'&&!vida.recriou,'o texto da HUD troca o nó em vez das letras');
const vazio=elem(null);hud.txtSeMudou(vazio,'+1');exigir(vazio.recriou===1,'elemento vazio não recebeu o primeiro texto');
hud.txtSeMudou(null,'x');
for(const f of ['src/ui/reforged.js','src/ui/vigil-hud.js','src/player/dash.js']){
  const corpo=ler(f),de=corpo.search(/function (update|_updateDashBar)\(/),trecho=corpo.slice(de,corpo.indexOf('\n'+(f.includes('dash')?'}':f.includes('vigil')?'}':'  }'),de));
  exigir(de>0&&!/\.textContent=(?!'')/.test(trecho),`${f} voltou a trocar nós de texto durante a luta`);
}

/* ── 3. Conquistas, moedas e números de dano ── */
const conquistas=ler('src/progression/achievement-system.js');
const progresso=conquistas.slice(0,conquistas.indexOf('function atualizarPainel'));
exigir(conquistas.includes('getClientRects')&&!/[^.\w]renderSettings\(\)/.test(progresso),'a aba Conquistas é refeita a cada golpe mesmo fechada');
const moeda=ler('src/world/coins.js'),draw=moeda.slice(moeda.indexOf('draw(t){'));
exigir(!/create(Radial|Linear)Gradient/.test(draw),'cada moeda volta a criar degradê por quadro');
exigir((ler('src/combat/combat-juice-system.js').match(/ctx\.font=/g)||[]).length<=1,'os números de dano trocam a letra um a um');

/* ── 4. Ficha do Necromante: presa ao cartão, uma por jogador ── */
const html=readIndexHtml(),ficha=html.indexOf('id="necromancer-resource-hud"');
exigir(ficha>0&&ficha<html.indexOf('<div id="hud-bottom">'),'a ficha voltou para dentro da barra centralizada e se afasta da foto em tela larga');
for(const n of ['souls','corpses','permanent','temporary'])exigir(html.includes(`data-necro="${n}"`),`a ficha perdeu ${n}`);
const celulas={};for(const n of ['souls','corpses','permanent','temporary'])celulas[n]=elem('');
const falsa={dataset:{vaga:'0'},querySelector:s=>celulas[s.match(/"(\w+)"/)[1]]};
hud.preencherFichaNecro(falsa,{idx:1},{souls:7,soulCap:12,corpses:2,corpseCap:3,permanent:2,permanentCap:2,temporary:1,temporaryCap:3});
exigir(falsa.dataset.vaga==='1'&&celulas.souls.firstChild._d==='7/12'&&celulas.corpses.firstChild._d==='2/3'&&celulas.permanent.firstChild._d==='2/2'&&celulas.temporary.firstChild._d==='+1','a ficha mostra a conta errada');
hud.preencherFichaNecro(falsa,{idx:0},{souls:0,soulCap:12,corpses:0,corpseCap:3,permanent:0,permanentCap:2,temporary:0,temporaryCap:3});
exigir(celulas.temporary.firstChild._d==='','sem temporários a ficha ainda mostra o extra');

console.log(`OK: labareda em rodízio, página quieta na luta e ficha do Necromante no lugar (${checagens} checagens).`);
