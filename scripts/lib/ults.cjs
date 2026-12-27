/* Peças das ults: espadas em chamas, labaredas, bola de gelo, estouro, cristais, a flecha de vento
   e as fendas do chão. 1 pixel = 1 unidade da arena, o mesmo grão dos heróis. Cada peça devolve
   {t, ox, oy}: ox/oy é o ponto que o jogo coloca no lugar pedido (o pé, a ponta ou o centro). */
const {Tela}=require('./escultor.cjs'),{sin,cos,PI,round:R,floor:F,min,max,abs,hypot,atan2}=Math,TAU=PI*2;
const sorte=(n,s=0)=>{const x=sin(n*127.1+s*311.7)*43758.5453;return x-F(x)},faixa=(k,a,b)=>max(0,min(1,(k-a)/(b-a)));
const NQ='#1a0a10',CORES={
 fogo:['#fff6c4','#ffd03a','#ff8a1c','#d8321a','#7a1f1c'],
 alma:['#f4ffe0','#c4ff8a','#6feb49','#2e9a3c','#14503a'],
 gelo:['#ffffff','#d6f5ff','#8fd8f5','#3f97d0','#1b4a7c'],
};
const peca=(w,h,ox,oy)=>({t:new Tela(w,h),ox,oy});
/* Língua de fogo com a base em (x,y): larga embaixo, torta e fina em cima. */
function lingua(t,x,y,h,w,i,s,cs){
 for(let j=0;j<=h;j++){
  const u=j/h,l=w*(u<.2?.66+u*1.7:(1-(u-.2)/.8)**.8),d=sin(u*4.6+i*1.571+s*2.1)*u*(w*.55+1);
  for(let k=-R(l);k<=R(l);k++){const c=abs(k)/(l+.5)*1.2+u*1.15;t.ponto(R(x+k+d),R(y-j),c<.55?cs[0]:c<.95?cs[1]:c<1.45?cs[2]:cs[3])}
 }
}
/* Faísca solta em volta de um ponto, subindo. */
function solta(t,x,y,alto,n,i,q,s,cs){for(let j=0;j<n;j++){const u=(i/q+sorte(j,s))%1;t.caixa(R(x+(sorte(j,s+1)-.5)*alto*.7+sin(u*6+j)*2),R(y-u*alto),1,u<.45?2:1,cs[min(3,F(u*4))])}}

