/* Boneco recortado: anima os heróis com os próprios pixels do desenho parado.
   Cabeça, tronco, pernas, capa e braços de descanso são pedaços do PNG original, movidos em
   pixels inteiros. Só o braço do golpe é redesenhado, nas mesmas cores, porque precisa esticar
   e girar. A pose é pensada em três eixos (f = frente, l = esquerda dele, u = cima). */
const path=require('node:path'),{Tela}=require('./escultor.cjs'),le=require('./png-le.cjs'),{dobra}=require('./boneco.cjs'),{CORTES,ARQ}=require('./herois-cortes.cjs');
const {sin,cos,PI,round:R,min,max,abs,hypot,floor:F}=Math,LADO=112,CX=56,PE=86,NANQUIM='#000000';
const arte=(cls,dir)=>le(path.join(__dirname,'../../assets/heroes',cls,`idle_${ARQ[dir]}.png`));
const dentro=(l,x,y)=>l&&l.some(r=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]);
/* O item da loja que está sendo vestido (scripts/lib/herois-itens.cjs). Troca as peças e as cores e mais
   nada: a pose, o corte e a ordem do desenho continuam os do herói. */
let ROUPA=null;
const usar=r=>{ROUPA=r};
const ORDEM=['orbe','pl','cab','bD','bE','capa','pD','pE','sombra'],prontos=new Map();
function partes(cls,dir){
 if(ROUPA)return ROUPA.pecas[dir]||(ROUPA.pecas[dir]=ROUPA.veste(nuas(cls,dir),dir));
 return nuas(cls,dir);
}
function nuas(cls,dir){
 const k=cls+dir;if(prontos.has(k))return prontos.get(k);
 const C=CORTES[cls][dir],a=arte(cls,dir),P={tronco:new Tela(a.w,a.h)};
 for(const n of ORDEM)P[n]=new Tela(a.w,a.h);
 for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){
  const i=(y*a.w+x)*4;if(a.d[i+3]<20)continue;
  P[ORDEM.find(n=>dentro(C[n],x,y))||'tronco'].ponto(x,y,[a.d[i],a.d[i+1],a.d[i+2],255]);
 }
 // Forro: tronco que o braço escondia. Só preenche o que ficou vazio.
 for(const [x0,y0,x1,y1,c] of [...(C.forro||[])].reverse())for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(!P.tronco.cheio(x,y))P.tronco.ponto(x,y,c);
 P.arte=a;P.C=C;prontos.set(k,P);return P;
}
const pinta=(t,x,y,p,i,tom)=>t.ponto(x,y,tom===1?[p.d[i],p.d[i+1],p.d[i+2],255]:[p.d[i]*tom,p.d[i+1]*tom,p.d[i+2]*tom,255]);
/* Cola uma parte. onde(x,y) devolve o deslocamento daquele pixel; tom escurece. */
function cola(t,p,C,base,onde,tom=1){
 for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const i=(y*p.w+x)*4;if(!p.d[i+3])continue;const [dx,dy]=onde(x,y);pinta(t,CX+x-C.cx+dx,PE+y-base+dy,p,i,tom)}
}
/* Estica ou encolhe uma parte entre duas linhas do desenho, sem abrir falha entre as linhas.
   leva(k) devolve [dx,dy] do começo (k=0) ao fim (k=1); fora do trecho a parte acompanha a ponta. */
