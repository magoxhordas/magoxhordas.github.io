// ═══════════════════════════════════════════════════════
// SISTEMA DE DASH — Shift para esquivar
// ═══════════════════════════════════════════════════════
function normalizeCampaignMovementVector(dx,dy){
  const length=Math.hypot(dx,dy);
  if(length>1){dx/=length;dy/=length;}
  return {dx,dy};
}
/* O dash e' diferente do movimento: aqui a magnitude precisa ser SEMPRE 1.
   O movimento so' limita o teto (meio curso do analogico = meia velocidade),
   mas um dash com meio curso sairia curto e imprevisivel. */
function normalizeDashDirection(dx,dy){
  const length=Math.hypot(dx,dy);
  if(length<=1e-6) return {dx:0,dy:0};
  return {dx:dx/length,dy:dy/length};
}
function triggerDash(pl){
  if(!pl||pl.dead||pl._dashActive||pl._dashCd>0) return;
  // Direção do dash = direção atual de movimento, ou última dir do sprite
  let dx=0,dy=0;
  const isP1=pl.idx===0;
  if(isP1){
    if(typeof GameSettings!=='undefined'){
      if(GameSettings.isActionDown('moveLeft',keys)) dx=-1;
      if(GameSettings.isActionDown('moveRight',keys)) dx+=1;
      if(GameSettings.isActionDown('moveUp',keys)) dy-=1;
      if(GameSettings.isActionDown('moveDown',keys)) dy+=1;
    }else{
      if(keys['a']||keys['A']) dx=-1;
      if(keys['d']||keys['D']) dx+=1;
      if(keys['w']||keys['W']) dy-=1;
      if(keys['s']||keys['S']) dy+=1;
    }
    if(gameMode===1){
      if(keys['ArrowLeft'])  dx-=1;
      if(keys['ArrowRight']) dx+=1;
      if(keys['ArrowUp'])    dy-=1;
      if(keys['ArrowDown'])  dy+=1;
    }
  } else {
    if(keys['ArrowLeft'])  dx=-1;
    if(keys['ArrowRight']) dx+=1;
    if(keys['ArrowUp'])    dy-=1;
    if(keys['ArrowDown'])  dy+=1;
  }
  /* Toque: o dash segue a direcao do analogico. Com o polegar quase no
     centro (magnitude baixa demais para valer como direcao) usa a ULTIMA
     direcao valida — assim o dash nunca sai para um lado aleatorio.
     A direcao vale mesmo com o dedo parado no joystick, que e' o caso de
     apertar Dash com o outro polegar sem soltar o movimento. */
  if(isP1&&typeof InputManager!=='undefined'&&InputManager.getMovementVector){
    const v=InputManager.getMovementVector();
    if(v.magnitude>0.25){ dx+=v.x; dy+=v.y; }
    /* hasAnalogMovement responde "ha' vetor de movimento", nao "ha' dedo no
       joystick": dentro da zona morta a fonte e' REMOVIDA, entao com o polegar
       parado no centro ele ja' devolve false — justamente o caso que este ramo
       existe para atender. Quem sabe do dedo e' o sensor. */
    else if(dx===0&&dy===0&&(InputManager.hasAnalogMovement?.()||window.MobileTouchSensor?.isMoving?.())){
      const u=InputManager.getLastMovementDirection();
      dx+=u.x; dy+=u.y;
    }
  }
  // Sem input de movimento: dash para o lado que o sprite está virado
  if(Math.abs(dx)<1e-4&&Math.abs(dy)<1e-4){
    if(pl.dir==='left')  dx=-1;
    else if(pl.dir==='right') dx=1;
    else if(pl.dir==='up')    dy=-1;
    else dy=1;
  }
  ({dx,dy}=normalizeDashDirection(dx,dy));
  const DASH_SPD=14; const DASH_DUR=140;
  pl._dashActive=true; pl._dashTimer=DASH_DUR; pl._rvDash=(pl._rvDash||0)+1;
  pl._dashVx=dx*DASH_SPD*(1000/16.67); pl._dashVy=dy*DASH_SPD*(1000/16.67);
  pl._dashCd=pl._dashMaxCd; pl._dashAfterImages=[];
  if(typeof RunStats!=='undefined')RunStats.recordDash({playerIndex:pl.idx||0});
  if(typeof notifyBlessingDash==='function') notifyBlessingDash(pl);
  if(typeof CombatJuiceSystem!=='undefined')CombatJuiceSystem.dash({x:pl.x,y:pl.y,classe:pl.classId});
  else{
    spawnParts(pl.x,pl.y,'#4466ff',10,55);
    triggerScreenShake(3,120);
  }
}

function _updateDashBar(pl){
  if(!pl||pl.idx!==0) return;
  const wrap=document.getElementById('dash-bar-wrap');
  const fill=document.getElementById('dash-bar-fill');
  const lbl=document.getElementById('dash-bar-label');
  if(!wrap||!fill) return;
  wrap.classList.add('visible');
  const pct=pl._dashCd<=0?1:Math.max(0,1-pl._dashCd/pl._dashMaxCd);
  const largura=(Math.round(pct*1000)/10)+'%';
  if(fill.style.width!==largura) fill.style.width=largura;
  if(pct>=1){
    fill.classList.add('ready');
    txtSeMudou(lbl,'PRONTO');
  } else {
    fill.classList.remove('ready');
    txtSeMudou(lbl,(pl._dashCd/1000).toFixed(1)+'s');
  }
}

function drawDashCooldownBar(x,y,pct,w=44){
  const safePct=Math.max(0,Math.min(1,pct));
  ctx.fillStyle='rgba(2,7,16,.95)';
  ctx.fillRect(x-w/2-1,y-1,w+2,5);
  ctx.fillStyle='#101c38';
  ctx.fillRect(x-w/2,y,w,3);
  ctx.fillStyle=safePct>=1?'#dffaff':'#4b8dff';
  ctx.fillRect(x-w/2,y,Math.floor(w*safePct),3);
  ctx.fillStyle='rgba(255,255,255,.42)';
  ctx.fillRect(x-w/2,y,Math.floor(w*safePct),1);
}
