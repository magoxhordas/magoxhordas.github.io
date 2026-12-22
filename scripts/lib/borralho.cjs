/* Borralho, mini-chefe da onda 23: um bruto de lava vermelha que só queria um abraço. O calor sobe do corpo
   para as pontas: vermelho no tronco, dourado no rosto e nas garras. No peito arde um coração de brasa. Quando quer,
   derrete e vira um slime de fogo; quando se apaga, vira pedra. O corpo é esculpido em talhe.cjs e as poses valem
   para as três vistas. As cores de lava saem todas de C.lava: a folha do fogo azul (segunda metade da vida) é a
   mesma arte com essa rampa trocada, em build-borralho.cjs. */
const {Tela}=require('./escultor.cjs'),B=require('./boneco.cjs'),{chave}=require('./piratas.cjs'),{Talhe}=require('./talhe.cjs');
const {TINTA,soma,tira,norma,dot,mist,u01,suave,grampo,vista,passo,dobra,esqueleto}=B;
const {sin,cos,PI,min,max,abs,hypot,round:R,floor:F,sqrt,sign,atan2}=Math;
const LARG=208,ALT=190,CX=104,PE=146;
const C={
 lava:['#2b0616','#5e0b1d','#97131f','#d0211c','#f2541a','#fd9322','#ffce45','#fff5b8'],
 cinza:['#17131e','#2b2632','#433b47','#5f545d','#806f74','#a89693'],
 boca:['#1c0726','#451058','#7b2786'],dente:['#d9b98a','#fff6dc'],
 olho:['#2c5a10','#9ddb2c','#e0ff5e','#ffffff'],fumo:['#4a4350','#6d6470','#958a94'],
};
/* De lado ele fica em três quartos: o peito e a cara aparecem inteiros. */
const olhar=(dir,cx=CX,pe=PE)=>dir==='side'?{dir,lado:true,costas:false,frente:false,la:[.865,.5,0],p:([f,l,u])=>[cx-f*.86-l*.5,pe-u-l*.2+f*.2],z:([f,l])=>f*.5-l*.86}:{...vista(dir,cx,pe,.4),la:[0,1,0]};
/* ═══ Poses ═══ */
const CORPO={quadril:28,tronco:29,pescoco:11,ombro:25,abre:10,coxa:13,canela:13,braco:20,ante:20,joelho:.6};
/* b sobe e desce o quadril · inc curva o tronco · mãos a partir do peito · fogo é o tamanho das chamas. */
const G={b:-2,f:-3,inc:.2,gira:0,ql:0,peD:[-2,-19,0,0],peE:[4,19,0,0],maoD:[13,-37,-13],maoE:[10,36,-23],cotD:[-.5,-1,.35],cotE:[-.5,1,.2],pende:.62,cab:[6,0,6],th:0,boca:.3,olho:1,bravo:.8,fogo:1,coroa:1,frio:0,garra:0};
function pose(est,i){
 if(est==='idle'){const a=i/8*PI*2;return {...G,b:-2+sin(a)*1.4,inc:.2+sin(a)*.03,maoE:[10,36,-23+sin(a+.6)*2.4],maoD:[13,-37,-13-sin(a)*2.4],cab:[6,sin(a)*.8,6+sin(a+.8)*1.1],boca:.3+.08*sin(a)}}
 if(est==='walk'){ // anda gingando, com os braços pesados balançando
  const ph=i/8,a=ph*PI*2,e=passo(ph,11,7),d=passo(ph+.5,11,7),q=sin(a*2+.5);
  return {...G,b:-3+q*2,inc:.3,gira:-.24*cos(a),ql:sin(a)*3.4,peE:[e.f+2,17,e.u,e.ponta*.5],peD:[d.f+2,-17,d.u,d.ponta*.5],maoE:[10-cos(a)*9,35,-19+abs(cos(a))*5],maoD:[12+cos(a)*9,-36,-15+abs(cos(a))*5],cab:[7,-sin(a)*2,5-q],boca:.34+.1*sin(a*2)};
 }
 if(est==='chicote'){ // 0-3 puxa o braço · 4 arremessa a mão · 5-7 braço esticado (o jogo desenha) · 8 volta
  const arma={...G,b:-4,inc:.22,gira:.75,maoD:[-18,-30,2],cotD:[-.4,-1,.4],maoE:[18,24,-14],peD:[-9,-17,0,0],peE:[10,17,0,0],cab:[11,-2,6],bravo:1,boca:.3},vai={...G,b:-6,inc:.66,gira:-.6,maoD:[34,-15,-3],cotD:[0,-1,.2],maoE:[-10,33,-16],peD:[-12,-16,0,.4],peE:[11,17,0,0],cab:[12,1,4],bravo:1,boca:.85,fogo:1.15};
  const p=chave([[0,G],[2.4,arma],[3.4,{...arma,gira:.9,maoD:[-22,-30,5]}],[4.2,vai],[7,{...vai,b:-5,boca:.6}],[8.6,G]],i);p.solta=i>=4&&i<8;return p;
 }
 if(est==='sopro'){ // 0-3 enche o peito · 4-8 fornalha aberta · 9 fecha
  const s=i%2?1:-1,puxa={...G,b:1,f:-7,inc:-.08,maoD:[-6,-37,-16],maoE:[-6,37,-16],cab:[7,0,9],th:.4,boca:.3,bravo:1,incha:1,fogo:.6},solta={...G,b:-6,f:-5,inc:.74,maoD:[-14,-35,-16],maoE:[-14,35,-16],cotD:[-.6,-1,.3],cotE:[-.6,1,.3],peD:[-9,-18,0,0],peE:[8,18,0,0],cab:[14,0,4],th:-.12,boca:1,bravo:1,fogo:1.3};
  return {...chave([[0,G],[3,puxa],[4,solta],[8,solta],[9.8,G]],i),treme:i>3&&i<9?s*.8:0};
 }
 if(est==='chuva'){ // agarra o próprio fogo da cabeça e joga para o alto: fica careca até nascer de novo
  const pega={...G,b:-8,inc:.5,maoD:[12,-16,27],maoE:[12,16,27],cotD:[.1,-1,.1],cotE:[.1,1,.1],cab:[9,0,2],th:-.2,bravo:1,coroa:.8},joga={...G,b:4,f:-2,inc:-.1,maoD:[-2,-25,36],maoE:[-2,25,36],cotD:[-.2,-1,.2],cotE:[-.2,1,.2],cab:[8,0,8],th:.5,boca:.9,garra:1};
  const p=chave([[0,G],[2.4,pega],[3.6,{...pega,b:-10,coroa:.7}],[4.8,joga],[7,{...joga,b:2,maoD:[0,-31,26],maoE:[0,31,26],boca:.5}],[9.8,{...G,cab:[10,0,7]}]],i);p.coroa=i<4?[1,1.05,1,.9][i]:i<8?0:(i-7)*.36;p.olho=i>5&&i<9?2:1;return p;
 }
 if(est==='cospe'){ // estufa as bochechas e cospe
  const enche={...G,b:0,inc:.06,maoD:[2,-31,-18],maoE:[2,31,-18],cab:[7,0,8],th:.25,boca:0,bochecha:1,bravo:.2,olho:2},fora={...G,b:-7,inc:.7,maoD:[-10,-34,-18],maoE:[-10,34,-18],cab:[14,0,4],th:-.1,boca:.9,bico:1,bravo:.9};
  return chave([[0,G],[2.2,enche],[3.4,{...enche,b:1,bochecha:1.35}],[4.2,fora],[5.6,{...fora,boca:.6}],[7.6,G]],i);
 }
 if(est==='palma'){ // abre os braços, que nem abraço, e bate palma
  const abre={...G,b:2,inc:.02,maoD:[8,-41,6],maoE:[8,41,6],cotD:[-.6,-1,-.2],cotE:[-.6,1,-.2],garra:1,cab:[9,0,7],th:.2,boca:.6,bravo:.2,peD:[-4,-18,0,0],peE:[6,18,0,0]},bate={...G,b:-8,inc:.6,maoD:[25,-6,-4],maoE:[25,6,-4],cotD:[.1,-1,.4],cotE:[.1,1,.4],cab:[11,0,5],boca:.95,bravo:1,fogo:1.35,peD:[-8,-18,0,0],peE:[9,18,0,0]};
  return {...chave([[0,G],[3,abre],[4.4,{...abre,maoD:[2,-42,10],maoE:[2,42,10]}],[5.2,bate],[7,{...bate,b:-7,boca:.7}],[8.8,G]],i),treme:i===5?1:i===6?-1:0};
 }
 if(est==='urro'){const s=i%2?1:-1,ar={...G,b:3,f:-3,inc:-.04,maoD:[0,-37,20],maoE:[0,37,20],cotD:[-.3,-1,-.2],cotE:[-.3,1,-.2],garra:1,cab:[8,0,8],th:.45,boca:1,bravo:1,fogo:1.5,coroa:1.15,peD:[-4,-19,0,0],peE:[5,19,0,0]};
  return {...chave([[0,G],[2.4,{...G,b:-10,inc:.8,maoD:[12,-24,-20],maoE:[12,24,-20],cab:[11,0,1],th:-.4,bravo:1,fogo:.5}],[4,ar],[8,ar],[9.7,G]],i),treme:i>3&&i<9?s:0}}
 if(est==='apagado'){ // esfriou: 0-5 treme de frio, feito pedra · 6-9 pega fogo de novo
  const a=i/6*PI*2,f={...G,b:-9+sin(a)*.8,inc:.66,maoD:[14,-28,-24],maoE:[14,28,-24],cab:[11,0,1+cos(a)*.8],th:-.3,boca:.1,bravo:0,olho:.3,fogo:0,coroa:0,frio:1,fumo:1};
  if(i<6)return {...f,treme:i%2?1:0};return {...chave([[6,f],[8.4,{...G,b:1,inc:.16,cab:[9,0,8],th:.2,boca:.7}],[9.8,G]],i),frio:[.72,.4,.12,0][i-6],fogo:[.3,.8,1.2,1.05][i-6],coroa:[.3,.7,1.1,1][i-6],olho:i>6?1:.3,fumo:0};
 }
 if(est==='derrete'){const p=chave([[0,G],[2.4,{...G,b:1,inc:.16,maoD:[4,-34,-12],maoE:[4,34,-12],cab:[9,0,7],boca:.7,bravo:0}],[9,{...G,b:-6,inc:.5,maoD:[8,-20,-26],maoE:[8,20,-26],boca:.4,bravo:0}]],i);return {...p,cai:suave(u01((i-1.4)/6.4))}}
 if(est==='reforma'){const alto={...G,b:4,f:-2,inc:-.06,maoD:[0,-34,24],maoE:[0,34,24],cotD:[-.3,-1,-.2],cotE:[-.3,1,-.2],garra:1,cab:[8,0,8],th:.4,boca:1,bravo:.8,fogo:1.4};return {...chave([[0,alto],[6.4,alto],[9.4,G]],i),cai:1-suave(u01((i-.6)/4.2))}}
 // morte: abre os braços pedindo um último abraço, vira estátua e desmorona
 const quer={...G,b:-3,inc:.2,maoD:[15,-46,13],maoE:[15,46,13],cotD:[-.2,-.35,-1],cotE:[-.2,.35,-1],garra:.8,cab:[10,0,7],th:.16,boca:.5,bravo:0,olho:1};
 return {...chave([[0,{...G,b:0,inc:-.05,maoD:[-4,-36,-10],maoE:[-4,36,-10],cab:[8,0,8],th:.4,boca:1}],[2.6,{...G,b:-8,inc:.56,boca:.5,bravo:0}],[5,quer],[13,quer]],i),frio:u01((i-4.4)/3.2),fogo:max(0,1-i/6.4),coroa:max(0,1-i/6.4),olho:i>6?.3:1,fumo:i>6&&i<10,quebra:u01((i-8)/4.6)};
}
/* Slime: a, h = largura e altura · pé fora do chão fica por conta do jogo. */
function gosma(est,i){
 const a=i/8*PI*2;
 if(est==='gelada')return {h:.94,frio:1,fogo:0,boca:.1,olho:.3,bravo:0};
 if(est==='slime')return {a:1+.07*sin(a),h:1-.09*sin(a),inc:.1+.06*cos(a),boca:.2,bravo:.4};
 if(est==='pula')return [{a:1.16,h:.8,boca:.1,bravo:1},{a:1.32,h:.6,boca:0,bravo:1,inc:.1},{a:.8,h:1.42,boca:.8,inc:.26},{a:.86,h:1.24,boca:1,inc:.2},{a:.96,h:1.06,boca:1,inc:.04},{a:.86,h:1.26,boca:.9,inc:-.1,fogo:1.3},{a:1.46,h:.5,boca:.7,bravo:0,olho:2},{a:.92,h:1.12,boca:.4}][i];
 if(est==='rola')return {a:.9+.03*(i%2),h:.8,comp:1.42,inc:.2,boca:1,bravo:.7,vento:1,fogo:1.25};
 // abraço: 0-1 agacha · 2-3 voa de boca aberta · 4-7 engoliu, todo feliz
 return [{a:1.2,h:.74,boca:0,olho:2},{a:1.34,h:.6,boca:0,olho:2},{a:.92,h:1.36,boca:1.5,inc:.3,bravo:0},{a:1,h:1.24,boca:1.6,inc:.1,bravo:0},{a:1.2,h:1.06,boca:0,olho:3},{a:1.08,h:1.2,boca:0,olho:3},{a:1.22,h:1.04,boca:0,olho:3},{a:1.12,h:1.16,boca:0,olho:3}][i];
}
/* ═══ Matérias ═══ */
const sorte=(x,y,s=0)=>{const n=sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-F(n)};
function caco(a,b){let p=9,q=9,id=0;const X=F(a),Y=F(b);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const u=X+i,w=Y+j,d=hypot(u+.15+sorte(u,w)*.7-a,w+.15+sorte(u,w,1)*.7-b);if(d<p){q=p;p=d;id=sorte(u,w,2)}else if(d<q)q=d}return [q-p,id]}
const frieza=(frio,x,y,sem)=>{if(frio<=0)return 0;if(frio>=1)return 1;const g=caco(x/9+sem*1.7+20,y/8+sem*2.3+20);return g[1]<frio*1.15?g[0]<.12?2:1:0};
/* Lava: `base` é o calor da peça (0 vermelho-escuro, 1 quase branco) e `calor` soma ao longo dela, de `emin` até `ate`.
   `sobre` pinta detalhes (rosto, coração) nas coordenadas da pele. Fria, a mesma peça vira pedra. */