function estica(t,p,C,base,y0,y1,leva,tom=1){
 const m=p.limites();if(m.r<0)return;const a=y0+leva(0)[1],b=y1+leva(1)[1],h=y1-y0||1;
 for(let y=min(m.t,m.t+a-y0)-1;y<=max(m.b,m.b+b-y1)+1;y++){
  const s=y<=a?R(y-a+y0):y>=b?R(y-b+y1):R(y0+(y-a)/(b-a||1)*h);if(s<m.t||s>m.b)continue;
  const k=max(0,min(1,(s-y0)/h)),dx=R(leva(k)[0]);
  for(let x=m.l;x<=m.r;x++){const i=(s*p.w+x)*4;if(p.d[i+3])pinta(t,CX+x-C.cx+dx,PE+R(y)-base,p,i,tom)}
 }
}
/* Fecha o contorno só onde o corte deixou cor à mostra, e tapa furos que ficaram por dentro. */
function arremata(t){
 const n=t.w*t.h,fora=new Uint8Array(n),fila=[0];fora[0]=1;
 while(fila.length){const i=fila.pop(),x=i%t.w,y=(i/t.w)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b,j=v*t.w+u;if(u<0||v<0||u>=t.w||v>=t.h||fora[j]||t.d[j*4+3]>20)continue;fora[j]=1;fila.push(j)}}
 // Furo pequeno é falha do recorte e some; vão grande, como o do braço na cintura, continua aberto.
 const q=[],visto=new Uint8Array(n);
 for(let i=0;i<n;i++)if(!fora[i]&&!visto[i]&&t.d[i*4+3]<=20){const g=[i];visto[i]=1;for(let k=0;k<g.length;k++)for(const e of [1,-1,t.w,-t.w]){const j=g[k]+e;if(!fora[j]&&!visto[j]&&t.d[j*4+3]<=20){visto[j]=1;g.push(j)}}if(g.length<=7)for(const j of g)q.push(j%t.w,(j/t.w)|0)}
 for(let i=0;i<n;i++){if(t.d[i*4+3]>20)continue;const x=i%t.w,y=(i/t.w)|0;
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const j=((y+b)*t.w+x+a)*4;if(x+a>=0&&y+b>=0&&x+a<t.w&&y+b<t.h&&t.d[j+3]>20&&t.d[j]*.3+t.d[j+1]*.6+t.d[j+2]*.1>26){q.push(x,y);break}}}
 for(let i=0;i<q.length;i+=2)t.ponto(q[i],q[i+1],NANQUIM);
 return t;
}
/* Três eixos para a tela, do ponto de vista de cada desenho. */
const plano=(dir,[f,l,u],cai=.5)=>dir==='side'?[-f-l*.18,-u-l*.24]:dir==='up'?[-l,-u-f*cai]:[l,-u+f*cai];
/* A arma aparece mais comprida do que a perspectiva mandaria, para o arco do golpe ser lido de qualquer lado. */
const planoArma=(dir,[f,l,u])=>dir==='side'?[-f-l*.12,-u-l*.55]:dir==='up'?[-l,-u-f*.8]:[l,-u+f*.8];
const perto=(dir,[f,l])=>dir==='side'?-l:dir==='up'?-f:f;
const BRACO={
 mage:{a:['#230a3b','#552772','#85529f'],b:['#391754','#683786','#9968ca'],m:['#914939','#ba7544','#fac67e'],punho:'#e3a65e'},
 warrior:{a:['#101017','#20212b','#3e4149','#72787d'],b:['#20212b','#3e4149','#72787d','#bbc0bf'],m:['#20212b','#575d65','#9aa1a2'],chapa:1},
 archer:{a:['#3a3a46','#5d5569','#797981','#b8c1b7'],b:['#391e26','#502a2c','#7b4a31'],m:['#ce875c','#fbcb8b','#fbcb8b'],punho:'#406a36'},
 viking:{a:['#282d45','#475260','#6b7984'],b:['#331422','#4a2028','#7e422e'],m:['#bf604f','#db8469','#f9c499'],punho:'#a56836'},
 necromancer:{a:['#1b1b26','#353542','#4c5852'],b:['#2a2939','#3f404a','#5d766a'],m:['#c46e61','#d4806e','#f7cea2'],punho:'#93d37e',largo:1}
};
/* Um braço em 2D: ombro, cotovelo e mão já na tela. */
function braco(t,cls,s,c,h){
 const M=ROUPA?.braco?{...BRACO[cls],...ROUPA.braco}:BRACO[cls],r=CORTES[cls].grosso;
 t.peca(NANQUIM,q=>q.tubo([[...s,r],[...c,r-.1]],M.a));
 t.peca(NANQUIM,q=>q.tubo([[...c,r],[h[0]*.86+c[0]*.14,h[1]*.86+c[1]*.14,r+(M.largo?.7:0)]],M.b));
 if(M.chapa){const x=R(c[0]),y=R(c[1]);t.ponto(x-1,y-1,'#d6dad9');t.ponto(x,y-1,'#9aa1a2')}
 if(M.punho){const u=[h[0]-c[0],h[1]-c[1]],n=hypot(...u)||1,w=r+(M.largo?.8:.2),x=c[0]+u[0]*.7,y=c[1]+u[1]*.7;t.linha(x-u[1]/n*w,y+u[0]/n*w,x+u[1]/n*w,y-u[0]/n*w,M.punho)}
 t.peca(NANQUIM,q=>q.bola(h[0],h[1],r-.1,r-.2,M.m,{claro:.12}));
}
const soma=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),norma=a=>{const n=hypot(...a)||1;return a.map(v=>v/n)};
/* Armas: as mesmas que os heróis já usavam nos golpes. m = mão na tela, d = direção na tela
   (já encurtada pela perspectiva), n = tamanho. */