/* ── Espada do Guerreiro ── tomba do céu, crava, arde e quebra em brasa. */
const LAMINA=34;
function espada(q,incl,quente=1){
 const L=[incl,-1],n=hypot(...L),a=L[0]/n,b=L[1]/n,px=-b,py=a;
 return (t,x,y)=>{
  const p=(u,l)=>[x+a*u+px*l,y+b*u+py*l];
  t.peca(NQ,z=>z.poli([[0,0],[5,-3.4],[LAMINA,-3.1],[LAMINA,3.1],[5,3.4]].flatMap(v=>p(...v)),(i,j)=>{
   const u=(i-x)*a+(j-y)*b,l=(i-x)*px+(j-y)*py,v=u/LAMINA;
   if(abs(l)<.9)return v<.62*quente?'#ffffff':'#fff6c4';
   return l<0?(v<.45*quente?'#fff6c4':v<.8*quente?'#ffd98a':'#fbfef1'):(v<.35*quente?'#ffd03a':v<.7*quente?'#ff9a3c':'#c9cdc6');
  }));
  t.peca(NQ,z=>{z.linha(...p(LAMINA+3,0),...p(LAMINA+10,0),'#6b2d24',2);z.linha(...p(LAMINA+5,-.6),...p(LAMINA+9,-.6),'#a4532f',1)});
  t.peca(NQ,z=>{z.linha(...p(LAMINA+1,-7),...p(LAMINA+1,7),'#ce341f',2);z.linha(...p(LAMINA+2,-6),...p(LAMINA+2,6),'#ff7a4a',1);z.ponto(...p(LAMINA+1,0),'#ffe36c')});
  t.peca(NQ,z=>{z.linha(...p(LAMINA+11,0),...p(LAMINA+12,0),'#e2b04a',2)});
 };
}
const espadas=[];
for(let v=0;v<3;v++){
 const incl=[-.2,.04,.24][v],faz=espada(0,incl),l=[];
 // 0 e 1: caindo, com o risco de fogo atrás. 2: cravou. 3 a 6: arde. 7 a 9: quebra.
 for(let i=0;i<10;i++){
  const p=peca(56,150,28,140),{t}=p,x=28,y=140;
  if(i<2){
   const sobe=i?14:44;for(let j=0;j<46;j++){const w=2.6*(1-j/46);for(let k=-R(w);k<=R(w);k++){const X=x+incl*(sobe+j+30)+k,Y=y-sobe-30-j;if(sorte(j,k+i*7)<.86-j/60)t.ponto(X,Y,CORES.fogo[j<8?0:j<20?1:j<34?2:3])}}
   faz(t,x+incl*sobe,y-sobe);
  }else if(i<7){
   const q=i-3;
   if(i===2)for(let j=0;j<13;j++){const a=PI*(j+.5)/13,r=9+j%3*4;t.linha(x+cos(a)*5,y-sin(a)*3,x+cos(a)*r*1.5,y-sin(a)*r,CORES.fogo[j%3]);}
   lingua(t,x-7,y+1,i===2?10:16+q%2*3,4,q,v,CORES.fogo);lingua(t,x+7,y+1,i===2?9:14+(q+1)%2*4,4,q+2,v+3,CORES.fogo);
   faz(t,x,y+2);
   // Fogo que lambe a lâmina, na frente dela.
   if(i>2){lingua(t,x-1+incl*8,y+2,11+q%2*2,5,q+1,v+5,CORES.fogo);lingua(t,x+4+incl*20,y-16,10,2,q,v+7,CORES.fogo);lingua(t,x-4+incl*26,y-22,9,2,q+2,v+9,CORES.fogo)}
   solta(t,x,y-20,40,7,max(0,q),4,v,CORES.fogo);
   for(const [d,c] of [[-5,'#7a1f1c'],[-3,'#ff8a1c'],[3,'#ff8a1c'],[5,'#7a1f1c']])t.ponto(x+d,y+2,c);
  }else{
   const k=(i-6)/4,z=new Tela(56,150);faz(z,x,y+2+k*6);
   for(let a=0;a<z.h;a++)for(let b=0;b<z.w;b++){const j=(a*z.w+b)*4;if(!z.d[j+3]||a>y+1)continue;const r=sorte(b>>1,(a>>1)+v*9);if(r<k*1.15)continue;t.ponto(b+(r<k*1.5?R((sorte(b,a)-.5)*6*k):0),a-(r<k*1.5?R(sorte(a,b)*8*k):0),r<k*1.35?CORES.fogo[2]:r<k*1.6?CORES.fogo[1]:[z.d[j],z.d[j+1],z.d[j+2],255])}
   lingua(t,x-5,y+1,R(12*(1-k))+2,3,i,v,CORES.fogo);lingua(t,x+5,y+1,R(10*(1-k))+2,3,i+2,v,CORES.fogo);solta(t,x,y-10,44,9,i,9,v+3,CORES.fogo);
  }
  l.push(p);
 }
 espadas.push(...l);
}
/* ── Labareda rente ao chão ── oito quadros: nasce, arde e apaga. */
const labareda=cs=>Array.from({length:16},(_,n)=>{
 const v=n>>3,i=n&7,k=i/7,alto=[5,13,20,22,19,14,8,4][i],p=peca(30,34,15,30),{t}=p;
 for(const [x,h,w] of v?[[-7,.6,3],[7,.7,3.4],[0,1,4.6]]:[[8,.55,3],[-6,.8,3.6],[1,1,4.4]])lingua(t,15+x,30,max(2,R(alto*h)),w*(1-k*.4),i,x+v,cs);
 solta(t,15,24,24,4,i,8,v,cs);return p;
});