const lava=({base=.3,amp=.6,calor=0,ate=0,emin=0,frio=0,sem=0,veio=0,vb=1,sobre=null}={})=>{
 const quente=a=>calor*(ate?u01((a-emin)/ate):1);
 return {cs:C.lava,linha:frio>.5?C.cinza[0]:C.lava[0],dobra:frio>.5?C.cinza[1]:C.lava[1],sombra:.17,chao:.05,
  det:({v,a})=>base+(v-.5)*amp+quente(a),
  pinta:({a,b,tom,v,x,y})=>{
   const f=frieza(frio,x,y,sem);if(f===2)return C.lava[4];const cru=.5+(v-base-quente(a))/amp,d=sobre?.(a,b,tom,f,cru);if(d)return d;
   if(!f)return null;if(veio){const n=caco(a*veio+sem*5.1+30,b*veio*vb*1.1+sem*3.3+30);if(n[0]<.07)return n[1]>.5?C.lava[2]:C.cinza[0]}
   return C.cinza[grampo(cru*6.1,5)];
  }};
};
/* Pedra solta do entulho. */
const pedra=(esc=1.2,sem=0)=>({cs:C.cinza,linha:C.cinza[0],dobra:C.cinza[0],sombra:.18,pinta:({a,b})=>caco(a*esc+sem*7.3+20,b*esc+sem*3.1+20)[0]<.07?C.lava[sem%2?3:1]:null});
/* Labareda: sai vermelha do corpo, engorda, afina e termina num gancho amarelo que balança. */
const FOGO=(L,q=0)=>({cs:C.lava,linha:C.lava[0],dobra:C.lava[1],sombra:.05,chao:0,det:({v,a})=>.27+q+u01(a/L)**1.15*.56+(v-.5)*.3});
function mecha(t,g,p,d,L,r,fs,{curva=1,s=0,dz=0,k=2.4,q=0,folha=false}={}){
 if(L<3)return;const la=t.v.la,n=norma(d),x=dot(n,la),z=n[2],o=soma(n,la,-x);o[2]=0;s=s||sign(x)||1;const l=L*(1+.1*sin(fs*PI*2)),N=11,pts=[];let m=p;
 for(let i=0;i<=N;i++){
  const u=i/N,w=u>.52?(u-.52)/.48:0,f=curva*s*(-.5*sin(u*PI)+2.5*w**1.6)+.3*u*sin(fs*PI*2-u*4.6),ca=cos(f),sa=sin(f);
  pts.push([m,max(.55,r*(1-u)**.95*(1+.5*sin(u*PI*.85))*(folha?min(1,.3+u*2.6):1))]);m=soma(m,soma(soma(o,la,x*ca+z*sa),[0,0,1],z*ca-x*sa),l/N);
 }
 t.membro(g,pts,FOGO(l,q),{k,dz});
}
/* ═══ Cara ═══ Pintada na pele da cabeça: a = volta em torno dela (0 é a frente), b = altura de -1 a 1. */
const PELE=s=>[atan2(s[1],s[0]),s[2]];
function rosto({boca=.3,olho=1,bravo=.8,frio=0,bico=0,ex=18,ey=15,alta=0,fala=9.4,limpo=0}={}){
 const D=frio>.5?[C.cinza[0],'#241c2c','#3a2a3c']:C.boca,W=bico?5:14.6;
 return (a,b,tom,f,cru)=>{
  if(abs(a)>1.75)return null;const X=a*ex*sqrt(max(.3,1-b*b*.9)),Y=b*ey-alta,x=abs(X),ouro=i=>f?C.cinza[grampo(cru*6.1+.7,5)]:C.lava[max(0,min(7,i))];
  // Boca enorme, com os cantos subindo.
  const h=(3.6+boca*fala)*(bico?1.1:1),yc=X/W,topo=(bico?-3.4:-2.6)+yc*yc*(bico?0:4.4)-boca*1.2,fundo=topo-h*sqrt(max(0,1-yc*yc))**(1.1+boca*.7);
  if(x<W+1.2&&Y<=topo+1&&Y>=fundo-1){
   if(x>=W||Y>topo-.9||Y<fundo+.9)return D[0];
   const d=topo-Y,e=Y-fundo;for(const [q,w,l,cima] of bico?[]:[[10,1.9,4.6,1],[4.2,1.5,3.2,1],[7,1.6,3.4,0]]){const m=min(l,h*.62);if(cima?d<m+.9&&abs(x-q)<w*(1-(d-.9)/m*.75):boca>.12&&e<m+.9&&abs(x-q)<w*(1-(e-.9)/m*.75))return f?C.cinza[4]:C.dente[X<0||d<1.8?1:cima?1:1]}
   return e<h*.34&&x<W*.52&&h>6?D[2]:D[1];
  }
  // Olhos sob uma sobrancelha grossa e escura. `bravo` inclina: 1 é raiva, abaixo de 0 é pena.
  const c=7.3,e=(x-c)/5.4,teto=6.2+e*bravo*2.3-(olho===2?-1.4:0),q=e*e;
  if(olho===3){const y=3.4-q*3.4;if(q<1.1&&abs(Y-y)<1.15)return D[0]}
  else if(e>-1.3&&e<1.25){
   if(Y>teto-1&&Y<teto+1.7-abs(e)*.4)return f?C.cinza[0]:D[0];
   const chao=2.6-(olho===2?5:4.3)*sqrt(max(0,1-q));if(q<1&&Y<=teto-1&&Y>chao){
    if(Y<chao+.95||q>.9)return D[0];if(olho<.6)return Y>teto-2.6?C.olho[f?0:1]:D[0];
    const pu=(x-c+(olho===2?0:1.3))*sign(X)+(olho===2?0:0),px=abs(x-c+1.1),py=abs(Y-(teto-1+chao)/2);if(olho===2?hypot(x-c,Y-1.6)<1.5:px<1.15&&py<3.2)return D[0];
    if(f)return C.olho[0];if(X<0?x>c+.8&&x<c+2.6&&Y>teto-2.9:x<c-1.9&&x>c-3.6&&Y>teto-4||olho===2&&Y>3.6)return C.olho[3];void pu;return Y<chao+2.2||q>.62?C.olho[1]:C.olho[2]}
  }
  // Máscara dourada em volta, com a beirada em labareda.
  if(limpo)return null;const borda=10.6+1.6*sin(X*.9+.6)-x*.1;if(x<16.4-max(0,-Y-6)*.7&&Y<borda&&Y>-11.5){const beira=x>14.2||Y>borda-1.7||Y<-10;return ouro(tom+(beira?1:2))}
  return null;
 };
}
/* Coração de brasa no meio do peito, desenhado ponto a ponto. `k` é o calor: 0 apagado, 1 aceso, 2 no pulso. */
const CORACAO=['..##...##..','.####.####.','###########','###########','###########','.#########.','..#######..','...#####...','....###....','.....#.....'],MEIO=['.##.##.','#######','#######','#######','#######','.#####.','.#####.','..###..','..###..','...#...'];
function coracao(t,q,x,y,k,lado){
 const M=lado?MEIO:CORACAO,w=M[0].length,tem=(i,j)=>M[j]?.[i]==='#',X=x-(w>>1),Y=y-4,z=t.Z[y*t.w+x],poe=(i,j,c)=>{const e=(Y+j)*t.w+X+i;if(t.Z[e]>-1e5&&t.Z[e]<z+5)q.ponto(X+i,Y+j,c)};
 for(let j=-1;j<=M.length;j++)for(let i=-1;i<=w;i++){
  if(!tem(i,j)){if(tem(i-1,j)||tem(i+1,j)||tem(i,j-1)||tem(i,j+1))poe(i,j,k?C.lava[1]:C.cinza[0]);continue}
  let d=1;while(d<4&&[[d,0],[-d,0],[0,d],[0,-d]].every(([a,b])=>tem(i+a,j+b)))d++;
  poe(i,j,k?C.lava[min(7,3+d+k)]:d>2?C.lava[2]:C.cinza[1]);
 }
}
/* ═══ Corpo ═══ */
const RITMO={idle:8,walk:8,chicote:9,sopro:10,chuva:10,cospe:8,palma:9,urro:10,apagado:10,derrete:10,reforma:10,morte:14,slime:8,pula:8,rola:4,abraca:8,gelada:1},GOSMA=['slime','pula','rola','abraca','gelada'];
function bruto(dir,est,i){
 const v=olhar(dir),o=pose(est,i),J=esqueleto(CORPO,o),t=new Talhe(LARG,ALT,v),pontos={},{dir:D,esq:E}=J.lados,s0=sin(o.inc),c0=cos(o.inc),fr=o.frio||0,fs=i/(RITMO[est]||8),fg=o.fogo,ic=1+(o.incha||0)*.16,X=v.lado?-1:v.costas?-1:1;if(o.treme)t.o[0]+=o.treme;
 const tron=(k,f,l,u=0)=>{const p=mist(J.quadril,J.peito,k);return [p[0]+f*c0+u*s0,p[1]+l*cos(o.gira||0),p[2]-f*s0+u*c0]},ex=(f,l,u)=>[f*c0+u*s0,l,-f*s0+u*c0];
 // ── Pernas: coxa fina que se abre no chão como vela derretida.
 for(const [l,pe,n] of [[D,o.peD,'pD'],[E,o.peE,'pE']]){
  const pt=pe[3]||0,p=[pe[0]+(o.f||0),pe[1],pe[2]],z=soma(p,[-1.5,-l.s*1.5,9]),[j]=dobra(l.quadril,z,CORPO.coxa,CORPO.canela,[1,l.s*.7,.1]);
  t.membro('tronco',[[soma(l.quadril,[-1,0,2]),9.4],[mist(l.quadril,j,.6),8.4],[j,7.4],[mist(j,z,.6),7.4],[z,8.4],[soma(p,[0,0,5]),10]],lava({frio:fr,sem:3,veio:.13,vb:8,base:.31,calor:.2,ate:14,emin:16}),{k:6});
  const PO=lava({frio:fr,base:.6,amp:.4,veio:1.6,sem:4});t.massa('tronco',soma(p,[1,l.s*1.6,1.6]),[[15*cos(pt),0,-15*sin(pt)],[0,16.4,0],[3.4*sin(pt),0,3.4]],PO,{k:8});
  for(const [a,r,m] of [[.45,17,6],[-.55,17.6,5.4],[1.3,16.6,5.4],[-1.35,14,5],[2.4,16,5]]){const w=r+1.2*sin(fs*PI*2+a*3);t.massa('tronco',soma(p,[cos(a+.2)*w*.86*cos(pt),l.s*sin(a+.2)*w+l.s*1.6,.8-cos(a)*w*sin(pt)]),[[m,0,0],[0,m,0],[0,0,2.6]],PO,{k:5})}
  for(const [f,x,L,r] of [[3,15,17,3.6],[-4,11,23,4],[-2,17,12,3.2]])mecha(t,'fp'+n,soma(p,[f,l.s*x,2]),[-.05,l.s*.5,1],L*fg,r,fs+f*.13+l.s*.2,{s:l.s,curva:.85,dz:-2});
 }
 // ── Tronco: cintura fina, peito largo e o coração de brasa.
 const TR=lava({frio:fr,veio:1.4,sem:1});
 t.massa('tronco',tron(0,-1,0,-1),[ex(9.6,0,0),[0,12.4,0],ex(0,0,8.6)],TR,{k:6});
 t.massa('tronco',tron(.42,0,0,0),[ex(9.6*ic,0,0),[0,12*ic,0],ex(0,0,12)],TR,{k:8});
 t.massa('tronco',tron(.84,0,0,0),[ex(12.6*ic,0,0),[0,20*ic,0],ex(0,0,13)],TR,{k:7});
 if(!v.costas)t.fim(tron(.72,v.lado?11.6*ic:12*ic,v.lado?-3:0,0),(q,x,y)=>coracao(t,q,x,y,fr>.5?0:sin(fs*PI*4)>.3||o.incha>.5?2:1,v.lado),9);
 for(const [k,l,L,r,z] of v.lado?[[.95,0,19,4.4,1],[.55,0,17,4,1],[.15,0,14,3.6,1]]:[[.88,-11,22,4.8,-1],[.86,11,22,4.8,1],[.6,0,24,5.4,1],[.36,-7,20,4.6,-1],[.34,7,19,4.6,1],[.02,0,21,4.8,-1]])mecha(t,'fc'+k+l,tron(k,v.lado?-9:-12,l,2),[v.lado?-.9:-.12,l*.03,1],L*fg,r,fs+l*.11+k,{s:v.lado?-1:z,dz:v.lado?-1:3-k*3,curva:.9,folha:v.costas});
 // ── Cabeça larga, de queixo solto.
 const cb=J.cabeca,th=o.th||0,ca=cos(th),sa=sin(th),gi=v.lado?.42:0,cg=cos(gi),sg=sin(gi),e=(f,l,u)=>{const a=f*ca-u*sa;return [a*cg+l*sg,l*cg-a*sg,f*sa+u*ca]},bc=o.boca||0,A=[17,21.4,16+bc*3.4],P=(f,l,u)=>soma(cb,e(f,l,u)),bo=o.bochecha||0,cen=P(0,0,-bc*2.6);
 t.membro('tronco',[[tron(.98,1,0,1),11],[P(-3,0,-5),10.6]],lava({frio:fr,base:.25}),{k:4});
 const FA={boca:bc,olho:o.olho,bravo:o.bravo,frio:fr,bico:o.bico||bo>.3,ex:18.2,ey:14.8+bc*3.2,alta:-bc*.6};
 t.massa('cabeca',cen,[e(A[0],0,0),e(0,A[1],0),e(0,0,A[2])],lava({frio:fr,base:.36,sobre:v.costas?null:rosto(FA)}),{k:3,ab:PELE});
 for(const s of [-1,1])t.massa('cabeca',P(-2,s*14.6,-6.6),[e(10,0,0),e(0,8,0),e(0,0,8)],lava({frio:fr,base:.34}),{k:5,dz:-3}); // cantos do maxilar
 if(bo)for(const s of [-1,1])t.massa('cabeca',P(9,s*12.4,-6),[e(8*bo,0,0),e(0,8.4*bo,0),e(0,0,7.6*bo)],lava({frio:fr,base:.6}),{k:4});
 const vis=q=>{const [x,y]=t.leva(q);return [R(x),R(y)]},olhos=v.costas?[]:[-1,1].map(s=>vis(P(A[0]*.9,s*8,2.6)));pontos.boca=t.leva(P(A[0]+1,0,-6-bc*3));
 // Costeletas de fogo dos dois lados do rosto.
 if(!v.costas&&o.coroa>.2)for(const s of v.lado?[-1]:[-1,1])for(const [az,u,L,r,q] of [[1.36,-6,27,4.4,.35],[1.6,3,21,4,.7]])mecha(t,'cos'+s,P(A[0]*cos(az),s*A[1]*sin(az)*.98,u),[0,s*.35,1],L*o.coroa*fg,r,fs+q+s*.1,{s,curva:.75,dz:.4});
 // Cabeleira: cinco labaredas altas na frente, as de trás mais escuras e a nuca coberta.
 if(o.coroa>0){const H=min(1.3,o.coroa*fg);
  for(const [l,f,L,r,c,s] of [[-13.4,-1,32,4.6,.95,.32],[13.6,-1,29,4.6,.95,.6],[-6.6,1,36,5,.9,.5],[7,1,40,5,.9,.08],[.2,2,28,5,.8,.74]])mecha(t,'juba'+l,P(f,l,A[2]*sqrt(max(.06,1-(l/A[1])**2))-6.5),[-.1,l*.03,1],L*H,r,fs+s,{s:l<0?-1:1,curva:c,dz:-abs(l)*.12});
  for(const [l,L,r,s] of [[-14,20,6,.5],[-5,27,7,.22],[5,28,7,.7],[14,19,6,.05]])mecha(t,'jubaz',P(-7,l,7),[-.2,l*.03,1],L*H,r,fs+s,{s:l<0?-1:1,dz:-3,q:-.06});
  if(v.costas)for(const [l,u,L,r,s] of [[-15,-4,27,4.8,.4],[15,-4,28,4.8,.9],[-7.6,-7,34,5.4,.6],[8,-7,33,5.4,.3],[0,-10,37,5.8,.12]])mecha(t,'nuca'+l,P(-14,l,u),[-.04,l*.02,1],L*H,r,fs+s,{s:l<0?-1:1,dz:3-u*.3});
  if(v.lado)for(const [f,u,L,r,s] of [[-13,7,27,4.8,.4],[-15,-1,22,4.6,.75],[-13,-9,17,4,.1]])mecha(t,'nuca'+u,P(f,-6,u),[-.75,0,1],L*H,r,fs+s,{s:-1,curva:.7,dz:-2});
 }
 // ── Braços: ombro redondo, cotovelo para fora e antebraço que esquenta até as garras.
 for(const [l,n] of [[E,'bE'],[D,'bD']]){
  const a=l.ombro,co=l.cotovelo,m=l.mao,dm=norma(tira(m,co)),pe=(o.pende??0)*u01((a[2]-m[2]+1)/12),dd=norma([dm[0]*(1-pe)+pe*.35,dm[1]*(1-pe),dm[2]*(1-pe)-pe]);
  t.membro(n,[[a,9.8],[mist(a,co,.35),8.4],[mist(a,co,.8),7],[co,7],[mist(co,m,.35),8.2],[mist(co,m,.72),8],[m,7]],lava({frio:fr,sem:2,veio:.12,vb:8,calor:.17,ate:22,emin:24}),{k:4});
  for(const [k,L,r,c] of [[-.1,19,4.8,.8],[.35,15,4.2,.8]])mecha(t,n,soma(mist(a,co,k),[-3,l.s*5,3]),[-.2,l.s*.55,1],L*fg,r,fs+k+l.s*.17,{s:l.s,curva:c,dz:-1});
  for(const [k,L,r] of [[0,15,4.2],[.42,12,3.6]])mecha(t,n,soma(mist(co,m,k),[-3,l.s*4,1]),[-.3,l.s*.9,.8],L*fg,r,fs+.4+k+l.s*.1,{s:l.s,curva:.8,dz:-1});
  if(l===D){pontos.mao=t.leva(soma(m,dm,4));if(o.solta){t.membro(n,[[m,7.4],[soma(m,dm,5),7.2]],lava({frio:fr,base:.6}),{k:3});continue}}
  const palma=soma(m,dd,4.4),abre=1+(o.garra||0)*.5,late=v.la;
  t.membro(n,[[m,7],[palma,8.2]],lava({frio:fr,base:.5,calor:.1,ate:6}),{k:3});
  for(const [w,c] of [[-1.5,.84],[-.5,1.04],[.5,1.06],[1.5,.86]]){ // quatro garras compridas
   const r=soma(palma,late,w*4.8),b=soma(soma(r,dd,8.6*c),late,w*3.1*abre),f=soma(soma(b,dd,6.6*c),late,-w*.5*(2-abre)),g='g'+n+w;
   t.membro(g,[[r,3.4],[mist(r,b,.6),3],[b,2.6],[f,1.7],[soma(f,dd,4.4),.5]],lava({frio:fr,base:.48,calor:.4,ate:16,emin:4,amp:.4}),{k:1,dz:1.6+(w+2)*.3});
  }
 }
 const q=t.talha();
 if(fr<.3&&!o.cai)for(const [p,f] of [[E.mao,.1],[D.mao,.55]])for(let n=0;n<2;n++){const k=(fs+f+n/2)%1,[x,y]=v.p(soma(p,[0,n*7-3,-18]));if(y+k*k*26<PE+3){const Q=R(x),Y=R(y+k*k*26);q.caixa(Q,Y,2,3,C.lava[5]);q.ponto(Q,Y,C.lava[7])}}
 // Fagulhas que sobem da cabeleira.
 if(fr<.3&&fg>.4)for(let n=0;n<7;n++){const k=(fs+n*.37)%1,[x,y]=v.p(soma(cb,[0,(sorte(n,3)-.5)*62,-6+sorte(n,7)*22])),Q=R(x+sin(k*6+n)*3),Y=R(y-14-k*30);if(k<.86&&!q.cheio(Q,Y)&&Y>2)q.caixa(Q,Y,k<.5?2:1,k<.5?2:1,C.lava[k<.4?6:5])}
 if(o.fumo)fumaca(q,v.p(soma(cb,[0,0,A[2]])),i);
 q.olhos=olhos;q.pontos=pontos;return o.cai>0?afunda(q,dir,o.cai,i,est):o.quebra>0?desmorona(q,o.quebra):q;
}
/* Fumaça de brasa apagada, em blocos que sobem e somem. */
function fumaca(q,[x,y],i){for(let n=0;n<5;n++){const k=((i/6+n/5)%1),s=n%2?1:-1,X=R(x+s*(3+k*8)+sin(k*7+n)*3),Y=R(y-2-k*30),r=k<.2?2:k<.7?4:3;q.caixa(X,Y,r+1,r,C.fumo[k<.35?0:1]);q.caixa(X,Y-1,r-1,r-1,C.fumo[k<.6?1:2])}}
/* O corpo desce e o slime incha por cima (derrete); de trás para a frente, ele brota (reforma). */
function afunda(q,dir,k,i,est){
 const d=R(k*96),t=new Tela(LARG,ALT);for(let y=0;y<PE+3-d*.0;y++){const Y=y-d;if(Y<0)continue;const fun=1-.62*suave(u01(1-(PE-y)/52))*u01(k*2.4);for(let x=0;x<LARG;x++){const o=R(CX+(x-CX)/fun),e=(Y*LARG+o)*4;if(o>=0&&o<LARG&&q.d[e+3]&&y<PE-1)t.ponto(x,y,[q.d[e],q.d[e+1],q.d[e+2],255])}}
 const s=slime(dir,{k:TAM,a:k<.45?mist(.8,1.22,suave(u01(k/.4))):mist(1.22,1.04,suave(u01((k-.45)/.55))),h:.1+.94*suave(u01((k-.2)/.8))+(est==='reforma'?.1:0),boca:est==='reforma'?1:.3,cara:k>.52?1:0,fogo:u01((k-.4)/.6),bravo:.4},i/10);
 // Sem o contorno preto entre o corpo e a poça: um escorre para dentro do outro.
 const tinta=parseInt(TINTA.slice(1,3),16);if(k<.6)for(let y=0;y<ALT;y++)for(let x=0;x<LARG;x++){const e=(y*LARG+x)*4;if(s.d[e+3]&&s.d[e]===tinta&&t.d[e+3]&&t.d[e]!==tinta)s.ponto(x,y,C.lava[2])}
 t.colar(s);t.olhos=k>.52?s.olhos:[];t.pontos=q.pontos;return t;
}
/* A estátua racha e cai em pedaços até virar um monte de cascalho com uma brasa acesa no meio. */
const ENTULHO=[[0,0,15,9],[-19,2,11,8],[18,1,12,8],[-9,-9,10,8],[9,-8,9,7],[0,-16,8,7],[-31,4,7,5],[31,4,7,5],[-3,5,9,6],[13,6,8,5]];
function desmorona(q,k){
 const t=new Tela(LARG,ALT),alt=max(1,PE-q.limites().t);
 // O monte cresce de baixo para cima, pedra por pedra.
 const M=new Talhe(LARG,ALT,vista('side',CX,PE,.4));let tem=0;
 ENTULHO.forEach(([x,y,r,h],n)=>{const g=suave(u01((k-.22-n*.035)*3.2));if(g<=.05)return;tem=1;M.massa('e'+n,[-x,y*.2,max(2,-y*1.05+h*.7)*g],[[r*g,0,0],[0,r*.9*g,0],[0,0,h*g]],n%3===1?pedra(1,n):lava({frio:1,veio:1.3,sem:n}),{dz:y*.3})});
 if(tem)t.colar(M.talha());
 for(let y=0;y<ALT;y++)for(let x=0;x<LARG;x++){const e=(y*LARG+x)*4;if(!q.d[e+3])continue;const c=caco(x/10,y/10),h=u01((PE-y)/alt),p=u01(k*1.8-h*.35-c[1]*.4);if(p>=.96)continue;const cai=(PE-6-y)*p*p-(p>0?sin(p*PI)*5:0);t.ponto(R(x+(c[1]-.5)*p*46),R(y+cai),[q.d[e],q.d[e+1],q.d[e+2],255])}
 t.contorno(TINTA);t.olhos=[];t.pontos={};return t;
}
/* ═══ Slime ═══ A mesma cara numa gota de lava que pula e escorre. a e h esticam para os lados e para o alto. */
const SLIME=[31,33,27],TAM=.8;
function slime(dir,o,fs=0,{w=LARG,h:hh=ALT,cx=CX,pe=PE,esc=1}={}){
 const v=olhar(dir,cx,pe),t=new Talhe(w,hh,v),fr=o.frio||0,k=(o.k??1)*esc,W=(o.a??1)*k,H=(o.h??1)*k,inc=o.inc||0,A=[SLIME[0]*W*(o.comp||1),SLIME[1]*W,SLIME[2]*H],c=[inc*6+(o.f||0),0,A[2]*.74+(o.u||0)],gi=v.lado?.44:0,cg=cos(gi),sg=sin(gi),ef=[cos(inc),0,-sin(inc)],eu=[sin(inc),0,cos(inc)],e=(f,l,u)=>{const a=f*cg+l*sg,b=l*cg-f*sg;return [ef[0]*a+eu[0]*u,b,ef[2]*a+eu[2]*u]},P=(f,l,u)=>soma(c,e(f*A[0],l*A[1],u*A[2]));
 const mini=esc<.6,FA={boca:o.boca??.3,olho:o.olho??1,bravo:o.bravo??.5,frio:fr,ex:mini?15.5:21,ey:mini?15:18.4,alta:mini?1.6:4.4+(o.boca??.3)*2,fala:mini?8:8.6},cara=o.cara===0||v.costas?null:rosto(FA);
 const brilho=(a,b,tom,f)=>{if(o.cara===0)return b>.86?C.lava[2]:b>.72?C.lava[3]:b>.62?C.lava[4]:null;const d=cara?.(a,b,tom,f,.5);if(d)return d;if(f||mini||v.costas)return null;const m=v.lado?a+.42:a+.86;return hypot(m*1.25,(b-.56)*2.5)<.36?C.lava[6]:hypot((m+.12)*3,(b-.26)*3)<.26?C.lava[5]:null};
 t.massa('gota',c,[e(A[0],0,0),e(0,A[1],0),e(0,0,A[2])],lava({frio:fr,veio:1.25,sem:2,base:.37,sobre:brilho}),{k:6,ab:PELE});
 // Saia de lava esparramada, mais quente na beirada, com bicos que vão e voltam.
 const FUNDO=o.cara===0,BA=lava({frio:fr,base:.5,veio:1.3,sem:5,sobre:FUNDO?(r,u)=>u<0?null:C.lava[r<.5?2:r<.68?3:r<.84?4:5]:null});
 t.massa('gota',[c[0]*.6,0,(o.u||0)+4.4*k],[[A[0]*1.16,0,0],[0,A[1]*1.14,0],[0,0,7*k]],BA,{k:12*k,ab:FUNDO?s=>[hypot(s[0],s[1]),s[2]]:[1,2]});
 for(let i=0;i<7;i++){const a=i/7*PI*2+.5,r=1.05+.1*sin(a*3+fs*PI*2);t.massa('gota',[c[0]*.6+cos(a)*A[0]*r,sin(a)*A[1]*r,(o.u||0)+2.6*k],[[9.4*k,0,0],[0,9.4*k,0],[0,0,4.4*k]],lava({frio:fr,base:.62}),{k:8*k})}
 const fg=(o.fogo??1)*k,ve=o.vento?-1.6:0;
 if(fg>0){for(const [l,f,L,r,s] of [[-.6,-.1,18,5.2,.12],[.62,-.1,17,5.2,.8],[-.3,.05,27,6.4,.3],[.34,.05,25,6.2,.62],[.02,.1,33,7.2,0]])mecha(t,'gota',P(f,l,sqrt(max(.1,1-l*l-f*f))-.24),[-.1-inc+ve,l*.6,1],L*fg,r*k,fs+s,{s:l<0?-1:1,curva:o.vento?.4:.9,dz:1.5*k-abs(l)*3*k,k:3*k});
  for(const [l,L,r,s] of [[-.42,22,6,.5],[.12,27,6.4,.2],[.5,20,6,.7]])mecha(t,'coroaz',P(-.45,l,.62),[-.3-inc+ve,l*.6,1],L*fg,r*k,fs+s,{s:l<0?-1:1,dz:v.costas?1:-3,k:2.4*k,q:-.05})}
 const q=t.talha();q.olhos=cara?[-1,1].map(s=>{const [x,y]=t.leva(P(.9,s*.34,.2));return [R(x),R(y)]}):[];q.pontos={};return q;
}
const quadro=(dir,est,i)=>GOSMA.includes(est)?slime(dir,{k:TAM,...gosma(est,i)},i/RITMO[est]):bruto(dir,est,i);
/* ═══ Peças soltas ═══ */
/* Fogo solto: cada língua é [x, altura, raio, fase, para onde curva]. O miolo é claro e a beirada, vermelha. */
function fogueira(w,h,pe,linguas,fs,{forca=1,solta=0}={}){
 const t=new Tela(w,h),calor=new Float32Array(w*h).fill(-1);
 for(const [x0,L0,r,q,s] of linguas){const f=fs+q,L=L0*forca*(1+.13*sin(f*PI*2));
  for(let y=0;y<=pe;y++){const u=(pe-y)/L;if(u>1)continue;const c=w/2+x0+s*L*.2*max(0,u-.25)**1.6+sin(f*PI*2-u*5.2)*L*.075*u,l=r*sqrt(max(.2,1-(1-min(1,u*3.2))**2*.55))*(1-u)**.72;
   for(let x=max(0,F(c-l));x<=min(w-1,c+l);x++){const d=1-abs(x-c)/(l+.4);if(d<0)continue;const e=y*w+x;calor[e]=max(calor[e],d*(1.08-u*.8)*(.55+min(.45,l/r*.6))+.02)}}}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=calor[y*w+x];if(k>=0&&y<=pe-5*abs((x-w/2)/(w/2))**2.4)t.ponto(x,y,C.lava[k<.1?2:k<.24?3:k<.4?4:k<.6?5:k<.8?6:7])}
 for(let n=0;n<solta;n++){const k=(fs+n/solta)%1,x=R(w/2+sin(n*4.1+k*5)*w*.2),y=R(pe-pe*(.45+k*.5)),m=k<.45?2:1;if(!t.cheio(x,y)&&y>1&&forca>.5)t.caixa(x,y,m,m+1,C.lava[k<.4?6:4])}
 return t.contorno(C.lava[0]);
}
/* Fogo no chão: rastro e poça. */
const fogo=i=>fogueira(36,44,40,[[0,34,8,0,.5],[-7,24,6,.35,-1],[7,26,6,.68,1],[-12,14,4,.15,-1],[12,15,4,.5,1]],i/8,{solta:2});
/* Poça de lava com a beirada fervendo. */
function poca(i){
 const t=new Tela(96,60),q=i/6*PI*2;for(let y=0;y<60;y++)for(let x=0;x<96;x++){const u=(x-47.5)/39,w=(y-29.5)/23.5,a=Math.atan2(w,u),r=hypot(u,w)/(1+.09*sin(a*3+1)+.06*sin(a*5+q)+.03*sin(a*8-q));if(r>1)continue;const c=caco(x/11+sin(q)*.12,y/7+cos(q)*.12),k=r>.93?1:r>.86?3:5.6-r*2+(c[0]<.13?1.6:0)-(c[1]>.62?1.6:0);t.ponto(x,y,C.lava[grampo(k,6)])}
 t.contorno(TINTA);return t;
}
/* Cria: um pingo com cara, que pula atrás do herói. */
function cria(i){const m=[[1,1],[1.14,.84],[1.28,.68],[.82,1.36],[.88,1.24],[.96,1.08],[1.3,.62],[.94,1.1]][i];return slime('side',{a:m[0],h:m[1]*1.12,boca:i>2&&i<6?.9:.35,bravo:.3,fogo:.9},i/8,{w:48,h:52,cx:24,pe:43,esc:.4})}
/* Tufo do cabelo caindo aceso. */
const tufo=i=>{const t=fogueira(44,80,70,[[0,62,11,0,.3],[-6,46,7.6,.4,-1],[6,49,7.6,.7,1]],i/6,{solta:3});t.bola(21.5,66,9,8,(x,y,a,b)=>C.lava[a*a+b*b<.2?7:a*a+b*b<.62?6:5]);return t};
/* Mão do braço elástico, vista de cima: 0-7 voando com os dedos em garra · 8-15 espalmada, presa no chão.
   A direção conta de 45 em 45 graus a partir da direita, no sentido do relógio. */
