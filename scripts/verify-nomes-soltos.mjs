// Nenhum script do jogo usa um nome que ninguém define. Foi assim que a Mochila quebrou uma vez:
// a lista de sementes saiu do balanceamento e a tela continuou chamando por ela.
// Lê o jogo com o analisador que já vem dentro do Node, sem instalar nada.
import {readFileSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const eu=fileURLToPath(import.meta.url);
if(!process.execArgv.includes('--expose-internals')){
 const r=spawnSync(process.execPath,['--expose-internals','--no-warnings',eu],{stdio:'inherit'});process.exit(r.status??1);
}
const {parse}=createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn');
const html=readFileSync('index.html','utf8');
const arquivos=[...html.matchAll(/<script[^>]*\ssrc="([^"?]+)/g)].map(m=>m[1]).filter(f=>/^(src|assets)\//.test(f)&&existsSync(f)).map(f=>[f,readFileSync(f,'utf8')]);
[...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].forEach((m,i)=>arquivos.push(['index.html#'+i,m[1]]));
assert(arquivos.length>100,'os scripts do jogo foram encontrados');

const globais=new Set(),soltos=[];
const nomesDe=(p,l)=>{if(!p)return;switch(p.type){
 case 'Identifier':l.push(p.name);break;
 case 'ObjectPattern':for(const q of p.properties)nomesDe(q.value||q.argument,l);break;
 case 'ArrayPattern':for(const q of p.elements)nomesDe(q,l);break;
 case 'AssignmentPattern':nomesDe(p.left,l);break;
 case 'RestElement':nomesDe(p.argument,l);break}};
const ehFuncao=n=>/Function/.test(n.type);
const filhos=n=>Object.keys(n).filter(k=>k!=='type').flatMap(k=>n[k]).filter(v=>v&&typeof v.type==='string');
// `var` e funções sobem até a função de fora; `let`, `const` e `class` ficam no bloco.
function subir(n,s,raiz=true){for(const f of filhos(n)){
 if(f.type==='VariableDeclaration'&&f.kind==='var')for(const d of f.declarations){const l=[];nomesDe(d.id,l);l.forEach(v=>s.add(v))}
 if(f.type==='FunctionDeclaration'){s.add(f.id.name);continue}
 if(!ehFuncao(f)&&f.type!=='ClassBody')subir(f,s,false)}}
function doBloco(l,s){for(const f of l||[]){
 if(f.type==='VariableDeclaration'&&f.kind!=='var')for(const d of f.declarations){const q=[];nomesDe(d.id,q);q.forEach(v=>s.add(v))}
 if(f.type==='ClassDeclaration'||f.type==='FunctionDeclaration')s.add(f.id.name)}}
const RAIZ=new Set(['window','globalThis','self','g','global','root','w','W','G']);
function anda(n,pilha,arq,pai){
 if(!n)return;
 const usa=(nome,no)=>{if(!pilha.some(s=>s.has(nome)))soltos.push([nome,arq,no.start,pai?.type==='UnaryExpression'&&pai.operator==='typeof'])};
 if(ehFuncao(n)){
  const s=new Set(['arguments']);if(n.id)s.add(n.id.name);const l=[];n.params.forEach(p=>nomesDe(p,l));l.forEach(v=>s.add(v));
  if(n.body.type==='BlockStatement'){subir(n.body,s);doBloco(n.body.body,s)}
  const p=[...pilha,s];n.params.forEach(q=>anda(q,p,arq,n));if(n.body.type==='BlockStatement')n.body.body.forEach(q=>anda(q,p,arq,n));else anda(n.body,p,arq,n);return}
 switch(n.type){
  case 'Identifier':usa(n.name,n);return;
  case 'MemberExpression':anda(n.object,pilha,arq,n);if(n.computed)anda(n.property,pilha,arq,n);return;
  case 'Property':if(n.computed)anda(n.key,pilha,arq,n);anda(n.value,pilha,arq,n);return;
  case 'PropertyDefinition':case 'MethodDefinition':if(n.computed)anda(n.key,pilha,arq,n);anda(n.value,pilha,arq,n);return;
  case 'LabeledStatement':anda(n.body,pilha,arq,n);return;
  case 'BreakStatement':case 'ContinueStatement':case 'MetaProperty':return;
  case 'ClassDeclaration':case 'ClassExpression':{const s=new Set(n.id?[n.id.name]:[]);anda(n.superClass,pilha,arq,n);n.body.body.forEach(q=>anda(q,[...pilha,s],arq,n));return}
  case 'CatchClause':{const l=[];nomesDe(n.param,l);anda(n.body,[...pilha,new Set(l)],arq,n);return}
  case 'BlockStatement':case 'StaticBlock':{const s=new Set();doBloco(n.body,s);n.body.forEach(q=>anda(q,[...pilha,s],arq,n));return}
  case 'SwitchStatement':{const s=new Set();doBloco(n.cases.flatMap(c=>c.consequent),s);anda(n.discriminant,pilha,arq,n);n.cases.forEach(q=>anda(q,[...pilha,s],arq,n));return}
  case 'ForStatement':case 'ForInStatement':case 'ForOfStatement':{const s=new Set();doBloco([n.init||n.left].filter(Boolean),s);filhos(n).forEach(q=>anda(q,[...pilha,s],arq,n));return}
 }
 filhos(n).forEach(q=>anda(q,pilha,arq,n));
}
const arvores=arquivos.map(([f,t])=>[f,parse(t,{ecmaVersion:'latest',sourceType:'script',allowReturnOutsideFunction:true}),t]);
// Tudo que algum script deixa disponível para os outros.
for(const [,a] of arvores){
 subir(a,globais);doBloco(a.body,globais);
 (function acha(n){
  if(n.type==='AssignmentExpression'&&n.left.type==='MemberExpression'&&!n.left.computed&&n.left.object.type==='Identifier'&&RAIZ.has(n.left.object.name))globais.add(n.left.property.name);
  if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&n.callee.property.name==='assign'&&n.arguments[0]?.type==='Identifier'&&RAIZ.has(n.arguments[0].name))for(const o of n.arguments.slice(1))if(o.type==='ObjectExpression')for(const p of o.properties)if(p.key)globais.add(p.key.name||p.key.value);
  if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&n.callee.property.name==='defineProperty'&&n.arguments[1]?.type==='Literal')globais.add(n.arguments[1].value);
  filhos(n).forEach(acha)})(a);
}
for(const [f,a] of arvores)anda(a,[globais],f);
// O que o navegador oferece e o Node não tem.
const NAVEGADOR=new Set(('window document location history screen localStorage sessionStorage matchMedia getComputedStyle alert confirm prompt requestAnimationFrame cancelAnimationFrame requestIdleCallback '+
 'addEventListener removeEventListener innerWidth innerHeight devicePixelRatio visualViewport Image Audio AudioContext webkitAudioContext OfflineAudioContext OffscreenCanvas Path2D DOMMatrix ImageData createImageBitmap HTMLElement HTMLCanvasElement HTMLImageElement '+
 'CanvasRenderingContext2D Element Node NodeFilter MutationObserver ResizeObserver IntersectionObserver KeyboardEvent MouseEvent PointerEvent FocusEvent TouchEvent CSS FileReader XMLHttpRequest FontFace frames parent top self scrollTo undefined Option CSSFontFaceRule HTMLButtonElement').split(' '));
