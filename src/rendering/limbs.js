/* Membros longos em pixel: pescoços da hidra e tentáculos do kraken.
   O membro vive em três dimensões (x, y no convés e z de altura) e só no fim vira tela.
   Tudo é medido A PARTIR DA PONTA, então placas, escamas e ventosas nunca esticam: quando
   a cabeça avança, sai mais pescoço de dentro do casco. O tentáculo tem comprimento fixo e
   dobra pelas juntas. A pele dá a volta no corpo, com barriga de um lado e crista do outro.
   A grade é a do chão, de 2 em 2 unidades. */
(function(g){
 'use strict';
 const {round:R,floor:F,ceil:C,abs:A,min,max,sin,cos,hypot,sqrt,atan2,exp,PI}=Math;
 const norma=v=>{const n=hypot(...v);return v.map(k=>k/n)};
 const LUZ=norma([-.5,-.7,.5]),OLHO=norma([0,.75,.66]); // luz do alto à esquerda; câmera de frente e de cima
 const TRAMA=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
 const cor=h=>{const v=parseInt(h.slice(1),16);return (255<<24|(v&255)<<16|(v&0xff00)|v>>16)>>>0};
 const peles=new WeakMap();
 const tintas=p=>{let q=peles.get(p);if(!q)peles.set(p,q={corpo:p.corpo.map(cor),ventre:p.ventre.map(cor),fino:p.fino?.map(cor),tinta:cor(p.tinta||'#040914'),tipo:p.tipo||'serpente'});return q};
 const volta=a=>{while(a>PI)a-=PI*2;while(a<-PI)a+=PI*2;return a};
 // No celular vale a primeira amostra de cada trecho; no computador só as repetidas saem.
 const perto=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches?.62:.3;
 let tela=null,cx=null,img=null,buf=null,dist=null,LW=0,LH=0,w=0,h=0,x0=0,y0=0;
 /* Rascunho da pele: qual passo do membro ficou em cada ponto. A cor, que é a parte cara,
    só é calculada depois, uma vez por ponto. `de` e `ate` guardam o trecho usado de cada linha. */
 let dono=null,lado=null,lista=null,de=null,ate=null,P=new Float64Array(7*1024);
 function marca(x,y){if(x<de[y])de[y]=x;if(x>ate[y])ate[y]=x}
 function reservar(){
  if(w>LW||h>LH){
   LW=max(LW,C(w/32)*32);LH=max(LH,C(h/32)*32);
   tela??=document.createElement('canvas');tela.width=LW;tela.height=LH;
   cx=tela.getContext('2d');img=cx.createImageData(LW,LH);buf=new Uint32Array(img.data.buffer);dist=new Float32Array(LW*LH);
   dono=new Int32Array(LW*LH);lado=new Float64Array(LW*LH);lista=new Int32Array(LW*LH);de=new Int16Array(LH);ate=new Int16Array(LH);
  }
  for(let y=0;y<h;y++)buf.fill(0,y*LW,y*LW+w);
  de.fill(32000);ate.fill(-1);
 }
 function area(l,folga){
  let a=1e9,b=1e9,c=-1e9,d=-1e9;
  for(const m of l)for(const q of m.p){const k=q.r+folga;a=min(a,q.x-k);c=max(c,q.x+k);b=min(b,q.y-k);d=max(d,q.y+k)}
  x0=F(a/2);y0=F(b/2);w=min(560,C(c/2)-x0+1);h=min(420,C(d/2)-y0+1);
  if(!(w>0&&h>0))return false;reservar();return true;
 }
 const despeja=(c)=>{cx.putImageData(img,0,0,0,0,w,h);c.save();c.imageSmoothingEnabled=false;c.drawImage(tela,0,0,w,h,x0*2,y0*2,w*2,h*2);c.restore()};

 /* ── Do espaço para a tela ──
    pts: [{x,y,z,r,b:[bx,by,bz]}] da base para a ponta; b aponta para onde fica a barriga. */
 function projetar(pts,passo=4){
  const n=pts.length,s=new Array(n).fill(0),p=[];
  for(let i=n-2;i>=0;i--)s[i]=s[i+1]+hypot(pts[i].x-pts[i+1].x,pts[i].y-pts[i+1].y,pts[i].z-pts[i+1].z);
  let fi=0;
  for(let i=0;i<n;i++){
   const a=pts[max(0,i-1)],c=pts[min(n-1,i+1)],q=pts[i];
   const T=norma([c.x-a.x||1e-4,c.y-a.y,c.z-a.z||1e-4]),B=q.b;
   // Lado na tela = tangente × olho; o que sobra do olho é a profundidade do corte.
   let S=[T[1]*OLHO[2]-T[2]*OLHO[1],T[2]*OLHO[0]-T[0]*OLHO[2],T[0]*OLHO[1]-T[1]*OLHO[0]];const m=hypot(...S);
   const tx=T[0],ty=T[1]-T[2],tl=hypot(tx,ty);
   if(m>.12&&tl>.06){
    S=S.map(v=>v/m);const e=T[0]*OLHO[0]+T[1]*OLHO[1]+T[2]*OLHO[2],N=norma(OLHO.map((v,k)=>v-T[k]*e));
    const vira=(S[0]*-ty+(S[1]-S[2])*tx)<0?-1:1,bs=(B[0]*S[0]+B[1]*S[1]+B[2]*S[2])*vira,bn=B[0]*N[0]+B[1]*N[1]+B[2]*N[2];
    fi=atan2(bs,bn);
   }
   p.push({x:q.x,y:q.y-q.z,r:q.r,fi,s:s[i]/2,plano:tl});
  }
  return p;
 }
 /* Barriga de quem se dobra no plano (fx,fy): olha para a frente em pé e para o chão deitado. */
 function barriga(T,fx,fy){
  const e=T[0]*fx+T[1]*fy,b=[fx*T[2],fy*T[2],-e],k=b[0]*T[0]+b[1]*T[1]+b[2]*T[2],v=b.map((q,i)=>q-k*T[i]),n=hypot(...v);
  return n>.05?v.map(q=>q/n):[fx,fy,0];
 }
 /* Pescoço: curva de quatro apoios, dividida em passos iguais a partir da cabeça. */
 function pescoco(P,{frente,raio,passo=7}){
  const bz=(u,k)=>{const v=1-u;return v*v*v*P[0][k]+3*v*v*u*P[1][k]+3*v*u*u*P[2][k]+u*u*u*P[3][k]};
  const m=48,bruto=[];for(let i=0;i<=m;i++){const u=1-i/m;bruto.push([bz(u,0),bz(u,1),bz(u,2)])}
  const l=[];let falta=0,s=0;
  for(let i=0;i<m;i++){
   const a=bruto[i],b=bruto[i+1],d=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
   for(let t=falta;t<d;t+=passo){const k=t/d;l.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,s+t])}
   falta=d-((d-falta)%passo||passo)>=0?passo-((d-falta)%passo||passo):0;s+=d;
   if(!(falta>=0&&falta<=passo))falta=0;
  }
  l.push([...bruto[m],s]);l.reverse();
  return l.map((q,i)=>{const a=l[max(0,i-1)],b=l[min(l.length-1,i+1)];return {x:q[0],y:q[1],z:q[2],r:raio(q[3],s),b:barriga(norma([b[0]-a[0]||1e-4,b[1]-a[1],b[2]-a[2]||1e-4]),frente[0],frente[1])}});
 }
 /* Tentáculo de comprimento fixo: cada junta aponta para (azimute, elevação) dados em u=0..1. */
 function braco({x,y,z=0,len,n=34,raio,azim,elev}){
  const l=[],d=len/n;let X=x,Y=y,Z=z;
  for(let i=0;i<=n;i++){
   const u=i/n,a=azim(u),e=elev(u),ce=cos(e),se=sin(e),ca=cos(a),sa=sin(a);
   l.push({x:X,y:Y,z:max(0,Z),r:raio(u),b:[ca*se,sa*se,-ce]});
   X+=ca*ce*d;Y+=sa*ce*d;Z+=se*d;if(Z<0)Z=0;
  }
  return l;
 }

 /* ── Pintura ── */
 function ponto(x,y,v,d){if(x>=0&&y>=0&&x<w&&y<h){const k=y*LW+x;buf[k]=v;dist[k]=d;marca(x,y)}}
 function triangulo(ax,ay,bx,by,ex,ey,d,fn){
  const l=(bx-ax)*(ey-ay)-(by-ay)*(ex-ax);if(A(l)<.5)return;
  for(let y=max(0,F(min(ay,by,ey)));y<=min(h-1,C(max(ay,by,ey)));y++)for(let x=max(0,F(min(ax,bx,ex)));x<=min(w-1,C(max(ax,bx,ex)));x++){
   const u=((x-ax)*(ey-ay)-(y-ay)*(ex-ax))/l,v=((bx-ax)*(y-ay)-(by-ay)*(x-ax))/l;
   if(u>=-.02&&v>=-.02&&u+v<=1.02)ponto(x,y,fn(1-u-v,u,v,x,y),d);
  }
 }
 /* Barbatanas da crista, sempre no mesmo lugar do pescoço contando da cabeça. */
 function crista(m,q,frente){
  const p=m.p,esp=9,V=[q.fino[0],q.fino[2],q.fino[3],q.fino[4]];
  for(let i=p.length-3;i>1;i--){
   const a=p[i],k=F(a.s/esp);if(F(p[i+1].s/esp)===k)continue;
   const b=p[i+1],l=hypot(b.x-a.x,b.y-a.y)||1,tx=(b.x-a.x)/l,ty=(b.y-a.y)/l,psi=a.fi+PI,lado=sin(psi),fundo=cos(psi);
   if((fundo>=0)!==frente)continue;
   const r=a.r/2,X=a.x/2-x0,Y=a.y/2-y0;
   if(frente&&A(lado)<.5){ // vista por trás, a crista vira uma fileira de pontas no meio das costas
    const D=m.ordem*1e4+a.s-3,mx=X-ty*r*lado*-1,my=Y+tx*r*lado*-1;
    triangulo(mx-ty*3.6+tx*3,my+tx*3.6+ty*3,mx+ty*3.6+tx*3,my-tx*3.6+ty*3,mx-tx*7,my-ty*7,D,(u,v,e)=>e>.7?q.fino[5]:V[min(3,F((u*.6+e)*3.4))]);continue;
   }
   const alt=(r*(.62+.36*sin(k*1.7)**2)+3.5)*(m.crista??1),nx=-ty*lado,ny=tx*lado,O=m.ordem*1e4+a.s;
   const px=X+nx*(r+alt)-tx*alt*.75,py=Y+ny*(r+alt)-ty*alt*.75-(frente?alt*.5*A(fundo):0),b0=r*(frente?.86:.7);
   const T=(e)=>q.fino[max(0,min(q.fino.length-1,F(.9+e*4.6)))];
   triangulo(X+nx*b0+tx*4.2,Y+ny*b0+ty*4.2,X+nx*b0-tx*4.2,Y+ny*b0-ty*4.2,px,py,O+(frente?-3:5),(u,v,e,x,y)=>u<.12?q.fino[5]:T(e+TRAMA[(y&3)*4+(x&3)]*.18));
  }
 }
 function corpo(m,q){
  const p=m.p,serp=q.tipo==='serpente',O=m.ordem*1e4,corte=m.corte,fim=p[0].s,sp=m.sombraPonta??0;
  const tg=p.map((_,i)=>{const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],l=hypot(b.x-a.x,b.y-a.y)||1;return [(b.x-a.x)/l,(b.y-a.y)/l]});
  let passos=0,total=0;
  for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i],dx=(b.x-a.x)/2,dy=(b.y-a.y)/2,l=hypot(dx,dy);
   // Nas curvas fechadas o lado de fora anda mais que o meio: o passo acompanha.
   const t0=tg[i-1],t1=tg[i],giro=A(volta(atan2(t1[1],t1[0])-atan2(t0[1],t0[0]))),n=max(1,C((l+giro*a.r*.5)/.55)),df=volta(b.fi-a.fi);
   if((passos+n+1)*7>P.length){const maior=new Float64Array(max(P.length*2,(passos+n+1)*7));maior.set(P);P=maior}
   for(let j=0;j<n;j++){
    const t=j/n,ux=t0[0]+(t1[0]-t0[0])*t,uy=t0[1]+(t1[1]-t0[1])*t,ul=hypot(ux,uy)||1,tx=ux/ul,ty=uy/ul,X=a.x/2+dx*t-x0,Y=a.y/2+dy*t-y0,r=max(.6,(a.r+(b.r-a.r)*t)/2),s=a.s+(b.s-a.s)*t;
    const e=passos++*7,D=O+s,cortar=corte&&fim-s<16;
    P[e]=tx;P[e+1]=ty;P[e+2]=r;P[e+3]=s;P[e+4]=a.fi+df*t;P[e+5]=.16*exp(-(fim-s)/16)+sp*exp(-s/7);
    for(let o=-r;o<=r+.01;o+=.6){
     const x=R(X-ty*o),y=R(Y+tx*o);if(x<0||y<0||x>=w||y>=h)continue;
     // Amostras vizinhas caem no mesmo pixel: a primeira deste trecho já basta.
     const K=y*LW+x;if(buf[K]&&A(dist[K]-O-s)<perto)continue;
     if(cortar){const u=((x+x0)*2-corte.x)/corte.rx,Yw=(y+y0)*2-corte.y;if(Yw>(A(u)<1?corte.ry*sqrt(1-u*u):0))continue}
     if(!dono[K]){lista[total++]=K;buf[K]=1;if(x<de[y])de[y]=x;if(x>ate[y])ate[y]=x}
     dono[K]=passos;lado[K]=o;dist[K]=D;
    }
   }
  }
  (serp?escamas:couro)(q,total);
 }
 const luzX=LUZ[0],luzY=LUZ[1],luzZ=LUZ[2],LARG_S=.98,LARG_C=.86;
 /* Serpente: placas no ventre e escamas em fileiras, como nas cabeças. */
 function escamas(q,total){
  const {corpo,ventre}=q,nc=corpo.length,nv=ventre.length;
  for(let i=0;i<total;i++){
   const K=lista[i],e0=(dono[K]-1)*7,o=lado[K],y=K/LW|0,x=K-y*LW;dono[K]=0;
   const tx=P[e0],ty=P[e0+1],r=P[e0+2],s=P[e0+3],pe=P[e0+5],v=o/(r+.3),nx=-ty*v,ny=tx*v,nz=sqrt(max(0,1-v*v)),d=volta(Math.asin(max(-1,min(1,v)))-P[e0+4]),ad=A(d);
   const la=nx*luzX+ny*luzY,lu=la+nz*luzZ,borda=max(0,min(1,(A(v)-.72)/.28))*max(0,min(1,la*1.5+.12)),tr=TRAMA[(y&3)*4+(x&3)];
   if(ad<LARG_S){ // placas do ventre: risco escuro e lábio claro
    const k=ad/LARG_S,e=(s+(1-k*k)*3.4)%6.4;
    if(k>.93)buf[K]=corpo[1];
    else if(e<1)buf[K]=ventre[lu>.45?1:0];
    else buf[K]=ventre[max(0,min(nv-1,F((.36+max(0,lu)*.5+borda*.25-pe+tr*.1+(e<2.1?.16:0))*nv)))];
   }else{
    const J=F(s/3),I=((d*r+(J&1)*2.5)%5+5)%5,Q=s-J*3;
    const esc=I<1||Q<.9&&I>3.2?-.11:I>1.6&&I<3.4&&Q<1.7?.085:0,dorso=max(0,(ad-2.2))*.12;
    buf[K]=corpo[max(0,min(nc-1,F((.27+max(0,lu)*.42+min(0,lu)*.22+borda*.4+esc-pe-dorso+tr*.09)*nc)))];
   }
  }
 }
 /* Tentáculo: barriga clara para as ventosas e pele manchada no resto. */
 function couro(q,total){
  const {corpo,ventre}=q,nc=corpo.length;
  for(let i=0;i<total;i++){
   const K=lista[i],e0=(dono[K]-1)*7,o=lado[K],y=K/LW|0,x=K-y*LW;dono[K]=0;
   const tx=P[e0],ty=P[e0+1],r=P[e0+2],s=P[e0+3],pe=P[e0+5],v=o/(r+.3),nx=-ty*v,ny=tx*v,nz=sqrt(max(0,1-v*v)),d=volta(Math.asin(max(-1,min(1,v)))-P[e0+4]),ad=A(d);
   const la=nx*luzX+ny*luzY,lu=la+nz*luzZ,tr=TRAMA[(y&3)*4+(x&3)];
   if(ad<LARG_C&&r>1.4)buf[K]=ad>LARG_C-.16?corpo[1]:ventre[max(0,min(2,F((.22+max(0,lu)*.62-pe+tr*.12)*3)))];
   else{
    const borda=max(0,min(1,(A(v)-.72)/.28))*max(0,min(1,la*1.5+.12));
    const u=F(s/6.4),V=(d+PI)/1.1+(u&1)*.5,I=F(V),J=((u*31+I*17)%7+7)%7,ds=s-(u+.5)*6.4,dv=(V-I-.5)*1.1*r,e=sqrt(ds*ds+dv*dv),R0=.9+J*.24;
    const man=e<R0*.5?.1:e<R0?-.17:0;
    buf[K]=corpo[max(0,min(nc-1,F((.25+max(0,lu)*.5+min(0,lu)*.2+borda*.36+man-pe+tr*.08)*nc)))];
   }
  }
 }
 /* Ventosas em duas fileiras: discos claros de miolo escuro, que viram de lado junto com a pele. */
 function ventosas(m,q){
  const p=m.p;
  for(let i=1;i<p.length-1;i++){
   const a=p[i],b=p[i+1],l=hypot(b.x-a.x,b.y-a.y)||1,r=a.r/2;if(r<1.6||a.plano<.45)continue;
   const E=max(3.6,r*.86),k=F(a.s/E);if(F(b.s/E)===k||p.length-i<4)continue;
   const tx=(b.x-a.x)/l,ty=(b.y-a.y)/l;
   for(const f of [-1,1]){
    const an=a.fi+f*.42,v=sin(an),fr=cos(an);if(fr<-.12)continue;
    const R0=max(1.1,min(3.1,r*.34)),X=a.x/2-x0-ty*v*(r+.4),Y=a.y/2-y0+tx*v*(r+.4),L0=max(.8,R0*max(.45,fr)),O=m.ordem*1e4+a.s-2;
    for(let y=F(Y-R0-1);y<=Y+R0+1;y++)for(let x=F(X-R0-1);x<=X+R0+1;x++){
     const dx=x-X,dy=y-Y,e=hypot((dx*tx+dy*ty)/R0,(dx*-ty+dy*tx)/L0);if(e>1.12)continue;
     ponto(x,y,e<.42&&R0>1.5?q.ventre[0]:dx+dy<-R0*.25?q.ventre[4]:e>.86?q.ventre[2]:q.ventre[3],O);
    }
   }
  }
 }
 /* Contorno: tinta em volta de tudo e um risco escuro onde uma parte passa na frente da outra. */
 function contornar(tinta,dentro){
  const T=dentro,lim=9;
  for(let y=h-1;y>=0;y--)for(let x=ate[y],k=y*LW+x,f=de[y];x>=f;x--,k--){
   if(!buf[k]||buf[k]===tinta||buf[k]===T)continue;const d=dist[k];
   if(x<w-1&&buf[k+1]&&buf[k+1]!==T){const e=dist[k+1];if(A(e-d)>lim){buf[atras(d,e)?k:k+1]=T;continue}}
   if(y<h-1&&buf[k+LW]&&buf[k+LW]!==T){const e=dist[k+LW];if(A(e-d)>lim)buf[atras(d,e)?k:k+LW]=T}
  }
  for(let y=0;y<h;y++){
   const cima=y>0?y-1:y,baixo=y<h-1?y+1:y,a=max(0,min(de[y],de[cima],de[baixo])-1),b=min(w-1,max(ate[y],ate[cima],ate[baixo])+1);
   for(let x=a,k=y*LW+a;x<=b;x++,k++){
   if(buf[k])continue;const viz=v=>v&&v!==tinta;
   if(x>0&&viz(buf[k-1])||x<w-1&&viz(buf[k+1])||y>0&&viz(buf[k-LW])||y<h-1&&viz(buf[k+LW]))buf[k]=tinta;
  }}
 }
 // Quem foi pintado antes fica atrás: outro membro de ordem menor ou, no mesmo, o trecho mais longe da ponta.
 const atras=(a,b)=>{const i=F(a/1e4),j=F(b/1e4);return i===j?a>b:i<j};
 /* membros: [{pts, pele, corte?, crista?}] na ordem de pintura, do fundo para a frente. */
 function desenhar(c,membros){
  const l=membros.filter(m=>m.pts?.length>2).map((m,i)=>({...m,ordem:i,p:projetar(m.pts)}));
  if(!l.length||!area(l,26))return;
  let q;
  for(const m of l){q=tintas(m.pele);if(q.fino)crista(m,q,false);corpo(m,q);if(q.fino)crista(m,q,true);else ventosas(m,q)}
  contornar(q.tinta,q.corpo[0]);despeja(c);
 }
 /* Sombra no convés: a mancha do membro visto de cima, mais fina quanto mais alto ele está. */
 function sombra(c,membros,forca=.42){
  const l=membros.map(m=>({p:m.map(q=>({x:q.x+q.z*.12,y:q.y+3,r:max(4,q.r*(1-min(.55,q.z/420)))}))}));
  if(!l.length||!area(l,4))return;const v=(R(forca*255)<<24|0x0d0704)>>>0;
  for(const m of l)for(let i=1;i<m.p.length;i++){
   const a=m.p[i-1],b=m.p[i],n=max(1,C(hypot(b.x-a.x,b.y-a.y)/5));
   for(let j=0;j<n;j++){const t=j/n,X=(a.x+(b.x-a.x)*t)/2-x0,Y=(a.y+(b.y-a.y)*t)/2-y0,r=(a.r+(b.r-a.r)*t)/2,ry=max(1.4,r*.55);
    for(let y=F(Y-ry);y<=Y+ry;y++){if(y<0||y>=h)continue;const u=sqrt(max(0,1-((y-Y)/ry)**2))*r,e=max(0,R(X-u)),f=min(w,R(X+u));if(f>e)buf.fill(v,y*LW+e,y*LW+f)}}
  }
  despeja(c);
 }
 g.MXLimb={pescoco,braco,barriga,projetar,desenhar,sombra};
})(globalThis);