/* ── Bola de gelo do Mago ── uma rocha de cristal que gira: as pontas passam pela frente. */
const RAIO=27,PONTAS=Array.from({length:13},(_,i)=>{const y=1-2*(i+.5)/13,r=Math.sqrt(1-y*y),a=i*2.39996;return {a,y,r,h:.2+sorte(i)*.24,w:.3+sorte(i,2)*.12}});
const bola=Array.from({length:12},(_,i)=>{
 const L=96,c=L/2,p=peca(L,L,c,c),{t}=p,g=CORES.gelo,giro=i/12*TAU;
 const pts=PONTAS.map(q=>({...q,x:cos(q.a+giro)*q.r,z:sin(q.a+giro)*q.r})).sort((a,b)=>a.z-b.z);
 const ponta=q=>{
  const e=RAIO*.86,X=c+q.x*e,Y=c+q.y*e,f=RAIO*(1+q.h),U=c+q.x*f,V=c+q.y*f,d=hypot(U-X,V-Y),n=hypot(q.x,q.y)||1,w=RAIO*q.w*(.75+.25*q.z),nx=-q.y/n*w,ny=q.x/n*w;
  if(d<3&&q.z<0)return;
  if(q.z>.55&&n<.75){ // de frente: vira uma faceta em losango
   t.peca('#1b4a7c',z=>{z.poli([X-w,Y,X,Y-w*1.25,U,V],g[1]);z.poli([X,Y-w*1.25,X+w,Y,U,V],g[2]);z.poli([X+w,Y,X,Y+w*1.25,U,V],g[3]);z.poli([X,Y+w*1.25,X-w,Y,U,V],g[2])});return}
  t.peca('#1b4a7c',z=>{const claro=nx*-.5+ny*-.7>0;z.poli([X+nx,Y+ny,U,V,X,Y],claro?g[1]:g[3]);z.poli([X-nx,Y-ny,U,V,X,Y],claro?g[3]:g[1]);z.linha(X,Y,U,V,g[0])});
 };
 pts.filter(q=>q.z<0).forEach(ponta);
 t.peca('#1b4a7c',z=>z.bola(c,c,RAIO,RAIO,(x,y,nx,ny)=>{
  // Facetas largas: cada pedaço da esfera pega um tom só.
  const nz=Math.sqrt(max(0,1-nx*nx-ny*ny)),lon=atan2(nx,nz)+giro,lat=Math.asin(max(-1,min(1,ny))),q=F(lon/(TAU/9)+(F(lat/.42)&1)*.5),f=sorte(((q%9)+9)%9,F(lat/.42)+5),v=(-nx*.5-ny*.66+nz*.5)*.75+.24+(f-.5)*.34;
  return v>.86?g[0]:v>.6?g[1]:v>.36?g[2]:v>.1?g[3]:'#2a69a6'}));
 // Rachaduras claras por dentro.
 for(let j=0;j<4;j++){let a=giro+j*1.7,y=-.6+j*.36;for(let s=0;s<7;s++){const r=Math.sqrt(1-y*y),x=sin(a)*r,z=cos(a)*r;if(z>.1)t.caixa(R(c+x*RAIO*.97),R(c+y*RAIO*.97),1,2,g[0]);a+=.13;y+=(sorte(j,s)-.4)*.14}}
 pts.filter(q=>q.z>=0).forEach(ponta);
 return p;
});
/* Estouro: estilhaços achatados no chão, com neve que levanta. */
const estouro=Array.from({length:10},(_,i)=>{
 const W=300,H=200,cx=150,cy=130,p=peca(W,H,cx,cy),{t}=p,k=(i+.6)/10,g=CORES.gelo,e=1-(1-k)**2.6;
 for(let j=0;j<34;j++){ // névoa baixa
  const a=j*2.39996,r=e*(.45+.6*sorte(j))*128,x=cx+cos(a)*r,y=cy+sin(a)*r*.46-sorte(j,3)*22*e,s=(5+sorte(j,4)*8)*(1-k)**.7;
  for(let v=-R(s*.6);v<=s*.6;v++)for(let u=-R(s);u<=s;u++){const q=hypot(u/s,v/(s*.6));if(q>1||(k>.4&&((x+u|0)+(y+v|0)&1)))continue;t.ponto(x+u,y+v,q<.5&&v<0?g[0]:q<.8?g[1]:g[2])}}
 for(let j=0;j<26;j++){
  const a=j/26*TAU+sorte(j,7)*.2,l=.55+sorte(j,8)*.55,r=e*132*l,x=cx+cos(a)*r,y=cy+sin(a)*r*.5-sin(PI*min(1,k*1.1))*34*sorte(j,9),n=(16+sorte(j,10)*16)*(1-k*.75),w=2.2+sorte(j,11)*2.4,ux=cos(a),uy=sin(a)*.62-.25*(1-k);
  if(n<4)continue;const d=hypot(ux,uy)||1,X=x+ux/d*n,Y=y+uy/d*n,q=-uy/d*w,z=ux/d*w;
  t.peca('#1b4a7c',c=>{c.poli([x+q,y+z,X,Y,x-ux/d*n*.4,y-uy/d*n*.4],g[1]);c.poli([x-q,y-z,X,Y,x-ux/d*n*.4,y-uy/d*n*.4],g[3]);c.linha(x,y,X,Y,g[0])});
 }
 if(i<3){const r=[34,46,30][i],l=[];for(let j=0;j<18;j++){const a=j*PI/9+.17,q=(j%2?.4:j%4?.74:1)*r;l.push(cx+cos(a)*q*1.3,cy-8+sin(a)*q*.8)}t.poli(l,i?g[1]:g[0]);const m=l.map((v,n)=>n%2?(v-cy+8)*.6+cy-8:(v-cx)*.6+cx);t.poli(m,g[0])}
 return p;
});
/* Um caco de gelo: losango comprido em dois tons. */
function caco(t,x,y,s,a){const u=cos(a)*s,v=sin(a)*s,p=-v*.38,q=u*.38,g=CORES.gelo;t.peca('#1b4a7c',z=>{z.poli([x+u,y+v,x+p,y+q,x-u*.8,y-v*.8],g[1]);z.poli([x+u,y+v,x-p,y-q,x-u*.8,y-v*.8],g[3]);z.linha(x-u*.5,y-v*.5,x+u*.6,y+v*.6,g[0])})}
/* Moita de cristal que brota do chão: 5 quadros crescendo, 1 inteiro, 3 quebrando em cacos. */
const cristal=[];
for(let v=0;v<3;v++)for(let i=0;i<8;i++){
 const p=peca(58,52,29,46),{t}=p,g=CORES.gelo,sobe=i<4?[.25,.6,1.08,1][i]:1,cai=i>4?(i-4)/3.6:0;
 const cacos=[];const l=[[0,34,5,.05],[-10,22,4,-.34],[10,25,4,.3],[-18,12,3,-.6],[18,13,3,.55],[4,16,3,.1]].map((q,j)=>[q[0]+(sorte(j,v)-.5)*5,q[1]*(.8+sorte(j,v+4)*.4),q[2],q[3]+(sorte(j,v+8)-.5)*.2]).sort((a,b)=>b[1]-a[1]);
 l.forEach(([x,h,w,d],j)=>{
  h*=sobe;
  // Quebrando: o toco encolhe e a ponta voa, girando, e cai.
  if(cai){const q=(i-4)/3.4,g2=(j%2?1:-1)*(.5+sorte(j,v+3));cacos.push([29+x+d*h*.6+g2*q*17,46-h*.72-sin(q*PI)*9+q*q*22,(5+w)*(1-q*.55),j*1.3+q*4*g2]);h*=1-q*.86}
  const X=29+x,Y=46-(j<2?3:0),U=X+d*h,V=Y-h;if(h<3)return;
  t.peca('#1b4a7c',z=>{z.poli([X-w,Y,X-w+d*h*.62,Y-h*.62,U,V,X+d*h*.5,Y-h*.5,X,Y+1],g[1]);z.poli([X+w,Y,X+w+d*h*.62,Y-h*.62,U,V,X+d*h*.5,Y-h*.5,X,Y+1],g[3]);z.linha(X,Y,X+d*h*.62,Y-h*.62,g[2]);z.linha(X-w+1,Y-2,X-w+1+d*h*.5,Y-h*.55,g[0])});
 });
 for(let j=0;j<9;j++)t.caixa(R(29+(sorte(j,v+2)-.5)*50),46-(j%2),2+j%2,1,g[j%2]);
 for(const [x,y,s,a] of cacos)caco(t,x,min(47,y),s,a);
 cristal.push(p);
}

