// Pixel pose sheets generated lazily, one frame per key. Render in foot space.
// Necklines and chest panels are sampled from each class's own atlas.
// Legs, sleeves, hands, cape and tools have separate hand-authored coordinates.
(function(g){
 'use strict';
 const {round:R,sin,cos,PI,abs,max,min}=Math;
 const ink='#0b0715',gold='#edb361',light='#fff3bd';
 const styles={
   // neck height, side neckline, cloth shadow, fold, trim, plate, highlight
   mage:[18,18,'#25123e','#54257e','#bb71fb','#6b3a9f','#f0b5ff'],
   warrior:[23,24,'#421122','#882235','#ff6532','#364159','#b4cde2'],
   archer:[19,20,'#102435','#245638','#77ce62','#71412f','#d7a254'],
   necromancer:[18,19,'#0c1425','#143a4d','#42dcac','#372d52','#bb92dd'],
   viking:[24,24,'#381722','#73321e','#f87b2b','#48334d','#9db0c4']
 };
 // torso lead, compression, stride, rear foot lift, forearm reach,
 // raised elbow, cape lift and head nod, in native pixels
 const poses={
   dash:[[1,3,1,0,1,0,0,0],[5,5,4,2,2,3,4,1],[9,3,8,6,5,4,8,1],[10,2,10,8,7,5,11,2],[9,2,9,9,6,6,12,2],[7,4,8,6,4,5,12,1],[5,5,6,3,3,4,11,1]],
   land:[[4,6,5,1,3,2,9,1],[3,8,5,0,4,1,7,2],[2,7,4,0,3,0,5,2],[1,4,3,0,2,0,2,1],[0,2,2,0,1,0,1,0],[0,0,1,0,0,0,0,0]],
   hurt:[[-1,1,0,0,1,2,0,0],[-5,0,1,2,3,6,1,-2],[-6,1,2,3,5,8,2,-2],[-4,3,2,1,4,7,3,-1],[-2,4,2,0,3,5,2,1],[0,2,1,0,1,2,1,1],[0,1,0,0,0,1,0,0]],
   prepare:[[0,0,0,0,0,0,0,0],[0,1,1,0,1,2,1,0],[-1,2,2,0,3,4,1,1],[-2,3,3,0,4,7,2,1],[-2,3,3,0,6,9,3,0],[-1,2,3,0,7,10,4,-1]],
   recover:[[4,3,3,1,7,4,5,1],[3,3,3,0,6,4,4,1],[2,2,2,0,5,3,3,0],[1,1,2,0,3,2,2,0],[0,0,1,0,1,1,1,0],[0,0,0,0,0,0,0,0]],
   fall:[[-2,1,1,0,3,4,1,-1],[-3,3,2,0,4,6,2,-2],[-1,6,3,0,3,4,3,0],[1,9,3,0,3,2,2,1],[3,10,4,0,3,0,1,2],[5,12,4,0,4,-1,0,2],[6,13,5,0,5,-2,0,3]]
 };
 const cache=new Map();
 const durations={dash:.14,land:.18,hurt:.16,prepare:.135,recover:.115,fall:.38};
 function pixel(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(R(x),R(y),w,h)}
 function stroke(c,x,y,u,v,w,col){
   const n=max(1,R(max(abs(u-x),abs(v-y)))),r=w>>1;
   for(let i=0;i<=n;i++)pixel(c,x-r+(u-x)*i/n,y-r+(v-y)*i/n,w,w,col);
 }
 function segment(c,x,y,u,v,w,base,edge){
   stroke(c,x,y,u,v,w+2,ink);stroke(c,x,y,u,v,w,base);
   stroke(c,x-1,y-1,u-1,v-1,1,edge);
 }
 function drawTool(c,id,x,y,k,up,col){
   const sign=up?-1:1;
   if(id==='archer'){
     for(const s of [-1,1]){
       segment(c,x,y,x+2,y+s*7,2,'#864732',gold);
       segment(c,x+2,y+s*7,x+5,y+s*11,1,gold,light);
       stroke(c,x+5,y+s*11,x+5+k*8,y,1,light);
     }
     stroke(c,x-5,y,x+6+k*8,y,1,'#fff5db');pixel(c,x-7,y-1,3,3,'#aaff86');
   }else if(id==='mage'||id==='necromancer'){
     const a=R(2+k*3);
     for(let i=-a;i<=a;i++){
       const b=a-abs(i);
       pixel(c,x-b,y-5+i,b*2+1,1,col);if(b)pixel(c,x-b,y-5+i,1,1,light);
     }
     pixel(c,x-1,y-7,2,4,'#fff8fe');
   }else{
     const axe=id==='viking',dx=sign*(axe?1:-1)*(4-9*k),v=y-9-8*k;
     segment(c,x,y+4,x+dx,v,2,'#99502c',gold);
     if(axe){
       for(let i=-6;i<=6;i++){
         const h=4+R(i*i*.11);
         pixel(c,x+dx+i,v+3-h*.5,1,h,ink);pixel(c,x+dx+i,v+4-h*.5,1,h-2,i<0?'#e1efff':'#899db3');
       }
     }else{
       segment(c,x-4,y-3,x+4,y-3,1,'#eb8b42',gold);
       segment(c,x,y-5,x+dx,v-3,3,'#dd6131',light);
       stroke(c,x+1,y-6,x+dx+1,v-2,1,'#fff39a');
     }
   }
 }
 function frame(id,dir,state,i,image,spec){
   const key=[id,dir,state,i].join('/');
   if(cache.has(key))return cache.get(key);
   const cv=document.createElement('canvas');cv.width=96;cv.height=80;
   const c=cv.getContext('2d');c.translate(48,68);c.imageSmoothingEnabled=false;
   const side=dir==='side',up=dir==='up',run=state==='dash',hurt=state==='hurt';
   const [front,profile,dark,cloth,trim,metal,shine]=styles[id];
   const [lead,drop,stride,kick,reach,raise,wind,nod]=poses[state][i];
   const n=side?profile:front,torso=side?-lead:0,neck=-n+drop+(side?0:up?-1:1)*R(lead*.15);
   const hip=side?-R(lead*.32):0,belt=-11+R(drop*.65),guard=state==='prepare'||state==='recover';
   const power=reach/7,scarf=side?[1]:[-1,1];
   for(const s of scarf)for(let pass=0;pass<2;pass++){
     for(let j=0;j<21;j++){
       const t=j/20,h=R(4+3*t),dx=side?(5+18*t+wind*t*.7):s*(5+10*t+stride*.22);
       const x=torso+dx-h/2,y=neck+(n-4-drop*.75)*t-wind*t*(side?1.2:.65)+2*sin(i*.6-j*.28);
       if(!pass){pixel(c,x-1,y-1,h+2,5,ink);continue}
       pixel(c,x,y,h,3,t>.8?dark:cloth);
       pixel(c,x+(s===1?h-2:0),y,2,2,trim);
       if(j===19)pixel(c,x,y,h,1,gold);
     }
   }
   for(const s of [1,-1]){
     const end=side?s*(3+stride):s*(6+stride*.42),foot=-(s>0?kick:run?R(kick*.47):0);
     const knee=(hip+end)*.5+(side?-3-drop*.2:s*(1+drop*.25)),y=(belt+foot)*.5-1;
     segment(c,hip+s*3,belt,knee,y,4,dark,cloth);
     segment(c,knee,y,end,foot-2,4,metal,shine);
     pixel(c,end-(side?5:3),foot-3,7,4,ink);pixel(c,end-(side?4:2),foot-2,5,2,metal);
     pixel(c,end-(side?4:2),foot-2,3,1,shine);pixel(c,knee-2,y-2,4,1,gold);
   }
   // Near and far arms can cross over or behind the chest independently.
   function arm(s){
     const near=s===-1,x=torso+s*(side?3:7),y=neck+2;
     let ex=x+s*3,ey=y+4,wx=ex+s,wy=ey+3-raise;
     if(side){
       ex=x+(near?1:-3)+(run&&near?6:0);ey=y+3-raise*.3;
       wx=near?(run?ex+4:torso-7-reach):torso-7-reach*.67;
       if(hurt){wx=x+s*5;wy=y+2-raise*.7;}
     }else if(guard){wx=x+s*(3+reach*.55);wy=y+6-raise;}
     if(id==='archer'&&guard&&!near){wx=torso+reach*.6;wy=neck+2;}
     if(id==='necromancer'&&guard){wy-=raise*.45;wx+=s*2;}
     if(state==='fall'||state==='land')wy=min(-2,wy);
     segment(c,x,y,ex,ey,5,metal,shine);segment(c,ex,ey,wx,wy,4,cloth,trim);
     pixel(c,wx-3,wy-2,6,5,ink);pixel(c,wx-2,wy-1,4,3,metal);
     pixel(c,wx-2,wy-1,4,1,gold);pixel(c,x-2,y-2,5,2,shine);
     if(guard&&(near||id==='necromancer'))drawTool(c,id,wx,wy,power,up,trim);
   }
   if(side||up)arm(1);
   if(up)arm(-1);
   const size=spec.cell,top=spec.clips[dir+'_idle'].row*size;
   const chestW=side?12:16;
   pixel(c,hip-chestW/2,belt-7,chestW,9,ink);
   c.drawImage(image,(size-chestW)/2,top+spec.feet-n-1,chestW,n-8,torso-chestW/2,neck-1,chestW,max(6,belt-neck+3));
   pixel(c,hip-chestW/2,belt-1,chestW,3,dark);pixel(c,hip-chestW/2,belt-1,chestW,1,gold);
   pixel(c,hip-2,belt-2,4,4,gold);pixel(c,hip-1,belt-1,2,2,trim);
   if(!side&&!up)arm(1);
   if(!up)arm(-1);
   // Preserve the face through every transition, including a mirrored dash.
   const headW=id==='mage'?36:28,h=spec.feet-n+1;
   c.drawImage(image,(size-headW)/2,top,headW,h,torso-headW/2+(side?-nod:0),neck-h+1+nod,headW,h);
   if(id==='warrior')for(let j=0;j<13;j++){
     const x=torso+j-1,y=neck-18+nod+sin(i*.7-j*.4)*1.4+j*(.27-wind*.025);
     pixel(c,x,y,2,4,'#871634');pixel(c,x,y,2,1,'#ff7040');
   }
   cache.set(key,cv);return cv;
 }
 function draw(c,p,q,dir,image,spec){
   let state=q.state,age=q.age||0;
   if(state!=='dash'&&state!=='hurt'&&state!=='fall'){
     if(q.land>0){state='land';age=.18-q.land;}
     else if(p.isCasting)return false;
     else if(q.recover>0){state='recover';age=.115-q.recover;}
     else if(q.prepare>0){state='prepare';age=q.prepare;}
   }
   if(!poses[state])return false;
   const count=poses[state].length,i=min(count-1,max(0,Math.floor(count*age/durations[state])));
   c.drawImage(frame(p.classId,dir,state,i,image,spec),-48,-68);
   return true;
 }
 g.MXPoses={draw,durations};
})(globalThis);
