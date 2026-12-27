/* A morte e a volta de cada herói, com o próprio desenho dele. Cada um tem a sua cena:
   o Guerreiro ajoelha na espada e vira brasa; o Viking urra e tomba duro feito árvore; o Arqueiro
   solta a última flecha para o alto, cai, e ela crava ao lado; o orbe do Mago estoura e o chapéu
   desce sobre a roupa vazia; a alma do Necromante sai pelo capuz. A volta parte do último quadro
   da morte. k corre de 0 a 1 em todas. */
const B=require('./herois-boneco.cjs'),{naHora,BASE,GOLPES}=require('./herois-poses.cjs'),{Tela}=require('./escultor.cjs');
const {quadro,partes,cola,orbe,ARMA,CORTES,LADO,CX,PE,NANQUIM}=B,{sin,cos,PI,round:R,floor:F,min,max,abs,hypot}=Math;
const VISTA={warrior:'side',viking:'side',archer:'side',mage:'down',necromancer:'down'},ULTS=require('./herois-ults.cjs'),QUADROS={morte:18,volta:16,ult:ULTS.QUADROS};
const sorte=(n,s=0)=>{const x=sin(n*127.1+s*311.7)*43758.5453;return x-F(x)},faixa=(k,a,b)=>max(0,min(1,(k-a)/(b-a))),suave=k=>k*k*(3-2*k);
const nova=()=>new Tela(LADO,LADO),pes=(d,e)=>({peD:d,peE:e});
/* Todo pixel cheio de uma tela, um por vez. */
function cada(q,f){for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++){const i=(y*q.w+x)*4;if(q.d[i+3])f(x,y,[q.d[i],q.d[i+1],q.d[i+2],255])}}
/* Gira o corpo inteiro em volta de um ponto do chão. Positivo cai para a direita. */
function gira(q,ang,px,py,dx=0,dy=0){
 if(!ang&&!dx&&!dy)return q;const t=nova(),c=cos(ang),s=sin(ang);
 for(let y=0;y<LADO;y++)for(let x=0;x<LADO;x++){const u=x-px-dx,v=y-py-dy,a=R(px+u*c+v*s),b=R(py-u*s+v*c);if(a<0||b<0||a>=LADO||b>=LADO)continue;const i=(b*LADO+a)*4;if(q.d[i+3])t.ponto(x,y,[q.d[i],q.d[i+1],q.d[i+2],255])}
 return t;
}
/* Ajoelhado, a capa arrasta: o que passaria do chão dobra e some. */
function arrasta(q){for(let x=0;x<LADO;x++){let tem=0;for(let y=PE+1;y<LADO;y++){const i=(y*LADO+x)*4;if(q.d[i+3]){tem=1;q.d[i+3]=0}}if(tem)q.ponto(x,PE,NANQUIM)}return q}
/* Pano que murcha até o chão: perde altura e abre na base. s = altura que sobra. */
function murcha(q,s,cx=CX){
 if(s===1)return q;const t=nova();
 for(let y=0;y<LADO;y++){const a=R(PE-(PE-y)/s);if(a<0||a>=LADO)continue;const w=1+max(0,1-s)*(.25+.4*max(0,min(1,(a-PE+34)/34)));
  for(let x=0;x<LADO;x++){const b=R(cx+(x-cx)/w);if(b<0||b>=LADO)continue;const i=(a*LADO+b)*4;if(q.d[i+3])t.ponto(x,y,[q.d[i],q.d[i+1],q.d[i+2],255])}}
 return t;
}
/* O corpo se solta em ciscos, de cima para baixo, levados pelo vento. k = quanto já foi. */
function desfaz(q,k,cores,vento=1){
 if(k<=0)return q;const t=nova(),m=q.limites(),alto=m.b-m.t||1,voa=[];
 cada(q,(x,y,c)=>{
  const quando=(y-m.t)/alto*.62+sorte(x>>1,y>>1)*.24,j=k*1.12-quando;
  if(j<0){t.ponto(x,y,j>-.05?cores[1]:c);return}
  if(j<.3&&sorte(x,y)<.34)voa.push([x+vento*(j*52+sin(j*20+y)*2),y-j*34-sorte(y,x)*j*22,cores[min(cores.length-1,F(j/.3*cores.length))]]);
 });
 for(const [x,y,c] of voa)t.ponto(x,y,c);
 return t;
}
/* Poeira do tombo: nuvem baixa que corre rente ao chão. Pinta antes do corpo, para ficar atrás. */
function poeira(t,x,k,larg=22,cores=['#c9b392','#8f7a64','#5d4f4a']){
 if(k<=0||k>=1)return;const e=1-(1-k)**2;
 for(let i=0;i<10;i++){
  const l=i%2?1:-1,cx=x+l*(larg*(.55+.45*sorte(i))*(.55+.6*e)),cy=PE-1-sorte(i,3)*7*e,r=(1.6+sorte(i,5)*2)*(1-k*.75);
  for(let b=-3;b<=3;b++)for(let a=-4;a<=4;a++){const q=hypot(a*.75,b)/r;if(q>1||(k>.35&&(a+b+i&1)))continue;t.ponto(cx+a,min(PE,cy+b),cores[q<.5&&b<=0?0:q<.8?1:2])}
 }
}
/* Faíscas que correm para um ponto (junta) ou saem dele. */
function faiscas(t,x,y,k,{n=12,raio=26,cores,junta=false,s=0}){
 // Cada uma sai na sua hora e na sua distância, senão vira um anel.
 for(let i=0;i<n;i++){
  const j=(k-sorte(i,s+2)*.42)/.58;if(j<=0||j>=1)continue;
  const a=sorte(i,s)*PI*2,e=junta?(1-j)**1.3:1-(1-j)**2,d=raio*(.35+.85*sorte(i,s+1)**.8)*e+(junta?6:13),c=min(cores.length-1,F((junta?1-j:j)*cores.length)),l=(junta?j:1-j)*3.4+.6;
  t.linha(x+cos(a)*d,y+sin(a)*d*.8,x+cos(a)*(d+(junta?l:-l)),y+sin(a)*(d+(junta?l:-l))*.8,cores[min(cores.length-1,c+1)]);t.ponto(x+cos(a)*d,y+sin(a)*d*.8,cores[c]);
 }
}
const BRASA=['#fff6c4','#ffd03a','#ff8a1c','#d8321a','#5a2a26'],ROXO=['#ffffff','#f3e1fc','#eba0f4','#a43ae8','#552772'],VERDE=['#f4ffe0','#c4ff8a','#6feb49','#2e9a3c','#14503a'],FOLHA=['#e4f08a','#93d37e','#5b9a3c','#2e5a34'];
/* Fora do golpe, o fio do machado do Viking olha sempre para a frente, com o cabo erguido ou abaixado. */
const lado=(cls,p)=>quadro(cls,VISTA[cls],{semSombra:1,...(cls==='viking'&&p.arma?{vira:B.planoArma(VISTA[cls],p.arma)[1]<0?-1:1}:{}),...p});
/* Riscos do urro: saem da boca em leque, como em quadrinho. */
function urro(t,x,y,i){for(let j=0;j<6;j++){const a=PI-.5+j*.24,d=5+(j*3+i*4)%9,n=3+(j+i)%3;t.linha(x+cos(a)*d,y-sin(a)*d*.9+4,x+cos(a)*(d+n),y-sin(a)*(d+n)*.9+4,d<9?'#ffffff':'#cbd8d8')}}
/* Fogo grudado num segmento: pinta antes da arma, que fica por cima. */
function fogo(t,[x,y],[a,b],f,i,cores=['#fff6c4','#ffd03a','#ff8a1c','#d8321a']){
 const n=hypot(a,b)||1,px=-b/n,py=a/n;
 for(let u=.12;u<1.2;u+=.045)for(let l=-6;l<=6;l++){const lar=(2.6+2.6*sorte(R(u*22),i%4)+sin(u*9+i*1.9)*1.1)*f*(u>1?1.3-u*.9+.5:1),q=abs(l)/(lar+.1);if(q>1)continue;t.ponto(x+a*u+px*l,y+b*u+py*l-(q>.6?1:0)-sorte(l+7,i)*1.6,cores[min(3,F(q*3.6))])}
 for(let j=0;j<7;j++){const h=(sorte(j,1)*20+i*3)%16;t.ponto(x+a*(.3+sorte(j,2)*.8)+sin(h+j)*2,y+b*(.3+sorte(j,2)*.8)-3-h*f,cores[h<6?1:h<11?2:3])}
}
/* Quadro e onde a mão da arma ficou na tela. */
function comMao(cls,p){let m;const q=quadro(cls,VISTA[cls],{semSombra:1,...p,depois:(_,{tela,C})=>{const n=cls==='archer'?'E':'D',[a,b]=CORTES[cls].ossos,v=p['mao'+n];if(v)m=tela(C['o'+n],B.dobra([0,0,0],v,a,b,p['cot'+n]||[-.7,n==='D'?-.8:.8,-.4])[1])}});return {q,m}}

