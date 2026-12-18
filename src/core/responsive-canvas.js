// ══════════════════════════════════════════════════════════════════
// TELA ADAPTÁVEL + QUALIDADE GRÁFICA (supersampling 2×)
// ────────────────────────────────────────────────────────────────
// • O canvas preenche a janela mantendo 4:3 (HUD é sobreposto via CSS fixed).
// • A resolução interna é dobrada (1280×960) com um transform base 2× no ctx:
//   todo o código continua desenhando em coordenadas 640×480, mas gradientes,
//   partículas, brilhos e textos renderizam com o dobro de nitidez.
//   imageSmoothingEnabled=false mantém os sprites pixel-art fiéis (nearest).
// • A masmorra compartilha o mesmo canvas/ctx e herda o ganho automaticamente.
// ══════════════════════════════════════════════════════════════════
let GFX_SCALE = 2;

function getResponsiveViewport(){
  const vv=window.visualViewport;
  const width=Math.max(1,Math.round(vv?.width||window.innerWidth||document.documentElement.clientWidth||640));
  const height=Math.max(1,Math.round(vv?.height||window.innerHeight||document.documentElement.clientHeight||480));
  const coarse=window.matchMedia?.('(pointer:coarse)').matches===true;
  return{width,height,coarse,portrait:height>=width};
}
window.getResponsiveViewport=getResponsiveViewport;

function applyHordeSupersample(){
  const cv=document.getElementById('canvas');
  if(!cv||typeof ctx==='undefined') return;
  // Escala o buffer, sem alterar as coordenadas lógicas 640×480.
  const disp=cv.clientWidth||parseInt(cv.style.width)||960;
  GFX_SCALE=typeof GameSettings!=='undefined'
    ? GameSettings.getRenderScale(disp)
    : Math.max(1,Math.min(2,Math.max(Math.ceil(window.devicePixelRatio||1),Math.round(disp/640))));
  GFX_SCALE=CanvasManager.configure('game',cv,ctx,640,480,{scale:GFX_SCALE});
}

function sizeHordeCanvas(){
  const cv=document.getElementById('canvas');
  if(!cv) return;
  const ds=document.getElementById('dungeon-screen');
  if(ds && getComputedStyle(ds).display!=='none') return; // masmorra controla o tamanho CSS
  const vp=getResponsiveViewport();
  const touchGameplay=vp.coarse&&vp.width<=1024;
  const controls=document.getElementById('mobile-controls');
  const controlsH=touchGameplay&&vp.portrait
    ? Math.max(132,Math.ceil(controls?.getBoundingClientRect().height||0))
    : 0;
  // Deitado, a HUD do celular fica nas faixas laterais: a arena usa a altura toda.
  const topReserve=touchGameplay?(vp.portrait?58:6):8;
  const bottomReserve=touchGameplay&&vp.portrait?controlsH+12:8;
  const availH=Math.max(120,vp.height-topReserve-bottomReserve);
  const availW=Math.max(160,vp.width-(touchGameplay?12:16));
  const displaySize=typeof GameSettings!=='undefined'&&typeof GameSettings.getDisplaySize==='function'
    ? GameSettings.getDisplaySize(availW,availH)
    : {width:Math.min(availW,availH*4/3),height:Math.min(availH,availW*0.75)};
  const w=Math.max(1,Math.round(displaySize.width));
  const h=Math.max(1,Math.round(displaySize.height));
  cv.style.width=w+'px'; cv.style.height=h+'px';
  for(const id of ['xp-bar-wrap','xp2-bar-wrap','pet-enc-hpbar-wrap','dash-bar-wrap']){
    const el=document.getElementById(id); if(el) el.style.width=Math.min(w,vp.width-12)+'px';
  }
  const hub=document.getElementById('hub-canvas');
  if(hub){
    const hubW=Math.min(640,vp.width-16);
    hub.style.width=hubW+'px';
    hub.style.height=Math.round(hubW*hub.height/hub.width)+'px';
  }
  applyHordeSupersample();
}

let responsiveResizeFrame=0;
function scheduleResponsiveLayout(){
  if(responsiveResizeFrame) cancelAnimationFrame(responsiveResizeFrame);
  responsiveResizeFrame=requestAnimationFrame(()=>{
    responsiveResizeFrame=0;
    sizeHordeCanvas();
    if(typeof DNG!=='undefined'&&(DNG.running||DNG.paused||DNG.menuOpen||DNG.mapOpen)){
      DNG._resize();
    }
    updateMobileControls();
  });
}
window.addEventListener('resize',scheduleResponsiveLayout,{passive:true});
document.addEventListener('fullscreenchange',scheduleResponsiveLayout);
window.addEventListener('pageshow',scheduleResponsiveLayout,{passive:true});
window.addEventListener('orientationchange',()=>{
  setTimeout(scheduleResponsiveLayout,60);
  setTimeout(scheduleResponsiveLayout,300);
},{passive:true});
window.visualViewport?.addEventListener('resize',scheduleResponsiveLayout,{passive:true});

// Reaplica ao voltar de telas que possam ter mexido no canvas.
['beginGame','goToHub','endGame','startNewRun'].forEach(fn=>{
  if(typeof window[fn]==='function'){
    const orig=window[fn];
    window[fn]=function(){ const r=orig.apply(this,arguments); scheduleResponsiveLayout(); return r; };
  }
});
