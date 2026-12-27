/* Aranha Cuspidora e Cogumelo Esporo: o mesmo desenho de sempre, agora com pernas
   articuladas e corpo que respira, estica e amassa. */
const {Tela}=require('./escultor.cjs'),B=require('./boneco.cjs');
const {TINTA,soma,norma,mist,u01,suave,tr,grampo,vista,passo,dobra,Fila,volume}=B,{chave}=require('./piratas.cjs');
const {sin,cos,PI,min,max,abs,round:R,floor:F,hypot}=Math;
const N=76,CX=38,PE=56,L2=(q,p)=>[...q,p];
const A={corpo:['#0e0916','#181122','#241a31','#342742','#4a3a59','#75618a'],perna:['#120c1b','#1f1629','#31253d','#4c3c58'],rubro:['#5a1220','#a81f2a','#e23a35','#ff7a45','#ffd9a0'],seda:['#4f9fc4','#8fe0f2','#d8fbff','#ffffff']};
/* ═══ Aranha ═══ Oito pernas com joelho; quatro sempre no chão enquanto as outras quatro avançam. */
const PERNAS=[[4.6,2.8,13.4,10.6],[2.6,3.6,6,15.6],[.2,3.6,-3.4,15.6],[-2,2.8,-11.4,11.6]];
function poseAranha(est,i){
 const o={b:0,arf:0,abd:[0,0,0],inch:1,presa:0,brilho:-1,pes:[]},pe=(k,s,f,l,u)=>o.pes.push([k,s,f,l,u]);
 if(est==='idle'){
  const a=i/6*PI*2;o.b=sin(a)*.7;o.inch=1+sin(a+.6)*.035;o.abd=[0,cos(a)*.35,sin(a+.9)*.6];o.presa=i===1||i===2?1:0;
  for(const s of [-1,1])for(let k=0;k<4;k++)pe(k,s,0,0,k===0&&s===(i<3?1:-1)?[0,2.6,1][i%3]:0);
  return o;
 }
 if(est==='walk'){
  const a=i/8*PI*2,q=sin(a*2);o.b=.4+q*.7;o.f=cos(a*2)*.35;o.abd=[-.2,sin(a)*1.1,-q*.7];o.giro=sin(a)*.05;o.presa=i%4===1?1:0;
  for(const s of [-1,1])for(let k=0;k<4;k++){const ph=i/8+((k+(s>0?1:0))%2)*.5+k*.06,p=passo(ph,[4.6,4.4,4.4,4.2][k],4.2);pe(k,s,p.f,p.u*.18,p.u)}
  return o;
 }
 if(est==='hit'){
  // 0-2 recolhe; 3-6 empina e o veneno sobe do abdômen à boca; 7 cospe; 8-11 recua e assenta.
  const p=chave([[0,{b:0,arf:0,f:0,ad:[0,0,0],inch:1,al:0,av:0}],[2,{b:-2.2,arf:-.12,f:-2.4,ad:[1,0,-1],inch:1.06,al:0,av:0}],[4.6,{b:2.4,arf:.62,f:-3,ad:[1.4,0,-2.4],inch:1.14,al:1,av:0}],[6,{b:2.8,arf:.74,f:-3.6,ad:[1.8,0,-2.8],inch:1.18,al:1.12,av:0}],[7,{b:-1.6,arf:-.16,f:4,ad:[-1.4,0,1.6],inch:.9,al:.12,av:1}],[8.2,{b:-1.8,arf:-.1,f:2.4,ad:[-1,0,1],inch:.92,al:0,av:.8}],[9.6,{b:.6,arf:.06,f:-1,ad:[.4,0,-.4],inch:1.02,al:0,av:.2}],[11.6,{b:0,arf:0,f:0,ad:[0,0,0],inch:1,al:0,av:0}]],i);
  Object.assign(o,{b:p.b,arf:p.arf,f:p.f,abd:p.ad,inch:p.inch,presa:i>=3&&i<=8?2:0,brilho:i>=2&&i<=6?(i-2)/4:-1,cuspe:i>=7&&i<=9?i-6:0,raiva:1});
  for(const s of [-1,1])for(let k=0;k<4;k++){const t=i>=4&&i<=6?sin(i*2.4+s)*.8:0;pe(k,s,k===0?p.al*1.6+p.av*2.4:k===1?p.al*2.6+p.av*1.2:-p.al*.6,k===0?-p.al*1.6:k===1?-p.al*2:p.al*.8,k===0?p.al*13+t*p.al:k===1?p.al*8.6-t*p.al:0)}
  return o;
 }
 // Leva o tranco, rola de costas no ar, esperneia e as patas se fecham sobre a barriga, uma a uma.
 const p=chave([[0,{b:2.6,rola:.16,arf:.3,susto:1}],[1,{b:7,rola:.5,arf:.2,susto:1}],[2,{b:9,rola:1.5,arf:.1,susto:.8}],[3,{b:4,rola:PI,arf:0,susto:.6}],[3.8,{b:1.6,rola:PI,arf:-.08,susto:.4}],[4.6,{b:3,rola:PI-.1,arf:.04,susto:.2}],[5.6,{b:2,rola:PI,arf:0,susto:0}],[7,{b:2,rola:PI,arf:0,susto:0}]],i);
 Object.assign(o,p,{morta:u01((i-2)/2),inch:1+(i===3?.08:0)});
 for(const s of [-1,1])for(let j=0;j<4;j++){const fecha=suave(u01((i-3.2-j*.35-(s>0?.3:0))/2.2)),treme=i>1&&i<6?sin(i*2.7+j*1.9+s)*2*(1-fecha):0;o.pes.push([j,s,treme,treme*.6,0,fecha])}
 return o;
}
function aranha(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE,.56),o=poseAranha(est,i),fila=new Fila(t,v),S=v.p,k=o.morta||0;
 const rola=o.rola||0,cr=cos(rola),sr=sin(rola),costas=rola>PI/2; // costas: já está de barriga para cima
 const vira=([f,l,u])=>rola?[f,l*cr-(u-8)*sr,l*sr+(u-8)*cr+8]:[f,l,u];
 const gira=(p)=>{const c=cos(o.arf),s=sin(o.arf),f=p[0]+4,u=p[2]-6,g=o.giro||0,q=vira([f*c-u*s-4+(o.f||0)-p[1]*g,p[1]+f*g,f*s+u*c+6]);q[2]+=o.b;return q};
 const tor=gira([2.2,0,8.4]),cab=gira([7,0,7.8]),cint=gira([-2,0,9]),abd=soma(gira([-8.6,0,11]),o.abd),corpo=volume(A.corpo,{grao:.1,claro:-.07});
 for(const [n,s,df,dl,du,fecha=0] of o.pes){
  const [hf,hl,pf,pl]=PERNAS[n],morre=est==='morte';let q,j,fim,p;
  if(morre){ // a pata é pensada no corpo e rola junto com ele
   const h=[hf,s*hl,7.6],a=mist([pf*1.05+df,s*(pl*.92+dl),0],[hf*.55+1+(n-1.5)*-1.2,s*(1.4+n*.4),-3.4+n*.5],fecha),r=dobra(h,a,9.8,12.4,mist([0,s*.8,1],[(hf-1)*.42,s*1.1,-.5],u01(fecha*1.6)));q=gira(h);j=gira(r[0]);p=fim=gira(r[1]);
  }else{q=gira([hf,s*hl,7.6]);p=[pf+df,s*(pl+dl),1+du];[j,fim]=dobra(q,p,9.8,12.4,[0,s*.8,1])}
  fila.poe(costas?(v.lado?-s*(9+(1.5-abs(n-1.5))):8+v.z(j)*.2):v.lado?-s*(9+(1.5-abs(n-1.5))):min(v.costas?9:3.5,v.z(mist(q,p,.6))),c=>{
   const m=mist(j,fim,.74);c.tubo([L2(S(q),1.75),L2(S(j),1.35)],volume(A.perna,{claro:s>0&&v.lado?-.16:0}));c.tubo([L2(S(j),1.35),L2(S(m),.95),L2(S(fim),.6)],(x,y,nx,ny,d)=>volume(A.perna,{claro:(s>0&&v.lado?-.16:0)-.04})(x,y,nx,ny));
   const [a,b]=S(j).map(R),e=S(fim).map(R),e2=S(m).map(R);c.ponto(a,b,A.rubro[s>0&&v.lado?1:2]);c.ponto(a+1,b,A.rubro[1]);c.linha(e2[0],e2[1],e[0],e[1],A.rubro[1]);c.ponto(e[0],e[1],A.rubro[2]);
  });
 }
 // Abdômen brilhante com a marca vermelha; de costas é ele quem fica na frente.
 const za=v.lado?0:v.z(abd)+(v.costas?6:-4);
 fila.poe(za,c=>{
  const [x,y]=S(abd),r=o.inch,rx=(v.lado?9:8.6)*r,ry=(v.lado?7.4:8.2)*r;
  c.bola(x,y,rx,ry,(a,b,nx,ny)=>{const g=(nx+.38)**2+(ny+.46)**2;if(g<.022)return A.corpo[5];if(o.brilho>=0&&o.brilho<.55&&nx*nx+ny*ny<.34-o.brilho*.3&&tr(a,b)>-.1+o.brilho*.5)return A.seda[1];return corpo(a,b,nx,ny)},{giro:v.lado?.34-o.arf*.5:0});
  const [ax,ay]=[R(x),R(y)];
  // De barriga para cima, a ampulheta vermelha fica à vista.
  if(costas){for(const [a,b,n] of [[-2,-5,5],[-1,-4,3],[0,-3,1],[-1,-2,3],[-2,-1,5]])for(let q=0;q<n;q++)c.ponto(ax+a+q+(v.lado?1:0),ay+b,A.rubro[b<-3?2:1])}
  else if(v.costas)for(const [a,b,n] of [[0,-4,1],[-1,-3,3],[0,-2,1],[0,1,1],[-1,2,3],[-2,3,5],[-1,4,3]])for(let q=0;q<n;q++)c.ponto(ax+a+q,ay+b,A.rubro[1+(b>1)]);
  else if(v.lado)for(const [a,b] of [[2,-5],[3,-5],[5,-3],[6,-2],[6,-1]])c.ponto(ax+a,ay+b,A.rubro[1]);
  else for(const [a,b] of [[-1,-5],[0,-5],[1,-5],[0,-6],[0,-4]])c.ponto(ax+a,ay+b,A.rubro[1]);
  if(!v.frente){const e=S(gira([-16,0,9.4]));c.bola(e[0]+(v.lado?-1:0),e[1]-(v.costas?1:0),1.4,1.2,corpo)}
 });
 const zt=v.lado?.6:v.costas?-1:1;
 fila.poe(zt,c=>{c.tubo([L2(S(cint),2.6),L2(S(tor),v.lado?4.5:4.7)],corpo)});
 fila.poe(v.lado?12:v.costas?-3:5,c=>{
  const [x,y]=S(cab).map(R);c.bola(x,y,v.lado?4.6:5.2,4.2,volume(A.corpo,{claro:.05,grao:.1}));
  // Presas: tremem, abrem no bote.
  if(!v.costas)for(const s of v.lado?[0]:[-1,1]){const ab=o.presa*.8,w=costas?-1:1;c.tubo(v.lado?[[x-3,y+2.4*w,1.2],[x-4.4-ab*.5,y+(5+ab*.3)*w,.7]]:[[x+s*1.8,y+2.8*w,1.2],[x+s*(1.5+ab),y+5.8*w,.7]],(a,b)=>(b-y)*w>4.6?A.rubro[2]:(b-y)*w>3.4?A.rubro[0]:A.corpo[2])}
 });
 if(!v.costas)fila.poe(v.lado?12.1:5.1,c=>{
  const [x,y0]=S(cab).map(R),y=y0+(costas?2:0),q=k>.6,o1=q?A.rubro[0]:A.rubro[2],o2=q?A.rubro[0]:o.raiva?A.rubro[4]:A.rubro[3];
  if(v.lado){c.caixa(x-4,y-1,3,3,A.corpo[0]);c.caixa(x-4,y-1,2,2,o1);c.ponto(x-4,y-1,o2);c.ponto(x-1,y-2,o1);c.ponto(x+1,y-1,o1)}
  else{c.caixa(x-4,y-1,8,3,A.corpo[0]);for(const s of [-1,1]){c.caixa(x+(s<0?-3:1),y-1,2,2,o1);c.ponto(x+(s<0?-3:1),y-1,o2);c.ponto(x+(s<0?-5:4),y-1,o1);c.ponto(x+(s<0?-2:1),y-3,o1)}}
  // O veneno chega à boca antes do cuspe.
  if(o.brilho>=.7){const m=v.lado?[x-4,y+3]:[x,y+3];for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]])c.ponto(m[0]+a,m[1]+b,a||b?A.seda[1]:A.seda[3])}
 },null);
 if(o.cuspe){
  const n=o.cuspe,b=soma(cab,[4,0,-2.4]),ang=[-.62,-.3,0,.3,.62],r=[0,9,13,15][n];
  fila.poe(v.costas?-20:20,c=>{
   const [x,y]=S(b);const pts=ang.map((g,j)=>S(soma(b,[cos(g)*(r+(j&1?-1.6:0)),sin(g)*r*1.15,v.lado?-sin(g)*r*.9:0])));
   if(n<3)for(const p of pts)c.linha(x,y,p[0],p[1],A.seda[n===1?3:2]);
   for(const f of n<3?[.55,1]:[1])for(let j=1;j<pts.length;j++){const a=mist([x,y],pts[j-1],f),d=mist([x,y],pts[j],f);if(n===3&&j%2)continue;c.linha(a[0],a[1],d[0],d[1],A.seda[f<1?2:n===3?0:1])}
   if(n===1)c.bola(x,y,2.6,2.6,(a,b,nx,ny)=>nx*nx+ny*ny<.4?A.seda[3]:A.seda[2]);
  },null);
 }
 return fila.pinta();
}
/* ═══ Cogumelo ═══ Corpo de mola: amassa, estica, e o chapéu chega sempre um pouco depois. */
const G={cap:['#201316','#35201f','#4c2f2a','#654137','#815747','#a47a62'],aba:['#17131a','#2b242b','#463b40'],pe:['#565f5c','#8d958c','#c6cabb','#eceadb','#ffffff'],luz:['#1f6f62','#43b796','#7ef0c4','#dcffe9'],bege:['#8d7452','#c0a274'],acido:['#1f7d1c','#4fc420','#a8f03a','#f0ffa0']};
const MANCHAS={south:[[-7,-5,2.6,2,1],[3,-7.6,1.7,1.3,0],[7.6,-2.6,1.9,1.5,1],[-1.6,-1.6,1.7,1.2,0],[-11,-.8,1.2,1,0],[2.6,-.2,1.2,.9,1]],side:[[-8,-3.8,2,1.7,1],[-1.6,-7,1.8,1.4,0],[3,-2.4,2.6,1.9,1],[9,-3.6,1.6,1.4,0],[-4.6,.2,1.3,.9,0]],north:[[6.6,-5,2.5,1.9,1],[-3.4,-7.2,1.8,1.3,0],[-8,-2.4,1.9,1.5,0],[1.4,-1.6,1.6,1.2,1],[10.4,-.8,1.3,1,0]]};
/* Chapéu: cúpula em rotação própria, com aba escura, manchas e luzes. "murcho" enruga e apaga. */
function chapeu(c,dir,cx,cy,rx,ry,g,o){
  const ca=cos(g),sa=sin(g),mu=o.murcho||0,costas=dir==='north';
  for(let y=F(cy-22);y<cy+22;y++)for(let x=F(cx-22);x<cx+22;x++){
   const dx=x-cx,dy=y-cy,a=dx*ca+dy*sa,d=-dx*sa+dy*ca,k=(a/rx)**2;if(k>1)continue;const bx=.36*ry*Math.sqrt(1-k),alt=-ry*Math.sqrt(1-k)*(1-mu*(.16+.14*sin(a*1.3+1)));if(d<alt||d>bx)continue;
   const da=bx-d;if(da<1.1){c.ponto(x,y,o.luz&&!costas&&(R(a)+60)%5===0?G.luz[o.luz]:G.aba[0]);continue}if(da<2.7){c.ponto(x,y,G.aba[a<-rx*.3?2:1]);continue}
   let cor=null;for(const [p,q,r1,r2,l] of MANCHAS[dir]){const e=((a/o.ci-p)/r1)**2+((d/o.ci-q)/r2)**2;if(e<=1)cor=l?G.luz[mu>.5?0:o.luz===2?(e<.4?3:2):e<.35&&o.luz?2:1]:G.bege[e<.5&&a<p&&mu<.5?1:0]}
   if(mu>.3&&!cor&&sin(a*1.3+1)>.86){c.ponto(x,y,G.cap[0]);continue}
   c.ponto(x,y,cor||volume(G.cap,{grao:.14,claro:-.2*mu})(x,y,a/rx,(d-ry*.1)/ry));
  }
}
function poseCogumelo(est,i){
 // am = amassa (1 normal) · alt = salto do corpo · inc = tombo · ca = atraso do chapéu · cg = giro do chapéu · ci = tamanho
 const o={am:1,alt:0,inc:0,ca:0,cg:0,ci:1,peD:[0,0],peE:[0,0],braD:0,braE:0,olho:1,luz:0,boca:0};
 if(est==='idle'){const a=i/8*PI*2;o.am=1+sin(a)*.05;o.ca=-sin(a-.9)*.9;o.cg=sin(a*1+.4)*.035;o.braD=sin(a+.5)*.7;o.braE=sin(a+1.1)*.7;o.olho=i===5?0:1;o.luz=sin(a)>.4?1:0;return o}
 if(est==='walk'){
  const ph=i/8,a=ph*PI*2,e=passo(ph,4.6,3.6),d=passo(ph+.5,4.6,3.6),q=sin(a*2+.7);
  o.peE=[e.f,e.u];o.peD=[d.f,d.u];o.alt=max(0,q)*2;o.am=1+q*.09;o.inc=-sin(a)*.13;o.cg=sin(a-.8)*.12;o.ca=-sin(a*2-.5)*1.3;o.braD=cos(a)*2.4;o.braE=-cos(a)*2.4;o.anda=1;return o;
 }
 if(est==='hit'){
  // 0-2 agacha sob o chapéu; 3-6 enche e acende; 7 cospe; 8-9 coice; 10-11 assenta.
  const p=chave([[0,{am:1,alt:0,ca:0,ci:1,f:0,cg:0,br:0}],[2,{am:.72,alt:0,ca:-1.6,ci:.97,f:-1,cg:0,br:-1.6}],[4.4,{am:1.08,alt:0,ca:.6,ci:1.12,f:-2,cg:-.12,br:2.4}],[6,{am:1.16,alt:.4,ca:1.2,ci:1.2,f:-2.8,cg:-.2,br:3.2}],[7,{am:.86,alt:0,ca:3.4,ci:.94,f:3,cg:.2,br:-2}],[8.2,{am:.8,alt:0,ca:-1.8,ci:.96,f:2.2,cg:.14,br:-1.4}],[9.6,{am:1.08,alt:.6,ca:1.4,ci:1.02,f:-.8,cg:-.05,br:.8}],[11.6,{am:1,alt:0,ca:0,ci:1,f:0,cg:0,br:0}]],i);
  Object.assign(o,{am:p.am,alt:p.alt,ca:p.ca,ci:p.ci,f:p.f,cg:p.cg,braD:p.br,braE:p.br,luz:i>=3&&i<=7?2:0,boca:[0,0,0,1,1,1,1,3,3,2,1,0][i],bravo:i>1&&i<10,cuspe:i>=7&&i<=9?i-6:0,treme:i>=4&&i<=6?(i&1?.7:-.7):0});return o;
 }
 return o;
}
/* A queda: incha até não caber mais, estoura uma nuvem de esporos, tomba de lado e murcha. */
function cogumeloCai(dir,i){
 const t=new Tela(N,N),fila=new Fila(t,vista(dir,CX,PE)),lado=dir==='side',costas=dir==='north',s=costas?-1:1;
 const p=chave([[0,{am:1.12,ci:1.08,tb:-.08,alt:1,mu:0,lg:1.05}],[1,{am:1.3,ci:1.24,tb:.1,alt:2.4,mu:0,lg:1.16}],[2,{am:.8,ci:1.12,tb:.3,alt:0,mu:.3,lg:1.1}],[3,{am:1,ci:1.02,tb:.95,alt:1.5,mu:.5,lg:.96}],[4,{am:.94,ci:1,tb:1.52,alt:0,mu:.6,lg:.92}],[5,{am:.94,ci:.97,tb:1.36,alt:.8,mu:.75,lg:.88}],[6,{am:.9,ci:.93,tb:1.5,alt:0,mu:.9,lg:.8}],[7,{am:.86,ci:.9,tb:1.5,alt:0,mu:1,lg:.74}]],i);
 // (r, w): r para o lado do corpo, w ao longo do talo. O corpo inteiro gira em volta do pé.
 const g=p.tb*s,ca=cos(g),sa=sin(g),deita=min(1,p.tb/1.5),bx=CX-s*(deita*11),by=PE-3-p.alt-deita*5.2,P=(r,w)=>[bx+r*ca+w*sa,by-w*ca+r*sa],H=11.4*p.am,pele=volume(G.pe,{claro:-.04-.24*p.mu,grao:.1}),sombra=volume(G.pe,{claro:-.24-.2*p.mu});
 for(const k of [-1,1])fila.poe(-3,c=>{const solta=i>2?1.6+(i===3?1:0):0,a=P(k*3*p.lg,1.5),b=P(k*(3.6+solta*.5),-2.6-solta);c.tubo([[...a,2.3],[...b,2]],sombra);c.bola(b[0],b[1],2.6,2,volume(G.pe,{claro:-.14-.2*p.mu}))});
 for(const k of [-1,1])fila.poe(k*s>0&&i<3?3:-1,c=>{const a=P(k*6*p.lg,H*.45),b=P(k*(i<3?10.4:8.6),H*.45+(i<3?3+i:-2.4));c.tubo([[...a,1.1],[...b,1.4]],sombra);if(p.mu<.5){const [x,y]=b.map(R);c.ponto(x,y,G.luz[2]);c.ponto(x,y+1,G.luz[1])}});
 fila.poe(0,c=>c.tubo([[...P(0,H*.12),6*p.lg],[...P(0,H*.5),6.6*p.lg],[...P(0,H*.95),6*p.lg]],pele));
 if(!costas)fila.poe(1,c=>{
  const dx=lado?-2.4:0;
  for(const k of lado?[0]:[-1,1]){const [x,y]=P(dx+k*3.2,H*.5).map(R);
   if(i<2){c.caixa(x-1,y-2,3,5,'#13201f');c.caixa(x,y-1,1,2,G.luz[3])}
   else for(const [a,b] of [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]])c.ponto(x+a,y+b,'#20332f'); // olhos em X
  }
  const [x,y]=P(dx-(lado?1.6:0),H*.12).map(R);if(i<2)c.caixa(x-1,y-1,2,3,'#17221a');else c.ponto(x,y,'#20332f');
 },null);
 fila.poe(4,c=>{const q=P(0,H+3);chapeu(c,dir,q[0],q[1],14*p.ci,10.6*p.ci*(1-.28*p.mu),g,{ci:p.ci,luz:i<2?2:0,murcho:p.mu})});
 // Esporos: sobem num jorro do rasgo do chapéu e caem devagar, sem formar bola.
 if(i>1)fila.poe(12,c=>{const n=i-1;for(let k=0;k<20;k++){if(n>4&&k%3)continue;const a=-PI/2+(k-9.5)*.13+sin(k*5.1)*.12,f=(9+(k*7)%13)*Math.sqrt(n/5)*1.5,x=R(CX+s*3+cos(a)*f*1.25+sin(k+n)*1.2),y=R(PE-22+sin(a)*f*.62+n*n*.62+(k%4)),g=n<3&&k%2?2:1;c.caixa(x,y,g,g,G.luz[k%5===0?3:k%2?2:1])}},null);
 return fila.pinta();
}
function cogumelo(dir,est,i){
 if(est==='morte')return cogumeloCai(dir,i);
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseCogumelo(est,i),fila=new Fila(t,v),S=v.p,am=o.am,lg=1/Math.sqrt(max(.3,am)),f0=o.f||0,H=11.4*am,tx=o.treme||0;
 const alto=k=>{const [x,y]=S([f0*k+(v.lado?0:0),0,2.6+o.alt+H*k]);return [x+(v.lado?0:-sin(o.inc)*13*k)+tx*k,y-1.8*min(1,am)]};
 const pes=[['peD',-1],['peE',1]];
 for(const [n,s] of pes){const p=o[n];fila.poe(v.lado?-s*2:-3,c=>{const [x,y]=S([p[0]*.8,s*(o.morto?6:3.5),1.6+p[1]]),q=alto(.12);c.tubo([[q[0]+(v.lado?(p[0]>0?-1.4:1.4):-(v.costas?s:-s)*3.2),q[1]+1,2.3],[x,y-1,2]],volume(G.pe,{claro:-.24}));c.bola(x-(v.lado?.9:0),y,v.lado?3:2.5,1.8,volume(G.pe,{claro:-.14}))})}
 const pele=volume(G.pe,{claro:-.04,grao:.1});
 for(const [n,s] of [['braD',-1],['braE',1]])fila.poe(v.lado?(s<0?5:-5):v.costas?-1:3,c=>{
  const b=alto(.4),q=o[n],w=v.lado?[s<0?2.6:-3,1.4]:[s*6.6*lg*(v.costas?-1:1),0],p=[b[0]+w[0],b[1]+w[1]],m=[p[0]+(v.lado?-1.4-q*.3:(v.costas?-s:s)*3.2),p[1]+1.8-q];
  c.tubo([[...p,1.1],[...m,1.4]],volume(G.pe,{claro:-.22}));const [x,y]=m.map(R);c.ponto(x,y,G.luz[2]);c.ponto(x+1,y,G.luz[1]);c.ponto(x,y+1,G.luz[1]);
 });
 fila.poe(0,c=>{
  const a=alto(.2),b=alto(.5),d=alto(.9);c.tubo([[...a,6*lg],[...b,6.6*lg],[...d,6.2*lg]],pele);
  const [x,y]=b.map(R);if(v.costas){c.linha(x-3,y+2,x-3,y+4,G.pe[1]);c.linha(x+3,y+1,x+3,y+4,G.pe[1]);c.linha(x,y+3,x,y+5,G.pe[1])}else for(const k of [-5,5])c.linha(x+k*(v.lado?.6:1),y+3,x+k*(v.lado?.6:1),y+5,G.pe[1]);
 });
 if(!v.costas)fila.poe(1,c=>{
  const [x,y]=alto(.52).map(R),dx=v.lado?-2:0;
  const olho=k=>{if(!o.olho||o.morto){c.linha(k,y,k+2,y,'#20332f');return}c.caixa(k,y-1,3,o.bravo?3:4,'#13201f');c.caixa(k+(v.lado?0:1),y,1,2,G.luz[2]);c.ponto(k+(v.lado?0:1),y,G.luz[3])};
  if(v.lado)olho(x+dx-3);else{olho(x-5);olho(x+2)}
  const m=x+(v.lado?-5:0);if(o.boca===1)c.linha(m-1,y+4,m,y+4,'#20332f');if(o.boca>=2){const h=o.boca,w=v.lado?1:2;c.caixa(m-w,y+3,w*2,h,'#17221a');c.caixa(m-w+(v.lado?0:1),y+4,2,h-1,G.acido[1])}
 },null);
 // Chapéu: cúpula em rotação própria, com aba escura, manchas e luzes que pulsam.
 fila.poe(v.costas?6:4,c=>{
  const b=alto(1),cx=b[0],cy=b[1]-3-o.ca,rx=14*o.ci*(1+(1-am)*.1),ry=10.6*o.ci*(1-(1-am)*.12);chapeu(c,dir,cx,cy,rx,ry,o.cg+(v.lado?0:o.inc*-.6)+(v.lado?-.06:0),o);
 });
 if(o.cuspe){
  const n=o.cuspe,b=soma([f0+7,0,0],[0,0,2.6+H*.36]),cs=G.acido;
  fila.poe(v.costas?-20:20,c=>{
   const L=[0,13,15,9][n],r=[0,3.2,2.4,1.2][n],pts=[];for(let k=0;k<=5;k++){const w=k/5;pts.push(L2(S(soma(b,[1+(n===3?6:n===2?2:0)+L*w,0,-w*w*(v.lado?5:2)])),r*(.7+.7*w)))}
   c.tubo(pts,(x,y,nx,ny)=>nx*nx+ny*ny>.62?cs[0]:ny<-.2?cs[3]:nx*nx+ny*ny>.3?cs[1]:cs[2]);
   const fim=pts.at(-1);for(const [a,d] of [[-3,-4],[-6,-1],[-5,3],[2,-5],[4,3],[0,5]]){const e=1+n*.35;c.caixa(R(fim[0]+a*e*(v.lado?1:1.2)),R(fim[1]+d*e*.8),n<3&&(a&1)?2:1,n<3?2:1,cs[(a+d+20)%2+1])}
  },null);
 }
 return fila.pinta();
}
module.exports={N,CX,PE,seres:{spider2:{desenha:aranha,quadros:{idle:6,walk:8,hit:12,morte:8},zoom:[4,14,68,60]},shroom:{desenha:cogumelo,quadros:{idle:8,walk:8,hit:12,morte:8},zoom:[4,14,68,60]}}};
