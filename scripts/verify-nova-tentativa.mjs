/* Arquivo recusado pelo servidor é pedido de novo, na ordem certa e sem insistir para sempre.
 * O módulo roda de verdade, com uma página de mentira e um relógio adiantado à mão. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const raiz=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ler=f=>fs.readFileSync(path.join(raiz,f),'utf8');
let total=0;
const ok=(c,m)=>{total++;assert(c,m)};
const SITE='https://exemplo.test/';

class Alvo{
 constructor(){this.ouvintes={}}
 addEventListener(t,f,o){(this.ouvintes[t]??=[]).push({f,uma:o?.once})}
 dispatchEvent(e){
  e.target??=this;
  for(const l of [...this.ouvintes[e.type]||[]]){
   if(l.uma)this.ouvintes[e.type].splice(this.ouvintes[e.type].indexOf(l),1);
   l.f(e);if(e.parou)return;
  }
  this['on'+e.type]?.(e);
 }
}
class Evento{constructor(type){this.type=type}stopImmediatePropagation(){this.parou=true}}
const absoluto=u=>new URL(u,SITE).href;

/* `recusar(url)` decide cada pedido; devolve o status. */
function pagina(recusar,{protocolo='https:',guardado={}}={}){
 const pedidos=[],rodou=[],espera=[];let hora=1e6,recargas=0,observador=null;
 const baixar=u=>{pedidos.push(u);return recusar(u)};
 class Imagem extends Alvo{
  get src(){return this._s===undefined?'':absoluto(this._s)}
  set src(v){this._s=v;this.naturalWidth=0;const u=absoluto(v);
   espera.push({em:hora,f:()=>{if(this._s===v){const s=baixar(u);if(s===200)this.naturalWidth=10;this.dispatchEvent(new Evento(s===200?'load':'error'))}}})}
  getAttribute(){return this._s??null}
 }
 const tag=(nome,p={})=>Object.assign(new Alvo(),{tagName:nome,...p});
 const documento={baseURI:SITE,readyState:'loading',styleSheets:[],fonts:new Set(),estilosSoltos:[],
  querySelectorAll:()=>documento.estilosSoltos,
  createElement:n=>tag(n.toUpperCase(),{remove(){}}),
  head:{append:s=>rodou.push(s.text)}};
 const m={console,URL,Set,WeakMap,Math,Number,JSON,Date:{now:()=>hora},document:documento,
  location:{protocol:protocolo,origin:new URL(SITE).origin,reload(){recargas++}},
  sessionStorage:{getItem:k=>guardado[k]??null,setItem:(k,v)=>{guardado[k]=String(v)}},
  setTimeout:(f,ms,...a)=>espera.push({em:hora+ms,f:()=>f(...a)}),
  Event:Evento,Image:Imagem,
  XMLHttpRequest:class{open(a,u,depois){ok(depois===false,'o script refeito precisa segurar os seguintes');this.u=u}send(){this.status=baixar(this.u);this.responseText='/*'+new URL(this.u).pathname+'*/'}},
  CSSFontFaceRule:class{},
  FontFace:class{constructor(n,s){this.n=n;this.u=/url\("([^"]+)"/.exec(s)[1]}load(){return {then:(sim,nao)=>espera.push({em:hora,f:()=>baixar(this.u)===200?sim(this):nao()})}}},
  PerformanceObserver:class{constructor(f){observador=f}observe(){}}};
 const janela=new Alvo();
 m.addEventListener=(...a)=>janela.addEventListener(...a);m.globalThis=m;
 vm.createContext(m);vm.runInContext(ler('src/core/nova-tentativa.js'),m,{filename:'nova-tentativa.js'});
 const correr=(ate=60000)=>{const fim=hora+ate;for(;;){espera.sort((a,b)=>a.em-b.em);if(!espera.length||espera[0].em>fim)break;const p=espera.shift();hora=Math.max(hora,p.em);p.f()}hora=fim};
 // Um erro de arquivo na página passa primeiro pela janela.
 const falhar=t=>{const e=new Evento('error');e.target=t;janela.dispatchEvent(e);if(!e.parou)t.dispatchEvent(e);return e};
 return {m,tag,documento,pedidos,rodou,correr,falhar,guardado,observar:l=>observador({getEntries:()=>l}),recargas:()=>recargas,adiantar:ms=>{hora+=ms},hora:()=>hora};
}
const vezes=n=>{const c=new Map();return u=>{const k=u.replace(/[?&]mxr=\d+/,'');const q=(c.get(k)||0)+1;c.set(k,q);return q>n?200:503}};

/* ── Imagens do canvas ── */
for(let n=0;n<=3;n++){
 const p=pagina(vezes(n)),i=new p.m.Image();let erros=0,cargas=0;
 i.onerror=()=>erros++;i.onload=()=>cargas++;i.src='assets/a.png';p.correr();
 ok(i.naturalWidth===10&&cargas===1,`imagem recusada ${n}x nao voltou`);
 ok(erros===0,'o jogo nao pode receber o erro de uma falha passageira');
 ok(p.pedidos.length===n+1,`${p.pedidos.length} pedidos para ${n} recusa(s)`);
 ok(p.m.MXArquivos.voltaram===(n?1:0),'contagem de arquivos que voltaram');
}
{
 const p=pagina(()=>503),i=new p.m.Image();let erros=0;i.onerror=()=>erros++;i.src='assets/a.png?v=1';p.correr();
 ok(p.pedidos.length===4&&erros===1,'depois de tres tentativas a imagem desiste e avisa uma vez');
 ok(p.pedidos.slice(1).every((u,n)=>u.endsWith('?v=1&mxr='+(n+1))),'cada tentativa precisa de um endereco proprio: '+p.pedidos);
 ok([...p.m.MXArquivos.perdidos].join()===SITE+'assets/a.png?v=1','arquivo perdido sem registro');
 ok(new p.m.Image() instanceof p.m.Image,'Image precisa continuar sendo Image');
}
{
 const p=pagina(u=>/velha/.test(u)?503:200),i=new p.m.Image();i.src='velha.png';
 p.correr(100);i.src='nova.png';p.correr();
 ok(i.src===SITE+'nova.png','a nova tentativa nao pode desfazer a imagem que o jogo trocou');
}
{
 const p=pagina(()=>503);
 for(const u of ['https://outro.test/x.png','data:image/png;base64,xx']){const i=new p.m.Image();i.src=u;p.correr()}
 ok(p.pedidos.length===2,'so os arquivos deste site sao pedidos de novo');
 const html=p.tag('IMG',{src:SITE+'b.png',getAttribute:()=>'b.png'});p.falhar(html);p.correr();
 ok(html.src===SITE+'b.png?mxr=1','imagem escrita no HTML tambem precisa voltar');
}

/* ── Scripts ── */
for(let n=1;n<=4;n++){
 const r=vezes(n-1),p=pagina(r),s=p.tag('SCRIPT',{src:SITE+'src/x.js?v=ab'});let avisou=0;s.onload=()=>avisou++;
 const e=p.falhar(s);
 ok(p.rodou.length===1&&p.rodou[0].includes('/src/x.js'),`script recusado ${n}x nao rodou na hora`);
 ok(p.rodou[0].includes('sourceURL='+SITE+'src/x.js?v=ab'),'o console precisa mostrar o arquivo certo');
 ok(avisou===1&&e.parou,'quem espera o script precisa do aviso de carregado, sem o erro');
 ok(p.recargas()===0,'nao precisava recarregar');
}
{
 const guardado={},p=pagina(()=>503,{guardado}),s=p.tag('SCRIPT',{src:SITE+'src/x.js'});
 p.falhar(s);ok(p.rodou.length===0&&p.recargas()===1,'sem o script, a pagina recarrega');
 p.falhar(s);p.falhar(p.tag('SCRIPT',{src:SITE+'src/y.js'}));
 ok(p.recargas()===1,'no maximo uma recarga por minuto');
 p.adiantar(61000);p.falhar(s);ok(p.recargas()===2,'depois de um minuto pode tentar de novo');
 ok(Number(guardado['mx-recarga'])>0&&ler('src/core/update-check.js').includes("'mx-recarga'"),'a trava de recarga e a mesma do aviso de versao');
}
{
 const p=pagina(()=>503);p.documento.readyState='complete';p.falhar(p.tag('SCRIPT',{src:SITE+'src/x.js'}));
 ok(p.recargas()===0,'com o jogo aberto a pagina nunca recarrega sozinha');
}

/* ── Estilos ── */
{
 const p=pagina(()=>200),lista=[];
 const link=href=>p.tag('LINK',{rel:'stylesheet',href,cloneNode(){return link(this.href)},replaceWith(n){lista[lista.indexOf(this)]=n}});
 lista.push(link(SITE+'a.css'),link(SITE+'b.css?v=1'),link(SITE+'c.css'));
 for(let n=1;n<=5;n++){p.falhar(lista[1]);p.correr()}
 ok(lista.map(l=>l.href.slice(SITE.length)).join(' ')==='a.css b.css?v=1&mxr=3 c.css','a copia do estilo precisa ficar na mesma posicao e parar na terceira');
 ok(p.m.MXArquivos.perdidos.size===1,'estilo perdido sem registro');
 const icone=p.tag('LINK',{rel:'icon',href:SITE+'i.png'});const antes=p.m.MXArquivos.pedidos;p.falhar(icone);p.correr();
 ok(p.m.MXArquivos.pedidos===antes,'icone da aba nao e estilo');
}

/* ── Fundos e fonte do CSS ── */
{
 const p=pagina(vezes(1)),d=p.documento;
 const estilo=v=>({backgroundImage:v,forca:'',setProperty(k,x,f){this.backgroundImage=x;this.forca=f},getPropertyPriority:()=>'important',getPropertyValue(k){return this[k]||''}});
 const a=estilo('linear-gradient(red, blue), url("../../assets/menu/f.jpg")'),b=estilo('url("outro.jpg")'),solto=estilo('url("assets/menu/f.jpg")');
 const fonte=Object.assign(new p.m.CSSFontFaceRule(),{style:{getPropertyValue:k=>k==='src'?'url("../../assets/t.ttf") format("truetype")':'"Vigil Pixel"'}});
 d.styleSheets.push({href:SITE+'src/ui/x.css',get cssRules(){return [{cssRules:[{style:a}]},{style:b},fonte]}},{href:'https://outro.test/y.css',get cssRules(){throw new Error('bloqueado')}});
 d.estilosSoltos.push({style:solto});
 const nota=(name,responseStatus,initiatorType='css')=>({name:SITE+name,responseStatus,initiatorType});
 p.observar([nota('assets/menu/f.jpg',503),nota('assets/t.ttf',503),nota('outro.jpg',200),nota('falta.jpg',404),nota('img.png',503,'img'),nota('assets/menu/f.jpg?mxr=1',503)]);
 p.correr();
 ok(/^linear-gradient\(red, blue\), url\("https:\/\/exemplo\.test\/assets\/menu\/f\.jpg\?mxr=2"\)$/.test(a.backgroundImage),'fundo na folha de estilo: '+a.backgroundImage);
 ok(new Set(p.pedidos).size===p.pedidos.length,'cada tentativa de fundo ou fonte precisa de um endereco proprio: '+p.pedidos);
 ok(a.forca==='important','o fundo perdeu a prioridade');
 ok(/f\.jpg\?mxr=/.test(solto.backgroundImage),'fundo escrito no elemento');
 ok(b.backgroundImage==='url("outro.jpg")','fundo que nao falhou foi trocado');
 ok(d.fonts.size===1&&[...d.fonts][0].n==='Vigil Pixel','a fonte precisa voltar com o mesmo nome');
 ok(!p.pedidos.some(u=>/falta|img\.png|outro/.test(u)),'so recusa passageira de fundo ou fonte conta');
}

/* ── Arquivo local e erro de código ── */
{
 const p=pagina(()=>503,{protocolo:'file:'});ok(!p.m.MXArquivos,'aberto direto do disco nao ha servidor para recusar');
 const q=pagina(()=>503),e=new Evento('error');e.target=q.m;q.falhar({dispatchEvent(){}});
 ok(q.m.MXArquivos.pedidos===0,'erro de codigo nao e arquivo recusado');
}

/* ── Lugar na página ── */
const html=ler('index.html'),scripts=[...html.matchAll(/<script\b[^>]*\bsrc="([^"?]+)[^>]*>/g)];
ok(scripts[0][1]==='src/core/nova-tentativa.js'&&html.indexOf(scripts[0][0])<html.indexOf('<link'),'o modulo precisa vir antes de qualquer outro arquivo');
ok(/onerror="if\(!sessionStorage\.mxAbrir\)/.test(scripts[0][0]),'se o proprio modulo for recusado, a pagina recarrega uma vez');
console.log(`OK: arquivo recusado volta sozinho (${total} verificacoes).`);
