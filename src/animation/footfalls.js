// Marcas transitórias. Usam o tempo da simulação, sem alterar posições ou o sorteio de objetos.
(function(g){
 'use strict';
 const {sin,cos,round:R,floor:F,PI}=Math;
 const w=g.MXWorld,cam=g.MXCamera;
 let generation=-1;
 const last=new Map(),steps=[],shards=[];
 function reset(){
  generation=w.generation;last.clear();steps.length=0;shards.length=0;
 }
 function track(group){
  if(generation!==w.generation)reset();
  if(!w.cfg.particles||w.cfg.motion){if(steps.length||last.size||shards.length)reset();return;}
  for(const p of group){
   const prev=last.get(p.idx),d=prev?w.dist(prev,p):0;
   if(prev&&d<14)continue;
   const side=prev?-prev.side:1;
   last.set(p.idx,{x:p.x,y:p.y,side});
   if(!prev||d>62)continue;
   const u=(p.x-prev.x)/d,v=(p.y-prev.y)/d;
   steps.push({x:p.x-v*4*side,y:p.y+u*4*side+12,u,v,side,born:w.elapsed});
  }
  while(steps.length&&(steps.length>32||w.elapsed-steps[0].born>1.8))steps.shift();
  while(shards.length&&(shards.length>9||w.elapsed-shards[0].born>.66))shards.shift();
 }
 function split(o){
  if(generation!==w.generation)reset();
  if(w.cfg.particles&&!w.cfg.motion)shards.push({x:o.x,y:o.y,phase:o.phase,born:w.elapsed});
 }
 function paint(c){
  if(!w.cfg.particles||w.cfg.motion||generation!==w.generation)return;
  const theme=g.MXGround.themes[w.arena];
  c.save();
  for(const o of steps){
   if(!cam.visible(o,18))continue;
   const k=(w.elapsed-o.born)/1.8;
   if(k<0||k>1)continue;
   const {x,y,u,v,side}=o;
   c.globalAlpha=.65*(1-k)**1.8;
   if(w.arena==='crypt'||w.arena==='ship'){
    c.strokeStyle=theme.sigil;c.lineWidth=1;c.beginPath();
    c.ellipse(x,y,3+14*k,2+k*7,0,0,PI*2);c.stroke();
    c.fillStyle=theme.sigil;c.fillRect(R(x),R(y-11*k),2,2);
   }else if(w.arena==='snow'||w.arena==='desert'){
    c.save();c.translate(R(x),R(y));c.rotate(Math.atan2(v,u));
    c.fillStyle=w.arena==='snow'?'#112648':'#592032';
    c.fillRect(-4,-2,3,4);c.fillRect(0,-2,5,4);
    c.fillStyle=theme.sigil;c.fillRect(-1,2,6,1);c.restore();
   }else for(let j=0;j<3;j++){
    const a=side*(j+2),b=R(x+k*13*sin(a+k*4)),h=R(y-k*19+j);
    c.fillStyle=j?theme.flame[1]:theme.dust;
    if(w.arena==='forest'){c.fillRect(b,h,4,2);c.fillRect(b+2,h-1,2,1)}
    else c.fillRect(b,h,2,3);
   }
  }
  for(const o of shards){
   const k=(w.elapsed-o.born)/.66;
   if(k<0||k>1)continue;
   c.globalAlpha=1-k*k;
   for(let j=0;j<12;j++){
    const a=o.phase+j*2.4,h=(24+j%4*8)*4*k*(1-k);
    const x=R(o.x+k*cos(a)*36),y=R(o.y+sin(a)*k*19-h);
    c.fillStyle=j%3?theme.edge[2]:theme.sigil;c.fillRect(x,y,3+j%3,4);
    c.fillStyle=theme.edge[0];c.fillRect(x,y+4,4,2);
   }
  }
  c.restore();
 }
 // O círculo laranja comum preserva o limite real de perigo, mesmo com partículas desligadas.
 function trap(c,z){
  const a=(w.elapsed+z.phase)%6.8,f=w.cfg.motion?0:w.elapsed;
  const scale=z.hot?1:Math.min(1,Math.max(0,(a-4.35)/1.6));
  const {x,y,radius:r}=z,theme=g.MXGround.themes[w.arena];
  const kind=w.arena;
  c.save();c.translate(x,y);
  function arc(radius,col,width=1,fill){
   c.beginPath();c.arc(0,0,radius,0,PI*2);
   if(fill){c.fillStyle=fill;c.fill()}
   c.strokeStyle=col;c.lineWidth=width;c.stroke();
  }
  arc(r,z.hot?'#fff4b2':'#ff8857',z.hot?2:1.5,z.hot?'#b62f31a1':'#8024374a');
  if(!z.hot)arc((r-2)*scale,'#ffda9f',1.6);
  c.strokeStyle=z.hot?theme.flame[2]:theme.sigil;c.lineWidth=1.7;
  const n=kind==='ship'?10:kind==='greece'?7:kind==='snow'?6:kind==='forest'?8:kind==='volcano'?9:5;
  for(let j=0;j<n;j++){
   c.save();c.rotate(j*PI*2/n+(kind==='desert'?f*1.9:0));
   c.fillStyle=z.hot?'#fff9aa':'#ff7840';c.fillRect(-2,-r+1,4,4);
   c.globalAlpha=z.hot?.96:.35+.32*scale;
   c.beginPath();
   if(kind==='snow'){
    c.moveTo(0,0);c.lineTo(0,-30);c.moveTo(-8,-14);c.lineTo(0,-21);c.lineTo(8,-14);
   }else if(kind==='forest'){
    c.moveTo(0,-30);c.lineTo(0,-4);c.moveTo(0,-21);c.quadraticCurveTo(5,-12,15,-15);
   }else if(kind==='desert'){
    c.moveTo(0,-29);c.quadraticCurveTo(23,-17,5,0);
   }else if(kind==='ship'){
    // Volta de corda que se fecha.
    c.moveTo(-9,-26);c.quadraticCurveTo(0,-34+8*scale,9,-26);c.moveTo(-6,-15);c.quadraticCurveTo(0,-21+6*scale,6,-15);
   }else if(kind==='greece'){
    // Serpente que se enrosca para dar o bote.
    c.moveTo(-3,-31);c.quadraticCurveTo(15,-27+6*scale,1,-19);c.quadraticCurveTo(-13,-11,2,-4);
   }else if(kind==='crypt'){
    c.moveTo(0,-28);c.lineTo(-17,23);c.lineTo(27,-9);
   }else{
    c.moveTo(0,-31);c.lineTo(-5,-18);c.lineTo(3,-11);c.lineTo(0,-5);
   }
   c.stroke();c.restore();
  }
  if(z.hot){
   c.fillStyle=theme.flame[2];
   if(w.cfg.particles)for(let j=0;j<10;j++){
    const k=(j*.721+f*1.8)%1;
    c.fillRect(R(25*cos(j*3.6)),R(14*sin(j*3.6)-17*k),2,4);
   }
  }
  c.restore();
 }
 g.MXFootfalls={track,paint,split,trap};
})(globalThis);
