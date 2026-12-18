// ═══════════════════════════════════════════════════════
// SPRITE RENDERER with transform support
// ═══════════════════════════════════════════════════════
function drawSpriteAt(sprite, pal, worldX, worldY, flipX=false, scale=1) {
  if(!sprite||!sprite.length) return;
  const rows=sprite.length, cols=sprite[0].length;
  const offX = Math.round(worldX - (cols*PX*scale)/2);
  const offY = Math.round(worldY - (rows*PX*scale));
  const ps = Math.max(1, Math.round(PX*scale));
  for(let r=0;r<rows;r++){
    for(let c=0;c<cols;c++){
      const ch = sprite[r][flipX ? cols-1-c : c];
      if(!ch||ch==='.'||ch===' ') continue;
      const col = pal[ch];
      if(!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(offX+c*ps, offY+r*ps, ps, ps);
    }
  }
}

// ═══════════════════════════════════════════════════════