/* ── Guerreiro ── */
const AJOELHA={maoD:[10.4,-2,3.6],inc:3.4,b:8,cab:[-1,1],balE:-2,...pes([-6,0,0],[5,0,0])},ESPADA=[CX-13,64];
const espada=(t,quente=0,i=0)=>{
 ARMA.warrior(t,ESPADA,[0,PE-1-ESPADA[1]]);
 if(quente>0)for(let j=0;j<18;j++)if(sorte(j,i)<quente)t.ponto(ESPADA[0]-1+j%3,ESPADA[1]+5+j,BRASA[F(sorte(j,i+5)*3)]);
 for(const [x,y,c] of [[-4,0,'#5a4a44'],[-3,-1,'#8a7466'],[-2,0,'#3a2e30'],[2,0,'#8a7466'],[3,-1,'#5a4a44'],[4,0,'#3a2e30']])t.ponto(ESPADA[0]+x,PE-1+y,c);
};
const guerreiro={
 morte(k,i){
  if(k<.3){const p=naHora([[0,{...BASE.warrior,inc:-2.8,cab:[1,-1],b:1,balE:5,vento:-2,...pes([-3,0,0],[3,0,1])}],[.12,{maoD:[2,-7,9],arma:[2,-2,17],inc:-1,cab:[0,0],b:0,balE:3,...pes([-4,0,0],[3,0,0])}],[.2,{maoD:[10,-3,8],arma:[1,0,-21],inc:1,b:1,balE:0,...pes([-4,0,0],[5,0,1])}],[.3,{...AJOELHA,arma:[0,0,-21]}]],k);return lado('warrior',{...p,fase:i,onda:1})}
  const baixa=suave(faixa(k,.36,.5)),t=nova(),some=faixa(k,.54,.94);
  poeira(t,CX-2,faixa(k,.27,.44),19);
  espada(t,k<.54?.1:.65-.55*faixa(k,.8,1),i);
  t.colar(desfaz(arrasta(lado('warrior',{...AJOELHA,inc:3.4+baixa,b:8+R(baixa),cab:[-1-R(baixa),1+R(baixa*2)],fase:i*.8,onda:1.2,vento:1})),some,BRASA));
  return t;
 },
 volta(k,i){
  const t=nova();
  if(k<.56){
   const ergue=suave(faixa(k,.42,.56));espada(t,.3+.6*faixa(k,0,.4),i);
   t.colar(desfaz(arrasta(lado('warrior',{...AJOELHA,cab:[-1,R(2-ergue*3)],inc:4.4-ergue,fase:i,onda:1.2,vento:1})),1-faixa(k,.02,.4),BRASA));
   faiscas(t,CX-2,66,faixa(k,.04,.44),{n:18,raio:40,cores:BRASA,junta:true});return t;
  }
  const alto={maoD:[3,-4,14],arma:[2,0,20],inc:-1.4,b:-1,cab:[0,-1],balE:4,abreE:1,...pes([-4,0,0],[4,0,0])};
  const p=naHora([[.56,{...AJOELHA,arma:[0,0,-21]}],[.66,{maoD:[9,-4,5],arma:[14,-4,10],inc:1,b:2,cab:[0,0],...pes([-4,0,0],[5,0,0])}],[.74,alto],[.88,alto],[1,BASE.warrior]],k),{q,m}=comMao('warrior',{...p,fase:i,onda:1.6,vento:k<.9?-1.5:0});
  // A espada pega fogo quando fica no alto.
  if(k>.6&&k<.97)fogo(t,m,B.planoArma('side',p.arma),faixa(k,.58,.72)*(1-faixa(k,.86,.97)),i);
  t.colar(q);
  faiscas(t,CX-4,44,faixa(k,.68,.96),{n:16,raio:30,cores:BRASA});
  return t;
 }
};

