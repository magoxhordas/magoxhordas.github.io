/* Zumbi de Gelo, Golem de Cristal e Espectro do Vento. */
const {Tela,cabe}=require('./escultor.cjs'),B=require('./boneco.cjs'),{chave,L2,perna,braco}=require('./piratas.cjs');
const {TINTA,soma,norma,mist,u01,suave,tr,grampo,vista,passo,esqueleto,Fila,volume}=B;
const {sin,cos,PI,min,max,abs,round:R,floor:F,hypot}=Math;
const N=96,CX=48,PE=78;
const C={
 morto:['#17262e','#2c4650','#4d7078','#7fa3a2','#b4d0c6','#e6f6ea'],pano:['#0d1020','#1a2036','#2b3452','#435073','#667599'],
 gelo:['#12365e','#1f5f96','#3a95cc','#76cdef','#c2f2ff','#ffffff'],brasa:['#7a1420','#e2362e','#ff8a5c'],osso:['#5e6f74','#b9cbc8','#f2fffb'],
 cristal:['#0e2148','#1a3f80','#2b6cba','#4fa2e2','#93dcfa','#dffaff'],nucleo:['#2a4ed0','#53a8ff','#b8f0ff','#ffffff'],
 vento:['#2d3a78','#4c65ad','#7d9ad8','#b4cdf4','#e6f3ff','#ffffff'],roxo:['#38306e','#5e52a4','#9486d4']
};
/* Cristal facetado: um lado claro, um escuro e um fio de luz na quina. */
function cristal(q,a,b,w,cs=C.cristal,k=0){
 const dx=b[0]-a[0],dy=b[1]-a[1],L=hypot(dx,dy)||1,nx=-dy/L*w,ny=dx/L*w,m=[a[0]+dx*.62,a[1]+dy*.62];
 const e=[a[0]-nx*.8,a[1]-ny*.8],d=[a[0]+nx*.8,a[1]+ny*.8],me=[m[0]-nx,m[1]-ny],md=[m[0]+nx,m[1]+ny],luzE=-nx*.5-ny*.7>nx*.5+ny*.7;
 // o lado virado para cima e para a esquerda recebe a luz
 const claroE=(-nx)*-.5+(-ny)*-.7>0;
 q.poli([...a,...e,...me,...b],()=>cs[grampo((claroE?4:2)+k,5)]);q.poli([...a,...d,...md,...b],()=>cs[grampo((claroE?2:4)+k,5)]);
 q.linha(m[0],m[1],b[0],b[1],cs[5]);q.linha(a[0],a[1],m[0],m[1],cs[grampo(3+k,5)]);
}
/* ═══ Zumbi de gelo ═══ Careca, um braço congelado virou garra; arrasta a perna e geme. */
const ZB={quadril:13,tronco:11,pescoco:7.4,ombro:6,abre:2.9,coxa:6.8,canela:6.4,braco:6.8,ante:6.8,joelho:.12};
const guardaZb={b:-1,inc:.3,gira:.1,peD:[-3,-3.6,0,0],peE:[2,3.8,0,0],maoD:[7,-6.6,-7],maoE:[4,7.2,-10],cab:[.6,-.8,-.6],boca:0,frio:0};
function poseZumbi(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaZb,b:-1+sin(a)*.5,ql:cos(a)*.9,l:cos(a)*.3,maoD:[7,-6.6,-7+sin(a+1)*1],maoE:[4+sin(a)*.8,7.2,-10],cab:[.6,-.8+cos(a+.5)*.9,-.6+sin(a+.6)*.4],boca:i===3||i===4?1:0,bafo:i>=3?i-2:0}}
 if(est==='walk'){
  // Um passo inteiro e outro arrastado; o tronco cai para o lado da perna ruim.
  const ph=i/8,a=ph*PI*2,e=passo(ph,6,3.4),d=passo(ph+.5,4.6,.7),q=sin(a*2+.4);
  return {...guardaZb,b:-1.6+q*1,inc:.36+.06*sin(a),gira:-.2*cos(a),ql:-1+sin(a)*1.8,l:sin(a)*.7,peE:[e.f+.4,3.2,e.u,e.ponta],peD:[d.f-1,-3.4,d.u,.5-d.ponta*.2],maoD:[10.6+cos(a)*1,-5.6,-3+q*.9],maoE:[9.6-cos(a)*1.4,5.8,-5-q*.9],cab:[1,-1+sin(a+.6)*1.6,-q*.6],boca:i%4<2?1:0};
 }
 if(est==='hit'){
  // 0-4 joga os braços para o alto e o gelo cresce na garra; 5-6 rasga de cima a baixo; 7-11 cambaleia.
  return chave([[0,guardaZb],[2,{...guardaZb,b:-2.6,inc:.06,gira:.7,maoD:[-3,-8.4,6],maoE:[6,5,-2],cab:[-.4,0,.4],boca:1,frio:.6}],[4.2,{...guardaZb,b:-.6,inc:-.2,gira:.95,peD:[-4.6,-3.8,0,0],peE:[3,3.8,0,0],maoD:[-4,-6.8,12],maoE:[-1,7,9],cab:[-1,0,.6],boca:2,frio:1}],
   [5,{...guardaZb,b:-2.4,inc:.6,gira:-.4,peD:[-6,-3.6,0,.5],peE:[7,3.6,0,0],maoD:[12,-3,2],maoE:[11,4,1],cab:[1.4,0,0],boca:2,frio:1,rasga:1}],[6,{...guardaZb,b:-4,inc:.84,gira:-.8,peD:[-6.4,-3.6,0,.6],peE:[8,3.6,0,0],maoD:[11,3,-9],maoE:[9.6,-.4,-9],cab:[2,0,-1],boca:2,frio:.9,rasga:2}],[7.6,{...guardaZb,b:-3.6,inc:.7,gira:-.6,peD:[-6,-3.6,0,.5],peE:[7,3.6,0,0],maoD:[8,2,-11],maoE:[7,2,-11],cab:[1.6,0,-1],boca:1,frio:.5}],[9.4,{...guardaZb,b:-1.4,inc:.44,maoD:[6,-6,-9],cab:[0,1.4,-.4],frio:.2}],[11.6,guardaZb]],i);
 }
 // Congela de vez e se parte em cacos.
 return {...chave([[0,{...guardaZb,boca:2,frio:.3}],[1.8,{...guardaZb,b:0,inc:-.2,maoD:[4,-9,3],maoE:[4,9,2],cab:[-1,0,.8],boca:2,frio:1}],[3,{...guardaZb,b:0,inc:-.22,maoD:[4,-9.4,3],maoE:[4,9.4,2],cab:[-1,0,.8],boca:2,frio:1}],[5,{...guardaZb,b:-9,inc:.3,maoD:[4,-10,-6],maoE:[4,10,-6],cab:[1,2,-3],boca:2,frio:1}],[7,{...guardaZb,b:-12,inc:.7,maoD:[4,-11,-8],maoE:[4,11,-8],cab:[2,3,-6],boca:2,frio:1}]],i),gelo:u01((i-.4)/2),quebra:max(0,i-3)};
}
function zumbi(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseZumbi(est,i);if(!v.lado&&est==='hit'&&v.costas)o.maoD=soma(o.maoD,[0,-4*u01(i/3),0]);
 const J=esqueleto(ZB,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,pele=volume(C.morto),lon=volume(C.morto,{claro:v.lado?-.15:0}),gel=volume(C.gelo,{grao:.08}),fr=o.frio||0;
 perna(fila,v,D,C.pano,C.morto,{r:[3,2.6,2.2],cano:.55,sola:4,barra:C.pano[3]});perna(fila,v,E,C.pano,C.morto,{r:[3,2.6,2.2],cano:.7,sola:4,barra:C.pano[3]});
 // Camisa rasgada com o peito aparecendo e neve nos ombros.
 fila.poe(0,q=>{
  const a=S(soma(J.quadril,[0,0,-.8])),m=S(mist(J.quadril,J.peito,.55)),b=S(J.peito),k=v.lado?.84:1,pn=volume(C.pano);
  q.tubo([L2(a,5*k),L2(m,5.4*k),L2(b,6.6*k)],(x,y,nx,ny,s,l)=>{const rasgo=!v.costas&&(v.lado?l<-.3:abs(l-.12)<.34)&&s>3+((x*3)%4);if(rasgo){if(R(y)%3===0&&s>6)return C.morto[1];return pele(x,y,nx,ny)}if((x*7+y*3)%23===0)return C.pano[0];return pn(x,y,nx,ny)});
 });
 for(const l of [D,E]){const cs=l===E?lon:pele;
  fila.poe(v.z(mist(l.cotovelo,l.mao,.5))+(l===D?.4:0),q=>{
   const a=S(l.ombro),c=S(l.cotovelo),m=S(l.mao),k=[mist(a[0],c[0],.62),mist(a[1],c[1],.62)];
   q.tubo([L2(c,2),L2(m,1.8)],l===D&&fr>.1?(x,y,nx,ny,s)=>s>7-fr*5?gel(x,y,nx,ny):cs(x,y,nx,ny):cs);q.bola(m[0],m[1],2.1,2,l===D?gel:cs);
   q.tubo([L2(a,2.9),L2(k,2.6),L2(c,2)],(x,y,nx,ny,s)=>s<5.6+((x*3+y)%3)?volume(C.pano)(x,y,nx,ny):cs(x,y,nx,ny));
  });
  // Garra: dedos comuns de um lado, lâminas de gelo do outro.
  const dm=norma(B.tira(l.mao,l.cotovelo));
  fila.poe(v.z(l.mao)+(l===D?1:.6),q=>{for(const w of [-1,0,1]){const g=soma(soma(l.mao,dm,l===D?5+fr*5.4-abs(w):3),[-.4,w*(1.7+fr*.7),-w*w*.8]);if(l===D)cristal(q,S(soma(l.mao,dm,1)),S(g),1.2+fr*.5,C.gelo);else q.linha(...S(soma(l.mao,dm,1)),...S(g),C.morto[4])}});
 }
 // Cristais que furaram as costas e o ombro.
 for(const [f,l,u,h,w] of [[-3,-4,1,7,1.8],[-4,1,-1,8.6,2.1],[-3,4.4,0,5.4,1.5]])fila.poe(v.costas?3:-3,q=>cristal(q,S(soma(J.peito,[f,l,u])),S(soma(J.peito,[f-3.4,l*1.3,u+h])),w,C.gelo));
 const [hx,hy]=S(J.cabeca),x=R(hx),y=R(hy),zc=v.z(J.cabeca)*.7+(v.costas?6:5);
 fila.poe(zc,q=>{
  if(!v.costas)q.bola(x+(v.lado?-1.6:0),y+3.6+(o.boca||0)*.9,v.lado?4.6:5,3,volume(C.morto,{claro:-.05}));
  q.bola(x,y-1,v.lado?7:7.4,6.7,pele);if(!v.lado)for(const s of [-1,1])q.bola(x+s*7,y+1,1.5,2,pele);else q.bola(x+2,y+1,1.4,2,volume(C.morto,{claro:-.12}));
 });
 fila.poe(zc+.1,q=>{for(const [a,b,h,w] of v.lado?[[4.6,-4,3,1.5],[6,-1,1.6,1.3]]:[[(v.costas?-1:1)*5.4,-4.6,3.4,1.6],[(v.costas?-1:1)*6.6,-1.4,1.4,1.3]])cristal(q,[x+a,y+b+1.6],[x+a*1.62,y+b-h],w,C.gelo)});
 if(!v.costas)fila.poe(zc+.4,q=>{
  const olho=(a,g)=>{q.caixa(a,y-1,4,g?4:3,C.morto[0]);q.caixa(a+1,y,2,g?2:1,C.brasa[1]);q.ponto(a+1,y,C.brasa[2])},b=o.boca||0;
  if(v.lado){olho(x-6,1);q.ponto(x-7,y+3,C.morto[1]);q.linha(x+3,y-3,x+1,y-5,C.morto[1]);q.caixa(x-6,y+5,5,1+b*2,C.morto[0]);q.ponto(x-5,y+5,C.osso[2]);q.ponto(x-3,y+5,C.osso[1])}
  else{olho(x-5,1);olho(x+2,0);q.caixa(x-1,y+3,2,1,C.morto[1]);q.caixa(x-3,y+5,6,1+b*2,C.morto[0]);q.ponto(x-3,y+5,C.osso[2]);q.ponto(x-1,y+5,C.osso[1]);q.ponto(x+2,y+5,C.osso[2]);if(b)q.ponto(x+1,y+5+b*2,C.osso[1]);q.linha(x+3,y-5,x+5,y-3,C.morto[1]);q.ponto(x+4,y-3,C.morto[1]);q.linha(x-6,y+3,x-5,y+4,C.morto[2])}
  if(o.bafo){const p=v.lado?[x-8,y+6]:[x,y+9];for(let k=0;k<o.bafo;k++){q.caixa(p[0]-(v.lado?k*2:(k%2?2:-3)),p[1]-k,2,1,C.gelo[4])}}
 },null);
 // Rasgo da garra: três fios de gelo.
 if(o.rasga&&(i===5||i===6))fila.poe(v.costas?-9:14,q=>{for(const w of [-3,0,3]){let ant=null;for(let k=0;k<=9;k++){const a=1.25-k/9*(i===5?1.3:2.3),p=S(soma(J.peito,[cos(a)*(15+w*.5),-4+k*.9+w*.6,sin(a)*14-2]));if(ant&&k>(i===6?3:0))q.linha(ant[0],ant[1],p[0],p[1],k>6?C.gelo[5]:k>3?C.gelo[4]:C.gelo[3],w===0&&k>4?2:1);ant=p}}},null);
 fila.pinta();
 if(o.gelo){ // O gelo toma o corpo de baixo para cima e depois tudo racha.
  const g=new Tela(N,N),topo=PE+8-o.gelo*62,qb=o.quebra||0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4;if(!t.d[k+3])continue;const lum=(t.d[k]*.3+t.d[k+1]*.5+t.d[k+2]*.2)/255;const c=y>topo?C.gelo[grampo(lum*4.4+1+tr(x,y)*.5+((x+y)%9===0?1:0),5)]:[t.d[k],t.d[k+1],t.d[k+2],t.d[k+3]];
   if(!qb){g.ponto(x,y,lum<.12&&y>topo?C.gelo[0]:c);continue}
   const id=F((x+y*.4)/7)*3+F((y-x*.3)/8)*5,h=((id*37)%11+11)%11/11,dx=(x-CX)*.12*qb+(h-.5)*qb*2.4,dy=qb*qb*(.3+h*.5)+(qb>1?0:0),ny=min(PE+4+(h*4),y+dy);if(qb>=3&&h<.28)continue;if(((x+F(y*.4))%7===0||(y-F(x*.3)+90)%8===0))continue;g.ponto(R(x+dx),R(ny),c)}
  return g;
 }
 return t;
}