/* ── Flecha de vento do Arqueiro ── a mesma peça em nove ângulos (0 a 90 graus); o jogo espelha o resto. */
const flecha=Array.from({length:9},(_,n)=>{
 const a=n/8*PI/2,L=150,c=L/2,p=peca(L,L,c,c),{t}=p,ux=cos(a),uy=sin(a),q=(u,l)=>[c+ux*u-uy*l,c+uy*u+ux*l],V=['#fdfadf','#e4f08a','#93d37e','#5b9a3c','#2e5a34'];
 const vira=(pts,cor)=>t.poli(pts.flatMap(v=>q(...v)),cor);
 // Penas: três folhas de cada lado, abertas para trás.
 for(const l of [-1,1])for(let j=0;j<3;j++){const u=-30-j*9;t.peca('#17321f',z=>{z.poli([[u,0],[u-9,l*5],[u-21,l*(10-j)],[u-13,l*2]].flatMap(v=>q(...v)),l<0?V[2]:V[3]);z.linha(...q(u,l),...q(u-17,l*(8-j)),V[1])})}
 t.peca('#17321f',z=>{z.linha(...q(-54,0),...q(26,0),V[1],2);z.linha(...q(-50,0),...q(26,0),V[0],1)});
 // Ponta: folha larga com nervura, em três planos de luz.
 const folha=[[62,0],[50,-7],[36,-11],[24,-8],[17,-13],[21,0]];
 t.peca('#17321f',z=>{z.poli(folha.flatMap(v=>q(...v)),V[1]);z.poli(folha.map(([u,l])=>[u,-l]).flatMap(v=>q(...v)),V[2]);z.poli([[62,0],[40,5],[24,3],[24,0]].flatMap(v=>q(...v)),V[3]);z.linha(...q(18,0),...q(62,0),V[0]);for(const l of [-1,1])for(const u of [26,34,42])z.linha(...q(u,0),...q(u-5,l*(9-(u-26)*.24)),l<0?V[0]:V[1])});
 return p;
});