/* Avisos no chão dos chefes do navio: faixa, elipse, leque e anel, sempre em blocos.
   `k` vai de 0 a 1 e enche a marca até a hora do golpe. */
(function(g){
 'use strict';
 const {round:R,floor:F,max,min,sin,cos,hypot,atan2,PI,abs:A}=Math;
 const box=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),w,h)};
 const tom=k=>k>.72&&F(performance.now()/70)%2?'#fff0c8':'#ff6f58';
 function faixa(c,x,y,a,len,larg,k){
  const ca=cos(a),sa=sin(a),q=tom(k);c.save();c.globalAlpha=.45+.45*k;
  for(let d=0;d<=len;d+=14)for(const s of [-1,1])box(c,x+ca*d-sa*larg*s-3,y+sa*d+ca*larg*s-1,7,3,q);
  for(let o=-larg;o<=larg;o+=9)box(c,x+ca*len-sa*o-2,y+sa*len+ca*o-1,5,3,q);
  c.globalAlpha=.2+.3*k;
  for(let d=8;d<len*k;d+=9)for(let o=-larg+7;o<larg-3;o+=9)if((F(d/9)+F((o+larg)/9))&1)box(c,x+ca*d-sa*o-2,y+sa*d+ca*o-2,4,4,'#ff9a6b');
  c.restore();
 }
 function elipse(c,x,y,rx,ry,k){
  const P=g.MXPixelFx,q=tom(k);if(!P)return;c.save();c.globalAlpha=.5+.45*k;
  P.ring(c,x,y,rx,ry,q,3,.34,k*.6);P.ring(c,x,y,max(4,rx*k),max(3,ry*k),'#ffb27a',2,.5,-k);
  for(let i=0;i<4;i++){const b=i*PI/2;box(c,x+cos(b)*(rx+7)-2,y+sin(b)*(ry+5)-2,5,4,q)}
  c.restore();
 }
 function leque(c,x,y,a,meio,de,ate,k){
  const q=tom(k);c.save();c.globalAlpha=.45+.45*k;
  const n=max(8,R(ate*meio/7));
  for(let i=-n;i<=n;i++){const b=a+i/n*meio;box(c,x+cos(b)*ate-2,y+sin(b)*ate*.78-1,5,3,q);if(de>20&&i%2)box(c,x+cos(b)*de-2,y+sin(b)*de*.78-1,4,2,q)}
  for(const s of [-1,1])for(let d=de;d<ate;d+=12)box(c,x+cos(a+s*meio)*d-2,y+sin(a+s*meio)*d*.78-1,5,3,q);
  c.globalAlpha=.2+.28*k;
  for(let d=de+9;d<de+(ate-de)*k;d+=12){const m=max(2,F(d*meio/9));for(let i=-m;i<=m;i++)if((i+F(d/12))&1){const b=a+i/m*meio*.94;box(c,x+cos(b)*d-2,y+sin(b)*d*.78-2,4,4,'#ff9a6b')}}
  c.restore();
 }
 const noElipse=(p,x,y,rx,ry)=>{const m=(p.radius||16)*.5;return hypot((p.x-x)/(rx+m),(p.y-y)/(ry+m))<=1};
 function naFaixa(p,x,y,a,len,larg){const dx=p.x-x,dy=p.y-y,d=dx*cos(a)+dy*sin(a),o=A(dy*cos(a)-dx*sin(a)),m=(p.radius||16)*.55;return d>-m&&d<len+m&&o<larg+m}
 function noLeque(p,x,y,a,meio,de,ate){const dx=p.x-x,dy=(p.y-y)/.78,d=hypot(dx,dy),m=(p.radius||16)*.5;let q=atan2(dy,dx)-a;while(q>PI)q-=PI*2;while(q<-PI)q+=PI*2;return d<ate+m&&d>de-m&&A(q)<meio+m/max(30,d)}
 /* Anel que corre pelo chão: `larg` para cada lado do raio atual. */
 const noAnel=(p,x,y,r,larg)=>A(hypot(p.x-x,(p.y-y)/.72)-r)<larg+(p.radius||16)*.4;
 g.MXSinais={faixa,elipse,leque,noElipse,naFaixa,noLeque,noAnel};
})(globalThis);
