// ── Controles por toque ────────────────────────────────────────────────────
(function setupMobileControls(){
  const controls=document.getElementById('mobile-controls');
  if(!controls) return;
  const held=new Set();
  const fakeKeyEvent=key=>({key,preventDefault(){},stopPropagation(){}});
  const dungeonActive=()=>typeof DNG!=='undefined'&&
    (DNG.running||DNG.paused||DNG.menuOpen||DNG.mapOpen);

  function setMove(key,on,button){
    const normalized=String(key).toLowerCase();
    const source='mobile:'+normalized;
    if(on) InputManager.pressVirtual(source,normalized);
    else InputManager.releaseVirtual(source,normalized);
    if(on){ held.add(normalized); button?.classList.add('pressed'); }
    else { held.delete(normalized); button?.classList.remove('pressed'); }
  }
  function releaseAll(){
    // Libera somente direções realmente pressionadas pelo controle de toque.
    // Antes, cada mutação da interface também zerava WASD do teclado físico,
    // fazendo o herói parar até o próximo keydown repetido pelo navegador.
    controls.querySelectorAll('[data-mobile-key]').forEach(btn=>{
      const normalized=String(btn.dataset.mobileKey).toLowerCase();
      if(held.has(normalized)) setMove(normalized,false,btn);
      else btn.classList.remove('pressed');
    });
    if(typeof DNG!=='undefined'&&held.has(' ')) DNG._offKey(fakeKeyEvent(' '));
    held.delete(' ');
    controls.querySelectorAll('.pressed').forEach(btn=>btn.classList.remove('pressed'));
  }
  function pressContext(button){
    button.classList.add('pressed');
    if(dungeonActive()&&typeof DNG._onKey==='function'){
      held.add(' ');
      DNG._onKey(fakeKeyEvent(' '));
    } else if(typeof state!=='undefined'&&state==='playing'&&typeof toggleCrafting==='function'){
      toggleCrafting();
      setTimeout(updateMobileControls,0);
    }
  }
  function releaseContext(button){
    button.classList.remove('pressed');
    if(held.has(' ')&&typeof DNG!=='undefined'&&typeof DNG._offKey==='function'){
      DNG._offKey(fakeKeyEvent(' '));
    }
    held.delete(' ');
  }

  controls.querySelectorAll('[data-mobile-key]').forEach(button=>{
    const down=e=>{
      e.preventDefault();
      button.setPointerCapture?.(e.pointerId);
      setMove(button.dataset.mobileKey,true,button);
    };
    const up=e=>{
      e.preventDefault();
      setMove(button.dataset.mobileKey,false,button);
    };
    button.addEventListener('pointerdown',down);
    button.addEventListener('pointerup',up);
    button.addEventListener('pointercancel',up);
    button.addEventListener('lostpointercapture',up);
    button.addEventListener('contextmenu',e=>e.preventDefault());
  });

  controls.querySelectorAll('[data-mobile-action]').forEach(button=>{
    const action=button.dataset.mobileAction;
    button.addEventListener('pointerdown',e=>{
      e.preventDefault();
      /* setPointerCapture LANCA quando o ponteiro ja' saiu (toque rapidissimo,
         ponteiro cancelado pelo sistema). O `?.` so' protege do metodo ausente,
         nao da excecao — e a excecao aqui matava o Dash em silencio, porque o
         resto do handler nunca rodava. */
      try{ button.setPointerCapture?.(e.pointerId); }catch(_){}
      if(action==='context'){ pressContext(button); return; }
      button.classList.add('pressed');
      if(action==='dash'){
        /* Toque MUITO curto, so' no dash. Nao vibra em ataque nem a cada
           passo; a ausencia da API nao pode virar erro. */
        if(window.MobileTouchSensor?.vibrarLigado!==false) try{ navigator.vibrate?.(12); }catch(_){}
        if(dungeonActive()&&typeof _dngTriggerDash==='function') _dngTriggerDash();
        else if(typeof state!=='undefined'&&state==='playing'&&typeof triggerDash==='function'&&player) triggerDash(player);
      } else if(action==='ult'){
        const foi=typeof state!=='undefined'&&state==='playing'&&player&&globalThis.MXUlt?.aperta(player);
        if(foi&&window.MobileTouchSensor?.vibrarLigado!==false) try{ navigator.vibrate?.([18,30,40]); }catch(_){}
      } else if(action==='menu'){
        if(dungeonActive()&&typeof DNG._toggleMenu==='function') DNG._toggleMenu(null);
        else if(typeof toggleInventory==='function') toggleInventory();
        setTimeout(updateMobileControls,0);
      } else if(action==='pause'){
        // Pausar solta o joystick: sem isso o heroi voltava andando sozinho.
        try{ InputManager.resetAnalog?.(); MobileTouchSensor?.release?.(); }catch(_){}
        if(dungeonActive()&&typeof DNG._togglePause==='function') DNG._togglePause();
        else if(typeof state!=='undefined'&&state==='playing'){
          pauseGame();
        } else if(typeof state!=='undefined'&&state==='paused'&&typeof resumeGame==='function'){
          resumeGame();
        }
        setTimeout(updateMobileControls,0);
      }
    });
    const release=e=>{
      e.preventDefault();
      if(action==='context') releaseContext(button);
      else button.classList.remove('pressed');
    };
    button.addEventListener('pointerup',release);
    button.addEventListener('pointercancel',release);
    button.addEventListener('lostpointercapture',release);
    button.addEventListener('contextmenu',e=>e.preventDefault());
  });

  GameEvents.on('input:released',releaseAll);
  new MutationObserver(()=>updateMobileControls()).observe(document.body,{childList:true});
  window.releaseMobileControls=releaseAll;
})();

