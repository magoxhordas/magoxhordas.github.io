// As travessias. Matrizes de pixels inteiros e ruído determinístico, sem fontes ou texturas externas.
// node scripts/build-crossings.cjs
const sharp=require('sharp'),fs=require('node:fs'),path=require('node:path');
const dest=path.join(__dirname,'../assets/crossings');
fs.mkdirSync(dest,{recursive:true});
const W=704,H=396,{sin,cos,floor,abs,round,min,max,sqrt,PI}=Math;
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
 x=round(x);y=round(y);
 if(x<0||x>=W||y<0||y>=H||a<=0)return;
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
 ['090e2b','244678','52bfb8','f6d68b','153050','08132a','04081b','82ffdc'],
 ['100e2c','55304e','be5a79','ffc575','45204a','200f31','0c0b21','ff8094'],
 ['071237','225387','93dff6','e8fcff','244985','131f55','080e2c','8bfff4'],
 ['2a123e','c94c45','ffb55c','fff3a0','8d3946','4c203b','1a112b','ffe596'],
 ['210e31','a22045','ff6d37','ffd26a','81223a','351331','100d26','ff9c4b']
].map(p=>p.map(color));
let night,sky,haze,sun,far,stone,ink,magic;
function skyLayer(){
 const [cx,cy,size]=[[472,123,81],[484,126,96],[496,107,60],[536,112,71],[498,124,98]][chapter];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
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
 for(let i=0;i<480;i++){
  const x=r(0,W),y=r(0,178);
  if(i%41===0)star(x,y,magic,1);else put(x,y,0xffebc3,.18+random()*.56);
 }
 glow(cx,cy,size*2.5,size*2.5,chapter===0?magic:sun,.92);
 // Lua, eclipses e mares de basalto.
 if(chapter!==1&&chapter!==4){
  oval(cx,cy,size+1,size+1,sun,.5);
  for(let j=-size;j<=size;j++)for(let i=-size;i<=size;i++)if(i*i+j*j<=size*size){
   const n=fb(i*.043+15,j*.041);
   let col=mix(0xfffde1,chapter===3?0xffac34:magic,.45+j/size*.4);
   if(chapter!==3)col=mix(col,sky,(n>.64?.23:n>.57?.14:n>.49?.06:0));
   put(cx+i,cy+j,col);
  }
  if(chapter===3){
   oval(cx-19,cy-23,size-4,size-4,0x952f44);
   glow(cx-18,cy-35,85,91,0x391538,.93);
   star(cx+34,cy-65,sun,5);
  }
 }else if(chapter===4){
  oval(cx,cy,size,size,0xff7640,.74);oval(cx,cy,size-4,size-4,0x67173c);
  glow(cx,cy,133,116,0xff4d1b,.76);
 }
 if(chapter!==1){
  for(let y=0;y<200;y++)for(let x=0;x<W;x++){
   const v=fb(x/96+chapter*5,y/21+sin(x*.008)*.89);
   const base=mix(night,sky,.05+y/220);
   if(v>.545){
    let col=v>.635?base:mix(base,far,.52);
    if(v<.58&&fb(x/96+chapter*5,(y+1)/21+sin(x*.008)*.89)<v)col=mix(col,sun,.4);
    put(x,y,col,clamp(.34+(v-.54)*4)*(.87-y*.001));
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
function castle(){
 // Ilhas de pedra, aquedutos e torres em contraluz.
 for(let i=0;i<55;i++){
  const x=r(28,700),y=r(199,249);
  if(x>385&&x<610)spire(x,y,r(2,5),r(9,43),mix(far,haze,.23),haze,false);else pine(x,y,r(23,52),far);
 }
 glow(416,231,255,66,haze,.86);
 bridge(262,209,7,32,86,far,mix(haze,far,.6));
 bridge(544,185,6,33,113,stone,far);

 for(let i=0;i<36;i++){
  const x=r(425,581),h=r(23,68)-floor(abs(503-x)*.2);
  spire(x,189,r(3,7),h,mix(stone,far,.42),magic,false);
 }
 for(const [x,w,h,tip] of [[441,7,54,22],[570,8,63,31],[464,10,83,28],[544,11,77,32],[485,8,109,29],[523,6,101,22],[504,12,125,32]]){
  spire(x,193,w,h,stone,magic,true,tip);
 }
 for(let i=0;i<30;i++){
  const x=r(429,575);
  spire(x,194,r(2,6),r(15,51),ink,i%3?magic:sun);
 }
 rect(458,157,91,42,stone);
 for(let i=458;i<549;i+=5)rect(i,154,3,5,ink);
 for(let x=462;x<549;x+=6)rect(x,164,2,6,choose([ink,magic,far]));
 spire(486,203,10,62,ink,magic,true,28);spire(525,203,10,62,ink,magic,true,28);
 rect(496,164,19,35,ink);
 poly(magic,[498,202,498,177,505,167,512,177,512,202]);
 rect(500,178,10,24,haze);glow(505,185,25,35,magic,.8);star(505,154,magic,4);
 for(let i=0;i<4;i++)rect(500+i*3,178,1,23,stone,.7);
 for(let i=0;i<6;i++){
  const x=426+i*31;
  cliff(x,184+abs(i-2.5)*4,24,93,stone,far,far);
 }
 for(let i=0;i<95;i++){
  const x=r(371,642),y=r(212,271);
  if(x>452&&x<555)continue;
  pine(x,y,r(10,41),stone);
 }
 // Entre as torres, o caminho desce até o rio.
 for(let j=0;j<55;j++){
  const x=505-j*.59,w=7+round(j*.24);
  rect(x-w,192+j,w*2,1,j%3?far:mix(far,haze,.68));put(x-w,192+j,magic);
 }
 for(let i=0;i<5;i++){
  const x=414+i*42;
  if(i===2)continue;
  for(let y=202;y<245;y++)rect(x+floor(y*.01),y,r(1,5),1,haze,.5);
  glow(x,236,15,36,magic,.4);
 }
 for(let i=0;i<24;i++)glow(r(312,662),r(235,267),r(37,92),r(13,34),haze,.36);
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
function forest(){
 glow(480,172,186,190,0xf77492,.92);
 for(let i=0;i<43;i++){
  const x=r(0,710),w=r(3,12),y=r(186,253),c=mix(far,haze,random()*.65);
  poly(c,[x-w*2,y,x-w,y-23,x-w+9,0,x+w,0,x+w,y-23,x+w*2,y],.56);
  if(i%5===0)branch(x,y-100,x+r(-83,82),r(30,84),5,c,2,true);
 }
 for(let j=0;j<12;j++)glow(r(377,597),r(156,242),r(45,119),r(33,98),0xf58788,.54);
 // Bosque de casulos. A árvore central abraça uma passagem.
 for(const [x,y,u,v,w] of [[365,206,319,-11,23],[635,221,678,-17,28],[542,157,594,-12,34],[388,206,407,-33,15],[523,114,478,-9,21]]){
  branch(x,y,u,v,w,stone,2,true);
 }
 branch(509,120,435,68,14,stone,3,true);
 branch(537,113,645,64,19,stone,3,true);
 branch(383,126,477,86,9,stone,3,true);
 for(let j=0;j<6;j++){
  const x=j<3?433+j*14:548+j*10;
  branch(x,237,508,112+j*3,22,stone,0,false);
  for(let i=0;i<10;i++){
   const off=r(-16,18),v=choose([ink,far,0x713657,stone]);
   trace(v,[x+off,230,x+off,210,x*.82+510*.18+off,185,508+off,148,512+off,122],1,.57);
  }
 }
 for(let i=0;i<65;i++){
  const x=r(480,555),w=r(3,8),y=r(64,121);
  oval(x,y,w,w*1.4,choose([stone,far,ink]));
  if(i%3===0)line(x,y+2,x-3,y+r(11,38),ink);
 }
 for(const [x,y,w,h] of [[416,96,67,64],[582,81,56,60],[624,168,50,78],[374,173,62,80]])web(x,y,w,h);
 // Oito rubis, gravados numa máscara de casca.
 for(const s of [-1,1]){
  const mirror=p=>p.map((n,i)=>i%2?n:512+s*n);
  poly(ink,mirror([0,91,31,104,44,90,34,135,11,153,0,165]));
  poly(0x692b50,mirror([0,88,15,96,31,107,42,91,35,127,21,143,2,155]));
  poly(stone,mirror([0,93,17,102,30,115,38,102,29,132,10,144,0,159]));
  for(let i=0;i<7;i++){
   const x=i*4;trace(i%3?far:ink,mirror([x,99+x*.53,x+3,120,x/2,149-x*.2]),1);
  }
  for(const [u,y,size] of [[7,126,6],[20,121,4],[25,112,2],[13,114,2]]){
   const x=512+s*u;
   oval(x,y,size+2,size+3,ink);oval(x,y,size,size+1,0xff3768);
   oval(x,y,size*.51,size,0xffca7d);glow(x,y,19,18,0xff4263,.55);
   put(x,y-1,0xfff2bf);
  }
  poly(0xffb488,mirror([14,143,20,140,15,154,4,166,10,150]));
  poly(far,mirror([19,143,15,154,4,166,12,154]));
 }
 for(let i=0;i<110;i++){
  const x=r(303,690),y=r(204,267);if(abs(x-510)<60)continue;
  oval(x,y,17,7,choose([far,stone,ink]));
  if(i%4===0)glow(x,y-2,19,13,0xff8ab7,.57);
 }
 for(let i=0;i<30;i++){
  const x=r(339,688),y=r(9,90),l=r(26,82);
  if(abs(x-510)<40)continue;
  line(x,y,x,y+l,0xead4f1,1,.55);
  oval(x,y+l,3,7,0xa6759d);oval(x-1,y+l,2,6,0xead4f1);
 }
 for(let i=0;i<23;i++)glow(r(315,639),r(219,258),r(42,104),r(6,23),0xef75a1,.45);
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
function bones(){
 // Regiões desérticas em faixas de luz quente.
 for(let i=0;i<37;i++){
  const x=r(225,709),y=r(132,210),w=r(4,18),c=mix(far,haze,random()*.61);
  poly(c,[x-w*4,243,x-w,y+26,x-w*.85,y,x+w,y,x+w,y+20,x+w*4,243]);
  rect(x+w-1,y,2,r(16,45),sun,.36);
 }
 glow(478,189,195,94,haze,.93);
 for(let i=0;i<4;i++){
  for(let x=0;x<W;x++){
   const y=round(184+i*24+10*sin(i*4+x*.026)+11*noise(x/63,i));
   rect(x,y,1,H-y,mix(haze,stone,.2+i*.17));rect(x,y,1,2,sun,.41);
  }
 }
 for(let j=0;j<7;j++){
  const x=607+j*14,y=138+j*8,w=32-2*j;
  for(let i=0;i<9;i++){
   const c=i<3?0xffb45d:i<6?0x9c4437:stone;
   pathCurve(x-27+i,y+88,x+7+i,y,-6,c);
   pathCurve(x+7+i,y,x+w+i,y-13,-4,c);
  }
 }
 const X=547,Y=145;
 const p=(c,...points)=>poly(c,points.map((v,i)=>i%2?v+Y:v+X));
 const bone=0xffc879,lit=0xffe5a2,ochre=0xc87542,tan=0x873941;
 // Chifres, vértebras e mandíbula contra o sol.
 for(const [x,y] of [[65,-68],[93,-39],[78,-2],[39,-51]]){
  p(stone,2,-6,34,-34,x-6,y+6,x,y,49,0,29,28);
  p(ochre,7,-12,30,-32,x,y,32,-22);
  p(bone,14,-20,31,-34,x,y,32,-30);
 }
 p(stone,-93,85,-83,74,-39,69,8,55,12,26,59,24,25,72,-7,87);
 p(ochre,-88,77,-45,70,18,53,41,43,10,73,-57,85);
 p(bone,-89,78,-52,70,6,54,16,52,-23,70);
 for(let j=0;j<11;j++){
  const x=-83+j*7,y=74-j*2;
  p(j%2?ochre:bone,x,y,x+5,y,x+4,y-r(6,15));
 }
 p(stone,-104,44,-95,26,-62,11,-33,-23,-4,-38,30,-34,56,-4,44,31,15,58,-12,46,-28,19,-74,47,-93,53);
 p(tan,-103,39,-90,25,-55,9,-32,-26,5,-37,42,-15,44,11,27,42,6,32,-6,11,-49,21,-81,42);
 p(ochre,-102,40,-89,23,-58,10,-40,-9,-24,-30,5,-38,35,-25,16,-11,24,16,6,24,-11,8,-45,19,-81,42);
 p(bone,-104,42,-91,24,-53,6,-33,-26,-2,-39,35,-26,2,-30,-20,-20,-36,5,-67,19);
 p(lit,-95,28,-88,22,-56,9,-32,-25,-52,8,-65,16);
 p(stone,-40,2,-27,-15,-6,-16,2,-8,-4,12,-23,12);
 p(ink,-38,3,-23,-12,-6,-12,-9,1,-21,7);
 p(tan,-42,4,-36,-11,-27,-16,0,-17,-23,-10);
 p(bone,-47,6,-37,-15,-22,-22,1,-22,-29,-14);
 p(ink,-90,34,-80,24,-72,24,-77,31);
 p(ink,11,-4,30,-15,30,4,15,15);
 p(tan,10,23,25,16,36,6,22,25,12,35);
 for(let j=0;j<11;j++){
  const x=-94+j*7,y=49-j*3;
  p(j%3?ochre:bone,x,y,x+6,y-4,x+2,y+r(7,16));
 }
 p(bone,-84,43,-77,40,-77,53,-72,65,-81,57);
 for(let i=0;i<220;i++){
  const x=r(-35,32),y=r(-24,35);
  if((x<-27||x>3)&&y<-14)rect(X+x,Y+y,r(1,2),1,stone,.37);
 }
 for(let j=0;j<1200;j++){
  const x=r(320,681),y=r(233,343);
  rect(x,y,r(1,7),1,choose([sun,stone,far]),random()*.33);
 }
 for(let i=0;i<32;i++){
  const x=r(357,653),y=r(219,267);oval(x,y,r(6,23),r(2,6),choose([stone,tan,ochre]));
  line(x-4,y-3,x+7,y-4,bone,1,.56);
 }
 for(let i=0;i<44;i++)glow(r(344,610),r(216,251),r(16,78),r(5,12),haze,.49);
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
  for(let x=0;x<W;x++){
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
  branch(703,349,689,-45,31,ink,0,false);
  branch(695,169,634,119,12,ink,0,true);
  branch(688,189,651,66,13,ink,1,true);
  branch(700,81,610,-8,14,ink,2,true);
  for(let j=0;j<9;j++){
   const x=r(567,669),y=r(304,326);
   if(chapter===0)tomb(x,y,r(17,61),ink);
   else mushroom(x,y,r(11,23));
  }
  if(chapter===0){tomb(324,304,60,ink);tomb(352,322,39,stone);}
  else{
   for(let i=0;i<32;i++)mushroom(r(267,357),r(289,326),r(6,25));
   web(645,167,82,98);
  }
 }else if(chapter===2){
  for(let i=0;i<15;i++){
   const x=i<4?r(286,362):r(563,705),y=r(292,341);
   shard(x,y,r(4,12),r(17,80),stone,rim,r(-31,19));
  }
  pine(681,309,280,ink,true);pine(633,291,127,stone,true);
 }else if(chapter===3){
  for(let x=646;x<720;x+=42){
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
function save(label){
 const p=path.join(dest,(chapter+1)+'-'+label+'.png');
 return sharp(data,{raw:{width:W,height:H,channels:4}}).png({palette:true,colours:256,dither:.16}).toFile(p);
}
(async()=>{
 for(chapter=0;chapter<5;chapter++){
  [night,sky,haze,sun,far,stone,ink,magic]=palettes[chapter];
  seed=8721+chapter*539;
  data=Buffer.alloc(W*H*4);skyLayer();await save('sky');
  data=Buffer.alloc(W*H*4);[castle,forest,ice,bones,caldera][chapter]();
  if(chapter!==3)water();
  await save('realm');
  data=Buffer.alloc(W*H*4);front();await save('cliff');
 }
})().catch(e=>{console.error(e);process.exitCode=1});