/* ── Fenda no chão ── racha do meio para as pontas e deixa a luz sair. 0 a 4 abre, 5 a 7 repete, 8 e 9 fecha. */
const fenda=cs=>Array.from({length:10},(_,i)=>{
 const p=peca(170,64,85,40),{t}=p,abre=i<5?[.18,.42,.7,.92,1][i]:i<8?1:[.7,.3][i-8],luz=i<8?1:.5,ramo=(x,y,a,n,w,s)=>{
  let u=x,v=y;for(let j=0;j<n;j++){const b=a+(sorte(j,s)-.5)*1.1,q=6+sorte(j,s+1)*5,X=u+cos(b)*q,Y=v+sin(b)*q*.5,g=max(1,w*(1-j/n)*abre);
   t.poli([u,v-g-1,X,Y-g*.7-1,X,Y+g*.7+1,u,v+g+1],'#120a12');if(g>1.2)t.poli([u,v-g*.6,X,Y-g*.4,X,Y+g*.4,u,v+g*.6],cs[3]);if(g>2.2)t.poli([u,v-g*.3,X,Y-g*.2,X,Y+g*.2,u,v+g*.3],cs[1]);
   if(j===2&&n>5)ramo(X,Y,a+(s%2?.9:-.9),F(n/2),w*.55,s+11);u=X;v=Y}};
 for(const [a,n,s] of [[.12,8,1],[PI-.15,8,2],[.9,5,3],[-.8,4,4],[PI+.8,4,5],[PI-.95,5,6]])ramo(85,40,a,max(1,R(n*abre)),6,s);
 for(let x=62;x<=108;x++){const w=max(0,(1-((x-85)/24)**2))**.5*8*abre;for(let y=-R(w);y<=R(w);y++){const q=abs(y)/(w+.4);t.ponto(x,40+y,q>.8?'#120a12':q>.55?cs[4]:q>.3?cs[3]:q>.14?cs[2]:cs[1])}}
 if(i>1)for(let j=0;j<7;j++){const x=85+(j-3)*8;lingua(t,x,40+(j%2),R((8+sorte(j)*9)*abre*luz)+(i+j)%2*2,2.6,i,j,cs)}
 solta(t,85,34,34,i>1?10:4,i,8,2,cs);return p;
});
/* Cratera do Viking: o chão afunda, as lajes levantam em volta e a brasa aparece nas rachaduras.
   0-2 abre, 3-5 brilha em laço. */
