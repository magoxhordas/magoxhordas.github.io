/* Verificador das VERSÕES DOS ARQUIVOS.
 *
 * Depois de uma publicação, quem tinha aberto o jogo há pouco via arquivos velhos misturados
 * com novos. Cada arquivo leva a marca do próprio conteúdo, e a página avisa quando há versão
 * nova. Aqui se confere se as marcas estão em dia e se o aviso nunca atrapalha quem joga.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {marcar,TAG} from './marcar-versao.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ler=a=>fs.readFileSync(path.join(root,a),'utf8');
let checagens=0;
const exigir=(ok,m)=>{ if(!ok) throw new Error('FALHA: '+m); checagens++; };

/* ── 1. Marcas em dia ── */
const html=ler('index.html');
const tags=[...html.matchAll(TAG)].map(m=>m[2]);
exigir(tags.length>200&&new Set(tags).size===tags.length,'a lista de arquivos do index.html está estranha');
const certo=marcar(html,ler),marcas=t=>new Map([...t.matchAll(/(?:src|href)="((?:src|assets)\/[^"?]+\.(?:js|css))(\?[^"]*)?"/g)].map(m=>[m[1],m[2]||'']));
const tem=marcas(html),quer=marcas(certo);
exigir(tem.size===tags.length,'há arquivo que o marcador não enxerga');
const velhos=[...quer].filter(([f,v])=>tem.get(f)!==v).map(([f])=>f);
exigir(!velhos.length&&html===certo,`marca de versão velha em ${velhos.slice(0,5).join(', ')||'mx-build'}. Rode: node scripts/marcar-versao.mjs`);

/* ── 2. A marca segue o conteúdo, e só o dele ── */
const alvo='src/campaign/boss-talk.js',mudado=marcar(html,f=>ler(f)+(f===alvo?'\n// mudou':''));
const outras=[...marcas(mudado)].filter(([f,v])=>tem.get(f)!==v).map(([f])=>f);
exigir(outras.length===1&&outras[0]===alvo,'mudar um arquivo deveria trocar só o endereço dele');
const versao=t=>/name="mx-build" content="(\w+)"/.exec(t)[1];
exigir(versao(mudado)!==versao(html),'a página não percebe que um arquivo mudou');
exigir(versao(marcar(html.replace('<title>','<title>X '),ler))!==versao(html),'a página não percebe a própria mudança');
exigir(marcar(html,f=>ler(f).replace(/\r?\n/g,'\r\n'))===html,'a marca muda conforme o fim de linha do computador');

/* ── 3. Arquivos carregados durante o jogo também levam versão ── */
(function varrer(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const p=path.join(dir,e.name);
  if(e.isDirectory()) varrer(p);
  else if(e.name.endsWith('.js')) exigir(!/\.(?:src|href)\s*=\s*['"`]src\/[^'"`?]+\.(?:js|css)['"`]/.test(fs.readFileSync(p,'utf8')),`${path.relative(root,p)} carrega arquivo sem versão`);
}})(path.join(root,'src'));

/* ── 4. O aviso de versão nova ── */
const codigo=ler('src/core/update-check.js');
exigir(tags.filter(f=>f.endsWith('.js')).slice(0,2).join()==='src/core/nova-tentativa.js,src/core/update-check.js','a nova tentativa e o aviso de versao precisam ser os primeiros scripts');
const espera=()=>new Promise(r=>setImmediate(r));
async function abrir({abrindo=false,nova='bbb',guardado={},mexeu=false,estado,protocolo='https:',rede=true,ok=true,agora=1e6}={}){
  const r={recargas:0,pedidos:[]};
  const caixa=vm.createContext({Date:{now:()=>agora},navigator:{userActivation:{hasBeenActive:mexeu}},
    document:{querySelector:()=>({content:'aaa'})},
    sessionStorage:{getItem:k=>guardado[k]??null,setItem:(k,v)=>{guardado[k]=String(v);}},
    location:{protocol:protocolo,href:'https://site/?encontros=2#x',reload(){r.recargas++;}},
    fetch:async(url,op)=>{r.pedidos.push([url,op.cache]);if(!rede)throw new Error('sem rede');return {ok,text:async()=>`<meta name="mx-build" content="${nova}">`};}});
  if(estado)vm.runInContext(`let state='${estado}'`,caixa);
  if(abrindo)caixa.MXAbrindo=true;
  vm.runInContext(codigo,caixa);
  for(let i=0;i<4;i++)await espera();
  r.build=caixa.MXBuild;r.avisa=caixa.MXRecarregando;r.promessa=typeof caixa.MXVersaoConferida?.then; return r;
}
const normal=await abrir();
exigir(normal.recargas===1&&normal.build==='aaa','versão nova no ar e a página não recarregou');
exigir(normal.pedidos.length===1&&normal.pedidos[0][0]==='https://site/?encontros=2'&&normal.pedidos[0][1]==='no-cache','a pergunta precisa furar o cache do próprio endereço');
exigir((await abrir({estado:'menu'})).recargas===1,'no menu, sem ninguém ter tocado, deveria recarregar');
exigir((await abrir({nova:'aaa'})).recargas===0,'recarregou sem versão nova');
exigir(normal.avisa===true&&normal.promessa==='function','a tela de abertura precisa saber da conferência e da recarga');
exigir((await abrir({abrindo:true,mexeu:true})).recargas===1,'com a tela de abertura na frente, um toque não pode segurar a versão velha');
exigir((await abrir({mexeu:true})).recargas===0,'recarregou depois de o jogador tocar na tela');
for(const s of ['playing','shop','paused','hub','boss-talk']) exigir((await abrir({estado:s})).recargas===0,`recarregou no meio do jogo (${s})`);
exigir((await abrir({rede:false})).recargas===0,'sem internet deveria seguir com o que tem');
exigir((await abrir({ok:false})).recargas===0,'erro do site não pode recarregar a página');
exigir((await abrir({nova:''})).recargas===0,'resposta sem versão não pode recarregar a página');
exigir((await abrir({protocolo:'file:'})).pedidos.length===0,'aberto do computador, não há site para perguntar');
const guardado={};let total=0;
for(let i=0;i<10;i++) total+=(await abrir({nova:'v'+i,guardado,agora:1e6+i*1000})).recargas;
exigir(total===1,'a página entrou em recarga sem fim');
exigir((await abrir({nova:'z',guardado,agora:1e6+9e4})).recargas===1,'depois de um minuto, uma versão nova volta a valer');

console.log(`OK: ${tags.length} arquivos com a versão do conteúdo e aviso de versão nova sem interromper quem joga (${checagens} checagens).`);
