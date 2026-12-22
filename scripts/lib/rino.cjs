/* Quebra-Dunas, mini-chefe da onda 18: um bruto de areia prensada com couraça de rinoceronte, que
   arrasta um martelo feito de obelisco. O corpo é esculpido inteiro em talhe.cjs, com um volume só;
   as poses são pensadas em três eixos (boneco.cjs) e valem para as três vistas do jogo. */
const {Tela}=require('./escultor.cjs'),B=require('./boneco.cjs'),{chave}=require('./piratas.cjs'),{Talhe,cruz,LUZ}=require('./talhe.cjs');
const {TINTA,soma,tira,norma,dot,mist,u01,suave,tr,grampo,vista,passo,dobra,esqueleto}=B;
const {sin,cos,PI,min,max,abs,hypot,round:R,floor:F}=Math;
const LARG=208,ALT=198,CX=104,PE=148,DENTRO='#4a2412';
const C={
 areia:['#4a2412','#80451a','#b87722','#e0a42f','#f6cc50','#ffeb96'],
 pele:['#38160f','#5e2b16','#8f501d','#c07f26','#e4ab35','#f8d25c','#ffeea0'],
 ventre:['#4a2416','#7a4726','#b07f3f','#d6ae62','#efd592','#fff2c8'],
 couro:['#231015','#40201c','#633322','#87502b','#a96f36','#c99148','#e6b968'],
 bloco:['#12101c','#1f1d2d','#30303f','#454657','#5f6174','#8587a0','#b4b7c8'],
 azul:['#0a3b45','#12707c','#22b3b0','#7ff0dc','#e2fff4'],
 pano:['#061b2c','#0b3247','#125068','#1c7788','#38a5ab','#7fdcd2'],
 chifre:['#3a2219','#6f4c33','#a88860','#d5bd8e','#f1e3bb','#fffbe8'],
 unha:['#2b1a16','#5a4030','#9a7f5e','#d8c494'],
 cabo:['#1d0d0a','#3a1f13','#633a1e','#93602f','#bf8b4a'],ouro:['#4f2c0a','#8f5a14','#d09a2a','#f7d45a','#fff6c0'],
 boca:['#22080a','#5a1a18','#a34432'],
};
/* ═══ Poses ═══ */
const CORPO={quadril:32,tronco:31,pescoco:0,ombro:28,abre:11.6,coxa:14,canela:14,braco:19,ante:20,joelho:.45};
/* b sobe e desce o quadril · inc curva o tronco · mãos contadas a partir do peito · md aponta o bloco. */
const G={b:-2,f:-6,inc:.56,gira:0,ql:0,peD:[-3,-14,0,0],peE:[7,14,0,0],maoD:[15,-31,-23],maoE:[5,33,-31],cab:[10,0,5],th:-.1,boca:0,ore:0,pano:0,rabo:0,md:[.44,.1,-.9],mk:.55,raiva:0,quente:0,monte:0,des:0};
/* Segura o cabo com as duas mãos: a esquerda corre atrás da direita. */
const duas=(p,k=-10)=>{const d=norma(p.md);return {...p,duas:1,maoE:soma(p.maoD,d,k)}};
function pose(est,i){
 if(est==='idle'){const a=i/8*PI*2;return {...G,b:-2+sin(a)*1.2,inc:.56+sin(a)*.03,maoE:[5,33,-31+sin(a+.6)*1.6],maoD:[15,-31,-23-sin(a)*1.2],cab:[10,0,5+sin(a+.8)*1.1],pano:sin(a)*1.6,rabo:sin(a*2)*2,ore:i===3?.6:0,boca:i>5?.12:0}}
 if(est==='walk'){ // passo pesado, com o martelo na mão feito mala de ferramentas
  const ph=i/8,a=ph*PI*2,e=passo(ph,11,7),d=passo(ph+.5,11,7),q=sin(a*2+.5);return {...G,b:-3+q*1.9,inc:.64,gira:-.24*cos(a),ql:sin(a)*2.8,peE:[e.f+2,12,e.u,e.ponta],peD:[d.f+2,-12,d.u,d.ponta],maoE:[8-cos(a)*13,31,-29+abs(cos(a))*4],maoD:[10+cos(a)*7,-31,-19+q],md:[.24+cos(a)*.25,.08,-.94],cab:[10,-sin(a)*1.6,4-q],pano:cos(a)*3.4,rabo:sin(a)*3};
 }
 if(est==='mira'){ // abaixa o chifre, apoia o punho e raspa o chão com o pé
  const e=min(1,i/2),l=i<2?0:((i-2)%3)/2;return {...G,b:-2-8*e,f:-6-3*e,inc:.56+.42*e,maoD:[mist(15,-15,e),-27,mist(-23,-14,e)],maoE:[mist(5,17,e),27,mist(-31,-26,e)],cotD:[-.6,-.7,.4],md:[mist(.42,-1,e),-.12,mist(-.9,-.12,e)],mk:mist(.5,.8,e),cab:[10+e*4,0,5-e*4],th:-.1-.36*e,ore:e,raiva:1,boca:i%3===1?.3:0,peE:[9,13,0,0],peD:[i<2?-3:7-l*22,-13,i<2?0:l===.5?0:l?1:5,i<2?0:l*.5],rabo:i%2?4:-4,quente:e*(i>3?1:0),pano:-2};
 }
 if(est==='corre'){ // investida: chifre na frente, martelo arrastado
  const ph=i/8,a=ph*PI*2,e=passo(ph,18,12),d=passo(ph+.5,18,12),q=sin(a*2+.6);return {...G,b:-7+q*2.8,f:-10,inc:1.06+q*.04,gira:-.26*cos(a),peE:[e.f-2,10,e.u,e.ponta*1.2],peD:[d.f-2,-10,d.u,d.ponta*1.2],maoD:[-18,-27,-9+q],maoE:[2-cos(a)*13,28,-22+abs(cos(a))*5],cotD:[-.6,-.7,.4],cotE:[-.7,.6,.3],md:[-1,-.1,-.16],mk:.84,cab:[13,0,1+q],th:-.44,ore:1.2,raiva:1,boca:.2,quente:1,pano:-6,rabo:q*3,vento:1};
 }
 if(est==='chifra'){ // acertou: joga a cabeça para cima
  const tras={maoD:[-10,-31,-14],md:[-.9,-.15,-.42],mk:.8,cotD:[-.6,-.7,.2]},alto={...G,...tras,b:2,f:-4,inc:.18,maoE:[-2,35,-18],cab:[9,0,9],th:.72,ore:1,quente:1,boca:.8,peD:[-9,-13,0,0],peE:[8,14,0,0],pano:4};
  return {...chave([[0,{...G,...tras,b:-9,f:-10,inc:1.06,maoE:[6,28,-26],cab:[13,0,0],th:-.5,ore:1,quente:1,peD:[-15,-12,0,.4],peE:[8,14,0,0]}],[2,alto],[4,{...alto,th:.8,boca:.95}],[7.6,G]],i),raiva:1};
 }
 if(est==='martelo'){ // 0-6 ergue com as duas mãos · 7-8 desce · 9-11 martelo no chão · 12-13 volta
  const alto={...G,b:3,f:-3,inc:-.02,gira:.12,maoD:[-3,-5,28],md:[-.7,0,.7],cotD:[.3,-1,0],cotE:[.3,1,0],mk:.86,cab:[9,0,4],th:.28,boca:.7,ore:.6,raiva:1,peD:[-8,-14,0,0],peE:[9,14,0,0],pano:2,luz:1},chao={...G,b:-10,f:-10,inc:.92,maoD:[22,-4,-21],md:[.86,.02,-.5],mk:.62,cab:[10,3,6],th:-.2,boca:.8,ore:.8,raiva:1,peD:[-14,-13,0,.4],peE:[10,14,0,0],pano:-3,luz:1};
  const p=chave([[0,duas({...G,maoD:[14,-20,-20]})],[3,duas({...G,b:-3,inc:.4,gira:.5,maoD:[6,-16,2],md:[-.9,-.2,.4],mk:.8,peD:[-8,-14,0,0],peE:[8,14,0,0],raiva:1})],[5,duas(alto)],[6.5,duas({...alto,inc:-.1,maoD:[-6,-5,28],md:[-.88,0,.48]})],[7.3,duas({...alto,b:-3,f:-6,inc:.46,maoD:[18,-5,20],md:[.66,0,.76],cab:[10,0,4],th:0})],[8.2,duas(chao)],[11,duas({...chao,luz:.4})],[13.6,duas({...G,maoD:[14,-20,-20]})]],i);
  if(i===7)p.arco=[-.95,.5];if(i===8)p.arco=[.1,1.62];return p;
 }
 if(est==='gira'){ // o código roda as direções; aqui o martelo fica esticado à frente
  const q=i%2?1:-1;if(i<3)return duas({...chave([[0,{...G,maoD:[14,-20,-20]}],[2.4,{...G,b:-6,inc:.42,gira:1,maoD:[-8,-20,-12],md:[-1,-.35,-.05],mk:.8,peD:[-7,-14,0,0],peE:[9,14,0,0],raiva:1,cab:[9,-3,4]}]],i)});
  return duas({...G,b:-4+q*.8,f:-3,inc:.2,gira:-.3,maoD:[22,-3,-12],md:[1,.02,.06],mk:.84,cab:[7,0,6],th:.05,boca:.5,raiva:1,ore:1,peD:[-6,-14,0,0],peE:[6,14,0,0],pano:q*6,luz:1});
 }
 if(est==='joga'){ // roda o corpo e solta o martelo no quadro 6
  const arma={...G,b:-5,inc:.34,gira:.7,maoD:[-14,-26,4],md:[-.8,-.5,.5],mk:.84,cotD:[-.3,-1,.3],maoE:[20,20,-14],peD:[-10,-14,0,0],peE:[11,14,0,0],cab:[10,-3,5],raiva:1,boca:.4},solta={...G,b:-7,inc:.74,gira:-.55,maoD:[27,-16,-6],maoE:[-8,30,-20],peD:[-14,-13,0,.5],peE:[11,14,0,0],cab:[12,1,4],th:-.1,boca:.9,raiva:1,ore:1};
  const p=chave([[0,G],[3,arma],[4.6,{...arma,b:-6,gira:.8,maoD:[-16,-26,8],luz:1}],[6,solta],[8,{...solta,gira:-.6,maoD:[24,-14,-18],boca:.6}],[11.6,{...G,maoD:[14,-28,-22]}]],i);p.sem=i>=6;return p;
 }
 if(est==='espera'){const a=i/6*PI*2;return {...G,b:-3+sin(a),maoD:[13,-37,-9+sin(a+.4)*2],cotD:[-.5,-.4,-1],maoE:[5,33,-31],cab:[11,-1,5],sem:1,palma:1,raiva:1,pano:sin(a),ore:i%3===1?.5:0}}
 if(est==='pega')return chave([[0,{...G,b:-4,inc:.36,gira:.6,maoD:[4,-31,4],md:[-.6,-.6,.4],mk:.8,peD:[-10,-14,0,0],raiva:1}],[1.2,{...G,b:-6,inc:.32,gira:.9,maoD:[-8,-30,0],md:[-.9,-.3,.4],mk:.8,peD:[-11,-14,0,0],raiva:1}],[3.6,G]],i);
 if(est==='pisa'){ // levanta a perna, o peso cai e a areia responde
  const ar={...G,b:2,inc:.2,ql:4,gira:.3,peD:[8,-14,20,-.3],peE:[1,11,0,0],maoD:[-4,-35,-10],md:[-.5,-.4,-.75],maoE:[0,36,-12],cab:[9,0,7],th:.15,boca:.6,raiva:1},chao={...G,b:-10,inc:.66,peD:[11,-16,0,0],peE:[-4,13,0,0],maoD:[-2,-35,-14],md:[-.6,-.4,-.4],maoE:[10,33,-26],cab:[11,0,4],th:-.3,boca:.9,raiva:1,ore:1};
  return chave([[0,G],[3,ar],[4.4,{...ar,b:3,peD:[9,-14,24,-.3]}],[5.4,chao],[7,{...chao,b:-9,boca:.5}],[9.6,G]],i);
 }
 if(est==='tonto'){const a=i/6*PI*2;return {...G,b:-8+sin(a*2)*.9,inc:.6,ql:sin(a)*3.4,peD:[-7,-15,0,0],peE:[8,15,0,0],maoD:[17,-29,-17],md:[.5,.24,-.85],mk:.62,maoE:[8+cos(a)*3,31,-30],cab:[11,sin(a)*5,1+cos(a*2)],th:-.3,boca:.4,ore:1.3,tonto:1,pano:sin(a)*2}}
 if(est==='urro'){const s=i%2?1:-1,ar={...G,b:3,f:-3,inc:.02,maoD:[0,-34,17],md:[-.2,-.35,.9],mk:.84,maoE:[0,37,8],palma:1,cotD:[-.2,-1,-.4],cotE:[-.2,1,-.4],peD:[-4,-15,0,0],peE:[4,15,0,0],cab:[9,0,7],th:.55,boca:1,ore:1,raiva:1,quente:1,luz:1},p=chave([[0,G],[2.4,{...G,b:-8,inc:.78,maoD:[12,-26,-18],maoE:[12,28,-24],cab:[11,0,2],th:-.4,raiva:1}],[4.4,ar],[7.6,{...ar,th:.62}],[9.6,G]],i);return {...p,treme:i>3&&i<8?s*.7:0}}
 if(est==='some'){ // abre os braços, ri e escorre inteiro
  const ri={...G,b:1,inc:.2,maoD:[2,-33,-6],md:[.1,-.5,-.86],maoE:[2,36,-8],palma:1,cab:[9,0,7],th:.3,boca:.8,raiva:1},p=chave([[0,G],[2,ri],[9,{...ri,b:-2,inc:.28,th:.2,boca:.5}]],i);p.des=u01((i-1.4)/7.6);p.monte=u01((i-1.5)/4)*(1-u01((i-7)/3)*.75);return p;
 }
 if(est==='surge'){ // a duna sobe, vira rinoceronte e já vem com o martelo no alto
  const alto=duas({...G,b:3,f:-3,inc:-.04,gira:.12,maoD:[-4,-5,29],md:[-.74,0,.68],cotD:[.3,-1,0],cotE:[.3,1,0],mk:.86,cab:[9,0,4],th:.3,boca:.8,ore:.6,raiva:1,peD:[-8,-14,0,0],peE:[9,14,0,0],luz:1});
  return {...alto,b:mist(-18,3,u01(i/6)),des:1-u01((i-.4)/6.4),monte:i<3?.5+i*.25:1-u01((i-4)/6)*.8,sobe:1};
 }
 // morte: apoia no martelo, cai de joelhos e volta a ser duna
 const fraco={...G,maoD:[17,-26,-17],md:[.5,.24,-.85],mk:.62},p=chave([[0,{...G,b:0,inc:.05,maoD:[2,-31,-10],maoE:[-2,35,-10],cab:[9,0,8],th:.5,boca:1,ore:1}],[2.6,{...fraco,b:-8,inc:.5,ql:2,maoE:[12,26,-26],peD:[-8,-14,0,0],cab:[11,3,2],th:-.2,boca:.6,ore:1}],[5.4,{...fraco,b:-16,inc:.72,peD:[-14,-14,0,1],peE:[-10,14,0,1],maoD:[18,-20,-10],mk:.5,maoE:[17,22,-18],cab:[11,0,0],th:-.5,boca:.4,ore:1.4}],[13,{...fraco,b:-18,inc:.84,peD:[-15,-14,0,1],peE:[-11,14,0,1],maoD:[18,-20,-8],mk:.5,maoE:[18,22,-15],cab:[12,0,-2],th:-.62,boca:.3,ore:1.5}]],i);
 return {...p,tonto:i>3,des:u01((i-5.4)/7.2),monte:u01((i-5)/5)*1.3,baixo:5};
}
/* ═══ Peles ═══ `det` risca as dobras com a posição sobre a peça, então elas andam com o corpo. */
const anel=(b,s,o)=>s+o*Math.sqrt(max(0,1-b*b)); // dobra em volta do membro, arredondada
const PELE={cs:C.pele,linha:C.pele[0],dobra:C.pele[1]};
const VENTRE={cs:C.ventre,linha:C.pele[0],dobra:C.ventre[1]};
/* Couraça: placas de chão seco, rachadas em cacos, com a beirada grossa. */
const sorte=(x,y,s=0)=>{const n=sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-F(n)};
function caco(a,b){let p=9,q=9,id=0;const X=F(a),Y=F(b);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const u=X+i,w=Y+j,d=hypot(u+.15+sorte(u,w)*.7-a,w+.15+sorte(u,w,1)*.7-b);if(d<p){q=p;p=d;id=sorte(u,w,2)}else if(d<q)q=d}return [q-p,id]}
const casca=(esc=2.2,sem=0)=>{
 const onde=(a,b)=>caco(a*esc+sem*7.3+20,b*esc+sem*3.1+20);
 // As trincas entram depois da limpeza, senão somem: risco escuro e, do lado da luz, a quina clara.
 return {cs:C.couro,linha:C.couro[0],dobra:C.couro[0],det:({v,a,b})=>v-.04+(onde(a,b)[1]-.5)*.22,
  pinta:({a,b,tom})=>{const d=onde(a,b)[0];return d<.1?C.couro[max(0,tom-3)]:d>.13&&onde(a-.1,b+.1)[0]<.1?C.couro[min(6,tom+1)]:null}};
};
/* Posição sobre a placa: de lado usa frente e alto; de frente e de costas, a volta por cima do lombo. */
const LOMBO=v=>v.lado?[0,2]:s=>[s[1]*1.25,Math.atan2(s[2],-s[0])];
const COURO=casca(1.7),ESPINHO={cs:C.chifre.slice(0,5),linha:C.chifre[0],chao:0,det:({v,a})=>a<3?v-.24:v-.04};
const BOCA={cs:C.boca,sombra:.1,chao:0},UNHA={cs:C.unha,linha:C.unha[0],chao:0},OURO={cs:C.ouro,linha:C.ouro[0],chao:0};
const dobras=(cs,l,fundo=.3)=>({cs,linha:cs[0],dobra:cs[1],det:({v,a,b})=>{for(const [s,o,g=.9] of l){const d=a-anel(b,s,o);if(d>=0&&d<g+.35)return v-fundo;if(d<0&&d>-1.3)return v+.07}return v}});
const chifre=quente=>({cs:quente?['#6d1d08','#b8400c','#f07818','#ffb93a','#ffe88c','#fffbe0']:C.chifre,linha:quente?'#4a1206':C.chifre[0],chao:0,sombra:.12,det:({v,a,b})=>{const d=(a-2.4*(1-b*b))%5.2;return a>3&&d>=0&&d<1.1?v-.26:v+min(.16,a*.006)-(a<6?.16:0)}});
/* ═══ Martelo ═══ `m` é a mão e `d` aponta do cabo para o bloco; `k` diz em que altura do cabo ela pega. */
const CABO=41,BLOCO=[10.4,15.4,11.6];
function martelo(t,m,d,k=1,aceso=0,dz=0){
 d=norma(d);const topo=soma(m,d,(CABO-8)*k),pe=soma(topo,d,-CABO);let b=cruz(d,[0,1,0]);if(hypot(...b)<.3)b=[1,0,0];b=norma(b);const n=norma(cruz(b,d)),ex=[d,b,n];
 t.membro('cabo',[[pe,1.9],[topo,1.9]],{cs:C.cabo,det:({v,a})=>F(a/2.4)%2?v-.16:v},{dz});t.membro('cabo',[[soma(pe,d,-.6),2.7],[soma(pe,d,1),2.4]],OURO,{parte:2,dz});
 const o=t.leva([0,0,0]),frente=q=>t.lin(q)[2],PEDRA={cs:C.bloco,linha:C.bloco[0],chao:0,sombra:.16,pinta:({a,b,tom,parte})=>{
  const A=abs(a),Q=abs(b),lado=parte%10;
  if(A>.93||Q>.93)return C.bloco[grampo(tom+(b<-.9||a<-.93?1.6:-1),6)];
  if(lado===2){ // cara que bate: aro de ouro e pedra gasta
   if((A>.74||Q>.7)&&(A<.86&&Q<.84))return C.ouro[grampo(tom-.4,3)];const g=sin(a*9+b*5)*cos(b*8-a*3);return C.bloco[grampo(tom+(g>.72?-1.2:g<-.8?1:0),6)];
  }
  // Laterais: uma ampulheta entalhada, que acende quando ele bate.
  const X=lado===3?a:b,Y=lado===3?b:a,ax=abs(X)*1.25,ay=abs(Y);
  if(ay>.8&&ay<.9)return C.ouro[grampo(tom-.4,3)];
  if(ay<.64&&ax<.2+ay*.72){const borda=ax>ay*.72+.02||ay>.52;return borda?C.azul[aceso?3:2]:Y*(parte>10?-1:1)>.16||ax<.1?C.azul[aceso?4:3]:C.azul[aceso?2:0]}
  return ay<.7&&ax<.32+ay*.72?C.bloco[grampo(tom-1.4,6)]:C.bloco[tom];
 }};
 for(let e=0;e<3;e++)for(const s of [-1,1]){
  const nor=ex[e].map(q=>q*s),q=t.lin(nor);
  // De frente para quem olha: a face aparece quando o relevo dela está do lado de cá.
  const A=ex[(e+1)%3],Q=ex[(e+2)%3],MA=BLOCO[(e+1)%3],MQ=BLOCO[(e+2)%3],c=soma(topo,nor,BLOCO[e]);
  const na=norma([q[0],q[1],q[2]*1.1]),f=u01(.4+dot(na,LUZ)*.5);
  t.face('bloco',c,A.map(w=>w*MA),Q.map(w=>w*MQ),PEDRA,f,{parte:[1,2,3][e]+(s<0?10:0),dz:dz+.01,corta:(a,b)=>abs(a)+abs(b)>1.9});
 }
 return topo;
}
/* ═══ Cabeça ═══ `th` ergue o focinho, `ab` abre a boca. */
function cabeca(t,v,p,o){
 const {th=0,ab=0,raiva=0,tonto=0,quente=0,ore=0}=o,ca=cos(th),sa=sin(th),P=(a,l,b)=>[p[0]+a*ca-b*sa,p[1]+l,p[2]+a*sa+b*ca],e=(a,l,b)=>[a*ca-b*sa,l,a*sa+b*ca],q=ab*.55,
  J=(a,l,b)=>P(a*cos(q)+b*sin(q)-2*sin(q),l,-6-a*sin(q)+b*cos(q)),olhos=[];
 // Queixo, fundo da boca e dentes de baixo.
 t.membro('queixo',[[J(-1,0,0),7.4],[J(7,0,-1),6.4],[J(14,0,-1.4),4.6]],dobras(C.pele,[]),{dz:-1});
 if(ab>.05)t.membro('goela',[[J(3,0,3.4),5.6],[J(13,0,2.4),4.2]],BOCA,{dz:-1});
 // Crânio, bochechas e focinho comprido, com o beiço em bico.
 const CAB=dobras(C.pele,[[9,2],[12.6,2]],.22);
 t.massa('cabeca',P(-1,0,1.4),[e(10,0,0),[0,10,0],e(0,0,9.4)],PELE,{k:5});
 for(const s of [-1,1])t.massa('cabeca',P(2,s*6,-2.6),[e(7,0,0),[0,4.6,0],e(0,0,5.6)],PELE,{k:4});
 t.membro('cabeca',[[P(2,0,0),8.4],[P(10,0,-1.4),7],[P(16,0,-2.4),6.4],[P(18.4,0,-3.6),5.4]],CAB,{k:5});
 // Sobrancelha pesada por cima dos olhos.
 for(const s of [-1,1])t.membro('cabeca',[[P(-1,s*7.6,6.6),2.6],[P(5,s*7,5.6),3.2],[P(10,s*4.6,3.6),2.4]],PELE,{k:2,parte:2});
 for(const s of [-1,1])t.membro('orelha'+s,[[P(-5,s*7.4,6),3.4],[P(-8-ore*2,s*(11+ore*2.4),11-ore*4),3.6],[P(-10-ore*3,s*(13.4+ore*4),16-ore*8),.8]],{cs:C.couro,linha:C.couro[0],det:({v,b})=>abs(b)<.4?v-.2:v},{dz:-2});
 // O chifrão nasce na ponta do focinho; o pequeno, entre os olhos.
 const CH=chifre(quente);
 t.membro('chifre2',[[P(7,0,5),4],[P(9,0,10),2.8],[P(9.6,0,15),.7]],CH);
 t.membro('chifre',[[P(15,0,1),6.6],[P(19,0,7),5.8],[P(23,0,15),4.4],[P(25,0,23),2.8],[P(24.6,0,30),1.6],[P(23.6,0,34),.6]],CH);
 // Olhos, narinas e boca, pintados à mão em cada vista.
 if(!v.costas)for(const s of v.lado?[-1]:[-1,1]){
  t.fim(P(6.4,s*8.4,2.6),(c,x,y)=>{
   if(tonto){c.linha(x-2,y-2,x+1,y+1,TINTA);c.linha(x+1,y-2,x-2,y+1,TINTA);return}
   const m=v.lado?-1:s;c.caixa(x-2,y-2,5,4,C.pele[0]);c.caixa(x-1-(v.lado?1:0),y-1,3,2,C.azul[raiva?3:2]);c.ponto(x+m*(v.lado?1:0),y-1,C.azul[4]);if(raiva)c.ponto(x,y,C.azul[4]);if(!v.lado){c.linha(x+s*3,y-4,x-s*2,y-2,C.pele[0]);c.ponto(x-s*3,y-1,C.pele[0])}else c.linha(x-3,y-2,x+3,y-4,C.pele[0]);olhos.push([x,y-1]);
  },9);
  t.fim(P(19,s*3.6,-1.6),(c,x,y)=>c.caixa(x-(s<0&&!v.lado?1:0),y,2,2,C.pele[0]),7);
 }
 if(ab>.05)for(const [a,l] of v.lado?[[14,-4],[10,-5],[6,-6]]:[[15,-3.4],[15,3.4]])t.fim(J(a,l,3.2),(c,x,y)=>{c.caixa(x-1,y-2,2,3,C.chifre[4]);c.ponto(x,y-3,C.chifre[5])},9);
 return olhos;
}
/* ═══ Corpo ═══ */
const OLHO=v=>v.lado?[0,-1,0]:v.costas?[-1,0,0]:[1,0,0];
function rino(dir,est,i){
 const v=vista(dir,CX,PE,.4),o=pose(est,i),J=esqueleto(CORPO,o),t=new Talhe(LARG,ALT,v),tx=o.treme||0,{dir:D,esq:E}=J.lados,s0=sin(o.inc),c0=cos(o.inc);
 if(tx)t.o[0]+=tx;
 const tron=(k,f,l,u=0)=>{const p=mist(J.quadril,J.peito,k);return [p[0]+f*c0+u*s0,p[1]+l*cos(o.gira||0),p[2]-f*s0+u*c0]},ex=(f,l,u)=>[f*c0+u*s0,l,-f*s0+u*c0];
 // ── Pernas de elefante: coxa larga, joelho dobrado em anéis e três unhas.
 for(const [l,pe,n] of [[D,o.peD,'pD'],[E,o.peE,'pE']]){
  const pt=pe[3]||0,p=[pe[0]+(o.f||0),pe[1],pe[2]+4],z=soma(p,[-1.4*cos(pt)-4*sin(pt),0,5.4]),[j]=dobra(l.quadril,z,CORPO.coxa,CORPO.canela,[1,l.s*.35,.1]);
  t.membro(n,[[soma(l.quadril,[-1,l.s,1]),11.4],[mist(l.quadril,j,.6),10.4],[j,8.4]],PELE,{k:4});
  t.membro(n,[[j,8.4],[mist(j,z,.55),8.2],[z,8.8],[soma(p,[.6,0,-.2]),9]],dobras(C.pele,[[4,2.4],[8,2.4]],.24),{k:3});
  t.massa(n,soma(p,[3.4*cos(pt),0,-1.4-2*sin(pt)]),[[8.8*cos(pt),0,-8.8*sin(pt)],[0,8.4,0],[4.6*sin(pt),0,4.8]],PELE,{k:2,parte:2});
  t.massa(n,soma(j,[4,0,1]),[[5,0,0],[0,6,0],[0,0,6]],COURO,{k:0,parte:3});
  if(!v.costas)for(const w of v.lado?[-5.6,-.6]:[-5.4,0,5.4]){const a=soma(p,[(11-abs(w)*(v.lado?.5:.34))*cos(pt),v.lado?-6+(w>-3?3:0):w,-2.6-8*sin(pt)]);t.membro(n,[[a,2.7],[soma(a,[1.2,0,-1.4]),2]],UNHA,{k:0,parte:4+R(w)%3,dz:.5})}
 }
 // ── Tronco: quadril estreito, barriga pesada, peito largo e a corcova por cima de tudo.
 t.massa('tronco',tron(.02,-1,0,-1),[ex(12.4,0,0),[0,15.4,0],ex(0,0,11)],PELE,{k:6});
 t.massa('tronco',tron(.42,2,0,0),[ex(14.6,0,0),[0,17.4,0],ex(0,0,14)],PELE,{k:7});
 t.massa('tronco',tron(.9,-1,0,0),[ex(15,0,0),[0,23,0],ex(0,0,14)],PELE,{k:7});
 t.massa('tronco',tron(.38,7,0,-2),[ex(12.4,0,0),[0,14,0],ex(0,0,13)],{...VENTRE,det:({v,b,a})=>{for(const q of [-.52,-.08,.36]){const d=b-q-a*a*.18;if(d>0&&d<.11)return v-.26}return v}},{k:0,parte:2});
 for(const s of [-1,1])t.massa('tronco',tron(.86,9,s*9.4,-1),[ex(8.4,0,-1),[0,10.6,0],ex(1,0,8.4)],PELE,{k:1.5,parte:s<0?3:4});
 // Couraça: três placas que descem da nuca até a cintura.
 for(const [k,f,u,a,b,c,n] of [[.1,-6,1,11,14.6,9.6,5],[.54,-8,1,12.8,18.4,11.4,6],[1,-7,4,15.6,21,14.4,7]]){
  t.massa('tronco',tron(k,f,0,u),[ex(a,0,0),[0,b,0],ex(0,0,c)],casca(1.9,n),{k:0,parte:n,ab:LOMBO(v)});
  const q=tron(k,f,0,u),e=norma(ex(-1,0,n===7?.7:.25)),p=soma(q,e,a*.86);t.membro('esp'+n,[[p,4.2-(n===5?.8:0)],[soma(p,e,5),2.8],[soma(soma(p,e,10-(n===5?2:0)),[0,0,1.6]),.6]],ESPINHO);
 }
 // ── Pescoço grosso, em dobras.
 const cb=J.cabeca;t.membro('pescoco',[[tron(.98,3,0,1),15],[mist(tron(1.02,4,0,2),cb,.5),13.4],[soma(cb,[-2,0,0]),11]],dobras(C.pele,[[5,3],[9.4,3]],.26),{k:3,dz:-1});
 // ── Rabo curto com tufo.
 {const w=(o.rabo||0)*.7,a=tron(0,-13,v.lado?0:3,2),b=soma(a,[-6,3+w,-5]),c=soma(b,[-2,1+w*.8,-8]);t.membro('rabo',[[a,2.6],[b,1.9],[c,1.6]],PELE,{k:2});t.membro('rabo',[[c,2.4],[soma(c,[-.6,w*.3,-3]),2.8],[soma(c,[-1,w*.6,-7]),.6]],{cs:C.cabo},{k:0,parte:2})}
 // ── Saiote: cinto de couro, fivela e pano rasgado na frente e atrás.
 const cin=(a,h,r=0)=>{const f=cos(a),q=tron(.06,0,0,-3);return [q[0]+f*(14.4+r)+(f>0?2.4:-1.4),q[1]+sin(a)*(16+r),q[2]-h]},PANO={cs:C.pano,linha:C.pano[0],chao:.05,pinta:({b,tom})=>b>.86?C.ouro[b>.94?1:2]:null};
 for(const [m,q] of [[0,1],[PI,-1]])t.pano('pano',150,90,(a,h)=>{
  const larg=.72-h*.14,g=m+a*larg,L=21-abs(a)*5-(F((a+1)*5.5)%2?3.4:0)-(F((a+1)*13)%3===1?1.6:0),bal=(o.pano||0)*h**1.4,p=cin(g,h*L,h*1.6+cos(a*8)*.7);p[0]+=v.lado?bal:0;p[1]+=v.lado?0:bal*.8;
  return [p,.5+.2*cos(a*8+.8)-a*(v.costas?-1:1)*(v.lado?0:.12)-h*.16];
 },PANO,{dz:3.4});
 t.pano('cinto',420,14,(a,h)=>{const g=a*PI,p=cin(g,h*5.4-3.4,1.2+sin(h*PI)*1);return [p,.66-h*.42-sin(g)*(v.costas?-.12:.12)]},{cs:C.cabo,linha:C.cabo[0],chao:0},{dz:4});
 t.massa('fivela',cin(0,-.6,2.4),[[3,0,0],[0,5,0],[0,0,4.6]],OURO,{dz:5});
 t.fim(cin(0,-.6,5.4),(c,x,y)=>{if(v.lado)return;c.caixa(x-1,y-2,3,1,C.azul[3]);c.ponto(x,y-1,C.azul[2]);c.ponto(x,y,C.azul[2]);c.caixa(x-1,y+1,3,1,C.azul[3])},12);
 const olhos=cabeca(t,v,cb,{th:o.th,ab:o.boca,ore:o.ore,raiva:o.raiva,tonto:o.tonto,quente:o.quente>.5});
 // ── Braços: ombreira de couraça, antebraço de britadeira e garras grossas.
 const ol=OLHO(v);
 for(const [l,n] of [[E,'bE'],[D,'bD']]){
  const a=l.ombro,co=l.cotovelo,m=l.mao,dm=norma(tira(m,co)),ab=LOMBO(v),BR=dobras(C.pele,[[3,-2.4]],.24);
  t.membro(n,[[a,11],[mist(a,co,.5),9.6],[co,8]],PELE,{k:4});
  t.membro(n,[[co,8.2],[mist(co,m,.35),11],[mist(co,m,.7),10],[m,7.6]],BR,{k:3,parte:1});
  // Ombreira em duas placas, com três espinhos na de cima.
  t.massa(n,soma(a,[-.5,l.s*3.4,-3]),[[12.4,0,0],[0,10.6,l.s*-3],[0,l.s*2,10.4]],casca(1.7,3+l.s),{k:0,parte:2,ab});
  t.massa(n,soma(a,[-1,l.s*1.4,4.2]),[[13.4,0,0],[0,12,l.s*-3],[0,l.s*3,9.8]],casca(1.9,8+l.s),{k:0,parte:6,ab});
  for(const [f,r,q] of v.lado?[[-8,.6,1],[1,.85,1.2],[9,.6,1]]:[[0,.2,1],[2,.75,1.2]]){const e=norma([f*.05,l.s*(v.lado?.5:r+.2),1.15-r*.5]),p=soma(soma(a,[f,l.s*1.4,4.2]),e,10.4-abs(f)*.25);t.membro('esp'+n+f+r,[[p,3.4*q],[soma(p,e,4*q),2.3*q],[soma(p,e,8.6*q),.6]],ESPINHO)}
  t.massa(n,soma(mist(co,m,.4),v.lado?[-3,l.s*3,1]:[v.costas?-4:2,l.s*5,1]),[dm.map(q=>q*9.6),[7,0,0],[0,7,0]],casca(1.5,5+l.s),{k:0,parte:3,ab});
  // Tira de couro no pulso, com argola de ouro.
  t.membro(n,[[mist(co,m,.86),9],[mist(co,m,1),8.6]],{cs:C.cabo,det:({v:w,a:s})=>F(s)%3===1?w-.18:w,linha:C.cabo[0]},{k:0,parte:4});
  const pega=l===D&&!o.sem||o.duas,d=norma(o.md||[0,0,1]),palma=soma(m,dm,4.4);
  if(pega){ // dedos fechados em volta do cabo
   const h=l===D?mao(D):soma(mao(D),d,-10);t.membro(n,[[soma(m,dm,2),8],[mist(m,h,.9),7.6]],PELE,{k:2,parte:5});let e=cruz(d,ol);e=norma(hypot(...e)<.2?[0,0,1]:e);if(e[2]<0)e=e.map(q=>-q);
   for(let w=-1;w<=1;w++){const b=soma(h,d,w*4.8);t.membro('dedo'+n+w,[[soma(soma(b,e,5.4),ol,2),3.4],[soma(b,ol,6.4),3.7],[soma(soma(b,e,-4.6),ol,4),3]],PELE,{k:1,dz:2.5})}
  }else{
   t.membro(n,[[soma(m,dm,2),8],[palma,8]],PELE,{k:2,parte:5});
   const abre=o.palma||o.garra?1.25:1,late=v.lado?[1,0,0]:[0,1,0];
   for(const [w,c] of [[-1,1],[.15,1.06],[1.15,.8]]){ // três garras curvas
    const r=soma(palma,late,w*6),b=soma(soma(r,dm,8*c),late,w*2.6*abre),f=soma(soma(b,dm,6*c),late,-w*2.4),g='g'+n+w;
    t.membro(g,[[r,4.4],[b,4.2],[f,3]],PELE,{k:1,dz:1.5});t.membro(g,[[mist(b,f,.86),2.9],[soma(f,dm,2.6),1.5],[soma(soma(f,dm,5),late,-w*1.4),.6]],UNHA,{k:0,parte:3,dz:1.8});
   }
  }
 }
 function mao(l){return soma(l.mao,norma(tira(l.mao,l.cotovelo)),5)}
 if(!o.sem&&o.md)martelo(t,mao(D),o.md,o.mk||1,(o.luz||0)>.5);
 let q=t.talha();
 if(o.arco)arco(q,v,J,o.arco);
 if(o.vento&&v.lado)for(const [l,u,k] of [[-6,56,18],[8,42,24],[0,68,14],[-9,26,17]]){const a=v.p([-30,l,u+o.b]),b=v.p([-30-k,l,u+o.b]),c=new Tela(LARG,ALT);c.linha(...a,...b,u>45?C.areia[5]:C.areia[4],2);c.colar(q);q=c}
 // Grãos que escorrem o tempo todo dos cotovelos e da barriga.
 if(!o.des)for(const [p,f] of [[E.cotovelo,.1],[D.cotovelo,.55],[tron(.4,14,4,-6),.8]])for(let n=0;n<3;n++){const k=((i/(RINO[est]||8)+f+n/3)%1),[x,y]=v.p(p);if(y+9+k*26<PE+4)q.ponto(R(x+sin(n*9+f*20)*2.4),R(y+9+k*26),C.areia[n===1?5:4])}
 let ls=olhos;if(o.des>0||o.monte>0){q=esfarela(q,o.des,o.monte,i,o.sobe,o.baixo);if(o.des>.45)ls=[]}
 q.olhos=ls;return q;
}
/* Rastro do martelo descendo: uma foice de areia, fina no começo e cheia perto do bloco. */
function arco(q,v,J,[a0,a1]){
 const c=new Tela(LARG,ALT),P=(a,r)=>v.p([J.peito[0]+4+sin(a)*r,-3,J.peito[2]+4+cos(a)*r]),faixa=(r0,r1,cor)=>{const N=16;for(let n=1;n<=N;n++){const k=(n-1)/N,m=n/N,a=mist(a0,a1,k),b=mist(a0,a1,m),e=k*k*(r1-r0),g=m*m*(r1-r0);c.poli([...P(a,r1),...P(b,r1),...P(b,r1-g),...P(a,r1-e)],cor)}};
 faixa(36,58,C.areia[3]);faixa(46,58,C.areia[4]);faixa(53,58,C.areia[5]);
 const s=new Tela(LARG,ALT);s.colar(c);s.colar(q);q.d.set(s.d);
}
/* ═══ Areia ═══ Solta os pixels de cima para baixo; cada um escorre até a duna que cresce no pé. */
const rn=sorte;
function esfarela(t,k,monte,i,sobe,baixo=0){
 const q=new Tela(t.w,t.h),m=t.limites(),alt=max(1,PE-m.t),soltos=[];
 for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++){
  const e=(y*t.w+x)*4;if(!t.d[e+3])continue;
  const h=u01((PE-y)/alt),lim=(1-h)*.62+rn(F(x/2),F(y/2))*.3,p=(k*1.3-lim)/.36;
  if(p<=0){q.ponto(x,y,[t.d[e],t.d[e+1],t.d[e+2],255]);continue}
  // Na beira do buraco o corpo já virou areia solta.
  if(p<1&&rn(x,y,1)>p*.62)soltos.push([x+(rn(x,y,2)-.5)*p*26+(sobe?0:p*p*9),mist(y,PE-1,p*p*.9)+rn(x,y,3)*3,C.areia[1+F(rn(x,y,4)*4.6)]]);
 }
 for(const [x,y,c] of soltos)if(y<PE+6)q.ponto(x,y,c);
 if(monte>.02)duna(q,CX+(m.r&&k<1?max(-10,min(10,((m.l+m.r)/2-CX)*.4)):0),PE+6+baixo,34+monte*28,4+monte*14,i);
 return q;
}
/* Monte de areia com a luz de um lado e ondas de vento na superfície. */
function duna(q,cx,y,w,h,s=0){
 const t=new Tela(q.w,q.h);
 for(let x=-F(w);x<=w;x++){const u=x/w,a=h*max(0,1-abs(u)**1.7)*(.88+.12*sin(x*.27+s)),fundo=F(3.9*Math.sqrt(max(0,1-u*u)));for(let j=-fundo;j<=a;j++){const k=max(0,j/max(1,a)),onda=(j+sin(x*.13+s)*3+90)%6;t.ponto(cx+x,y-j,C.areia[grampo(2+k*2.4-u*1.5+(onda<1?-1:0),5)])}}
 t.contorno(DENTRO);q.colar(t);
}
/* ═══ Peças soltas ═══ */
/* Estacas de areia prensada que rasgam o chão, para a muralha e o anel: 0-2 sobe · 3-6 treme · 7-9 desaba. */
const ESTACA={cs:C.areia,linha:C.areia[0],dobra:C.areia[1],chao:.22,sombra:.18,det:({v,a,b})=>{const d=(a+b*b*2.4+(b>0?1.6:0))%7;return v+(d<1.1?-.2:0)+(a>26?.1:0)}};
function crista(i){
 const v=vista('side',24,50,0),T=new Talhe(48,56,v),k=[.34,.8,1.1,1,.97,1.03,.98,.8,.46,.16][i],q=i>6?(i-6)/3:0,bal=[0,0,0,.5,-.5,.4,-.3,0,0,0][i];
 for(const [x,l,h,r,tomba] of [[3,-3,40,7.4,-3],[-9,2,27,6.4,-7],[12,1,25,6,7],[-3,8,17,5.4,-2.4],[7,9,13,4.8,3.6],[-14,6,12,4.4,-4],[15,7,11,4,4]]){
  const H=h*k;T.membro('e'+x,[[[-x,-l,-2],r],[[-x-tomba*.4*k,-l,H*.55],r*.62*(1-q*.3)],[[-x-tomba*k-bal,-l,H],.8+q*2.4]],ESTACA);
 }
 const t=T.talha({contorno:TINTA}),m=new Tela(48,56);
 for(let y=49;y<56;y++)for(let x=0;x<48;x++)t.d.fill(0,(y*48+x)*4,(y*48+x)*4+4);
 duna(m,24,50,20.5,3.5+3.5*min(1,k)+q*2,i<3?0:1.4);t.colar(m);
 // Lascas e areia que espirram na subida e no desabamento.
 for(let n=0;n<16;n++){const a=sorte(n,i),b=sorte(i,n,2),alto=i<3?12+i*13:44*(1-q)+4,y=50-b*alto-(i<3?6:0);if(i>2&&i<7&&n>5)break;t.caixa(R(24+(a-.5)*(i<3?44:40+q*6)),R(min(51,y)),1+(n%3===0),1+(n%4===0),C.areia[3+n%3])}
 return t;
}
/* Martelo solto no ar, girando deitado como um bumerangue. */
function solto(i){
 const v=vista('side',36,36,.4),T=new Talhe(72,72,v),a=i/8*PI*2,d=[cos(a),.12,sin(a)],k=.9;martelo(T,soma([0,0,0],d,-13),d,k,1);
 const t=T.talha(),c=new Tela(72,72),P=(b,r)=>[36-cos(b)*r,36-sin(b)*r];
 for(const [r0,r1,cor] of [[17,30,3],[23,30,4],[27,30,5]])for(let n=0;n<12;n++){const k0=n/12,k1=(n+1)/12,b0=a+1.9-k0*1.35,b1=a+1.9-k1*1.35,w=r1-r0;c.poli([...P(b0,r1),...P(b1,r1),...P(b1,r1-w*k1*k1),...P(b0,r1-w*k0*k0)],C.areia[cor])}
 c.colar(t);return c;
}
/* Areia movediça: a borda gira para dentro até um buraco escuro. */
function movedica(i){
 const t=new Tela(112,80);
 for(let y=0;y<80;y++)for(let x=0;x<112;x++){
  const u=(x-57)/53,w=(y-39.5)/37,r=hypot(u,w)*(1+.03*sin(Math.atan2(w,u)*7+2));if(r>1)continue;
  // Braços de areia que giram para dentro, em tons chapados, até o buraco escuro.
  const a=Math.atan2(w,u),z=((a/(PI*2)*3+Math.log(r+.12)*1.5+i/6+9)%1),b=r>.93?1:r<.2?0:1.5+r*1.9+(z<.3?-1.3:z>.82?1:0);
  t.ponto(x,y,r<.13?'#1c0f07':r<.2?C.areia[0]:C.areia[grampo(b+w*.5-(r<.34?1:0),5)]);
 }
 return t;
}
/* Viajando por baixo da areia: a corcova rachada, os espinhos e o chifre cortam o chão como barbatana. */
function montinho(i){
 const v=vista('side',42,44,0),T=new Talhe(84,56,v),a=i/4*PI*2,q=sin(a)*1.2;
 T.massa('costas',[-4,0,3+q],[[17,0,0],[0,10,0],[0,0,15]],casca(1.9,7),{ab:[0,2]});
 for(const [f,h] of [[6,15],[-3,17.4],[-12,13.6]])T.membro('p'+f,[[[f,-3,h-1+q],3.6],[[f-2,-3,h+4+q],2.3],[[f-3.6,-3,h+9+q],.6]],ESPINHO);
 T.membro('chifre',[[[17,-2,0+q],6],[[23,-2,8+q],4.8],[[27,-2,17+q],2.8],[[27.6,-2,25+q],.7]],chifre(0));
 const c=T.talha(),t=new Tela(84,56);c.d.fill(0,44*84*4);
 for(let x=-37;x<=37;x++){const u=x/38,h=(11+sin(x*.34+a)*2.2+(x<-20?6*(1-abs(x+27)/9)*(abs(x+27)<9?1:0):0))*max(0,1-abs(u)**1.9),b=44+R(4*Math.sqrt(1-u*u));for(let y=0;y<=h+3;y++){const k=y/max(1,h+3),onda=(y+x*.3+i*1.5+90)%6;t.ponto(42+x,b-y,C.areia[grampo(1.5+k*2.9-u*1.2+(onda<1?-1:0),5)])}}
 t.contorno(TINTA);c.colar(t);
 for(let n=0;n<16;n++)c.caixa(R(42+(sorte(n,i)-.6)*76),R(33-sorte(i,n,3)*20),1+n%2,1+(n%5===0),C.areia[3+n%3]);return c;
}
const RINO={idle:8,walk:8,mira:8,corre:8,chifra:8,martelo:14,gira:5,joga:12,espera:6,pega:4,pisa:10,tonto:6,urro:10,some:10,surge:10,morte:14};
/* Quadro que encosta na borda é empurrado para dentro, e os olhos vão junto. */
const guarda=f=>(...a)=>{const t=f(...a),m=t.limites(),x=m.l<1?m.l-1:m.r>LARG-2?m.r-LARG+2:0,y=m.t<1?m.t-1:m.b>ALT-2?m.b-ALT+2:0;if(!x&&!y)return t;const q=t.recorte(x,y,LARG,ALT);q.olhos=t.olhos.map(([u,w])=>[u-x,w-y]);q.empurrou=[x,y];return q};
module.exports={LARG,ALT,CX,PE,RINO,rino:guarda(rino),crista,solto,movedica,montinho,C};
