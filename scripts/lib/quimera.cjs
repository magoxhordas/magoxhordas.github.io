/* Quimera, mini-chefe da onda 33: fera de quatro patas com três donos. Leão de juba de brasa na frente,
   um bode de chifres em voluta que nasce no meio das costas e a cauda grossa que vira serpente.
   O corpo muda de pele no caminho: pelo dourado, lã cinzenta, escama. Estrela da arena, ela veste
   ombreiras de bronze, correias com a pedra roxa e um sino no pescoço do bode.
   O corpo é esculpido em talhe.cjs; olhos, focinho e dentes são carimbos de pixel. */
const {Tela}=require('./escultor.cjs'),B=require('./boneco.cjs'),{chave}=require('./piratas.cjs'),{Talhe}=require('./talhe.cjs'),{carimbo}=require('./gregos/base.cjs'),{cabeca:cabecaCobra,escama}=require('./serpe.cjs');
const {TINTA,soma,tira,norma,mist,u01,grampo,vista,passo,dobra}=B;
const {sin,cos,PI,min,max,abs,hypot,round:R,floor:F}=Math;
const LARG=280,ALT=216,CX=140,PE=166;
const C={
 pelo:['#25101a','#4a2020','#7a3e24','#ab6a2c','#d39a40','#efc566','#ffe9ac'],
 ventre:['#5a2f26','#94603a','#c79858','#e8c888','#f8e7bc','#fff8df'],
 juba:['#170812','#3a0d1d','#6b1720','#a02b1e','#d14f1c','#f38428','#ffc651'],
 bode:['#14101e','#2a2338','#443b56','#665c7c','#9088a6','#bfb8cc','#f0ecf4'],
 chifre:['#2b1c1c','#5a4236','#927659','#cbb088','#efe0b8','#fffbe8'],unha:['#17101c','#3c3142','#7f7280','#d2cad0'],
 bronze:['#241019','#55291c','#925a20','#cf9038','#f6ca6a','#fff3bc'],couro:['#1c0d16','#3c1c22','#653228','#94553a'],
 ferro:['#100d1a','#262338','#444260','#6f7090','#a6aec6','#eef4fa'],roxo:['#33195a','#5b2c8e','#8f4cc6','#c78aee','#f7e2ff'],boca:['#1c060e','#4c0f1a','#98283a','#dc5c62'],
};
/* Pose. h: quadril [frente, alto] · inc: o quanto o peito sobe · fD/fE patas da frente e tD/tE cascos de trás
   (no chão, a partir do meio do corpo) · cab/th/ab/lv: leão (posição a partir do ombro, inclinação, boca, para
   onde vira) · b*: bode, a partir das costas · cp/cd/boc: cabeça da cobra a partir do quadril. */
