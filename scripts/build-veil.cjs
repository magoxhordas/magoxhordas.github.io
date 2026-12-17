// Pixel art da Corte do Véu. 12 poses construídas por partes, sem reamostrar o quadro anterior.
const sharp=require('sharp'),fs=require('node:fs'),path=require('node:path');
global.window={};require('../src/blessings/blessing-data.js');
const dir=path.join(__dirname,'../assets/veil'),W=160,H=190,frames=12;
fs.mkdirSync(dir,{recursive:true});
const mix=(a,b,f)=>a.map((v,i)=>Math.round(v*(1-f)+b[i]*f));
const rgb=s=>s.match(/\w\w/g).map(c=>parseInt(c,16));
function portrait(d,idx,frame){
 const raw=Buffer.alloc(W*H*4),angle=frame*Math.PI/6,breath=Math.sin(angle),swing=Math.cos(angle);
 const accent=rgb(d.color),ink=rgb('080920'),black=rgb('030516'),gold=rgb('d59752'),sun=rgb('ffdf93'),rust=rgb('825049');
 const [a,b,c,m,h]=[.08,.19,.33,.52,.76].map(f=>mix(ink,accent,f)),white=mix(accent,[255,255,255],.68);
 const id=d.id,is=(...names)=>names.includes(id);
 let side=1,y0=0,x0=0;
 function dot(x,y,col){
  const X=80+Math.round(x*side+x0),Y=Math.round(y+y0);
  if(X<0||X>=W||Y<0||Y>=H)return;
  const k=(X+Y*W)*4;
  raw[k]=col[0];raw[k+1]=col[1];raw[k+2]=col[2];raw[k+3]=255;
 }
 function line(col,x1,y1,x2,y2,w=1){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1))));
  for(let i=0;i<=n;i++)for(let j=0;j<w;j++)dot(x1+(x2-x1)*i/n+j,y1+(y2-y1)*i/n,col);
 }
 function path(col,...p){for(let i=2;i<p.length;i+=2)line(col,...p.slice(i-2,i+2));}
 function shape(col,...p){
  const ys=p.filter((_,i)=>i%2);
  for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++){
   const xs=[];
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if((p[i+1]>y)!==(p[j+1]>y))xs.push(p[i]+(y-p[i+1])*(p[j]-p[i])/(p[j+1]-p[i+1]));
   }
   xs.sort((a,b)=>a-b);
   for(let j=0;j<xs.length;j+=2)for(let x=Math.ceil(xs[j]);x<=xs[j+1];x++)dot(x,y,col);
  }
  path(col,...p,p[0],p[1]);
 }
 function both(fn){for(side of [-1,1])fn();side=1;}
 function gem(x,y,r,col=accent){
  shape(col,x-r,y,x,y-1.6*r,x+r,y,x,y+1.6*r);
  if(r>=2){shape(mix(col,ink,.45),x-r,y,x,y,x,y+1.5*r);line(white,x,y-r,x,y);}
 }
 function spark(x,y,r=3){
  line(accent,x-r,y,x+r,y);line(accent,x,y-r-1,x,y+r+1);dot(x,y,white);
 }
 function strand(x,y,l,k,shade){
  for(let i=0;i<l;i++){
   const xx=x+i*k+Math.sin(angle+side+i*.08+x*.7)*(i/l)*7;
   line(i%7===0?gold:shade,xx,y+i,xx+1-i/l,y+i+1);
   if(i===l-1)gem(xx,y+i,1.6);
  }
 }
 const beast=is('orun','oth','sira','sovel','zhara');
 const heavy=is('kavra','brum','mirea','oth');
 const silk=is('laume','velis','yss','ereme','corim');
 // Sombra do manto e véus compridos ao vento.
 both(()=>{
  for(let j=0;j<5;j++){
   const x=17+j*4,drift=5*Math.sin(angle+j+side),y=55+j*6;
   shape(j%2?b:ink,x,y,x+5,y+8,x+15,y+52,x+29+drift,161-j*3,x+5,y+70);
   strand(x+4,y+8,73-j,.48,j%2?m:b);
  }
  if(is('velis','sovel')){
   const tip=70+6*swing,top=is('velis')?17:32;
   for(let j=5;j>=0;j--){
    const x=tip-j*2,y=top+j*14+side*2+breath*4;
    shape(ink,14,81,x-11,y+6,x,y,x-4,y+20,x-21,y+38,19,107);
    shape(j%2?b:c,18,87,x-5,y+7,x-11,y+21,x-21,y+26);
    path(h,21,81,x-11,y+6,x,y);
    line(m,x-13,y+14,x-4,y+6);
    if(is('velis')&&j%2===0){
     gem(x-17,y+18,7,ink);gem(x-17,y+18,4,h);gem(x-17,y+18,2,black);
     for(let i=0;i<4;i++)dot(x-13+i*2,y+8-i,sun);
    }
   }
  }
  if(is('laume')){
   // Harpa com duas caixas de ressonância. As cordas vibram em sequência.
   for(let j=0;j<8;j++){
    const x=29+j*5;
    line(j%2?sun:m,x,48-Math.round(j*j*.45),x+Math.sin(j+angle)*2,102);
   }
   shape(ink,20,46,51,32,65,11,72,34,67,90,43,123,58,79,61,39,22,53);
   path(gold,22,46,51,32,65,11,72,34,67,90,43,123);
   path(m,21,48,52,35,66,16,70,34,64,88,47,111);
   gem(64,36,5,sun);gem(64,36,3);gem(47,38,2);
  }
  if(is('sira','zhara','oth','mirea')){
   for(let j=0;j<3;j++){
    const x=55+j*9,y=38+j*20+breath*5;
    shape(ink,28,99,x-6,y+38,x,y+12,x-7,y,x+8,y+12,x+6,y+46,40,133);
    path(c,x-5,y+3,x+5,y+16,x+2,y+41,40,124);
    path(h,x-4,y+4,x+6,y+15,x+7,y+26);
    if(is('zhara'))gem(x+1,y+22,3,gold);
   }
  }
 });
 y0=Math.round(1.4*breath);
 both(()=>{
  const r=heavy?59:46,edge=side<0?h:c;
  shape(black,-1,66,18,64,r,91,r+8,130,76,189,-1,189);
  shape(a,10,79,r,94,r+4,131,70,179,46,162,53,183,14,146);
  shape(b,16,75,r-2,92,r+2,116,42,101,54,147,29,118,24,161,14,123);
  shape(c,17,73,r-2,94,34,91,39,108,22,94);
  path(edge,21,73,r,92,r+5,126);
  for(let j=0;j<4;j++){
   const x=r-19+j*5,y=89+j*4;
   shape(j===0?b:ink,x,y,x+5,y+7,x+j*4+4*swing,152+j*9,x-6,y+17);
   line(j===0?c:b,x,y+4,x+4,y+12);
  }
  if(heavy||is('corim','sovel')){
   // Lâminas de ombreira sobrepostas.
   for(let i=2;i>=0;i--){
    const x=r+i*2,y=97+12*i,up=is('kavra','sovel')?26:12;
    shape(ink,14,y-15,x-15,y-17,x+2,y-up,x+6,y+13,x-7,y+8,30,y+14);
    shape(c,19,y-14,x-16,y-14,x,y-up+3,x-6,y,31,y+10);
    shape(b,31,y+10,x-6,y,x+1,y-up+4,x+4,y+8,x-6,y+5);
    path(gold,25,y+4,31,y+11,x-6,y+4,x+4,y+9);
    line(edge,33,y-15,x-14,y-15);gem(x-10,y-4,2);
   }
  }else{
   for(let i=0;i<3;i++){
    const y=91+i*8;
    shape(i===0?b:a,19,y-11,43,y,51,y-3,43,y+6,49,y+7,21,y+13);
    path(i===0?gold:c,18,y-10,43,y,51,y-3);
   }
  }
  // Peitoral e correntes.
  for(let i=0;i<3;i++){
   const y=82+i*9;
   shape(i===2?a:b,0,y+17,28,y-4,21,y+19,0,y+42);
   shape(ink,0,y+26,28,y-4,19,y+19,0,y+40);
   path(i===1?gold:c,0,y+27,17,y+11,28,y-3);
  }
  for(let x=1;x<41;x++){
   const y=119-Math.round((x-11)**2/41);
   dot(x,y,x%3?rust:sun);dot(x,y+1,x%3?gold:ink);
   if(x%7===0)gem(x,y+5,1.5,x%2?accent:gold);
  }
  for(let i=0;i<3;i++)strand(11+i*5,124-i*5,53-i*5,.11,i===0?gold:c);
 });
 gem(0,110,9,black);gem(0,110,7,gold);gem(0,110,6,ink);gem(0,110,4);
 line(rust,0,120,0,152);gem(0,136,2,sun);
 // Os mantos contam a história de cada ofício.
 both(()=>{
  if(is('sira','oth','orun')){
   for(let j=6;j>0;j--){
    const x=j*6,y=111-j*4+(j%2)*4;
    shape(ink,x-8,y-8,x+1,y-14,x+10,y-7,x+7,y-5,x+18,y+9,x+11,y+7,x+12,y+17,x,y+11);
    shape(is('sira')?h:c,x-8,y-7,x+2,y-11,x+9,y-7,x+5,y-5,x+14,y+6,x+8,y+4,x+10,y+13,x,y+7);
    path(is('sira')?white:h,x-7,y-7,x+1,y-13,x+9,y-7);
    line(m,x,y-5,x+6,y+4);
   }
  }
  if(is('mirea','zhara','brum')){
   for(let i=3;i>=0;i--){
    const y=94+i*11;
    shape(ink,0,y,28,y-18,20,y+5,0,y+22);
    shape(i%2?b:a,0,y+6,27,y-16,17,y+1,0,y+19);
    path(i===0?gold:m,0,y+19,18,y+2,26,y-11);
    path(c,2,y+14,12,y+3,21,y-4);
    gem(0,y+11,3,i%2?gold:accent);
   }
  }
  if(is('corim','ereme','nival','laume')){
   const x=is('corim')?16:27;
   shape(black,0,99,x+8,71,x,91,9,136,3,184,0,146);
   shape(is('ereme')?c:b,0,104,x+6,74,x,89,9,132,4,167,0,129);
   shape(a,0,114,x-1,87,6,134,4,148);
   path(gold,3,166,9,131,x,89,x+8,71);
   path(m,4,144,10,116,x-3,92);
   for(let j=1;j<=6;j++)gem(6+Math.sin(j*.9)*3,111+j*6,1.3,j%2===0?h:sun);
   gem(0,110,7,ink);gem(0,110,5,gold);gem(0,110,4,accent);
  }
  if(is('tulmo','velis','yss')){
   for(let j=0;j<6;j++){
    const x=j*5+10,y=105-j*3;
    path(gold,x,y,x+7,y+16,x+3,y+24);
    for(let k=0;k<3;k++)gem(x+3+k*2,y+4+k*6,2,k%2?m:h);
   }
  }
 });
 // Toucado, crina e contorno da máscara.
 y0=Math.round(breath*2+swing);
 both(()=>{
  const edge=side<0?h:m;
  if(is('orun','kavra','yss','velis','brum','oth')){
   const branch=is('orun','yss'),x=branch?42:31,y=branch?7:17+idx%4*2;
   shape(ink,12,59,18,40,x-7,y+21,x,y,x+2,y+24,22,62);
   shape(branch?gold:c,14,54,20,42,x-7,y+20,x,y+2,x-2,y+23,22,56);
   path(branch?sun:h,22,56,x,y+22,x,y+3);
   if(branch){
    for(let j=0;j<3;j++){
     const xx=x-15+j*7,yy=y+33-j*6;
     shape(gold,xx-2,yy,xx-6,yy-13,xx-4,yy-23-j*2,xx-3,yy-12,xx+2,yy-2);
     path(sun,xx-2,yy,xx-6,yy-13,xx-4,yy-22-j*2);
    }
    path(gold,x-4,y+26,x+9,y+17,x+12,y+7);spark(x+9,y+17,2);
   }
  }
  if(is('tulmo')){
   for(let i=0;i<4;i++){
    const x=18+6*i,y=28+i*10+side*3;
    path(b,x,y,12,y+31,16,75);
    shape(c,x-8,y+2,x-5,y-5,x+3,y-8,x+11,y-3,x+13,y+2,x,y+6);
    path(accent,x-7,y+2,x,y+5,x+12,y+2);gem(x+3,y-3,2);
   }
  }
  if(silk||beast){
   for(let j=0;j<6;j++){
    const x=17+j*2,y=52+j*6,end=x+6+Math.round(swing*3*side);
    shape(ink,7,y,x+4,y-7,end+5,y+21,end-3,y+14,end,y+30,7,y+13);
    shape(silk?m:c,9,y+5,x,y-4,end+3,y+18,end-5,y+11,end-1,y+24);
    path(edge,x,y-5,end+3,y+16,end-2,y+12);
    if(silk)strand(end,y+14,23+j,.08,h);
   }
  }
  if(is('nival','corim','ereme','brum','mirea')){
   const rise=is('nival')?15:26;
   shape(black,-1,rise,14,rise+10,26,49,29,69,36,79,23,101,0,111);
   shape(b,0,rise+2,14,rise+12,25,51,27,70,34,78,21,94,1,103);
   shape(c,0,rise+2,14,rise+12,25,51,17,47,25,67,8,42,0,37);
   shape(a,0,rise+7,9,rise+16,20,54,3,41,0,42);
   shape(ink,0,36,13,44,21,60,23,79,0,100);
   path(edge,0,rise+1,14,rise+11,25,50);
   path(gold,0,34,13,43,22,59,26,79,17,88,2,99);
   path(m,2,32,11,37,17,46);
   strand(25,69,36,.22,gold);
  }
 });
 const pale=is('sira','orun','velis','laume','yss','tulmo'),light=pale?rgb('fff0cf'):c,shade=pale?rgb('bc887d'):b;
 both(()=>{
  if(beast||is('velis','laume')){
   const length=is('sira','oth')?25:10;
   shape(ink,0,33,14,38,32,50-length,21,58,26,72,0,90);
   shape(light,0,35,14,40,30,54-length,19,57,23,69,0,86);
   shape(shade,12,54,27,58-length,17,58,22,65,10,74);
   if(is('oth','sira'))shape(ink,15,46,27,35,19,51);
  }
  if(id==='zhara'){
   shape(black,0,32,16,29,29,40,34,62,21,90,0,92);
   shape(gold,0,34,16,31,27,40,32,61,20,85,0,90);
   shape(b,13,38,22,39,28,57,20,78,16,61);
   for(let j=0;j<4;j++)path(h,17,39+j*8,25,45+j*8,23,49+j*8);
  }
  if(id==='tulmo'){
   shape(ink,0,15,19,20,29,35,40,44,41,54,29,59,0,56);
   shape(c,0,17,17,22,28,37,39,47,39,51,20,45,0,42);
   path(h,0,17,18,22,28,36,39,47);
   for(let j=0;j<5;j++)line(m,13,48,19+j*4,51+j);
   for(let j=0;j<6;j++)gem(4+j*4,26+j*2+5*Math.sin(j),1.5,sun);
  }
  // Máscara
  shape(black,0,38,13,44,19,59,13,77,0,88);
  shape(side<0?light:shade,0,40,11,45,17,58,12,74,0,85);
  if(id==='nival'){
   shape(black,0,43,10,47,18,61,14,76,0,92);
   path(m,6,49,14,64,10,78);path(h,10,47,17,59,18,68);
   strand(14,68,25,-.2,m);
   return;
  }
  if(id==='zhara'){
   path(sun,0,42,23,42,15,50,23,57,16,66,25,69);
   for(let i=0;i<4;i++)gem(17+i,50+i*7,2,h);
  }
  if(id==='mirea'){
   shape(ink,0,41,11,45,18,58,18,69,10,79,0,83);
   path(gold,0,41,11,45,18,58,18,69,10,79,0,83);
   path(c,2,47,9,49,15,58,15,68,10,75);
   line(rust,7,46,7,79,2);line(gold,8,47,8,78);
   line(gold,0,65,17,65);strand(17,74,24,.15,accent);return;
  }
  if(id==='brum'||id==='kavra'){
   shape(rust,0,39,13,45,20,59,13,71,16,77,3,91,0,88);
   shape(side===1?a:c,0,42,13,47,19,58,12,68,15,75,5,84,0,78);
   path(gold,0,40,12,46,19,58,10,68,12,76,3,86);
   for(let i=0;i<3;i++)line(black,2+i*3,71-i,2+i*3,83-i*3,2);
  }
  shape(ink,3,62,9,57,17,55,14,65,8,69,3,68);
  if(id==='tulmo'){
   shape(ink,0,69,3,74,0,76);
   for(let x=1;x<8;x+=3)line(black,x,78-x*.3,x,82-x*.3);
  }else if(beast){
   shape(shade,3,63,11,70,0,87,0,64);
   const beak=id==='sovel'?13:id==='orun'?7:0;
   shape(ink,0,61,7,72,0,85+beak);
   shape(id==='sovel'?gold:light,0,61,6,72,0,82+beak);
   if(!beak)shape(black,0,76,4,76,0,79);
   if(id==='oth')shape(sun,8,75,5,84,5,76);
  }else{
   path(gold,3,58,10,54,19,52,13,58);
   if(silk||is('ereme','corim')){
    shape(a,0,71,15,66,12,78,0,89);
    path(gold,0,72,15,66,11,74,0,83);gem(0,76,2);
    for(let j=0;j<3;j++)strand(4+j*4,82-j*3,11+j*3,.1,rust);
   }
  }
 });
 both(()=>{
  if(is('velis','yss','kavra','ereme','oth','corim','sovel')){
   const y=is('ereme','corim')?34:29;
   shape(ink,0,53,16,43,22,y,11,y+8,7,y-4,0,y+5);
   shape(gold,0,51,15,42,20,y+6,10,y+12,6,y+1,0,y+10);
   shape(b,0,49,13,42,17,y+11,10,y+13,6,y+6,0,y+11);
   path(sun,0,52,16,42,21,y+2);
  }
  if(id==='laume'){
   shape(sun,0,48,8,36,14,22,11,39,0,52);
   path(white,0,48,9,35,15,20);strand(20,52,41,.12,h);
   gem(0,30,6,ink);gem(0,30,4,gold);gem(0,30,3);
  }
  if(id==='corim'){
   shape(gold,0,59,20,55,15,65,0,71);
   line(rust,1,66,17,59,2);
  }else{
   const eyeY=is('nival','mirea')?61:63;
   if(frame!==8||is('mirea','nival','brum')){
    shape(m,4,eyeY+2,14,eyeY-4,12,eyeY+1,8,eyeY+3);
    line(accent,6,eyeY+1,13,eyeY-2,2);
    line(white,8,eyeY,11,eyeY-1,2);
    if(is('nival','sovel'))path(accent,9,eyeY+1,10,70,8,75+breath*4);
   }else line(gold,5,65,12,62);
  }
 });
 gem(0,id==='nival'?35:45,4,ink);gem(0,id==='nival'?35:45,3);
 if(is('nival','brum','ereme'))spark(0,26,3+breath);
 // Relíquia levada à mão.
 side=idx%2===0?1:-1;y0=Math.round(swing*2);
 const X=heavy?46:39;
 if(is('nival','orun','kavra','sovel','tulmo','brum','corim')){
  const x=heavy?62:55,y=70+breath*3;
  line(black,x-2,y+1,40,190,6);line(rust,x-1,y+1,41,189,4);line(gold,x,y,42,190);
  for(let i=0;i<6;i++)line(sun,x-5-i,y+16+i*5,x-1-i,y+17+i*5);
  gem(x,y,14,ink);gem(x,y,12,gold);gem(x,y,10,b);gem(x,y,8,ink);
  if(is('nival','sovel','orun')){
   path(sun,x-10,y,x-12,y-17,x-6,y-7);path(gold,x+10,y,x+12,y-17,x+6,y-7);
   shape(h,x-4,y+4,x-3,y-6,x+2*swing,y-13,x+4,y+4);
  }
  if(id==='brum'){line(gold,x+1,y+12,x+10,y+12,3);line(gold,x,y+16,x+7,y+16,3);}
  gem(x,y,4);spark(x,y+1,2);
  for(let i=0;i<3;i++)strand(x-7+i*7,y+10,17+i*3,-.09,c);
 }else{
  const y=96+breath*3;
  if(is('ereme','yss')){
   shape(ink,14,y,35,y-5,51,y-20,56,y+1,39,y+14,20,y+15);
   path(sun,15,y+2,36,y-3,50,y-16);path(gold,19,y+13,39,y+10,55,y);
   for(let i=0;i<3;i++)line(h,22,y+4+i*2,32,y+2+i*2);
  }else{
   gem(X,y,12,ink);gem(X,y,10,m);gem(X,y,9,a);gem(X,y,6,h);spark(X,y,5);
   path(sun,X-10,y,X,y+13,X+10,y);
  }
 }
 // A manga segue o pulso, quatro dedos fecham em tempos diferentes.
 const x=X+Math.round(swing),y=117+breath;
 shape(ink,65,178,52,158,x-12,y+18,x+12,y+5,63,146);
 shape(b,x+11,y+6,60,143,51,137,57,151,x-9,y+21);
 path(gold,x-11,y+20,x-2,y+11,x+11,y+5);
 for(let i=3;i>=0;i--){
  const j=Math.round(Math.sin(angle+i*.7)*1.5);
  shape(black,x-9+j,y+i*3-8,x+2,y+i*3-10,x+10,y+i*3-3,x+5,y+i*3+3,x-7+j,y+i*3-4);
  path(i===1?sun:m,x-8+j,y+i*3-7,x+2,y+i*3-9,x+8,y+i*3-4);
 }
 gem(x+6,y+3,2,gold);
 return raw;
}
(async()=>{
 for(const [i,d] of window.MagoBlessingData.DEITIES.entries()){
  const cells=Array.from({length:frames},(_,f)=>portrait(d,i,f));
  await sharp(cells[0],{raw:{width:W,height:H,channels:4}}).png({palette:true}).toFile(path.join(dir,d.id+'.png'));
  await sharp(Buffer.concat(cells),{raw:{width:W,height:H*frames,channels:4}}).png({palette:true}).toFile(path.join(dir,d.id+'-poses.png'));
 }
})();
