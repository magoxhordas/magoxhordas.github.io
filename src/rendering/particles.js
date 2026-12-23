// ═══════════════════════════════════════════════════════
// PARTICLES
// ═══════════════════════════════════════════════════════
class Part {
  constructor(x,y,c,spd){
    this.reset(x,y,c,spd);
  }
  reset(x,y,c,spd){
    this.x=x;this.y=y;this.c=c;
    const a=Math.random()*Math.PI*2;
    this.vx=Math.cos(a)*spd*(0.5+Math.random());this.vy=Math.sin(a)*spd*(0.5+Math.random());
    this.life=1;this.decay=0.04+Math.random()*0.04;this.r=1+Math.random()*2;this.dead=false;
  }
  update(){this.x+=this.vx;this.y+=this.vy;this.vx*=0.9;this.vy*=0.9;this.life-=this.decay;if(this.life<=0)this.dead=true;}
  draw(){
    // São centenas por quadro: devolve só o que mudou, sem guardar a tela inteira.
    const antes=ctx.globalAlpha,s=Math.max(1,Math.ceil(this.r*this.life*PX));
    ctx.globalAlpha=Math.max(0,this.life);ctx.fillStyle=this.c;
    ctx.fillRect(this.x-s/2,this.y-s/2,s,s);ctx.globalAlpha=antes;
  }
}
function spawnParts(x,y,c,n,spd){
  if(x===W/2&&y===H/2&&globalThis.MXCamera&&MXWorld.arena){const p=MXCamera.point(W/2,H/2);x=p.x;y=p.y;}
  const MAX_PARTS=600;
  while(parts.length+n>MAX_PARTS&&parts.length) PART_POOL.release(parts.shift());
  for(let i=0;i<n;i++) parts.push(PART_POOL.acquire(x,y,c,spd));
}
const PART_POOL=new ObjectPool(
  ()=>new Part(0,0,'#fff',0),
  (part,x,y,c,spd)=>part.reset(x,y,c,spd),
  part=>{part.dead=true;},
  700
);
function releaseDeadParts(){
  for(let i=parts.length-1;i>=0;i--){
    if(parts[i].dead){ PART_POOL.release(parts[i]); parts.splice(i,1); }
  }
}
