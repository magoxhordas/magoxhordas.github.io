// PIXEL DRAWING HELPERS
// ═══════════════════════════════════════════════════════
// px() — draw a pixel block (scale 2 per logical pixel for sharpness)
const PX = 2; // global pixel size

function px(c,x,y,w=1,h=1){
  ctx.fillStyle=c;
  ctx.fillRect(x*PX,y*PX,w*PX,h*PX);
}
function bpx(c,bc,x,y,w=1,h=1){ // block with border
  ctx.fillStyle=bc; ctx.fillRect((x-1)*PX,(y-1)*PX,(w+2)*PX,(h+2)*PX);
  ctx.fillStyle=c;  ctx.fillRect(x*PX,y*PX,w*PX,h*PX);
}
function spritePx(sprite, pal, ox, oy, flipX=false) {
  const rows = sprite.length;
  const cols = sprite[0].length;
  for(let r=0;r<rows;r++){
    for(let c=0;c<cols;c++){
      const ch = sprite[r][flipX ? cols-1-c : c];
      if(ch==='.'||ch===' ') continue;
      const col = pal[ch];
      if(!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect((ox+c)*PX,(oy+r)*PX,PX,PX);
    }
  }
}