/* ── Viking ── */
const PEITO={maoD:[4,-3,-2],maoE:[3,6,2],inc:-2.6,b:0,cab:[2,-2],...pes([-4,0,0],[4,0,0])},DURO={inc:-1,cab:[1,-1],b:0},LONGE=CX-28;
const machado=t=>{ARMA.viking(t,[LONGE+7,PE-19],[-5,13],1);for(const [x,c] of [[-5,'#7d6a58'],[-3,'#b79f80'],[3,'#7d6a58']])t.ponto(LONGE+2+x,PE-1,c)};
const deitado=(ang,sobe=0,x=0)=>gira(lado('viking',{...DURO,cab:[1,sobe?-1:0]}),ang,CX+9,PE-1,-25*sin(max(0,ang))+x,-sobe);
const viking={
 morte(k,i){
  const t=nova();
  if(k<.16){const p=naHora([[0,{...BASE.viking,inc:-2.6,cab:[1,-1],b:1,balE:5}],[.16,{maoD:[6,-6,2],arma:[8,-2,10],inc:0,b:1,balE:2}]],k);return lado('viking',{...p,...pes([-4,0,0],[3,0,0])})}
  // O machado escapa da mão, roda no ar e crava no chão.
  const cai=faixa(k,.16,.3);
  if(cai<1){const a=1.2+cai*3.8;ARMA.viking(t,[CX-12-cai*11,52-sin(cai*PI)*14+cai*15],[cos(a)*16,sin(a)*16],1)}else machado(t);
  if(k<.52){
   const e=suave(faixa(k,.16,.27)),p=naHora([[0,{maoD:[6,-6,2],maoE:[2,4,-6],inc:0,b:1,cab:[0,0],...pes([-4,0,0],[4,0,0])}],[1,PEITO]],e),bate=k>.27&&k<.5;
   // Bate no peito enquanto urra.
   if(bate&&i%2)p.maoD=[11,-5,1];
   t.colar(gira(lado('viking',{...p,fase:i,onda:1}),0,0,0,bate&&!(i%2)?1:0,0));
   if(bate)urro(t,CX-1,51,i);
   return t;
  }
  const cairo=faixa(k,.58,.76)**2.2,quica=k>.76?abs(sin(faixa(k,.76,.92)*PI*2))*4*(1-faixa(k,.76,.92)):0;
  poeira(t,CX+8,faixa(k,.74,.97),30);t.colar(deitado(cairo*PI/2,quica));
  return t;
 },
 volta(k,i){
  const t=nova();
  if(k<.54){
   machado(t);
   // Levanta reto, sem dobrar o joelho, passa um pouco e balança.
   const s=faixa(k,.12,.38),ang=k<.12?PI/2:k<.38?PI/2*(1-suave(s))-.16*s:-.16*(1-faixa(k,.38,.52))*cos(faixa(k,.38,.52)*PI*2);
   t.colar(ang>.02?deitado(ang,k<.12?i%2:0):gira(lado('viking',DURO),ang,CX-6,PE-1));
   faiscas(t,CX+4,72,faixa(k,.02,.34),{n:14,raio:38,cores:BRASA,junta:true,s:4});
   return t;
  }
  const alto={maoD:[-1,-4,14],arma:[-3,0,20],maoE:[2,10,8],inc:-3,b:-1,cab:[2,-2],...pes([-5,0,0],[5,0,0])};
  const p=naHora([[.54,{maoD:[12,-2,-8],arma:[9,0,-12],inc:5,b:4,cab:[-1,1],...pes([-4,0,0],[6,0,0])}],[.66,alto],[.88,alto],[1,BASE.viking]],k),treme=k>.65&&k<.9&&i%2?1:0;
  t.colar(gira(lado('viking',{...p,fase:i,onda:1}),0,0,0,treme,0));
  if(k>.65&&k<.9)urro(t,CX-1,50,i);
  faiscas(t,CX+2,40,faixa(k,.64,.96),{n:16,raio:32,cores:BRASA,s:2});
  return t;
 }
};

