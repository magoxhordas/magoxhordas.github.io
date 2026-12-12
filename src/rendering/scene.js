(function(g){
 const w=g.MXWorld,cam=g.MXCamera,d=g.MXDirector,fx=g.MXCombat,cfg=w.cfg;
 const colors={crypt:'#bf95ff',forest:'#90df88',snow:'#6bcfff',desert:'#fac16c',volcano:'#ff7856'};
 const atlas=g.MXProps(),icons={},lights=new Map();
 for(const [key,file] of Object.entries({vault:'bau_antigo',shrine:'santuario'})){
   const im=new Image();im.src='assets/objects/'+file+'.png';icons[key]=im;
 }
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
 let cache,key;
 function terrain(src){
   const scale=w.quality[4],a=document.createElement('canvas');a.width=Math.ceil(w.w*scale);a.height=Math.ceil((w.h+56)*scale);
   const c=a.getContext('2d');c.scale(scale,scale);
   c.fillStyle='#121622';c.fillRect(0,0,w.w,w.h);
   const rand=w.random(w.seed),cx=w.w/2,top=w.bounds.t,band=412;
   // Preserve the gateway and horizon. Reflect side wings and interior floor strips.
   for(let j=-2;j<=2;j++){
     c.save();c.translate(cx+j*band,0);if(Math.abs(j)%2)c.scale(-1,1);
     const sx=(640-band)/2;
     c.drawImage(src,sx,0,band,top+1,-band/2-.5,0,band+1,top+1);
     const len=174;
     for(let y=top,k=0;y<w.h+56;y+=len,k++){
       c.save();c.translate(0,y+(k%2?len:0));if(k%2)c.scale(1,-1);
       c.drawImage(src,sx,top,band,len,-band/2-.5,-.5,band+1,len+1);c.restore();
     }
     c.restore();
   }
   c.fillStyle={crypt:'#11152b50',forest:'#0217263d',snow:'#06183842',desert:'#2b112334',volcano:'#16081943'}[w.arena];
   c.fillRect(0,top-4,w.w,w.h);
   for(let i=0;i<800*w.area;i++){
     const x=Math.floor(rand()*w.w),y=Math.floor(top+rand()*(w.h-top)),n=rand();
     c.fillStyle=n<.44?'#090b194a':'#ddd1b11d';c.fillRect(x,y,n<.17?5:2,1);
   }
   for(const o of w.props){
     oval(c,o.x+6,o.y+4,27,8,'#04031370');
     for(let i=0;i<21;i++){
       const x=Math.floor(o.x+(rand()-.5)*70),y=Math.floor(o.y+(rand()-.5)*31);
       c.fillStyle='#100e19af';c.fillRect(x,y,3,2);c.fillStyle='#b59a825e';c.fillRect(x,y-1,2,1);
     }
   }
   seal(c,w.origin.x,w.origin.y+11,82,'#ecd49c68');
   for(const z of w.zones)seal(c,z.x,z.y,z.radius,'#e7ac8a55');
   const edge=c.createLinearGradient(0,w.h-71,0,w.h);edge.addColorStop(0,'#05071700');edge.addColorStop(1,'#040512af');
   c.fillStyle=edge;c.fillRect(0,w.h-72,w.w,128);
   return a;
 }
 function drawProp(c,o,t){
   const {x,y,type}=o,im=icons[type],f=Math.sin(t*.004+o.phase);
   if(o.dead)return;
   c.save();
   if(campaignSharedPlayers().some(p=>p.y<y&&w.dist(p,o)<46))c.globalAlpha=.44;
   if(im?.naturalWidth){
     const h=type==='shrine'?55:36,sw=h*im.naturalWidth/im.naturalHeight;
     c.drawImage(im,x-sw/2,y-h+8,sw,h);
   }else{
     const id=type==='torch'?1:type==='rune'?5:({forest:4,snow:2,volcano:3,desert:5}[w.arena]||0);
     const size=type==='ruin'?(40+Math.round(o.phase*2)):50;
     if(o.type==='ruin'&&o.phase<2.4){
       c.save();c.translate(x,y);c.rotate(-.21);c.drawImage(atlas,id*32,0,32,32,-size/2,-size+9,size,size);c.restore();
     }else c.drawImage(atlas,id*32,0,32,32,x-size/2,y-size+8,size,size);
     if(o.type==='ruin'&&o.hp===1){c.strokeStyle='#14121f';c.beginPath();c.moveTo(x-4,y-32);c.lineTo(x+2,y-24);c.lineTo(x-3,y-17);c.stroke()}
   }
   if(type==='torch'){
     const hue=w.arena==='snow'?'#61bfff':'#ff833a';
     for(let i=0;i<7;i++){
       const h=7+Math.round(5*Math.sin(o.phase+i*2+t*.008))+Math.round(5-i*.6);
       c.fillStyle=hue;c.fillRect(x-7+i*2,y-31-h,3,h);c.fillStyle='#fff2b1';c.fillRect(x-6+i*2,y-31-h*.55,2,h*.55);
     }
     if(cfg.lights)pool(c,x,y-32,78+f*5,hue,.53);
   }else if(type!=='ruin'){
     const col=type==='shrine'?'#5dffc7':type==='vault'?'#ffbf53':'#f0c57a';
     if(cfg.lights)pool(c,x,y-13,50+f*3,col,.36);
     c.translate(x,y-55+f*2);c.rotate(Math.PI/4);c.fillStyle=col;c.fillRect(-2,-2,4,4);c.strokeStyle=col;c.strokeRect(-4,-4,8,8);
   }
   c.restore();
 }
 const scene={atlas,last:0,frames:0,
   frame(ts){
     if(cfg.fps&&ts-this.last<1000/cfg.fps-.9)return false;
     this.ms=ts-this.last;this.last=ts;this.frames++;return true;
   },
   floor(c,t){
     if(!bgCanvas||!w.arena)return;
     if(key!==w.generation+cfg.profile||this.source!==bgCanvas||this.ready!==this.loaded()){
       key=w.generation+cfg.profile;this.source=bgCanvas;this.ready=this.loaded();cache=terrain(bgCanvas);
     }
     c.imageSmoothingEnabled=!cfg.pixel;c.drawImage(cache,0,0,w.w,w.h+56);
     c.save();c.translate(w.w/2-320,0);drawAnimTorches(t);c.restore();
   },
   loaded(){return [campaignCryptImage,campaignHauntedForestImage,campaignFrozenCastleImage,campaignFossilDesertImage,campaignVolcanicAbyssImage].filter(im=>im.naturalWidth).length},
   objects(c,t){return w.props.filter(o=>!o.dead&&cam.visible(o)).map(o=>({y:o.y,fn:()=>drawProp(c,o,t)}))},
   under(c,t){
     const tint=colors[w.arena];
     if(cfg.lights&&w.quality[0]){
       for(const pl of campaignSharedPlayers())pool(c,pl.x,pl.y,111,MXAnimation.colors[pl.classId],.185);
       for(const o of w.props)if(!o.dead&&o.type==='torch'&&cam.visible(o,128))pool(c,o.x,o.y,110,'#e17935',.20);
       let limit=w.quality[0];
       for(const p of projs){
         if(!limit)break;if(!cam.visible(p))continue;
         const el=fx.element(p.owner,p.weapon);
         pool(c,p.x,p.y,52,fx.color[el]||'#ffaa67',cfg.bloom?.45:.24);limit--;
       }
     }
     if(cfg.particles){
       c.save();c.fillStyle='#ffe4ab';
       for(let i=0;i<80*w.quality[2];i++){
         const x=(i*271.62+t*.006)%w.w,y=w.h-(i*93.716+t*.009)%w.h;
         c.globalAlpha=.32+.29*Math.sin(i+t*.002);c.fillRect(x,y,i%7?1:2,1.5);
       }c.restore();
     }
     for(const z of w.zones){
       if(!cam.visible(z)||(!z.hot&&!z.warning)||campaignEvents.isActive())continue;
       oval(c,z.x,z.y,39,39,z.hot?'#f5673e75':'#c844393a',z.hot?'#ffe6a2':'#ff8857');
       if(z.warning)oval(c,z.x,z.y,38*((w.elapsed+z.phase)%6.8-4.35)/1.6,38*((w.elapsed+z.phase)%6.8-4.35)/1.6,null,'#ffcc88');
       if(z.hot)seal(c,z.x,z.y,34,'#fff6c7');
     }
     for(const f of fx.floors)oval(c,f.x,f.y,47,47,'#ef69314a','#ff9c53');
     for(const p of MXRun.deaths){
       const e=p.e,k=p.ttl/.34;c.save();c.globalAlpha=k;
       if(e.isSpecter||e.isFlyer||e.isKamikaze){pool(c,e.x,e.y,28*k,tint,k*.5)}
       else{c.translate(e.x,e.y+e.radius);c.rotate((1-k)*(e.hasShield?.65:1.3));c.translate(-e.x,-e.y-e.radius);e._drawSprite(t,e.frameIdx,e.dir==='right',e.scale)}
       c.restore();
     }
   },
   enemy(c,e,t){
     if(e._emergeUntil>w.elapsed){
       c.save();const rise=(e._emergeUntil-w.elapsed)/.43;
       c.beginPath();c.rect(e.x-40,e.y-64,80,76);c.clip();c.translate(0,32*rise);
       e.draw(t);c.restore();oval(c,e.x,e.y+10,17,4,'#0a081599','#f3ce83');return;
     }
     if(cfg.shadows&&w.quality[1]===2&&enemies.length<140)oval(c,e.x+5,e.y+e.radius,1.2*e.radius,e.radius*.45,'#0501106c');
     if(e._rvImpact+.11>w.elapsed&&!cfg.motion){c.save();c.translate(0,-1.6);e.draw(t);c.restore()}else e.draw(t);
     if(e.isElite)seal(c,e.x,e.y+8,19,'#e6b75d');
   },
   over(c,t){
     if(cfg.bloom&&w.quality[3]&&cfg.lights){
       for(const pl of campaignSharedPlayers())if(pl.isCasting)pool(c,pl.x,pl.y-8,41,MXAnimation.colors[pl.classId],.19);
     }
     for(const ring of fx.rings){
       const f=Math.min(1,ring.life/.35),r=(1-f*.8)*ring.r;
       c.save();c.globalAlpha=f;oval(c,ring.x,ring.y,r,r*.71,null,ring.col);c.restore();
     }
     if(bossMajor&&bossMajor._rvGuard){
       const b=bossMajor;c.fillStyle='#291828';c.fillRect(b.x-24,b.y+b.radius+2,48,3);c.fillStyle='#e3b672';c.fillRect(b.x-24,b.y+b.radius+2,48*b._rvGuard,3);
     }
     if(g.MXLab)MXLab.overlay(c);
   },
   hud(c,t){
     const unsafe=campaignSharedPlayers().map(p=>cam.screen(p)).some(p=>p.x>498&&p.y>352);
     const x=unsafe?15:540,y=unsafe?48:382,b=w.bounds,k=84/w.w,h=w.h*k;
     c.save();
     c.fillStyle='#090c17c4';c.fillRect(x-3,y-3,90,h+6);c.strokeStyle='#967a50';c.lineWidth=.7;c.strokeRect(x-3,y-3,90,h+6);
     c.fillStyle='#39415287';c.fillRect(x+b.l*k,y+b.t*k,(b.r-b.l)*k,(b.b-b.t)*k);
     c.strokeStyle='#cdc2a194';c.strokeRect(x+cam.x*k,y+cam.y*k,640*k/cam.z,480*k/cam.z);
     function dot(p,col,r){
       if(!p||p.dead)return;
       c.fillStyle=col;c.fillRect(x+p.x*k-r/2,y+p.y*k-r/2,r,r);
     }
     for(const o of w.props)if(o.type!=='torch'&&o.type!=='ruin')dot(o,o.type==='shrine'?'#64ffaf':'#fac871',3);
     for(const o of campaignObjectives.getTodosAlvos())dot(o,'#edd3ff',4);
     dot(campaignEvents.getNode(),'#ffe39c',4);
     dot(bossMajor||petBoss,'#ff5d47',5);dot(player,'#ffffff',3);dot(player2,'#62cfff',3);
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