function updateMobileControls(){
  const controls=document.getElementById('mobile-controls');
  if(!controls) return;
  const vp=getResponsiveViewport();
  const dng=typeof DNG!=='undefined'&&DNG.running&&!DNG.paused&&!DNG.menuOpen&&!DNG.mapOpen;
  const campaign=typeof state!=='undefined'&&state==='playing';
  const modalOpen=!!document.querySelector(
    '#inventory-panel.open,#crafting-panel.open,#shd-upg-overlay.open,'+
    '#dng-pause-overlay,#dng-inv-overlay,#dng-shop-overlay,#dng-swap-overlay,#dng-gameover-overlay'
  );
  const active=vp.coarse&&vp.width<=1024&&(dng||campaign)&&!modalOpen;
  controls.classList.toggle('active',active);
  controls.setAttribute('aria-hidden',active?'false':'true');
  document.body.classList.toggle('mobile-gameplay-active',active);
  const context=controls.querySelector('[data-mobile-action="context"]');
  if(context){
    context.disabled=false;
    context.style.opacity='1';
    const label=context.querySelector('span');
    if(label) label.textContent=dng?'Ação':'Criar';
  }
  if(!active&&typeof releaseMobileControls==='function') releaseMobileControls();
}
window.updateMobileControls=updateMobileControls;

/* ══ O ESTADO DA PARTIDA E' OBSERVADO, NAO AVISADO ══
   updateMobileControls tinha uma LISTA de gatilhos: trocar de tela, girar o
   aparelho, abrir a mochila, redimensionar. A lista estava incompleta e do
   pior jeito possivel: a abertura do capitulo termina DENTRO do laco do
   jogo — 'chapter' vira 'playing' sem passar por showScreen e sem mexer nos
   filhos de <body>, que e' o que o MutationObserver enxerga.

   Resultado no celular: a partida comecava com os botoes escondidos e o
   joystick desligado (ele exige a classe mobile-gameplay-active). Um arrasto
   inteiro na tela dava vetor zero — o heroi simplesmente nao andava, ate' que
   algo sem relacao (a barra de endereco recolhendo, uma rotacao, abrir a
   mochila) disparasse um dos gatilhos por acaso.

   Acrescentar mais um gatilho so' adiaria o proximo furo. Aqui o estado e'
   VIGIADO: uma comparacao de texto por quadro, e o DOM so' e' tocado quando
   ele realmente muda. Vale para todas as transicoes — capitulo, pausa,
   subida de nivel, fim de jogo — inclusive as que ainda nao existem. */
(function vigiarEstadoDoJogo(){
  if(!getResponsiveViewport().coarse) return;   // no desktop nao ha o que ligar
  let anterior=null;
  (function tique(){
    requestAnimationFrame(tique);
    const dng=typeof DNG!=='undefined'&&DNG.running
      ? (DNG.paused?'p':DNG.menuOpen?'m':DNG.mapOpen?'a':'r') : '-';
    const atual=(typeof state!=='undefined'?state:'?')+'|'+dng;
    if(atual===anterior) return;
    anterior=atual;
    updateMobileControls();
  })();
})();

const mobileShowScreen=window.showScreen;
window.showScreen=function(){
  /* Trocar de tela solta o joystick. Sem isto, abrir a loja ou o Codex com
     o polegar apoiado deixava o vetor congelado e o heroi voltava andando
     sozinho ao fechar o painel. */
  try{
    window.MobileTouchSensor?.release?.();
    window.MobileTouchSensor?.limparContexto?.();   // o botao de interagir nao sobrevive a troca de tela
    window.MobileTouchSensor?.conferirOrientacao?.();
    window.InputManager?.resetAnalog?.();
  }catch(_){}
  const result=mobileShowScreen.apply(this,arguments);
  setTimeout(updateMobileControls,0);
  return result;
};
['toggleInventory','closeCraftingPanel','toggleCrafting','resumeGame','startDungeonMode'].forEach(fn=>{
  if(typeof window[fn]==='function'){
    const original=window[fn];
    window[fn]=function(){
      const result=original.apply(this,arguments);
      setTimeout(scheduleResponsiveLayout,0);
      return result;
    };
  }
});

scheduleResponsiveLayout();