/* ── Arqueiro ── */
const DEJOELHO={maoE:[6,-3,-7],maoD:[1,-2,-8],inc:2.6,b:7,cab:[-1,1],...pes([-6,0,0],[4,0,0])},ALVO=CX+27;
const arcoNoChao=t=>ARMA.archer(t,[CX-29,PE-3],[1,-14],null,0);
function flecha(t,x,y,treme=0){t.linha(x+treme,y-13,x,y,'#815333');t.ponto(x,y,'#fbcb8b');for(const [a,b] of [[-1,-14],[1,-14],[-1,-12],[1,-12],[0,-14]])t.ponto(x+treme+a,y+b,a?'#c8da4b':'#e4f08a')}
const cravada=(t,treme=0)=>{flecha(t,ALVO,PE-2,treme);t.ponto(ALVO-1,PE-1,'#7d6a58');t.ponto(ALVO+1,PE-1,'#b79f80')};
const bruco=(ang,sobe=0,dx=0,s=1)=>gira(arrasta(lado('archer',{inc:2.6-1.6*s,b:R(7-5*s),cab:[0,R(2-2*s)],...pes([-6+5*s,0,0],[4-3*s,0,0])})),-ang,CX-7,PE-1,22*sin(ang)+dx,-sobe);
const folhas=(t,x,y,k,s=0)=>{if(k<=0||k>=1)return;for(let i=0;i<9;i++){const e=1-(1-k)**2,a=sorte(i,s)*PI,u=x+cos(a)*30*e+sin(k*9+i)*3,v=y-sin(a)*20*e+k*k*22;t.caixa(R(u),min(PE-1,R(v)),(i+F(k*8))%3?2:1,1,FOLHA[(i+F(k*4))%4])}};
const arqueiro={
 morte(k,i){
  const t=nova(),voo=faixa(k,.14,.3);
  if(k<.36){
   const p=naHora([[0,{...BASE.archer,inc:-2.4,cab:[1,-1],flecha:1}],[.12,{maoE:[5,-6,10],maoD:[2,3,3],arma:[6,0,17],inc:-2,cab:[1,-1],b:1,puxa:1,flecha:1}],[.16,{maoE:[5,-6,10],maoD:[-3,-3,2],arma:[6,0,17],inc:-1.6,cab:[1,-1],b:1},1],[.36,{...DEJOELHO,arma:[12,0,-14]}]],k);
   if(k>.13)p.flecha=p.puxa=0;
   t.colar(arrasta(lado('archer',{...p,...(p.peD?{}:pes([-3,0,0],[3,0,0])),fase:i,onda:1.2})));
   if(voo>0&&voo<1){const y=38-voo*60;t.linha(CX-9-voo*4,y,CX-13-voo*4,y-12,'#815333');t.ponto(CX-13-voo*4,y-13,'#fdfadf');t.ponto(CX-9-voo*4,y+1,'#c8da4b')}
   return t;
  }
  if(k<.52){arcoNoChao(t);const s=faixa(k,.36,.52);t.colar(arrasta(lado('archer',{...DEJOELHO,maoE:[4,2,-9],inc:2.6+sin(s*PI*2)*1.6,cab:[-1,1+R(s*2)],fase:i,onda:1})));return t}
  arcoNoChao(t);const cai=faixa(k,.52,.66)**1.8,quica=k>.66?abs(sin(faixa(k,.66,.76)*PI))*2:0;
  poeira(t,CX-2,faixa(k,.64,.84),26);t.colar(bruco(cai*PI/2,quica,0,min(1,cai*1.4)));folhas(t,CX-4,PE-8,faixa(k,.65,.98));
  // E a flecha volta.
  const desce=faixa(k,.78,.86);if(desce>0&&desce<1)flecha(t,ALVO,R(PE-2-(1-desce)*70));else if(desce>=1)cravada(t,[1,-1,0][i%3]*(k<.98?1:0));
  return t;
 },
 volta(k,i){
  const t=nova();if(k<.66)cravada(t);if(k<.62)arcoNoChao(t);
  if(k<.2){t.colar(bruco(PI/2,i%2&&k>.06?1:0));folhas(t,CX,PE-10,1-faixa(k,0,.24),3);return t}
  if(k<.48){
   // Pula do chão com um mortal de costas.
   const s=faixa(k,.2,.48),q=lado('archer',{maoE:[3,1,-6],maoD:[3,-1,-6],inc:2.4,b:s>.8?2:0,...pes([2,0,4],[4,0,5]),fase:i,onda:2,vento:-3});
   t.colar(gira(q,-PI/2-s*PI*1.5,CX,PE-20,0,14*(1-s)**2-sin(s*PI)*26));folhas(t,CX,PE-6,faixa(k,.2,.5),1);return t;
  }
  if(k<.62){const s=faixa(k,.48,.62);poeira(t,CX,faixa(k,.46,.66),20);t.colar(arrasta(lado('archer',{maoE:[6,2,-9],maoD:[2,-2,-8],inc:4-s*2,b:R(7-s*2),cab:[0,1],...pes([-5,0,0],[5,0,0]),fase:i,onda:1.6,vento:-2})));return t}
  const mira=GOLPES.archer[0][2][1],p=naHora([[.62,{maoE:[7,-2,-6],maoD:[-4,-2,-4],arma:[12,0,-8],inc:2,b:4,flecha:1,...pes([-5,0,0],[5,0,0])}],[.72,{...mira,b:1}],[.88,mira],[1,BASE.archer]],k);
  t.colar(lado('archer',{...p,flecha:k<.94?1:0,puxa:k>.68&&k<.92?1:0,fase:i,onda:1.4}));
  faiscas(t,CX-12,56,faixa(k,.7,.96),{n:14,raio:28,cores:FOLHA,s:6});
  return t;
 }
};