const orfaos=new Map();
for(const [nome,arq,pos,sonda] of soltos){
 if(sonda||nome in globalThis||NAVEGADOR.has(nome))continue;
 const t=arvores.find(a=>a[0]===arq)[2],linha=t.slice(0,pos).split('\n').length;
 // `typeof nome!=='undefined'` antes do uso é a forma de o jogo dizer que o nome pode faltar.
 if(new RegExp('typeof\\s+'+nome.replace(/\$/g,'\\$')+'\\b').test(t))continue;
 // Ou `if(g.Nome)Nome…`, na mesma linha.
 if(new RegExp('\\b(?:g|globalThis|window)\\.'+nome+'\\b').test(t.split('\n')[linha-1]))continue;
 if(!orfaos.has(nome))orfaos.set(nome,arq+':'+linha);
}
if(process.env.LISTA)for(const [n,o] of orfaos)console.log(n,o);
assert.equal(orfaos.size,0,'nomes usados e nunca definidos: '+[...orfaos].map(([n,o])=>n+' ('+o+')').join(', '));
// `const`, `let` e `class` do topo NÃO viram `window.Nome`. Quem lê `g.Nome` acha vazio, ou acha o que o
// navegador tem com o mesmo nome, e o `?.` esconde: foi assim que os sons dos chefes ficaram mudos.
const deTopo=new Set(),naJanela=new Set();
for(const [,a] of arvores){
 doBloco(a.body.filter(f=>f.type!=='FunctionDeclaration'),deTopo);
 (function acha(n){
  if(n.type==='AssignmentExpression'&&n.left.type==='MemberExpression'&&!n.left.computed&&RAIZ.has(n.left.object.name))naJanela.add(n.left.property.name);
  if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&RAIZ.has(n.arguments[0]?.name)){
   if(n.callee.property.name==='assign')for(const o of n.arguments.slice(1))for(const p of o.properties||[])if(p.key)naJanela.add(p.key.name||p.key.value);
   if(n.callee.property.name==='defineProperty')naJanela.add(n.arguments[1].value)}
  filhos(n).forEach(acha)})(a);
}
const mudos=new Map();
for(const [f,a,t] of arvores)(function acha(n){
 if(n.type==='MemberExpression'&&!n.computed&&['g','global','window','globalThis'].includes(n.object.name)){
  const nome=n.property.name,linha=t.slice(0,n.start).split('\n').length;
  // Com `typeof Nome!=='undefined'` na mesma linha, o jogo já tem por onde achar.
  if(/^[A-Z]/.test(nome)&&deTopo.has(nome)&&!naJanela.has(nome)&&!t.split('\n')[linha-1].includes('typeof '+nome))mudos.set(nome,f+':'+linha)}
 filhos(n).forEach(acha)})(a);
assert.equal(mudos.size,0,'lidos como g.Nome, mas o nome não está na janela: '+[...mudos].map(([n,o])=>n+' ('+o+')').join(', '));
console.log('Nomes soltos: nenhum, em '+arquivos.length+' scripts e '+globais.size+' nomes compartilhados.');
