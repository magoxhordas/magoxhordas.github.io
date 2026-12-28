// ── ESC key and init ──
function campaignKeyDown(e){
  // FIX: com Shift (dash) segurado, keyup chega como 'D' e 'd' ficava presa —
  // o personagem andava sozinho. Normaliza ambos os casos.
  // Never intercept keys when dungeon mode is active
  if(typeof DNG !== 'undefined' && (DNG.running || DNG.paused || DNG.invOpen)) return;
  const dngScreenVisible = document.getElementById('dungeon-screen')?.style.display === 'flex';
  if(dngScreenVisible) return;
  // Prevent page scroll on game keys
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','w','W','s','S','a','A','d','D'].includes(e.key)){
    if(state==='playing') e.preventDefault();
  }
  const actionPressed=(action,fallback)=>typeof GameSettings!=='undefined'?GameSettings.matchesAction(action,e):fallback;
  const campaignInteract=e.key==='e'||e.key==='E'||e.key==='Enter';
  if(state==='playing'&&campaignInteract&&!e.repeat&&typeof campaignHandleActionDown==='function'){
    const playerIndex=e.key==='Enter'&&gameMode===2?1:0;
    if(campaignHandleActionDown(playerIndex))e.preventDefault();
  }
  if(actionPressed('pause',e.key==='Escape')){
    e.preventDefault();
    if(state==='playing'){ pauseGame(); }
    else if(state==='paused'&&!globalThis.VigilHUD?.estatisticas?.(false)){ resumeGame(); }
  }
  if(state==='playing'&&!e.repeat&&actionPressed('inventory',e.key==='i'||e.key==='I')) toggleInventory();
  // Ult — R no Jogador 1, Shift da direita no Jogador 2. De novo durante a cena, pula.
  if(state==='playing'&&!e.repeat){
    if(actionPressed('ult',e.key==='r'||e.key==='R')){e.preventDefault();globalThis.MXUlt?.aperta(player);}
    else if(gameMode===2&&player2&&actionPressed('ult2',e.code==='ShiftRight')){e.preventDefault();globalThis.MXUlt?.aperta(player2);}
  }
  // Dash — Shift
  if(actionPressed('dash',e.key==='Shift')&&state==='playing'){
    e.preventDefault();
    if(player&&!player.dead) triggerDash(player);
    // P2 dash: não tem Shift separado — usa duplo-tap ou CapsLock? Por ora só P1
  }
}
function campaignKeyUp(e){
  // Prevent lingering scroll on Arrow keys — só na luta, como no keydown. Fora dela o
  // preventDefault no keyup do Espaço cancelava o clique: nenhum botão de menu respondia ao Espaço.
  if(state==='playing'&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
  if((e.key==='e'||e.key==='E'||e.key==='Enter')&&typeof campaignHandleActionUp==='function'){
    campaignHandleActionUp(e.key==='Enter'&&gameMode===2?1:0);
  }
}
InputManager.registerScope('campaign',{
  state:keys,
  priority:10,
  isActive:()=>{
    const dungeon=document.getElementById('dungeon-screen');
    return !dungeon||getComputedStyle(dungeon).display==='none';
  },
  onKeyDown:campaignKeyDown,
  onKeyUp:campaignKeyUp
});
