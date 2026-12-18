// ═══════════════════════════════════════════════════════
// COIN — serves as both currency AND XP (replaces old orbs)
// ═══════════════════════════════════════════════════════
class Coin {
  constructor(x,y,xpVal){
    this.x=x; this.y=y; this.xpVal=xpVal||1; this.radius=7;
    this.dead=false; this.phase=Math.random()*Math.PI*2;
    this.vy=-2.2-Math.random()*2; this.vx=(Math.random()-0.5)*2.5;
    this.settled=false; this.settleY=y;
  }
  update(){
    if(!this.settled){
      this.vy+=0.2; this.x+=this.vx; this.y+=this.vy;
      if(this.y>=this.settleY){ this.y=this.settleY; this.settled=true; }
    }
  }
  draw(t){
    const bob=this.settled?Math.sin(t*0.005+this.phase)*2.5:0;
    const bx=this.x, by=this.y+bob;
    // Moeda giratória: a largura oscila (efeito de rotação no eixo Y)
    const spin=Math.sin(t*0.006+this.phase);
    const wR=Math.max(0.18,Math.abs(spin))*7;
    // Glow pulsante
    const g=ctx.createRadialGradient(bx,by,0,bx,by,13);
    g.addColorStop(0,'rgba(255,214,40,0.55)'); g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.fillRect(bx-13,by-13,26,26);
    // Borda escura + corpo em elipse
    ctx.fillStyle='#7a4e08';
    ctx.beginPath(); ctx.ellipse(bx,by,wR+1.4,8.2,0,0,Math.PI*2); ctx.fill();
    const face=ctx.createLinearGradient(bx,by-7,bx,by+7);
    face.addColorStop(0,'#ffe062'); face.addColorStop(0.5,'#f4c020'); face.addColorStop(1,'#c88a10');
    ctx.fillStyle=face;
    ctx.beginPath(); ctx.ellipse(bx,by,wR,7,0,0,Math.PI*2); ctx.fill();
    // Relevo interno + runa em pixel art (só de frente)
    if(Math.abs(spin)>0.45){
      ctx.strokeStyle='rgba(122,78,8,0.75)'; ctx.lineWidth=1.1;
      ctx.beginPath(); ctx.ellipse(bx,by,wR*0.68,4.8,0,0,Math.PI*2); ctx.stroke();
      const runeW=Math.max(1,Math.min(2,Math.floor(wR*0.32)));
      const runeArm=Math.max(2,Math.min(5,Math.floor(wR*0.72)));
      ctx.fillStyle='#8a5a08';
      ctx.fillRect(Math.round(bx-runeW/2),Math.round(by-4),runeW,8);
      ctx.fillRect(Math.round(bx-runeArm),Math.round(by-runeW/2),runeArm*2,runeW);
    } else {
      // canto de brilho quando de lado (metal refletindo)
      ctx.fillStyle='rgba(255,246,190,0.9)';
      ctx.fillRect(bx-1,by-6,2,4);
    }
    // Faísca ocasional
    if(((t+this.phase*1000)%1400)<180){
      ctx.fillStyle='#fffbe0';
      ctx.fillRect(bx+4,by-7,2,2); ctx.fillRect(bx+5,by-6,1,1);
    }
  }
  // Called when player touches it — gives XP + triggers fly anim for currency
  collect(pl){
    if(this.dead) return;
    this.dead=true;
    // In coop: give XP to ALL living players equally (shared progression)
    const activePlayers=[player,...(gameMode===2&&player2&&!player2.dead?[player2]:[])].filter(p=>!p.dead);
    for(const p of activePlayers){
      p.gainXP(this.xpVal);
    }
    // Fly animation to coin HUD
    const canvasEl=document.getElementById('canvas');
    const rect=canvasEl.getBoundingClientRect();
    const scaleX=rect.width/640;
    const scaleY=rect.height/480;
    const pt=MXCamera.screen(this);
    const screenX=rect.left+pt.x*scaleX,screenY=rect.top+pt.y*scaleY;
    spawnCoinFlyAnim(screenX, screenY);
    spawnParts(this.x,this.y,'#ffdd00',3,22);
  }
}

function spawnCoin(x,y,xpVal){
  // Boss Rush has no currency economy. Keep the XP from defeated enemies/bosses,
  // but do not create coin pickups or add money to the run.
  if(typeof bossRushMode!=='undefined'&&bossRushMode){
    const xp=Math.max(1,xpVal||1);
    const activePlayers=[player,...(gameMode===2&&player2&&!player2.dead?[player2]:[])].filter(p=>p&&!p.dead);
    for(const p of activePlayers) p.gainXP(xp);
    return;
  }
  // Apply gold multiplier and difficulty coinMult
  const activePl = player;
  const diffCfg=(typeof DIFF!=='undefined'&&typeof difficulty!=='undefined') ? (DIFF[difficulty]||DIFF.medium) : null;
  const diffMult=diffCfg?.coinMult||1;
  const mult = getCardGoldMult(activePl) * getCampaignShopGoldMult() * diffMult;
  // XP remains unchanged; currency uses its own, difficulty-aware economy curve.
  const coinFactor=diffCfg?.coinFactor||0.22;
  const coinVal=Math.max(1,Math.round((xpVal||1)*coinFactor*mult));
  const count = mult >= 2 ? 2 : 1;
  for(let i=0;i<count;i++){
    coins.push(new Coin(x+(Math.random()-0.5)*14, y, i===0?(xpVal||1):1));
  }
  totalCoins += coinVal;
  if(typeof RunStats!=='undefined')RunStats.recordCoins({playerIndex:0,amount:coinVal});
}