const ARMA={
 warrior(t,m,d){
  const [x,y]=m,[a,b]=d,n=hypot(a,b)||1,px=-b/n,py=a/n,g=2.2,q=(u,l)=>[x+a*u+px*l,y+b*u+py*l];
  t.peca(NANQUIM,p=>{p.linha(...q(-.16,0),...q(.1,0),'#472623',2);p.linha(...q(-.16,0),...q(-.16,0),'#ce341f',2)});
  t.peca(NANQUIM,p=>{const l=[[.16,-g],[.9,-g*.9],[1.06,0],[.9,g*.9],[.16,g]].flatMap(v=>q(...v));p.poli(l,(i,j)=>{const w=((i-x)*px+(j-y)*py);return w<-.7?'#fbfef1':w<.7?'#e3e6dd':'#9aa1a2'})});
  t.peca(NANQUIM,p=>p.linha(...q(.1,-3.4),...q(.1,3.4),'#ce341f',1));
 },
 /* vira diz de que lado do cabo fica o fio. e = ao longo do cabo a partir da ponta, l = para o lado do fio. */
 viking(t,m,d,vira=1){
  const [x,y]=m,n=hypot(...d)||1,a=d[0]/n,b=d[1]/n,px=-b*vira,py=a*vira,k=max(.62,min(1,n/18)),fim=max(9,n),q=(e,l)=>[x+a*(fim+e*k)+px*l*k,y+b*(fim+e*k)+py*l*k];
  t.peca(NANQUIM,p=>{const i=[x-a*5,y-b*5];p.linha(...i,...q(-1.4,0),'#7b2624',2);p.linha(...i,...q(-7,0),'#a56836',1)});
  t.peca(NANQUIM,p=>{
   p.poli([...q(-4.6,-2.6),...q(-1,-2.6),...q(-1,0),...q(-4.6,0)],'#6b7984');
   const fio=[[1.6,8.6],[.2,10],[-2.6,10.8],[-5.6,10.4],[-8.6,8.8]];
   p.poli([...q(-1,-.6),...q(-1,2.6),...fio.flatMap(v=>q(...v)),...q(-4.8,3),...q(-4.6,-.6)],(i,j)=>{
    const dx=i-x-a*fim,dy=j-y-b*fim,e=(dx*a+dy*b)/k+3,l=(dx*px+dy*py)/k+e*e*.045;return l>8.4?'#f0f9f9':l>6?'#cbd8d8':l>3.4?'#9cafb5':'#5b6770'});
  });
 },
 necromancer(t,m,d,fogo=1,i=0){
  const [x,y]=m,[a,b]=d,q=u=>[x+a*u,y+b*u],p1=q(1),p0=q(-.75);
  t.peca(NANQUIM,p=>{p.linha(...p0,...p1,'#743c22',1);p.linha(...q(-.7),...q(-.5),'#c6912c',1);p.linha(...q(.76),...p1,'#c6912c',2);p.ponto(...q(.88),'#ffe36c')});
  if(fogo<0)return;                             // apagado
  // Chama: larga embaixo, fina e torta em cima, com três tons por dentro.
  const h=6+fogo*3.4,w=2+fogo*1.05,bx=p1[0],by=p1[1]+1;
  for(let j=0;j<=h;j++){
   const u=j/h,l=w*(u<.22?.62+u*1.7:(1-(u-.22)/.78)**.75),s=sin(u*4.4+i*1.7)*u*(1.2+fogo*.7);
   for(let k=-R(l);k<=R(l);k++){const c=abs(k)/(l+.5)*1.25+u*1.05-(u<.2?.1:0);t.ponto(R(bx+k+s),R(by-j),c<.62?'#eeffc2':c<.98?'#96fc51':c<1.42?'#6feb49':'#2e9a3c')}
  }
  for(let k=0;k<2+fogo;k++){const u=(k*.41+i*.23)%1;t.caixa(R(bx+sin(k*2.6+i)*(w+1)),R(by-h*.7-u*(4+fogo*2)),1,u<.5?2:1,'#96fc51')}
 },
 /* Arco na mão da frente (m) e corda puxada pela outra (corda). */
 archer(t,m,d,corda,flecha){
  const [a,b]=d,n=hypot(a,b)||1,fx=a/n,fy=b/n,px=-fy,py=fx,H=11.5,q=(u,l)=>[m[0]+fx*u+px*l,m[1]+fy*u+py*l],arco=[];
  const verga=corda?min(4.2,hypot(m[0]-corda[0],m[1]-corda[1])*.28):0;
  for(let i=-6;i<=6;i++){const v=i/6;arco.push(q(1.4-v*v*(3.4+verga),v*(H-verga*.45)))}
  const alvo=corda||q(-2,0);t.traco([...arco[0],...alvo,...arco[12]],'#43b8c7');
  if(flecha){const ini=corda||q(-3,0),f=q(9.5,0);t.peca(NANQUIM,p=>p.linha(...ini,...f,'#815333',1));t.peca(NANQUIM,p=>{p.linha(...q(9.5,-1),...q(9.5,1),'#fbcb8b',1);p.ponto(...q(11,0),'#fdfadf')});t.ponto(ini[0]+px,ini[1]+py,'#c8da4b');t.ponto(ini[0]-px,ini[1]-py,'#c8da4b')}
  t.peca(NANQUIM,p=>{for(let i=1;i<arco.length;i++)p.linha(...arco[i-1],...arco[i],i<3||i>10?'#5c322e':i<5||i>8?'#a4622c':'#e29763',i>4&&i<9?2:1)});
 }
};
/* Orbe do Mago: o mesmo do desenho, só que maior ou menor conforme a carga. */
function orbe(t,[x,y],r,i=0){
 t.peca(NANQUIM,p=>p.bola(x,y,r,r,(a,b)=>{const q=hypot(a-x+.6,b-y+.8)/(r+.3);return ROUPA?.orbe?ROUPA.orbe(q,a-x,b-y):q<.38?'#ffffff':q<.62?'#eba0f4':q<.95?'#a43ae8':'#7c2bc0'}));
 if(r>4)for(let k=0;k<5;k++){const a=k*1.2566+i*.9,l=r+2.4+(i+k)%2;t.ponto(x+cos(a)*l,y+sin(a)*l,ROUPA?.orbe?ROUPA.orbe(.7,cos(a),sin(a)):k%2?'#eba0f4':'#a43ae8')}
}
/* Meia-lua do fio: segue a ponta e o meio da arma nos instantes anteriores. */
function corte(t,l,cs){
 const n=l.length-1;
 for(let i=1;i<=n;i++){const k=i/n,[a,b]=l[i-1],[c,d]=l[i],fino=1-k*k,meio=(p,q)=>[p[0]+(q[0]-p[0])*fino*.8,p[1]+(q[1]-p[1])*fino*.8],u=meio(a,b),v=meio(c,d);
  t.poli([...u,...b,...d,...v],(x,y)=>{const w=hypot(x-(b[0]+d[0])/2,y-(b[1]+d[1])/2)/(hypot(b[0]-a[0],b[1]-a[1])||1);return cs[k>.55&&w<.24?0:w<.36*k+.08?1:w<.62*k+.1?2:3]})}
}
const FIO={warrior:['#fbfdf9','#fdf423','#ff9804','#dc1f0a'],viking:['#f0f9f9','#cbd8d8','#e9a840','#b65e22']};
/* Um quadro. A pose: b desce o corpo · inc inclina para a frente · lat para a esquerda dele ·
   f,l andam com o quadril · cab [dx,dy] da cabeça · peD/peE [f,l,sobe] · balD/balE balanço do braço
   solto · maoD/maoE [f,l,u] braço redesenhado a partir do ombro · arma direção [f,l,u] · orbe raio ·
   vento/onda pano · rastro poses anteriores. */
