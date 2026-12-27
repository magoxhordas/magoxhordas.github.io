/* Os três marujos do Navio dos Afogados, sobre o boneco articulado (boneco.cjs).
   Cada um diz as medidas, as poses de cada animação e como se veste. */
const {Tela}=require('./escultor.cjs'),B=require('./boneco.cjs');
const {TINTA,soma,norma,mist,u01,suave,tr,grampo,vista,passo,esqueleto,Fila,volume,rastro}=B;
const {sin,cos,PI,min,max,abs,round:R,floor:F,hypot}=Math;
const N=88,CX=44,PE=72;
const C={
 pele:['#4a2224','#7d3f33','#ad6643','#d18b5a','#eeb67c','#ffd9a6'],
 rubor:['#4b1f25','#83372f','#b95a41','#de8259','#f7ae7f','#ffd8ae'],
 morto:['#0b2630','#164552','#256f74','#3f9b90','#79c8ae','#c5f1d2'],
 vermelho:['#2f0d1a','#5f1623','#96262c','#cc4136','#ee7450','#ffb27c'],
 couro:['#1e110f','#3b2015','#613820','#8c572e','#b97f45','#e0b06c'],
 calca:['#151427','#252540','#3a3b5c','#545778','#767a98'],
 pano:['#8d8294','#c4bac0','#ebe2d6','#fffaf0'],listra:['#17224a','#263a78','#3d59a6','#6485cc'],
 ferro:['#1c2233','#3b465f','#66758f','#9fb0c6','#dbe6f1','#ffffff'],ouro:['#4e2a10','#8f5a1b','#cf9330','#f8cd5c','#fff3b4'],
 azul:['#090f26','#131d44','#20306a','#334c94','#5273bb','#86a5dc'],
 madeira:['#24120f','#452416','#6f3d20','#9c5e2e','#c98a49','#ecb973'],
 fogo:['#3e1410','#7a2913','#b84c18','#e87a28','#ffae4a','#ffe08c'],
 chapeu:['#080b1a','#111832','#1e2a4d','#32466f','#5470a0'],
 agua:['#0f5560','#2f9c96','#7fe6cc','#e6fff4'],alga:['#0a2a28','#16503f','#2f8252','#6fbf6d']
};
/* Mistura quadros-chave: [[instante, pose], ...]. Números e pontos se misturam; o resto troca no meio. */
function chave(l,x){
 let i=0;while(i<l.length-2&&x>=l[i+1][0])i++;
 const [a,p]=l[i],[b,q]=l[i+1],k=suave(u01((x-a)/(b-a||1))),o={};
 for(const n of new Set([...Object.keys(p),...Object.keys(q)])){const v=p[n]??q[n],w=q[n]??p[n];o[n]=typeof v==='number'||Array.isArray(v)?mist(v,w,k):k<.5?v:w}
 return o;
}
const L2=(q,p)=>[...q,p];
/* Perna de calça larga com bota: a ponta do pé acompanha o passo. */
function perna(fila,v,l,cs,bota,{r=[3,2.6,2.2],cano=.5,z=-3,sola=3.8,barra=null}={}){
 fila.poe(v.z(l.joelho)*.5+z,q=>{
  const a=v.p(l.quadril),j=v.p(l.joelho),t=v.p(l.tornozelo),m=[mist(j[0],t[0],cano),mist(j[1],t[1],cano)];
  const c=cos(l.ponta),s=sin(l.ponta),calc=soma(l.tornozelo,[-1.3*c,0,-1.4+1.3*s]),bico=soma(l.tornozelo,[sola*c,l.s*.5,-1.2-sola*s*.8]);
  q.tubo([L2(v.p(soma(l.tornozelo,[-.6,0,-.6])),1.5),L2(v.p(calc),1.5),L2(v.p(bico),1.45)],volume(bota));
  q.tubo([L2(m,r[2]-.35),L2(t,r[2]-.7)],volume(bota,{claro:-.06}));
  q.tubo([L2(a,r[0]),L2(j,r[1]),L2(m,r[2])],volume(cs));
  if(barra)for(let i=-2;i<=2;i++)q.ponto(m[0]+i,m[1]+(i&1),barra);
 });
}
function braco(fila,v,l,manga,pele,{r=[2.5,2.1,1.8],corte=.35,z=0,punho=null}={}){
 fila.poe(v.z(mist(l.cotovelo,l.mao,.5))+z,q=>{
  const o=v.p(l.ombro),c=v.p(l.cotovelo),m=v.p(l.mao),k=[mist(c[0],m[0],corte),mist(c[1],m[1],corte)];
  q.tubo([L2(k,r[2]),L2(m,r[2]-.2)],volume(pele));q.bola(m[0],m[1],r[2]+.15,r[2]+.1,volume(pele,{claro:.05}));
  q.tubo([L2(o,r[0]),L2(c,r[1]),L2(k,r[2]+.25)],manga);
  if(punho)q.bola(k[0],k[1],r[2]+.5,r[2]+.4,volume(punho));
 });
}
/* Lâmina curva presa à mão: nasce no punho e abre para o lado do fio. */
function pontosLamina(mao,d,fio,l,curva=4.6,n=12){const r=[];for(let i=0;i<=n;i++){const k=i/n;r.push(soma(soma(mao,d,l*k),fio,curva*k*k))}return r}
function sabre(fila,v,mao,d,l=18,z=.6){
 d=norma(d);const fio=norma(B.tira([0,0,1],soma([0,0,0],d,d[2]))),lam=pontosLamina(mao,d,fio,l);
 fila.poe(v.z(soma(mao,d,5))+z,q=>{
  q.tubo(lam.map((p,i)=>L2(v.p(p),i>10?.55:1.25-.03*i)),(x,y,nx,ny)=>ny<-.25?C.ferro[5]:ny<.35?C.ferro[4]:C.ferro[2]);
  const m=v.p(soma(mao,d,1.2));q.bola(m[0],m[1],2.2,2,volume(C.ouro));const p=v.p(soma(mao,d,-2.2));q.bola(p[0],p[1],1,1,volume(C.ouro));
 });
 return v.p(lam.at(-1));
}

