/* ══ DUPLO CLIQUE = ENTER, EM QUALQUER TELA ══
   Modo, dificuldade e herói já confirmavam no segundo clique (duploConfirmar,
   em char-select.js). Aqui a mesma regra vale para o resto do jogo:

     - cartão de escolha: o segundo clique aperta o botão que confirma a tela;
     - cena de abertura ou arena: o segundo clique vale a tecla Enter;
     - botão comum: o primeiro clique já agiu. Se ele abriu outra tela, o
       segundo cairia em cima do que acabou de nascer ali; esse é descartado.

   A dupla é contada pelo tempo e pela distância, não pelo 'dblclick', que o
   celular não dispara de forma confiável. Só vale clique de mouse ou dedo:
   Enter e Espaço sobre um botão também geram 'click', com detail 0. */
(function(g){
'use strict';
const PERTO=30;
const $=s=>document.querySelector(s);

/* cartões da tela, botão que confirma e, se o primeiro clique puder ter
   desmarcado o cartão, como saber que ele continua escolhido. */
const ESCOLHAS=[
 {cartao:'#biome-cards .biome-card',confirma:'#expedition-map-panel .expmap-start-btn'},
 {cartao:'#br-boss-list .br-boss-card:not(.br-locked)',confirma:'#br-start-btn',marcado:'br-marcado'},
 {cartao:'#cards-row .bless-card',confirma:'#card-confirm-btn'},
 {cartao:'.rv-ledger .rv-list [data-entry]',confirma:'.rv-ledger.open .rv-spend'},
 {cartao:'.shop-inv-slot:not(.empty-slot)',confirma:'#btn-upgrade',marcado:'selected-slot'},
 // Escolher o companheiro já é confirmar; a dupla só não pode desmarcá-lo.
 {cartao:'#pet-cards-row .pet-card:not(.locked)',marcado:'selected'},
];

/* Cenas sem cartão: um lugar qualquer da tela e o que o Enter faria nele. */
const CENAS=[
 {em:'#campaign-chapter-screen.active',faz:()=>enter($('#campaign-chapter-screen'))},
 {em:'#deity-intro-screen.open',faz:()=>enter($('#deity-intro-screen'))},
 /* Na arena, a dupla segura a ação: a fogueira acende sozinha enquanto o herói
    ficar por perto, sem precisar manter o dedo em cima do botão. */
 {em:'#canvas',faz:()=>typeof state!=='undefined'&&state==='playing'&&g.campaignHandleActionDown?.(0)},
];
const enter=onde=>onde.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',bubbles:true,cancelable:true}));

const TELAS='.screen,dialog,[id$="-screen"],[id$="-panel"],[id$="-overlay"],[id$="-layer"],[id$="-menu"],#pet-sanctuary,#meta-shop,#camp2-palco';
const BOTOES='button,a,input,select,label,[role="button"],[role="option"],[onclick]';
let antes=null;

function achar(alvo){
 for(const regra of ESCOLHAS){
  const el=alvo.closest(regra.cartao);
  if(el)return {regra,el,n:[...document.querySelectorAll(regra.cartao)].indexOf(el)};
 }
 return null;
}
const rotulo=el=>el?(el.getAttribute('aria-label')||el.textContent||'').trim():'';

function clique(e){
 if(!e.detail||e.button>0||!(e.target instanceof Element))return;
 const agora=performance.now(),alvo=e.target;
 const passo={t:agora,x:e.clientX,y:e.clientY,tela:alvo.closest(TELAS),botao:alvo.closest(BOTOES),escolha:achar(alvo)};
 const p=antes;antes=passo;
 if(!p||agora-p.t>DUPLO_MS||Math.hypot(passo.x-p.x,passo.y-p.y)>PERTO)return;

 const engole=()=>{e.preventDefault();e.stopImmediatePropagation();antes=null};
 const trocou=p.tela!==passo.tela||p.botao&&!p.botao.isConnected&&rotulo(p.botao)!==rotulo(passo.botao);

 // O mesmo cartão duas vezes. Algumas telas redesenham a lista ao escolher,
 // então o que identifica o cartão é a posição dele, não o elemento.
 if(p.escolha&&passo.escolha&&p.escolha.regra===passo.escolha.regra&&p.escolha.n===passo.escolha.n){
  const {cartao,confirma,marcado}=passo.escolha.regra;
  engole();
  if(marcado&&!passo.escolha.el.classList.contains(marcado))document.querySelectorAll(cartao)[passo.escolha.n]?.click();
  const botao=confirma&&$(confirma);
  if(botao&&!botao.disabled)botao.click();
  return;
 }
 // Estes dois botões ficam no mesmo ponto. Confirmar vai só para a seleção de herói.
 const confirmouDificuldade=p.botao?.id==='mode-confirm'&&passo.botao?.id==='start-btn';
 if(trocou&&!confirmouDificuldade){engole();return}
 if(passo.botao||g.MXMiniMapa?.dentro(e))return;
 const cena=CENAS.find(c=>alvo.closest(c.em));
 if(cena){cena.faz();antes=null}
}
g.addEventListener('click',clique,true);
g.MXDuplo=Object.freeze({ESCOLHAS,CENAS});
})(window);
