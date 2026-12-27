// Compose once per map. Screen-space lighting stays live and obeys the video controls.
(function(g){
 'use strict';
 const {sin,cos,round:R}=Math;
 let current=null;
 function build(w){
   const p=g.MXPixel.make(w);
   g.MXGround.ground(p);
   return {pending:p.pending,motion:p.motion,surface:p.surface,generation:w.generation,lights:p.lights,sparks:p.sparks,theme:g.MXGround.themes[w.arena]};
 }
 function fire(c,x,y,t,phase,palette,scale=1){
   // Quantised strips keep the tips rooted in the bowl, even at low FPS.
   const step=Math.floor(t/94)+phase;
   const breeze=sin(step*.63)*1.25;
   for(let j=-3;j<=3;j++){
     const h=R((4-Math.abs(j))*(2+.65*sin(step*.81+j*4.2))+.8+sin(step+j*1.5));
     for(let n=0;n<3;n++){
       const k=R(h*(1-n*.25)),v=R(h*(1-(n+1)*.25));
       c.fillStyle=palette[Math.max(0,n-(Math.abs(j)>1?1:0))];
       c.fillRect(R(x+2*j*scale+breeze*(2-n)),R(y-2*k*scale),Math.ceil(2*scale),Math.ceil(2*(k-v)*scale)+1);
     }
     c.fillStyle=palette[2];c.fillRect(R(x+2*j*scale),R(y-2*scale),Math.ceil(2*scale),Math.ceil(2*scale));
   }
 }
 function paint(c,t,pool,whole=false){
   const w=g.MXWorld,cfg=w.cfg,cam=g.MXCamera;
   if(!w.arena)return;
   if(!current||current.generation!==w.generation||current.pending?.naturalWidth)current=build(w);
   const {surface,lights,sparks,theme}=current;
   if(cfg.motion)t=0;
   c.imageSmoothingEnabled=!cfg.pixel;c.drawImage(surface,0,0,surface.width*2,surface.height*2);
   g.MXLife.land(c,t,current,whole,pool);
   if(cfg.lights&&w.quality[0]){
     for(const v of lights){
       if(!whole&&!cam.visible(v,v.r))continue;
       const f=sin(t*.003+v.phase);
       pool(c,v.x,v.y,v.r*(1+f*.04),v.col,v.amp*(.9+.12*f));
     }
   }
   c.save();
   for(const s of sparks){
     const {x,y,col,kind,phase}=s;
     if(!whole&&!cam.visible(s,22))continue;
     const f=t*.002+phase;
     if(kind==='flame'){c.globalAlpha=1;fire(c,x,y,t,phase,theme.flame,.85);continue}
     if(!cfg.particles)continue;
     c.fillStyle=col;c.globalAlpha=.65+.33*sin(f*2.4);
     if(kind==='wisp')c.fillRect(R(x+sin(f)*4),R(y+cos(f*.66)*5),2,3);
     else if(kind==='fall')c.fillRect(x,R(y+(t*.082+phase*10)%24),2,4);
     else c.fillRect(x,y,2,2);
   }
   c.restore();
 }
 // Chuva de vento no navio: riscos inclinados e respingos no convés.
 function chuva(c,t,w,cam,whole){
   const n=150*w.quality[2]*w.area/4,W=w.w+80,H=w.h+60;
   c.save();c.fillStyle='#bfeef0';
   for(let i=0;i<n;i++){
     const v=.42+(i%5)*.05,x=(i*211.3-t*v*.34+1e7)%W-40,y=(i*97.7+t*v)%H-20;
     if(!whole&&!cam.visible({x,y},24))continue;
     c.globalAlpha=.16+(i%4)*.05;
     for(let j=0;j<5;j++)c.fillRect(R(x-j*1.7),R(y+j*4),1,4);
   }
   for(let i=0;i<n*.5;i++){
     const k=(t*.0021+i*.619)%1,s=Math.floor(t*.0021+i*.619),x=(i*331+s*173)%w.w,y=w.bounds.t+(i*127+s*89)%(w.h-w.bounds.t);
     if(!whole&&!cam.visible({x,y},12))continue;
     c.globalAlpha=.4*(1-k);c.fillRect(R(x-2-4*k),R(y-3*k),2,1);c.fillRect(R(x+2+4*k),R(y-3*k),2,1);c.fillRect(R(x),R(y-5*k),1,2);
   }
   c.restore();
 }
 // Pétalas atiradas pela plateia e brasas do entardecer na arena grega.
 function petalas(c,t,w,cam,whole){
   const n=92*w.quality[2]*w.area/4,W=w.w+40,H=w.h+60,cs=['#d9405c','#f0788a','#a82444','#ffd0c8'];
   c.save();
   for(let i=0;i<n;i++){
     const v=.024+(i%5)*.006,f=t*.0013+i*2.31,x=(i*217.3+t*.006)%W-20+sin(f)*13,y=(i*91.7+t*v)%H-20;
     if(!whole&&!cam.visible({x,y},12))continue;
     // A pétala vira de lado enquanto cai.
     const k=sin(f*1.7),a=k>.35?4:k>-.35?2:4,b=k>.35?2:k>-.35?4:2;
     c.globalAlpha=.85;c.fillStyle=cs[i&3];c.fillRect(R(x),R(y),a,b);c.fillStyle='#5a142c';c.fillRect(R(x),R(y)+b,a,1);
   }
   for(let i=0;i<n*.5;i++){
     const x=(i*173.9+t*.011)%W-20+sin(t*.001+i)*6,y=H-(i*67.3+t*.028)%H-20;
     if(!whole&&!cam.visible({x,y},12))continue;
     c.globalAlpha=.3+.4*sin(t*.004+i*1.7);c.fillStyle=i%3?'#ffb060':'#e6a6ff';c.fillRect(R(x),R(y),2,2);
   }
   c.restore();
 }
 function weather(c,t,whole=false){
   const w=g.MXWorld,cam=g.MXCamera,arena=w.arena,theme=g.MXGround.themes[arena];
   if(!theme||!w.cfg.particles)return;
   if(w.cfg.motion)t=0;
   if(arena==='ship')return chuva(c,t,w,cam,whole);
   if(arena==='greece')return petalas(c,t,w,cam,whole);
  const ice=arena==='snow',forest=arena==='forest',sand=arena==='desert',lava=arena==='volcano';
   const width=w.w+20,height=w.h+60;
   const amount=(ice?175:forest?98:sand?83:lava?135:68)*w.quality[2]*w.area/4;
   c.save();
   for(let i=0;i<amount;i++){
     const v=.65+(i%7)*.1,f=t*.001*v+i*7.541;
     let x=(i*247.7+t*v*(sand?.048:ice?.012:.003))%width+sin(f)*5;
     const yy=(i*93.71+t*v*(ice?.036:lava?.023:.008))%height;
     const y=ice||sand?yy:height-yy;
     if(!whole&&!cam.visible({x,y},12))continue;
     c.globalAlpha=(forest?.56:.4)+.34*sin(f*1.3);c.fillStyle=i%5===1&&lava?'#ff6539':theme.dust;
     c.fillRect(R(x),R(y),sand?7+i%4:ice?2+i%2:2,lava||ice?2+i%2:2);
     if(forest&&i%4===0){c.globalAlpha*=.18;c.fillRect(R(x)-2,R(y)-2,6,6)}
   }
   c.restore();
 }
 // Chão já composto da arena atual (metade da escala do mundo); o minimapa reduz este.
 const chao=()=>current?.surface||null;
 g.MXLandscape={build,paint,weather,fire,chao};
})(globalThis);
