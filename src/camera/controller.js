(function(g){
  const w=g.MXWorld,{clamp}=w;
  const cam={x:0,y:0,z:1,snap:true,
    screen(p){return {x:(p.x-this.x)*this.z,y:(p.y-this.y)*this.z}},
    point(x,y){return {x:this.x+x/this.z,y:this.y+y/this.z}},
    fromClient(e,rect){return this.point((e.clientX-rect.left)*640/rect.width,(e.clientY-rect.top)*480/rect.height)},
    visible(o,m=65){return o.x>=this.x-m&&o.x<this.x+640/this.z+m&&o.y>=this.y-m&&o.y<this.y+480/this.z+m},
    // Enforce separation on the map, independent of the graphics profile.
    tether(a,b){
      if(!a||!b||a.dead||b.dead)return;
      for(const [k,limit] of [['x',650],['y',438]]){
        const d=b[k]-a[k], excess=Math.max(0,Math.abs(d)-limit)*Math.sign(d)/2;
        a[k]+=excess;b[k]-=excess;
      }
    },
    update(dt,players,boss){
      if(!players.length)return;
      const [a,b=a]=players;
      let x=(a.x+b.x)*.5,y=(a.y+b.y)*.5;
      let z=clamp(+w.cfg.zoom,.8,1.35);
      const blend=this.snap||w.cfg.motion?1:1-Math.exp(-10*dt);
      const fit=Math.min(640/(Math.abs(a.x-b.x)+126),480/(Math.abs(a.y-b.y)+148));
      if(boss&&!boss.dead&&w.dist({x,y},boss)<345){
        x+=(boss.x-x)*.17;y+=(boss.y-y)*.15;z*=.95;
      }
      this.z=clamp(Math.min(fit,this.z+(Math.min(z,fit)-this.z)*blend),Math.max(640/w.w,480/w.h,.78),1.35);
      const follow=(key,center,size,max,slack)=>{
        const span=size/this.z, prior=this[key],delta=center-span*.5-prior;
        let pos=prior+(this.snap?delta:Math.sign(delta)*Math.max(0,Math.abs(delta)-slack)*blend);
        for(const pl of players)pos=clamp(pos,pl[key]-span+58,pl[key]-64);
        return clamp(Math.round(pos*2)/2,0,max-span);
      };
      this.x=follow('x',x,640,w.w,24);this.y=follow('y',y-26,480,w.h+56,18);this.snap=false;
    },
    apply(c){c.scale(this.z,this.z);c.translate(-this.x,-this.y)}
  };
  g.MXCamera=cam;
})(globalThis);