const cratera=Array.from({length:6},(_,i)=>{
 const p=peca(210,96,105,50),{t}=p,cs=CORES.fogo,X=105,Y=50,abre=[.42,.74,1,1,1,1][i],rx=46*abre,ry=17*abre,luz=i<3?0:i-3;
 // Rachaduras em leque, achatadas pela perspectiva, afinando até sumir.
 for(let n=0;n<11;n++){
  let a=n/11*TAU+(sorte(n)-.5)*.3,u=X+cos(a)*rx*.8,v=Y+sin(a)*ry*.8;const passos=R((3+sorte(n,2)*3)*abre);
  for(let j=0;j<passos;j++){const b=a+(sorte(j,n+4)-.5)*.9,q=7+sorte(j,n)*5,U=u+cos(b)*q,V=v+sin(b)*q*.42,g=max(.6,(1-j/passos)*2.6);
   t.poli([u,v-g-1,U,V-g*.6-1,U,V+g*.6+1,u,v+g+1],'#120a12');if(g>1)t.poli([u,v-g*.45,U,V-g*.25,U,V+g*.25,u,v+g*.45],(j+luz)%3?cs[3]:cs[2]);u=U;v=V}
 }
 for(let y=-R(ry);y<=R(ry);y++){const l=rx*Math.sqrt(max(0,1-(y/ry)**2));for(let x=-R(l);x<=R(l);x++){
  const d=hypot(x/rx,y/ry),veio=abs(sin(atan2(y*2.7,x)*3.5+sorte(R(d*5))*.9))<.13+(1-d)*.12&&d>.16;
  t.ponto(X+x,Y+y,d>.93?'#120a12':veio?((R(d*9)+luz)%3?cs[2]:cs[1]):d<.3?cs[3]:y<-ry*.35?'#1c1016':(x+y&3)?'#2c1a1c':'#3b2422')}}
 // Lajes: as de trás primeiro, as da frente por cima da borda.
 for(const n of Array.from({length:15},(_,n)=>n).sort((a,b)=>sin(a/15*TAU)-sin(b/15*TAU))){
  const a=n/15*TAU+.1,x=X+cos(a)*(rx+3),y=Y+sin(a)*(ry+2),h=(7+sorte(n,6)*9)*abre,w=(5+sorte(n,7)*4)*abre+1,cai=cos(a)*h*.45;
  t.peca('#140c10',z=>{z.poli([[x-w,y],[x-w*.7+cai,y-h*.8],[x+w*.2+cai,y-h],[x+w*.9+cai,y-h*.6],[x+w,y+1]].flat(),(i2,j2)=>{const q=(y-j2)/h;return q>.72?'#c9b08e':i2<x-w*.2+cai*q?'#937a62':q<.25?'#4a3832':'#6d5748'})});
 }
 return p;
});
/* Folhinha solta: quatro giros. */
const folha=Array.from({length:4},(_,i)=>{const p=peca(9,9,4,4),{t}=p,a=i*PI/4+.4;t.peca('#17321f',z=>{z.linha(4-cos(a)*2,4-sin(a)*2,4+cos(a)*2,4+sin(a)*2,'#93d37e',i%2?1:2);z.ponto(4-cos(a)*2,4-sin(a)*2,'#e4f08a')});return p});
/* ── O que o golpe faz com o chão ── */
/* Nuvem de pó: três bojos de base reta, luz em cima. r de 0 a 1 é o quanto já se desfez. */
function nuvem(t,x,y,s,cs,r,n){
 for(let v=-R(s*1.2);v<=0;v++)for(let u=-R(s*1.9);u<=s*1.9;u++){
  let q=9,alto=0;for(const [a,b,e] of [[-.85,-.34,.72],[.1,-.55,1],[.95,-.3,.66]]){const d=hypot((u/s-a)/e,(v/s-b)/(e*.72));if(d<q){q=d;alto=v/s-b}}
  if(q>1)continue;const g=sorte(R(x)+u,R(y)+v+n);if(g<r*1.25-.2||q>.74&&(R(x)+u+R(y)+v&1))continue;
  t.ponto(R(x)+u,R(y)+v,alto<-.22?cs[0]:alto<.2?cs[1]:cs[2]);
 }
}
const PO=['#cdbb9c','#9d876d','#66564a'];
/* Lasca de pedra: quatro pontas tortas, girando. */
function lasca(t,x,y,s,a,cs){const l=[];for(let j=0;j<5;j++){const b=a+j/5*TAU,r=s*(.6+sorte(j,R(s*3)+9)*.6);l.push(x+cos(b)*r,y+sin(b)*r*.85)}t.peca('#140c10',z=>z.poli(l,(i,j)=>j<y-s*.15?cs[0]:i<x?cs[1]:cs[2]))}
/* Abalo: o pó foge rente ao chão em nuvens soltas, de tamanho e distância diferentes, e as pedras pulam. Sete quadros. */
const abalo=cs=>Array.from({length:7},(_,i)=>{
 const p=peca(270,140,135,92),{t}=p,k=(i+.7)/7.4,e=1-(1-k)**2.4,l=[];
 for(let j=0;j<19;j++){const a=j*2.39996+.4,longe=.52+sorte(j,42)*.56;l.push([135+cos(a)*(14+e*92*longe),92+sin(a)*(6+e*36*longe)+3,(4.5+sorte(j,43)*5)*(.7+e*.5),max(0,k-.16-sorte(j,44)*.2)*1.25,j])}
 for(const [x,y,z,r,j] of l.sort((a,b)=>a[1]-b[1]))nuvem(t,x,y,z,cs,r,j);
 for(let j=0;j<11;j++){const a=j*2.39996+1,r=10+e*(26+sorte(j,45)*70),h=sin(PI*min(1,k*(1+sorte(j,46)*.25)))*(18+sorte(j,47)*40);if(k<.94)lasca(t,135+cos(a)*r,92+sin(a)*r*.38-h,1.8+sorte(j,48)*2.6,j+k*7,cs)}
 return p;
});
/* Pisada: o pó que foge do pé, um tanto para cada lado. */
const pisada=Array.from({length:6},(_,i)=>{const p=peca(72,30,36,25),{t}=p,k=(i+.5)/6.2,e=1-(1-k)**2;for(let j=0;j<5;j++){const l=j%2?1:-1;nuvem(t,36+l*(7+e*(8+sorte(j,51)*12)),26-e*sorte(j,52)*5,(2.4+sorte(j,50)*2.6)*(.8+e*.4),PO,max(0,k-.2)*1.2,j)}return p});
const pedra=Array.from({length:8},(_,i)=>{const p=peca(16,16,8,8);lasca(p.t,8,8,i<4?2.6:4,i*1.25,['#c9b08e','#937a62','#5a463b']);return p});
/* Queimado: o chão preto e rachado que a espada deixa. Três formas, da brasa viva à cinza. */
const queimado=[];
for(let v=0;v<3;v++)for(let i=0;i<3;i++){const p=peca(44,20,22,10),{t}=p;
 for(let y=-8;y<=8;y++)for(let x=-19;x<=19;x++){const a=atan2(y*2.2,x),d=hypot(x/17,y/6.6)+(sorte(R(a*4),v+60)-.5)*.34;if(d>1||d>.72&&(x+y&1))continue;t.ponto(22+x,10+y,d<.5?'#170d10':'#2b1a18')}
 for(let j=0;j<6;j++){let a=j/6*TAU+v,x=22,y=10;for(let n=0;n<4;n++){const X=x+cos(a)*4.4,Y=y+sin(a)*1.9;t.linha(x,y,X,Y,i===0?CORES.fogo[n<2?1:2]:i===1?CORES.fogo[n<2?2:3]:n<2?'#7a1f1c':'#3a2220');x=X;y=Y;a+=(sorte(n,j+v*7)-.5)*1.2}}
 queimado.push(p)}
