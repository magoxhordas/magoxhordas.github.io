/* Luar sobre a ponte. Cenário em uma grade de 512 × 288, sem texturas externas. */
(function(){
'use strict';
const art=document.querySelector('#main-menu .mp-arte');
const layer=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const sky=layer(512,288),lights=layer(512,288);
let c=sky.getContext('2d'),seed=74089;
const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
const r=(a,b)=>Math.floor(a+rnd()*(b-a+1));
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function stroke(x,y,u,v,col,size=1){
 const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
 for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,size,size,col);
}
function disk(x,y,a,b,col){
 for(let i=-b;i<=b;i++){
  const w=Math.round(Math.sqrt(1-(i/b)**2)*a);
  rect(x-w,y+i,2*w+1,1,col);
 }
}
function glow(x,y,size,color){
 const g=c.createRadialGradient(x,y,0,x,y,size);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 rect(x-size,y-size,size*2,size*2,g);
}
function poly(col,...p){
 for(let y=Math.min(...p.filter((v,i)=>i%2));y<=Math.max(...p.filter((v,i)=>i%2));y++){
  const cuts=[];
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
   if((p[i+1]>y)!==(p[j+1]>y))cuts.push(Math.round(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1])));
  }
  cuts.sort((a,b)=>a-b);
  for(let i=0;i<cuts.length;i+=2)rect(cuts[i],y,cuts[i+1]-cuts[i]+1,1,col);
 }
}
const ink='#060c1d',mist='#72bbd2',stars=[];
const grad=c.createLinearGradient(0,0,0,230);
['#070c20','#112344','#255585','#4783a2','#76b5b9','#23436a'].forEach((a,i)=>grad.addColorStop(i/5,a));
rect(0,0,512,288,grad);
glow(344,91,138,'#8af5ff9c');glow(349,87,87,'#71dcffe0');
for(let i=0;i<580;i++){
 const x=r(0,512),y=r(0,147);
 rect(x,y,1,1,['#a3d6ff42','#8ec6f974','#b3e9ff9a'][i%3]);
 if(i%27===0)stars.push([x,y]);
}
disk(345,86,47,47,'#a1e7ff77');disk(345,86,45,45,'#b9eafa');disk(345,85,44,44,'#e1ffff');
for(let i=0;i<82;i++){
 const x=r(-36,36),y=r(-37,38);
 if(x*x+y*y<1280)disk(345+x,86+y,r(1,7),r(1,5),x>0?'#a4e0f234':'#b6edf32f');
}
for(let i=0;i<84;i++){
 const x=r(30,540),y=r(12,148);
 if(Math.hypot(x-345,y-86)<48&&y<108)continue;
 const col=y<60?'#14244664':'#97e2f425';
 for(let j=0;j<6;j++)disk(x+r(-20,20),y+r(-4,0),r(6,41),r(1,4),col);
 rect(x-44,y,94,1,'#b8f2ff20');
}
function mountains(base,col,offset){
 for(let x=0;x<512;x++){
  const y=base+Math.sin(x*.057+offset)*10+Math.sin(x*.11)*4+Math.sin(x*.32+offset)*2+r(-2,2);
  rect(x,y,1,210-y,col);
  if(rnd()<.2)rect(x,y-r(2,9),1,10,col);
 }
}
mountains(147,'#5288a6',3);
mountains(163,'#366689',2);
function spire(x,y,w,h,body,side,roof,lit){
 const a=x-w,b=x+w;
 rect(a,y,w*2,206-y,body);rect(x,y,w,206-y,side);
 rect(b-1,y,1,206-y,'#78c1d6a0');
 poly(roof,a-2,y,x,y-h,b+2,y);
 stroke(x,y-h,b+1,y,side);rect(x,y-h-6,1,9,body);
 rect(a-2,y,2*w+4,2,body);rect(a-1,y+3,2*w+2,1,roof);
 for(let i=y+7;i<185;i+=11){
  for(let j=a+2;j<b-1;j+=3){
   const bright=rnd()<lit;
   rect(j,i,1,r(2,5),bright?'#ffca81':roof);
   if(bright)glow(j,i+2,5,'#ffaa5b5e');
  }
  if(rnd()<.48)rect(a-1,i+7,2*w+2,1,body);
 }
}
for(let i=0;i<32;i++)spire(r(161,485),r(118,170),r(2,6),r(8,30),'#2e5577','#407296','#264966',.04);
function bridge(x,y,count,w,col){
 for(let i=0;i<count;i++){
  const l=x+i*w;
  rect(l,y,w,5,col);
  for(let j=0;j<w;j++){
   const d=Math.abs(j-w/2)/(w*.44);
   rect(l+j,y+4,1,d>=1?201-y:Math.floor(12*(1-Math.sqrt(1-d*d))),col);
  }
  rect(l-1,y-5,3,10,col);rect(l-1,y-6,3,1,mist);
  for(let k=0;k<w;k+=4)rect(l+k,y-2,2,2,col);
 }
}
bridge(162,143,12,26,'#1c3958');
for(let j=0;j<18;j++)spire(r(231,301),r(106,146),r(4,9),r(11,25),'#1e385e','#32547a','#122845',.06);
const tower=(x,y,w,h)=>spire(x,y,w,h,'#10213f','#1c385b','#0a1831',.15);
tower(269,85,9,44);tower(258,99,5,34);tower(281,103,6,40);tower(237,129,8,29);
tower(303,118,6,26);tower(274,119,11,29);tower(251,139,11,30);
for(const x of [265,270,275]){
 rect(x,89,2,9,'#ffbf83');glow(x,93,8,'#ff9f5870');
}
mountains(176,'#152d4c',1);
glow(347,171,84,'#79efffe0');
bridge(283,168,6,31,'#102840');
for(let i=0;i<12;i++)tower(r(433,505),r(103,165),r(5,12),r(18,48));
for(let i=0;i<24;i++){
 const x=r(209,500),y=r(174,205);
 disk(x,y,r(17,51),r(2,5),'#99e6f21c');
}
rect(0,204,512,84,'#0b1935');glow(342,207,68,'#478eae');
for(let i=0;i<410;i++){
 const x=r(228,406),y=r(204,270),w=r(1,14);
 rect(x,y,w,1,Math.abs(x-340)<r(2,29)?'#87dded90':'#75bad34f');
}
// Cornija, contrafortes e lampiões.
for(const [x,y,w] of [[470,22,14],[505,15,19],[186,56,16],[131,68,24]]){
 rect(x-w,0,w*2,287,ink);
 for(let j=0;j<229;j+=12){
  rect(x-w-1,j,3,11,'#213756');rect(x-w+5,j,1,11,'#101c32');
  rect(x-w-1,j,1,8,'#3a5670');
 }
 for(const k of [y,y+14,171,180]){rect(x-w-5,k,w*2+10,5,ink);rect(x-w-5,k,w+1,1,'#34536e')}
}
poly(ink,451,0,512,0,512,90,467,89,459,64,452,49,438,36,422,29,391,22,343,0);
poly(ink,0,0,319,0,260,18,238,29,218,48,204,77,196,123,182,208,0,230);
for(let x=0;x<512;x+=2){
 if(x>282&&x<381)continue;
 const y=x>380?Math.max(0,(x-360)*.29):Math.max(0,(307-x)*.36);
 for(let i=0;i<4;i++)disk(x+r(-7,7),y+r(-10,7),r(1,7),r(1,4),ink);
 if(rnd()<.43){
  const h=r(6,39);
  rect(x,y,1,h,ink);
  for(let j=1;j<h;j+=r(1,7))rect(x+(j%2?-2:1),y+j,2,2,ink);
 }
}
function lantern(x,y){
 rect(x,0,1,y,ink);
 for(let i=y;i>0;i-=5)rect(x-1,i,3,2,ink);
 glow(x,y+7,25,'#fd904466');
 rect(x-4,y,9,13,ink);rect(x-2,y+2,5,9,'#e58651');rect(x-1,y+3,3,6,'#fff5bc');
 rect(x-5,y+1,11,1,'#a95238');rect(x,y+12,1,6,ink);rect(x-1,y+16,3,2,ink);
}
lantern(433,84);lantern(222,110);
poly(ink,0,169,149,167,203,194,248,223,266,250,308,289,0,289);
poly(ink,350,218,368,211,411,211,443,209,471,183,511,152,511,289,389,289,396,273,379,269,380,253,363,247,366,236,353,234);
for(let j=0;j<6;j++){
 let x=[351,355,365,378,383,396][j],y=216+j*11;
 while(x<498){
  const w=r(9,30);
  rect(x,y,w,10,'#101932');rect(x,y,w-2,2,j<1?'#6393ae':'#233452');
  rect(x,y,2,9,j<1?'#a2ebef':'#2b405a');
  rect(x+3,y+3,r(3,7),1,'#293b5a');x+=w+1;
 }
}
for(let x=353;x<511;x++){
 const y=214-r(0,3)-Math.max(0,x-425)*.45;
 rect(x,y,1,217-y,ink);
 if(x>412||x<382){
  stroke(x,y,x+r(-2,4),y-r(2,10),ink);
  rect(x,y-r(1,5),1,1,rnd()<.6?'#64c7ce':'#477593');
 }
 if(x<429)rect(x,y,1,1,'#98d6e2');
}
for(let i=0;i<47;i++){
 const x=r(416,506),y=r(170,238);
 if(x<451&&y<204)continue;
 stroke(x,y+1,x-2,y+11,'#0a1427');rect(x,y,2,2,i%3?'#65b5d1':'#ffbf76');
}
// Viajante de perfil. Chapéu, casaco e cajado são silhuetas distintas.
const plum='#26244c',rim='#91dcf1';
rect(386,201,5,12,ink);rect(396,201,5,12,ink);rect(383,210,7,3,ink);rect(394,210,8,3,ink);
poly(ink,388,179,399,180,407,199,428,206,411,211,396,207,383,208,386,191);
poly('#403565',391,185,397,184,406,200,420,206,407,205,398,201,400,206,388,205);
poly(plum,393,186,398,187,400,196,412,205,397,200,395,194,392,204,388,204);
stroke(389,186,384,206,rim);stroke(389,188,389,200,'#619bb8');
disk(392,178,8,9,ink);rect(385,177,2,2,'#ffe59d');rect(389,177,2,2,'#ffe59d');
poly('#c15345',385,183,396,182,405,186,414,185,426,180,435,182,426,183,416,189,410,190,415,193,400,190,397,186,389,187);
stroke(385,183,396,182,'#ffcc89');stroke(409,188,426,181,'#f59167');
poly(ink,374,176,384,170,389,156,402,150,398,158,405,168,415,174,396,176,385,175);
poly('#4e487f',376,174,386,169,390,157,400,152,395,158,403,168,412,173,392,171);
poly(plum,384,172,394,159,393,165,403,171);
stroke(375,174,386,169,rim);stroke(386,169,390,157,rim);stroke(390,157,401,151,rim);
stroke(387,168,400,166,'#d7956e');rect(388,166,3,3,'#fbe7a4');
stroke(377,181,375,212,'#261928',2);stroke(376,183,375,212,'#dd8961');
stroke(388,188,379,193,ink,4);stroke(387,188,378,192,'#a98ea7');
rect(376,192,4,3,'#fcbe83');glow(376,178,19,'#f4893777');
disk(377,178,2,4,'#ffb654');rect(376,176,2,4,'#fffcc8');
for(const [x,y] of [[329,87],[339,92],[334,98],[372,68],[366,73]]){
 stroke(x-3,y-1,x,y+1,ink);stroke(x,y+1,x+3,y-2,ink);
}
const backdrop='url('+sky.toDataURL()+')';
document.documentElement.style.setProperty('--lune-scene',backdrop);
art.replaceChildren(sky,lights);art.setAttribute('aria-hidden','true');
c=lights.getContext('2d');
const motes=Array.from({length:67},()=>[r(2,512),r(0,282),r(4,15),rnd()]);
const menu=art.parentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let timer;
function draw(){
 clearTimeout(timer);
 if(document.hidden||!menu.offsetHeight)return;
 const still=reduced.matches||document.body.classList.contains('rv-still')||GameSettings.getCombatFx().reduzirMovimento;
 const t=still?0:performance.now()/1000;
 c.clearRect(0,0,512,288);
 for(const [x,y] of stars){
  if(Math.hypot(x-345,y-86)<50||x<221||x>440)continue;
  c.globalAlpha=.42+.36*Math.sin(t*2+x);
  rect(x-1,y,3,1,'#acdeff');rect(x,y-2,1,5,'#acdeff');
 }
 for(const [x,y,v,f] of motes){
  const u=x+Math.sin(t*.75+f*8)*8,b=(y+288-t*v%288)%288;
  c.globalAlpha=(.6+.38*Math.sin(t*1.5+x))*(x<205?.46:1);
  rect(u,b,f>.9?2:1,1,f>.65?'#ffb372':'#b5eaf5');
  if(f>.85)glow(u,b,4,'#ffad5988');
 }
 c.globalAlpha=.66+Math.sin(t*4)*.11+Math.cos(t*9)*.08;
 for(const [x,y] of [[433,91],[222,117],[377,178]])glow(x,y,13,'#ffb35eaa');
 c.globalAlpha=1;
 if(!still)timer=setTimeout(draw,65);
}
new MutationObserver(draw).observe(menu,{attributes:true,attributeFilter:['style','class']});
document.addEventListener('visibilitychange',draw);document.addEventListener('mx-motion',draw);reduced.addEventListener('change',draw);draw();
})();
