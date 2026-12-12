// Hand-animated pixel details live in foot space. No simulation positions are changed.
(function(g){
 'use strict';
 const {sin,cos,PI,abs:A,floor:F,round:R,min,max}=Math;
 const sat=x=>max(0,min(1,x)),ink='#160d20',ivory='#ffedb2';
 function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(R(x),R(y),w,h)}
 function line(c,x,y,u,v,width,col){
   const n=max(1,R(max(A(x-u),A(y-v))));
   for(let i=0;i<=n;i++)box(c,x+(u-x)*i/n,y+(v-y)*i/n,width,width,col);
 }
 function glint(c,x,y,r,col){
   box(c,x-r,y,r*2+1,1,col);box(c,x,y-r,1,r*2+1,col);box(c,x,y,1,1,'#ffffdd');
 }
 function jewel(c,x,y,k,col){
   for(let j=-k;j<=k;j++){
     const a=F((k-A(j))*.7);
     box(c,x-a,y+j,a*2+1,1,col);
     if(a>0)box(c,x-a,y+j,1,1,'#fff5c8');
   }
 }
 function skull(c,x,y,f,col){
   box(c,x-4,y-3,9,6,ink);box(c,x-3,y-4,7,7,col);
   box(c,x-2,y+2,5,2+R(sin(f)*1.4),col);
   box(c,x-3,y-1,2,2,ink);box(c,x+1,y-1,2,2,ink);box(c,x-1,y+1,1,1,ink);
   box(c,x-2,y-4,4,1,'#e7ffee');
 }
 function plume(c,x,y,t,flight,col,tip){
   for(let j=0;j<15;j++){
     const h=R(y-j*.23+sin(t-j*.26)*j*.19+j*j*.025*(1-flight));
     box(c,x+j,h-1,2,5-F(j/5),ink);box(c,x+j,h,2,3-F(j/5),col);
     if(j<12)box(c,x+j,h,1,1,tip);
   }
 }
 // Class silhouettes and idle gestures, from small independent joints.
 function accessory(c,id,f,side,power,walk,col){
   const d=sin(f),x=21+2*d+power*4,y=-27+sin(f*1.6)*2-power*6;
   if(id==='mage'){
     // Floating spellbook: hinge, binding, leaves and a page turning over the spine.
     for(const s of [-1,1]){
       for(let j=0;j<7;j++){
         const u=x+s*j,v=y-j*(.22+power*.18);
         box(c,u,v,1,7,ink);box(c,u,v+1,1,4,j===0?'#a47457':ivory);box(c,u,v+5,1,1,'#9d498a');
         if(j>1&&j<6)box(c,u,v+2,1,1,'#c78663');
       }
     }
     const a=PI*sat((f%8-4)*.63+power);
     line(c,x,y,x+cos(a)*6,y-sin(a)*6-1,1,'#fffbe1');
     box(c,x-2,y+5,2,4,'#cc394c');
     if(power>.25)glint(c,x,y-6,3,col);
   }else if(id==='warrior'){
     plume(c,1,-42,f*2,walk?1:power,'#b12a35','#ff8651');
     if(d>.76)glint(c,side?-5:3,-32,R((d-.76)*15),ivory);
   }else if(id==='viking'){
     // Two hanging cords with weight at the ends, rising on the upswing.
     for(const s of [-1,1]){
       const anchor=side?s*5:s*10;
       const u=anchor+s*(1+3*power+2*sin(f*2+s))+(walk&&side?3:0),v=-11-(walk?3:0)-6*power;
       line(c,anchor,-22,u,v,3,ink);
       line(c,anchor,-22,u,v,2,'#b05226');line(c,anchor,-22,u,v,1,'#ef9934');
       jewel(c,u,v,3,'#ffb344');
     }
   }else if(id==='archer'){
     // An articulated falcon takes off from the quiver.
     const u=x+sin(f*1.3)*3,v=y-7+sin(f*2)*2;
     for(const s of [-1,1]){
       const a=sin(f*5)*5,el=u+s*4;
       line(c,u,v,el,v+a-1,2,'#235347');line(c,el,v+a-1,u+s*8,v+a+cos(f*5)*4,1,'#b3f7b1');
       line(c,u,v,el,v+a,1,'#51b390');
     }
     box(c,u-2,v-1,4,5,'#13433d');box(c,u-2,v-2,3,3,ivory);box(c,u-3,v,2,1,'#e07d32');box(c,u-2,v-1,1,1,ink);
   }else if(id==='necromancer'){
     for(let j=0;j<9;j++)box(c,x-1+sin(f*3-j*.66)*2,y+j,3-F(j/4),2,'#38dca296');
     skull(c,x,y,f*4,col);
   }
 }
 function action(c,id,u,a,col){
   const k=sin(u*PI),r=22+u*13;
   c.save();c.translate(0,-19);c.rotate(a);
   if(id==='warrior'||id==='viking'){
     const full=id==='viking',theta=(1-(1-u)**2)*(full?6.28:2.8)-1.5;
     for(let i=0;i<20;i++){
       const z=theta-i*(full ? .12 : .07),w=1+R(k*(1-i/20)*3);
       c.globalAlpha=k*(1-i/22);
       box(c,cos(z)*r,sin(z)*r,w,w,i>5?col:'#fff5cb');
       if(full&&i<13)box(c,-cos(z)*r,-sin(z)*r,2,2,'#ff9a38');
     }
   }else if(id==='archer'){
     for(const s of [-1,1]){
       line(c,13+u*17,s*(6+u*5),19+u*19,s*(3+u*4),1,col);
       line(c,20+u*17,s*5,25+u*19,s*2,1,ivory);
     }
   }else{
     const nec=id==='necromancer';
     for(let i=0;i<8;i++){
       const z=i*PI/4+u*PI*(nec?-1:1),b=r+sin(z*4)*3;
       const x=nec?cos(z)*b:20+cos(z)*10*k,y=sin(z)*(nec?b*.7:12*k);
       jewel(c,x,y,1+R(k*2),col);
     }
   }
   c.restore();
 }
 function hero(c,p,q,ms,dir,flip,progress,sheet,spec,clip,frame){
   const {cell:size,feet}=spec,id=p.classId,col=g.MXAnimation.colors[id],cfg=g.MXWorld.cfg;
   const sx=frame*size,sy=clip.row*size,dx=-size/2;
   if(cfg.motion||p.frozen){
     c.drawImage(sheet,sx,sy,size,size,dx,-feet,size,size);
     if(!p.frozen)accessory(c,id,0,dir==='side',0,false,col);
     return;
   }
   const age=q.age||0,walk=q.state==='walk',dash=q.state==='dash',hurt=q.state==='hurt';
   const f=ms*.003+(p.idx||0)*1.78,d=dir==='side',power=p.isCasting?sin(PI*progress):0;
   const hit=hurt?sin(PI*sat(age/.16)):0;
   const settle=q.land>0?sin(PI*q.land/.18):0;
   const recoil=p.isCasting?sin(progress*2*PI)*power:0;
   const aim=p.lastAngle??(d?PI:dir==='up'?-PI/2:PI/2);
   const face=flip?-1:1;
   const n=(p._dashVx||0)*face,m=p._dashVy||0,len=Math.hypot(n,m)||1;
   if(dash){
     for(const s of [-1,1])for(let j=0;j<12;j++){
       const x=(-n*j*3-m*11*s)/len,y=(-m*j*3+n*11*s)/len;
       box(c,x,y-15+sin(j*.5+age*28)*3,4-F(j/4),2,j<5?ivory:col);
     }
   }
   if(cfg.particles&&(settle>0||walk)){
     for(let i=0;i<4;i++){
       const u=settle||((age*3+i*.23)%1);
       c.globalAlpha=.63*(1-u*.6);
       box(c,(i%2?1:-1)*(7+u*(settle?16:6)),2-u*(i+1),i%2+1,2,settle?col:'#c9b298');
     }
     c.globalAlpha=1;
   }
   if(g.MXPoses.draw(c,p,q,dir,sheet,spec)){
     if(q.state!=='fall'&&id!=='warrior'&&id!=='viking')accessory(c,id,f,d,dash?1:power,walk,col);
     if(hit>.15)for(const s of [-1,1])glint(c,s*(12+hit*5),-20-12*hit,2,ivory);
     return;
   }
   // Idle and walking keep foot contact while the shoulders breathe.
   c.save();
   c.translate(R(face*recoil*2*cos(aim)),0);
   c.rotate(d?-.10*power:0);
   const drop=R(walk?0:sin(f)*.88);
   if(!p.isCasting){
     const joint=feet-11;
     c.drawImage(sheet,sx,sy+joint,size,size-joint,dx,-11,size,size-joint);
     c.drawImage(sheet,sx,sy,size,joint+1,dx,-feet+drop,size,joint+1+max(0,-drop));
   }else c.drawImage(sheet,sx,sy,size,size,dx,-feet,size,size);
   c.translate(0,drop);
   accessory(c,id,f,d,power,walk,col);
   if(p.isCasting)action(c,id,progress,flip?PI-aim:aim,col);
   c.restore();
 }
 function fallen(c,p,q){
   if(!q||q.age>.56||g.MXWorld.cfg.motion)return;
   const k=sat(q.age/.56),id=p.classId;
   c.save();c.globalAlpha=1-k*k;c.translate(R(p.x),R(p.y+13));
   for(let i=0;i<9;i++)box(c,sin(i*5)*k*21,-k*(21+i*5),2,3,g.MXAnimation.colors[id]);
   g.MXAnimation.draw(c,{classId:id,x:0},0,{state:'fall',frame:0,age:q.age},0,false,'down',0);
   c.restore();
 }
 // Normal creatures. The feet are the origin for the silhouettes. Keep
 // the world shadow, hit points and freeze overlay outside these transforms.
 const offsets=new WeakMap(),contacts=new WeakMap();
 function contact(e,pl){
   const now=g.MXWorld.elapsed;
   if(!e.isScorpion&&!e.isSpecter&&e.type!=='skeleton'&&e.type!=='spider')return;
   if((contacts.get(e)?.end||0)<now)contacts.set(e,{end:now+.42,a:Math.atan2(pl.y-e.y,pl.x-e.x)});
 }
 function legs(c,r,f,k){
   for(const s of [-1,1]){
     const v=sin(f+s*2),a=s*r*(1.34+.17*v),b=-r*(1.6+k+.2*v);
     const x=s*r*(1.68+.14*v+.2*k),y=-r*(.22+max(0,v)*.4+k*.85);
     for(let j=0;j<2;j++){
       const col=j?'#85426a':'#190f25',size=j?1:3;
       line(c,s*r*.6,-r,a,b,size,col);line(c,a,b,x,y,size,col);
     }
     box(c,a-1,b,3,2,'#e2a374');
   }
 }
 function monster(c,e,t,fi,fl,sc){
   const w=g.MXWorld,cfg=w.cfg,draw=()=>e._drawSprite(t,fi,fl,sc);
   if(cfg.motion||e.frozen)return draw();
   if(!offsets.has(e))offsets.set(e,(e.x*1.34+e.y*.092)%6.28);
   const f=t*.005+offsets.get(e),r=e.radius,id=e.type,foot=e.y+r,now=w.elapsed;
   const touch=contacts.get(e),sting=touch?sat((touch.end-now)/.42):0;
   const dur=g.InimigosNormais?.duracaoGolpe(id)||520;
   const u=e.golpeAnim>0?sat(1-e.golpeAnim/dur):0,k=sin(u*PI)+sin(sting*PI);
   const impact=sin(sat(1-(now-(e._rvImpact??-1))/.16)*PI);
   const aim=e.dir==='right'?1:e.dir==='left'?-1:0;
   const light=e.isFlyer||e.isSpecter||e.isKamikaze;
   const lunge=sin(PI*2*u)*-3*k+sin(sting*PI)*3;
   const sink=e.isWolf&&e.wolfState==='idle'?sat((e.wolfAimTimer-530)/470)*4:0;
   const detail=cfg.particles&&w.quality[2]>.3;
   c.save();c.translate(R(e.x),R(foot));
   c.translate(R(aim*(lunge-impact*2)),R(sink+(light?-3+sin(f*1.5)*3:sin(f)*.83)-impact*2));
   c.rotate((aim||1)*(.12*impact+.075*lunge/3+(id==='ice_zombie'?sin(f)*.075:0)));
   if(e.isScorpion){
     // Five linked tail segments curl forward to deliver the sting on contact.
     const a=touch?.a??(fl?0:PI);
     let x=0,y=-7;
     for(let i=0;i<6;i++){
       const angle=-2.65+i*.48+sin(f+i*.6)*.22+sin(sting*PI)*.39;
       const nx=x+cos(angle)*5*(cos(a)<0?-1:1),ny=y+sin(angle)*5+sin(a)*sin(sting*PI)*2;
       line(c,x,y,nx,ny,4,ink);line(c,x,y,nx,ny,2,i%2?'#835089':'#522d58');x=nx;y=ny;
     }
     jewel(c,x,y,4,'#a0e054');
   }else if(id==='spider'||id==='spitting_spider'){
     legs(c,r*.93,f*2.7,k*.57);
   }else if(e.isEnt){
     for(const s of [-1,1]){
       let x=s*8,y=-14;
       for(let i=0;i<5;i++){
         const u=x+s*(5+i),v=y+sin(f+i*.9)*3-4*k+2;
         line(c,x,y,u,v,3,'#291921');line(c,x,y,u,v,1,'#926941');
         box(c,u,v-3,3,4,'#74b258');x=u;y=v;
       }
     }
   }else if(e.isSpecter){
     for(let i=0;i<3;i++)for(let j=0;j<9;j++){
       const x=sin(f*1.5-j*.45+i)*7+(i-1)*(6+k*8);
       box(c,x,-17+j*2,4-F(j/3),3,j<6?'#8ad4faad':'#70bfe176');
     }
   }else if(id==='runner_goblin'||id==='goblin'||id==='skeleton'){
     c.save();c.scale(fl?-1:1,1);plume(c,2,-r*1.5,f*3,1,id==='skeleton'?'#3f4574':'#9f3732',ivory);c.restore();
   }
   c.save();c.translate(-R(e.x),-R(foot));draw();c.restore();
   if(sting>0)grasp(c,id,touch.a,r,sting);
   if(e.hasShield||id==='orc'){
     if(sin(f)>.84||impact>0)glint(c,(fl?-1:1)*r*.75,-r+sin(f*2)*5,3,'#d6f6ff');
   }else if(id==='archer_skeleton'||id==='cultist'){
     const charge=u>0?sat(u*1.55):0;
     if(u>0&&u<.73){
       const s=aim||1,y=-r*1.65;
       if(e.isArcher){
         const x=s*(r+4);line(c,x,y-8,x-s*charge*7,y,1,ivory);line(c,x,y+8,x-s*charge*7,y,1,ivory);
         glint(c,x+s*5,y,1+R(charge*3),ivory);
       }else for(let i=0;i<4;i++)jewel(c,cos(f+i*1.57)*12,y-7+sin(f+i*1.57)*6,2+R(charge*2),'#df6cff');
     }else if(!e.isArcher)jewel(c,13,-22+sin(f)*2,3,'#dc8cf4');
   }else if(e.isWolf||id==='snow_tiger'){
     if(sink>0)glint(c,(aim||1)*10,-r*1.25,R(sink),'#ffc75c');
     if(e.wolfState==='dashing'&&detail)for(let i=0;i<3;i++)box(c,-(aim||1)*(18+sin(f*4+i)*6),-4-i*6,9,1,'#ffc784b3');
   }else if(e.isBurrower){
     for(let i=0;i<9;i++)box(c,cos(f+i*.7)*(16+5*k),sin(f+i*.7)*4-k*(i%4)*3,3,2,'#e1ac6f');
   }else if(e.crystalSplit||e.iceTouch||id==='ice_golem'||id==='snow_zombie'){
     for(const s of [-1,1])jewel(c,s*r*.95,-r*(1.16+sin(f+s)*.31+k*.66),e.crystalSplit?5:3,'#62c8ff');
   }else if((e.isSpitter||e.isShroom||e.isFlyer||e.isKamikaze||id==='demon_knight')&&detail){
     const hue=e.isSpitter?'#9bee77':e.fuseTimer>0?'#fff198':'#ff7840';
     for(let i=0;i<5;i++){
       const z=(f*.53+i*.22)%1;
       box(c,cos(f+i*7)*(r*.87+k*5),-r*(1.15+z*1.35),2,1+R(2*k),hue);
     }
   }
   if(impact>0&&detail)glint(c,-(aim||1)*r,-r*1.62,2+R(impact*3),ivory);
   c.restore();
 }
 function death(c,e,k){
   const w=g.MXWorld;if(w.cfg.motion||!w.cfg.particles)return;
   const col=e.iceTouch||e.crystalSplit?'#8fedff':e.isSpecter||e.isCultist?'#cfa9ff':
     e.isFlyer||e.isKamikaze?'#ff9c42':e.isEnt||e.isSpitter?'#c1ef6c':'#f5c88a';
   const air=e.isSpecter||e.isFlyer||e.isKamikaze;
   for(let i=0;i<7;i++){
     const a=i*2.4,u=1-k;
     const y=air?-u*40:u*u*42-u*(36+i*2);
     box(c,e.x+cos(a)*u*24,e.y+y+sin(a)*7,1+R(2*k),1+R(k*3),col);
   }
 }
 // A crown, skull, articulated arms and loose ribs rebuild the king from
 // the feet up. Nothing in this choreography changes his invulnerability.
 function rise(c,b){
   const im=g.SkelKingSprites?.quadro('idle','down',0);
   if(!im)return false;
   const u=sat(1-b.resurrectAnim/1200);
   if(u>.91)return false;
   const lift=sat((u-.19)/.56),ease=lift*lift*(3-2*lift),a=R(18*ease);
   const y=R(-3-a-2*sin(lift*PI)),x=R(4*(1-ease));
   c.save();c.imageSmoothingEnabled=false;
   c.translate(R(b.x),R(b.y+b.radius*.82+3));c.scale(b.skingEscala,b.skingEscala);
   for(const s of [-1,1]){
     for(let j=0;j<13;j++){
       const xx=s*(j+2),h=max(1,R((a+3)*(1-j*.039)));
       box(c,xx,-h,2,h,ink);box(c,xx,-h+1,1,h-1,j%4?'#7d1124':'#be2932');
     }
     const foot=s*(10-4*ease);
     line(c,0,-a*.48,foot,-3,4,ink);line(c,0,-a*.48,foot,-3,2,'#564351');
     box(c,foot-2,-2,6,3,ink);box(c,foot-1,-2,3,1,'#c6c3ad');
     const elbow=s*(15-4*ease),wrist=s*(19-3*ease),v=R(-2-23*ease*ease);
     for(const [width,col] of [[4,ink],[2,'#a9917a'],[1,ivory]]){
       line(c,s*7,y+3,elbow,y+6,width,col);line(c,elbow,y+6,wrist,v,width,col);
     }
     for(let j=-1;j<2;j++)line(c,wrist+j,v,wrist+j*2,v-3,1,ivory);
     if(ease>.4)for(let j=0;j<3;j++)jewel(c,wrist+j*2-2,v-4+sin(u*24+j)*2,2,'#66ec9a');
   }
   box(c,-2,y,5,-y,'#352534');
   for(let j=0;j<4;j++){
     const k=sat((u-.08*j)/.35),w=7-j;
     box(c,-w,y+3+R(k*j*3),w*2,2,ink);box(c,-w+1,y+3+R(k*j*3),w*2-2,1,ivory);
   }
   box(c,x-8,y-12,16,5,ink);box(c,x-7,y-11,14,3,'#dfceae');
   box(c,x-5,y-12,9,1,ivory);c.drawImage(im,24,25,20,10,x-10,y-8,20,10);
   const crown=R(9*sin(PI*sat(u/.78)));
   c.drawImage(im,22,11,24,13,x-12,y-22-crown,24,13);
   c.restore();return true;
 }
 function arm(c,s,x,y,u,v,w,h,base,edge){
   for(const [size,col] of [[w+3,ink],[w,base],[2,edge]]){
     const d=size/2,edgeOffset=size===2&&w>4?R(w*.29):0;
     line(c,s*x-d,y-d-edgeOffset,u-d,v-d-edgeOffset,size,col);
     line(c,u-d,v-d-edgeOffset,h.x-d,h.y-d-edgeOffset,size,col);
   }
 }
 // Use the head, chest and boots only while a gesture replaces the arms.
 // The shoulder masks are in source pixels of the three 64px sheets.
 function core(c,b){
   let sheet,scale,feet,bands;
   if(b.type==='boss_frost'&&b.eruptionAnim>0&&!(b.shieldAnim>0)){
     sheet=g.IceGolemSprites;scale=b.golemEscala;feet=42;
     bands=[[8,28,19],[28,37,10],[37,46,8],[46,54,13]];
   }else if(b.type==='boss_balrog'&&(b.lavaAnim>0||b.roarTimer>0)){
     sheet=g.BalrogSprites;scale=b.balrogEscala;feet=29;
     bands=[[5,33,22],[33,39,11],[39,46,9],[46,55,14]];
   }else if(b.type==='boss_brute'&&b.rockWind>0){
     sheet=g.OrcSprites;scale=b.bruteEscala;feet=23;
     bands=[[8,35,22],[35,45,9],[45,55,14]];
   }else return false;
   const im=sheet?.quadro('idle','down',0);
   if(!im)return false;
   c.save();c.imageSmoothingEnabled=false;c.translate(R(b.x),R(b.y+feet));c.scale(scale,scale);
   for(const [top,end,w] of bands)c.drawImage(im,32-w,top,w*2,end-top,-w,top-53,w*2,end-top);
   c.restore();return true;
 }
 function special(c,b,t){
   const id=b.type,f=t*.006;
   if(id==='boss_aracne'&&(b.isConing||b.jumpState==='jumpWind'||b.jumpState==='landing')){
     const spit=b.isConing,k=spit?sin(PI*sat(b.coneDur/700)):b.jumpState==='landing'?-sat(b.jumpLandTimer/400):1-sat(b.jumpWindTimer/300);
     c.save();
     if(spit)c.rotate(b.coneAngle-PI/2);
     c.translate(0,-6);
     for(const s of [-1,1]){
       const tip={x:s*(21-13*k),y:23+16*k};
       arm(c,s,13,-7,s*(36+6*k),6-k*8,6,tip,'#642c71','#c47ad6');
       line(c,tip.x-2,tip.y,tip.x-s*5,tip.y+8,4,ink);
       line(c,tip.x-1,tip.y,tip.x-s*5,tip.y+7,2,ivory);
     }
     c.restore();
   }else if(id==='boss_frost'&&b.eruptionAnim>0&&!(b.shieldAnim>0)){
     const u=1-sat(b.eruptionAnim/2200),raise=sat(u*2.4)-sat((u-.55)*7)+sat((u-.84)*6)*.4;
     for(const s of [-1,1]){
       const p={x:s*R(48+raise*10),y:R(12-raise*81)};
       arm(c,s,26,-27,s*45,-12-raise*18,18,p,'#385696','#68bde5');
       jewel(c,s*45,-12-raise*18,11,'#63c4ee');
       jewel(c,s*30,-22,13,'#60b3ec');
       jewel(c,p.x,p.y,21,'#27568a');jewel(c,p.x,p.y,17,'#5ac9f5');
       for(let j=-1;j<=1;j++){
         jewel(c,p.x+8*j,p.y-3,7,'#b2f8fe');
         line(c,p.x+8*j,p.y+6,p.x+7*j,p.y+11,3,'#377ec7');
       }
     }
   }else if(id==='boss_sandworm'&&b.acidAnim>0){
     const prev=b.bodySegments[1],dx=prev?b.x-prev.x:1,dy=prev?b.y-prev.y:0;
     const vert=A(dy)>A(dx)*1.15,k=sin(PI*sat(1-b.acidAnim/620));
     c.save();c.translate(vert?0:dx>0?40:-40,vert?dy>0?14:-8:4);
     c.rotate(vert?(dy>0?PI/2:-PI/2):dx>0?0:PI);
     for(const s of [-1,1]){
       const y=s*(9+16*k);
       arm(c,1,-9,s*8,7,y,6,{x:21,y:y*.64},'#a0542a','#ffd380');
       line(c,20,y*.64,25,y*.25,3,ivory);
     }
     jewel(c,9,0,4+R(k*7),'#a0ea47');c.restore();
   }else if(id==='boss_balrog'&&(b.lavaAnim>0||b.roarTimer>0)){
     const k=sin(PI*sat(b.lavaAnim>0?b.lavaAnim/900:b.roarTimer/800));
     for(const s of [-1,1]){
       const p={x:s*(42+k*22),y:-11-54*k};
       arm(c,s,24,-39,s*(43+k*9),-22,16,p,'#542334','#ff6822');
       jewel(c,s*(43+k*9),-22,12,'#843331');
       jewel(c,s*(43+k*9),-22,7,'#ff782b');
       jewel(c,s*29,-33,12,'#692438');
       jewel(c,p.x,p.y,15,'#8c3020');jewel(c,p.x,p.y,10,'#fc7b18');
       for(let j=-1;j<=1;j++)line(c,p.x+j*5,p.y-3,p.x+j*9,p.y-11-5*k,3,ivory);
     }
   }else if(id==='boss_brute'&&b.rockWind>0){
     const k=1-sat(b.rockWind/650),y=R(5-103*k),x=R(sin(f)*4);
     for(const s of [-1,1]){
       const p={x:x+s*20,y:y+8};
       arm(c,s,16,-20,s*36,-2-55*k,11,p,'#58612c','#a19e4a');
       jewel(c,s*36,-2-55*k,9,'#8c8d8b');
       jewel(c,s*19,-14,10,'#6d6677');
       jewel(c,p.x,p.y,9,'#96a04c');
     }
     const rock=g.OrcSprites.pedra();
     if(rock){c.drawImage(rock,0,0,24,24,x-24,y-24,48,48);return}
     for(let j=-18;j<=18;j+=2){
       const w=R(23-A(j)*.6);
       box(c,x-w,y+j,w*2,3,ink);box(c,x-w+3,y+j,w*2-6,2,j<-12?'#c49068':j<2?'#815949':'#4f3540');
     }
     line(c,x-11,y-12,x+1,y,3,'#392739');line(c,x+1,y,x-3,y+9,3,'#392739');
   }
 }
 // The four contact-only species have no attack strip. Extend paired
 // pincers, forelegs or hands along the actual contact direction.
 function grasp(c,id,angle,r,amount){
   const k=sin(PI*(1-amount)**.67),ghost=id==='wind_specter',bone=id==='skeleton',claw=id==='obsidian_scorpion';
   const base=ghost?'#689fd1':bone?'#b19682':claw?'#6a4167':'#773f6f';
   const tip=ghost?'#b6faff':bone?ivory:claw?'#fc952e':'#cb77ce';
   c.save();c.translate(0,-r);c.rotate(angle);c.globalAlpha=min(1,k*3);
   for(const s of [-1,1]){
     const x=R(r*(.52+1.13*k)),y=s*R(r*(1.22-.76*k));
     const elbowX=bone?r*.32:claw?r*.87:r*.6,elbowY=s*(r+(ghost?-1:2));
     arm(c,1,0,s*r*.61,elbowX,elbowY,2,{x,y},base,tip);
     jewel(c,elbowX,elbowY,2,base);
     if(claw||id==='spider'){
       for(const j of [-1,1])line(c,x,y+j*2,x+5,y+j*(4-3*k),2,tip);
     }else for(let j=-1;j<=1;j++)line(c,x,y+j*2,x+5-A(j)*2,y+j*3-s*2,1,tip);
   }
   c.restore();
 }
 // Offset only the body during stance changes. Projectiles and attack markers
 // are drawn in world coordinates, outside the pose.
 function body(c,b,t,paint){
   const w=g.MXWorld;
   if(w.cfg.motion||b.frozen||b.jumpState==='jumping')return paint();
   if(b.type==='boss_skel_king'&&b.resurrectAnim>0&&rise(c,b))return true;
   const f=t*.004+(b.phase||0);
   const hit=sat((b.atkAnim||b.hitAnim||0)/540),stagger=b._rvBroken>w.elapsed;
   const wind=b.jumpState==='jumpWind'||b.leapState==='wind'||b.spinWarning||b.rockWind>0;
   const tilt=stagger ? .095 : wind?-.055:sin(hit*PI*2)*.11;
   const lift=b.type==='boss_sandworm'?sin(f)*4:b.type==='boss_aracne'?1.8*sin(f*2):sin(f)*1.75;
   const impact=sin(sat(1-(w.elapsed-(b._rvImpact??-1))/.16)*PI);
   const drop=stagger?6:wind?4:lift+impact*2;
   c.save();
   try{
     c.translate(b.x,b.y+b.radius);c.rotate((b.dir==='right'?1:-1)*tilt);
     c.scale(1,1-drop/(b.radius*2.5));c.translate(-b.x,-b.y-b.radius);
     const rendered=core(c,b)||paint();
     if(rendered){
       c.translate(b.x,b.y);
       special(c,b,t);
     }
     return rendered;
   }finally{c.restore()}
 }
 function boss(c,b,t){
   const w=g.MXWorld;
   if(w.cfg.motion||b.frozen||b.tamed||b.jumpState==='jumping'||b.leapState==='air')return;
   const f=t*.004+(b.phase||0),r=b.radius,id=b.type,fx=w.cfg.particles;
   const entry=sat((w.elapsed-(b._rvArrival??-2))/.85);
   c.save();c.translate(b.x,b.y);
   if(entry<1&&fx){
     c.globalAlpha=1-entry;
     for(let i=0;i<14;i++){
       const a=i*PI/7;
       jewel(c,cos(a)*(r+entry*56),r*.65+sin(a)*(r+entry*41)*.45-sin(entry*PI)*18,4,ivory);
     }
     c.globalAlpha=1;
   }
   if(id==='boss_skel_king'||id==='boss_skel'){
     const cast=b.summonAnim>0||b.resurrectAnim>0,spin=b.isSpinning||b.spinWarning;
     for(let i=0;i<3;i++){
       const a=(spin?f*2:f*.67)+i*PI*2/3,R0=spin?75:r*(cast?1.8:1.38);
       const x=cos(a)*R0,y=-27+sin(a)*22+sin(f+i)*5-(cast?20:0);
       if(fx)for(let j=0;j<7;j++)box(c,x+sin(a)*j*2,y+sin(f+j*.6)*3,3,2,'#b57bff94');
       skull(c,x,y,f*2,b.resurrected?'#ff998a':'#d4b6ff');
     }
   }else if(id==='boss_aracne'||b.constructor.name==='BossSpider'){
     const k=b.jumpState==='jumpWind'?1:b.isConing ? .8 : b.jumpState==='landing'?-.54:.12;
     c.save();c.translate(0,r*.62);legs(c,r*1.09,f*1.82,k);c.restore();
     if(b.isConing)for(let i=-2;i<=2;i++){
       const a=b.coneAngle+i*.23;
       line(c,0,0,cos(a)*64,sin(a)*64,1,'#edfab4');
     }
   }else if(id==='boss_frost'){
     // Shards orbit with the intact barrier, collapse into the fists on release.
     const k=b.shieldActive?1:sat((b.eruptionAnim||0)/1200);
     for(let i=0;i<8;i++){
       const a=i*PI/4+f*(b.blizzardActive?1.6:.49),x=cos(a)*(r+24*k),y=sin(a)*(r+10)-24;
       jewel(c,x,y,4+R(k*6),'#59cfff');
       if(fx)glint(c,x,y-6,2,'#cefaff');
     }
   }else if(id==='boss_sandworm'){
     const dive=b.diveState==='diving',k=(b.acidAnim||0)>0;
     for(let i=0;i<13;i++){
       const a=f+i*2.42,u=(.3*f+i*.32)%1;
       box(c,cos(a)*(r+12+u*8),r*.68+sin(a)*15-sin(u*PI)*(dive?32:11),5,3,'#df9155');
       if(k&&fx)jewel(c,cos(a)*39,-u*76,3,'#bdff65');
     }
   }else if(id==='boss_balrog'){
     // Spars pivot at the shoulders. The membrane trails their leading edge.
     const flare=b.phase2||b.lavaAnim>0||b.roarTimer>0;
     for(const s of [-1,1]){
       const lift=sin(f*1.7)*11+(flare?16:0),k=flare?1.12:1;
       const joint=s*44,tip=s*85*k,top=-74-lift;
       c.save();
       c.translate(0,-8);
       for(let x=0;x<36;x++){
         const u=x/35,xx=s*(9+u*(A(tip)-9)),strut=sin(u*PI);
         const start=-17+(top+17)*u-18*strut;
         const end=-13+sin(u*PI)*16+u*(top+37)-12*A(sin(PI*u*3))+.3*lift*strut;
         if(end<=start)continue;
         box(c,xx,start,3,R(end-start),u>.74?'#af3028':'#792339');
         box(c,xx,start,3,4,'#eb5624');
         box(c,xx,end-3,3,3,'#fe8629');
       }
       line(c,s*8,-16,joint,-49-lift*.58,5,'#50172b');
       for(let i=0;i<4;i++){
         const a=i/3,x=tip*(1-a*.64),y=top+(a===0?0:24+32*a)-sin(a*3)*10;
         line(c,joint,-49-lift*.58,x,y,4,'#511527');
         line(c,joint,-49-lift*.58,x,y,1,'#ff7723');
         for(let j=0;j<7;j++)box(c,x+j*s+sin(j+f*3)*2,y-j*2,5-F(j*.5),4,j<4?'#ff5920':'#ffcb34');
       }
       c.restore();
     }
   }else if(id==='boss_brute'||id==='boss_orc'){
     const wind=b.leapState==='wind'||b.rockWind>0||b.isCharging;
     for(const s of [-1,1]){
       for(let j=0;j<16;j++){
         const x=s*(r*.72+j*2),y=-r+sin(f*2-j*.36)*j*.37+(wind?-1.9:.67)*j;
         box(c,x,y,3,12-F(j*.66),b.enraged?'#ff632a':'#a33237');box(c,x,y,3,2,ivory);
       }
       if(wind||b.impactTimer>0)for(let i=0;i<6;i++)jewel(c,s*(r+i*6),r*.6-A(sin(f+i))*14,4,'#c88760');
     }
   }else if(id==='boss_pet'){
     const k=b.specialAnim>0?1-b.specialAnim/700:0;
     for(let i=0;i<6;i++)jewel(c,cos(f+i*PI/3)*(r+24*k),sin(f+i*PI/3)*26-34*k,5+R(k*4),b.def.color);
   }
   c.restore();
 }
 function companion(c,x,y,ms,attack,col='#90ffbd'){
   const cfg=g.MXWorld.cfg;if(cfg.motion||!cfg.particles)return;
   const t=ms*.006;
   for(let j=0;j<3;j++){
     const f=t+j*2.094,r=attack?19:12;
     glint(c,x+cos(f)*r,y+sin(f)*6-(attack?9:1),attack?2:1,col);
   }
 }
 g.MXActors={hero,fallen,monster,contact,death,body,boss,companion};
})(globalThis);