function mao(i){
 const t=new Talhe(64,64,vista('south',32,34,.74)),a=(i%8)*PI/4,presa=i>7,d=[sin(a),cos(a),0],n=[cos(a),-sin(a),0],P=(k,l,u=0)=>[d[0]*k+n[0]*l,d[1]*k+n[1]*l,u],Q=lava({base:.5,amp:.5}),U=lava({base:.46,calor:.44,ate:15,emin:4,amp:.36});
 t.membro('m',[[P(-13,0),7.4],[P(-6,0,1),8.4]],Q,{k:3});t.massa('m',P(1,0,1),[d.map(q=>q*10),n.map(q=>q*(presa?12:10.6)),[0,0,7]],Q,{k:4});
 for(const [w,c] of presa?[[-1.7,.8],[-.6,1.05],[.6,1.08],[1.7,.84]]:[[-1.35,.86],[-.45,1.05],[.45,1.06],[1.35,.86]]){const o=w*(presa?6:4.6),v=w*(presa?4.6:.8);t.membro('d'+w,[[P(4,o*.72,2),3.8],[P(5+7*c,o*.9+v*.5,presa?1.4:5),3.3],[P(5+13.4*c,o+v,presa?0:1),2.4],[P(5+20*c,o+v*1.25,presa?0:-4),.6]],U,{k:1,dz:1})}
 t.membro('p',[[P(-2,10,2),4],[P(4,presa?17:14.6,1),3.4],[P(9,presa?20:14,0),1]],U,{k:1,dz:1});
 return t.talha();
}
/* Coluna de fogo que estoura do chão: 0-1 nasce · 2-5 arde · 6-7 some. */
const coluna=i=>fogueira(64,120,114,[[0,102,14,0,.3],[-9,74,10,.4,-1],[9,80,10,.7,1],[-17,42,7,.2,-1],[17,46,7,.55,1]],i/4,{forca:[.3,.8,1.02,.96,1,.94,.6,.28][i],solta:4});
/* A segunda metade da vida queima azul: mesma arte, outra rampa. */
const AZUL=['#0a0c34','#131f63','#1a3a9c','#2364d6','#3d9df2','#79d6fb','#bdf4ff','#ffffff'];
function azula(t){const q=new Tela(t.w,t.h),n=h=>parseInt(h.slice(1),16),m=new Map(C.lava.map((c,i)=>[n(c),n(AZUL[i])]));q.d.set(t.d);for(let e=0;e<q.d.length;e+=4){if(!q.d[e+3])continue;const c=m.get(q.d[e]<<16|q.d[e+1]<<8|q.d[e+2]);if(c!==undefined){q.d[e]=c>>16;q.d[e+1]=c>>8&255;q.d[e+2]=c&255}}return q}
module.exports={LARG,ALT,CX,PE,C,AZUL,RITMO,GOSMA,quadro,fogo,poca,cria,tufo,mao,coluna,azula};
