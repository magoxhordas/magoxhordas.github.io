// Palco da conversa, em pixels de mundo. Só lê os atlas, sem instanciar inimigos.
(function(g){
'use strict';
const {round:R,floor:F,sin,cos,PI,min,max,abs}=Math;
const unit=n=>max(0,min(n,1)),smooth=n=>unit(n)**2*(3-2*unit(n));
const sheets={
 boss_skel_king:['SkelKingSprites',2.45,'cast'],boss_aracne:['AracneSprites',2.6,'egg'],
 boss_frost:['IceGolemSprites',2.85,'aura'],boss_sandworm:['SandwormSprites',2.62,'hit'],
 boss_balrog:['BalrogSprites',2.85,'aura'],boss_brute:['OrcSprites',2.8,'atk'],
 boss_orc:['OrcSprites',1.91,'walk']
};
const images=new Map();
function image(url){
 if(!images.has(url)){const im=new Image();im.src=url;images.set(url,im)}
 return images.get(url);
}
const sky=region=>image('assets/horizons/'+region+'.png');
const ink='#07091c',gold='#ffe4a0';
function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(R(x),R(y),R(w),R(h))}
function line(c,x,y,a,b,color,w=1){
 const count=max(1,R(max(abs(a-x),abs(b-y))));
 c.fillStyle=color;
 for(let i=0;i<=count;i++)c.fillRect(R(x+(a-x)*i/count),R(y+(b-y)*i/count),w,w);
}
function poly(c,points,color){
 c.beginPath();
 for(let j=0;j<points.length;j+=2)c.lineTo(R(points[j]),R(points[j+1]));
 c.closePath();c.fillStyle=color;c.fill();
}
function light(c,x,y,r,col,alpha){
 if(!MXWorld.cfg.lights||alpha<=0)return;
 const a=c.createRadialGradient(x,y,0,x,y,r);
 a.addColorStop(0,col);a.addColorStop(1,col+'00');
 c.save();c.globalAlpha*=alpha;c.globalCompositeOperation='lighter';
 box(c,x-r,y-r,r*2,r*2,a);c.restore();
}
function jewel(c,x,y,r,col){
 poly(c,[x,y-r,x+r*.6,y,x,y+r,x-r*.6,y],col);
 box(c,x,y-r*.6,1,r,'#fff8c5');
}
function ring(c,x,y,rx,ry,col,width=1){
 c.beginPath();c.ellipse(R(x),R(y),rx,ry,0,0,PI*2);c.strokeStyle=col;c.lineWidth=width;c.stroke();
}
function actor(c,id,x,y,t,p,echo=false){
 const q=F(t*8),hit=p>.46&&p<.95&&!echo,frame=min(8,F(unit((p-.46)/.49)*9));
 const spec=sheets[id];
 if(spec){
  const [key,scale,move]=spec;
  const dir=id==='boss_brute'?'down':key==='OrcSprites'?'side':'left';
  const pose=hit?move:(p<.6?'walk':'idle');
  const feet=y+(pose==='idle'?R(sin(t*2.7)*1.4):0);
  return g[key].desenhar(c,x,feet,dir,pose,hit?frame:q,scale,false)||
   g[key].desenhar(c,x,feet,dir,'idle',0,scale,false);
 }
 if(id==='boss_skel'||id==='spider'){
  const bone=id==='boss_skel',a=bone?SKL_DOWN[q%3]:SPD[q%2],pal=bone?PAL_SKELETON:PAL_SPIDER,s=5;
  for(let j=0;j<a.length;j++)for(let i=0;i<a[j].length;i++){
   const col=pal[a[j][i]];if(col)box(c,x+(i-a[j].length/2)*s,y+(j-a.length)*s,s,s,col);
  }
  return true;
 }
 return g.MXFamiliars.sprite(c,id,true,x,y-(id==='zefiro'?14+3*sin(3*t):0),true,hit?3:p<.55?1:0,hit?min(7,frame):q,199);
}
// Pedra seca com luz recortada nas arestas da plataforma.
function floor(c,t,color){
 box(c,0,170,512,70,'#101226');
 for(let j=0;j<7;j++){
  for(let i=-1;i<15;i++){
   const x=i*39+(j%2)*19,y=172+j*11,k=abs((i*77+j*21)%13);
   box(c,x,y,38,10,k%3===0?'#1f2138':k%2?'#282a43':'#202039');
   box(c,x+2,y,34,1,'#3d405c');
   box(c,x+2+k,y+5,8+k,1,'#17172b');box(c,x+27-k,y+4,2,1,'#484561');
  }
 }
 for(const s of [-1,1]){
  const x=256+s*145;
  for(const j of [0,5,10]){
   const w=86-j;
   poly(c,[x-w,211-j,x-w+21,190-j,x+w-21,190-j,x+w,211-j],ink);
   box(c,x-w,211-j,2*w,6,'#141328');box(c,x-w,211-j,2*w,1,'#57516a');
   box(c,x-w+4,211-j+2,2*w-8,1,'#30273d');
  }
  ring(c,x,193,65,9,color+'88');
  for(let i=-2;i<=2;i++)jewel(c,x+i*27,210,i===0?5:3,color);
  const u=256+s*229;
  box(c,u-6,153,12,56,ink);box(c,u-4,157,3,43,'#64516c');
  for(let j=0;j<3;j++)box(c,u-9,159+j*18,19,3,'#806247');
  poly(c,[u-15,146,u+16,146,u+7,157,u-7,157],ink);
  box(c,u-16,146,33,2,'#c99967');
  for(let i=-6;i<=6;i++){
   const h=R((9-abs(i))*(2+sin(8*t+i*.53)+sin(13*t+i*1.21)*.46));
   box(c,u+i*2,146-h,2,h,color);box(c,u+i*2,146-h*.54,2,h*.54,'#fff7c8');
  }
  light(c,u,140,54,color,.6);
 }
 const shadow=c.createLinearGradient(0,198,0,239);
 shadow.addColorStop(0,'#05081900');shadow.addColorStop(1,'#060719');box(c,0,198,512,42,shadow);
}
function backdrop(c,scene,t){
 const {region,b}=scene,art=sky(region),col=b.color;
 box(c,0,0,512,240,ink);
 if(art.naturalWidth)c.drawImage(art,353,29,302,106,0,-8,512,180);
 if(region==='crypt'){
  c.save();c.translate(256,-57);c.scale(512/302,180/106);
  g.MXWilds.haunt(c,t,0,135-320*135/446,false,(x,y,r,k,a)=>light(c,x,y,r,k,a),.66);c.restore();
 }
 box(c,0,0,512,174,'#08051f54');
 const shade=c.createLinearGradient(0,0,512,0);
 shade.addColorStop(0,'#050718ee');shade.addColorStop(.38,'#08091d12');shade.addColorStop(.62,'#08091d12');shade.addColorStop(1,'#050718ee');
 box(c,0,0,512,175,shade);
 for(const s of [-1,1]){
  const x=256+s*199;
  box(c,x-9,0,19,175,'#0a0b21');
  box(c,x-6,0,3,171,'#242341');
  for(let j=0;j<7;j++)box(c,x-11,j*29,23,4,'#28263c');
  const end=x-17*s;
  poly(c,[end-10,0,end+10,0,end+10,70,end,85,end-10,70],'#141226');
  for(const i of [-1,1])line(c,end+i*9,0,end+i*9,70,'#967055');
  jewel(c,end,52,11,col);
  for(let j=0;j<25;j++){
   const u=x-s*j*4,v=sin(j*.103+1)*36-15;
   box(c,u,v,4,4,ink);box(c,u,v,2,1,'#997a72');
  }
 }
 floor(c,t,col);
}
function arrival(c,scene,p,t){
 const {id,b}=scene,col=b.color,X=401,Y=193;
 const f=smooth(p/.69),k=1-f,burst=sin(PI*unit((p-.42)/.58));
 const cfg=MXWorld.cfg,fx=cfg.particles&&!scene.still;
 let x=X,y=Y,alpha=1;
 light(c,X,Y-44,94,col,.18+.3*burst);
 function echo(dx,dy,opacity){
  if(!fx||opacity<=0)return;
  c.save();c.globalAlpha=opacity;actor(c,id,x+dx,y+dy,t,1,true);c.restore();
 }
 function blade(u,v,height,shade){
  box(c,u-1,v-height,3,height,shade);box(c,u,v-height,1,height,'#fff7df');
  box(c,u-5,v-height+6,11,2,gold);jewel(c,u,v-height,3,col);
 }
 function bolt(u,v,n){
  let a=u,b=0;
  for(let j=1;j<=8;j++){
   const d=u+n*(8-j)+sin(j*71+F(t*15))*12,h=v*j/8;
   line(c,a,b,d,h,col,3);line(c,a,b,d,h,'#f9ffff');
   a=d;b=h;
  }
 }
 c.save();
 switch(id){
  case 'boss_skel_king':{
   // Espadas se erguem e o rei sai de uma sepultura aberta.
   const w=55*sin(PI*unit(p*1.12));
   if(w>1)for(let j=-2;j<=2;j++)blade(X+j*24,Y,10+w*(1.9-abs(j)*.2),col);
   ring(c,X,Y-2,67,10,col,2);
   y+=124*k;alpha=smooth(p*3);
   break;
  }
  case 'boss_aracne':
  case 'spider':{
   const swing=id==='spider';
   y-=185*k-9*sin(PI*unit((p-.65)*4));
   x+=swing?-135*k+sin(p*PI*3)*19:sin(t*3)*7*k;
   for(let j=-3;j<=3;j++)line(c,X+j*45,0,x+j*6,y-47,'#ffc7e5ab',j===0?2:1);
   for(let j=0;j<5;j++)line(c,X-112+j*21,j*12,X-104+j*21,j*12+13,'#ffe5ec70');
   break;
  }
  case 'boss_frost':
   for(let j=-3;j<=3;j++){
    const a=X+j*19+burst*j*9,h=24+abs(j)*13+sin(PI*unit(p*1.5))*67;
    poly(c,[a-16,Y,a+j*8,Y-h,a+10,Y],'#3985c6');
    poly(c,[a-2,Y,a+j*8,Y-h,a+9,Y],'#bcfbff');
   }
   alpha=smooth((p-.25)*3);y-=k*18;
   break;
  case 'boss_sandworm':
   y+=143*k-28*sin(unit((p-.35)*2.1)*PI);x-=26*k;
   for(let j=-2;j<=2;j++)ring(c,X,Y,28+j*7+burst*41,4+abs(j),col);
   break;
  case 'boss_balrog':
   for(const d of [-1,1])for(let j=0;j<11;j++){
    const a=X+d*(11+j*7),h=(34+104*burst+sin(t*6+j)*22)*(1-j*.04);
    poly(c,[a-9,Y,a+d*(j+1)*2,Y-h,a+7,Y],j%2?'#b32e32':'#ff723c');
    line(c,a,Y,a+d*j,Y-h*.65,'#ffcf57',3);
   }
   y-=39*k;alpha=f;
   break;
  case 'boss_brute':
   x+=69*k;y-=212*(1-f*f);
   break;
  case 'boss_orc':
   x+=161*k;y-=abs(sin(p*PI*5))*8*k;
   for(let j=1;j<=4;j++)blade(X+j*20,Y+6,20+26*k,col);
   break;
  case 'boss_skel':
   x+=92*k;y+=115*k;
   for(let j=-2;j<=2;j++)blade(X+26*j,Y,70*unit(1-p*1.13)+10,col);
   break;
  case 'ignis':
   x+=210*k;y-=35*sin(f*PI);
   echo(16,0,k*.67);echo(35,0,k*.42);
   for(let j=0;j<10;j++)line(c,x+9,y-10-j*7,x+k*84+16,y-4-j*9,j%2?col:gold,2);
   break;
  case 'zefiro':
   x-=226*k;y-=160*k+sin(f*PI)*41;
   if(fx&&p>.3&&p<.82){bolt(X,Y,4);bolt(X+32,Y-11,-7)}
   echo(-17,-9,k*.6);
   break;
  case 'aurora':
   x-=198*k;y-=58*sin(f*PI);
   for(let j=0;j<17;j++){
    const u=x-92+j*7,v=y-17-(j*29)%77;
    line(c,u,v,u-37*k,v+6*k,'#beffffaa',1);
   }
   echo(-27,0,k*.67);
   break;
  case 'umbra':
   ring(c,X,99,61,61,col,3);light(c,X,95,86,col,.63);
   c.beginPath();c.arc(X+8*f,93,57,0,PI*2);c.fillStyle=ink;c.fill();
   echo(-121*k,-sin(f*PI)*39,k*.72);echo(103*k,0,k*.72);alpha=f;
   break;
  case 'aegis':
   for(let j=0;j<18;j++){
    const a=j*PI/9+t*.18,r=65+burst*(j%2?40:26);
    line(c,X,111,X+r*cos(a),111+r*sin(a),col,j%2?2:1);
    jewel(c,X+64*cos(a),111+64*sin(a),3,col);
   }
   ring(c,X,111,57,57,col,2);y-=107*k;alpha=f;
   break;
 }
 if(burst>0&&(id==='boss_brute'||id==='boss_sandworm')){
  for(const d of [-1,1])for(let j=0;j<10;j++){
   const u=X+d*(22+j*7),v=Y-(10+cos(j*7.4)*9+j*4)*burst;
   box(c,u,v,5+j%3,4+j%5,ink);box(c,u,v,6,2,col);
  }
 }
 c.save();c.beginPath();c.rect(0,0,512,198);c.clip();
 c.globalAlpha=alpha;
 const ready=actor(c,id,R(x),R(y),t,p);
 c.restore();
 if(fx)for(let i=0;i<49;i++){
  const k=(i*.772+t*.37)%1,a=i*2.4+t*.48;
  const u=X+sin(a)*(38+k*51),v=Y-139*k-32*burst;
  c.globalAlpha=sin(PI*k)*.85;
  if(i%7===0)jewel(c,u,v,2+burst*3,col);
  else box(c,u,v,i%3?1:2,2+burst*5,i%2?col:'#fff4cd');
 }
 c.restore();
 return ready;
}
function paint(canvas,scene,age){
 const c=canvas.getContext('2d'),t=scene.still?2.15:age,p=unit(t/1.65);
 c.imageSmoothingEnabled=false;
 backdrop(c,scene,t);
 const {party,pet}=scene;
 for(let j=party.length-1;j>=0;j--){
  const x=R(133-j*51-32*(1-smooth(p*2))),y=193-j*4;
  light(c,x,y-25,51,MXAnimation.colors[party[j]],scene.step===1?.54:.21);
  c.save();c.translate(x,y);c.scale(1.34,1.34);
  MXAnimation.camp(c,party[j],'side',true,0,0,p<.5,t*1000);c.restore();
 }
 if(pet)MXFamiliars.sprite(c,pet,false,172,194,false,0,t*7,44);
 return arrival(c,scene,p,t);
}
g.MXAudienceArt={paint};
})(globalThis);