function quadro(cls,dir,o={}){
 const P=partes(cls,dir),C=P.C,{base,ossos}=CORTES[cls],t=new Tela(LADO,LADO),tras=new Tela(LADO,LADO),lado=dir==='side',s=dir==='up'?-1:1;
 const b=R(o.b||0),inc=o.inc||0,qx=lado?-(o.f||0):(o.l||0)*s,ombroY=min(C.oD[1],C.oE[1])-3,vento=o.vento||0,fase=o.fase||0,onda=o.onda||0;
 const topo=[qx+(lado?-inc:(o.lat||0)*s),b+(o.resp||0)+(lado?abs(inc)*.16:dir==='up'?-inc*.12:inc*.32)],cab=o.cab||[0,0];
 const corpo=y=>{const k=max(0,min(1.35,(C.quadril-y)/(C.quadril-ombroY)));return [qx+(topo[0]-qx)*k,b+(topo[1]-b)*k]};
 const pano=(y,y0,y1)=>{const k=max(0,min(1,(y-y0)/(y1-y0)));return k*(vento*(lado?1:0)+sin(fase-k*3.2)*onda)};
 const tela=(om,v)=>{const q=plano(dir,v);return [CX+om[0]-C.cx+topo[0]+q[0],PE+om[1]-base+topo[1]+q[1]]};
 const soCima=o.camada==='cima';if(!soCima&&!o.semSombra)cola(t,P.sombra,C,base,()=>[0,0]);
 // Braço redesenhado: ombro, cotovelo e mão, com a arma no lugar certo da fila.
 const bracoDe=(nome,om,mao,cot)=>{const e=nome==='D'?-1:1,[co,ma]=dobra([0,0,0],mao,ossos[0],ossos[1],cot||[-.7,e*.8,-.4]);return {nome,om,co,ma,z:perto(dir,ma)+(dir==='up'?-.01:0),mao3:ma}};
 const bs=[];if(o.maoD)bs.push(bracoDe('D',C.oD,o.maoD,o.cotD));if(o.maoE)bs.push(bracoDe('E',C.oE,o.maoE,o.cotE));
 const pintaBraco=(q,t)=>{
  const s0=tela(q.om,[0,0,0]),c=tela(q.om,q.co),h=tela(q.om,q.ma),dono=q.nome===(cls==='archer'?'E':'D');
  const arma=()=>{
   if(!dono)return;
   if(cls==='mage'){if(o.orbe)orbe(t,[h[0]+(o.arma?plano(dir,o.arma)[0]:0),h[1]+(o.arma?plano(dir,o.arma)[1]:0)],o.orbe,o.i||0);return}
   if(!o.arma)return;const d=planoArma(dir,o.arma);
   if(cls==='archer'){const outro=bs.find(v=>v.nome==='D'),n=hypot(...d),k=!o.puxa||!outro?null:dir==='up'?[h[0]-d[0]/n*7,h[1]-d[1]/n*7]:tela(outro.om,outro.ma);ARMA.archer(t,h,d,k,o.flecha)}
   else if(cls==='necromancer')ARMA.necromancer(t,h,d,o.fogo??1,o.i||0);
   else if(cls==='viking')ARMA.viking(t,h,d,o.vira||1);
   else ARMA.warrior(t,h,d);
  };
  // A arma apontada para longe de quem olha é pintada antes da mão.
  const longe=cls==='archer'?false:perto(dir,o.arma||[0,0,0])<0;
  if(longe){arma();braco(t,cls,s0,c,h)}else if(cls==='mage'||cls==='archer'){braco(t,cls,s0,c,h);arma()}else{arma();braco(t,cls,s0,c,h)}
 };
 const fundo=bs.filter(q=>lado?q.nome==='E':q.z<-1||C.atras),frente=bs.filter(q=>!fundo.includes(q)).sort((a,b)=>a.z-b.z);
 const solto=(p,om,bal,fora)=>{const m=p.limites();if(m.r<0)return;estica(t,p,C,base,m.t,m.b,k=>lado?[topo[0]*(1-k*.0)-bal*k,topo[1]-abs(bal)*k*.25]:[topo[0]+(fora||0)*k,topo[1]+bal*s*k*.45])};
 const capa=()=>{const m=P.capa.limites();if(m.r<0)return;const y0=lado?m.t:C.quadril-6;estica(t,P.capa,C,base,m.t,m.b,k=>{const y=m.t+k*(m.b-m.t),c=corpo(y),v=pano(y,y0,m.b);return [c[0]+v,c[1]-(lado?max(0,vento)*k*.8:0)]})};
 /* Peças que o herói comprou: atrás de tudo, nas costas ou nos ombros. Pano balança com a capa; o resto é firme. */
 const compradas=onde=>{
  for(const e of P.extras?.[onde]||[]){
   const q=new Tela(LADO,LADO),m=e.t.limites();if(m.r<0)continue;
   if(e.pano)estica(q,e.t,C,base,m.t,m.b,k=>{const y=m.t+k*(m.b-m.t),c=corpo(y),v=pano(y,e.pano,m.b);return [c[0]+v,c[1]-(lado?max(0,vento)*k*.8:0)]});
   else{const c=corpo(e.y??ombroY),h=e.cabeca?cab:[0,0];cola(q,e.t,C,base,()=>[R(c[0]+h[0]),R(c[1]+h[1])])}
   // No golpe as pernas são outra camada, por baixo desta: a peça não pode passar na frente delas.
   if(soCima&&dir!=='up'&&onde!=='ombros'){const l=P.pD.limites(),r=P.pE.limites(),x0=min(l.l,r.r<0?99:r.l)-2,x1=max(l.r,r.r)+2;
    for(let y=PE+C.quadril-base+b;y<LADO;y++)for(let x=CX+x0-C.cx+R(qx);x<=CX+x1-C.cx+R(qx);x++)q.d[(y*LADO+x)*4+3]=0}
   t.colar(q);
  }
 };
 const pes=(folga=0)=>{
  const l=[['E',P.pE,o.peE||[0,0,0]],['D',P.pD,o.peD||[0,0,0]]];
  const uma=(p,[f,l,u],tom)=>{const m=p.limites();if(m.r<0)return;const d=plano(dir,[f,l,0],.42),jo=lado?min(4,u*.75+(o.joelho||0)):0;
   estica(t,p,C,base,C.quadril,m.b-3,k=>[qx*(1-k)+d[0]*k-sin(k*PI)*jo,b+(d[1]-u-b)*k],tom);
   for(let g=1;g<=folga;g++)for(let x=m.l;x<=m.r;x++){const i=(max(m.t,C.quadril)*p.w+x)*4;if(p.d[i+3]&&!t.cheio(CX+x-C.cx+R(qx),PE+C.quadril+b-g-base))pinta(t,CX+x-C.cx+R(qx),PE+C.quadril+b-g-base,p,i,tom)}};
  if(lado){const anda=o.peE&&(o.peE[0]!==(o.peD||[0])[0]||o.peE[2]);if(anda)uma(P.pD,[o.peE[0]-1,0,o.peE[2]+1],.62);uma(P.pD,o.peD||[0,0,0],1);return}
  l.sort((a,b)=>(a[2][0]-b[2][0])*s);for(const [,p,q] of l)uma(p,q,1);
 };
 const tronco=()=>{const y0=C.pano||C.barra,m=P.tronco.limites();estica(t,P.tronco,C,base,ombroY,C.quadril,k=>{const y=ombroY+k*(C.quadril-ombroY),c=corpo(y);return [c[0]+(y0?pano(y,y0,m.b)*(C.pano?1:.8)+(lado&&y0?(o.saia||0)*max(0,(y-y0)/(m.b-y0)):0):0),c[1]]})};
 const cabeca=()=>{
  const c=corpo(ombroY),dx=c[0]+cab[0],dy=c[1]+cab[1],ponta=o.ponta||0,m=P.cab.limites();
  cola(t,P.cab,C,base,(x,y)=>[R(dx+(cls==='mage'?ponta*max(0,(13-y)/9):0)),R(dy)]);
  const pl=P.pl.limites();if(pl.r>=0)cola(t,P.pl,C,base,(x,y)=>{const k=dir==='up'?(y-pl.t)/(pl.b-pl.t):(x-pl.l)/(pl.r-pl.l);return dir==='up'?[R(dx+sin(fase-k*2.6)*onda*.55*k),R(dy)]:[R(dx+vento*k*.35),R(dy+k*(sin(fase-k*3)*onda*.7-vento*.35))]});
 };
 if(o.camada==='pernas'){pes(2);return arremata(t)}
 if(!lado&&dir==='down'){compradas('costas');capa()}
 for(const q of fundo)pintaBraco(q,tras);
 if(lado){capa();compradas('costas')}
 if(dir==='up'){if(!o.maoD)solto(P.bD,C.oD,o.balD||0,o.abreD);if(!o.maoE)solto(P.bE,C.oE,o.balE||0,-(o.abreE||0))}
 if(!soCima)pes();if(dir==='up')capa();
 tronco();if(dir==='up'){compradas('costas');compradas('ombros')}if(!o.semCab)cabeca();
 if(dir!=='up'){if(!o.maoE&&!lado)solto(P.bE,C.oE,o.balE||0,o.abreE);if(!o.maoD)solto(P.bD,C.oD,o.balD||0,-(o.abreD||0))}
 if(!o.maoD&&cls==='mage'){const m=P.bD.limites(),bal=o.balD||0;cola(t,P.orbe,C,base,()=>[R(topo[0]-(lado?bal*.6:0)),R(topo[1]+(lado?-abs(bal)*.12:bal*s*.2)+(o.flutua||0))])}
 if(dir!=='up')compradas('ombros');
 arremata(t);
 // O que está do outro lado do corpo fica numa camada própria, por baixo.
 const fim=dir==='up'?tras:Object.assign(new Tela(LADO,LADO),{d:tras.d.slice()});if(dir!=='up')fim.colar(t);
 if(o.rastro&&o.rastro.length>1&&FIO[cls]){const l=o.rastro.map(([mao,arma])=>{const h=tela(C.oD,mao),d=planoArma(dir,arma);return [[h[0]+d[0]*.3,h[1]+d[1]*.3],[h[0]+d[0]*(cls==='viking'?1.12:1.02),h[1]+d[1]*(cls==='viking'?1.12:1.02)]]});corte(fim,l,FIO[cls])}
 if(dir==='up')fim.colar(t);
 for(const q of frente)pintaBraco(q,fim);
 if(o.depois)o.depois(fim,{tela,C,dir});
 return fim;
}
module.exports={usar,LADO,CX,PE,NANQUIM,partes,cola,estica,arremata,plano,planoArma,perto,braco,quadro,orbe,ARMA,CORTES,dobra,soma,norma};
