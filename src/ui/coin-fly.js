// COIN FLY ANIMATION — single coin flies to player HUD
// ═══════════════════════════════════════════════════════
function spawnCoinFlyAnim(fromX, fromY){
  const coinEl=document.getElementById('coin-display');
  const rect=coinEl.getBoundingClientRect();
  const tx=rect.left+rect.width/2;
  const ty=rect.top+rect.height/2;

  // Currency is already granted by spawnCoin; this function is visual/HUD only.
  document.getElementById('coin-display').textContent='🪙 '+totalCoins;
  if(state==='shop'||state==='endwave'){
    document.getElementById('shop-coins-val').textContent=totalCoins;
  }

  // Limit simultaneous fly elements to avoid DOM overload — skip visual when too many
  const existing=document.querySelectorAll('.coin-fly').length;
  if(existing>18) return;

  const fly=document.createElement('div');
  fly.className='coin-fly';
  fly.textContent='🪙';
  fly.style.left=fromX+'px';
  fly.style.top=fromY+'px';
  const dx=tx-fromX, dy=ty-fromY;
  fly.style.setProperty('--tx',(dx*0.4)+'px');
  fly.style.setProperty('--ty',(dy*0.4)+'px');
  fly.style.setProperty('--tx2',dx+'px');
  fly.style.setProperty('--ty2',dy+'px');
  document.body.appendChild(fly);
  setTimeout(()=>fly.remove(), 550);
}
