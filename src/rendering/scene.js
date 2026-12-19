(function(g){
 const w=g.MXWorld,cam=g.MXCamera,d=g.MXDirector,fx=g.MXCombat,cfg=w.cfg;
 const colors={crypt:'#bf95ff',forest:'#90df88',snow:'#6bcfff',desert:'#fac16c',volcano:'#ff7856'};
 const atlas=g.MXProps(),lights=new Map();
 function pool(c,x,y,r,col,alpha=1){
   if(!lights.has(col)){
     const a=document.createElement('canvas');a.width=a.height=128;
     const k=a.getContext('2d'),grad=k.createRadialGradient(64,64,0,64,64,64);
     grad.addColorStop(0,col+'da');grad.addColorStop(.32,col+'66');grad.addColorStop(1,col+'00');
     k.fillStyle=grad;k.fillRect(0,0,128,128);lights.set(col,a);
   }
   c.save();c.globalAlpha=alpha;c.globalCompositeOperation='lighter';c.drawImage(lights.get(col),x-r,y-r,r*2,r*2);c.restore();
 }
 function oval(c,x,y,rx,ry,fill,outline){
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
   if(fill){c.fillStyle=fill;c.fill()}if(outline){c.strokeStyle=outline;c.stroke()}
 }
 function seal(c,x,y,r,tint){
   c.save();c.translate(x,y);c.scale(1,.56);c.strokeStyle=tint;c.lineWidth=1;
   for(const f of [1,.95,.72,.22]){c.beginPath();c.arc(0,0,r*f,0,6.29);c.stroke()}
   for(let i=0;i<24;i++){
     c.rotate(Math.PI/12);c.fillStyle=tint;c.fillRect(-1,-r*.94,2,r*.07);
     if(i%3===0){c.beginPath();c.moveTo(0,-r*.78);c.lineTo(-r*.14,-r*.46);c.lineTo(0,-r*.22);c.lineTo(r*.14,-r*.46);c.closePath();c.stroke()}
     else {c.fillRect(-3,-r*.84,6,1);c.fillRect(0,-r*.87,1,6)}
   }
   c.restore();
 }
 function drawProp(c,o,t,whole=false){
   if(cfg.motion)t=0;
   const {x,y,type}=o,f=Math.sin(t*.004+o.phase);
   const palette=g.MXGround.themes[w.arena].flame;
   if(o.dead)return;
   c.save();
   if(cfg.shadows){
     oval(c,x+3,y+4,23,7,'#07061568');oval(c,x,y+3,15,4,'#0d071788');
   }
   if(campaignSharedPlayers().some(p=>p.y<y&&Math.abs(p.x-x)<37&&y-p.y<80))c.globalAlpha=.44;
   const boss=bossMajor||petBoss||bossOrc||bossSkel||bossSpider;
   if(boss&&!boss.dead&&y>=boss.y&&y-boss.y<boss.radius+50&&Math.abs(boss.x-x)<boss.radius+22)c.globalAlpha=.22;
   const n=type==='ruin'?Math.floor(o.phase*3/6.29):0;
   const tile=g.MXRegionArt.tile(w.arena,type,n);
   c.drawImage(tile,x-36,y-78,72,88);
   if(type==='ruin'&&w.arena==='forest'&&n===2){
     const look=g.MXWilds.gaze(x,y,t*.001,whole);
     g.MXWilds.eyes(c,x,y-26,t*.001,1.38,look,o.phase,(u,v,r,col,a)=>pool(c,u,v,r,col,a*c.globalAlpha));
   }
   if(type==='ruin'&&w.arena==='crypt'&&c.globalAlpha===1){
     // A pedra das lápides solta fagulhas da mesma cor que as torres.
     const tint=n===2?'#77ffdb':'#b993ff';
     if(cfg.lights&&w.quality[0])pool(c,x,y-36,31+f*6,tint,.34+.09*f);
     if(cfg.particles){
       c.save();
       for(let j=0;j<3;j++){
         const a=(t*.00046+o.phase+j/3)%1,u=Math.round(x+Math.sin(a*6+o.phase+j)*10),v=Math.round(y-37-a*32);
         c.globalAlpha=.77*Math.sin(Math.PI*a);
         c.fillStyle=tint;c.fillRect(u-1,v-2,3,5);c.fillRect(u-2,v,5,1);
         c.fillStyle='#f5edff';c.fillRect(u,v-1,1,2);
       }
       c.restore();
     }
   }
   if(type==='ruin'&&o.hp===1){
     c.strokeStyle='#100919';c.lineWidth=2;c.beginPath();
     c.moveTo(x-6,y-26);c.lineTo(x+3,y-19);c.lineTo(x-2,y-13);c.lineTo(x+4,y-7);c.stroke();
   }
   if(type==='torch'){
     if(w.arena!=='forest'&&w.arena!=='snow')g.MXLandscape.fire(c,x,y-36,t,o.phase,palette,1);
     else{
      c.fillStyle=palette[2];c.fillRect(x-1,y-36+Math.round(f*5),3,5);
      if(cfg.particles)for(let j=0;j<4;j++){
       const a=t*.002+o.phase+j*1.57;c.fillRect(Math.round(x+16*Math.cos(a)),Math.round(y-37+10*Math.sin(a)),2,2);
      }
     }
     if(cfg.lights&&w.quality[0])pool(c,x,y-35,73+f*5,palette[0],.44);
   }else if(type!=='ruin'){
     const col=type==='shrine'?'#5dffc7':type==='vault'?'#ffbf53':'#f0c57a';
     if(cfg.lights&&w.quality[0])pool(c,x,y-23,54+f*3,col,.33);
     c.translate(x,y-(type==='vault'?45:77)+f*2);c.rotate(Math.PI/4);c.fillStyle=col;c.fillRect(-2,-2,4,4);c.strokeStyle=col;c.strokeRect(-4,-4,8,8);
   }
   c.restore();
 }
 const scene={atlas,last:0,frames:0,
   frame(ts){
     if(cfg.fps&&ts-this.last<1000/cfg.fps-.9)return false;
     this.ms=ts-this.last;this.last=ts;this.frames++;return true;
   },
   floor(c,t){g.MXLandscape.paint(c,t,pool)},
   panorama(c,t){
     g.MXLandscape.paint(c,t,pool,true);
     g.MXLandscape.weather(c,t,true);
     for(const o of w.props)if(!o.dead)drawProp(c,o,t,true);
   },
   objects(c,t){return w.props.filter(o=>!o.dead&&cam.visible(o,91)).map(o=>({y:o.y,fn:()=>drawProp(c,o,t)}))},
   under(c,t){
     const tint=colors[w.arena];
     if(cfg.lights&&w.quality[0]){
       for(const pl of campaignSharedPlayers())pool(c,pl.x,pl.y,111,MXAnimation.colors[pl.classId],.185);
       for(const o of w.props)if(!o.dead&&o.type==='torch'&&cam.visible(o,128))pool(c,o.x,o.y,110,g.MXGround.themes[w.arena].flame[0],.20);
       let limit=w.quality[0];
       for(const p of projs){
         if(!limit)break;if(!cam.visible(p))continue;
         const el=fx.element(p.owner,p.weapon);
         pool(c,p.x,p.y,52,fx.color[el]||'#ffaa67',cfg.bloom?.45:.24);limit--;
       }
     }
     g.MXFootfalls.paint(c);
     g.MXLandscape.weather(c,t);
     for(const z of w.zones){
       if(!cam.visible(z)||(!z.hot&&!z.warning)||campaignEvents.isActive())continue;
       g.MXFootfalls.trap(c,z);
     }
     for(const f of fx.floors)oval(c,f.x,f.y,47,47,'#ef69314a','#ff9c53');
     for(const p of MXRun.deaths){
       const e=p.e,k=p.ttl/.34;c.save();c.globalAlpha=k;
       g.MXActors.death(c,e,k);
       if(e.isSpecter||e.isFlyer||e.isKamikaze){pool(c,e.x,e.y,28*k,tint,k*.5)}
       else{c.translate(e.x,e.y+e.radius);if(!cfg.motion)c.rotate((1-k)*(e.hasShield?.65:1.3));c.translate(-e.x,-e.y-e.radius);e._drawSprite(t,e.frameIdx,e.dir==='right',e.scale)}
       c.restore();
     }
   },
   enemy(c,e,t){
     if(e._emergeUntil>w.elapsed){
       c.save();const rise=(e._emergeUntil-w.elapsed)/.43;
       c.beginPath();c.rect(e.x-40,e.y-64,80,76);c.clip();if(cfg.motion)c.globalAlpha=1-rise;else c.translate(0,32*rise);
       e.draw(t);c.restore();oval(c,e.x,e.y+10,17,4,'#0a081599','#f3ce83');return;
     }
     if(cfg.shadows&&w.quality[1]===2&&enemies.length<140)oval(c,e.x+5,e.y+e.radius,1.2*e.radius,e.radius*.45,'#0501106c');
     e.draw(t);
     if(e.isElite)seal(c,e.x,e.y+8,19,'#e6b75d');
   },
   over(c,t){
     if(cfg.bloom&&w.quality[3]&&cfg.lights){
       for(const pl of campaignSharedPlayers())if(pl.isCasting)pool(c,pl.x,pl.y-8,41,MXAnimation.colors[pl.classId],.19);
     }
     for(const ring of fx.rings){
       const f=Math.min(1,ring.life/.35),r=(1-f*.8)*ring.r;
       c.save();c.globalAlpha=Math.min(1,f*1.6);
       g.MXPixelFx.ring(c,ring.x,ring.y+8,r,r*.5,ring.col,f>.5?3:2,.3+.4*(1-f),(1-f)*.8);
       for(let i=0;i<6;i++){const a=i*1.047+ring.x;g.MXPixelFx.box(c,ring.x+Math.cos(a)*r,ring.y+8+Math.sin(a)*r*.5-(1-f)*18,2,3,'#fffdf0')}
       c.restore();
     }
     if(g.MXLab)MXLab.overlay(c);
   },
   hud(c,t){
     // Mapa em pixel art no canto de baixo à direita (moldura de vigil-canvas.js).
     // Se um herói passa por trás dele, o mapa fica translúcido em vez de pular de canto.
     const VC=g.VigilCanvas,b=w.bounds,mw=84,k=mw/w.w,h=Math.round(w.h*k);
     const fx=640-6-mw-8,fy=480-6-h-8,x=fx+4,y=fy+4;
     const unsafe=campaignSharedPlayers().map(p=>cam.screen(p)).some(p=>p.x>fx-10&&p.y>fy-14);
     c.save();
     if(unsafe)c.globalAlpha=.38;
     if(VC){VC.frame(c,fx,fy,mw+8,h+8,'plate');VC.map.top=fy;VC.map.at=performance.now()}
     else{c.fillStyle='#051328d2';c.fillRect(fx,fy,mw+8,h+8)}
     c.save();c.beginPath();c.rect(x,y,mw,h);c.clip();
     c.fillStyle='#1a2843';c.fillRect(x+Math.round(b.l*k),y+Math.round(b.t*k),Math.round((b.r-b.l)*k),Math.round((b.b-b.t)*k));
     const rx=Math.round(x+cam.x*k),ry=Math.round(y+cam.y*k),rw=Math.round(640*k/cam.z),rh=Math.round(480*k/cam.z);
     c.fillStyle='#5a79a8';c.fillRect(rx,ry,rw,1);c.fillRect(rx,ry+rh-1,rw,1);c.fillRect(rx,ry,1,rh);c.fillRect(rx+rw-1,ry,1,rh);
     function dot(p,col,r){
       if(!p||p.dead)return;
       const px=Math.round(x+p.x*k-r/2),py=Math.round(y+p.y*k-r/2);
       c.fillStyle='#03060c';c.fillRect(px-1,py-1,r+2,r+2);c.fillStyle=col;c.fillRect(px,py,r,r);
     }
     for(const o of w.props)if(o.type!=='torch'&&o.type!=='ruin')dot(o,o.type==='shrine'?'#5fa577':'#d9ad52',2);
     for(const o of campaignObjectives.getTodosAlvos())dot(o,'#8b7ecd',3);
     dot(campaignEvents.getNode(),'#fbe7a6',3);
     const boss=bossMajor||petBoss;
     if(boss&&!boss.dead){
       // caveira de 5×5 para o chefe
       const bx=Math.round(x+boss.x*k-2),by=Math.round(y+boss.y*k-2);
       c.fillStyle='#03060c';c.fillRect(bx-1,by-1,7,7);
       c.fillStyle='#cf4a62';c.fillRect(bx,by,5,4);c.fillRect(bx+1,by+4,3,1);
       c.fillStyle='#03060c';c.fillRect(bx+1,by+1,1,1);c.fillRect(bx+3,by+1,1,1);
     }
     dot(player,'#ffffff',3);dot(player2,'#77c4ea',3);
     c.restore();c.globalAlpha=1;
     for(const s of [...d.signals,bossMajor,petBoss]){
       if(!s||s.dead||cam.visible(s,-9))continue;
       const pt=cam.screen(s),dx=pt.x-320,dy=pt.y-240,f=Math.min(303/Math.abs(dx),187/Math.abs(dy));
       c.save();c.translate(320+dx*f,240+dy*f);c.rotate(Math.atan2(dy,dx));c.beginPath();c.moveTo(4,0);c.lineTo(-4,-4);c.lineTo(-4,4);c.fillStyle='#ff9763';c.fill();c.restore();
     }
     c.restore();g.MXUI?.update(t);
   }
 };
 g.MXScene=scene;
})(globalThis);
