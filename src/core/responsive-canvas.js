// ══════════════════════════════════════════════════════════════════
// TELA ADAPTÁVEL + QUALIDADE GRÁFICA (supersampling 2×)
// ────────────────────────────────────────────────────────────────
// • No modo automático o canvas ocupa o navegador inteiro. A janela lógica (W×H e MXView)
//   cresce junto: tela larga mostra mais cenário, em vez de esticar ou deixar faixas.
// • Nas janelas fixas (Configurações) a arena continua 640×480, em 4:3.
// • O buffer tem 1, 2 ou 3 pixels por pixel da arte, com um transform base no ctx:
//   gradientes, partículas, brilhos e textos saem nítidos.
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

// As partículas de ambiente nascem espalhadas pela tela: ao mudar de tamanho, espalha de novo.
function espalharAmbiente(fx,fy){
  for(const grupo of [desertSandParticles,emberParticles,leafParticles,snowParticles])
    for(const p of grupo){p.x*=fx;p.y*=fy;}
}

function applyHordeSupersample(medida){
  const cv=document.getElementById('canvas');
  if(!cv||typeof ctx==='undefined') return;
  const nova=medida||{w:640,h:480};
  if(!medida){
    const disp=cv.clientWidth||parseInt(cv.style.width)||960;
    nova.s=typeof GameSettings!=='undefined'
      ? GameSettings.getRenderScale(disp)
      : Math.max(1,Math.min(2,Math.max(Math.ceil(window.devicePixelRatio||1),Math.round(disp/640))));
  }
  // Mudar o tamanho apaga o canvas. Com o jogo pausado ninguém redesenha: guarda a última imagem.
  const s=nova.s;
  const muda=cv.width!==Math.round(nova.w*s)||cv.height!==Math.round(nova.h*s);
  let foto=null;
  if(muda&&state==='paused'){
    foto=document.createElement('canvas');foto.width=cv.width;foto.height=cv.height;
    foto.getContext('2d').drawImage(cv,0,0);
  }
  if(W!==nova.w||H!==nova.h)espalharAmbiente(nova.w/W,nova.h/H);
  const trocou=W!==nova.w||H!==nova.h;
  W=MXView.w=nova.w;H=MXView.h=nova.h;
  GFX_SCALE=MXView.s=CanvasManager.configure('game',cv,ctx,W,H,{scale:s,exata:true});
  if(trocou)MXCamera.snap=true;
  if(foto){
    const k=Math.max(W/foto.width,H/foto.height);
    ctx.drawImage(foto,(W-foto.width*k)/2,(H-foto.height*k)/2,foto.width*k,foto.height*k);
  }
}

// Ocupa o navegador todo? Só no modo automático; celular em pé continua com o aviso de girar.
function telaCheia(vp){
  const emPe=vp.coarse&&vp.width<=1024&&vp.portrait;
  return !emPe&&(typeof GameSettings==='undefined'||GameSettings.ocupaTudo());
}

function sizeHordeCanvas(){
  const cv=document.getElementById('canvas');
  if(!cv) return;
  const ds=document.getElementById('dungeon-screen');
  const naMasmorra=ds && getComputedStyle(ds).display!=='none';
  const vp=getResponsiveViewport(),cheia=!naMasmorra&&telaCheia(vp);
  document.body.classList.toggle('mx-tela-cheia',cheia);
  if(naMasmorra) return; // masmorra controla o tamanho CSS
  if(cheia){
    const dpr=Math.max(.5,window.devicePixelRatio||1);
    const m=MXView.medir(vp.width,vp.height,dpr,vp.coarse?{maxS:2,alto:500}:undefined);
    const meio=sobra=>Math.max(0,Math.floor(sobra*dpr/2)/dpr)+'px';
    cv.style.width=m.cssW+'px'; cv.style.height=m.cssH+'px';
    cv.style.left=meio(vp.width-m.cssW); cv.style.top=meio(vp.height-m.cssH);
    ajustarBarras(vp.width,vp);
    applyHordeSupersample(m);
    return;
  }
  cv.style.left=cv.style.top='';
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
  ajustarBarras(w,vp);
  applyHordeSupersample();
}

function ajustarBarras(w,vp){
  for(const id of ['xp-bar-wrap','xp2-bar-wrap','pet-enc-hpbar-wrap','dash-bar-wrap']){
    const el=document.getElementById(id); if(el) el.style.width=Math.min(w,vp.width-12)+'px';
  }
  const hub=document.getElementById('hub-canvas');
  if(hub){
    const hubW=Math.min(640,vp.width-16);
    hub.style.width=hubW+'px';
    hub.style.height=Math.round(hubW*hub.height/hub.width)+'px';
  }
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