/* ═══ Golem de cristal ═══ Blocos facetados que flutuam em volta de um coração azul. */
const GL={quadril:12.6,tronco:14.6,pescoco:5.6,ombro:12.4,abre:5,coxa:7,canela:6.6,braco:9.4,ante:10,joelho:.2};
const guardaGl={b:-.6,inc:.14,gira:0,peD:[-1.4,-6.8,0,0],peE:[1.4,6.8,0,0],maoD:[4,-16.4,-13],maoE:[4,16.4,-13],cab:[0,0,0],luz:.3};
function poseGolem(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaGl,b:-.6+sin(a)*.8,maoD:[4,-16.4,-13+sin(a+1.1)*1.1],maoE:[4,16.4,-13+sin(a+.6)*1.1],cab:[0,0,sin(a+.8)*.6],luz:.35+.35*sin(a)}}
 if(est==='walk'){
  const ph=i/8,a=ph*PI*2,e=passo(ph,5.6,3.6),d=passo(ph+.5,5.6,3.6),q=sin(a*2+.4);
  return {...guardaGl,b:-1.2+q*1.7,inc:.22,gira:-.34*cos(a),ql:sin(a)*2,l:sin(a)*1.1,peE:[e.f,6.2,e.u,0],peD:[d.f,-6.2,d.u,0],maoD:[3+cos(a)*6.6,-15.6,-12+abs(cos(a))*2],maoE:[3-cos(a)*6.6,15.6,-12+abs(cos(a))*2],cab:[.6,-sin(a)*.6,-q*.5],luz:.4+q*.2};
 }
 if(est==='hit'){
  // 0-5 junta os punhos acima da cabeça; 6 esmaga; 7-9 os cristais saltam; 10-13 levanta devagar.
  return chave([[0,guardaGl],[2,{...guardaGl,b:-3,inc:.26,maoD:[7,-12,-8],maoE:[7,12,-8],luz:.6}],[4.8,{...guardaGl,b:1.4,inc:-.3,peD:[-3,-7.2,0,0],peE:[-1,7.2,0,0],maoD:[-1,-5.6,18],maoE:[-1,5.6,18],cotD:[-.2,-1,0],cotE:[-.2,1,0],cab:[-.6,0,.6],luz:1}],[5.6,{...guardaGl,b:2,inc:-.36,peD:[-3,-7.2,0,0],peE:[-1,7.2,0,0],maoD:[-2,-5.4,18.4],maoE:[-2,5.4,18.4],cotD:[-.2,-1,0],cotE:[-.2,1,0],cab:[-.8,0,.8],luz:1}],
   [6.2,{...guardaGl,b:-5.4,inc:.82,peD:[-5,-7.4,0,0],peE:[-3,7.4,0,0],maoD:[13,-5.4,-13],maoE:[13,5.4,-13],cab:[1.6,0,-.6],luz:1,crava:1}],[9,{...guardaGl,b:-5,inc:.78,peD:[-5,-7.4,0,0],peE:[-3,7.4,0,0],maoD:[13,-5.6,-13],maoE:[13,5.6,-13],cab:[1.4,0,-.4],luz:.7,crava:1}],[11,{...guardaGl,b:-3,inc:.4,maoD:[9,-12,-12],maoE:[9,12,-12],luz:.5}],[13.6,guardaGl]],i);
 }
 return {...chave([[0,{...guardaGl,luz:1}],[1.8,{...guardaGl,b:.8,inc:-.2,maoD:[-1,-18,-2],maoE:[-1,18,-2],luz:1}],[3.6,{...guardaGl,b:-5,inc:.3,peD:[-2,-8,0,0],peE:[-2,8,0,0],maoD:[5,-17,-12],maoE:[5,17,-12],cab:[1,0,-1],luz:.5}],[5.4,{...guardaGl,b:-10,inc:.7,peD:[-4,-10,0,0],peE:[-4,10,0,0],maoD:[7,-18,-13],maoE:[7,18,-13],cab:[4,2,-6],luz:.1}],[7,{...guardaGl,b:-12,inc:.9,peD:[-5,-11,0,0],peE:[-5,11,0,0],maoD:[7,-19,-12],maoE:[7,19,-12],cab:[6,3,-9],luz:0}]],i),cai:i};
}
/* Bloco facetado: polígono em volta do centro, com faces de tons diferentes. */
function bloco(q,x,y,rx,ry,giro=0,k=0,n=7){
 const p=[];for(let i=0;i<n;i++){const a=giro+i/n*PI*2,r=1+((i*5)%3-1)*.07;p.push([x+cos(a)*rx*r,y+sin(a)*ry*r])}
 const c=[x-rx*.2,y-ry*.24];
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],mx=(a[0]+b[0])/2-x,my=(a[1]+b[1])/2-y,l=hypot(mx,my)||1,v=(-mx*.55-my*.8)/l;q.poli([...c,...a,...b],(X,Y)=>C.cristal[grampo(2.7+v*2+k+tr(X,Y)*.5,5)])}
 for(let i=0;i<n;i+=2)q.linha(c[0],c[1],p[i][0],p[i][1],C.cristal[grampo(4+k,5)]);q.ponto(c[0],c[1],'#ffffff');q.ponto(c[0]+1,c[1],C.cristal[5]);
}
function golem(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE,.42),o=poseGolem(est,i),J=esqueleto(GL,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,cai=o.cai||0,nu=C.nucleo[grampo((o.luz||0)*3.9,3)],esp=k=>cai>3?[(k%3-1)*(cai-3)*1.6,(cai-3)*(k%2)*.8]:[0,0];
 const B2=(z,p,rx,ry,g,k,n,id=0)=>fila.poe(z,q=>{const [x,y]=S(p),[a,b]=esp(id);bloco(q,x+a,min(y+b,PE+4),rx,ry,g,k,n)});
 [[D,1],[E,2]].forEach(([l,id])=>{const lo=v.lado&&l===E?-1:0,z=v.z(l.joelho)*.4-3;B2(z,mist(l.quadril,l.joelho,.5),4.6,5,.4,lo,6,id);B2(z+.1,soma(l.tornozelo,[1,0,1.6]),5.6,5,.2,lo,6,id+3)});
 // Tronco: três blocos com o coração aceso no vão.
 B2(-.4,soma(J.quadril,[0,0,1]),v.lado?5.8:7,5,.3,-.4,7,5);
 const pt=mist(J.quadril,J.peito,.78);
 fila.poe(0,q=>{const [x,y]=S(pt),[a,b]=esp(7);bloco(q,x+a,y+b,v.lado?9.6:12.4,9.4,.22,0,9)});
 if(!v.costas)fila.poe(.6,q=>{const [x,y]=S(soma(mist(J.quadril,J.peito,.56),[v.lado?7:4,0,0])).map(R);q.poli([x,y-5,x+(v.lado?3:4),y,x,y+5,x-(v.lado?3:4),y],(X,Y)=>abs(X-x)+abs(Y-y)<3?nu:C.nucleo[grampo((o.luz||0)*2.2,2)]);q.ponto(x,y-1,'#ffffff')});
 else fila.poe(.6,q=>{const [x,y]=S(soma(pt,[-6,0,0])).map(R);q.linha(x-4,y-3,x,y+2,C.cristal[1]);q.linha(x,y+2,x+5,y-2,C.cristal[1]);q.linha(x,y+2,x+1,y+6,C.cristal[1])},null);
 // Coroa de cristais nas costas e nos ombros.
 const pontas=v.lado?[[-3,0,2,-7,14,3],[-6,0,-1,-13,8,2.7],[-1,0,4,-2,15,2.6],[-6,0,-5,-13,1,2]]:[[-3,-5,2,-8,13,2.8],[-3,5,2,8,13,2.8],[-3,0,4,0,17,3.4],[-3,-10,-1,-16,8,2.4],[-3,10,-1,16,8,2.4]];
 for(const [f,l,u,x2,h,w] of pontas)fila.poe(v.costas?2.4:-2,q=>{const a=S(soma(J.peito,v.lado?[f,0,u]:[f,l,u])),b=S(soma(J.peito,v.lado?[x2,0,u+h]:[f-2,x2,u+h])),[m,n]=esp(R(abs(l)+h));cristal(q,[a[0]+m,a[1]+n],[b[0]+m*2,b[1]+n*3],w)});
 for(const [l,id] of [[D,2],[E,1]]){
  const lo=v.lado&&l===E?-1:0,zb=v.z(mist(l.cotovelo,l.mao,.5))+(l===D?.4:0),d=norma(B.tira(l.mao,l.cotovelo));
  B2(v.z(l.ombro)*.6+(l===D?1.4:.7),soma(l.ombro,[0,l.s*.8,.6]),6.2,5.6,.5,lo,7,id);
  B2(zb-.1,mist(l.ombro,l.cotovelo,.78),3.6,4,.2,lo-.4,6,id+1);
  // Punho enorme.
  fila.poe(zb+.2,q=>{const [x,y]=S(soma(l.mao,d,-1.6)),[a,b]=esp(id+4);bloco(q,x+a,min(y+b,PE+3),7,6.8,.3+l.s*.2,lo+.2,8);if(!v.lado||l===D){q.linha(x+a-3,y+b+3,x+a-1,y+b+4,C.cristal[1]);q.linha(x+a+1,y+b+4,x+a+3,y+b+3,C.cristal[1])}});
  fila.poe(zb+(v.costas?.3:-.3),q=>{const a=S(soma(l.mao,d,-6)),s=v.lado?.5:v.costas?-l.s:l.s,[m,n]=esp(id);cristal(q,[a[0]+m,a[1]+n],[a[0]+m+s*7+(v.lado?3:0),a[1]+n-5],2,C.cristal,lo)});
 }
 // Cabeça pequena, sem pescoço, com dois olhos em fenda.
 const [hx,hy]=S(J.cabeca),x=R(hx),y=R(min(hy,PE)),zc=v.z(J.cabeca)*.5+(v.costas?3:5);
 fila.poe(zc,q=>{if(!v.costas||1){cristal(q,[x-2.4,y-2],[x-4.6,y-10],1.7);cristal(q,[x+2.4,y-2],[x+4.6,y-10],1.7);cristal(q,[x,y-3],[x,y-12.4],2.1)}bloco(q,x,y,v.lado?5.6:6,5.2,.2,.2,8)});
 if(!v.costas)fila.poe(zc+.3,q=>{const l=cai>5?C.cristal[0]:C.nucleo[3],k=cai>5?C.cristal[0]:C.nucleo[1];if(v.lado){q.caixa(x-5,y-1,4,3,C.cristal[0]);q.caixa(x-5,y,3,1,l);q.ponto(x-2,y,k)}else{q.caixa(x-5,y-1,10,3,C.cristal[0]);q.caixa(x-4,y,3,1,l);q.caixa(x+1,y,3,1,l);q.ponto(x-4,y-1,k);q.ponto(x+3,y-1,k)}},null);
 if(o.crava&&i>=6&&i<=10)fila.poe(v.costas?-9:12,q=>{const k=i-6,[x,y]=S([D.mao[0]+4,0,0]);for(const [a,h,w] of [[-13,7,1.9],[-7,12,2.6],[0,15,3],[7,12,2.6],[13,7,1.9]]){const e=h*[.6,1,.95,.8,.45][k];cristal(q,[x+a*(v.lado?.72:1),y+3-abs(a)*.1],[x+a*(v.lado?.9:1.3),y+3-e],w*[.8,1,1,.9,.7][k],C.gelo)}});
 return fila.pinta();
}