/* ── Mago ── */
const chapeu=(()=>{let c;return ()=>{const P=partes('mage','down');if(c?.P===P)return c;c={P,t:new Tela(P.arte.w,P.arte.h)};cada(P.cab,(x,y,p)=>{if(y<=20)c.t.ponto(x,y,p)});return c}})();
/* Chapéu solto: x,y do meio da aba; gira de leve e entorta a ponta. */
function poeChapeu(t,x,y,ang=0){
 const q=nova(),C=CORTES.mage.down;cada(chapeu().t,(a,b,c)=>q.ponto(CX+a-C.cx,60+b-18,c));
 const g=gira(q,ang,CX,60);cada(g,(a,b,c)=>t.ponto(a+R(x)-CX,b+R(y)-60,c));
}
// A aba no desenho parado fica nesta altura.
const ABA=PE-CORTES.mage.base+18;
const roupa=(p={})=>quadro('mage','down',{maoD:[1,-4,-9],semCab:1,balE:0,...p});
function monte(t,s,x=0){const q=murcha(roupa(),s);cada(q,(a,b,c)=>t.ponto(a+x,b,c))}
const RESTO=.32,pousoDe=alto=>alto<.45?PE-27*alto+2:PE-(PE-ABA)*alto;
function estouro(t,x,y,k){
 if(k<=0||k>=1)return;const r=[20,31,24,12][min(3,F(k*5))];
 if(k<.7)for(const [z,c] of [[1,'#a43ae8'],[.72,'#eba0f4'],[.42,'#ffffff']]){const l=[];for(let j=0;j<16;j++){const a=j*PI/8+.2,q=(j%2?.34:j%4?.7:1)*r*z;l.push(x+cos(a)*q,y+sin(a)*q)}t.poli(l,c)}
 faiscas(t,x,y,k,{n:20,raio:36,cores:ROXO});
}
const mago={
 morte(k,i){
  const t=nova();
  if(k<.32){
   // O orbe incha e treme na mão, e ele percebe tarde demais.
   const s=faixa(k,.04,.32),p=naHora([[0,{...BASE.mage,lat:-2.4,inc:-1.4,cab:[1,-1],orbe:4}],[.12,{maoD:[6,-5,0],arma:[0,-1,4],orbe:5,inc:0,lat:0,cab:[0,0]}],[.31,{maoD:[7,-5,3],arma:[0,-2,6],orbe:9,inc:-1.6,lat:1.6,cab:[2,-1],b:1,balE:4,abreE:3}]],k);
   t.colar(gira(lado('mage',{...p,i,fase:i,onda:1,ponta:i%2}),0,0,0,s>.4&&i%2?1:0,0));return t;
  }
  const cai=faixa(k,.34,.52),s=1-(1-RESTO)*cai**1.6;
  poeira(t,CX,faixa(k,.82,.98),18,['#c9a4e8','#8a4fb8','#4a2a68']);monte(t,s);if(cai>0&&cai<1)faiscas(t,CX,PE-22,cai,{n:16,raio:24,cores:ROXO,s:3});
  // O chapéu sobe com o estouro e desce balançando, sem pressa.
  const sobe=faixa(k,.32,.42),desce=faixa(k,.42,.84),pouso=pousoDe(RESTO),y=k<.42?ABA-18*sin(sobe*PI/2):ABA-18+(pouso-ABA+18)*desce,v=desce<1?sin(desce*PI*3)*(1-desce*.5):0;
  poeChapeu(t,CX+v*11,R(y)+(k>.84&&k<.9?-2:0),desce<1?v*.34:.1);
  estouro(t,CX-13,PE-26,faixa(k,.3,.52));
  if(k>.9)for(let j=0;j<3;j++)t.caixa(R(CX+3+sin(i+j*2)*2),PE-32-j*4-i%2,2-(j>1),1,j?'#9968ca':'#c9a4e8');
  return t;
 },
 volta(k,i){
  const t=nova();
  if(k<.56){
   // O chapéu treme, levanta e puxa a roupa junto; o corpo passa um pouco da altura e assenta.
   const s=faixa(k,.2,.44),alto=k<.2?RESTO:k<.44?RESTO+suave(s)*(1.18-RESTO):1.18-.18*faixa(k,.44,.56);
   if(alto<.62)monte(t,alto);else t.colar(murcha(quadro('mage','down',{maoD:[1,-4,-9],fase:i,onda:1}),alto));
   if(alto<.62)poeChapeu(t,CX+(k<.2&&i%2?1:0),pousoDe(alto),.1*(1-s)+(k<.2?(i%2?.06:-.06):0));
   faiscas(t,CX,PE-18,faixa(k,.03,.46),{n:20,raio:42,cores:ROXO,junta:true,s:2});return t;
  }
  const p=naHora([[.56,{maoD:[1,-4,-9],orbe:0,b:0}],[.68,{maoD:[2,-7,9],arma:[0,-1,6],orbe:3,inc:-1,b:-1,balE:-2}],[.8,{maoD:[2,-7,9],arma:[0,-1,6],orbe:7,inc:-1.4,b:-1,balE:-3}],[.9,{maoD:[2,-7,8],arma:[0,-1,5],orbe:5.4,inc:-1,balE:-2}],[1,BASE.mage]],k);
  t.colar(quadro('mage','down',{...p,i,fase:i,onda:1.6,ponta:i%2}));
  faiscas(t,CX-8,PE-46,faixa(k,.56,.8),{n:16,raio:30,cores:ROXO,junta:true,s:5});faiscas(t,CX-8,PE-46,faixa(k,.79,.99),{n:18,raio:34,cores:ROXO,s:8});
  return t;
 }
};

