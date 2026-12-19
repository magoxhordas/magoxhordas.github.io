/* Arquivo recusado é pedido de novo.
   O jogo abre com mais de 700 arquivos e o servidor às vezes recusa um deles por um
   instante (503). Antes, uma recusa deixava um desenho faltando ou derrubava parte do
   jogo até a pessoa recarregar. Este é o primeiro script da página e cuida de todos:

     script   refeito na hora, parado no lugar dele, para a ordem não mudar;
     estilo   trocado por outra cópia na mesma posição;
     imagem   até três novas tentativas, cada vez mais espaçadas;
     fundo e fonte do CSS   idem, onde o navegador informa a recusa.

   Quem usa a imagem não fica sabendo da primeira falha: onerror só chega se todas falharem. */
(function(g){
'use strict';
if(!/^https?:$/.test(location.protocol))return;
const ESPERA=[500,1800,5000],PRESSA=[80,600,2400],VEZES=ESPERA.length;
const diario=g.MXArquivos={pedidos:0,voltaram:0,perdidos:new Set()};

/* Só arquivos deste site. A tentativa vai no endereço (mxr=1, 2, 3) para o navegador não
   devolver a resposta ruim que acabou de receber. */
function endereco(u,base){
 try{const x=new URL(u,base||document.baseURI);return u&&x.origin===location.origin?x:null}catch(_){return null}
}
function limpo(u,base){const x=endereco(u,base);if(!x)return '';x.searchParams.delete('mxr');return x.href}
const vez=u=>Number(endereco(u)?.searchParams.get('mxr'))||0;
function outra(u,n){const x=new URL(limpo(u));x.searchParams.set('mxr',n);diario.pedidos++;return x.href}
const folga=ms=>ms*(.8+Math.random()*.4);  // espalha as novas tentativas

/* ── Imagens ── */
const fila=new WeakMap();
function imagem(i){
 const url=i.getAttribute('src')&&limpo(i.src);
 if(!url)return false;
 let f=fila.get(i);
 if(f?.url!==url)fila.set(i,f={url,n:0,esperando:false,contando:false});
 if(f.esperando)return true;
 if(f.n>=VEZES){diario.perdidos.add(url);return false}
 const falhou=i.src;f.esperando=true;
 setTimeout(()=>{
  f.esperando=false;
  if(i.src!==falhou)return;                 // o jogo já pôs outra imagem no lugar
  if(!f.contando){f.contando=true;i.addEventListener('load',()=>diario.voltaram++,{once:true})}
  i.src=outra(url,++f.n);
 },folga(ESPERA[f.n]));
 return true;
}
const aoFalhar=e=>{if(imagem(e.target))e.stopImmediatePropagation()};
// As imagens do canvas nunca entram na página, então o aviso de erro delas só chega nelas.
const Nativa=g.Image;
g.Image=function Image(...medidas){
 const i=new Nativa(...medidas);i.addEventListener('error',aoFalhar);return i;
};
g.Image.prototype=Nativa.prototype;

/* ── Scripts ──
   Pedido parado de propósito: enquanto ele não volta, o próximo script não roda. */
function script(s){
 const url=limpo(s.src);
 if(!url)return false;
 for(let n=1;n<=VEZES+1;n++){
  const r=new XMLHttpRequest();
  try{r.open('GET',outra(url,n),false);r.send()}catch(_){continue}
  if(r.status!==200)continue;
  const novo=document.createElement('script');
  novo.text=r.responseText+'\n//# sourceURL='+url;
  document.head.append(novo);novo.remove();diario.voltaram++;
  s.dispatchEvent(new Event('load'));        // quem carregou sob demanda espera este aviso
  return true;
 }
 diario.perdidos.add(url);recarregar();return false;
}
/* Sem um dos scripts o jogo não fica inteiro. Recarrega sozinho, no máximo uma vez por
   minuto (mesma chave de update-check.js) e nunca com o jogo já aberto. */
function recarregar(){
 if(document.readyState==='complete')return;
 try{
  if(Date.now()-(Number(sessionStorage.getItem('mx-recarga'))||0)<60000)return;
  sessionStorage.setItem('mx-recarga',Date.now());location.reload();
 }catch(_){}
}

/* ── Estilos ── */
function estilo(l){
 const url=limpo(l.href),n=vez(l.href);
 if(!url)return;
 if(n>=VEZES){diario.perdidos.add(url);return}
 setTimeout(()=>{
  const novo=l.cloneNode();novo.href=outra(url,n+1);
  novo.addEventListener('load',()=>diario.voltaram++,{once:true});
  l.replaceWith(novo);
 },folga(PRESSA[n]));
}

g.addEventListener('error',e=>{
 const t=e.target;
 if(t===g||!t?.tagName)return;              // erro de código, não de arquivo
 if(t.tagName==='IMG')aoFalhar(e);
 else if(t.tagName==='SCRIPT'){if(script(t))e.stopImmediatePropagation()}
 else if(t.tagName==='LINK'&&t.rel==='stylesheet')estilo(t);
},true);

/* ── Fundos e fonte pedidos pelo CSS ──
   Eles não avisam erro nenhum; a recusa aparece na lista de arquivos baixados. */
function* regras(lista){
 for(const r of lista){
  if(r.cssRules?.length)yield* regras(r.cssRules);
  if(r.style)yield r;
 }
}
function cadaRegra(fazer){
 for(const folha of document.styleSheets)try{for(const r of regras(folha.cssRules))fazer(r,folha.href)}catch(_){}
}
/* Devolve o valor com o endereço novo, ou vazio se ele não cita esse arquivo. */
function trocar(valor,base,url,nova){
 let achou=false;
 const texto=(valor||'').replace(/url\("((?!data:)[^"]*)"\)/g,(tudo,u)=>{
  if(limpo(u,base)!==url)return tudo;
  achou=true;return `url("${nova}")`;
 });
 return achou?texto:'';
}
function fundo(url){
 const i=new g.Image();                     // tenta de novo sozinha, como as outras imagens
 i.onload=()=>{
  diario.voltaram++;
  const por=(estilo,base)=>{
   const novo=trocar(estilo.backgroundImage,base,url,i.src);
   if(novo)estilo.setProperty('background-image',novo,estilo.getPropertyPriority('background-image'));
  };
  cadaRegra((r,base)=>por(r.style,base));
  for(const el of document.querySelectorAll('[style*="url("]'))por(el.style);
 };
 fila.set(i,{url,n:1,esperando:false,contando:true}); // esta já é a tentativa 1
 i.src=outra(url,1);
}
function fonte(url,n=1){
 const nova=outra(url,n);
 cadaRegra((r,base)=>{
  const src=r instanceof CSSFontFaceRule&&trocar(r.style.getPropertyValue('src'),base,url,nova);
  if(!src)return;
  new FontFace(r.style.getPropertyValue('font-family').replace(/["']/g,''),src).load().then(
   f=>{document.fonts.add(f);diario.voltaram++},
   ()=>{if(n<VEZES)setTimeout(fonte,folga(ESPERA[n]),url,n+1);else diario.perdidos.add(url)});
 });
}
try{
 new PerformanceObserver(l=>{
  for(const e of l.getEntries()){
   const url=e.initiatorType==='css'&&(e.responseStatus>=500||e.responseStatus===429)&&!vez(e.name)&&limpo(e.name);
   if(url)setTimeout(/\.(ttf|otf|woff2?)$/i.test(new URL(url).pathname)?fonte:fundo,folga(ESPERA[0]),url);
  }
 }).observe({type:'resource',buffered:true});
}catch(_){}
})(globalThis);