/* Bafo quente que sai dos ombros do gigante. Duas formas, sete quadros cada. */
const bafo=[];
for(let v=0;v<2;v++)for(let i=0;i<7;i++){const p=peca(24,38,12,34),{t}=p,k=(i+.5)/7,cs=['#fff0cf','#ffb070','#c9502c'];
 for(let j=0;j<16;j++){const u=j/16,y=34-k*18-u*12,x=12+sin(u*4+i*.8+v*3)*(1.5+k*3),s=(1-u)*(3.2-k*1.4)*(i?1:.7);for(let a=-R(s);a<=s;a++){if(k>.55&&(R(x+a)+R(y)&1))continue;t.ponto(R(x+a),R(y),u<.3&&k<.4?cs[0]:u<.65?cs[1]:cs[2])}}
 bafo.push(p)}
/* Alma solta: um rosto miúdo com cauda de fumaça. */
const alma=Array.from({length:8},(_,i)=>{const p=peca(20,36,10,10),{t}=p,g=CORES.alma;
 for(let j=0;j<24;j++){const u=j/24,s=4.6*(1-u)**.8,x=10+sin(u*5-i*.785)*3.4*u;for(let a=-R(s);a<=s;a++){if(u>.55&&(R(x+a)+j&1))continue;t.ponto(R(x+a),R(9+j),abs(a)>s-1?g[3]:u<.35?g[1]:g[2])}}
 for(let y=-5;y<=4;y++)for(let x=-5;x<=5;x++){const q=hypot(x/5,y/5.2);if(q<=1)t.ponto(10+x,9+y,q>.82?g[3]:y<-1&&x<2?g[0]:g[1])}
 t.caixa(7,8,2,3,'#0d2a1e');t.caixa(11,8,2,3,'#0d2a1e');t.caixa(9,12,2,i%4<2?2:1,'#14503a');return p});
