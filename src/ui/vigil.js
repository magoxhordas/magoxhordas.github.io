/* Vigília · mede a arena e organiza a HUD em volta dela.
   - Publica o retângulo do canvas em variáveis CSS (--gl --gt --gw --gh --gr --gb)
     e a escala da HUD (--hk), usadas por vigil.css.
   - Escolhe o layout: "frame" (HUD nos cantos da arena: PC e tablet) ou "band"
     (celular deitado: HUD em duas colunas, nas laterais).
   - Mantém cada ícone em múltiplo inteiro da grade de 24 px.
   - Mostra o aviso de girar o celular em qualquer tela, não só na partida. */
(function(g){
'use strict';
const d=document,root=d.documentElement,$=s=>d.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const isTouch=()=>matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>0&&!matchMedia('(pointer:fine)').matches);

/* ── Ícones sempre inteiros ─────────────────────────────────────── */
const sizer=new ResizeObserver(list=>{for(const e of list)snap(e.target)});
// O tamanho pedido pelo CSS fica guardado; a escala de ancestrais (transform)
// entra na conta para que o resultado na tela, e não no CSS, seja inteiro.
function snap(svg){
 if(!svg.isConnected)return;
 const r=svg.getBoundingClientRect(),local=parseFloat(getComputedStyle(svg).width)||0;
 if(!r.width||!local)return;
 const dpr=g.devicePixelRatio||1,scale=r.width/local;
 const want=svg.dataset.vgWant?+svg.dataset.vgWant:local;
 svg.dataset.vgWant=want;
 const screen=want*scale*dpr;
 if(screen<20){svg.removeAttribute('shape-rendering');return}
 const target=+(Math.max(1,Math.round(screen/24))*24/dpr/scale).toFixed(3);
 if(Math.abs(target-local)>.05){
  svg.style.setProperty('width',target+'px','important');
  svg.style.setProperty('height',target+'px','important');
 }
 svg.setAttribute('shape-rendering','crispEdges');
}
function track(node){
 if(node.nodeType!==1)return;
 const list=node.matches?.('svg.vg-icon')?[node]:node.querySelectorAll?.('svg.vg-icon')||[];
 for(const svg of list)sizer.observe(svg);
}
// Ao mudar a janela as regras de CSS podem pedir outro tamanho: mede de novo.
function resnap(){
 for(const svg of d.querySelectorAll('svg.vg-icon')){
  delete svg.dataset.vgWant;svg.style.removeProperty('width');svg.style.removeProperty('height');
  snap(svg);
 }
}

/* ── Kit de molduras em pixel art ───────────────────────────────── */
// Cada moldura é uma grade 12×12 (4 px de borda: contorno, aro chanfrado,
// faixa e sombra interna; cantos recortados em degrau). Vira SVG e entra
// no CSS por border-image, sempre em múltiplos inteiros de --u.
const KIT={
 panel:{o:'#03060c',l:'#6f8fc0',k:'#1a2843',b:'#2b3e63',i:'#070c18',f:'#0b1426f0'},
 plate:{o:'#03060c',l:'#5a79a8',k:'#17233a',b:'#223351',i:'#060a14',f:'#0a1222ee'},
 slot:{o:'#03060c',l:'#0b1222',k:'#4a6894',b:'#16223a',i:'#04070e',f:'#08101ef2'},
 gold:{o:'#140c03',l:'#fbe7a6',k:'#664414',b:'#b88a33',i:'#1a1206',f:'#151006f2'},
 btn:{o:'#03060c',l:'#8fb0dc',k:'#1c2b47',b:'#34507e',i:'#0b1426',f:'#14213cf5'},
 hot:{o:'#03060c',l:'#d6f5ff',k:'#2c4a73',b:'#4f7fbf',i:'#10203c',f:'#1b3156f7'},
 red:{o:'#120308',l:'#ffa0b0',k:'#4c1123',b:'#8c2340',i:'#16050b',f:'#1a0810f2'},
 // papel de aviso e madeira com miolo vazado, para o quadro e a forja
 paper:{o:'#1a0f08',l:'#fff6d8',k:'#b08d57',b:'#ecd9a8',i:'#e6d19c',f:'#e6d19c'},
 wood:{o:'#100e21',l:'#ce8042',k:'#3b2532',b:'#693936',i:'#1a0f16',f:'#0000'}
};
function frameSvg(c){
 let r='';
 for(let y=0;y<12;y++)for(let x=0;x<12;x++){
  const cx=Math.min(x,11-x),cy=Math.min(y,11-y),dd=Math.min(cx,cy);
  let col;
  if(cx===0&&cy===0)continue;
  else if(dd===0||(cx===1&&cy===1))col=c.o;
  else if(dd===1)col=(y===1||x===1)?c.l:c.k;
  else if(dd===2)col=c.b;
  else if(dd===3)col=c.i;
  else col=c.f;
  r+='<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+col+'"/>';
 }
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12" shape-rendering="crispEdges">'+r+'</svg>';
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
}
function kit(){for(const [k,c] of Object.entries(KIT))root.style.setProperty('--vk-'+k,frameSvg(c))}
// Um pixel da arte em px de CSS, inteiro em pixels do aparelho.
function unit(base,lo,hi){const dpr=g.devicePixelRatio||1;return Math.max(1,Math.round(clamp(base,lo,hi)*dpr))/dpr}
function icUnit(u){const dpr=g.devicePixelRatio||1;return Math.max(1,Math.round(u*dpr*16/24-.2))*24/dpr}

/* ── Retângulo da arena e modo de layout ────────────────────────── */
let frame=0,escala='';
function layout(){
 frame=0;
 const W=innerWidth,H=innerHeight,st=root.style;
 // Os menus precisam caber nos dois sentidos: num tablet a altura sobra e é a largura que manda.
 st.setProperty('--um',(isTouch()&&W>H?unit(Math.min(H/250,Math.max(1.5,W/540)),1.25,3):unit(Math.min(H/480,W/470),1.5,4))+'px');
 const cv=$('#canvas');if(!cv)return;
 const r=cv.getBoundingClientRect();
 if(r.width<10)return;
 st.setProperty('--gl',r.left+'px');st.setProperty('--gt',r.top+'px');
 st.setProperty('--gw',r.width+'px');st.setProperty('--gh',r.height+'px');
 st.setProperty('--gr',Math.max(0,W-r.right)+'px');st.setProperty('--gb',Math.max(0,H-r.bottom)+'px');
 const band=isTouch()&&W>H&&H<=600;
 d.body.classList.toggle('vg-band',band);
 d.body.classList.toggle('vg-frame',!band);
 const u=band?unit(H/250,1,3):unit(r.height/400,1.5,4);
 st.setProperty('--u',u+'px');st.setProperty('--ic',icUnit(u)+'px');
 // HUD desenhada no canvas (chefe, mapa, combo): no celular o pixel lógico vale ~0,75 px de
 // CSS e o texto ficava com 6 px. k leva cada pixel dela ao tamanho de --u, sempre inteiro.
 if(g.VigilCanvas)g.VigilCanvas.k=band?Math.max(1,Math.round(u/(r.height/(g.MXView?.h||480)))):1;
 const hk=clamp(r.height/780,.6,1.2);
 st.setProperty('--hk',hk.toFixed(3));
 st.setProperty('--hk-top',Math.min(hk,(r.width-20)/650).toFixed(3));
 st.setProperty('--hk-party',(hk*.86).toFixed(3));
 // A escala só muda depois que o canvas se ajusta à janela: os ícones são medidos de novo aqui.
 const nova=u+'|'+innerWidth+'|'+innerHeight;
 if(escala!==nova){escala=nova;resnap()}
}
function schedule(){if(!frame)frame=requestAnimationFrame(layout)}

/* ── Aviso de girar ─────────────────────────────────────────────── */
function rotateNotice(){
 const el=d.createElement('div');
 el.id='vg-rotate';el.setAttribute('role','alert');
 const icon=g.VigilIcons?g.VigilIcons.svg('phone',72)||g.VigilIcons.svg('arrow',48):'';
 el.innerHTML='<div class="vg-rotate-card"><span class="vg-rotate-phone">'+icon+'</span>'+
  '<b>Gire o celular</b><small>Mago X Hordas é jogado com a tela deitada.</small></div>';
 d.body.append(el);
}

// Girou para em pé no meio da luta: pausa, para a horda não bater em ninguém.
const portrait=matchMedia('(orientation:portrait) and (pointer:coarse) and (max-width:900px)');
function holdOnPortrait(){
 if(!portrait.matches)return;
 try{g.InputManager?.resetAnalog?.();g.MobileTouchSensor?.release?.()}catch(_){}
 // state e DNG são let/const de outros scripts clássicos: ficam no escopo global léxico, não em window.
 if(typeof state!=='undefined'&&state==='playing'&&typeof pauseGame==='function')pauseGame();
 else if(typeof DNG!=='undefined'&&DNG.running&&!DNG.paused&&typeof DNG._togglePause==='function')DNG._togglePause();
}
function start(){
 kit();
 rotateNotice();
 portrait.addEventListener?.('change',holdOnPortrait);
 track(d.body);
 new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes)track(n)})
  .observe(d.body,{childList:true,subtree:true});
 const cv=$('#canvas');
 if(cv)new ResizeObserver(schedule).observe(cv);
 const party=$('#rv-party');
 if(party)new ResizeObserver(()=>root.style.setProperty('--vg-ph',party.getBoundingClientRect().height+'px')).observe(party);
 new MutationObserver(schedule).observe(d.body,{attributes:true,attributeFilter:['class']});
 addEventListener('resize',schedule,{passive:true});
 addEventListener('orientationchange',schedule,{passive:true});
 for(const q of ['(pointer:coarse)','(pointer:fine)'])matchMedia(q).addEventListener?.('change',schedule);  // tablet que vira notebook
 // Painéis presos à arena só aparecem com a luta rolando (não na loja, pausa ou fim de partida).
 // "Ao vivo" = jogando e sem nenhuma tela por cima (configurações podem abrir durante a partida).
 const over=()=>['settings-screen','collection-screen','pause-menu'].some(id=>{const e=d.getElementById(id);if(!e)return false;const cs=getComputedStyle(e);return cs.display!=='none'&&cs.visibility!=='hidden'&&e.getClientRects().length>0});
 setInterval(()=>d.body.classList.toggle('vg-live',typeof state!=='undefined'&&state==='playing'&&!over()),200);
 layout();
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
g.VigilLayout={layout,resnap,activityBlocked:()=>portrait.matches||d.hidden};
})(globalThis);