const ESPINHA=48;
const G={h:[-26,41],inc:.05,tor:0,fD:[27,-12,0,0],fE:[25,12,0,0],tD:[-31,-11,0,0],tE:[-28,11,0,0],cab:[21,0,9],th:-.06,ab:.1,lv:0,bp:[7,5,41],bth:-.08,bab:0,blv:0,cp:[-14,-22,44],cd:[1,.12,-.12],boc:0,cs:0,garra:.35,orelha:0,sino:0};
const com=(o,...r)=>Object.assign({},o,...r);
function pose(est,i){
 if(est==='idle'){ // o leão respira fundo, o bode mastiga, a cobra observa
  const a=i/8*PI*2,q=sin(a),m=i%4;return com(G,{h:[-26,41+q*.5],inc:.05+q*.012,cab:[21,sin(a-.6)*.8,9+q*1.1],th:-.06+sin(a-.5)*.03,bp:[7,5+sin(a+1)*1,41+sin(a+2)*1],bab:m===1?.34:m===2?.2:0,blv:sin(a)*.12,cp:[-14+sin(a)*3,-22+cos(a)*2.6,44+sin(a*2)*2],cs:a,lin:i===5||i===6?1:0,orelha:i===3?1:0,sino:q*.5});
 }
 if(est==='walk'){ // cada pata na sua hora; o ombro sobe com a pata plantada
  const ph=i/8,a=ph*PI*2,p=(k,S=12,h=7)=>passo(ph+k,S,h),tE=p(0,11,6),fE=p(.25),tD=p(.5,11,6),fD=p(.75),q=sin(a*2);
  return com(G,{h:[-26,40.6+q*1.1],inc:.05-q*.03,tor:sin(a)*1.8,tE:[tE.f-29,10,tE.u,tE.ponta],fE:[fE.f+26,11.4,fE.u,fE.ponta],tD:[tD.f-29,-10,tD.u,tD.ponta],fD:[fD.f+26,-11.4,fD.u,fD.ponta],cab:[21,sin(a)*1.6,7.4-q*1.4],th:-.1+q*.05,bp:[6-q,5-sin(a)*2,40-q*1.6],bth:-.1+q*.06,cp:[-16,-20+sin(a)*6,42+q*2],cs:a,sino:sin(a)*1.6});
 }
 if(est==='corre'){ // galope: encolhe, estica, voa
  const a=i/8*PI*2,q=sin(a),x=cos(a),w=(k,b)=>{const c=cos(a+k),s=sin(a+k);return [c*17+b,max(0,s)*10,max(0,s)*.8]},A=w(0,24),Q=w(.55,24),D=w(PI*.92,-28),E=w(PI*.92+.5,-28);
  return com(G,{h:[-26,40+q*3.4],inc:.04-x*.17,fE:[A[0],10,A[1],A[2]],fD:[Q[0],-10,Q[1],Q[2]],tE:[D[0],9,D[1],D[2]],tD:[E[0],-9,E[1],E[2]],cab:[23,0,4+x*2],th:-.02,ab:.5,bp:[-2,5,37-q*2],bth:.12,bab:.3,cp:[-34,-10+x*5,30+q*4],cd:[1,.1,-.05],cs:a,sino:-3,vento:1,orelha:1});
 }
 if(est==='garra'){ // 0-4 patada da direita · 5-8 da esquerda · 9-13 empina e desce com as duas
  const a1=com(G,{h:[-27,37],inc:-.02,tor:-3,fD:[24,-26,30,-.9],fE:[28,13,0,0],cab:[19,6,8],lv:-.18,ab:.5,garra:1,bp:[6,8,39],orelha:1}),b1=com(G,{h:[-22,38],inc:-.05,tor:4,fD:[47,10,11,.5],fE:[24,14,0,0],cab:[22,1,5],lv:.2,ab:.9,garra:1,bp:[2,2,40],orelha:1}),a2=com(G,{h:[-24,37],inc:-.02,tor:3,fE:[24,26,30,-.9],fD:[30,-13,0,0],cab:[19,-6,8],lv:.18,ab:.5,garra:1,bp:[6,2,39],orelha:1}),b2=com(G,{h:[-20,38],inc:-.05,tor:-4,fE:[49,-10,11,.5],fD:[26,-14,0,0],cab:[22,-1,5],lv:-.2,ab:.9,garra:1,bp:[2,8,40],orelha:1});
  const alto=com(G,{h:[-22,36],inc:1,fD:[24,-20,74,-1],fE:[24,20,74,-1],tD:[-26,-14,0,0],tE:[-22,14,0,0],cab:[16,0,14],th:.34,ab:1,garra:1,bp:[2,6,38],bth:.4,bab:1,cp:[-26,-22,30],orelha:1}),cai=com(G,{h:[-24,40],inc:-.2,fD:[42,-13,0,.1],fE:[42,13,0,.1],tD:[-33,-13,0,.3],tE:[-31,13,0,.3],cab:[21,0,2],th:-.3,ab:1,garra:1,bp:[14,5,34],bth:-.5,bab:1,cp:[-6,-20,50],orelha:1});
  const p=chave([[0,G],[1.4,a1],[2,a1],[3,b1],[4,com(b1,{tor:5})],[5.6,a2],[6,a2],[7,b2],[8,com(b2,{tor:-5})],[9.6,alto],[10.4,com(alto,{h:[-22,37],inc:1.08})],[11,cai],[12,cai],[13.6,G]],i);p.risco=i===3?1:i===7?-1:i===11?2:0;p.cs=i*.6;p.sino=i&1?2:-2;return p;
 }
 if(est==='coice'){ // 0-2 joga o peso na frente e olha para trás · 3-5 coice · 6-7 desce
  const junta=com(G,{h:[-22,37],inc:.1,tD:[-20,-10,0,0],tE:[-18,10,0,0],fD:[30,-13,0,0],fE:[28,13,0,0],cab:[17,-7,9],lv:-.7,bp:[-6,7,40],bth:.1,blv:-.9,cp:[-8,-24,48]}),coice=com(G,{h:[-20,56],inc:-.42,tD:[-66,-9,44,-1.5],tE:[-62,9,40,-1.5],fD:[28,-13,0,0],fE:[26,13,0,0],cab:[20,-3,8],lv:-.35,ab:.7,th:.1,bp:[8,5,38],bth:-.3,bab:1,cp:[12,-24,44],orelha:1});
  const p=chave([[0,G],[1.6,junta],[2.4,junta],[3.2,coice],[5,coice],[7.4,G]],i);p.risco=i===3||i===4?3:0;p.cs=i*.8;p.sino=i&1?3:-3;return p;
 }
 if(est==='sopro'){ // 0-4 enche o peito · 5-7 sopra (repete) · 8-11 lambe os beiços
  const puxa=com(G,{h:[-28,38],inc:.2,cab:[15,0,15],th:.42,ab:.3,bp:[-2,8,39],bth:.2,blv:.3,fD:[24,-14,0,0],fE:[22,14,0,0]}),solta=com(G,{h:[-25,41],inc:-.06,cab:[25,0,8],th:-.02,ab:1,bp:[-3,8,39],bth:.24,blv:.4,fD:[32,-14,0,0],fE:[30,14,0,0],orelha:1});
  const p=chave([[0,G],[3,puxa],[4,com(puxa,{th:.5,ab:.5})],[5,solta],[7,solta],[8,solta],[11.4,G]],i);if(i>=5&&i<8)p.treme=[0,1,-1][i-5];p.quente=u01(i<5?i/4:1-(i-7)/3);p.fumo=i>8;p.cs=i*.5;return p;
 }
 if(est==='salta'){ // 0-2 agacha · 3-6 esticada no ar · 7-9 pousa
  const ag=com(G,{h:[-24,33],inc:-.12,fD:[30,-13,0,0],fE:[28,13,0,0],tD:[-22,-11,0,.2],tE:[-20,11,0,.2],cab:[19,0,6],th:.06,ab:.3,bp:[0,5,37],bth:.1,cp:[-26,-16,28],garra:.7}),sobe=com(G,{h:[-24,46],inc:.42,fD:[54,-11,56,-.5],fE:[52,11,60,-.5],tD:[-54,-10,10,-1],tE:[-52,10,14,-1],cab:[22,0,8],th:.16,ab:.9,bp:[-6,5,36],bth:.3,bab:.8,cp:[-40,-12,16],garra:1,orelha:1,vento:1}),desce=com(G,{h:[-28,54],inc:-.16,fD:[52,-12,26,.3],fE:[50,12,30,.3],tD:[-60,-10,32,-1.3],tE:[-58,10,36,-1.3],cab:[23,0,5],th:-.14,ab:1,bp:[-2,5,38],bth:.1,bab:1,cp:[-38,-12,30],garra:1,orelha:1,vento:1}),pousa=com(G,{h:[-22,38],inc:-.26,fD:[33,-14,0,0],fE:[31,14,0,0],tD:[-30,-13,0,.2],tE:[-28,13,0,.2],cab:[21,0,3],th:-.2,ab:.7,bp:[12,5,34],bth:-.4,cp:[-8,-20,48],garra:1});
  const p=chave([[0,G],[1.2,ag],[2.2,com(ag,{h:[-24,31]})],[3.2,sobe],[4.4,sobe],[6.2,desce],[7,pousa],[7.8,pousa],[9.8,G]],i);p.cs=i*.6;p.sino=i<7?-3:3;return p;
 }
 if(est==='agradece'){ // 0-1 ergue o queixo · 2-7 reverência com as três cabeças · 8-9 volta
  const pompa=com(G,{inc:.14,cab:[17,0,15],th:.3,bp:[5,5,43],cp:[-10,-22,50]}),curva=com(G,{h:[-25,45],inc:-.5,fD:[42,-13,0,0],fE:[40,11,0,0],tD:[-29,-12,0,0],tE:[-27,12,0,0],cab:[20,3,-1],th:-.5,lv:.16,bp:[20,7,29],bth:-.7,cp:[2,-26,38],cd:[.8,-.1,-.7],fecha:1});
  const p=chave([[0,G],[1,pompa],[2.4,curva],[4,com(curva,{cab:[20,3,-2.4],bp:[21,7,27]})],[5.6,curva],[7,com(curva,{cab:[20,3,-2.4],bp:[21,7,27]})],[9.6,G]],i);p.fecha=i>1&&i<8;p.cs=i*.5;p.sino=i&1?2:-1;return p;
 }
 if(est==='chifre'){ // o bode manda: 0-4 estica o pescoço · 5 crava os chifres ao lado do corpo · 6-9 preso · 10-11 solta
  const sobe=com(G,{h:[-26,40],cab:[19,7,9],lv:.3,th:.22,bp:[-9,4,47],bth:.62,bab:1,orelha:1}),crava=com(G,{h:[-25,30],inc:.02,tor:-6,fE:[26,20,0,0],fD:[30,-9,0,0],tE:[-31,17,0,0],tD:[-27,-8,0,0],cab:[20,9,6],lv:.36,th:.1,ab:.6,bp:[12,-36,-8],bth:-1.05,blv:-.5,cp:[-22,-16,50],orelha:1});
  const p=chave([[0,G],[3.4,sobe],[4.4,com(sobe,{bp:[-12,4,46]})],[5,crava],[9,crava],[10,com(crava,{bp:[12,-30,6],bth:-.8,h:[-25,34]})],[11.6,G]],i);if(i>5&&i<10)p.treme=i%2?1.2:-1.2;p.brilhoB=i<10;p.cs=i*.5;p.sino=i&1?3:-3;return p;
 }
 if(est==='berro'){ // 0-3 puxa o ar · 4-8 berra com a língua de fora; o leão não aguenta · 9 volta
  const puxa=com(G,{bp:[-7,5,43],bth:.5,bab:.2,cab:[21,-3,6],th:-.16,lv:-.16}),solta=com(G,{h:[-26,39],bp:[19,5,38],bth:.06,bab:1.25,cab:[20,-6,-1],th:-.42,lv:-.26,orelha:1,fecha:1,cp:[-26,-26,36],cd:[-.4,-.9,-.2]});
  const p=chave([[0,G],[2.6,puxa],[3.4,puxa],[4,solta],[8,solta],[9.8,G]],i);p.fecha=i>3&&i<9;p.lingua=i>3&&i<9;if(p.fecha)p.tremeB=i%2?1:-1;p.brilhoB=i>1&&i<9;p.cs=i*.5;p.sino=i&1?4:-4;return p;
 }
 if(est==='laco'){ // a cobra sai para trabalhar; o leão acompanha com os olhos
  const a=i/8*PI*2;return com(G,{h:[-25,37+sin(a*2)*.6],inc:.08,cab:[18,-5+sin(a)*3,8],lv:-.2+sin(a)*.3,ab:.2,bp:[4,8,39+sin(a)],bab:i%4===1?.3:0,blv:sin(a)*.3,fD:[27,-15,0,0],fE:[25,15,0,0],tD:[-31,-14,0,0],tE:[-28,14,0,0],cs:a,semc:1});
 }
 if(est==='bola'){ // 0-3 o leão joga para cima · 4-7 cabeçada do bode · 8-11 a cobra rebate
  const l0=com(G,{h:[-26,38],cab:[21,0,0],th:-.45,ab:.7,bp:[2,6,40]}),l1=com(G,{h:[-28,42],inc:.22,cab:[15,0,17],th:.85,ab:1,bp:[-4,6,42],bth:.3}),b0=com(G,{cab:[20,-5,7],lv:-.2,bp:[-12,5,41],bth:.5}),b1=com(G,{h:[-24,39],cab:[20,-5,3],lv:-.2,th:-.2,bp:[21,5,34],bth:-.7,orelha:1}),c0=com(G,{cp:[-36,-20,24],cd:[-.5,-.2,.6],cab:[20,-5,7],lv:-.4}),c1=com(G,{h:[-24,40],cp:[22,-28,46],cd:[1,.2,-.4],boc:.6,cab:[20,2,4],bp:[4,10,39]});
  const p=chave([[0,G],[1,l0],[2,l1],[3,com(l1,{ab:.7})],[4.2,b0],[5,b0],[6,b1],[7,b1],[8.2,c0],[9,c0],[10,c1],[11,c1]],i);p.quente=i<3?1:0;p.brilhoB=i>3&&i<8;p.brilhoC=i>7;p.cs=i*.7;p.sino=i&1?2:-2;return p;
 }
 if(est==='final'){ // as três atacam juntas: corpo baixo, bocas abertas, cada uma para o seu lado
  const a=i/8*PI*2,s=i%2?1:-1;return com(G,{h:[-26,38+s*.6],inc:.12,fD:[30,-17,0,0],fE:[28,17,0,0],tD:[-33,-15,0,0],tE:[-30,15,0,0],cab:[22,s*.8,8],th:.04,ab:1,quente:1,bp:[2,9+s,42],bth:.2,bab:1.1,lingua:1,brilhoB:1,cp:[-10+cos(a)*4,-30+sin(a)*3,48],cd:[.6,-.6,.1],boc:1,brilhoC:1,cs:a,orelha:1,garra:1,sino:s*3});
 }
 if(est==='briga'){ // o fôlego acabou e o bode põe a culpa no leão: cabeçada, resposta, e a cobra não quer ver
  const a=i/8*PI*2,bate=i===2||i===6;return com(G,{h:[-26,34],inc:-.02,fD:[28,-16,0,0],fE:[24,15,0,0],tD:[-30,-14,0,0],tE:[-26,14,0,0],cab:[bate?21:15,-4,bate?0:11],th:bate?-.3:.5,lv:bate?-.1:.34,ab:bate?.2:i%2?.7:.3,bp:bate?[21,3,25]:[3,7,41+sin(a*2)],bth:bate?-.8:-.35,bab:bate?0:i%2?.7:.2,cp:[-24,-30+sin(a)*2,16],cd:[.3,-.6,-.7],fechaC:1,cs:a,tonto:bate?1:0,orelha:1,sino:bate?3:0});
 }
 if(est==='urro'){ // empina com as três cabeças ao mesmo tempo, e a juba pega fogo
  const s=i%2?1:-1,junta=com(G,{h:[-24,32],inc:-.1,cab:[17,0,0],th:-.5,bp:[10,5,30],bth:-.6,cp:[-20,-18,26],fD:[26,-14,0,0],fE:[24,14,0,0]}),ar=com(G,{h:[-20,37],inc:.86,fD:[36,-26,62,-.7],fE:[34,26,66,-.7],tD:[-28,-15,0,0],tE:[-22,15,0,0],cab:[17,0,13],th:.4,ab:1.1,bp:[-6,9,42],bth:.62,bab:1.2,cp:[-34,-34,46],cd:[.7,-.5,.4],boc:1,garra:1,orelha:1}),p=chave([[0,G],[2.6,junta],[4.4,ar],[8,ar],[10.6,G]],i);p.quente=u01((i-2)/2);if(i>3&&i<9)p.treme=s;p.lingua=i>3&&i<9;p.cs=i;p.sino=s*3;return p;
 }
 // Morte: empina, as patas cedem, o bode despenca, a juba apaga e ela tomba de lado.
 const p=chave([[0,com(G,{h:[-22,38],inc:.7,fD:[34,-24,46,-.6],fE:[32,22,50,-.6],cab:[16,0,14],th:.6,ab:1.1,bp:[-6,8,42],bth:.7,bab:1.2,cp:[-26,-32,46],boc:1})],[2,com(G,{h:[-24,33],inc:-.1,fD:[34,-18,0,.2],fE:[32,18,0,.2],cab:[19,2,3],th:-.2,ab:.6,bp:[12,14,28],bth:-.8,bab:.5,cp:[-18,-34,42],boc:.6})],[4.4,com(G,{h:[-26,24],inc:-.16,fD:[42,-19,0,.4],fE:[38,20,0,.4],tD:[-16,-20,0,.5],tE:[-14,20,0,.5],cab:[20,2,2],th:.1,ab:.5,bp:[14,26,8],bth:-1.2,cp:[-24,-36,14],cd:[.6,-.4,-.8]})],[6.4,com(G,{h:[-26,18],inc:-.1,fD:[46,-19,0,.5],fE:[43,20,0,.5],tD:[-10,-24,0,.6],tE:[-8,22,0,.6],cab:[21,1,3],th:.36,ab:.8,bp:[14,30,-2],bth:-1.4,cp:[-26,-36,-8],cd:[.8,-.5,-.1]})],[8.4,com(G,{h:[-26,13],inc:-.06,fD:[50,-20,0,.6],fE:[47,20,0,.6],tD:[-6,-26,0,.7],tE:[-4,22,0,.7],cab:[22,1,0],th:-.3,ab:.3,bp:[14,31,-4],bth:-1.5,cp:[-28,-36,-6],cd:[.9,-.4,0]})],[13,com(G,{h:[-26,11.6],inc:-.05,fD:[52,-20,0,.6],fE:[49,20,0,.6],tD:[-4,-27,0,.7],tE:[-2,22,0,.7],cab:[22.6,1,-1],th:-.36,ab:.15,bp:[14,31,-4.6],bth:-1.5,cp:[-30,-36,-5],cd:[.9,-.4,0]})]],i);
 return com(p,{cs:i<6?i*.6:3.6,garra:.2,fim:i>=8,apaga:u01((i-1.4)/2),fechaC:i>=6,semc:i>=11,sino:i<5?i%2*3:0,frio:u01((i-5)/4)});
}
/* ═══ Peles ═══ */
const mat=(cs,o={})=>({cs,linha:cs[0],dobra:cs[1],...o});
const tufo=(cs,passo,n,o={})=>mat(cs,{det:({v,a,b})=>{const d=(a+abs(b*n%1-.5)*4)%passo;return d<1.1?v-.17:d>passo-1.4?v+.08:v},...o});
const PELO=mat(C.pelo),FELPA=tufo(C.pelo,6,3.2),LA=tufo(C.bode,4.6,3.1),LISO=mat(C.bode),LAF=tufo(C.bode,5,2.3,{chao:.16}),LAE=mat(C.bode,{det:({v})=>v-.14});
const VENTRE=mat(C.ventre,{linha:C.pelo[0],det:({v,b})=>{for(const q of [-.5,0,.5])if(b>q&&b<q+.13)return v-.22;return v}});
const anel=(cs,o={})=>mat(cs,{chao:0,sombra:.1,pinta:({a,tom})=>{const q=a%5.4;return q<1.1?cs[max(0,tom-2)]:q>4.4?cs[min(5,tom+1)]:null},...o}),CHIFRE=anel(C.chifre),ACESO=anel(['#5a5a24','#8f9a3a','#c6d85e','#ecffa0','#ffffff','#ffffff'],{linha:C.chifre[0]});
const BRONZE=mat(C.bronze,{chao:0}),FERRO=mat(C.ferro,{chao:0,sombra:.1}),COURO=mat(C.couro,{chao:0,pinta:({a,tom})=>F(a/2.4)%3===0?C.bronze[min(5,tom+2)]:null}),BOCA=mat(C.boca,{sombra:.05,chao:0}),UNHA=mat(C.unha,{chao:0}),PEDRA=mat(C.roxo,{chao:0});
const ESCAMA=escama('verde'),ESCF={...ESCAMA,pinta:null,det:({v,a,b})=>((a+(F(b*3+9)%2)*1.6)%3.2)<.9?v-.24:v-.08};
const eixos=(p,th,l=0,k=1)=>{const c=cos(th),s=sin(th),g=cos(l),h=sin(l),P=(a,q,b)=>{a*=k;q*=k;b*=k;const f=a*c-b*s;return [p[0]+f*g-q*h,p[1]+q*g+f*h,p[2]+a*s+b*c]};return {P,e:(a,q,b)=>tira(P(a,q,b),p)}};
const sorte=(x,y=0)=>{const n=sin(x*127.1+y*311.7)*43758.5453;return n-F(n)};
/* ═══ Leão ═══ p = meio do crânio. */
const KL=1.2;
function leao(t,v,p,o){
 const {P,e}=eixos(p,o.th,o.lv,KL),ab=o.ab,q=ab*.82,J=(a,l,b)=>P(a*cos(q)+b*sin(q)-1*sin(q),l,-5-1.4*ab-a*sin(q)+b*cos(q)),quente=o.quente||0,frio=o.frio||0,M=(g,pts,m,x)=>t.membro(g,pts.map(([c,r])=>[c,r*KL]),m,x);
 const cs=frio>.5?['#17121c','#2b2430','#433a48','#5f5562','#7e737f','#9c9099','#bcb0b4']:quente>.5?[...C.juba.slice(1),'#fff2a8']:C.juba;
 // Mecha: raiz escura, ponta em brasa e um risco de fio no meio.
 const fio=(claro,ponta)=>mat(cs,{chao:.02,sombra:.12,det:({v:w,a,b})=>w+claro+(a>ponta?.2:a>ponta*.6?.08:0)-(abs(b+.1)<.16?.12:0)}),FUNDO=fio(-.2,17),MEIO=fio(-.1,14),FRENTE=fio(-.02,9),mov=o.cs||0;
 const mecha=(n,g,a,r0,L,f0,f1,w,m,dz)=>{const cx=sin(a),cz=cos(a),bal=sin(mov+n*1.9)*1.6,cai=(cz>0?1.5:3.4)*(L-r0)/12;M('juba'+g,[[P(f0,cx*r0,cz*r0),w],[P(mist(f0,f1,.4),cx*mist(r0,L,.42)+bal*.2,cz*mist(r0,L,.42)),w*.92],[P(mist(f0,f1,.75),cx*mist(r0,L,.78)+bal*.6,cz*mist(r0,L,.78)-cai*.4),w*.56],[P(f1,cx*L+bal,cz*L-cai),.4]],m,{k:1,parte:2+n%5,dz})};
 t.massa('jubaA',P(-7,0,-1),[e(10,0,0),e(0,14,0),e(0,0,14)],FUNDO,{k:3});
 for(let i=0;i<14;i++){const a=(i+.5+(sorte(i,3)-.5)*.5)/14*PI*2,c=cos(a);mecha(i,'A',a,10,(21+sorte(i)*5)*(c<-.2?1.24:c>.7?.9:1),-8,-15,4.6,FUNDO,0)}
 for(let i=0;i<13;i++){const a=(i+(sorte(i,5)-.5)*.5)/13*PI*2,c=cos(a);mecha(i,'B',a,8.6,(16.4+sorte(i,1)*5)*(c<-.2?1.3:c>.7?.94:1),-3,-9,3.9,MEIO,.4)}
 for(let i=0;i<11;i++){const a=(i+.5+(sorte(i,7)-.5)*.3)/11*PI*2,c=cos(a);if(c<-.8)continue;mecha(i,'C',a,7.4,(12+sorte(i,2)*3)*(c<-.2?1.24:1),1,-2.4,3,FRENTE,.9)}
 // Queixo, barba clara e goela.
 M('queixo',[[J(-1,0,-.4),5.4],[J(6,0,-1),4.4],[J(11.6,0,-.4),3.2]],PELO,{dz:.8});M('queixo',[[J(8,0,-3),3],[J(9,0,-7),1.8],[J(8,0,-11),.5]],mat(C.ventre,{linha:C.pelo[0]}),{k:1.6,parte:2,dz:.8});
 if(ab>.24){M('goela',[[J(1,0,3),5],[J(10,0,2),3.2]],BOCA,{dz:1});if(ab>.6)M('lingua',[[J(3,0,2.4),2.8],[J(11,0,1.6),2.4]],mat(['#6a1424','#a82c40','#e2606c','#ffa09a'],{chao:0}),{dz:1.4})}
 // Crânio comprido e baixo, maçãs marcadas, ponte do focinho larga e beiços claros.
 t.massa('leao',P(-1,0,1.6),[e(8.6,0,0),e(0,8.6,0),e(0,0,7.4)],PELO,{k:4,dz:1});
 for(const s of [-1,1]){
  t.massa('leao',P(3,s*6,-2.8),[e(5.4,0,0),e(0,3.4,0),e(0,0,4.2)],PELO,{k:2,parte:5+s,dz:1});
  t.massa('leao',P(12.6,s*2.9,-3),[e(4.2,0,0),e(0,3.4,0),e(0,0,3)],mat(C.ventre,{linha:C.pelo[0]}),{k:1,parte:s<0?3:4,dz:1});
  M('orelha'+s,[[P(-2,s*7.4,7.4),3.4],[P(-4-o.orelha*4,s*(11+o.orelha),12-o.orelha*4),1.5]],PELO,{dz:2.4});
  // Sobrancelha pesada: é ela que dá a cara de poucos amigos.
  M('testa'+s,[[P(7.6,s*1.6,5),1.7],[P(5.4,s*7.6,7.8),1.8]],mat(C.pelo.slice(0,6)),{dz:1.6});
 }
 M('leao',[[P(2,0,5),5],[P(8,0,2.2),3.9],[P(13.6,0,.4),3.5]],PELO,{k:2.4,parte:2,dz:1});
 o.pontos.leao=P(15,0,-4.6);if(v.costas)return;
 // Nariz, olhos e presas.
 t.fim(P(17,0,1),(c,x,y)=>v.lado?carimbo(c,x,y+1,['kkkk','krrk','.kkk'],{k:'#1c060e',r:'#7a2f3e'}):carimbo(c,x,y+1,['kkkkkkk','krrkrrk','.kkkkk.','..kkk..','...k...'],{k:'#1c060e',r:'#7a2f3e'}),12);
 const fechado=o.fecha||o.fim||o.tonto,iris=quente>.5?'#fff6c0':'#ffd23a',borda=quente>.5?'#ffb23a':'#e07a1c',K={k:C.pelo[0],i:iris,b:borda,w:'#fffdf0'};
 for(const s of v.lado?[-1]:[-1,1])t.fim(P(9.6,s*4.6,2),(c,x,y)=>{
  if(fechado)return carimbo(c,x,y,o.tonto?['k..k','.kk.','k..k']:['......','kkkkkk','.kkkk.'],K);
  if(v.lado)carimbo(c,x,y,['.kkkkk','kikwik','.kbiik','..kkk.'],K);else carimbo(c,x,y,['kkk....','kkkkkk.','kwiikik','.biiikk','..kkkk.'],K,{vira:s>0!==(v.p([0,1,0])[0]>v.p([0,0,0])[0])});
  o.olhos.push([x,y]);
 },14);
 for(const s of v.lado?[-1]:[-1,1]){t.fim(P(13.8,s*3.2,-5.4),(c,x,y)=>{const n=ab>.3?7:5;for(let k=0;k<n;k++)c.caixa(x-(k<n-2?1:0),y+k-1,k<n-3?3:k<n-1?2:1,1,k<n-2?'#fffdf0':'#d9c49c')},14);if(ab>.4)t.fim(J(10,s*2.6,2.2),(c,x,y)=>{c.caixa(x-1,y-4,2,5,'#fffdf0')},14)}
}
/* ═══ Bode ═══ nasce em `base` e a cabeça fica em `p`. */
const KB=1.24;
function bode(t,v,base,o){
 const p=soma(base,o.bp),morto=(o.apaga||0)>.6,{P,e}=eixos(p,o.bth,o.blv,KB),ab=o.bab,q=ab*.62,J=(a,l,b)=>P(a*cos(q)+b*sin(q),l,-3-a*sin(q)+b*cos(q)),nuca=P(-5,0,-3),m=mist(base,nuca,.5),meio=soma(m,[-5.4,0,1]),M=(g,pts,mt,x)=>t.membro(g,pts.map(([c,r])=>[c,r*KB]),mt,x);
 // Pescoço grosso de lã que se curva para trás, com avental de mechas e o sino.
 t.membro('bodep',[[soma(base,[1,0,-4]),13],[mist(base,meio,.5),11],[meio,8.8],[nuca,6.4]],LA,{k:4,dz:-.4});
 for(let i=0;i<15;i++){const k=i/14,r=mist(soma(base,[4,0,2]),P(-3,0,-4),k),s=i%3-1,w=sin((o.cs||0)+i)*1.2,a=mist(12,5,k);t.membro('bodet',[[soma(r,[s?0:3,s*a*.6,1]),4],[soma(r,[s?1.6:5.4,s*(a*.88+w*.4),-5]),3],[soma(r,[s?2:5.6,s*(a+w)+w,-12]),.5]],LA,{k:1,parte:2+i%4,dz:.3})}
 {const g=mist(meio,nuca,.2),volta=n=>Array.from({length:n+1},(_,i)=>{const a=(i/n-.5)*PI*2;return [soma(g,[cos(a)*8.6,sin(a)*9,cos(a)*-3]),1.7]});t.membro('coleira',volta(16),COURO,{dz:1.2});
 const n=soma(g,[10.4,(o.sino||0)*.8,-8]);t.massa('sino',n,[[3,0,0],[0,3.6,0],[0,0,4]],BRONZE,{dz:2.4});t.fim(soma(n,[3,0,-3.6]),(c,x,y)=>c.caixa(x-1,y,2,2,C.bronze[0]),7)}
 // Queixo com barba trançada.
 M('bqueixo',[[J(0,0,0),3.8],[J(8,0,-.6),2.8],[J(13,0,-.2),2.1]],LISO,{k:2,dz:.6});
 M('bbarba',[[J(10,0,-2),2.8],[J(10.4,0,-7),2.3],[J(9.4,0,-12),1.9],[J(8.6,0,-18),.5]],LA,{k:1,dz:.7});M('bbarba',[[J(9.8,0,-10),2.3],[J(9.6,0,-11),2.3]],BRONZE,{parte:3,dz:.9});
 if(ab>.1){M('bgoela',[[J(2,0,1.8),3.2],[J(10,0,1.2),2.4]],BOCA,{dz:.8});if(o.lingua)M('blingua',[[J(6,1,1),2],[J(14,2,0),1.9],[J(17,3,-4),1.2]],mat(['#6a1424','#a82c40','#e2606c','#ffa09a'],{chao:0}),{dz:1.4})}
 // Crânio estreito, testa alta e focinho comprido com risca clara.
 t.massa('bodec',P(-1,0,1.6),[e(7,0,0),e(0,6,0),e(0,0,6.2)],LISO,{k:3,dz:.8});
 M('bodec',[[P(2,0,1.4),5.2],[P(9,0,-.8),3.9],[P(16,0,-2.4),3.3]],LISO,{k:2.6,dz:.8});
 M('brisca',[[P(3,0,5.8),1.5],[P(9,0,2.2),1.4],[P(15,0,0),1.3]],mat(C.bode.slice(3),{chao:0}),{dz:1.6});
 M('btopete',[[P(0,0,7),2.6],[P(5,1,7.2),2],[P(8.4,2,4.6),.5]],LA,{dz:2});
 const fi=.95;
 for(const s of [-1,1]){
  M('borelha'+s,[[P(-2,s*5.4,.8),2.2],[P(-2,s*10.6,-1.4-o.orelha*1.6),2.4],[P(-2.4,s*14.6,-5-o.orelha*2),.5]],LISO,{dz:3});
  // Voluta: o plano da espiral abre para fora, então ela aparece de frente e de lado.
  const h=[];for(let n=0;n<=20;n++){const k=n/20,a=PI-k*PI*2.02,r=mist(11.4,6.4,k),x=11.4+cos(a)*r,y=sin(a)*r,w=k*k*7;h.push([P(-1-x*cos(fi)+w*sin(fi),s*(2.6+x*sin(fi)+w*cos(fi)),6.4+y),mist(4.3,.8,k**1.4)])}
  M('bchifre'+s,h,o.brilhoB?ACESO:CHIFRE,{k:.5,dz:.8});
 }
 o.pontos.bode=P(17,0,-3.6);if(v.costas)return;
 for(const s of v.lado?[-1]:[-1,1])t.fim(P(4.6,s*4.7,1.8),(c,x,y)=>{
  if(morto||o.tonto&&o.fim)return void c.linha(x-2,y,x+2,y,C.bode[0]);const g=o.brilhoB?'#ffffff':'#c4ff62';
  carimbo(c,x,y,v.lado?['kkkkk','ggggk','kkggk','.kkk.']:['kkkkk','kgggk','kkkkk','.ggg.'],{k:C.bode[0],g});o.olhos.push([x,y]);
 },11);
 t.fim(P(19.4,0,-1.6),(c,x,y)=>carimbo(c,x,y,v.lado?['kk.','k..']:['k..k','.kk.','.kk.'],{k:C.boca[0]}),9);
}
/* ═══ Serpente ═══ grossa na raiz, sobe por trás em S e olha por cima do lombo. */
function cobra(t,v,H,o,raiz){
 const z=soma(H,o.cp),d=norma(o.cd),onda=o.cs||0,b=soma(raiz,[-24,-4,2]),c=soma(soma(z,d,-26),[-8,-2,4]),N=20,pts=[];
 for(let i=0;i<=N;i++){const k=i/N,m=1-k,p=[0,1,2].map(n=>m**3*raiz[n]+3*m*m*k*b[n]+3*m*k*k*c[n]+k**3*z[n]),w=sin(k*PI);pts.push([[p[0]+sin(onda+k*7)*2*w,p[1]+cos(onda+k*6)*2.8*w,max(3.6,p[2]+sin(onda+k*8)*1.6*w)],mist(8.4,4.6,k**.8)*(k>.84?1+(k-.84)*1.2:1)])}
 let L=0;for(let i=1;i<=N*.7;i++)L+=hypot(...tira(pts[i][0],pts[i-1][0]));const pele=ESCAMA.pinta;t.membro('cobra',pts,{...ESCAMA,pinta:q=>q.a>L&&q.a<L+3.4?C.bronze[min(5,q.tom+(q.a<L+1.2?1:0))]:pele(q)},{k:2});
 o.pontos.cobra=cabecaCobra(t,v,z,d,{boc:o.boc||0,k:1.12,capelo:o.boc>.3?1.15:.86,brilho:o.brilhoC,fecha:o.fechaC,lin:o.lin,olhos:o.olhos});
}
/* ═══ Corpo ═══ */
function quimera(dir,est,i){
 const v=vista(dir,CX,PE,.4),o=pose(est,i),t=new Talhe(LARG,ALT,v),ci=cos(o.inc),si=sin(o.inc);if(o.treme)t.o[0]+=o.treme;
 // Juba, barba e lã param no chão em vez de atravessar.
 const mb=t.membro.bind(t);t.membro=(g,l,...r)=>mb(g,l.map(([p,w])=>p[2]<w*.6?[[p[0],p[1],w*.6],w]:[p,w]),...r);
 o.olhos=[];o.pontos={};
 const H=[o.h[0],0,o.h[1]],S=[H[0]+ESPINHA*ci,o.tor,H[2]+ESPINHA*si],E=(k,f,l,u)=>{const p=mist(H,S,k);return [p[0]+f*ci-u*si,p[1]+l,p[2]+f*si+u*ci]},ex=(f,l,u)=>[f*ci-u*si,l,f*si+u*ci];
 // ── Traseiras de bode: coxa lanosa, jarrete para trás, canela seca e casco fendido.
 for(const [pe,s,n] of [[o.tD,-1,'tD'],[o.tE,1,'tE']]){
  const pt=pe[3],p=[pe[0],pe[1],pe[2]+3],j0=E(0,1,s*9.6,-3),ja=soma(p,[-6.4*cos(pt)-2*sin(pt),0,13.4*cos(pt)-7*sin(pt)]),[jo,jr]=dobra(j0,ja,17,17,[1,s*.24,.15]);
  t.membro(n,[[j0,12],[mist(j0,jo,.6),10],[jo,7]],LA,{k:4});t.membro(n,[[jo,7],[mist(jo,jr,.5),5.8],[jr,4.3]],LA,{k:3});
  for(let k=0;k<4;k++){const r=soma(mist(j0,jo,.3+k*.22),[-6,s*3,-2]);t.membro(n,[[r,3],[soma(r,[-3.4,s*1.4,-7]),.5]],LA,{k:1,parte:3+k,dz:.3})}
  t.membro(n,[[jr,4.3],[mist(jr,p,.55),3.7],[p,4.2]],LISO,{k:2,parte:2});t.membro(n,[[soma(jr,[-1,0,0]),2.6],[soma(jr,[-5,0,-3]),.5]],LA,{k:1,parte:7});
  for(const w of [-1.9,1.9])t.membro('casco'+n+w,[[soma(p,[0,w*1.2,-.4]),3.3],[soma(p,[3.8*cos(pt),w*1.4,-1.4-3*sin(pt)]),2.8]],UNHA,{k:0,dz:.5});
  t.membro(n,[[mist(jr,p,.6),4.5],[mist(jr,p,.78),4.7]],BRONZE,{k:0,parte:8,dz:.2});
 }
 // ── Tronco: garupa de escama, lombo de lã, costelas e peito de leão.
 t.massa('tronco',E(0,-2,0,0),[ex(13.6,0,0),[0,13.4,0],ex(0,0,13.4)],LA,{k:6});
 t.massa('tronco',E(.36,0,0,-1.6),[ex(16,0,0),[0,13,0],ex(0,0,12.4)],LA,{k:6});
 t.massa('tronco',E(.7,0,0,-1.8),[ex(16,0,0),[0,14.6,0],ex(0,0,14.6)],PELO,{k:5});
 t.massa('tronco',E(1,-1,0,-1),[ex(14.6,0,0),[0,17,0],ex(0,0,17)],PELO,{k:6});
 t.massa('tronco',E(.62,2,0,-7),[ex(17,0,0),[0,8.4,0],ex(0,0,7.4)],{...VENTRE,det:({v:w,a,b,x})=>((x%5)+5)%5<1?w-.18:w},{k:1,parte:2});
 t.massa('tronco',E(1,9,0,-6),[ex(6,0,0),[0,9.6,0],ex(0,0,9.6)],VENTRE,{k:2,parte:2});
 // Tufos na divisa: a lã avança sobre o pelo, a escama avança sobre a lã.
 for(let j=0;j<3;j++)for(let n=0;n<13;n++){
  const a=(n/12-.5)*PI*1.5+(j%2?.12:0),l=sin(a),u=cos(a),r=13.4,k=.6-j*.17+(sorte(n,j)-.5)*.06,cai=4+4*abs(l);
  t.membro('la'+j,[[E(k,0,l*r,u*r-1.8),3.6],[E(k+.04,1,l*(r+1.6),u*r-2-cai*.6),2.8],[E(k+.1,1.4,l*(r+1.4),u*r-2-cai*1.7),.5]],LAF,{k:1.4,parte:2+n%4,dz:.5-j*.1});
 }
 for(let n=0;n<9;n++){const a=(n/8-.5)*PI*1.1,l=sin(a),u=cos(a),r=12.2;t.membro('garupa',[[E(-.2,-4,l*r*.72,u*r*.8+1),4.4],[E(-.02,-1,l*r*.95,u*r+.6),3.4],[E(.16+(n%2)*.07,0,l*r,u*r),.6]],ESCF,{k:2.6,parte:2+n%3,dz:.3})}
 // ── Dianteiras de leão: espádua larga, antebraço forte, pata com garras.
 for(const [pe,s,n] of [[o.fD,-1,'fD'],[o.fE,1,'fE']]){
  const pt=pe[3],p=[pe[0],pe[1],pe[2]+3.2],j0=E(1,0,s*13,-4),pu=soma(p,[-2.6*cos(pt)-1.6*sin(pt),0,6.6*cos(pt)-3*sin(pt)]),[co,pm]=dobra(j0,pu,16.4,17,[-1,s*.34,-.1]);
  t.massa('ombro'+n,E(1,-1,s*12,1),[ex(10,0,3),[0,7.4,0],ex(-2,0,12.6)],PELO,{k:3,parte:2,dz:.4});
  t.membro('ombro'+n,[[j0,10],[mist(j0,co,.6),9],[co,7.2]],PELO,{k:4});t.membro('ombro'+n,[[co,7.2],[mist(co,pm,.35),7.8],[mist(co,pm,.8),6],[pm,5.8]],PELO,{k:3});
  t.membro('ombro'+n,[[soma(co,[0,s*1,0]),3.4],[soma(co,[-5.4,s*1.4,-3.4]),.6]],FELPA,{k:1,parte:3});
  t.membro('ombro'+n,[[mist(co,pm,.46),8.2],[mist(co,pm,.8),7]],{...FERRO,pinta:({a,tom})=>a<1.6||a>4.6&&a<7?C.bronze[min(5,tom+1)]:null},{k:0,parte:4,dz:.3});
  t.massa('ombro'+n,soma(p,[2*cos(pt),0,-.4-1.4*sin(pt)]),[[7.8*cos(pt),0,-7.6*sin(pt)],[0,7.8,0],[4.4*sin(pt),0,4.8]],PELO,{k:2,parte:5});
  for(const [m,w] of [-1.5,-.5,.5,1.5].entries()){const r=soma(p,[(5.6+(m%3?1.6:0))*cos(pt),w*3.6,-1-6*sin(pt)]),a=soma(r,[(4.4+o.garra*2.4)*cos(pt),w*o.garra*.8,-1.2-(4+o.garra*2)*sin(pt)]);t.membro('ombro'+n,[[r,3.2],[mist(r,a,.5),2.8]],PELO,{k:.6,parte:6+m,dz:.4});t.membro('ombro'+n,[[mist(r,a,.8),1.8],[soma(a,[1.4*cos(pt),0,-1.4-1.4*sin(pt)]),.6]],UNHA,{k:0,parte:10,dz:1})}
  // Ombreira de três lâminas com barra de bronze e dois cravos.
  for(let k=0;k<3;k++)t.massa('ombreira'+n,E(1,-4.6+k*.8,s*(14+k*1.5),10-k*6),[ex(11.4-k*1.4,0,1.6),[0,5,s*-2],ex(-1.6,0,5.2)],{...FERRO,pinta:({a,b,tom})=>{const h=hypot(a,b);return h>.8&&b<.1?C.bronze[min(5,tom+1)]:null}},{k:0,parte:4-k,dz:2.2-k*.2,ab:[0,2]});
  for(const f of [-5,4])t.membro('cravo'+n+'o'+f,[[E(1,f-4,s*15,13),2.4],[E(1,f-6,s*18,20.4),.6]],BRONZE,{dz:2.4});
 }
 // ── Correias com a pedra roxa.
 for(const s of [-1,1])t.membro('correia',[[E(1,-1,s*11,11),1.7],[E(1,7,s*10.6,1),1.7],[E(1,14.4,s*3.4,-7.6),1.7]],COURO,{dz:1.6});
 t.membro('cilha',Array.from({length:13},(_,n)=>{const a=(n/12-.5)*PI*1.5;return [E(.6,0,sin(a)*12.8,cos(a)*13.4-1.8),1.7]}),COURO,{dz:1.2});
 t.massa('medalha',E(1,15,0,-9),[ex(2,0,0),[0,4.8,0],ex(0,0,4.8)],BRONZE,{dz:2.2});t.massa('gema',E(1,16.4,0,-9),[ex(1.6,0,0),[0,2.8,0],ex(0,0,2.8)],PEDRA,{dz:3});
 // ── Cauda, bode e leão.
 const raiz=E(0,-10,0,3);o.pontos.rabo=raiz;if(o.semc)t.membro('cobra',[[raiz,8.4],[soma(raiz,[-5,0,0]),7.4]],ESCAMA,{k:2});else cobra(t,v,H,o,raiz);
 {const b=E(.6,0,1,7);if(o.tremeB)o.bp=[o.bp[0]+o.tremeB*.6,o.bp[1]+o.tremeB*.8,o.bp[2]];bode(t,v,b,o)}
 const cb=soma(S,o.cab);t.membro('pescoco',[[E(1,-2,0,3),13],[mist(S,cb,.6),11.6],[cb,9]],PELO,{k:3,dz:-1});leao(t,v,cb,o);
 let q=t.talha();
 if(o.risco)q=riscos(q,v,S,o.risco,H);
 if(o.vento&&v.lado){const c=new Tela(LARG,ALT);for(const [l,u,k] of [[-10,26,24],[8,46,30],[0,64,18]]){const a=v.p([-46,l,u+o.h[1]-41]),b=v.p([-46-k,l,u+o.h[1]-41]);c.linha(...a,...b,C.pelo[5],2)}c.colar(q);q=c}
 if(o.fumo)for(let n=0;n<9;n++){const [x,y]=v.p(o.pontos.leao),k=(n/9+i*.2)%1;q.caixa(R(x+sin(n*3)*7-(v.lado?k*9:0)),R(y-4-k*20),2+n%2,2,n%2?'#6d6470':'#958a94')}
 q.olhos=o.olhos;q.pontos=Object.fromEntries(Object.entries(o.pontos).map(([n,p])=>[n,v.p(p)]));return q;
}
/* Rasgos no ar: 1 e -1 uma patada, 2 as duas descendo, 3 o coice para trás. */
function riscos(q,v,S,s,H){
 const c=new Tela(LARG,ALT),fita=(f,w0,cor)=>{let a=f(0);for(let n=1;n<=16;n++){const k=n/16,b=f(k),w=w0*k,h=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/h*w,ny=(b[0]-a[0])/h*w;c.poli([a[0]-nx*.9,a[1]-ny*.9,a[0]+nx*.9,a[1]+ny*.9,b[0]+nx,b[1]+ny,b[0]-nx,b[1]-ny],k>.62?'#fff8e0':k>.3?'#ffc25c':'#d9661f');a=b}};
 if(abs(s)===1)for(const [r,u] of [[24,20],[30,13],[36,5]])fita(k=>{const a=s*(-1.35+k*2.1);return v.p([S[0]+4+cos(a)*r,sin(a)*r,u-k*7])},2.4);
 else if(s===2)for(const l of [-19,-12,12,19])fita(k=>v.p([S[0]+8+sin(k*2.2)*22,l,66-k*64]),1.9);
 else for(const l of [-12,-5,5,12])fita(k=>v.p([H[0]-14-k*34,l,14+sin(k*1.9)*38]),3.2);
 const z=new Tela(LARG,ALT);if(v.costas!==(s===3)){z.colar(c);z.colar(q)}else{z.colar(q);z.colar(c)}return z;
}
const RITMO={idle:8,walk:8,corre:8,garra:14,coice:8,sopro:12,salta:10,agradece:10,chifre:12,berro:10,laco:8,bola:12,final:8,briga:8,urro:11,morte:14};
module.exports={LARG,ALT,CX,PE,C,RITMO,quadro:quimera,pose};