/* Corte de vento: quatro lâminas de folha que abrem de quem levou a flecha. */
const corte=Array.from({length:6},(_,i)=>{const p=peca(72,60,36,30),{t}=p,k=(i+.6)/6.2,e=1-(1-k)**2,V=['#fdfadf','#e4f08a','#93d37e','#5b9a3c'];
 for(let j=0;j<5;j++){const a=j/5*TAU+.5+k*.7,r0=4+e*17,r1=r0+15*(1-k*.6),w=5.4*(1-k),x=36+cos(a)*r0,y=30+sin(a)*r0*.8,X=36+cos(a+.34)*r1,Y=30+sin(a+.34)*r1*.8,mx=(x+X)/2+cos(a+1.7)*w,my=(y+Y)/2+sin(a+1.7)*w*.8;t.poli([x,y,mx,my,X,Y],V[k<.4?1:2]);t.linha(x,y,X,Y,k<.5?V[0]:V[1])}
 if(i<2)for(const [a,b] of [[1,0],[0,1]])t.linha(36-a*(9-i*3),30-b*(9-i*3),36+a*(9-i*3),30+b*(9-i*3),V[0],i?1:2);
 for(let j=0;j<9;j++){const a=j*2.39996,r=5+e*(12+sorte(j,70)*18);if(k<.85)t.caixa(R(36+cos(a)*r),R(30+sin(a)*r*.8+k*k*9),2,1,V[1+j%3])}return p});
/* Chão congelado: a geada é cheia no meio e vai rareando, sem linha de contorno; rachaduras em pena. Três tamanhos. */
const geada=[.5,.82,1].map(z=>{const p=peca(330,186,165,93),{t}=p,g=CORES.gelo,rx=158*z,ry=86*z;
 for(let y=-R(ry);y<=ry;y+=1)for(let x=-R(rx);x<=rx;x+=1){
  const d=hypot(x/rx,y/ry)*1.12,a=atan2(y/ry,x/rx),m=sin(x*.06+2)*sin(y*.1+1)*.13+sin(x*.021-y*.05)*.16+.07*sin(a*7+1),q=d+m;if(q>.94)continue;
  // Rareia do meio para fora; na beirada sobram flocos soltos, sem trama regular.
  const par=(x+400)%2===0&&(y+400)%2===0;if(q<.5?(x+y)&1:q<.74?!par:!par||sorte(x,y)<(q-.74)*5)continue;
  t.ponto(165+x,93+y,q<.3?g[2]:q<.62?g[3]:g[2]);
 }
 for(let j=0;j<11;j++){let a=j/11*TAU+(sorte(j,80)-.5)*.34,x=165,y=93;const n=R((9+sorte(j,81)*6)*z);for(let m=0;m<n;m++){const X=x+cos(a)*9,Y=y+sin(a)*4.9;if(hypot((X-165)/rx,(Y-93)/ry)>.9)break;t.linha(x,y,X,Y,m<4?g[0]:g[1]);for(const l of [-1,1])if((m+(l>0))%2){const b=a+l*.75,c=(3+sorte(m,j)*5)*(1-m/n*.5);t.linha(x,y,x+cos(b)*c,y+sin(b)*c*.55,g[1])}x=X;y=Y;a+=(sorte(m,j+82)-.5)*.5}}
 return p});
const cacos=Array.from({length:6},(_,i)=>{const p=peca(18,18,9,9);caco(p.t,9,9,6.5,i/6*PI+.2);return p});
module.exports={abalo:abalo(PO),pisada,pedra,queimado,bafo,alma,corte,geada,caco:cacos,espada:espadas,labareda:labareda(CORES.fogo),labaredaAlma:labareda(CORES.alma),bola,estouro,cristal,flecha,fendaFogo:fenda(CORES.fogo),fendaAlma:fenda(CORES.alma),cratera,folha};