/* ═══ Espectro do vento ═══ Só véu e cauda: nada nele toca o chão. */
function poseEspectro(est,i){
 const o={b:0,f:0,l:0,inc:.1,vem:0,maoD:[3.4,-9.6,-3],maoE:[3.4,9.6,-3],boca:0,luz:.4,abre:1,giro:-1,des:0};
 if(est==='idle'){const a=i/8*PI*2;return {...o,b:sin(a)*1.6,vem:a,maoD:[3.4+sin(a+.6),-9.6,-3+sin(a+1.2)*1.4],maoE:[3.4+sin(a+2),9.6,-3+sin(a+2.4)*1.4],luz:.4+.2*sin(a)}}
 if(est==='walk'){const a=i/8*PI*2;return {...o,b:1+sin(a)*1.4,inc:.52,vem:a,corre:1,maoD:[-3.4+sin(a)*1.4,-9,-3.6+cos(a)*1.2],maoE:[-3.4-sin(a)*1.4,9,-3.6-cos(a)*1.2],luz:.5}}
 if(est==='hit'){
  // 0-5 gira o vento entre as mãos; 6 lança a lâmina; 7-11 o véu volta ao lugar.
  const p=chave([[0,o],[2,{...o,b:-2,inc:-.12,vem:1.6,maoD:[4,-5,2],maoE:[4,5,-3],luz:.8}],[5,{...o,b:1,inc:-.3,vem:4.6,maoD:[1,-5,6],maoE:[1,5,2],luz:1.1,boca:1}],[5.6,{...o,b:1.6,inc:-.34,vem:5,maoD:[0,-5.4,6.6],maoE:[0,5.4,2.6],luz:1.2,boca:1}],[6.3,{...o,b:-1,f:3,inc:.6,vem:6,maoD:[12,-6,2],maoE:[12,6,0],luz:1.2,boca:1}],[8,{...o,b:-1,f:2,inc:.5,vem:7.6,maoD:[10,-10,0],maoE:[10,10,-1],luz:.7,boca:1}],[11.6,{...o,vem:12.6}]],i);
  p.giro=i>=1&&i<=5?i:-1;p.lanca=i===6||i===7?i-5:0;return p;
 }
 return {...chave([[0,{...o,boca:1,luz:1}],[2,{...o,b:3,inc:-.3,vem:2,maoD:[-2,-12,6],maoE:[-2,12,6],boca:1,luz:1.2}],[7,{...o,b:12,inc:-.1,vem:9,maoD:[-3,-15,10],maoE:[-3,15,10],boca:1,luz:.2}]],i),des:i/7};
}
function espectro(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseEspectro(est,i),fila=new Fila(t,v),S=v.p,ph=o.vem;
 const cab=[o.f+sin(o.inc)*13,0,37+o.b],pei=[o.f+sin(o.inc)*4,0,27+o.b],veu=volume(C.vento,{grao:.14,claro:-.09}),lon=volume(C.vento,{claro:-.24});
 // Cauda: afina e serpenteia, sempre atrasada em relação ao corpo.
 const cauda=[mist(pei,cab,.72),soma(mist(pei,cab,.34),[.4,0,0])];for(let k=0;k<=9;k++){const q=k/9,at=o.corre?q*q*17:q*3;cauda.push([pei[0]-at+sin(ph-q*3.4)*q*3.4*(v.lado?1:.4),sin(ph-q*3.4+.6)*q*5*(v.lado?.3:1),pei[2]-q*(o.corre?17:22)])}
 fila.poe(-.5,q=>q.tubo(cauda.map((p,k)=>L2(S(p),k<2?[2.4,4.6][k]:(v.lado?4.8:5.6)*(1-(k-2)/9.6)**.8+.4)),(x,y,nx,ny,s,l)=>{const f=(s*.7+l*3.4-ph*1.4+60)%7;return f<1.2?C.vento[1]:f<2.6?C.vento[2]:C.vento[grampo(4.5-ny*.4-nx*1.6-s*.07+tr(x,y),5)]}));
 // Fitas soltas do véu.
 for(const [s,w] of [[-1,0],[1,1.6]]){const p=[];for(let k=0;k<=5;k++){const q=k/5;p.push([pei[0]-2-(o.corre?q*13:q*5)+sin(ph-q*3+w)*q*2.4,s*(4.6+q*3+sin(ph-q*2.6+w)*q*2),pei[2]-1-q*(o.corre?9:15)])}fila.poe(v.lado?-s*3:-2,q=>q.tubo(p.map((a,k)=>L2(S(a),2.3-.38*k)),(x,y,nx,ny)=>C.roxo[grampo(1.6-ny+tr(x,y),2)]))}
  // Braços de fumaça com mãos em garra.
 for(const [n,s] of [['maoD',-1],['maoE',1]]){const om=soma(pei,[0,s*5,3]),m=soma(pei,o[n]),mm=soma(mist(om,m,.5),[-1.4,s*1.4,-2.4]);
  fila.poe(v.lado?-s*5:v.z(m)*(1)+(v.costas?-1:3),q=>{q.tubo([L2(S(om),2.1),L2(S(mm),1.5),L2(S(m),1.1)],v.lado&&s>0?lon:veu);const d=norma(B.tira(m,mm));for(const w of [-1,0,1]){const e=S(soma(soma(m,d,3.6),[0,w*2,-w*w*.6])),a=S(m);q.linha(a[0],a[1],e[0],e[1],C.vento[5])}})}
 // Cabeça: máscara clara com chifres de vento e olhos vazios.
 const [hx,hy]=S(cab),x=R(hx),y=R(hy),zc=v.costas?4:5;
 for(const s of v.lado?[1,-1]:[-1,1])fila.poe(zc-.3-(s<0&&v.lado?1:0),q=>{const g=sin(ph*1+s)*1,a=v.lado?[x+1+(s<0?-2:0),y-3]:[x+s*4.4,y-2.4],b=v.lado?[a[0]+6,a[1]-3.6+g*.4]:[a[0]+s*5,a[1]-3.6+g*.4],c=v.lado?[a[0]+11,a[1]-2+g]:[a[0]+s*7,a[1]-8.6+g];q.tubo([[...a,2.6],[...b,1.6],[...c,.4]],s<0&&v.lado?lon:veu)});
 fila.poe(zc,q=>{q.bola(x,y-.6,v.lado?5.6:5.8,5.2,veu);if(!v.costas)q.tubo([[x-(v.lado?1.6:0),y+2.4,3.6],[x-(v.lado?2.4:0),y+7+o.boca*1.4,1]],volume(C.vento,{claro:-.1}))});
 if(!v.costas)fila.poe(zc+.3,q=>{
  const luz=C.nucleo[grampo(1+o.luz*2,3)];
  if(v.lado){q.poli([x-6,y-1,x-1,y-3,x,y+1,x-4,y+3],()=>C.vento[0]);q.caixa(x-5,y,3,1,luz);q.ponto(x-3,y-1,luz);if(o.boca)q.caixa(x-5,y+5,3,3,C.vento[0]);else q.linha(x-5,y+5,x-3,y+5,C.vento[1])}
  else{for(const s of [-1,1]){q.poli([x+s*1,y+1,x+s*6,y-3,x+s*6,y+1,x+s*3,y+3],()=>C.vento[0]);q.ponto(x+s*3,y+1,luz);q.ponto(x+s*4,y,luz);q.ponto(x+s*3,y,luz);q.ponto(x+s*5,y-1,luz)}if(o.boca)q.caixa(x-1,y+4,3,4,C.vento[0]);else q.linha(x-1,y+5,x+1,y+5,C.vento[1])}
  q.ponto(x,y-4,C.nucleo[1]);q.ponto(x,y-3,C.nucleo[2]);
 },null);
 // Redemoinho entre as mãos.
 if(o.giro>0){const m=mist(soma(pei,o.maoD),soma(pei,o.maoE),.5),k=o.giro/5;fila.poe(v.costas?-4:9,q=>{const [a,b]=S(soma(m,[4,0,1]));for(let j=0;j<16;j++){const an=j*.62+i*1.9,r=(1+j*.42)*(.5+k*.7);q.ponto(a+cos(an)*r,b+sin(an)*r*.8,C.vento[j<5?5:j<11?4:3]);if(j<10)q.ponto(a+cos(an)*r+1,b+sin(an)*r*.8,C.vento[4])}},null)}
 if(o.lanca)fila.poe(v.costas?-9:12,q=>{const k=o.lanca;for(let j=-6;j<=6;j++){const f=13+k*4-j*j*.2,p=S(soma(pei,[f,j*1.5*(v.lado?.3:1),v.lado?j*1.5:j*.4]));q.caixa(R(p[0]),R(p[1]),k===1?2:1,2,abs(j)<4?C.vento[5]:C.vento[3])}},null);
 fila.pinta();
 if(o.des){const g=new Tela(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4;if(!t.d[k+3])continue;if(tr(x,y)+.5<o.des*1.1-.1)continue;const f=R(sin(y*.36+o.des*9)*o.des*6);g.ponto(x+f,y-R(o.des*4),[t.d[k],t.d[k+1],t.d[k+2],255])}return g}
 return t;
}
const Q={idle:6,walk:8,hit:12,morte:8};
module.exports={N,CX,PE,cristal,seres:{icezombie:{desenha:zumbi,quadros:Q,zoom:[14,22,68,66]},crystalgolem:{desenha:cabe(golem),quadros:{idle:6,walk:8,hit:14,morte:8},zoom:[8,16,80,74],busto:52},windspecter:{desenha:espectro,quadros:{idle:8,walk:8,hit:12,morte:8},zoom:[14,22,68,66]}}};
