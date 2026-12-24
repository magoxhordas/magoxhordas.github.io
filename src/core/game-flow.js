// Fluxo entre telas: voltar ao menu, sair, pausar e retomar a partida.
function goMainMenu(){
  if(globalThis.MXTreino?.sair(true))return; // do treino a volta é para a Casa de Treino
  if(typeof RunStats!=='undefined'&&RunStats.active&&typeof PostRunScreen!=='undefined'){
    PostRunScreen.finishAndOpen('abandoned',{wave:typeof wave==='number'?wave:1,level:typeof player!=='undefined'&&player?player.level:1});
    return;
  }
  if(raf){cancelAnimationFrame(raf);raf=null;}
  if(typeof cleanupCampaignRuntime==='function')cleanupCampaignRuntime('main-menu');
  closeCampaignChapterOverlay();
  if(typeof BossModifierSystem!=='undefined')BossModifierSystem.limpar('main-menu');
  resetBossRushState(false);
  document.body.classList.remove('campaign-hud-active','campaign-coop-active');
  state='menu';
  showScreen('main-menu');
}
function closeGame(){ window.close(); window.location.href='about:blank'; }
function setCampaignOverlaySuspended(suspended){
  if(suspended)document.getElementById('meet-aside').hidden=true;
  window.campaignObjectiveUI?.setSuspended?.(!!suspended);
}
function pauseGame(){
  if(state!=='playing')return false;
  state='paused';
  setCampaignOverlaySuspended(true);
  showScreen('pause-menu');
  globalThis.VigilHUD?.pausa?.();
  return true;
}
function resumeGame(){ state='playing';setCampaignOverlaySuspended(false);hideAllScreens();lastTs=null;if(!raf)raf=requestAnimationFrame(loop); }

// ── Rarity system (defined below) ──

// ═══════════════════════════════════════════════════════
