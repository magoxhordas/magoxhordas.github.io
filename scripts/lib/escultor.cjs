/* Escultor de pixels: formas com volume, luz vinda do alto à esquerda e contorno
   escuro, no mesmo grão dos bonecos do jogo. Só usa o Node, sem instalar nada.
   As cores de uma "rampa" vão do escuro para o claro. */
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {floor:F,round:R,sqrt,sin,cos,hypot,min,max,abs,PI}=Math;
const LUZ=(()=>{const v=[-.52,-.68,.52],n=hypot(...v);return v.map(k=>k/n)})();
const TRAMA=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
const cores=new Map();
function rgb(c){
 if(typeof c!=='string')return c;
 if(!cores.has(c)){
  let h=c.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');
  cores.set(c,[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)).concat(h.length===8?parseInt(h.slice(6),16):255));
 }
 return cores.get(c);
}
class Tela{
 constructor(w,h){this.w=w;this.h=h;this.d=new Uint8Array(w*h*4)}
 ponto(x,y,c){
  x=R(x);y=R(y);if(x<0||y<0||x>=this.w||y>=this.h||!c)return;
  const [r,g,b,a]=rgb(c),i=(y*this.w+x)*4,d=this.d;
  if(a===255){d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=255;return}
  const q=d[i+3]/255,k=a/255,s=k+q*(1-k);if(s<=0)return;
  d[i]=(r*k+d[i]*q*(1-k))/s;d[i+1]=(g*k+d[i+1]*q*(1-k))/s;d[i+2]=(b*k+d[i+2]*q*(1-k))/s;d[i+3]=s*255;
 }
 cheio(x,y){x=R(x);y=R(y);return x>=0&&y>=0&&x<this.w&&y<this.h&&this.d[(y*this.w+x)*4+3]>20}
 caixa(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.ponto(x+i,y+j,c)}
 linha(x,y,u,v,c,k=1){
  const n=max(1,Math.ceil(max(abs(u-x),abs(v-y))));
  for(let i=0;i<=n;i++)this.caixa(R(x+(u-x)*i/n),R(y+(v-y)*i/n),k,k,c);
 }
 traco(p,c,k=1){for(let i=2;i<p.length;i+=2)this.linha(p[i-2],p[i-1],p[i],p[i+1],c,k)}
 poli(p,c){
  const ys=p.filter((_,i)=>i&1),xs=p.filter((_,i)=>!(i&1));
  for(let y=F(min(...ys));y<=max(...ys);y++)for(let x=F(min(...xs));x<=max(...xs);x++){
   let dentro=false;
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>y+.01)!==(p[j+1]>y+.01)&&x<(p[j]-p[i])*(y+.01-p[i+1])/(p[j+1]-p[i+1])+p[i]+.01)dentro=!dentro;
   if(dentro)this.ponto(x,y,typeof c==='function'?c(x,y):c);
  }
 }
 tom(rampa,nx,ny,x,y,{grao=.0,claro=0}={}){
  const nz=sqrt(max(0,1-nx*nx-ny*ny)),v=(nx*LUZ[0]+ny*LUZ[1]+nz*LUZ[2])*.62+.38+claro+grao*TRAMA[(R(y)&3)*4+(R(x)&3)];
  return rampa[max(0,min(rampa.length-1,F(v*rampa.length)))];
 }
 /* Elipse com volume. `giro` em radianos. */
 bola(cx,cy,rx,ry,rampa,o={}){
  const g=o.giro||0,ca=cos(g),sa=sin(g),k=Math.ceil(max(rx,ry))+1;
  for(let y=F(cy-k);y<=cy+k;y++)for(let x=F(cx-k);x<=cx+k;x++){
   const dx=x-cx,dy=y-cy,u=(dx*ca+dy*sa)/(rx+.35),v=(-dx*sa+dy*ca)/(ry+.35);
   if(u*u+v*v>1||(o.so&&!o.so(x,y)))continue;
   const nx=u*ca-v*sa,ny=u*sa+v*ca;
   this.ponto(x,y,typeof rampa==='function'?rampa(x,y,nx,ny):this.tom(rampa,nx,ny,x,y,o));
  }
 }
 /* Tubo contínuo por uma sequência de pontos [x,y,raio]. */
 tubo(p,rampa,o={}){
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),m=max(...p.map(q=>q[2]))+1;
  let soma=0;const acum=[0];for(let i=1;i<p.length;i++)acum.push(soma+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
  for(let y=F(min(...ys)-m);y<=max(...ys)+m;y++)for(let x=F(min(...xs)-m);x<=max(...xs)+m;x++){
   let melhor=null;
   for(let i=1;i<p.length;i++){
    const [ax,ay,ar]=p[i-1],[bx,by,br]=p[i],vx=bx-ax,vy=by-ay,l=vx*vx+vy*vy||1;
    const t=max(0,min(1,((x-ax)*vx+(y-ay)*vy)/l)),r=ar+(br-ar)*t+.35,dx=x-ax-vx*t,dy=y-ay-vy*t,q=hypot(dx,dy)/r;
    if(q<=1&&(!melhor||q<melhor.q-1e-6))melhor={q,nx:dx/r,ny:dy/r,s:acum[i-1]+sqrt(l)*t,lado:(vx*dy-vy*dx)/(sqrt(l)*r)};
   }
   if(!melhor)continue;
   this.ponto(x,y,typeof rampa==='function'?rampa(x,y,melhor.nx,melhor.ny,melhor.s,melhor.lado):this.tom(rampa,melhor.nx,melhor.ny,x,y,o));
  }
 }
 contorno(c,diagonal=false){
  const q=[];
  for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){
   if(this.cheio(x,y))continue;
   if(this.cheio(x-1,y)||this.cheio(x+1,y)||this.cheio(x,y-1)||this.cheio(x,y+1)||
    diagonal&&(this.cheio(x-1,y-1)||this.cheio(x+1,y+1)||this.cheio(x+1,y-1)||this.cheio(x-1,y+1)))q.push(x,y);
  }
  for(let i=0;i<q.length;i+=2)this.ponto(q[i],q[i+1],c);
  return this;
 }
 colar(o,x=0,y=0,esc=1){
  for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++){
   const k=(j*o.w+i)*4;if(!o.d[k+3])continue;
   const c=[o.d[k],o.d[k+1],o.d[k+2],o.d[k+3]];
   for(let b=0;b<esc;b++)for(let a=0;a<esc;a++)this.ponto(x+i*esc+a,y+j*esc+b,c);
  }
  return this;
 }
 /* Desenha uma peça numa camada à parte, contorna e cola por cima. */
 peca(contorno,fn){const t=Object.assign(Object.create(Object.getPrototypeOf(this)),this,{d:new Uint8Array(this.d.length)});fn(t);if(contorno)t.contorno(contorno);this.colar(t);return this}
 espelho(){const t=new Tela(this.w,this.h);for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const i=(y*this.w+x)*4,j=(y*this.w+this.w-1-x)*4;for(let k=0;k<4;k++)t.d[j+k]=this.d[i+k]}return t}
 recorte(x,y,w,h){const t=new Tela(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=((y+j)*this.w+x+i)*4,b=(j*w+i)*4;if(x+i<this.w&&y+j<this.h&&x+i>=0&&y+j>=0)for(let k=0;k<4;k++)t.d[b+k]=this.d[a+k]}return t}
 limites(){let l=this.w,t=this.h,r=-1,b=-1;for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(this.cheio(x,y)){l=min(l,x);r=max(r,x);t=min(t,y);b=max(b,y)}return {l,t,r,b}}
 salvar(arquivo){fs.mkdirSync(path.dirname(arquivo),{recursive:true});fs.writeFileSync(arquivo,png(this))}
}
const CRC=new Int32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c});
function bloco(tipo,dados){
 const n=Buffer.alloc(4);n.writeUInt32BE(dados.length);const td=Buffer.concat([Buffer.from(tipo),dados]);
 let c=-1;for(const b of td)c=CRC[(c^b)&255]^(c>>>8);const q=Buffer.alloc(4);q.writeUInt32BE((c^-1)>>>0);return Buffer.concat([n,td,q]);
}
/* Até 256 cores vira PNG com paleta, que é bem menor. */
function png(t){
 const mapa=new Map(),lista=[];let paleta=true;const idx=new Uint8Array(t.w*t.h);
 for(let i=0;i<t.w*t.h&&paleta;i++){
  const a=t.d[i*4+3],k=a?((t.d[i*4]<<16|t.d[i*4+1]<<8|t.d[i*4+2])>>>0)*256+a:0;
  if(!mapa.has(k)){if(lista.length===256){paleta=false;break}mapa.set(k,lista.length);lista.push(k)}
  idx[i]=mapa.get(k);
 }
 const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(t.w,0);ihdr.writeUInt32BE(t.h,4);ihdr[8]=8;ihdr[9]=paleta?3:6;
 const n=paleta?1:4,src=Buffer.from(paleta?idx.buffer:t.d.buffer),cru=Buffer.alloc((t.w*n+1)*t.h);
 for(let y=0;y<t.h;y++)src.copy(cru,y*(t.w*n+1)+1,y*t.w*n,(y+1)*t.w*n);
 const partes=[Buffer.from([137,80,78,71,13,10,26,10]),bloco('IHDR',ihdr)];
 if(paleta){
  const p=Buffer.alloc(lista.length*3),a=Buffer.alloc(lista.length);
  lista.forEach((k,i)=>{const c=F(k/256);p[i*3]=c>>16;p[i*3+1]=c>>8&255;p[i*3+2]=c&255;a[i]=k%256});
  partes.push(bloco('PLTE',p),bloco('tRNS',a));
 }
 partes.push(bloco('IDAT',zlib.deflateSync(cru,{level:9})),bloco('IEND',Buffer.alloc(0)));
 return Buffer.concat(partes);
}
function folha(telas,colunas,esc=4,fundo='#30364a'){
 const w=max(...telas.map(t=>t.w)),h=max(...telas.map(t=>t.h)),n=Math.ceil(telas.length/colunas),q=new Tela(w*esc*colunas,h*esc*n);
 q.caixa(0,0,q.w,q.h,fundo);telas.forEach((t,i)=>q.colar(t,(i%colunas)*w*esc,F(i/colunas)*h*esc,esc));return q;
}
/* Empurra o quadro que encosta na borda para dentro da folha. */
const cabe=f=>(...a)=>{const t=f(...a),m=t.limites();if(m.r<0)return t;const x=m.l<1?m.l-1:m.r>t.w-2?m.r-t.w+2:0,y=m.t<1?m.t-1:m.b>t.h-2?m.b-t.h+2:0;return x||y?t.recorte(x,y,t.w,t.h):t};
module.exports={Tela,png,rgb,folha,TRAMA,cabe};
