// Bottom HUD: shows active class ability status
function drawAbilityHUD(t){
  if(!player||player.dead) return;
  const cid=player.classId;
  if(!cid) return;
  const def=CLASS_DEFS[cid];
  const color=def.color||'#f0d080';
  const x=188, y=H-54;
  ctx.font='bold 9px Courier New'; ctx.textAlign='left';
  // class badge
  ctx.fillStyle=color; ctx.globalAlpha=0.8;
  ctx.fillText(`[${def.name.toUpperCase()}] ${def.ability}`, x, y);
  // berserk timer (viking)
  if(cid==='viking'&&player.berserkActive){
    const pct=player.berserkTimer/player.berserkDur;
    ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.fillRect(x,y+2,120,5);
    ctx.fillStyle=color; ctx.fillRect(x,y+2,120*pct,5);
    ctx.fillStyle='#fff'; ctx.globalAlpha=0.7; ctx.font='7px Courier New';
    ctx.fillText('BERSERK ATIVO',x+2,y+10);
  }
  // ability cooldown (shown as small bar)
  if(player.abilityTimer>0){
    const maxCd={viking:12000,mage:0,warrior:0,archer:0}[cid]||8000;
    const pct=Math.max(0,1-player.abilityTimer/maxCd);
    ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.fillRect(x,y+2,80,3);
    ctx.fillStyle=color; ctx.fillRect(x,y+2,80*pct,3);
  }
  ctx.globalAlpha=1; ctx.textAlign='left';
}