/* ═══ Grumete saqueador ═══ Magro, ligeiro, lenço vermelho e um sabre grande demais para ele. */
const GM={quadril:12,tronco:10,pescoco:8.4,ombro:5,abre:2.7,coxa:6.4,canela:6.2,braco:5.6,ante:5.6};
const guardaG={b:-1,inc:.1,gira:.25,peD:[-3,-4,0,0],peE:[3,4,0,0],maoD:[4,-7,-6],maoE:[4,4,-6],arma:[.62,-.62,.5],cab:[0,0,0],lenco:0};
function poseGrumete(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaG,b:-1.2+sin(a)*.8,l:cos(a)*.5,maoD:[4,-7,-6.4+sin(a+.9)*.9],maoE:[4,4.4,-6.2+sin(a+.4)*.8],arma:[.62,-.62,.5+.1*sin(a)],cab:[0,cos(a)*.4,sin(a+.6)*.4],lenco:a}}
 if(est==='walk'){
  const ph=i/8,a=ph*PI*2,e=passo(ph,7.4,5.4),d=passo(ph+.5,7.4,5.4),q=sin(a*2+.6);
  return {b:-1.4+q*1.5,inc:.34,gira:-.42*cos(a),l:0,ql:sin(a)*.4,peE:[e.f+.6,3,e.u,e.ponta],peD:[d.f+.6,-3,d.u,d.ponta],maoE:[-cos(a)*6+1,3.6,-6+abs(cos(a))*2.4],maoD:[cos(a)*2.4-3,-5.4,-5.4-q*.6],arma:[-.72,-.42,.42+q*.1],cab:[.5,0,-q*.5],lenco:a*2,corre:1};
 }
 if(est==='hit'){
  // 0-3 encolhe e puxa o sabre; 4-7 salta girando o corte da direita para a esquerda; 8-11 freia e volta.
  const corte=[-2.5,-1.5,-.35,.75][i-4],x=i;
  const p=chave([[0,guardaG],[2.4,{b:-4.2,inc:.3,gira:.95,peD:[-5,-4.4,0,0],peE:[4,4,0,0],maoD:[-6,-6.4,4],maoE:[6,3,-3],arma:[-.7,-.45,.55],cab:[1,0,-.4],lenco:2,bravo:1}],[3.6,{b:-4.8,inc:.34,gira:1.05,peD:[-5.4,-4.4,0,0],peE:[4.4,4,0,0],maoD:[-6.8,-6.6,5],maoE:[6.6,3,-3],arma:[-.78,-.42,.5],cab:[1,0,-.6],lenco:2.4,bravo:1}],
   [5,{b:1,inc:.42,gira:.1,peD:[7,-3.4,3.4,-.2],peE:[-7,3.4,1.6,.9],maoE:[-4,6,-3],cab:[1,0,0],lenco:4,bravo:1}],[7,{b:-3,inc:.5,gira:-.9,peD:[9,-3.4,0,0],peE:[-7.4,3.6,0,.5],maoE:[-6,5,-2],cab:[1,0,0],lenco:6,bravo:1}],
   [9,{b:-3.4,inc:.36,gira:-.7,peD:[7,-3.6,0,0],peE:[-6,3.8,0,.3],maoD:[4,5,-7.4],maoE:[-4,6,-5],arma:[.3,.9,-.45],cab:[.6,0,0],lenco:7}],[11.6,{...guardaG,lenco:8}]],x);
  if(corte!=null){const g=a=>({m:[cos(a)*9.4+1,sin(a)*8-1.5,1.6-3.2*(a+2.5)/3.25],d:[cos(a),sin(a),.12-.12*(a+2.5)]}),q=g(corte);p.maoD=q.m;p.arma=q.d;
   const de=max(-2.5,corte-1.25);p.rastro=[];for(let k=0;k<=10;k++){const s=g(de+(corte-de)*k/10);p.rastro.push(s)}}
  return p;
 }
 // Cai para trás, solta o lenço e o sabre voa.
 return {...chave([[0,{...guardaG,peD:[-2,-4,0,0],peE:[3,4,0,0],grito:1}],[1.6,{b:1.4,inc:-.4,gira:.2,peD:[1,-4,1.5,-.3],peE:[4,4,2,-.4],maoD:[-2,-9,3],maoE:[-1,9,4],arma:[-.3,-.6,.8],cab:[-1,0,1],lenco:2,grito:1}],[4.4,{b:-7,inc:-1.05,gira:0,peD:[8,-4,1,-.6],peE:[9,4.4,2.5,-.8],maoD:[0,-9,1],maoE:[0,9,1],arma:[-.2,-.9,.2],cab:[-1.4,0,-.6],lenco:4,grito:1}],[7,{b:-9.2,inc:-1.4,gira:0,peD:[9.4,-4.4,0,-.7],peE:[9.8,4.6,0,-.8],maoD:[1,-9.4,-1.6],maoE:[1,9.4,-1.6],arma:[.1,-1,0],cab:[-1,0,-1.6],lenco:5,grito:1}]],i),fim:i>=3};
}
function grumete(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseGrumete(est,i),J=esqueleto(GM,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados;
 const [hx,hy]=v.p(J.cabeca),S=v.p,ph=o.lenco||0;
 const camisa=(x,y,nx,ny,s)=>{const cs=((s+40)%5)<2.5?C.pano:C.listra;return cs[grampo((-(nx*.5)-ny*.55+.95+tr(x,y)*.2)*1.9,3)]};
 perna(fila,v,D,C.calca,C.couro);perna(fila,v,E,C.calca,C.couro);
 // Tronco: camisa listrada e colete aberto; de costas o colete fecha tudo.
 fila.poe(0,q=>{
  const a=S(soma(J.quadril,[0,0,-.6])),m=S(mist(J.quadril,J.peito,.55)),b=S(soma(J.peito,[0,0,-.4])),larg=v.lado?.82:1,col=volume(C.couro,{claro:-.04});
  q.tubo([L2(a,4.9*larg),L2(m,5.1*larg),L2(b,5.9*larg)],(x,y,nx,ny,s,l)=>{const aba=v.costas?1:v.lado?l>-.22:abs(l+.04)>.5;if(!aba)return camisa(x,y,nx,ny,s);if(!v.costas&&abs(v.lado?l+.12:abs(l+.04)-.58)<.1)return C.ouro[2];return col(x,y,nx,ny)});
 });
 // Faixa na cintura, com a ponta solta balançando atrás do movimento.
 fila.poe(.6,q=>{
  const a=S(soma(J.quadril,[0,0,.2])),w=v.lado?4:5;q.tubo([[a[0]-w,a[1]-.3,1.35],[a[0],a[1]+.6,1.5],[a[0]+w,a[1]-.3,1.35]],volume(C.vermelho));
  if(!v.costas){q.caixa(a[0]-(v.lado?4:1),a[1]-.6,3,3,C.ouro[3]);q.ponto(a[0]-(v.lado?3:0),a[1]+.4,C.ouro[0])}
 });
 {const b=soma(J.quadril,[-2,3.6,0]),p=[0,1,2,3].map(k=>soma(b,[-(o.corre?2.1:.4)*k,.5*k,-2.2*k+(o.corre?1.1*k:0)+sin(ph-k*.9)*.5*k]));fila.poe(v.z(b)+(v.costas?1:-1),q=>q.tubo(p.map((w,k)=>L2(S(w),1.5-.25*k)),volume(C.vermelho,{claro:-.05})))}
 braco(fila,v,E,camisa,C.pele,{r:[2.5,2.2,1.8],corte:.2});braco(fila,v,D,camisa,C.pele,{r:[2.5,2.2,1.8],corte:.2,z:.4});
 if(!(o.fim))sabre(fila,v,D.mao,o.arma,18);
 // Lenço: duas pontas presas ao nó, atrás da cabeça.
 const no=soma(J.cabeca,[-6.2,-1.6,.6]);
 for(const s of [0,1]){const p=[0,1,2,3,4].map(k=>soma(no,[-(o.corre?2.5:1.1)*k,(s?-.9:.8)*k*(v.lado?.4:1.2),-(o.corre?.5:1.5)*k+sin(ph-k*.8+s*1.3)*.55*k]));fila.poe(v.z(no)+(v.costas?9:-7)-s*.1,q=>q.tubo(p.map((w,k)=>L2(S(w),1.9-.3*k)),volume(C.vermelho,{claro:s?-.1:0})))}
 // Cabeça.
 fila.poe(v.z(J.cabeca)+(v.costas?6:5),q=>{
  const p=volume(C.pele),x=R(hx),y=R(hy);
  if(!v.lado)for(const s of [-1,1])q.bola(x+s*7.4,y+1.6,1.7,2,p);
  q.bola(x,y+.4,v.lado?6.8:7.2,6.8,p);
  if(v.lado){q.bola(x-6.6,y+2.2,1.7,1.4,volume(C.pele,{claro:.12}));q.bola(x+1.6,y+1.8,1.5,2,volume(C.pele,{claro:-.1}))}
 });
 fila.poe(v.z(J.cabeca)+(v.costas?6.2:5.2),q=>{
  const x=R(hx),y=R(hy),pano=volume(C.vermelho,{claro:.03});
  q.bola(x,y-2.2,v.lado?7.6:8,6,(a,b,nx,ny)=>{if(b>y-(v.costas?-1:.4)-(v.lado?(a-x)*-.12:0))return null;if(((a-x+40)%6===2&&(b-y+40)%5===1)||((a-x+40)%6===5&&(b-y+40)%5===3))return C.pano[2];return pano(a,b,nx,ny)});
  if(v.costas)q.bola(R(S(no)[0]),R(S(no)[1]),2.4,2.1,volume(C.vermelho,{claro:.1}));else if(v.lado)q.bola(x+7,y-.4,2,1.9,volume(C.vermelho,{claro:.1}));
 });
 fila.poe(v.z(J.cabeca)+5.4,q=>{
  if(v.costas)return;const x=R(hx),y=R(hy),grito=o.grito,bravo=o.bravo;
  if(v.lado){
   q.linha(x-7,y-1,x+6,y-1,C.vermelho[4]);
   if(grito){q.linha(x-5,y+1,x-3,y+3,TINTA);q.linha(x-3,y+1,x-5,y+3,TINTA)}else{q.caixa(x-5,y+1,3,2,C.pano[3]);q.caixa(x-5,y+1,1,2,TINTA);q.linha(x-6,y,x-3,y+(bravo?0:0),TINTA);if(bravo)q.ponto(x-2,y-1,TINTA)}
   if(grito||bravo){q.caixa(x-6,y+4,3,3,'#4a1420');q.caixa(x-6,y+4,3,1,C.pano[3])}else{q.linha(x-6,y+5,x-3,y+4,C.pele[0]);q.ponto(x-4,y+5,C.ouro[3])}
   q.caixa(x+1,y+4,2,2,C.ouro[3]);
  }else{
   q.linha(x-7,y-1,x+7,y-1,C.vermelho[4]);q.linha(x-7,y,x+7,y,C.pele[1]);
   if(grito){q.linha(x-5,y+1,x-3,y+3,TINTA);q.linha(x-3,y+1,x-5,y+3,TINTA)}else{q.caixa(x-5,y+1,3,3,C.pano[3]);q.caixa(x-4,y+1,2,3,TINTA);q.ponto(x-4,y+1,C.pano[3]);if(bravo){q.linha(x-6,y-1,x-3,y+1,TINTA)}else q.linha(x-5,y,x-3,y,TINTA)}
   // Tapa-olho com a tira cruzando o lenço.
   q.linha(x+6,y-6,x-1,y+1,TINTA);q.caixa(x+2,y+1,4,3,TINTA);q.linha(x+3,y+4,x+4,y+4,TINTA);q.ponto(x+3,y+1,C.calca[3]);
   q.caixa(x-1,y+3,2,1,C.pele[4]);q.ponto(x,y+4,C.pele[1]);
   if(grito||bravo){q.caixa(x-3,y+5,6,2,'#4a1420');q.caixa(x-3,y+5,6,1,C.pano[3]);q.ponto(x+1,y+5,C.ouro[3])}else{q.linha(x-3,y+5,x+2,y+5,'#4a1420');q.ponto(x+3,y+4,'#4a1420');q.ponto(x-1,y+5,C.pano[3]);q.ponto(x+1,y+5,C.ouro[3])}
   q.caixa(x-8,y+4,2,2,C.ouro[3]);
  }
 },null);
 // Rastro do corte, atrás do corpo quando passa por trás.
 if(o.rastro){const lam=o.rastro.map(g=>{const m=soma(J.peito,g.m),d=norma(g.d);return [S(soma(m,d,8)),S(soma(m,d,20.5))]});fila.poe(v.costas?-9:9,q=>rastro(q,lam,['#2a7f8e','#59c0bd','#aef0dc','#f4fff6']),null)}
 fila.pinta();
 if(est==='hit'&&i===3){const [a,b]=S(soma(D.mao,norma(o.arma),13));for(const [x,y] of [[0,0],[1,0],[-1,0],[2,0],[-2,0],[0,1],[0,-1],[0,2],[0,-2]])t.ponto(a+x,b+y,'#fffef0')}
 return t;
}

/* ═══ Pistoleiro afogado ═══ Oficial alto e magro que voltou do fundo: casaca encharcada,
   chapéu de três pontas, algas no ombro e olhos acesos. */
const PM={quadril:15.6,tronco:11.6,pescoco:8.6,ombro:5.4,abre:2.3,coxa:8.2,canela:7.8,braco:6.6,ante:6.6,joelho:.1};
const guardaP={b:-.6,inc:.04,gira:.2,peD:[-2.4,-3.4,0,0],peE:[2.6,3.2,0,0],maoD:[4.6,-7.2,-8.6],maoE:[-2,5.6,-10.6],arma:[.72,-.34,-.62],cab:[0,0,0],mar:0,mira:0};
const miraP={b:-1.4,inc:.1,gira:.95,peD:[-5,-3,0,0],peE:[5.4,2.6,0,0],maoD:[12.6,-1.4,.4],maoE:[-5,5.4,-5],cotD:[-.1,-.5,-1],arma:[1,0,.02],cab:[1,-.6,-.4],mar:1,mira:1};
function posePistoleiro(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaP,b:-.6+sin(a)*.8,ql:cos(a)*.35,maoD:[4.6,-7.2,-8.8+sin(a+.8)*.7],maoE:[-2,5.6,-10.8+sin(a+.4)*.6],arma:[.72,-.34,-.62+.07*sin(a)],cab:[.4*cos(a),0,sin(a+.7)*.5],mar:a,gota:i%6}}
 if(est==='walk'){
  // Manca: um pé arrasta, o outro pisa duro; o corpo tomba para o lado do pé firme.
  const ph=i/8,a=ph*PI*2,e=passo(ph,6.6,3.6),d=passo(ph+.5,5.6,1.3),q=sin(a*2+.6);
  return {b:-1.2+q*.9,inc:.13+.04*sin(a),gira:-.3*cos(a),ql:sin(a)*.9,l:sin(a)*.4,peE:[e.f+.4,2.7,e.u,e.ponta],peD:[d.f-.4,-2.9,d.u,d.ponta*.5],maoE:[-cos(a)*4.4,5.2,-10.6+abs(cos(a))*1],maoD:[4+cos(a)*2,-7,-9-q*.5],arma:[.74,-.32,-.58+cos(a)*.1],cab:[.8,sin(a+.4)*-.5,-q*.5],mar:a,gota:i%6,corre:1};
 }
 if(est==='hit'){
  // 0-3 levanta e aponta; 4-5 trava a mira (a pedra faísca); 6 dispara; 7-8 coice; 9-13 baixa e sopra o cano.
  const p=chave([[0,guardaP],[1.4,{...guardaP,b:-2.4,inc:-.04,gira:.6,maoD:[3,-7.6,0],arma:[.55,-.3,.8],mar:.5}],[3.2,miraP],[4,{...miraP,b:-1.7}],[5,{...miraP,b:-1.9,maoD:[12.2,-1.4,.5]}],[6,{...miraP,b:-1.5,inc:0,maoD:[10.6,-1.8,2],arma:[1,0,.16],mar:2}],[7,{...miraP,b:-2.6,inc:-.2,maoD:[7,-3,5.6],arma:[.62,-.05,.82],cab:[-.6,0,.4],mar:3}],[8,{...miraP,b:-2.4,inc:-.16,maoD:[7.2,-3,5],arma:[.66,-.05,.76],cab:[-.5,0,.3],mar:3.6}],[10.4,{...miraP,b:-1.2,inc:.08,gira:.5,maoD:[6.6,-3.4,.6],arma:[.5,.1,.9],cab:[1.2,-.8,-.8],mar:4.6}],[13.4,{...guardaP,mar:6}]],i);
  p.gatilho=i===4||i===5?i-3:0;p.fogo=i===6?1:0;p.fumo=i>=7&&i<=11?i-6:0;p.raiva=i>=2&&i<=8;return p;
 }
 // Desaba sobre os joelhos e vira água.
 return {...chave([[0,guardaP],[1.4,{...guardaP,b:.8,inc:-.24,maoD:[-2,-9,2],maoE:[-2,9,2],arma:[-.3,-.7,.6],cab:[-1.2,0,1],mar:1}],[3.6,{...guardaP,b:-8.4,inc:.24,peD:[-5,-3.4,0,.9],peE:[-4.4,3.4,0,.9],maoD:[2,-7,-9],maoE:[2,7,-9],arma:[.6,-.6,-.4],cab:[1,0,-1.6],mar:3}],[5.4,{...guardaP,b:-11,inc:.9,peD:[-7,-3.8,0,1],peE:[-7,3.8,0,1],maoD:[4,-7,-6],maoE:[4,7,-6],arma:[.8,-.5,-.2],cab:[2,0,-3],mar:4}],[7,{...guardaP,b:-13,inc:1.36,peD:[-8,-4,0,1],peE:[-8,4,0,1],maoD:[5,-8,-2],maoE:[5,8,-2],arma:[.8,-.6,0],cab:[2,0,-2.6],mar:5}]],i),poca:i,raiva:1};
}
/* De frente e de costas a mira abre para o lado: a arma não some atrás da cabeça. */
function abreMira(o,v){if(o.mira&&!v.lado)o.maoD=soma(o.maoD,[0,-(v.costas?5.4:3)*o.mira,v.costas?1.5*o.mira:0]);return o}
function pistola(fila,v,mao,d,z=.7){
 d=norma(d);const S=v.p,cano=k=>soma(mao,d,k),cima=norma(B.tira([0,0,1],soma([0,0,0],d,d[2])));
 fila.poe(v.z(cano(4))+z,q=>{
  const a=S(cano(-1.2)),b=S(cano(5.6)),c=S(cano(12)),coronha=S(soma(cano(-3.6),cima,-2.6));
  q.tubo([L2(coronha,1.7),L2(a,1.5),L2(b,1.25)],volume(C.madeira));q.bola(coronha[0],coronha[1],1.5,1.5,volume(C.ouro));
  q.tubo([L2(S(soma(cano(.6),cima,.9)),1.2),L2(S(soma(cano(11.6),cima,.7)),1.3)],(x,y,nx,ny)=>ny<-.2?C.ferro[4]:ny<.5?C.ferro[3]:C.ferro[1]);
  q.bola(c[0],c[1]-.6,2,2,volume(C.ouro));q.ponto(c[0],c[1]-.6,TINTA);if(hypot(b[0]-c[0],b[1]-c[1])<3.4){q.caixa(R(c[0])-1,R(c[1]-1.6),2,2,TINTA)}
  const g=S(soma(cano(.8),cima,2.5));q.ponto(g[0],g[1],C.ferro[4]);q.ponto(g[0]+1,g[1],C.ferro[2]);const m=S(mao);q.bola(m[0],m[1]+.4,1.7,1.5,volume(C.morto));
 });
 return {boca:cano(13.6),pedra:soma(cano(.8),cima,3)};
}
/* Aba de casaca: meio cilindro de pano que nasce na cintura e abre até a barra. */
function saia(fila,v,topo,baixo,{r0=4.3,r1=6.6,puxa=0,onda=0,abre=1.95,cs=C.azul,forro='#0c1226',forro2='#18213f',galao=C.ouro,l0=0}={}){
 const partes=v.lado?[[-abre,0,-2.6],[0,abre,2.4]]:[[-abre,abre,v.costas?3.4:-6]];
 for(const [de,ate,z] of partes)fila.poe(z,q=>{
  const n=70,m=R((topo[2]-baixo)*1.7);
  for(let i=0;i<=n;i++){const g=de+(ate-de)*i/n;for(let j=0;j<=m;j++){
   const w=j/m,r=r0+(r1-r0)*w,dobra=sin(g*4.2+onda*.8)*w,rr=r+dobra*.55,f=-cos(g)*rr*.82-puxa*w*w+sin(onda-w*3+g)*.7*w,l=-sin(g)*rr+sin(onda*.9-w*2.6)*.5*w;
   const [x,y]=v.p([topo[0]+f,topo[1]+l0+l,topo[2]+(baixo-topo[2])*w+dobra*.5]),nf=-cos(g),nl=-sin(g),fora=v.lado?-nl>-.12:v.costas?nf<.12:nf>0;
   if(w>.91){q.ponto(x,y,fora?galao[w>.96?1:3]:galao[1]);continue}
   if(!v.lado&&v.costas&&abs(g)<.07&&w>.25){q.ponto(x,y,forro);continue}
   if(abs(abs(g)-abre)<.09){q.ponto(x,y,galao[2]);continue}
   if(!fora){q.ponto(x,y,dobra>.2?forro2:forro);continue}
   const luz=(v.lado?nf*-.12+.5:nl*(v.costas?.34:-.34)+.46)+dobra*.3-w*.12+tr(x,y)*.16;q.ponto(x,y,cs[grampo(luz*cs.length,cs.length-2)]);
  }}
 });
}
function clarao(q,x,y,dx,dy,k){
 const n=hypot(dx,dy)||1;dx/=n;dy/=n;const longe=n>.5?1:.55;
 for(const [c,r,l] of [[C.fogo[2],7.4,15],[C.fogo[4],5.6,11.6],['#ffe9a0',4,8.6],['#ffffff',2.4,5]]){
  const p=[];for(let j=0;j<14;j++){const a=j/14*PI*2,al=max(0,cos(a)),ra=(j%2?.5:1)*(r+(l-r)*al*al*longe)*k;p.push(x+(cos(a)*dx-sin(a)*dy)*ra,y+(cos(a)*dy+sin(a)*dx)*ra)}q.poli(p,c);
 }
}
function fumaca(q,x,y,k){
 const c=['#5c6680','#8d99b0','#c3cddd'];
 for(let j=0;j<5;j++){const a=j*2.4+k,r=2+k*.95,px=x+cos(a)*r*1.2,py=y-k*2.2+sin(a)*r*.8,m=max(.8,3.6-k*.35-j*.2);q.bola(px,py,m*1.15,m,(u,w,nx,ny)=>tr(u,w)+.5<1.06-k*.2?c[grampo((-ny*.5-nx*.3+.6)*3,2)]:null)}
}
function pistoleiro(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=abreMira(posePistoleiro(est,i),v),J=esqueleto(PM,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,mar=o.mar||0;
 const casaca=(o2={})=>volume(C.azul,o2),[hx,hy]=S(J.cabeca).map(R);
 if(o.poca>3){const k=min(1,(o.poca-3)/3.4),r=6+12*k,[x,y]=S([0,0,0]);fila.poe(-99,q=>q.bola(x,y,r,r*.34,(a,b,nx,ny)=>nx*nx+ny*ny>.78?C.agua[1]:ny<-.3&&tr(a,b)>.1?C.agua[2]:C.agua[0]),null)}
 perna(fila,v,D,C.calca,C.couro,{r:[2.5,2.1,2.3],cano:.18,z:-3,sola:4.2});perna(fila,v,E,C.calca,C.couro,{r:[2.5,2.1,2.3],cano:.18,z:-3,sola:4.2});
 // Abas da casaca: pesadas de água, atrasam o movimento.
 saia(fila,v,soma(J.quadril,[0,0,1.4]),max(1.2,J.quadril[2]-11.6),{puxa:o.corre?3.4:1,onda:mar,r1:v.frente?8.2:6.6});
 // Tronco: casaca aberta com colete claro e botões; de costas, costura no meio.
 fila.poe(0,q=>{
  const a=S(soma(J.quadril,[0,0,-.4])),m=S(mist(J.quadril,J.peito,.5)),b=S(soma(J.peito,[0,0,-.6])),w=v.lado?.8:1,cs=casaca();
  q.tubo([L2(a,4.7*w),L2(m,4.5*w),L2(b,5.9*w)],(x,y,nx,ny,c,l)=>{
   if(v.costas)return abs(l)<.1?C.azul[1]:c<2&&abs(abs(l)-.5)<.14?C.ouro[2]:cs(x,y,nx,ny);
   const ab=v.lado?-l-.45:.42-abs(l);if(ab<-.02)return cs(x,y,nx,ny);if(ab<.13)return C.ouro[2+(ny<.1)];
   return C.pano[grampo((-ny*.4+.62+tr(x,y)*.3)*4,2)];
  });
 });
 if(!v.costas)fila.poe(.4,q=>{const [x,y]=S(soma(J.peito,[1.5,0,1.4])).map(R),dx=v.lado?-3:0;for(let k=0;k<5;k++)q.bola(x+dx+(k&1?1:-1)*.6,y+k*1.5,2.5-k*.28,1.4,volume(C.pano))});
 fila.poe(.5,q=>{const [x,y]=S(soma(J.quadril,[0,0,1.4])).map(R),w=v.lado?4:4;q.caixa(x-w,y-1,w*2+1,3,C.couro[1]);q.caixa(x-w,y-1,w*2+1,1,C.couro[3]);if(!v.costas)q.caixa(x-(v.lado?4:1),y-1,3,3,C.ouro[3])});
 const punho=C.chapeu;
 braco(fila,v,E,casaca({claro:-.02}),C.morto,{r:[2.6,2.3,2],corte:.62,punho});braco(fila,v,D,casaca({claro:.03}),C.morto,{r:[2.6,2.3,2],corte:.62,z:.4,punho});
 for(const l of [D,E])fila.poe(v.z(l.ombro)+1.2+(v.costas?1:0),q=>{const [x,y]=S(soma(l.ombro,[0,0,1.4])).map(R);q.bola(x,y,3,1.7,volume(C.ouro));for(let k=-2;k<=2;k++)q.ponto(x+k,y+2,k&1?C.ouro[1]:C.ouro[3])});
 // Alga enrolada no ombro esquerdo.
 fila.poe(v.z(E.ombro)+1.6,q=>{const b=soma(E.ombro,[.6,.4,1.2]);q.tubo([0,1,2,3,4].map(k=>L2(S(soma(b,[.3*k+sin(mar-k)*.4,.35*k,-1.9*k])),1-.1*k)),volume(C.alga))});
 const ar=o.poca>4?null:pistola(fila,v,D.mao,o.arma);
 // Cabelo molhado atrás, cabeça, rosto e chapéu.
 const zc=v.z(J.cabeca)+(v.costas?6:5);
 for(const s of v.costas?[-1,1,-.45,.5]:[-1,1])fila.poe(zc+(v.costas?.5:v.lado?(s<0?.4:-.6):-.4),q=>{const b=soma(J.cabeca,[-2.6,s*4.4,1]);q.tubo([0,1,2,3,4].map(k=>L2(S(soma(b,[-.5*k+sin(mar-k*.8+s)*.35*k,s*.2*k,-(1.9+abs(s)*.4)*k])),1.9-.24*k)),volume(C.alga,{claro:-.06}))});
 fila.poe(zc,q=>{
  const p=volume(C.morto);q.bola(hx,hy,v.lado?5.6:6,6.2,p);if(!v.costas)q.bola(hx-(v.lado?1.8:0),hy+3.4,v.lado?3.8:4.2,3.2,p);
  if(v.lado){q.bola(hx-5.6,hy+1.6,1.5,1.7,p);q.bola(hx+1.6,hy+1.8,1.3,1.9,volume(C.morto,{claro:-.12}))}
  if(v.costas)q.bola(hx,hy+1.6,5.4,5.4,volume(C.alga,{claro:-.04}));
 });
 if(!v.costas)fila.poe(zc+.6,q=>{
  // Órbitas fundas com a brasa verde-água lá dentro.
  const olho=x=>{q.caixa(x,hy-1,3,4,'#061a22');q.caixa(x,hy,2,2,'#5cf0dc');q.ponto(x,hy,'#f2fffb')};
  if(v.lado){olho(hx-5);if(o.raiva)q.linha(hx-5,hy-1,hx-2,hy,'#061a22');q.linha(hx-4,hy+5,hx-1,hy+4,'#061a22');q.ponto(hx,hy+2,C.morto[1]);q.ponto(hx-1,hy+3,C.morto[1]);q.caixa(hx+2,hy+3,1,2,C.morto[1])}
  else{olho(hx-4);olho(hx+2);if(o.raiva){q.ponto(hx-2,hy,'#061a22');q.ponto(hx+2,hy,'#061a22');q.linha(hx-5,hy-2,hx-2,hy-1,'#061a22');q.linha(hx+5,hy-2,hx+2,hy-1,'#061a22')}
   q.caixa(hx,hy+1,1,2,C.morto[4]);q.ponto(hx+1,hy+2,C.morto[1]);q.linha(hx-5,hy+3,hx-4,hy+4,C.morto[1]);q.linha(hx+5,hy+3,hx+4,hy+4,C.morto[1]);
   if(o.raiva){q.caixa(hx-2,hy+4,5,3,'#061a22');q.ponto(hx-1,hy+4,C.pano[1]);q.ponto(hx+1,hy+4,C.pano[1])}else{q.linha(hx-2,hy+5,hx+2,hy+5,'#061a22');q.ponto(hx-3,hy+4,'#061a22')}}
 },null);
 fila.poe(zc+1,q=>{
  const x=hx,y=hy-3,cs=volume(C.chapeu,{claro:.02});
  // Copa e abas viradas para cima, com galão dourado.
  q.bola(x+(v.lado?1:0),y-4,6,4.6,volume(C.chapeu,{claro:-.12}));
  const p=v.lado?[-12,-1,-9,-4,-3,-6.4,3,-7,8,-6,12,-3,9,0,3,1.4,-4,1.2,-9,1]:v.costas?[-12,-3,-8,-6.6,-3,-6,0,-7.6,3,-6,8,-6.6,12,-3,8,.6,0,1.6,-8,.6]:[-12.4,-3,-8,-7,-4,-7.4,0,-5,4,-7.4,8,-7,12.4,-3,8,.4,3,1.6,-3,1.6,-8,.4];
  const q2=p.map((k,j)=>k+(j&1?y:x));q.poli(q2,(a,b)=>cs(a,b,(a-x)/13,(b-y+3)/5));
  const topo=v.lado?[0,1,2,3,4,5]:v.costas?[0,1,2,3,4,5,6]:[0,1,2,3,4,5,6];for(let j=1;j<topo.length;j++)q.linha(q2[2*j-2],q2[2*j-1],q2[2*j],q2[2*j+1],C.ouro[3]);
  if(!v.costas&&!v.lado){q.caixa(x-1,y-4,3,3,C.agua[1]);q.ponto(x-1,y-4,C.agua[3]);q.ponto(x+1,y-2,C.agua[0])}
  if(v.lado){q.caixa(x-5,y-4,2,2,C.agua[1]);q.ponto(x-5,y-4,C.agua[3])}
 });
 // Pluma, presa ao lado esquerdo do chapéu.
 fila.poe(zc+(v.lado?.9:v.costas?1.4:1.2),q=>{const b=soma(J.cabeca,[-1.6,v.lado?0:4.4,9]),pl=[0,1,2,3,4,5].map(k=>L2(S(soma(b,[-1.9*k-(o.corre?.4*k:0),v.lado?0:.95*k,2.6*k-.52*k*k+sin(mar-k*.6)*.34*k])),[1.2,1.9,2.3,2.2,1.7,.8][k]));q.tubo(pl,(x,y,nx,ny,c,l)=>abs(l)<.16?C.agua[0]:F(c*1.1+l*2+40)%4===0?C.agua[1]:l<0?C.agua[3]:C.agua[2])});
 fila.pinta();
 if(ar){
  const [bx,by]=S(ar.boca),[cx,cy]=S(D.mao),[px,py]=S(ar.pedra).map(R);
  if(o.gatilho)for(const [x,y] of o.gatilho===1?[[0,0],[1,-1],[-1,-1]]:[[0,0],[1,-1],[-1,-1],[0,-2],[2,-2],[-2,0],[2,0]])t.ponto(px+x,py+y,(x+y)&1?C.fogo[5]:'#ffffff');
  if(o.fogo){if(v.costas){const c=new Tela(N,N);clarao(c,bx,by-1,bx-cx,by-cy,1);c.colar(t);return c}clarao(t,bx,by-1,bx-cx,by-cy,1)}
  if(o.fumo)fumaca(t,...S(soma(J.peito,[17+o.fumo,-1.4-o.fumo*(v.lado?0:3.4),1])),o.fumo);
 }
 // Pingos: escorrem das abas e da manga, um de cada vez.
 if(o.gota!=null)for(const [f,l,k] of [[-2,-4.6,0],[-2.4,4.8,3]]){const n=(o.gota+k)%6;if(n<3){const [x,y]=S([f,l,8-n*3.4]).map(R);t.ponto(x,y,C.agua[2]);if(n)t.ponto(x,y-1,C.agua[1])}}
 return t;
}

/* ═══ Bucaneiro do barril ═══ Barrigudo, careca, barba ruiva em tranças com brasas nas pontas.
   Carrega um barril de pólvora no ombro, arremessa e puxa outro das costas. */
const BM={quadril:11,tronco:12.4,pescoco:7.8,ombro:7.8,abre:4.1,coxa:5.8,canela:5.6,braco:6.8,ante:6.6,joelho:.4};
const noOmbro=[-3.4,-12,6.4],EIXO=[1,-.06,.12];
const guardaB={b:-.6,inc:.02,gira:.1,peD:[-1.4,-5,0,0],peE:[1.8,5,0,0],maoD:[2.4,-12,-.6],cotD:[.2,-.7,-1],maoE:[3.4,8.4,-9],barril:noOmbro,eixo:EIXO,cab:[0,1.4,0],bar:0};
const livreB={...guardaB,maoD:[2,-9.6,-8],cotD:[-.7,-.8,-.4],cab:[0,0,0]};
function poseBucaneiro(est,i){
 const sem=est.startsWith('sem_');
 if(est==='idle'||est==='sem_idle'){
  const a=i/6*PI*2,g=sem?livreB:guardaB,r=sin(a);
  return {...g,b:-.6+r*.6,ql:cos(a)*.4,panca:1+r*.05,maoD:soma(g.maoD,[0,0,r*.5]),maoE:sem?[2,9.6,-8+r*.6]:[3.4,8.4,-9+r*.5],barril:sem?null:soma(noOmbro,[0,0,r*.6]),cab:soma(g.cab,[0,0,sin(a+.7)*.5]),bar:a};
 }
 if(est==='walk'||est==='sem_walk'){
  // Passo de peso: o corpo cai para o pé de apoio e o barril só responde depois.
  const ph=i/8,a=ph*PI*2,e=passo(ph,5.8,3.4),d=passo(ph+.5,5.8,3.4),q=sin(a*2+.5),atr=sin(a*2-.5),bal=sin(a);
  const c={b:-1+q*1.1,inc:.1,gira:-.26*cos(a),l:bal*1.1,ql:bal*.9,peE:[e.f+.4,4.4,e.u,e.ponta],peD:[d.f+.4,-4.4,d.u,d.ponta],panca:1+q*.05,cab:[.4,(sem?0:1.4)-bal*.8,-q*.4],bar:a,corre:1};
  return sem?{...livreB,...c,barril:null,maoD:[cos(a)*5+1,-9.6,-7.6-q*.4],maoE:[-cos(a)*5+1,9.6,-7.6-q*.4]}:{...guardaB,...c,barril:soma(noOmbro,[0,-bal*.3,atr*1]),eixo:[1,-.12,.1+atr*.09],maoD:soma(guardaB.maoD,[0,0,atr*.8]),maoE:[-cos(a)*4.4+1.4,9,-8+abs(cos(a))]};
 }
 if(est==='hit'){
  // 0-2 joga o barril para as mãos; 3-6 ergue acima da cabeça e o pavio pega; 7 arremessa; 8-9 acompanha; 10-13 volta.
  const alto={b:.8,inc:-.2,gira:0,peD:[-5,-4.8,0,0],peE:[4.4,4.8,0,0],maoD:[1.2,-6.6,11.4],maoE:[1.2,6.6,11.4],cotD:[.3,-1,0],cotE:[.3,1,0],barril:[1,0,16.4],eixo:[.1,1,0],cab:[-.4,0,-.4],pavio:1,bar:3};
  const p=chave([[0,guardaB],[1.6,{...guardaB,b:-3,gira:-.3,maoD:[7,-6,-1],maoE:[7,6,-1],cotE:[-.3,1,-.6],barril:[8.4,-1,.6],eixo:[.3,1,0],cab:[.6,0,-.6],bar:1}],[3,{...alto,b:-2.6,inc:0,barril:[4.4,0,13],maoD:[4,-6.6,8.4],maoE:[4,6.6,8.4]}],[4.2,alto],[6,{...alto,b:1.1,inc:-.32,barril:[-1.4,0,16.4],maoD:[-.8,-6.6,11.6],maoE:[-.8,6.6,11.6],pavio:2,bar:4}],[7,{b:-2,inc:.36,gira:0,peD:[-6,-4.8,0,.4],peE:[7,4.8,0,0],maoD:[12,-4.8,1],maoE:[12,4.8,1],barril:[1,0,9],eixo:[.1,1,0],cab:[1.6,0,-.4],bar:5}],[8.4,{b:-3.4,inc:.56,gira:0,peD:[-6.4,-4.8,0,.6],peE:[7.4,4.8,0,0],maoD:[11,-5.6,-6],maoE:[11,5.6,-6],barril:[1,0,9],eixo:[.1,1,0],cab:[1.8,0,-.4],bar:6}],[10.4,{...livreB,b:-1.6,inc:.2,maoD:[5,-8.6,-7],maoE:[5,8.6,-7],barril:[1,0,9],eixo:[.1,1,0],bar:7}],[13.4,{...livreB,barril:[1,0,9],eixo:[.1,1,0],bar:8}]],i);
  if(i>=7)p.barril=null;p.raiva=i>=3&&i<=9;p.vento=i===7||i===8?i-6:0;return p;
 }
 if(est==='surge'){
  // Leva a mão às costas, puxa um barril novo e o acomoda no ombro.
  const p=chave([[0,{...livreB,barril:[-8,-3,-3],eixo:[0,1,.1]}],[2,{...livreB,b:-2.4,inc:.24,gira:.8,maoD:[-6.4,-7,-3],cotD:[-1,-.6,.2],barril:[-8.4,-3,-3],eixo:[0,1,.1],cab:[.6,1,-.4],bar:1}],[4,{...livreB,b:-1,inc:0,gira:.5,maoD:[-5,-10.6,3],cotD:[-.6,-1,0],barril:[-5,-9,4],eixo:[.6,.7,.1],cab:[0,1.6,0],bar:2}],[5.4,{...guardaB,b:1,barril:soma(noOmbro,[0,0,3]),maoD:soma(guardaB.maoD,[0,0,2]),bar:3}],[6.4,{...guardaB,b:-2,barril:soma(noOmbro,[0,0,-.6]),panca:1.1,bar:4}],[7.6,{...guardaB,bar:5}]],i);
  return p;
 }
 // Cai sentado para trás; a pança ainda quica.
 return {...chave([[0,{...guardaB,barril:null}],[1.6,{...livreB,b:1,inc:-.34,peD:[1,-5,1,-.3],peE:[3.4,5,1.4,-.4],maoD:[-1,-13,3],maoE:[-1,13,3],cab:[-1.2,0,1],bar:2}],[4,{...livreB,b:-6.4,inc:-.8,peD:[8,-6,.8,-.6],peE:[8.6,6,1.6,-.7],maoD:[-1,-13,0],maoE:[-1,13,0],cab:[-1.4,0,-.4],panca:1.14,bar:4}],[5.4,{...livreB,b:-7.6,inc:-1.2,peD:[8.4,-6.4,0,-.7],peE:[8.8,6.4,0,-.8],maoD:[0,-13,-2],maoE:[0,13,-2],cab:[-1,0,-1],panca:.92,bar:5}],[7,{...livreB,b:-7.8,inc:-1.3,peD:[8.4,-6.4,0,-.7],peE:[8.8,6.4,0,-.8],maoD:[0,-13,-2.4],maoE:[0,13,-2.4],cab:[-1,0,-1.4],panca:1.02,bar:6}]],i),barril:null,fim:1};
}
/* Barril de aduelas com cintas de ferro, em qualquer direção; mostra a tampa quando aponta para quem vê. */
function barril(fila,v,c,eixo,z,pavio){
 const S=v.p,e=norma(eixo),H=8.4,Rb=7.4,ver=v.lado?[0,-1,0]:v.costas?[-1,0,0]:[1,0,0],de=e[0]*ver[0]+e[1]*ver[1]+e[2]*ver[2],perto=de>=0?1:-1;
 fila.poe(v.z(c)+z,q=>{
  const pts=[-1,-.55,0,.55,1].map(k=>L2(S(soma(c,e,H*k*-perto*-1)),Rb*(1-.2*k*k)));
  const comp=hypot(pts[4][0]-pts[0][0],pts[4][1]-pts[0][1]);
  q.tubo(pts,(x,y,nx,ny,s,l)=>{const k=comp>2?s/comp:.5;if(abs(k-.12)<.075||abs(k-.88)<.075||abs(k-.36)<.05||abs(k-.64)<.05)return C.ferro[grampo((-ny*.4-nx*.2+.5)*5,4)];if(((R(l*3.2)+60)%2)===0&&tr(x,y)>.12)return C.madeira[1];return C.madeira[grampo((-ny*.42-nx*.22+.48+tr(x,y)*.12)*6,5)]});
  if(abs(de)>.24){const t=S(soma(c,e,H*perto)),a=S(soma(c,e,0)),g=Math.atan2(t[1]-a[1],t[0]-a[0]),r=Rb*.84;
   q.bola(t[0],t[1],max(1,r*abs(de)),r,(x,y,nx,ny)=>nx*nx+ny*ny>.74?C.ferro[3]:nx*nx+ny*ny>.52?C.madeira[1]:R(x)%3===0?C.madeira[2]:C.madeira[4],{giro:comp>1.5?g:0});
   if(!v.costas&&abs(de)>.8){const x=R(t[0]),y=R(t[1]);q.caixa(x-2,y-2,4,3,'#1a0f12');q.ponto(x-1,y-1,C.fogo[3]);q.ponto(x+1,y-1,C.fogo[3]);q.ponto(x-1,y+1,'#1a0f12');q.ponto(x+1,y+1,'#1a0f12')}}
 });
 const p0=soma(c,[0,0,1],Rb-.4),p1=soma(p0,[-1.2,.8,2.4]),p2=soma(p0,[-2.6,.4,3.4]);
 fila.poe(v.z(c)+z+.1,q=>q.tubo([L2(S(p0),.7),L2(S(p1),.7),L2(S(p2),.6)],()=>'#d8c49a'));
 return S(p2);
}
function bucaneiro(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseBucaneiro(est,i),J=esqueleto(BM,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,bar=o.bar||0,pn=o.panca||1;
 const [hx,hy]=S(J.cabeca).map(R),calca=(x,y,nx,ny)=>{const c=C.vermelho[grampo((-(nx*.4)-ny*.4+.45+tr(x,y)*.15)*3.2,2)];return c};
 perna(fila,v,D,['#1c1226','#352042','#523362','#754e80'],C.couro,{r:[3.8,3.3,2.8],cano:.55,sola:4.2});perna(fila,v,E,['#1c1226','#352042','#523362','#754e80'],C.couro,{r:[3.8,3.3,2.8],cano:.55,sola:4.2});
 // Barriga e peito: colete de couro aberto sobre a pança; pelos e umbigo.
 const cos0=volume(C.couro),pele=volume(C.rubor);
 fila.poe(0,q=>{
  const a=S(soma(J.quadril,[0,0,-.4])),m=S(soma(mist(J.quadril,J.peito,.42),[v.lado?1.6:.6,0,0])),b=S(soma(J.peito,[-.2,0,-1.4])),w=v.lado?.86:1;
  q.tubo([L2(a,7*w),L2(m,9.3*w*pn),L2(b,7.6*w)],(x,y,nx,ny,s,l)=>{
   if(v.costas)return abs(l)<.07?C.couro[0]:abs(abs(l)-.52)<.07&&R(s)%3===0?C.ouro[2]:cos0(x,y,nx,ny);
   const ab=v.lado?-l+.02:.56-abs(l);if(ab<0)return cos0(x,y,nx,ny);if(ab<.1)return v.lado||R(s)%2?C.couro[4]:C.couro[2];
   return pele(x,y,nx,ny);
  });
  if(!v.costas){const [x,y]=m.map(R);if(!v.lado){q.caixa(x,y+3,2,2,C.rubor[1]);q.ponto(x,y+3,C.rubor[0]);for(const [i2,j] of [[-3,-6],[3,-6],[-1,-5],[2,-4],[0,-7]])q.ponto(x+i2,y+j,C.fogo[2])}else q.ponto(x-8,y+3,C.rubor[0])}
 });
 fila.poe(1.2,q=>{const [x,y]=S(soma(J.quadril,[v.lado?.6:0,0,.6])).map(R),w=v.lado?6:7;q.tubo([[x-w,y-.4,1.7],[x,y+.8,1.8],[x+w,y-.4,1.7]],volume(C.couro,{claro:-.12}));if(!v.costas){const f=x-(v.lado?7:2);q.caixa(f,y-1,v.lado?3:5,4,C.ouro[3]);q.caixa(f+1,y,v.lado?1:3,2,C.couro[0]);q.linha(f,y-1,f+(v.lado?2:4),y-1,C.ouro[4])}});
 // Braços nus, grossos, com munhequeira e âncora tatuada.
 braco(fila,v,E,pele,C.rubor,{r:[3.7,3.3,2.6],corte:.45,punho:C.couro});braco(fila,v,D,pele,C.rubor,{r:[3.7,3.3,2.6],corte:.45,z:.5,punho:C.couro});
 for(const l of [D,E])fila.poe(v.z(l.ombro)+1,q=>{const [x,y]=S(mist(l.ombro,l.cotovelo,.5)).map(R);if(v.lado&&l===E)return;q.linha(x,y-1,x,y+2,'#2f6f7a');q.linha(x-1,y,x+1,y,'#2f6f7a');q.ponto(x-1,y+2,'#2f6f7a');q.ponto(x+1,y+2,'#2f6f7a')},null);
 let pav=null;if(o.barril&&v.lado&&o.barril[2]<8)o.barril=soma(o.barril,[-3.6*u01((8-o.barril[2])/2.4),0,.6]);if(o.barril)pav=barril(fila,v,soma(J.peito,o.barril),o.eixo,v.lado?(o.barril[2]>8?-3:est==='surge'?.4:max(.4,9+J.peito[1]+o.barril[1])):v.costas?.6:o.barril[2]>8?-2:o.barril[0]<-6?-4:6,o.pavio);
 // Cabeça careca, faixa escura, barba em duas tranças.
 const zc=v.z(J.cabeca)+(v.costas?6:5.4);
 fila.poe(zc,q=>{if(!v.lado)for(const s of [-1,1])q.bola(hx+s*7.4,hy+1.4,1.7,2.2,pele);q.bola(hx,hy,v.lado?6.8:7.4,6.9,volume(C.rubor,{claro:.03}));if(v.lado){q.bola(hx-6.8,hy+1.4,2.2,1.9,volume(C.rubor,{claro:.1}));q.bola(hx+2,hy+1.4,1.6,2.1,volume(C.rubor,{claro:-.1}))}});
 fila.poe(zc+.1,q=>{const y=hy-2;if(v.lado){q.linha(hx-6,y,hx+6,y+1,'#2a2438',2);q.ponto(hx-4,y,'#57506e');q.ponto(hx,y,'#57506e')}else{q.linha(hx-7,y,hx+7,y,'#2a2438',2);for(let k=-6;k<7;k+=4)q.ponto(hx+k,y,'#57506e')}},null);
 {const no=soma(J.cabeca,[-6.4,1.6,1.4]);for(const s of [0,1])fila.poe(v.z(no)+(v.costas?9:-7),q=>q.tubo([0,1,2,3].map(k=>L2(S(soma(no,[-(o.corre?2:.9)*k,(s?-1:1)*k,-1.5*k+sin(bar-k)*.6*k])),1.5-.28*k)),volume(['#171322','#2a2438','#454060','#625c84'])))}
 if(!v.costas)fila.poe(zc+.2,q=>{
  const cs=volume(C.fogo,{claro:-.08});
  if(v.lado){q.bola(hx-2.6,hy+5.6,4.6,4,cs);q.tubo([[hx+2.6,hy+1,1.4],[hx+1.6,hy+4.4,2.2]],cs)}else{q.bola(hx,hy+5.6,6.2,3.8,cs);for(const s of [-1,1])q.tubo([[hx+s*6,hy+1,1.2],[hx+s*5,hy+4.6,1.8]],cs)}
 });
 const tr1=v.costas?[]:[-1,1];
 for(const s of tr1)fila.poe(zc+.3-(v.lado&&s>0?.4:0),q=>{
  const b=soma(J.cabeca,[4,s*2.7,-7.6]),p=[0,1,2,3,4].map(k=>L2(S(soma(b,[.5*k-(o.corre?.5*k:0)+sin(bar-k*.8)*.35*k,s*.5*k+sin(bar*1-k*.7)*.25*k,-1.75*k+(o.fim?1.6*k:0)])),2-.16*k));
  q.tubo(p,(x,y,nx,ny,c)=>c>6.6?(R(x+bar)%2?'#ffe08c':'#ff7a2c'):c>5.2?C.ouro[3]:(F(c*.9+nx*.8+20)&1)?C.fogo[3]:C.fogo[2]);
 });
 if(!v.costas)fila.poe(zc+.5,q=>{
  const olho=x=>{if(o.fim){q.linha(x,hy+1,x+2,hy+3,TINTA);q.linha(x+2,hy+1,x,hy+3,TINTA)}else{q.caixa(x,hy+1,3,2,C.pano[3]);q.caixa(x+(v.lado?0:1),hy+1,v.lado?1:1,2,TINTA)}};
  if(v.lado){olho(hx-5);q.linha(hx-6,hy,hx-2,hy-(o.raiva?-1:0),C.fogo[1],1);q.tubo([[hx-6.4,hy+3.6,1.3],[hx-3,hy+3.8,1.8],[hx+.6,hy+5,1.1]],volume(C.fogo,{claro:.1}));if(o.raiva)q.caixa(hx-5,hy+6,3,2,'#3a0d14');q.caixa(hx+2,hy+4,2,2,C.ouro[3])}
  else{olho(hx-5);olho(hx+2);const d=o.raiva?1:0;q.linha(hx-6,hy-d+0,hx-2,hy+d,C.fogo[1]);q.linha(hx+5,hy-d,hx+1,hy+d,C.fogo[1]);
   q.bola(hx,hy+2.6,1.9,1.6,volume(C.rubor,{claro:.12}));q.ponto(hx-1,hy+4,C.ouro[3]);q.ponto(hx,hy+4,C.ouro[4]);
   for(const s of [-1,1])q.tubo([[hx+s*.8,hy+4.6,1.4],[hx+s*3.4,hy+5,1.5],[hx+s*6.2,hy+3.4,.8]],volume(C.fogo,{claro:.12}));
   if(o.raiva){q.caixa(hx-2,hy+6,5,2,'#3a0d14');q.ponto(hx-1,hy+6,C.pano[2]);q.ponto(hx+1,hy+6,C.pano[2])}q.caixa(hx-8,hy+4,2,2,C.ouro[3])}
 },null);
 fila.pinta();
 if(pav&&o.pavio){const [x,y]=pav.map(R);for(const [a,b,c] of [[0,0,'#ffffff'],[1,0,C.fogo[5]],[-1,0,C.fogo[5]],[0,-1,C.fogo[5]],[0,1,C.fogo[4]],...(i&1?[[2,-1,C.fogo[4]],[-2,-2,C.fogo[3]],[0,-3,C.fogo[5]]]:[[-2,0,C.fogo[4]],[2,-2,C.fogo[3]],[1,-3,C.fogo[4]]])])t.ponto(x+a,y+b,c)}
 // Riscos do arremesso: três traços curtos por onde o barril passou.
 if(o.vento){const s0=o.vento;for(const k of [-3,0,3]){const a=S(soma(J.peito,[4+s0*2,k,11-s0*3])),b=S(soma(J.peito,[11+s0*2,k,5-s0*3.4]));if(!v.costas)t.linha(a[0],a[1],b[0],b[1],k?'#8fb2d8':'#e6f2ff')}}
 return t;
}
module.exports={L2,perna,braco,N,CX,PE,C,chave,seres:{grumete:{desenha:B.caiDeLado(grumete),quadros:{idle:6,walk:8,hit:12,morte:8}},pistoleiro:{desenha:B.caiDeLado(pistoleiro),busto:44,quadros:{idle:6,walk:8,hit:14,morte:8},zoom:[8,8,72,74]},bucaneiro:{desenha:B.caiDeLado(bucaneiro),quadros:{idle:6,walk:8,hit:14,surge:8,sem_idle:6,sem_walk:8,morte:8},zoom:[8,8,72,74]}}};
