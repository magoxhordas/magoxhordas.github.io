// PROJECTILE — magic bolt, Fire Red style
// ═══════════════════════════════════════════════════════
class Proj {
  constructor(x,y,angle,dmg,color,secondaryColor=null){
    this.x=x;this.y=y;
    this.vx=Math.cos(angle)*400;this.vy=Math.sin(angle)*400;
    this.radius=7;this.dmg=dmg;this.dead=false;
    this.born=Date.now();this.life=1400;
    this.trailX=new Float32Array(10);
    this.trailY=new Float32Array(10);
    this.trailCount=0;
    this.trailHead=0;
    this.angle=angle;
    this.color=color||'#cc66ff';
    this.secondaryColor=secondaryColor;
    this._runAttackEventId=null;
  }
  update(dt){
    this.trailX[this.trailHead]=this.x;
    this.trailY[this.trailHead]=this.y;
    this.trailHead=(this.trailHead+1)%this.trailX.length;
    this.trailCount=Math.min(this.trailCount+1,this.trailX.length);
    this.x+=this.vx*dt;this.y+=this.vy*dt;
    if(Date.now()-this.born>this.life||this.x<0||this.x>MXWorld.w||this.y<0||this.y>MXWorld.h) this.dead=true;
  }
  draw(){
    ctx.save();
    for(let i=0;i<this.trailCount;i++){
      const idx=(this.trailHead-this.trailCount+i+this.trailX.length)%this.trailX.length;
      const a=(i/this.trailCount);
      const sz=Math.max(1,Math.round((2+a*5)*PX/2));
      ctx.globalAlpha=a*0.5;
      ctx.fillStyle=this.color;
      ctx.fillRect(this.trailX[idx]-sz/2,this.trailY[idx]-sz/2,sz,sz);
    }
    ctx.restore();
    ctx.globalAlpha=1;
    const g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,18);
    g.addColorStop(0,this.color+'dd');g.addColorStop(0.4,this.color+'66');g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.fillRect(this.x-18,this.y-18,36,36);
    ctx.save();ctx.translate(this.x,this.y);ctx.rotate(this.angle);
    const pulse=Math.sin(MXWorld.elapsed*23);
    for(const sign of [-1,1]){
      ctx.fillStyle=this.secondaryColor||'#7622c6';ctx.fillRect(-10,sign*3-1,11,2);
      ctx.fillStyle='#d594ff';ctx.fillRect(-6,sign*4-1,8,2);ctx.fillRect(-2,sign*5,4,1);
      ctx.fillStyle='#f4d6ff';ctx.fillRect(-7-pulse*3,sign*7,3,1);
    }
    ctx.fillStyle='#eb9eff';ctx.fillRect(-4,-4,8,8);
    ctx.fillStyle='#fff7ec';ctx.fillRect(-4,-1,12,2);ctx.fillRect(-1,-5,3,10);
    ctx.fillRect(-3,-3,6,6);ctx.fillStyle='#f8c0ff';ctx.fillRect(-14,-.5,8,1);
    ctx.restore();
  }
}
