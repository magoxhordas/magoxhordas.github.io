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
      if(boss&&!boss.dead&&!boss.tamed){
        // Reserve espaço para a barra e o topo do sprite. Um chefe distante
        // deixa de influir aos poucos. Os limites dos dois heróis têm prioridade.
        const dx=boss.x-x,dy=boss.y-y;
        const weight=clamp((480-Math.hypot(dx,dy))/112,0,1);
        const spanX=Math.max(a.x,b.x,boss.x)-Math.min(a.x,b.x,boss.x);
        const spanY=Math.max(a.y,b.y,boss.y)-Math.min(a.y,b.y,boss.y);
        const zoom=Math.min(z*.96,640/(spanX+212),480/(spanY+275));
        z+=(zoom-z)*weight;
        x+=dx*.36*weight;
        y+=(dy*.46-(dy<0?Math.min(55,-dy*.43):0))*weight;
      }
      this.z=clamp(Math.min(fit,this.z+(Math.min(z,fit)-this.z)*blend),Math.max(640/w.w,480/w.h,.78),1.35);
      const follow=(key,center,size,max,slack)=>{
        const span=size/this.z, prior=this[key],delta=center-span*.5-prior;
        let pos=prior+(this.snap?delta:Math.sign(delta)*Math.max(0,Math.abs(delta)-slack)*blend);
        for(const pl of players)pos=clamp(pos,pl[key]-span+58,pl[key]-64);
        return clamp(Math.round(pos*2)/2,0,max-span);
      };
      // Ao norte, a câmera revela o horizonte e mantém o herói acima da HUD.
      const vista=!boss&&a===b?(w.arena==='crypt'?83:57)*clamp((w.origin.y+148-y)/145,0,1):0;
      this.x=follow('x',x,640,w.w,24);this.y=follow('y',y-26-vista,480,w.h+56,18);this.snap=false;
    },
    apply(c){c.scale(this.z,this.z);c.translate(-this.x,-this.y)}
  };
  g.MXCamera=cam;
})(globalThis);
