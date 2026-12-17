// As travessias. Matrizes de pixels inteiros e ruído determinístico, sem fontes ou texturas externas.
// node scripts/build-crossings.cjs [--panoramas] [--desert|--twilight]
const sharp=require('sharp'),fs=require('node:fs'),path=require('node:path');
const dest=path.join(__dirname,'../assets/crossings');
fs.mkdirSync(dest,{recursive:true});
const wide=process.argv.includes('--panoramas'),headroom=wide?126:0;
let offset=0;
const W=wide?2688:704,H=wide?320:396,{sin,cos,floor,abs,round,min,max,sqrt,PI}=Math;
let data,seed,chapter;
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const r=(a,b)=>floor(a+random()*(b+1-a)),choose=arr=>arr[floor(random()*arr.length)];
const color=s=>parseInt(s,16);
const clamp=t=>max(0,min(1,t));
function mix(a,b,t){
 t=clamp(t);
 return (round((a>>16)*(1-t)+(b>>16)*t)<<16)+(round(((a>>8)&255)*(1-t)+((b>>8)&255)*t)<<8)+round((a&255)*(1-t)+(b&255)*t);
}
function hash(x,y){
 let n=Math.imul(x,374761393)+Math.imul(y,668265263);
 n=Math.imul(n^n>>>13,1274126177);
 return ((n^n>>>16)>>>0)/4294967296;
}
const smooth=x=>x*x*(3-2*x);
function noise(x,y){
 const i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j);
 return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;
}
function fb(x,y){
 let n=0;
 for(let a=.55;a>.02;a*=.51){n+=a*noise(x,y);x=x*2.06+22;y=y*2.06+13;}
 return n;
}
function put(x,y,c,a=1){
 x=round(x+offset);y=round(y+headroom);
 if(x<0||x>=W||y<0||y>=H+headroom||a<=0)return;
 const i=(x+y*W)*4;
 if(a<1){
  const prev=data[i+3]/255,f=a+(1-a)*prev;
  c=mix((data[i]<<16)+(data[i+1]<<8)+data[i+2],c,a/f);a=f;
 }
 data[i]=c>>16;data[i+1]=(c>>8)&255;data[i+2]=c&255;data[i+3]=round(255*a);
}
function rect(x,y,w,h,c,a){
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c,a);
}
function line(x,y,u,v,c,width=1,a=1){
 const steps=max(abs(u-x),abs(v-y),1);
 for(let i=0;i<=steps;i++)rect(x+(u-x)*i/steps,y+(v-y)*i/steps,width,width,c,a);
}
function trace(c,p,w=1,a=1){for(let j=2;j<p.length;j+=2)line(p[j-2],p[j-1],p[j],p[j+1],c,w,a);}
function oval(x,y,w,h,c,a=1){
 for(let j=-floor(h);j<=h;j++){
  const span=round(w*sqrt(1-(j/(h||1))**2));
  rect(x-span,y+j,2*span+1,1,c,a);
 }
}
function glow(x,y,w,h,c,a){
 for(let j=-h;j<=h;j++)for(let i=-w;i<=w;i++){
  const d=sqrt((i/w)**2+(j/h)**2);
  if(d<1)put(x+i,y+j,c,(1-d)**2*a);
 }
}
function poly(c,p,a=1){
 const ys=p.filter((_,i)=>i&1);
 for(let y=max(0,floor(min(...ys)));y<=min(H-1,max(...ys));y++){
  const hits=[];
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[j+1]>y)!==(p[i+1]>y))
   hits.push(round(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])));
  hits.sort((a,b)=>a-b);
  for(let i=1;i<hits.length;i+=2)rect(hits[i-1],y,hits[i]-hits[i-1]+1,1,c,a);
 }
}
function star(x,y,c,n=3){
 glow(x,y,9,9,c,.37);line(x-n,y,x+n,y,c,1,.68);line(x,y-n-1,x,y+n+1,c,1,.74);rect(x-1,y-1,2,2,0xfffdeb);
}
function pathCurve(x,y,u,v,sag,col,dashed=false){
 const size=Math.ceil(max(abs(x-u),abs(y-v),abs(sag)*3));
 for(let i=0;i<size;i++){
  const t=i/size;
  if(!dashed||i%3!==2)put(x+t*(u-x),y+t*(v-y)+4*sag*t*(1-t),col);
 }
}
function peaks(base,amp,period,shade,light,offset){
 for(let x=0;x<W;x++){
  const n=fb(x/period+offset,31),y=round(base+(n-.5)*amp);
  const k=fb((x-4)/period+offset,31)-n;
  const edge=mix(shade,light,.24+max(-.2,min(.65,k*6)));
  rect(x,y,1,340-y,shade);
  for(let j=0;j<min(50,340-y);j++){
   if(j<6+35*noise((x+j*.4)/12,y/17))put(x,y+j,edge,.8*(1-j/52));
  }
 }
}
const palettes=[
 ['080723','33245e','5796ac','c4e1ff','1b2956','101630','05081c','80ffe2'],
 ['0e1936','1a716f','7ce6c2','fff4bb','17576a','122c40','080f25','b2ffe1'],
 ['071237','225387','93dff6','e8fcff','244985','131f55','080e2c','8bfff4'],
 ['2b153e','c75756','ffb757','fff7ab','933b4e','51203d','1c1026','ffe596'],
 ['210e31','a22045','ff6d37','ffd26a','81223a','351331','100d26','ff9c4b']
].map(p=>p.map(color));
let night,sky,haze,sun,far,stone,ink,magic;
function skyLayer(){
 const [sourceX,cy,size]=[[421,100,69],[484,126,96],[496,107,60],[wide?307:333,97,wide?40:35],[498,124,98]][chapter];
 const cx=sourceX+(wide?W/2-504:0);
 for(let y=-headroom;y<H;y++)for(let x=0;x<W;x++){
  const t=clamp(y/217),v=mix(night,sky,t*1.6),b=mix(v,haze,t*t);
  const bright=clamp(1-Math.hypot(x-cx,y-cy)/290);
  put(x,y,mix(b,mix(sun,haze,.63),bright*bright*.76));
 }
 if(chapter===2){
  for(let x=0;x<W;x++){
   const h=82+32*sin(x*.016)+23*sin(x*.026)+14*noise(x/50,33);
   for(let j=0;j<2;j++){
    const peak=h+j*39,bright=.3+.4*noise(x/17,j)+.13*sin(x*1.5);
    for(let i=-74;i<12;i++)put(x,peak+i,j?0x8cb7fe:0x52f5cd,bright*(i<0?(1+i/74)**2:1-i/12));
   }
  }
 }
 for(let i=0;i<(wide?2250:480);i++){
  const x=r(0,W),y=r(-headroom,178);
  if(i%41===0)star(x,y,magic,1);else put(x,y,0xffebc3,.18+random()*.56);
 }
 glow(cx,cy,size*2.5,size*2.5,chapter===0?magic:sun,.92);
 // Lua, eclipses e mares de basalto.
 if(chapter===3){
  glow(cx,cy,171,143,0xffb942,.95);
  const sy=wide?1.24:1;
  for(let y=-round(size*sy);y<=round(size*sy);y++){
   const w=round(size*sqrt(max(0,1-(y/size/sy)**2)));
   rect(cx-w,cy+y,2*w+1,1,mix(0xfffee0,0xffcf65,.5+y/size/sy*.5));
  }
  for(let i=0;i<24;i++){
   const y=r(22,139),x=cx+r(-163,87);
   rect(x,y,r(14,109),r(1,3),y>100?0xff9c4b:0xffda89,.43);
  }
 }else if(chapter!==1&&chapter!==4){
  oval(cx,cy,size+1,size+1,sun,.5);
  for(let j=-size;j<=size;j++)for(let i=-size;i<=size;i++)if(i*i+j*j<=size*size){
   const n=fb(i*.043+15,j*.041);
   let col=mix(0xfffde1,magic,.45+j/size*.4);
   col=mix(col,sky,(n>.64?.23:n>.57?.14:n>.49?.06:0));
   put(cx+i,cy+j,col);
  }
 }else if(chapter===4){
  oval(cx,cy,size,size,0xff7640,.74);oval(cx,cy,size-4,size-4,0x67173c);
  glow(cx,cy,133,116,0xff4d1b,.76);
 }
 if(chapter!==1){
  for(let y=-headroom;y<200;y++)for(let x=0;x<W;x++){
   const v=fb(x/96+chapter*5,y/21+sin(x*.008)*.89);
   const base=mix(night,sky,.05+y/220);
   if(v>.545){
    let col=v>.635?base:mix(base,far,.52);
    if(v<.58&&fb(x/96+chapter*5,(y+1)/21+sin(x*.008)*.89)<v)col=mix(col,sun,.4);
    const mask=chapter===3?.44*clamp((Math.hypot(x-cx,y-cy)-41)/70):1;
    put(x,y,col,clamp(.34+(v-.54)*4)*(.87-y*.001)*mask);
   }
  }
 }
 for(let i=0;i<2;i++)peaks(161+41*i,chapter===1?63:113,67+i*22,mix(haze,far,.54+i*.27),haze,i*9+chapter*4);
 for(let i=0;i<1300;i++){
  const x=r(0,W),y=r(164,277);
  rect(x,y,r(3,77),1,haze,random()*.078);
 }
}
function pine(x,y,h,c,snow=false){
 const w=h*r(15,26)/100;
 rect(x,y-h,1,h,c);
 for(let i=2;i<h;i+=max(2,floor(h/12))){
  const l=i/h*w;
  poly(c,[x,y-h+i-h*.19,x-l,y-h+i+3,x,y-h+i,x+l,y-h+i+4]);
  for(let k=0;k<l*2;k++){
   const u=r(-round(l),round(l)),v=y-h+i+3-floor((l-abs(u))*.68);
   line(x+u,v,x+u+Math.sign(u)*r(1,4),v+r(1,5),c);
   if(snow)line(x+u,v-3,x+u+Math.sign(u)*r(1,5),v,choose([far,haze,sky]),1,.78);
  }
  if(snow&&l>3)line(x-l,y-h+i+2,x-1,y-h+i-h*.13,haze,1,.66);
 }
}
function cliff(x,y,w,height,base,side,top){
 const topY=[];
 for(let i=-w;i<=w;i++){
  const d=abs(i)/w,k=fb(i*.075+x,y*.69);
  const edge=y+floor(k*12)+round(d**4*13);
  topY.push(edge);
  for(let t=0;t<height;t++){
   const n=noise(floor((i-t*.055)/3),floor((t+k*12)/14));
   const wall=noise((i-t*.055)/14,t/41);
   const scale=(n>.66?.26:n<.32?0:.1)+floor(wall*3)*.19;
   const col=t<=1?top:t<5?mix(side,top,.4):mix(base,side,scale*(1-clamp(t/height)*.73));
   put(x+i,edge+t,col);
  }
 }
 for(let i=0;i<w;i++){
  const u=r(-w,w),v=topY[u+w];
  line(x+u,v-1,x+u+r(-3,3),v+r(-6,-1),choose([base,side,top]));
 }
}
function spire(x,base,w,h,c,bright,lit=true,tip=0){
 const y=base-h,L=x-w,R=x+w,roof=tip||w*2+r(4,16);
 const side=mix(c,bright,.23),edge=mix(c,bright,.44);
 rect(L,y,2*w+1,h,c);rect(L,y,max(1,w*.52),h,side);
 for(let j=y;j<base;j+=r(7,13)){
  rect(L-1,j,w*2+3,2,mix(c,ink,.5));rect(L-1,j,w*1.25,1,edge);
  if(j+6>=base||!lit)continue;
  for(let u=L+2;u<=R-2;u+=max(3,floor(w/2))){
   const k=random();
   const col=k<.36?bright:k<.52?mix(c,bright,.45):ink;
   rect(u,j+3,w>8?2:1,r(2,5),col);
   if(k<.27)glow(u,j+4,4,7,bright,.45);
  }
 }
 for(let i=L;i<=R;i+=4)rect(i,y-3,2,3,side);
 poly(c,[L-2,y,x,y-roof,R+3,y]);
 poly(side,[L-1,y,x,y-roof,x-1,y]);
 line(L-2,y,x,y-roof,edge);
 line(x,y-roof,x,y-roof-5,c);
 if(w>=7){put(x,y-roof-6,bright);rect(L-2,y,w*2+5,2,c);}
}
function bridge(x,y,arches,w,h,c,edge){
 rect(x,y,arches*w,8,c);rect(x,y,arches*w,1,edge);
 for(let j=0;j<arches;j++){
  const X=x+j*w;
  for(let u=0;u<w;u++){
   const t=abs(u/w-.5)*2;
   const span=t>.82?h:round(5+w*.67*(1-Math.sqrt(1-(t/.82)**2)));
   rect(X+u,y+6,1,span,c);
   if(u%7===0||t>.82&&u%3===0)rect(X+u,y+6,1,span,edge,.26);
  }
  rect(X-1,y-4,3,4,c);rect(X+w/2,y-2,2,2,c);
 }
}
// A cidadela afundada. Os olhos das duas torres e o círculo do portão
// têm coordenadas comuns à cena de capítulo e ao panorama.
function castle(){
 const X=504,moon=0xb8fff3,violet=0xa992ff,teal=0x5afadc;
 const slate=0x233656,edge=0x426985,iron=0x0c1431;
 for(let i=0;i<91;i++){
  const x=r(0,704),y=r(201,249);
  if(x>336&&x<678)spire(x,y,r(2,5),r(18,76),mix(far,haze,.22),haze,false);
  else pine(x,y,r(23,55),far);
 }
 glow(492,212,284,88,haze,.92);
 for(const s of [-1,1]){
  for(let i=0;i<13;i++){
   const x=X+s*r(31,131),h=r(26,92);
   spire(x,192,r(3,6),h,mix(far,stone,.5),i%2?violet:magic,true);
  }
 }
 bridge(209,175,8,33,93,iron,edge);bridge(550,175,7,34,91,iron,edge);
 for(let i=0;i<9;i++){
  const x=376+i*32;
  cliff(x,185+abs(i-4)*6,24,94,stone,far,edge);
 }
 function turret(x,base,w,h,roof,bright){
  const y=base-h,lo=x-w,hi=x+w;
  spire(x,base,w,h,ink,bright,false,roof);
  rect(lo+2,y+1,2*w-4,h-3,iron);
  // Goteiras de cobre, pedra rachada e janelas ogivais.
  for(let k=y+3;k<base-4;k+=6){
   rect(lo+2,k,2*w-3,1,ink);
   for(let i=lo+2+r(0,5);i<hi-1;i+=7){
    rect(i,k,1,5,ink);rect(i-2,k+1,2,1,slate);
   }
  }
  rect(lo,y,2,h,edge);rect(lo+2,y,2,h,slate);rect(hi-2,y,3,h,ink);
  for(let u=lo+6;u<=hi-4;u+=6)for(let j=y+10;j<base-6;j+=19){
   const v=r(3,11),col=random()<.47?bright:slate;
   rect(u-1,j-3,5,v+6,ink);rect(u,j,3,v,col);rect(u+1,j-2,1,v+3,col);
   if(v>7)rect(u-1,j+3,5,1,iron);
   if(col===bright)glow(u,j+3,7,10,col,.56);
  }
  // Coruchéus em camadas com remates em forma de agulha.
  for(let j=0;j<3;j++){
   const b=y-j*8,v=y-roof-3,a=w+4-j*3;
   poly(ink,[x-a,b,x-a*.42,b-(b-v)*.41,x,v,x+a*.42,b-(b-v)*.41,x+a,b]);
   poly(slate,[x-a+2,b-2,x-a*.42,b-(b-v)*.43,x,v+4,x-1,b-3]);
   trace(edge,[x-a,b-1,x-a*.43,b-(b-v)*.41,x,v]);
   rect(x-a,b,2*a+1,3,ink);rect(x-a,b,round(a*1.3),1,edge);
  }
  for(const s of [-1,1])line(x+s*(w+2),y,x+s*(w+2),y-11,ink,2);
  line(x,y-roof-2,x,y-roof-12,ink,2);
  put(x,y-roof-13,moon);
 }
 // Duas agulhas laterais emolduram a torre do sino.
 for(const s of [-1,1]){
  turret(X+s*109,214,10,68,39,teal);
  turret(X+s*83,197,12,101,42,s<0?violet:teal);
  turret(X+s*38,183,10,98,45,teal);
  chain(X+(s<0?-82:0),69,X+(s<0?0:82),69,39);
 }
 turret(X,197,17,127,36,teal);
 for(let j=0;j<5;j++){
  const x=X+(j-2)*46;
  rect(x-23,161,46,48,stone);
  for(let y=166;y<210;y+=6){
   for(let u=x-23+r(0,4);u<x+18;u+=9){
    rect(u,y,8,5,choose([slate,iron,stone]));rect(u,y,7,1,edge,.31);
   }
  }
  for(let k=-22;k<21;k+=8){
   rect(x+k,155,5,9,ink);rect(x+k,155,1,9,edge);
   rect(x+k+2,176,2,8,k%3===0?violet:teal);
  }
 }
 for(const s of [-1,1]){
  turret(X+s*56,207,14,87,37,violet);
  const x=X+s*57;
  rect(x-6,166,13,35,0x451732);rect(x-5,167,10,27,0x8a244d);
  rect(x,170,1,20,0xffc773);rect(x-3,175,7,1,0xffc773);
  poly(ink,[x-6,204,x,196,x+6,204]);
  for(let j=0;j<5;j++){
   const a=X+s*(79+j*7);
   pine(a,r(213,246),r(22,44),ink);
  }
 }
 // A boca da caveira é o arco de entrada da fortaleza.
 const pewter=0x56728c,lip=0x94a8bb;
 for(const s of [-1,1]){
  const p=(col,...v)=>poly(col,v.map((a,j)=>j%2?a:X+s*a));
  p(ink,0,92,23,102,35,128,37,166,22,181,23,206,0,206);
  p(slate,0,98,24,109,32,137,29,161,21,169,17,198,0,194);
  p(pewter,0,101,19,109,28,126,20,138,13,160,0,165);
  p(lip,0,101,17,108,27,123,15,115,0,111);
  // Coroa de três pontas.
  p(ink,0,115,22,120,35,87,16,99,0,74);
  p(edge,0,109,20,116,31,93,17,105,0,80);
  p(iron,0,102,19,112,25,101,14,107,0,86);
  p(lip,0,86,14,106,0,92);
  p(ink,5,140,25,124,30,128,26,149,16,154,8,151);
  p(iron,9,141,26,131,22,146,12,149);
  p(lip,4,135,23,122,30,120,23,128,5,140);
  p(magic,9,142,25,134,20,143,12,145);
  rect(X+s*16-1,138,3,6,moon);
  glow(X+s*16,142,18,14,teal,.71);
  p(ink,0,146,4,149,9,162,0,158);
  p(pewter,14,158,30,150,29,158,18,170,17,190,12,182);
  p(lip,17,160,30,151,25,158,18,166);
  p(ink,0,161,9,164,15,176,16,205,0,205);
  p(teal,0,165,10,171,13,181,13,204,0,204);
  p(0x317789,0,169,8,173,10,181,10,204,0,204);
  p(iron,0,175,7,181,8,202,0,202);
  for(let i=0;i<3;i++)p(ink,2+i*4,165+i*4,6+i*4,169+i*4,4+i*4,178+i*5);
 }
 poly(teal,[X,87,X+6,98,X,107,X-6,98]);star(X,98,moon,3);
 trace(iron,[X-5,111,X,118,X-4,127,X+2,132,X,140],2);
 glow(X,183,26,38,teal,.67);
 for(let j=0;j<46;j++){
  const w=13+round(j*.53);
  rect(X-w,201+j,w*2,1,j%3?iron:edge);put(X-w,201+j,magic);
  if(j%3===0)rect(X-8,201+j,16,1,teal,.54);
 }
 for(const s of [-1,1]){
  for(const x of [X+s*38,X+s*80]){
   rect(x,206,4,44,haze,.53);line(x+2,208,x+2,248,magic,1,.65);
   glow(x,246,24,39,magic,.55);
  }
 }
 for(let i=0;i<24;i++)glow(r(312,662),r(243,263),r(37,92),r(8,23),haze,.32);
}
function branch(x,y,u,v,width,col,level,leaf){
 const dx=u-x,dy=v-y;
 let ax=x,ay=y;
 for(let j=1;j<=6;j++){
  const t=j/6,rad=max(1,width*(1-t*.64));
  const bx=x+dx*t+r(-2,2),by=y+dy*t+r(-2,2);
  const steps=max(abs(ax-bx),abs(ay-by),1);
  for(let i=0;i<=steps;i++){
   const k=i/steps;
   oval(ax+(bx-ax)*k,ay+(by-ay)*k,rad,rad,col);
  }
  if(width>=5)line(ax,ay-rad+1,bx,by-rad+1,mix(col,haze,.31),1,.69);
  ax=bx;ay=by;
  if(level>0&&(j===3||j===5||j===6)){
   const a=Math.atan2(dy,dx)+(j===3?-.95:j===5?.8:-.33),len=Math.hypot(dx,dy)*.52;
   branch(ax,ay,ax+cos(a)*len,ay+sin(a)*len,rad*.66,col,level-1,leaf);
  }
 }
 if(leaf&&!level){
  for(let k=0;k<45;k++){
   const X=u+r(-16,16),Y=v+r(-9,9),z=r(1,5);
   oval(X,Y,z,z*.66,choose([col,col,mix(col,haze,.17),mix(col,ink,.35)]));
  }
 }
}
function web(x,y,w,h){
 for(let i=0;i<11;i++){
  const a=i*PI*2/11,b=(i+1)*PI*2/11;
  line(x,y,x+w*cos(a),y+h*sin(a),0xf7b2c4,1,.35);
  for(let j=1;j<=6;j++){
   const s=.13*j;
   const X=x+s*w*cos(a),Y=y+s*h*sin(a),U=x+s*w*cos(b),V=y+s*h*sin(b);
   const midX=(X+U)*.45+.1*x,midY=(Y+V)*.45+.1*y;
   trace(0xeeb3c5,[X,Y,midX,midY,U,V],1,.25);
  }
 }
}
// Salgueiros da Teia. A luz atravessa a copa e se abre no caminho do lago.
function bough(x,y,w,h){
 for(let j=0;j<38;j++){
  const a=x+r(-w,w),b=y+r(-h,h),rad=r(6,19);
  oval(a,b,rad,rad*.57,ink);
  oval(a,b-3,rad*.92,rad*.54,stone);
  for(let k=0;k<17;k++){
   const u=a+r(-rad,rad),v=b-r(2,10);
   const col=choose([far,stone,0x185053,0x276257]);
   rect(u,v,r(2,6),r(1,4),col);
   if(k%6===0)rect(u,v-1,3,1,choose([0x59965f,0x8db46e,0x2b7861]));
  }
 }
}
function sentinel(x,y,s){
 const bark=[0x070e24,0x142034,0x303142,0x593847,0x894958,0xbd7957];
 const limb=(x,y,u,v,w,level=1)=>branch(x,y,u,v,w,bark[0],level,false);
 for(const a of [-1,1]){
  limb(x,y-68,x+a*53,y-168,14);
  limb(x+a*38,y-137,x+a*62,y-154,7);
  for(let j=0;j<4;j++){
   const u=x+a*(23+j*8),v=y+r(-13,5);
   limb(x+s*4,y-r(22,42),u,v,8);
   trace(bark[3],[x,y-31,x+a*13,y-17,u,v-2],2);
   trace(far,[u,v-1,u+a*11,v-5,u+a*13,v],1);
  }
 }
 const neck=x-s*12;
 poly(bark[0],[x-32,y,x-23,y-46,x-27,y-99,neck-35,-20,neck+27,-20,x+23,y-97,x+21,y-43,x+25,y]);
 for(let j=-21;j<21;j+=2){
  const u=x+j,v=neck+j;
  const col=choose(bark.slice(0,5)),f=r(-5,5);
  trace(col,[v,0,v+f,y-165,u,y-107,u+f,y-76,u+f*.5,y-30,u+s*6,y-8],r(1,4));
 }
 for(const a of [-1,1]){
  trace(bark[5],[x+a*12,y-30,x+a*19,y-52,x+a*17,y-77,x+a*20,y-104],2);
  trace(bark[0],[x+a*10,y-22,x+a*16,y-42,x+a*17,y-61,x+a*15,y-94,x+a*18,y-114],3);
 }
 // Um nó de madeira se abre como uma órbita. Os olhos são animados sobre a cavidade.
 const v=y-68;
 for(const [rx,ry,c] of [[19,36,bark[0]],[17,34,bark[4]],[16,31,bark[2]],[14,28,bark[0]]])oval(x,v,rx,ry,c);
 for(const a of [-1,1]){
  const p=[x+a*19,v-25,x+a*6,v-16,x,v-8,x+a*15,v-14];
  poly(bark[2],p);trace(bark[5],p.slice(0,6));
  trace(bark[1],[x+a*12,v+12,x+a*8,v+9,x+a*2,v+13],2);
  oval(x+a*6,v,4,3,0xff7c24);rect(x+a*6-1,v-1,3,3,0xfff9a7);
 }
 for(let j=0;j<30;j++){
  const u=x+r(-40,40),v=y+r(-10,7);
  oval(u,v,r(4,18),r(2,6),choose([0x0a2435,0x153747,0x245348]));
  rect(u-4,v-4,6,1,0x79b763);
  if(j%4===0)mushroom(u,v,r(6,15));
 }
 bough(neck,43,50,25);
 for(let j=0;j<13;j++){
  const a=x+r(-61,59),b=r(31,55);
  if(abs(a-x)<25)continue;
  for(let k=0;k<r(23,68);k+=2){
   const u=a+sin(k*.07)*5;
   rect(u,k+b,1,2,0x297963);
   if(k%6===0)oval(u+2,k+b,3,2,0x81b76c);
  }
 }
}
function forest(){
 const L=-offset,R=W-offset;
 // Fileiras de troncos, neblina azul e clareiras.
 for(let j=0;j<3;j++){
  for(let x=L+r(1,24);x<R;x+=r(16,43)){
   const y=r(161,222)+j*8,w=r(2,5)+j*2,dx=r(-18,18);
   const col=mix(far,haze,.64-j*.22);
   poly(col,[x-w*2,y,x-w,y-20,x-w+dx,0,x+w+dx,0,x+w,y-26,x+w*2,y],.81);
   trace(col,[x,y-29,x+dx*.6,96,x+dx+32,51],3);
   for(let k=0;k<7;k++)oval(x+r(-16,16),r(26,62),r(7,27),r(7,18),col,.8);
  }
 }
 glow(510,170,274,184,0x96ffe0,.91);
 for(let j=0;j<24;j++){
  const x=r(273,720),v=r(5,23);
  poly(0xfffbc3,[x,0,x+v,0,x+v-89,236,x-127,239],random()*.14);
 }
 for(let j=0;j<22;j++)glow(r(317,660),r(171,229),r(25,105),r(9,43),0xaeffc3,.67);
 // O tear central emoldura a passagem. Fios prateados recortam a silhueta.
 for(let side of [-1,1]){
  for(let j=0;j<4;j++){
   const x=512+side*(54+j*8);
   branch(x,238,512+side*(6+j*3),104+j*3,13,stone,0,false);
   for(let i=0;i<7;i++){
    const v=x+r(-12,12);
    trace(choose([ink,far,stone,0x418875]),[v,230,v-side*9,200,512+side*30,151,512+side*15,115],1,.8);
   }
  }
  branch(518,111,512+side*64,0,14,ink,2,true);
  web(512+side*65,93,75,69);
  for(let j=0;j<4;j++){
   const u=512+side*(29+j*9);
   trace(ink,[u,116,u+side*(14+j*4),85+j*16,u+side*(38+j*6),62+j*34,u+side*(52+j*5),109+j*33],4);
   trace(0x488976,[u,116,u+side*(14+j*4),85+j*16,u+side*(38+j*6),62+j*34],1);
  }
 }
 bough(509,19,127,18);
 for(let j=0;j<30;j++){
  const x=r(308,695),v=r(38,110);
  if(abs(x-512)<36)continue;
  line(x,14,x,v,0xb5f0cf,1,.62);oval(x,v,3,7,0xffffff,.68);rect(x-1,v-5,2,6,0x80bfc5);
 }
 for(const s of [-1,1]){
  const mirror=p=>p.map((n,i)=>i%2?n:512+s*n);
  poly(ink,mirror([0,76,30,102,44,86,36,136,12,154,0,165]));
  poly(0x543046,mirror([0,80,15,97,31,107,42,91,35,127,21,143,2,155]));
  poly(stone,mirror([0,86,17,102,30,115,38,102,29,132,10,144,0,159]));
  trace(0xefa76e,mirror([0,79,13,98,30,108,40,93]),2);
  for(let i=0;i<7;i++){
   const x=i*4;trace(i%3?far:ink,mirror([x,99+x*.53,x+3,120,x/2,149-x*.2]),1);
  }
  for(const [u,y,size] of [[7,126,6],[20,121,4],[25,112,2],[13,114,2]]){
   const x=512+s*u;
   oval(x,y,size+2,size+3,ink);oval(x,y,size,size+1,0xe12769);
   oval(x,y,size*.51,size,0xffca7d);glow(x,y,19,18,0xff4263,.55);
   put(x,y-1,0xfff2bf);
  }
  poly(0xffe6a8,mirror([14,143,20,140,15,154,4,166,10,150]));
  poly(far,mirror([19,143,15,154,4,166,12,154]));
 }
 for(let i=0;i<90;i++){
  const x=r(283,723),y=r(214,259);if(abs(x-510)<57)continue;
  oval(x,y,17,7,choose([far,stone,ink]));rect(x-9,y-6,14,1,0x79c978);
 }
 for(const s of [-1,1])sentinel(512+104*s,235,s);
 for(let j=0;j<36;j++)glow(r(315,656),r(236,258),r(42,104),r(7,26),0x62e4c2,.52);
}
function shard(x,y,w,h,c,a,tilt=0){
 const f=x+tilt,t=y-h;
 poly(c,[x-w,y-5,x-w+tilt,t+h*.24,f,t,x+w+tilt,t+h*.17,x+w,y]);
 poly(mix(c,a,.48),[x-w,y-5,x-w+tilt,t+h*.24,f,t,x,y]);
 poly(a,[x-w+tilt,t+h*.24,f,t,x+w+tilt,t+h*.17,f,t+h*.33]);
 line(f,t+h*.33,x,y,a,1,.8);line(x-w,y-4,x-w+tilt,t+h*.24,a,1,.7);
}
function ice(){
 for(let i=0;i<23;i++){
  const x=i*34+r(-12,12),y=r(80,163),w=r(53,96);
  const ridge=mix(far,haze,.35);
  poly(ridge,[x-w,247,x,y,x+w,247]);
  poly(far,[x-w,247,x,y,x-9,y+70,x+13,246]);
  for(let j=0;j<70;j++){
   const side=r(0,1)?1:-1,h=r(1,57),dx=side*w*h/104;
   const u=x+dx+r(-3,3),v=y+h;
   line(u,v,u+side*r(2,11),v+r(6,20),choose([far,ridge,haze]),1,.57);
  }
  poly(haze,[x-18,y+37,x,y,x+21,y+34,x+5,y+16,x+9,y+40,x-1,y+11]);
 }
 glow(497,176,211,143,haze,.92);
 for(let i=0;i<160;i++){
  const x=r(220,700),y=r(214,278);
  pine(x,y,r(16,66),mix(stone,haze,random()*.43),true);
 }
 // Fragmentos de um palácio suspenso sobre a geleira.
 for(const [x,y,w] of [[389,155,24],[611,149,21],[575,190,14],[461,209,11],[429,105,9],[508,160,72]]){
  for(let i=-w;i<=w;i++){
   const depth=(w-abs(i))*.86+7+noise(i*.26,y)*w*.52;
   rect(x+i,y,1,depth,mix(stone,far,noise(i*.17,y)*.81));
   if(random()<.14)rect(x+i,y+depth-5,1,r(2,16),magic,.9);
   rect(x+i,y-4,1,r(6,10),haze);rect(x+i,y-4,1,2,sun);
  }
  for(let i=0;i<w*.4;i++){
   const u=x+r(-w+2,w-2);
   if(w>30)spire(u,y-4,r(2,6),r(18,48),stone,magic,true,23);
   else shard(u,y-3,r(2,6),r(6,43),far,haze,r(-8,8));
  }
 }
 for(const [x,h,w] of [[464,45,7],[548,41,8],[480,59,9],[534,61,9],[505,82,13],[494,70,7],[518,66,7]]){
  spire(x,154,w,h,stone,magic,true,w*3);
  shard(x,153-h,w-1,w*3,far,sun);
 }
 for(let j=0;j<5;j++)rect(465+j*3,155+j,80-j*7,1,sun);
 for(let j=0;j<7;j++){
  line(488+j*6,164,486+j*6,260,magic,1,.3);
  glow(486+j*6,215,8,60,0x8efcff,.46);
 }
 shard(505,157,12,49,0x368abc,magic);glow(505,142,44,48,magic,.76);
 star(505,135,sun,6);
 for(let i=0;i<30;i++)glow(r(325,638),r(231,258),r(27,84),14,haze,.51);
}
// O vale das presas. A luz vem do entardecer à esquerda.
// A ossada e o relevo usam as mesmas coordenadas na abertura e na arena.
function dunes(){
 const L=-offset,R=W-offset,X=504;
 for(let j=0;j<3;j++){
  for(let x=L-r(8,27);x<R;x+=r(22,53)){
   const y=124+j*25+r(-12,24),w=r(6,19);
   const col=mix(0xf39b5c,0x542348,.21+.17*j+random()*.12);
   poly(col,[x-w*3,232,x-w,y+28,x-w*.76,y,x+w,y-2,x+w*.92,y+21,x+w*3,232]);
   rect(x-w*.76,y,w+4,2,0xffbe71,.68);
   poly(mix(col,far,.36),[x+3,y+1,x+w,y,x+w,y+22,x+w*2,225,x+5,221]);
   for(let k=0;k<8;k++)rect(x+r(-w,w),y+r(3,39),r(1,4),r(3,14),haze,random()*.25);
  }
  glow(wide?307:333,145,145,117,0xffc95d,.46);
 }
 for(let j=0;j<6;j++){
  for(let x=L;x<R;x++){
   const y=round(191+j*20+11*sin(j*3+x*.018)+13*noise(x/89,j));
   const col=[0xffb467,0xe48142,0xc75939,0x99403a,0x773139,0x4a2038][j];
   rect(x,y,1,H-y,col);
   rect(x,y,1,2,0xffcf76,.59);
   if(noise(x/11,j)>.48)rect(x,y+2,1,3,0xe5723c,.58);
  }
 }
 for(let j=0;j<W*3;j++){
  const x=r(L,R),y=r(214,318);
  rect(x,y,r(2,19),1,choose([0xffad50,0x62203a,sun,stone]),random()*.43);
 }
 // Pórticos desgastados pelo vento no caminho das caravanas.
 function gate(x,y,h,w){
  const top=y-h;
  rect(x-w-2,top,w*2+4,h,0x401930);
  rect(x-w,top,w*2,h,0x813137);
  rect(x-w,top,3,h,0xffba64);
  rect(x-w+3,top,w*.44,h,0xc4613c);
  for(let i=0;i<h;i+=15){
   rect(x-w,top+i,2*w,2,0x39182f);rect(x-w,top+i+2,w*1.35,1,0xf3874b);
  }
  for(const v of [top-3,top+8,y-15]){
   rect(x-w-5,v,2*w+10,8,stone);rect(x-w-3,v,2*w+6,4,0xd86b41);rect(x-w-3,v,2*w+4,1,0xffde88);
  }
  rect(x-w*.57,top+18,w*1.14,h-35,stone);
  poly(0xffc15a,[x-4,top+28,x,top+22,x+4,top+28,x,top+34]);
  rect(x,top+37,1,max(h-56,2),0xf39a54);
 }
 for(let s of [-1,1]){
  for(let d=wide?245:143;d<1700;d+=r(190,288)){
   const u=X+s*d;
   if(u<L-42||u>R+42)continue;
   const h=r(65,98);
   gate(u,240,h,9);gate(u+s*42,239,h+21,11);
   const a=min(u,u+s*42);
   rect(a,240-h,40,8,stone);rect(a,240-h,41,2,0xe58a49);
   for(let j=0;j<3;j++)gate(u+s*(103+j*34),236,r(46,72),8);
  }
 }
 for(let i=0;i<W/5;i++){
  const x=r(L,R),y=r(228,260);oval(x,y,r(2,11),r(1,4),choose([far,stone,0xb74837]));
 }
 glow(X,237,264,60,0xffa650,.94);
 for(let s of [-1,1])for(let j=0;j<7;j++){
  const x=X+s*(63+j*18),y=258-j*1.2,h=75-j*6;
  for(let b=0;b<10;b++){
   const col=[ink,stone,0xb95636,0xfaab59,0xffd286,0xffca73,0xdb7946,0xb7503c,stone,stone][b];
   for(let i=0;i<70;i++){
    const t=i/70;
    const a=x+s*(b*(1-t*.81)+9*sin(PI*t)-t*29);
    rect(a,y-h*t,2,2,col);
   }
  }
 }
 for(let i=0;i<56;i++)glow(r(278,710),r(237,268),r(23,89),r(6,16),0xff9a48,.32);
}
function bones(){
 dunes();
 const X=504;
 const black=0x1d1026,deep=0x36142e,maroon=0x602338,umber=0x974035,
       ochre=0xc76339,amber=0xe88b48,warm=0xffb960,bone=0xffda8a,light=0xfff3bf;
 oval(X,258,115,13,deep,.84);glow(X,203,164,108,0xfa6335,.53);
 // Cada chifre segue uma curva de Bézier com sulcos transversais.
 for(const s of [-1,1]){
  const coords=a=>a.map((v,i)=>i%2?v:X+s*v);
  const p=(col,...a)=>poly(col,coords(a));
  const q=(col,w,...a)=>trace(col,coords(a),w);
  const rim=s<0?light:bone,face=s<0?bone:warm,shade=s<0?warm:amber;
  function horn(t,d){
   const a=1-t;
   const x=50*a**3+3*90*a*a*t+3*122*a*t*t+132*t**3;
   const y=146*a**3+3*105*a*a*t+3*149*a*t*t+48*t**3;
   const u=40*a*a+64*a*t+10*t*t,v=-41*a*a+88*a*t-101*t*t;
   const h=(22*(1-t)**.77+.6)*d/Math.hypot(u,v);
   return [x-v*h,y+u*h];
  }
  for(let j=129;j>=0;j--){
   const t=j/130;
   const edge=(t% .113)/.113;
   const bands=[[-1.16,1.16,black],[-1.05,.99,maroon],[-.98,.74,umber],[-.92,.5,ochre],[-.9,.16,shade],[-.84,-.22,face],[-.73,-.51,rim]];
   for(const [a,b,c] of bands){
    const d=1-.07*sin(edge*PI);
    q(c,2,...horn(t,a*d),...horn(t,b*d));
   }
  }
  for(let j=1;j<9;j++){
   const t=j*.112;
   q(j%3?umber:maroon,1,...horn(t,-.95),...horn(t+.033,-.27),...horn(t+.017,.45),...horn(t+.01,.97));
   q(bone,1,...horn(t-.012,-.89),...horn(t+.016,-.37));
   q(ochre,1,...horn(t+.05,.54),...horn(t+.1,.42));
  }
  // Aros de bronze na base dos chifres.
  for(const [t,c,w] of [[.17,deep,5],[.18,amber,3],[.19,light,1],[.255,deep,4],[.257,warm,2]]){
   q(c,w,...horn(t,-1),...horn(t+.049,-.45),...horn(t+.053,.34),...horn(t,.98));
  }
  // Esporões nas têmporas e atrás dos ossos da face.
  p(black,39,135,67,99,74,74,76,100,67,130,56,143);
  p(umber,47,132,66,108,73,84,72,111,59,133);
  p(face,48,126,65,105,72,86,68,109);
  p(black,44,174,82,157,101,132,92,162,72,184,51,192);
  p(umber,49,172,83,160,96,144,85,167,58,183);
  p(face,55,171,83,159,94,147,84,164,62,175);
 }
 // Testa, arcadas e maxilar superior.
 poly(black,[X-70,128,X-34,111,X,104,X+34,111,X+70,128,X+61,169,X+65,199,X+46,213,X+37,240,X-37,240,X-46,213,X-65,199,X-61,169]);
 for(const s of [-1,1]){
  const coords=a=>a.map((v,i)=>i%2?v:X+s*v);
  const p=(col,...a)=>poly(col,coords(a));
  const q=(col,w,...a)=>trace(col,coords(a),w);
  const rim=s<0?light:bone,face=s<0?bone:warm,shade=s<0?warm:amber;
  p(umber,0,108,27,111,64,130,58,165,62,191,50,204,40,203,41,218,30,228,0,227);
  p(shade,0,109,26,113,58,128,42,158,27,176,22,210,0,219);
  p(face,0,111,22,113,48,125,27,137,14,160,0,175);
  p(rim,0,109,24,112,45,124,25,118,0,119);
  // Órbitas profundas, bordas fraturadas e sobrancelhas inclinadas.
  p(ochre,12,169,18,149,49,132,59,151,49,177,34,187,22,184);
  p(deep,12,173,15,152,47,135,56,148,50,176,33,187,19,182);
  p(black,15,169,20,153,47,141,51,152,44,176,27,180,19,176);
  p(maroon,17,172,26,177,42,174,49,163,44,176,30,181,20,179);
  p(rim,12,154,18,140,37,130,66,125,49,137,25,146);
  p(amber,14,154,24,144,49,135,58,132,46,140,27,148);
  p(face,48,143,68,127,57,157,53,149);
  // Maçãs do rosto, pontas e focinho.
  p(ochre,19,182,37,182,55,166,59,176,48,193,35,199,28,193);
  p(face,21,185,38,180,55,164,51,179,35,191);
  p(rim,40,182,54,167,51,175);
  p(black,42,191,61,172,57,192,48,200,39,202);
  p(amber,45,196,61,182,59,197,48,204);
  p(shade,0,166,10,157,21,187,32,198,39,210,25,220,0,222);
  p(face,0,167,9,163,14,183,28,207,14,203,0,212);
  p(ochre,2,205,6,180,19,200,17,207,9,202);
  p(deep,4,202,7,185,17,201,16,205,9,200);
  p(black,5,200,8,190,15,202,9,198);
  p(umber,0,214,15,208,38,215,33,224,7,221,0,222);
  p(rim,0,213,12,208,31,211,39,215,16,213);
  // Dentes irregulares e duas presas maiores, lascadas.
  for(const [x,y,w,h] of [[42,202,6,27],[30,214,8,41],[18,216,5,22],[8,215,5,18]]){
   p(black,x-w-2,y+1,x+w+2,y-2,x+w-1,y+h*.52,x-3,y+h+5,x-w-2,y+h*.49);
   p(amber,x-w,y,x+w,y,x+w-2,y+h*.45,x-3,y+h,x-w,y+h*.4);
   p(face,x-w+1,y+1,x+w-3,y,x-3,y+h-1,x-w+1,y+h*.45);
   q(rim,1,x-w+1,y+1,x-w+2,y+h*.43,x-3,y+h-2);
  }
  q(umber,1,53,131,44,126,33,128,26,123);
  q(ochre,1,30,128,24,127,18,132);
  for(let j=0;j<39;j++){
   const a=r(2,26),b=r(116,138);
   if(b>128&&a>16)continue;
   rect(X+s*a,b,r(1,3),1,j%3?umber:light,.32);
  }
  glow(X+s*32,163,22,24,0xc22221,.64);
  oval(X+s*32,163,3,4,0xff6529);
 }
 trace(maroon,[X-9,108,X-4,120,X-7,126,X+1,135,X,144],2);
 trace(umber,[X-6,125,X+4,121,X+8,118]);
 poly(umber,[X-6,151,X,140,X+6,151,X,164]);
 poly(light,[X-4,151,X,144,X+4,151,X,159]);
 for(let i=0;i<65;i++){
  const x=r(270,740),y=r(247,268);
  if(abs(x-X)<40)continue;
  oval(x,y,r(3,17),r(2,8),choose([deep,stone,umber]));
  rect(x-3,y-4,r(2,8),1,amber,.73);
 }
 for(let j=0;j<33;j++)glow(r(325,702),r(249,278),r(28,98),r(5,19),0xff9e48,.4);
 for(let j=0;j<160;j++)rect(r(340,696),r(263,305),r(2,19),1,choose([warm,amber,stone]),random()*.4);
}
function caldera(){
 for(let j=0;j<4;j++){
  const x=j%2?635:381;
  spire(x+r(-28,24),233,12,r(74,101),stone,sun);
 }
 const cx=503;
 // Veios de lava sob as brasas em movimento.
 for(let x=270;x<705;x++){
  const dx=abs(x-cx),y0=71+dx*.78+sin(x*.115)*4+noise(x*.15,18)*12;
  for(let y=round(y0);y<271;y++){
   const k=fb((dx-(y-76)*.49)*.093,y*.031),z=fb(x*.27,y*.11);
   const n=(k*.86+z*.14);
   put(x,y,n>.74?0xff6831:n>.66?0xb82d29:n>.59?0x702035:n>.46?stone:ink);
  }
 }
 for(let i=0;i<16;i++){
  const dir=i%2?1:-1;
  let x=cx+r(-8,8),y=r(76,103),speed=random()*.7+.04;
  for(;y<255;y++){
   x+=speed*dir+r(-1,1);
   const w=i%3===0?3:1;
   rect(x-2,y,w+4,1,0xff330a,.35);rect(x,y,w,1,random()>.14?0xff6b1c:sun);
  }
 }
 for(let j=0;j<15;j++)glow(505,r(68,103),r(32,90),r(16,57),0xff4218,.47);
 glow(505,88,43,38,0xffcf40,.91);
 for(let i=0;i<130;i++){
  const x=r(445,572),y=r(30,82);
  if(abs(x-504)>15+(82-y)*.89)continue;
  rect(x,y,r(1,3),r(1,4),choose([stone,0xff822d,sun]));
 }
 for(let i=0;i<27;i++){
  const x=r(309,700);if(abs(x-505)<50)continue;
  spire(x,264,r(4,12),r(21,79),ink,0xff8534);
 }
 for(const x of [454,560]){
  spire(x,251,15,88,ink,0xff7334);
  poly(ink,[x-18,155,x-14,113,x-3,167,x+16,113,x+17,158]);
  glow(x,173,18,57,0xf44426,.4);
 }
 for(let j=0;j<37;j++)glow(r(334,683),r(238,268),r(25,72),r(7,17),0xff4f23,.52);
}
function water(){
 const lava=chapter===4;
 for(let y=250;y<H;y++){
  const k=(y-250)/140;
  for(let x=-offset;x<W-offset;x++){
   const a=abs(x-493-13*sin(k*7)),n=fb(x*.032,y*.66);
   const ray=clamp(1-a/(92+k*145));
   let c=mix(stone,far,.33+n*.5);
   if(n>.7)c=mix(c,ink,.3);
   if(n<.6)c=mix(c,lava?0xfb3418:haze,(.12+ray*.94)*(1-k*.78));
   if(n<.37||n>.69)c=mix(c,lava?0xffbc36:magic,ray*.85);
   put(x,y,mix(c,ink,clamp((y-260)/95)*.86));
  }
 }
 for(let j=0;j<440;j++){
  const x=r(340,618),y=r(249,337);rect(x,y,r(1,11),1,choose([magic,ink,sun]),random()*.5);
 }
}
function mushroom(x,y,h){
 pathCurve(x,y,x+4,y-h,0,magic);
 oval(x+4,y-h,h*.54,h*.26,0xbf3768);
 oval(x+4,y-h+1,h*.41,h*.13,0xff9679);
 rect(x+2,y-h-2,3,1,0xffe2a2);
 glow(x+4,y-h,h,h,0xff5175,.63);
}
function tomb(x,y,h,c){
 const w=max(2,round(h*.085));
 rect(x-w,y-h,2*w,h,c);rect(x-h*.31,y-h*.73,h*.62,w*1.6,c);
 rect(x-h*.31,y-h*.73,h*.62,1,far);
 rect(x-w,y-h,w,1,far);line(x-w,y-h,x-w,y-5,far);
}
function chain(x,y,u,v,sag){
 const l=abs(x-u);
 for(let k=0;k<=l;k++){
  const t=k/l,h=y+(v-y)*t+4*sag*t*(1-t),w=k%7<3?2:4;
  rect(x+k,h,2,w,ink);put(x+k,h,mix(stone,haze,.4));
 }
}
function front(){
 // O promontório serve de palco para o herói e os companheiros da campanha.
 for(const [x,y,radius] of [[287,293,65],[350,302,74],[417,309,49],[623,306,97],[686,274,76]]){
  cliff(x,y,radius,149,ink,mix(stone,far,.5),mix(far,magic,.62));
 }
 const rim=chapter===2?0xc8f8ff:mix(far,haze,.55);
 for(let x=0;x<W;x++){
  const y=round(321+sin(x*.053)*6+12*noise(x/14,99)+max(0,33-abs(x-505)*.34));
  rect(x,y,1,H-y,ink);
  if(x%2===0){
   const size=r(2,14);
   oval(x,y,size,size*.74,ink);
   rect(x,y-size*.74,r(1,8),1,far);
  }
  if(random()<.42)line(x,y+1,x+r(-5,3),y-r(3,19),stone);
 }
 for(let i=0;i<430;i++){
  const x=r(208,722),y=r(320,382);
  if(x>447&&x<560&&y<350)continue;
  if(i%5){
   const w=r(1,10);
   rect(x,y,w,1,stone);if(i%3===0)rect(x,y,w*.45,1,far);
  }else{
   const y2=y-r(5,18);
   line(x,y,x-4,y2,stone);
   rect(x-5,y2,3,2,choose([haze,far,magic]));
  }
 }
 for(let j=0;j<4;j++){
  const y=314+j*6;
  rect(366-j*9,y,72+j*13,6,j%2?stone:ink);
  rect(366-j*9,y,72+j*13,1,mix(far,magic,.44));
  for(let k=0;k<11;k++)rect(r(368-j*9,428+j*3),y+1,r(1,5),r(1,3),far,.7);
 }
 if(chapter===0||chapter===1){
  if(chapter===1){
   branch(711,349,689,-35,23,ink,0,false);
   bough(682,25,28,12);
  }else{
   branch(707,349,697,26,19,ink,0,false);
   branch(700,81,619,-8,10,ink,2,true);
  }
  for(let j=0;j<9;j++){
   const x=r(567,669),y=r(304,326);
   if(chapter===0)tomb(x,y,r(17,61),ink);
   else mushroom(x,y,r(11,23));
  }
  if(chapter===0){tomb(324,304,60,ink);tomb(352,322,39,stone);}
  else{
   for(let i=0;i<32;i++)mushroom(r(267,357),r(289,326),r(6,25));
   web(679,116,46,87);
  }
 }else if(chapter===2){
  for(let i=0;i<15;i++){
   const x=i<4?r(286,362):r(563,705),y=r(292,341);
   shard(x,y,r(4,12),r(17,80),stone,rim,r(-31,19));
  }
  pine(681,309,280,ink,true);pine(633,291,127,stone,true);
 }else if(chapter===3){
  for(let x=670;x<720;x+=39){
   const y=r(84,181);
   rect(x,y,23,323-y,stone);rect(x,y,5,323-y,far);
   rect(x-2,y-6,27,8,ink);rect(x-5,y-9,33,6,stone);
   for(let j=y;j<292;j+=21)rect(x,j,23,1,ink);
  }
  for(let i=0;i<12;i++)shard(r(293,353),319,r(4,9),r(12,34),stone,far,r(-9,12));
 }else{
  for(let i=0;i<27;i++){
   const x=i<9?r(295,345):r(584,712);
   shard(x,r(297,357),r(4,13),r(31,95),0x5a1639,0xf44728,r(-19,15));
  }
  chain(584,-46,714,228,79);chain(261,-51,402,-35,72);
 }
 // O contorno esquerdo permanece atrás da legenda.
 for(let j=0;j<25;j++){
  const x=r(0,260);
  if(chapter===2)pine(x,312,r(75,186),stone,true);
  else if(chapter===0)tomb(x,332,r(29,102),stone);
  else if(chapter===1)branch(x,327,x-12,r(20,163),13,stone,1,true);
  else if(chapter===3)shard(x,345,14,r(58,138),ink,stone,-25);
  else spire(x,329,r(6,17),r(28,123),ink,far);
 }
}
// Horizonte contínuo para a câmera das arenas. O eixo local 504 acompanha o centro do mundo.
async function panorama(){
 data=Buffer.alloc(W*(H+headroom)*4);
 offset=0;skyLayer();offset=W/2-504;
 const L=-offset,R=W-offset;
 for(let x=L;x<R;x+=r(7,chapter===2?48:25)){
  if(abs(x-504)<173||chapter===1)continue;
  const y=r(199,259),h=r(48,128),w=r(12,38);
  if(chapter===0){
   if(random()<.78)pine(x,y,h*.63,mix(far,stone,random()*.7));
   else spire(x,y,r(4,12),h,far,haze);
  }else if(chapter===2){
   const v=y-h*1.57;
   poly(far,[x-h,268,x,v,x+h,268]);
   poly(mix(haze,far,.46),[x-h,268,x,v,x-8,v+67,x-6,268]);
   poly(sun,[x-25,v+32,x,v,x+19,v+24,x+2,v+16,x-9,v+31,x-10,v+20]);
  }else if(chapter===3){
   poly(mix(far,haze,random()*.83),[x-w*2,261,x-w,y-h/2,x-w,y-h,x+w,y-h,x+w,y-h/3,x+w*2,260]);
   rect(x-w,y-h,w*2,2,haze);
  }else{
   poly(mix(far,stone,random()),[x-h*.53,256,x,y-h,x+h,256]);spire(x,247,r(3,12),h,stone,sun);
  }
 }
 [castle,forest,ice,bones,caldera][chapter]();
 if(chapter===0){
  for(let x=L;x<R;x+=216)if(x+216<400||x>662)bridge(x,188,6,36,90,stone,far);
 }
 for(let x=L;x<R;x+=r(22,60)){
  if(abs(x-504)<174)continue;
  if(chapter===1){
   branch(x,249,x+r(-32,27),-115,r(8,16),stone,1,true);
   if(x%3===0)web(x,127,58,93);
   bough(x,r(15,77),r(17,54),24);
   for(let n=0;n<6;n++)line(x+r(-26,26),r(24,59),x+24,r(72,161),0x83daa0,1,.26);
   glow(x,206,47,54,0x67ffc5,.52);
  }else if(chapter===2){
   for(let j=0;j<15;j++)pine(x+r(-36,36),r(218,258),r(37,89),stone,true);
  }else if(chapter===3){
   if(random()>.69)for(let j=0;j<5;j++){
    const a=x+j*12,b=r(202,218);
    for(let k=0;k<6;k++)pathCurve(a-16+k,b+29,a+k,b-41+j*5,-12,k<2?sun:far);
   }
  }else if(chapter===4){
   cliff(x,175,r(30,59),90,ink,far,haze);
   for(let j=0;j<3;j++)rect(x+j*3,185+r(-4,2),r(2,4),76,j===1?0xffdf6c:0xfa401a,.82);
  }else if(random()<.48)spire(x,244,r(6,14),r(41,125),stone,magic);
  glow(x,245,97,29,haze,.56);
 }
 if(chapter!==3)water();
 const slug=['crypt','forest','snow','desert','volcano'][chapter];
 const dest=path.join(__dirname,'../assets/horizons');fs.mkdirSync(dest,{recursive:true});
 await sharp(data,{raw:{width:W,height:H+headroom,channels:4}})
  .resize(1008,135,{fit:'fill'}).sharpen({sigma:.72,m1:1.1,m2:1.8}).png({palette:true,colours:256,dither:.13}).toFile(path.join(dest,slug+'.png'));
}
function save(label){
 const p=path.join(dest,(chapter+1)+'-'+label+'.png');
 return sharp(data,{raw:{width:W,height:H,channels:4}}).png({palette:true,colours:256,dither:.16}).toFile(p);
}
(async()=>{
 for(chapter=0;chapter<5;chapter++){
  [night,sky,haze,sun,far,stone,ink,magic]=palettes[chapter];
  if(process.argv.includes('--desert')&&chapter!==3)continue;
  if(process.argv.includes('--twilight')&&chapter>1)continue;
  seed=8721+chapter*539;
  if(wide){await panorama();continue}
  data=Buffer.alloc(W*H*4);skyLayer();await save('sky');
  data=Buffer.alloc(W*H*4);[castle,forest,ice,bones,caldera][chapter]();
  if(chapter!==3)water();
  await save('realm');
  data=Buffer.alloc(W*H*4);front();await save('cliff');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