/* ── Necromante ── */
const OLHOS=[[26,29,24,28],[34,38,24,28]],SEMCOR='#0b0f12';
/* Apaga os olhos no fundo do capuz. */
function semOlhos(q,dx=0,dy=0){const C=CORTES.necromancer.down,t=nova();cada(q,(x,y,c)=>{const a=x-CX+C.cx-dx,b=y-PE+CORTES.necromancer.base-dy,olho=OLHOS.some(([l,r,u,v])=>a>=l&&a<=r&&b>=u&&b<=v)&&c[1]>90&&c[1]>c[0]*1.25;t.ponto(x,y,olho?SEMCOR:c)});return t}
/* A alma: caveira pequena com cauda de fogo-fátuo. */
function alma(t,x,y,i,some=0){
 const q=nova();x=R(x);y=R(y);
 for(let j=0;j<13;j++){const w=max(0,3.4-j*.27),s=sin(j*.6+i*1.1)*j*.22;for(let a=-R(w);a<=R(w);a++)q.ponto(x+a+s,y+4+j,abs(a)>w-1?'#2e9a3c':j<5?'#96fc51':'#6feb49')}
 q.bola(x,y,5,4.6,['#6feb49','#c4ff8a','#eeffc2','#ffffff'],{claro:.2});q.caixa(x-2,y+4,5,2,'#c4ff8a');
 q.caixa(x-3,y-1,2,3,'#0f3a2a');q.caixa(x+2,y-1,2,3,'#0f3a2a');q.ponto(x,y+2,'#0f3a2a');q.ponto(x-1,y+5,'#2e9a3c');q.ponto(x+1,y+5,'#2e9a3c');
 q.contorno('#14503a');
 cada(q,(a,b,c)=>{if(sorte(a,b)>=some)t.ponto(a,b,c)});
}
const PEGA=[CX-13,PE-12];
const cajado=(t,ang,fogo=-1,i=0,m=PEGA,n=17)=>ARMA.necromancer(t,m,[sin(ang)*n,-cos(ang)*n],fogo,i);
const caido=t=>cajado(t,-1.5,-1,0,[CX-22,PE-4]);
const vazio=(s,x=0)=>gira(murcha(semOlhos(quadro('necromancer','down',{maoD:[1,-4,-10]})),s),0,0,0,x,0);
const necromante={
 morte(k,i){
  const t=nova();
  if(k<.34){
   const f=k<.08?1.4:1.4*(1-faixa(k,.08,.26))-.2,p=naHora([[0,{...BASE.necromancer,inc:-1.6,lat:-2.2,cab:[1,-1],balE:4}],[.14,{maoD:[6,-3,-3],arma:[1,-1,17],inc:1,lat:0,cab:[0,1],b:1}],[.34,{maoD:[6,-3,-5],arma:[1,-1,17],inc:2,cab:[0,2],b:2}]],k);
   let q=quadro('necromancer','down',{...p,fogo:f>0?f:-1,i,fase:i,onda:1});if(k>.24)q=semOlhos(q,0,3);t.colar(q);
   if(k>.18)for(let j=0;j<4;j++)t.caixa(R(CX-16+sin(i*.9+j)*2),R(PE-34-j*4-(i%3)),2,1,j%2?'#5d766a':'#93a89a');
  }else{
   const cai=faixa(k,.4,.6),tomba=faixa(k,.64,.8)**1.8;
   poeira(t,CX,faixa(k,.55,.76),24,['#93a89a','#5d766a','#3f404a']);t.colar(vazio(max(.26,1-.74*cai**1.5)));
   if(tomba<1)cajado(t,-1.5*tomba,-1,0,[PEGA[0]-9*tomba,PEGA[1]+8*tomba]);else caido(t);
  }
  // A alma sai pelo capuz, olha em volta e some para cima.
  const s=faixa(k,.28,.92);if(s>0&&s<1)alma(t,CX+sin(s*PI*2.4)*9,PE-28-suave(s)*48,i,max(0,(s-.72)/.28));
  return t;
 },
 volta(k,i){
  const t=nova(),desce=faixa(k,0,.26);
  if(k<.6){
   const s=faixa(k,.28,.52),alto=.26+suave(s)*.74,flutua=R(sin(faixa(k,.36,.6)*PI/2)*7);
   if(k<.5)caido(t);
   if(alto>.8)t.colar(gira(quadro('necromancer','down',{maoD:[1,-6,-8],maoE:[1,6,-8],fase:i,onda:1.6}),0,0,0,0,-flutua));else{const m=vazio(alto);t.colar(gira(m,0,0,0,0,-R(flutua*s)));if(k>.26){const y=PE-R(27*alto)-R(flutua*s);for(const a of [-4,-3,4,5])t.ponto(CX+a,y,'#c4ff8a')}}
   if(desce<1)alma(t,CX+cos(desce*PI*3)*16*(1-desce),PE-74+desce*62,i,desce<.12?1-desce/.12:0);
   if(k>.26)faiscas(t,CX,PE-14,faixa(k,.25,.56),{n:18,raio:34,cores:VERDE,junta:true,s:2});
   if(k>=.5){const v=faixa(k,.5,.62);cajado(t,-1.5+v*1.5,-1,0,[CX-22+v*6,PE-4-v*26])}
   return t;
  }
  const alto={maoD:[2,-7,8],maoE:[2,7,8],arma:[-1,-4,16],inc:-1.6,b:-6},p=naHora([[.6,{maoD:[2,-6,0],maoE:[2,6,-2],arma:[0,-1,17],b:-7,fogo:0}],[.72,{...alto,fogo:3.6}],[.86,{...alto,fogo:2.8}],[1,{...BASE.necromancer,b:0}]],k);
  // Flutuando, a barra da túnica sobe junto com ele.
  t.colar(gira(quadro('necromancer','down',{...p,b:0,i,fase:i,onda:1.8}),0,0,0,0,R(p.b)));
  faiscas(t,CX,PE-40,faixa(k,.68,.96),{n:20,raio:38,cores:VERDE,s:9});
  return t;
 }
};
const CENAS={warrior:guerreiro,viking,archer:arqueiro,mage:mago,necromancer:necromante};
const ults=ULTS({nova,lado,comMao,fogo,faiscas,urro,poeira,arrasta,gira,sorte});
for(const c in CENAS)CENAS[c].ult=ults[c];
const cena=(cls,nome,i)=>CENAS[cls][nome](i/(QUADROS[nome]-1),i);
module.exports={VISTA,QUADROS,cena};
