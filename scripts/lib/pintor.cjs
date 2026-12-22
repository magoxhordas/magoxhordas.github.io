/* Pintor de cenários em pixel: ruído, céu, mar, brilho e navios de perfil.
   Trabalha sobre a Tela do escultor. */
const {Tela,rgb,TRAMA}=require('./escultor.cjs');
const {floor:F,round:R,sqrt,sin,cos,hypot,min,max,abs,PI}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(b,v));
const mist=(a,b,t)=>{a=rgb(a);b=rgb(b);t=clamp(t);return [0,1,2].map(i=>a[i]+(b[i]-a[i])*t).concat(255)};
const com=(c,a)=>[...rgb(c).slice(0,3),R(clamp(a)*255)];
function sorteio(n){n>>>=0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
function ruido(semente){
 const h=new Uint8Array(65536),g=sorteio(semente);for(let i=0;i<65536;i++)h[i]=F(g()*256);
 const em=(x,y)=>h[(x&255)+((y&255)<<8)],liso=t=>t*t*(3-2*t);
 const n=(x,y)=>{const i=F(x),j=F(y),u=liso(x-i),v=liso(y-j);return ((em(i,j)*(1-u)+em(i+1,j)*u)*(1-v)+(em(i,j+1)*(1-u)+em(i+1,j+1)*u)*v)/255};
 return {n,f:(x,y)=>n(x,y)*.55+n(x*2.1+7,y*2.1+3)*.29+n(x*4.3+1,y*4.3+9)*.16};
}
class Pintor extends Tela{
 constructor(w,h,semente=1){super(w,h);this.r=sorteio(semente);this.z=ruido(semente^0x5f3759)}
 int(a,b){return a+F(this.r()*(b-a+1))}
 um(l){return l[this.int(0,l.length-1)]}
 degrau(x,y,w,h,cs){for(let j=0;j<h;j++){const t=j/max(1,h-1)*(cs.length-1),i=min(cs.length-2,F(t));for(let k=0;k<w;k++)this.ponto(x+k,y+j,mist(cs[i],cs[i+1],t-i+TRAMA[((y+j)&3)*4+((x+k)&3)]*.12))}}
 brilho(cx,cy,rx,ry,c,forca,soOnde){
  for(let y=F(cy-ry);y<=cy+ry;y++)for(let x=F(cx-rx);x<=cx+rx;x++){
   const d=hypot((x-cx)/rx,(y-cy)/ry);if(d>=1||soOnde&&!this.cheio(x,y))continue;
   this.ponto(x,y,com(c,(1-d)**2*forca+TRAMA[(y&3)*4+(x&3)]*.018));
  }
 }
 disco(cx,cy,r,fn){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++)if(x*x+y*y<=r*r+r*.6)this.ponto(cx+x,cy+y,fn(x/r,y/r))}
 /* Reduz tons para o arquivo ficar leve e o degradê ganhar cara de pixel. */
 assentar(passo=9){
  for(let i=0;i<this.w*this.h;i++){
   const x=i%this.w,y=F(i/this.w),t=TRAMA[(y&3)*4+(x&3)]*passo*.8;
   if(!this.d[i*4+3])continue;
   for(let k=0;k<3;k++)this.d[i*4+k]=clamp(R((this.d[i*4+k]+t)/passo)*passo,0,255);
   if(this.d[i*4+3]<250)this.d[i*4+3]=clamp(R(this.d[i*4+3]/24)*24,0,255);
  }
  return this;
 }
}
const MADEIRA=['#0f0b14','#22151d','#3a2229','#57362f','#7a5039','#a37248','#cf9d63'];
/* Vela rasgada: enche com o vento e perde pedaços na barra. */
function vela(p,x,y,w,h,{pano=['#1a2434','#2c3a4a','#435664','#637c82','#8ba7a1'],curva=.2,furos=3,marca=null,s=1}={}){
 const semente=p.int(0,999);
 for(let j=0;j<h;j++){
  const t=j/h,l=w*(1-.1*sin(t*PI)*-1)*(t<.08?.94:1),barriga=sin(t*PI)*curva*w*s;
  for(let i=0;i<l;i++){
   const u=i/l,q=p.z.n((i+semente)*.21,j*.05+semente),rasgo=h*(1-.26*p.z.n((i+semente)*.35,semente)**1.4);
   if(j>rasgo||(t>.72&&q>.78))continue;
   const luz=.34+.44*sin((u*.86+.08)*PI)+.2*(1-t)-.16*(p.z.n(u*5+semente,t*2)>.55)+TRAMA[((y+j)&3)*4+((x+i)&3)]*.05;
   p.ponto(x-l/2+i+barriga*.35,y+j,pano[clamp(F(luz*pano.length),0,pano.length-1)]);
  }
 }
 for(let k=1;k<4;k++)for(let j=1;j<h*.8;j+=2)p.ponto(x-w/2+w*k/4+sin(j/h*PI)*curva*w*s*.35,y+j,com(pano[0],.5));
 for(let k=0;k<furos;k++){const u=p.int(-w*.36,w*.36),v=p.int(h*.2,h*.62),a=p.int(1,max(1,R(w*.06)));p.bola(x+u,y+v,a,a*1.4,()=>[0,0,0,0]);for(let j=-a-1;j<=a+1;j++)for(let i=-a;i<=a;i++)if((i/(a+.3))**2+(j/(a*1.4+.3))**2<=1){const n=((R(y+v+j))*p.w+R(x+u+i))*4;if(n>=0&&n<p.d.length)p.d[n+3]=0}}
 marca?.(p,x+curva*w*.35*s,y+h*.42);
}
function caveira(p,x,y,k,c='#dff3df',e='#16202d'){
 p.bola(x,y,3.2*k,2.9*k,()=>c);p.caixa(R(x-1.7*k),R(y+2*k),R(3.6*k),R(2*k),c);
 p.bola(x-1.4*k,y+.3*k,.9*k,1*k,()=>e);p.bola(x+1.4*k,y+.3*k,.9*k,1*k,()=>e);
 for(const s of [-1,1])p.linha(x-5*k*s,y+3.4*k,x+5*k*s,y+6.6*k,c,max(1,R(k*.7)));
}
/* Navio de perfil virado para a esquerda. `k` é o tamanho: 1 = casco de 110 pixels. */
function navio(p,x,y,k,{casco=MADEIRA,velas=true,fantasma=null,luzes='#ffbe55',caida=0}={}){
 const L=110*k,ink=casco[0];
 const topo=u=>y-(16+10*(1-u)**5*2+(u>.72?13*clamp((u-.72)/.05):0)+(u<.16?5:0))*k,fundo=u=>y+(6-9*abs(u-.45)**2.2-30*clamp(1-u/.17)**2.1-16*clamp((u-.9)/.1)**2)*k;
 const mastros=[[.2,64],[.47,84],[.74,58]];
 for(const [u,h] of mastros){
  const mx=x+(u-.5)*L,base=topo(u);
  p.linha(mx,base,mx+caida*h*k*.2,base-h*k,ink,max(2,R(3*k)));p.linha(mx,base,mx+caida*h*k*.2,base-h*k,casco[4],1);
  if(velas)for(const [v,w,a] of [[.94,.36,.24],[.67,.46,.29],[.36,.54,.3]]){
   const vy=base-h*k*v,vw=h*k*w,vh=h*k*a;
   vela(p,mx+3*k,vy,R(vw*1.5),R(vh),{furos:p.int(1,3),curva:.22,s:-1,pano:fantasma||undefined,marca:u===.47&&v===.67?(q,a1,b1)=>caveira(q,a1,b1,k*1.7):null});
   p.linha(mx-vw*.8,vy,mx+vw*.84,vy-1,ink,max(1,R(2*k)));p.linha(mx-vw*.8,vy-1,mx+vw*.84,vy-2,casco[5],1);
  }
  for(const s of [-1,1])for(let q=0;q<3;q++)p.linha(mx,base-h*k*.86,mx+s*(9+q*4)*k,base,com(ink,.85),1);
 }
 p.linha(x-L*.46,topo(.02),x-L*.72,topo(.02)-22*k,ink,max(2,R(3*k)));p.linha(x-L*.46,topo(.02)-1,x-L*.72,topo(.02)-22*k-1,casco[5],1);
 for(const [u,h] of mastros.slice(0,1))for(let q=0;q<2;q++)p.linha(x+(u-.5)*L,topo(u)-h*k*(.9-q*.3),x-L*(.7-q*.1),topo(.02)-(21-q*5)*k,com(ink,.8),1);
 for(let i=-1;i<=L+1;i++){
  const u=clamp(i/L),a=topo(u),b=fundo(u),px=x-L/2+i;
  for(let j=F(a);j<=b;j++){
   const v=(j-a)/(b-a),prancha=F((j-y)/(3.2*k)),borda=j<a+1.5*k;
   let t=borda?6:v<.12?4:3-R(v*2.2)+(prancha%2?0:1)-(p.z.n(i*.12,prancha*3)>.66?1:0);
   if(i<0||i>L||j>b-1)t=0;p.ponto(px,j,casco[clamp(t,0,6)]);
  }
 }
 // Fileira de canhoneiras.
 for(let q=0;q<7;q++){const u=.2+q*.085,cx=R(x+(u-.5)*L),cy=R(topo(.4)+8*k),w=max(3,R(5*k));p.caixa(cx-1,cy-1,w+2,w+1,ink);p.caixa(cx,cy,w,w-1,'#070509');p.caixa(cx,cy-w+1,w,w-2,casco[4]);p.caixa(cx+1,cy+R(w/3),max(1,w-2),max(1,R(w/3)),'#707c93')}
 for(let q=0;q<4;q++){const cx=R(x+(.79+q*.05-.5)*L),cy=R(topo(.85)+6*k),w=max(2,R(3*k));p.caixa(cx-1,cy-1,w+2,w+3,ink);p.caixa(cx,cy,w,w+1,luzes);p.ponto(cx,cy,'#fff6cd')}
 p.linha(x+.27*L,topo(.78)-1,x+.5*L,topo(.99)-1,casco[6]);
 for(let i=0;i<=8;i++)p.linha(x+(.24+i*.032)*L,topo(.85),x+(.24+i*.032)*L,topo(.85)-4*k,casco[2]);
 const lx=x+.51*L,ly=topo(1)-7*k;p.bola(lx,ly,2.4*k,3*k,()=>luzes);p.brilho(lx,ly,15*k,15*k,luzes,.7);
 // Carranca em forma de serpente na proa.
 p.tubo([[x-L*.47,topo(.02)+6*k,3.4*k],[x-L*.55,topo(.02)+1*k,2.8*k],[x-L*.585,topo(.02)-7*k,2.2*k],[x-L*.62,topo(.02)-6*k,1.4*k]],[casco[1],casco[3],casco[5],casco[6]]);
}
module.exports={Pintor,clamp,mist,com,sorteio,ruido,vela,caveira,navio,MADEIRA};
