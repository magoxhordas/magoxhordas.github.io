// Formas de efeito feitas só de blocos inteiros: estrelas, anéis partidos, raios e cristais.
// Nada aqui usa arco nem sombra do canvas, para o efeito ter o mesmo grão dos bonecos.
(function(g){
'use strict';
const {round:R,floor:F,ceil:C,sin,cos,PI,min,max,abs,hypot,sqrt}=Math,TAU=PI*2;
const unit=n=>max(0,min(1,n));
function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(R(x),R(y),max(1,R(w)),max(1,R(h)))}
function line(c,x,y,u,v,w,col){
 const n=max(1,C(max(abs(u-x),abs(v-y))/max(1,w*.75)));
 c.fillStyle=col;
 for(let i=0;i<=n;i++)c.fillRect(R(x+(u-x)*i/n-w/2),R(y+(v-y)*i/n-w/2),w,w);
}
/* Estrela de impacto em quatro tempos: ponto, estouro, anel de lascas e poeira. */
function star(c,x,y,r,k,col,core='#fffdf0'){
 x=R(x);y=R(y);
 if(k<.16){const s=max(2,R(r*.34));box(c,x-s,y-s,s*2,s*2,core);return}
 if(k<.5){
  const p=(k-.16)/.34,a=R(r*(.72+.5*p)),w=max(1,R(r*.2*(1-p*.65)));
  for(const [lado,cor] of [[1,col],[0,core]]){
   const q=a-(lado?0:max(2,R(r*.26))),e=w+lado;
   if(q<=0)continue;
   for(let i=0;i<=q;i++){
    const t=max(0,R(e*(1-i/q)));
    c.fillStyle=cor;
    c.fillRect(x+i,y-t,1,t*2+1);c.fillRect(x-i,y-t,1,t*2+1);
    c.fillRect(x-t,y+i,t*2+1,1);c.fillRect(x-t,y-i,t*2+1,1);
   }
   // Pontas curtas na diagonal quebram a cruz perfeita.
   const d=R(q*.5);
   for(let i=2;i<=d;i++)for(const s of [-1,1])for(const z of [-1,1])box(c,x+i*s,y+i*z,1+lado,1+lado,cor);
  }
  return;
 }
 const p=(k-.5)/.5,n=max(5,min(9,R(r*.55)));
 for(let i=0;i<n;i++){
  const a=i*TAU/n+.35,d=r*(.95+p*.75),s=max(1,R(3*(1-p)));
  box(c,x+cos(a)*d,y+sin(a)*d*.8+p*p*5,s,s,i%2?col:core);
 }
}
/* Anel partido em traços, achatado quando está no chão. */
function ring(c,x,y,rx,ry,col,w=2,gap=.35,spin=0,n=0){
 n=n||max(8,min(30,R(rx/4)));
 const per=max(2,C(rx*TAU/n*(1-gap)/w));
 c.fillStyle=col;
 for(let i=0;i<n;i++){
  const a0=spin+i*TAU/n,da=TAU/n*(1-gap);
  for(let j=0;j<per;j++){
   const a=a0+da*j/per;
   c.fillRect(R(x+cos(a)*rx-w/2),R(y+sin(a)*ry-w/2),w,w);
  }
 }
}
/* Corte em lua: fino nas pontas e grosso no meio, com o fio claro por fora. */
function slash(c,x,y,r,a,arc,w,k,col,core='#fffdf0'){
 const n=max(8,R(r*arc/1.6)),from=unit((k-.28)/.72),to=unit(k/.42);
 for(let i=F(n*from);i<=n*to;i++){
  const u=i/n,z=a-arc/2+arc*u,h=max(1,R(w*sin(PI*u)));
  const ca=cos(z),sa=sin(z);
  for(let j=0;j<h;j++){
   c.fillStyle=j<max(1,h*.4)?core:col;
   c.fillRect(R(x+ca*(r-j)),R(y+sa*(r-j)),2,2);
  }
 }
}
/* Cristal com face clara, face escura e fio de luz. A base fica em y. */
function crystal(c,x,y,h,w,lean=0,pal=['#1b4a7c','#5bb6ec','#a6e6ff','#f4fdff']){
 h=R(h);w=max(2,R(w));
 for(let j=0;j<h;j++){
  const u=j/h,s=max(1,R(w*(u>.72?(1-u)/.28:.78+.22*u))),X=R(x+lean*u),Y=R(y-j);
  c.fillStyle=pal[0];c.fillRect(X-s-1,Y,s*2+2,1);
  c.fillStyle=pal[1];c.fillRect(X,Y,s,1);
  c.fillStyle=pal[2];c.fillRect(X-s,Y,s,1);
  if(s>2&&u>.1&&u<.8){c.fillStyle=pal[3];c.fillRect(X-s+1,Y,1,1)}
 }
 c.fillStyle=pal[0];c.fillRect(R(x+lean)-1,R(y-h),2,1);
}
/* Raio em degraus, sempre com miolo claro. O desenho só muda quando `step` muda. */
function bolt(c,x,y,u,v,step,col,core='#fffef0',w=3){
 const d=hypot(u-x,v-y)||1,n=max(3,min(9,R(d/9))),nx=-(v-y)/d,ny=(u-x)/d;
 const pts=[[x,y]];
 for(let i=1;i<n;i++){
  const z=(abs(sin(i*71.7+step*13.3))*2-1)*min(13,d*.3);
  pts.push([x+(u-x)*i/n+nx*z,y+(v-y)*i/n+ny*z]);
 }
 pts.push([u,v]);
 for(const [e,k] of [[w,col],[max(1,w-2),core]])
  for(let i=1;i<pts.length;i++)line(c,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],e,k);
}
function glint(c,x,y,r,col='#ffffff'){
 box(c,x-r,y,r*2+1,1,col);box(c,x,y-r,1,r*2+1,col);
 if(r>1)box(c,x-1,y-1,3,3,col);
}
function diamond(c,x,y,r,col,core){
 x=R(x);y=R(y);c.fillStyle=col;
 for(let j=-r;j<=r;j++){const s=F((r-abs(j))*.72);c.fillRect(x-s,y+j,s*2+1,1)}
 if(core&&r>1){c.fillStyle=core;c.fillRect(x-1,y-F(r/2),1,r)}
}
/* Bolha de pixels: contorno, miolo translúcido e um ponto de brilho. */
function bubble(c,x,y,r,col,core){
 x=R(x);y=R(y);
 if(r<2){box(c,x,y,2,2,col);return}
 c.fillStyle=col;
 c.fillRect(x-r+1,y-r,r*2-1,1);c.fillRect(x-r+1,y+r,r*2-1,1);
 c.fillRect(x-r,y-r+1,1,r*2-1);c.fillRect(x+r,y-r+1,1,r*2-1);
 c.save();c.globalAlpha*=.4;c.fillRect(x-r+1,y-r+1,r*2-1,r*2-1);c.restore();
 c.fillStyle=core;c.fillRect(x-r+1,y-r+1,1,1);
}
g.MXPixelFx={unit,box,line,star,ring,slash,crystal,bolt,glint,diamond,bubble};
})(typeof window!=='undefined'?window:globalThis);
