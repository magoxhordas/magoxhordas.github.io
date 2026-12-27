/* Medusa, chefe final da onda 35, em duas fases que não dividem quase nada além das cobras:
     fase 1 · a Escultora: máscara de porcelana com aro de ouro, quíton de marfim, manto vinho, martelo e
              cinzel. O cabelo é penteado: coque com três cobras de pé e tranças grossas que caem nos ombros;
     fase 2 · sem máscara: sobrou um caco no lado esquerdo do rosto. Caveira de olho aceso, língua partida,
              capelo de naja com dois olhos pintados, garras, cauda branca manchada de sangue com ferrão.
   Os estados da segunda fase terminam em 2. Da cintura para baixo ela é serpente; `rabo` é o caminho da
   cauda no chão, em pontos [frente, esquerda, alto]: enrolada em pilha quando para, em S quando anda.
   Cada cobra do cabelo tem duas formas, penteada e arrepiada, e `al` mistura as duas. */
const {Tela}=require('./escultor.cjs'),B=require('./boneco.cjs'),{chave}=require('./piratas.cjs'),{Talhe}=require('./talhe.cjs'),{carimbo}=require('./gregos/base.cjs'),{cabeca:cobra,escama}=require('./serpe.cjs');
const {TINTA,soma,tira,norma,mist,u01,grampo,vista,esqueleto}=B;
const {sin,cos,PI,min,max,abs,hypot,round:R,floor:F}=Math;
const LARG=300,ALT=272,CX=150,PE=218;
const C={
 pele:['#321420','#6e333a','#a95f49','#d8966a','#f4c896','#ffeccb'],morta:['#0d1130','#262f58','#4a5a8c','#7f93bd','#b7cbe2','#eef6ff'],
 louca:['#3f3050','#83708e','#bfaebb','#e9dcd6','#fdf5ea','#ffffff'],osso:['#1a1630','#4c4768','#8a87a4','#c4c3cf','#ecebe6','#ffffff'],
 ouro:['#2c1410','#653414','#a5661d','#dc9d36','#fbcf6a','#fff4bc'],velho:['#160e20','#33203a','#5c3a4a','#8c5e54','#bf8c62','#ecc98c'],
 marfim:['#33263e','#6b5872','#a38f9f','#d6c6c4','#f5ebde','#ffffff'],trapo:['#15101f','#2f2740','#514662','#7b6d86','#a898a8','#d4c6cc'],
 vinho:['#1e0719','#4a0f30','#821c44','#ba3654','#e5686c','#ffb09c'],breu:['#10040f','#2a0a1f','#4d1230','#7a1f3c','#a83a4a','#d9756a'],
 cauda:['#06191f','#0a3439','#115a56','#1f8468','#46b07c','#93dc93'],alva:['#2a2140','#64587c','#9f95b2','#cfc7d4','#f1ecec','#ffffff'],sangue:['#22040e','#4c0a1a','#7a1224','#a81c2e','#cb2c38','#e8504c'],
 capelo:['#04100f','#0a2220','#123a34','#1e5a48','#36825c','#74b87a'],
 aco:['#141829','#333c58','#5f6f90','#96a9c4','#d0dee9','#ffffff'],cabo:['#1c0d16','#43211f','#75422c','#a86c40','#d49a60','#f2c890'],
 boca:['#1e060c','#4e1018','#a2303a','#e8606a'],lingua:['#3c0814','#86142a','#cc2c40','#ff6a6a'],unha:['#140c18','#3c3040','#8c7c8c','#efe6ea'],
};
const M1={quadril:52,tronco:26,pescoco:20,ombro:12.6,abre:8,coxa:20,canela:20,braco:15,ante:15},M2={...M1,tronco:28,pescoco:21,ombro:15,braco:19,ante:19};
/* ═══ Caminhos da cauda ═══ treze pontos cada um, para um virar o outro sem pular. */
const NR=13,arco=(a,r,u,k=.92)=>[cos(a)*r*k,sin(a)*r,u];
const PILHA=Array.from({length:NR},(_,n)=>{const k=n/(NR-1),a=-.5-k*PI*3.05;return arco(a,mist(17,46,min(1,k*1.35)),n<5?mist(17,15,n/5):mist(15,8,(n-5)/7))});
PILHA[NR-1]=[3,40,31];PILHA[NR-2]=[12,44,13];PILHA[NR-3]=[27,29,8];
const ANDA=ph=>Array.from({length:NR},(_,n)=>{const k=n/(NR-1);return [2-k*92,sin(ph-k*7.4)*(5+17*k)*min(1,k*4),k>.86?mist(7,24,(k-.86)/.14):mist(13,6,k)]});
// Na cena final a pilha vai para trás: é nela que o herói pisa.
const DEGRAU=PILHA.map(([f,l,u],n)=>[f*1.06-17,l*1.02,u+(f<0&&n<NR-3?3:0)]);
/* Primeira forma: o corpo desce da cintura, deita para trás e segue em S, sempre afinando. */
const ROLO=Array.from({length:NR},(_,n)=>{const k=n/(NR-1),a=-.62-k*PI*3.35;return arco(a,mist(14,40,min(1,k*1.25)),n<4?mist(15,11,n/4):mist(11,6,(n-4)/8))});
ROLO[NR-1]=[10,43,25];ROLO[NR-2]=[17,41,10];ROLO[NR-3]=[26,31,7];
// A mesma volta no chão, mas a ponta sai por trás e entra num buraco da laje.
const TOCA=[...Array.from({length:12},(_,n)=>{const k=n/11;return arco(-.62-k*PI*3.05,mist(14,33,min(1,k*1.2)),n<4?mist(15,11,n/4):mist(11,8.4,(n-4)/7))}),[-37,46,8]];
const DESLIZA=ph=>[[1,0,34],[-2,0,21],[-11,0,11.5],...Array.from({length:NR-3},(_,n)=>{const k=(n+1)/(NR-3);return [-14-k*100,sin(ph-k*8.2)*(8+13*min(1,k*2.6)),k>.84?mist(5,17,(k-.84)/.16):mist(9,5,k)]})];
const VOO=ph=>[[-8,0,25],[-20,0,23],...Array.from({length:NR-2},(_,n)=>{const k=(n+1)/(NR-2);return [-22-k*92,sin(ph-k*7.4)*(4+15*k),mist(23,15,k)+cos(ph-k*7.4)*5*k]})];
const G={b:0,f:0,inc:.04,gira:0,ql:0,maoD:[5,-18,-23],maoE:[14,15,-7],mD:[.5,-.3,-.8],cE:[.42,.3,.86],cab:[2,0,0],th:0,vl:0,ab:0,rabo:ROLO,cs:0,hs:0,al:0,frente:0,vento:0,mole:0,olho:0,lin:0,guizo:0,escorre:0};
const G2={...G,rabo:PILHA,cE:[.62,.1,-.78],mD:[-.5,-.28,.82],inc:.26,b:-2,cab:[8,0,-1],th:-.04,maoD:[17,-25,-17],maoE:[17,25,-17],al:1,ab:.3,lin:1,capelo:1};
const com=(o,...r)=>Object.assign({},o,...r);
function pose(est,i){
 const f2=est.endsWith('2'),e=f2?est.slice(0,-1):est,K=f2?G2:G,vivo=(n,k=1)=>({cs:i/n*PI*2*k,hs:i/n*PI*2*k});
 if(e==='idle'){const a=i/8*PI*2,q=sin(a);return com(K,{b:K.b+q*1.1,cs:a,hs:a,escorre:i/8*21,maoD:soma(K.maoD,f2?[sin(a)*1.4,0,-q]:[0,0,-q*.6]),maoE:soma(K.maoE,[0,0,q*.9]),cE:f2?K.cE:[.42+.1*cos(a),.3,.86],cab:soma(K.cab,[0,cos(a+.8)*1,q*.3]),ab:K.ab+(f2?q*.14:0),guizo:cos(a*2)*.8,th:K.th+q*.015})}
 if(e==='walk'){const a=i/8*PI*2,q=sin(a);return com(K,{...vivo(8),b:K.b-3+cos(a*2)*1.5,inc:K.inc+.15,ql:q*4.4,gira:q*.2,maoD:soma(K.maoD,[-q*(f2?5:2),0,1]),maoE:soma(K.maoE,[q*(f2?5:3),0,2]),cab:soma(K.cab,[2,-q*1.8,-1]),rabo:f2?ANDA(a):DESLIZA(a),solto:!f2,vento:.34,escorre:-i/8*21,guizo:sin(a*2)})}
 if(e==='chega'){ // desce enrolada, abre os olhos, gira o martelo e apresenta a obra: ela mesma
  const a=com(K,{b:-17,inc:.34,maoD:[13,-5,-3],maoE:[13,6,-6],mD:[.2,.5,.8],cE:[.2,-.5,.8],cab:[4,0,-4],th:-.4,fecha:1}),z=com(K,{b:7,inc:-.1,maoD:[2,-25,13],maoE:[9,21,-2],mD:[-.1,-.5,.9],cE:[.7,.6,.3],cab:[0,0,2],th:.14,al:.75,olho:1});
  return com(chave([[0,a],[2,a],[5,z],[7.4,com(z,{al:.9})],[10,K]],i),vivo(11),{fecha:i<3,olho:i>2&&i<8?1:0,guizo:i%2?1:-1,escorre:i*4});
 }
 if(e==='martelo'){ // 0-3 arma e varre de lado · 4-8 sobe com as duas mãos e desce · 9-11 volta
  const a=com(K,{b:-3,f:-3,inc:-.06,gira:-.85,maoD:[-4,-23,8],mD:[-.6,-.5,.6],maoE:[15,12,-4],cE:[.9,.2,.2],cab:[3,2,0],al:.4,bravo:1}),b=com(K,{b:-7,f:5,inc:.4,gira:.8,maoD:[25,7,-6],mD:[.7,.7,.05],maoE:[-2,22,-4],cE:[-.4,.7,.3],cab:[6,-2,-1],al:.6,vento:.2,bravo:1,ab:.6}),c=com(K,{b:6,f:-2,inc:-.24,gira:-.1,maoD:[-3,-9,27],mD:[-.75,-.1,.6],maoE:[3,9,24],cE:[-.2,.4,.8],cab:[2,0,1],th:.16,al:.9,bravo:1,ab:.3}),d=com(K,{b:-14,f:7,inc:.82,maoD:[21,-6,-21],mD:[.75,.05,-.5],maoE:[-3,23,2],cE:[-.4,.6,.5],cab:[8,0,-2],th:-.2,al:.7,frente:.1,bravo:1,ab:.9});
  const p=chave([[0,K],[2,a],[3,b],[4,com(b,{gira:.95})],[6,c],[7,com(c,{b:8})],[8,d],[9.4,d],[11.6,K]],i);p.risco=i===3?1:i===8?2:0;if(i===8)p.treme=1.2;return com(p,vivo(12,2),{bravo:i>0&&i<11,guizo:i%2?1:-1});
 }
 if(e==='bloco'){ // 0-2 encosta o cinzel no chão · 3 e 5 batidas · 6-9 ergue · 10-12 marretada · 13 volta
  const a=com(K,{b:-11,f:3,inc:.6,gira:-.3,maoE:[20,9,-19],cE:[.35,0,-.95],maoD:[9,-21,12],mD:[-.3,-.6,.75],cab:[6,1,-1],th:-.3}),t_=com(a,{b:-13,maoD:[17,2,-1],mD:[.45,.75,-.1],gira:.1}),c=com(K,{b:9,f:-3,inc:-.26,maoD:[-4,-8,28],mD:[-.8,-.1,.5],maoE:[-1,8,27],cE:[-.8,.1,.5],cab:[2,0,1],th:.3,al:1,bravo:1,ab:.4}),d=com(K,{b:-18,f:9,inc:.98,maoD:[21,-4,-20],mD:[.6,.05,-.78],maoE:[18,9,-14],cE:[.8,.4,.2],cab:[9,0,-2],th:-.1,al:.85,bravo:1,ab:1});
  const p=chave([[0,K],[2,a],[3,t_],[4,a],[5,t_],[6,com(a,{b:-8})],[8,c],[9,com(c,{b:11})],[10,d],[12.2,d],[13.8,K]],i);if(i===10)p.risco=2;p.treme=i===3||i===5?.8:i===10?1.4:0;p.faisca=i===3||i===5?1:0;return com(p,vivo(14,2),{bravo:i>6&&i<13,guizo:i%2?1:-1});
 }
 if(e==='esculpe'){ // 0-6 três toques no ar · 7-8 sopra o pó · 9-11 mostra a obra
  const a=com(K,{b:1,inc:.12,gira:-.2,maoE:[19,7,2],cE:[.95,-.1,.1],maoD:[6,-16,9],mD:[-.2,-.5,.85],cab:[3,1,0],vl:.12}),t_=com(a,{maoD:[13,1,4],mD:[.5,.8,.2],inc:.16}),s=com(K,{b:-2,inc:.3,maoE:[15,3,-3],cE:[.7,-.5,.4],maoD:[6,-17,-6],cab:[8,0,0],th:-.06,ab:.3}),z=com(K,{b:4,inc:-.08,gira:.3,maoD:[4,-27,4],mD:[.1,-.8,.6],maoE:[14,20,4],cE:[.7,.6,.4],cab:[1,-2,1],vl:-.24,al:.5,olho:1});
  const p=chave([[0,K],[1,a],[2,t_],[3,a],[4,com(t_,{b:2})],[5,com(a,{b:2})],[6,com(t_,{b:3})],[7,s],[8,s],[9,z],[10.4,z],[11.8,K]],i);p.faisca=[2,4,6].includes(i)?1:0;p.sopro=i===7||i===8?i-6:0;return com(p,vivo(12,2),{ab:i===7||i===8?.3:0,olho:i>8?1:0,guizo:i%2?.7:-.7});
 }
 if(e==='conta'){ // brincadeira de estátua: tapa os olhos com o braço e marca o ritmo com o martelo e o guizo
  const a=i/8*PI*2,q=sin(a*2);return com(K,{cs:a,hs:a*2,b:1+q*2,inc:-.02,gira:sin(a)*.26,ql:sin(a)*3,maoE:[12,-5,18],cE:[0,-.9,.35],cotE:[.5,1,.2],maoD:[10,-22,2+q*7],mD:[.2,-.45+q*.2,.85],cab:[1,sin(a)*2.4,1],vl:sin(a)*.12,fecha:1,al:.12,guizo:i%2?1.5:-1.5,dorme:1});
 }
 if(e==='olha'){ // 0 vira · 1-6 encara a arena inteira · 7 volta
  const z=com(K,{b:5,f:5,inc:.12,maoD:[-1,-24,-15],mD:[-.4,-.5,-.76],maoE:[24,11,8],cE:[.98,.1,.1],cab:[7,0,2],th:.02,al:1.12,olho:2,ab:.7}),p=chave([[0,com(K,{gira:-.5,b:-2,al:.5})],[1,z],[6,com(z,{b:4})],[7.8,K]],i);return com(p,vivo(8,2),{olho:i<7?2:1,treme:i===1?1.2:0,ab:i<7?.7:.2,guizo:0});
 }
 if(e==='solta'){ // 0-3 agarra uma trança · 4 arranca · 5-6 arremessa · 7-9 volta
  const a=com(K,{b:-1,inc:.02,gira:.3,maoE:[-1,15,20],cotE:[-.2,1,.5],cab:[2,-3,0],vl:-.2,al:.25}),b=com(K,{b:2,f:-3,inc:-.14,gira:.85,maoE:[-13,22,18],cotE:[-.4,1,.2],cab:[2,-2,1],th:.14,al:.7,ab:.8,bravo:1}),c=com(K,{b:-6,f:6,inc:.46,gira:-.7,maoE:[27,2,6],cab:[6,2,-1],th:-.1,al:.8,ab:.5,bravo:1}),p=chave([[0,K],[1.6,a],[3,com(a,{maoE:[-2,16,18]})],[4,b],[5,c],[6.4,c],[9.4,K]],i);return com(p,vivo(10,2),{semC:1,abre:1,naMao:i>2&&i<5,bravo:i===4||i===5||i===6,ab:i===4?.8:i<7&&i>4?.4:0,guizo:i%2?1:-1});
 }
 if(e==='gira'){ // 0-2 enrola · 3-7 varre com a cauda · 8-9 volta. A cauda comprida é pintada pelo jogo
  const a=com(K,{b:-6,inc:.2,gira:-.9,maoD:[1,-22,-15],mD:[-.3,-.45,-.84],maoE:[14,10,2],cE:[.6,-.5,.6],cab:[3,3,0],vl:-.3,al:.4,bravo:1}),z=com(K,{b:-10,f:2,inc:.32,gira:1,maoD:[9,-20,-13],mD:[.5,-.4,-.77],maoE:[-7,23,4],cE:[-.5,.8,.3],cab:[4,-3,0],vl:.35,al:.8,bravo:1,ab:.6}),p=chave([[0,K],[1.6,a],[2.4,a],[4.6,z],[7.4,com(z,{gira:1.1})],[9.4,K]],i);p.curto=i>0&&i<9?1:0;return com(p,vivo(10,2),{vento:i>2&&i<8?.3:0,bravo:i>0&&i<9});
 }
 if(e==='tonto'){const a=i/6*PI*2;return com(K,{cs:a,hs:a,b:f2?-13+sin(a*2):-10+sin(a*2),inc:.44,ql:sin(a)*4,maoD:f2?[13,-19,-24]:[10,-17,-20],mD:[.3,-.2,-.93],maoE:f2?[14,18,-25]:[10,4,17],cotE:f2?undefined:[.3,1,-.2],cE:[-.3,.95,-.1],cab:[6,sin(a)*4,-3],th:-.36,vl:sin(a)*.2,al:f2?.35:.1,mole:.75,ab:.3,tonto:1,lin:f2?1.5:0,capelo:.55})}
 if(e==='vira'){
  if(!f2){ // a porcelana racha e ela segura o rosto com as duas mãos
   const a=com(K,{b:-9,inc:.52,maoD:[14,-6,14],maoE:[14,6,14],cotD:[.1,-1,-.4],cotE:[.1,1,-.4],cab:[6,0,-3],th:-.42,al:.6});return com(chave([[0,K],[2.4,a],[9,com(a,{b:-15,inc:.68,al:1})]],i),vivo(10,3),{abre:1,semM:1,semC:1,treme:i>2?(i%2?1.4:-1.4):0,racha:i/9,olho:i>6?2:0,fecha:i>1&&i<7,ab:i>6?.6:0,guizo:i%2?1.6:-1.6})}
  // 0-2 encolhida, mãos no rosto · 3-4 arranca · 5-9 grita com o capelo aberto · 10-11 baixa
  const a=com(K,{b:-18,inc:.8,maoD:[17,-7,8],maoE:[17,7,8],cotD:[.1,-1,-.3],cotE:[.1,1,-.3],cab:[7,0,-4],th:-.5,capelo:.1,al:.3,lin:.2}),z=com(K,{b:13,inc:-.2,maoD:[-4,-37,16],maoE:[-4,37,16],cotD:[0,-1,-.3],cotE:[0,1,-.3],cab:[2,0,5],th:.46,ab:1.1,al:1.15,lin:1.8,capelo:1.16});return com(chave([[0,a],[2,a],[4,z],[9,z],[11.6,K]],i),vivo(12,4),{treme:i>3&&i<10?(i%2?1:-1):0,olho:i>2&&i<10?2:0,grita:i>3&&i<10});
 }
 if(e==='arpao'){ // 0-3 puxa a cabeça para trás · 4-9 língua esticada; quem pinta a língua é o jogo
  const a=com(K,{b:3,f:-7,inc:-.12,cab:[-1,0,4],th:.42,ab:.8,al:1.1,maoD:[2,-34,-2],maoE:[2,34,-2],lin:.4}),z=com(K,{b:-10,f:7,inc:.7,cab:[13,0,1],th:-.12,ab:1.15,al:.9,maoD:[19,-27,-26],maoE:[19,27,-26],semlin:1,vento:.3});return com(chave([[0,K],[3,a],[3.6,a],[4.4,z],[9,z]],i),vivo(10,2),{olho:1,semlin:i>3,grita:i>3,treme:i>5?(i%2?.8:-.8):0});
 }
 if(e==='voa'){const a=i/6*PI*2;return com(K,{cs:a,hs:a*2,b:-22+sin(a)*1.5,f:12,inc:1.12,cab:[14,0,5],th:.5,ab:1.1,al:1,vento:1,capelo:.8,maoD:[26,-15+sin(a)*3,3],maoE:[26,15-sin(a)*3,3],cotD:[0,-1,.2],cotE:[0,1,.2],rabo:VOO(a),solto:1,olho:1,semlin:1,grita:1})}
 if(e==='cacos'){ // 0-3 arranca lascas do próprio rosto · 4-5 arremessa · 6-9 acende o olhar
  const a=com(K,{b:-4,inc:.3,maoD:[13,-4,13],maoE:[13,5,13],cotD:[.1,-1,-.3],cotE:[.1,1,-.3],cab:[5,0,-2],th:-.2,capelo:.6}),z=com(K,{b:6,inc:-.04,maoD:[8,-37,14],maoE:[8,37,14],cab:[5,0,3],th:.14,ab:.8,al:1.1,capelo:1.12}),w=com(K,{b:2,f:3,inc:.22,maoD:[10,-34,-2],maoE:[22,17,8],cab:[9,0,1],ab:.5,al:1.1,capelo:1.1});return com(chave([[0,K],[2,a],[3,a],[4,z],[5,z],[6.4,w],[9,w]],i),vivo(10,2),{olho:i>4?2:1,fecha:i>0&&i<4,grita:i===4||i===5});
 }
 if(e==='pente'){ // 0-3 joga a cabeleira para trás · 4-9 crava as cobras no chão · 10 solta
  const a=com(K,{b:7,f:-4,inc:-.22,cab:[-2,0,4],th:.5,ab:.9,al:1.2,maoD:[2,-33,16],maoE:[2,33,16]}),z=com(K,{b:-19,f:8,inc:.94,cab:[10,0,-3],th:-.62,ab:.6,al:.6,crava:1,capelo:1,maoD:[17,-24,-25],maoE:[17,24,-25],lin:.4});const p=chave([[0,K],[2.4,a],[3.4,a],[4.4,z],[9,z],[10.8,K]],i);return com(p,vivo(11,2),{treme:i>4&&i<9?(i%2?1:-1):0,olho:i>2&&i<10?1:0,grita:i===3});
 }
 if(e==='aperta'){ // 0-3 abre os braços · 4-7 fecha o abraço
  const a=com(K,{b:4,inc:.04,maoD:[10,-36,2],maoE:[10,36,2],cab:[6,0,1],th:.1,ab:.7,al:1.05}),z=com(K,{b:-6,f:3,inc:.44,maoD:[19,6,-2],maoE:[17,-7,-7],cotD:[.4,-1,0],cotE:[.4,1,0],cab:[9,0,0],th:-.1,ab:.3,al:.7,capelo:1.12}),p=chave([[0,K],[1.6,a],[3.2,a],[4.6,z],[7.4,z]],i);p.toca=1;p.rabo=TOCA;return com(p,vivo(8,2),{olho:1,treme:i>4?(i%2?.7:-.7):0});
 }
 if(e==='obra'){ // 0-5 rege a chuva de pedra · 6-7 encolhe · 8-11 capelo aberto e clarão
  const a=com(K,{b:5,inc:0,gira:-.4,maoD:[7,-22,27],maoE:[8,30,-6],cab:[4,0,3],th:.3,ab:.6,al:1.05}),d=com(K,{b:5,inc:0,gira:.4,maoD:[8,-30,-6],maoE:[7,22,27],cab:[4,0,3],th:.3,ab:.6,al:1.05}),j=com(K,{b:-17,inc:.7,maoD:[15,-5,6],maoE:[15,6,6],cotD:[.1,-1,-.3],cotE:[.1,1,-.3],cab:[7,0,-4],th:-.5,capelo:.15,al:.3,lin:.3}),z=com(K,{b:15,inc:-.1,maoD:[0,-37,20],maoE:[0,37,20],cotD:[0,-1,-.3],cotE:[0,1,-.3],cab:[3,0,5],th:.12,ab:1.1,al:1.2,capelo:1.3,lin:1.5});return com(chave([[0,K],[1,a],[2,a],[3,d],[4,d],[5,a],[6.4,j],[7.4,j],[8.4,z],[11,z]],i),vivo(12,3),{olho:i>7?2:i>5?0:1,fecha:i===6||i===7,grita:i>7,treme:i>7?(i%2?1:-1):0});
 }
 if(e==='presa'){ // golpe final: puxada pelos cabelos, o pescoço fica à mostra. 0-3 é agarrada · 4-7 se debate
  const a=com(K,{b:-14,inc:.4,maoD:[13,-20,-24],maoE:[13,20,-24],cab:[5,0,-2],th:-.2,al:.5,rabo:DEGRAU}),z=com(K,{b:-25,f:-2,inc:-.62,maoD:[17,-25,5],maoE:[17,25,5],cab:[-4,0,1],th:.86,ab:.9,puxada:1,lin:1.2,capelo:.2,rabo:DEGRAU}),p=chave([[0,a],[3,z],[7,z]],i);p.puxada=i>0;if(i>3){p.treme=i%2?1:-1;p.maoD=soma(p.maoD,[sin(i*2)*3,0,cos(i*2.4)*4]);p.maoE=soma(p.maoE,[cos(i*2)*3,0,sin(i*2.4)*4])}return com(p,vivo(4,3));
 }
 // sem a cabeça: 0-2 leva o tranco · 3-6 apalpa o pescoço e não acha nada · 7 entra em pânico · 8-9 endurece
 const a=com(K,{b:-25,f:-2,inc:-.62,maoD:[17,-25,5],maoE:[17,25,5]}),n=i%2?1:-1,ap=com(K,{b:-13,f:-1,inc:.02,maoD:[3,-7,14+n*3],maoE:[3,7,14-n*3],cotD:[.1,-1,-.3],cotE:[.1,1,-.3]}),pan=com(K,{b:-8,f:0,inc:-.1,maoD:[0,-31,20],maoE:[0,31,20],cotD:[0,-1,-.3],cotE:[0,1,-.3]}),fim=com(K,{b:-14,f:2,inc:.24,maoD:[20,-20,-2],maoE:[16,23,-10]});
 return com(chave([[0,a],[1.2,com(a,{b:-22,inc:-.46})],[3,ap],[6,ap],[7,pan],[8.4,fim],[9.6,fim]],i),{cs:i*.4,hs:0,sem:1,rabo:DEGRAU,treme:i===7?1:0});
}
/* ═══ Peles ═══ */
const mat=(cs,o={})=>({cs,linha:cs[0],dobra:cs[1],...o});
const PELE=mat(C.pele,{chao:.02,sombra:.14}),MORTA=mat(C.morta,{chao:.02}),LOUCA=mat(C.louca,{chao:0,sombra:.1,det:({v})=>.7+(v-.7)*.62}),OSSO=mat(C.osso,{chao:0,sombra:.14}),UNHA=mat(C.unha,{chao:0}),LING=mat(C.lingua,{chao:0,sombra:.05}),BOCA=mat(C.boca,{sombra:.05,chao:0}),OURO=mat(C.ouro,{chao:0}),VELHO=mat(C.velho,{chao:0}),GEMA=mat(['#33195a','#5b2c8e','#8f4cc6','#c78aee','#f7e2ff'],{chao:0}),ACO=mat(C.aco,{chao:0,sombra:.08}),CABO=mat(C.cabo,{chao:0});
const prega=(cs,n,o={})=>mat(cs,{chao:.03,det:({v,a,b})=>{const q=((a*n+b*n*.45)%1+1)%1;return q<.22?v-.2:q>.74?v+.07:v},...o});
const FERRO=mat(['#0f0d1c','#211f38','#3a3960','#585a86','#858bb2','#c6cee8'],{chao:0});
/* Cauda: escama miúda, selas em losango de ouro (ou sangue) nas costas e a barriga em placas largas.
   `corre` faz o desenho andar pelo corpo, como cobra que desliza parada. */
const couro=(cs,sela,ventre,corre)=>mat(cs,{chao:.03,det:({v,a,b})=>{const y=(a+corre)/3.1,x=b*4.2+(((F(y)%2)+2)%2)*.5,q=y-F(y),h=abs(x-F(x)-.5);return b>.56?((a+corre)%4.4+4.4)%4.4<1.2?v-.16:v+.1:q+h*.8<.32?v-.17:v+.02},pinta:({a,b,tom})=>{
 if(b>.56)return ventre[tom];const p=(((a+corre)%21)+21)%21/21,d=abs(p-.5)*2.1+abs(b+.16)*1.25;return d<.34?cs[max(0,tom-2)]:d<.66?sela[tom]:d<.8?cs[max(0,tom-2)]:null}});
const VENTRE1=['#4a2a2c','#8e6250','#cba277','#efd6a4','#fff0c8','#fffbe8'],VENTRE2=['#33284a','#6f6188','#a99cb8','#d9d0dc','#f8f4f2','#ffffff'];
const PLACA=cs=>mat(cs,{chao:.02,sombra:.12,det:({v,a,b})=>{const q=(a+abs(b)*1.5)%4.8;return q<1.2?v-.3:q>3.8?v+.05:v}});
/* Curva macia pelos pontos (Catmull-Rom). */
function macia(P,n){const l=[];for(let i=0;i<P.length-1;i++){const a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(P.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,q=t*t,w=q*t;l.push([0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*q+(3*b[k]-a[k]-3*c[k]+d[k])*w)))}}l.push(P.at(-1));return l}
const eixos=(p,th,l=0,z=1)=>{const c=cos(th),s=sin(th),g=cos(l),h=sin(l),P=(a,q,b)=>{a*=z;q*=z;b*=z;const f=a*c-b*s;return [p[0]+f*g-q*h,p[1]+q*g+f*h,p[2]+a*s+b*c]};return {P,e:(a,q,b)=>tira(P(a,q,b),p)}};
/* ═══ Cabelo ═══ [penteada], [arrepiada], para onde a cabeça olha em cada forma, grossura. A partir do meio do crânio. */
const par=l=>l.flatMap(([a,b,da,db,g])=>[1,-1].map(s=>{const m=r=>r.map(([f,l,u])=>[f,l*s,u]),n=([f,l,u])=>[f,l*s,u];return [m(a),m(b),n(da),n(db),g,s]}));
const FIOS=[
 [[[-6,0,11],[-8,0,19],[-5,0,27],[1,0,32]],[[-4,0,11],[-7,0,22],[-4,2,34],[3,0,42]],[.9,0,-.1],[.9,0,.2],4.3,0],
 ...par([
  [[[-6,4,11],[-9,11,17],[-6,18,20],[0,21,18]],[[-3,5,10],[-7,13,22],[-4,20,33],[3,25,38]],[.8,.5,-.1],[.8,.4,.1],4,0],
  [[[-1,9,5],[0,13,-4],[-1,14,-15],[3,18,-22]],[[0,9,5],[-1,20,9],[0,30,7],[6,37,11]],[.75,.6,.3],[.8,.5,.2],4,0],
  [[[-5,8,7],[-8,18,2],[-7,23,-14],[-1,26,-29]],[[-3,8,8],[-7,20,17],[-6,32,20],[0,40,26]],[.7,.6,.4],[.7,.6,.2],4.6,0],
  [[[-8,7,5],[-14,16,-6],[-16,20,-24],[-13,27,-38]],[[-7,8,4],[-14,22,4],[-16,36,0],[-10,44,-6]],[.1,.9,.35],[.6,.7,.1],4.6,0]]),
 [[[-10,0,6],[-18,1,-8],[-19,-1,-28],[-17,2,-46]],[[-10,0,6],[-20,3,8],[-27,-3,16],[-26,2,28]],[-.5,.3,.5],[-.3,.3,.8],5,0]];
const FIOS2=[...FIOS,...par([[[[-3,4,11],[-6,8,16],[-2,13,20],[4,16,18]],[[-3,3,11],[-8,7,28],[-7,11,43],[0,15,52]],[.8,.5,-.2],[.8,.3,.2],3.8,0],[[[-9,6,8],[-15,12,2],[-18,14,-14],[-16,19,-30]],[[-8,7,8],[-16,18,18],[-20,30,32],[-14,37,40]],[.1,.8,.3],[.5,.6,.3],4,0]])];
/* Primeira forma: sete cobras finas em leque atrás do diadema, duas mechas na frente dos ombros e três nas
   costas, presas com argola de ouro. Finas de propósito: grossas, viravam capacete. */
const FIOS1=[
 ...[[0,0],[31,1],[31,-1],[60,1],[60,-1],[88,1],[88,-1]].map(([g,s])=>{
  const q=g/90,S=sin(q*PI/2)*s,K=cos(q*PI/2),z=s?0:1.6;
  return [[[-4-5*q,S*7,4+K*7],[-9-8*q,S*15+s*2.4,5+K*16],[-6-15*q,S*21-s*1.4+z,8+K*20],[5-24*q,S*26+s*2,6+K*(s?22:21)]],
   [[-4-5*q,S*7,4+K*7],[-11-8*q,S*17+s*4,5+K*18],[-9-13*q,S*28-s*3+z*2,8+K*29],[4-22*q,S*37+s*3,7+K*36]],[.86,S*.5,-.12],[.8,S*.5,.12],3.1,s]}),
 ...[1,-1].map(s=>[[[1,s*8,2],[-1,s*12.6,-6],[2,s*11.4,-16],[7,s*14.6,-24]],[[1,s*8,2],[-3,s*18,0],[-1,s*28,-3],[5,s*35,3]],[.8,s*.5,-.2],[.8,s*.5,.1],2.8,s,1]),
 ...[0,1,-1].map(s=>[[[-9,s*5,4],[-15,s*7,-8],[-14,s*5.4,-23],[-18,s*11,-36-(s?0:7)]],[[-9,s*5,4],[-21,s*9,2],[-28,s*15,10],[-28,s*23+(s?0:4),24]],[-.5,s*.6||.3,.3],[-.4,s*.5||.2,.7],3.3,s])];
const FIO=escama('verde',.9),FIO1={...FIO,det:({v,a,b})=>{const q=(a/.8+(F(b*3+9)%2)*1.5)%3;return q<.8?v-.1:v+.03},pinta:({a,b,tom})=>b>.7?['#7c6a3a','#c2ae62','#efe0a0'][min(2,tom>>1)]:((a%10)+10)%10<2.4&&abs(b)<.6?FIO.cs[max(0,tom-2)]:null};
function cabelo(t,v,P,o,f2){
 const L_=f2?FIOS2:FIOS1,crava=(o.crava||0)>.02;
 L_.forEach(([a,b,da,db,g,s,argola],n)=>{
  const fase=o.hs+n*2.1,al=u01(o.al+sin(fase)*.05),pts=[],W=a.map((p,j)=>{const k=j/3,q=mist(p,b[j],al),amp=(1.2+2.6*al)*k;
   let r=[q[0]+sin(fase*1+k*2.4)*amp*.6,q[1]+sin(fase+k*3)*amp,q[2]+cos(fase+k*2)*amp*.7];
   if(o.vento)r=[r[0]-26*o.vento*k,r[1]*(1-.25*o.vento*k),mist(r[2],r[2]*.4+6,o.vento*k)];
   if(o.frente>0)r=mist(r,[16+44*k,r[1]*(1-.4*k),4-14*k*k+sin(n*2.3)*6*k],o.frente*k**.6);
   if(!f2&&v.frente&&n<7)r[0]*=.3; // de frente, a profundidade achatava o leque
   if(v.lado&&s<0)r[0]-=(f2?15:5)*k*(1-(o.frente||0));if(o.mole)r=mist(r,[r[0]*.6+4*k,r[1]*.62,-8-30*k+sin(n*1.7)*5],o.mole*k**.7);
   if(o.puxada)r=mist(r,[-11-15*k,sin(n*1.7)*7*k,9+13*k+cos(n*2.1)*5*k],k**.8);const z=P(...r);if(!crava||n%2)return z;
   // Pente: cada cobra faz o próprio arco e fura a laje num ponto só dela.
   const m=n-(L_.length-1)/2,i=P(a[0][0],a[0][1],a[0][2]),f=[i[0]+17+(n*7%5)*6.5,m*7.6,2],e=mist(i,f,k),w=sin(k*PI);e[2]=mist(i[2],f[2],k**2.4)+w*(12+(n*5%4)*4);e[1]+=w*(m*2.4+sin(fase+k*5)*3);e[0]+=w*(6+sin(fase*1.3+k*4)*3);return mist(z,e,o.crava)}),L=macia(W,7);
  L.forEach((p,j)=>{const k=j/(L.length-1);pts.push([p,mist(g,g*.66,k**1.4)])});
  t.membro('fio'+n,pts,f2?FIO:FIO1,{k:1.4});
  if(argola){const j=F(pts.length*.42);t.membro('fio'+n,pts.slice(j,j+2).map(([p,w])=>[p,w+.8]),OURO,{k:0,parte:3})}
  if((o.crava||0)>.55&&n%2===0){const z=pts.at(-1)[0];for(const [x,y,h] of [[0,-4.6,3.6],[4,0,2.6],[0,4.6,3.2],[-3,2,2.4]])t.massa('furo'+n,[z[0]+x,z[1]+y,h*.7],[[3,0,0],[0,3.2,0],[0,0,h]],PISO,{k:0,dz:3});return}
  const z=pts.at(-1)[0],d=norma(mist(mist(da,db,al),tira(z,pts.at(-4)[0]).map(q=>q/6),.35)),O=P(0,0,0),D=norma(tira(P(...d),O));if(o.mole)D[2]-=.6*o.mole;
  const pisca=(n+F(o.hs*1.3))%(f2?4:6)===0;cobra(t,v,z,o.puxada?norma([-.8,sin(n)*.5,.5]):D,{k:f2?.7:.62,pele:'verde',g:'fc'+n,boc:o.frente>.5||o.grita?1:f2&&pisca?.8:0,lin:!f2&&pisca,olhos:null,brilho:o.olho>1,fecha:o.tonto||o.dorme});
 });
}
/* ═══ Rosto da primeira fase: a máscara ═══ */
const TM={L:'#2a0f1c',b:'#9a6a5a',w:'#ffffff',i:'#e8901a',k:'#1a0a14',p:'#c06be0',P:'#8a3fb8',r:'#8c1f3c',R:'#d8405e',q:'#ff9aa8',s:'#cdb6bd',W:'#ffffff',Y:'#fff2a0',g:'#1e060c',t:'#fff'};
const OLHO={calmo:['....bbb.','.bbb...b','.PPPPPp.','LLLLLLLL','.wiikwL.','..iiiw..','...ss...'],aberto:['..bbbb..','bb....b.','.PPPPPp.','LLLLLLLL','LwiikwwL','.wiiiw..','..LLL...'],fecha:['....bbb.','.bbb...b','........','.PPPPPp.','L.....LL','.LLLLL..','........'],brilha:['bbb.....','...bbbb.','PLLLLLLp','LYYYYYYL','YWWWWWYL','LYWWWYL.','.LYYYL..'],bravo:['bb......','.bbbb...','PLLLbbb.','.LLLLLLL','.wiikwL.','..iiw...','........']};
const PERFIL={calmo:['bbbb..','....b.','.PPPp.','LLLLLL','kiwwL.','iiw...'],aberto:['bbbb..','PPPPp.','LLLLLL','kiwwL.','iiwL..','LL....'],fecha:['bbbb..','......','.PPPp.','L...LL','.LLL..','......'],brilha:['bbb...','..bbb.','LLLLLp','WWWYL.','WWWYL.','YYYL..'],bravo:['b.....','.bbb..','LLLbbb','kiLLLL','iiwL..','......']};
const LABIO={calmo:['.RR.RR.','rRRRRRr','.rqqqr.','..rrr..'],aberto:['.rRr.','rgggr','.RRR.'],grita:['.rRr.','rgggr','rgggr','rgtgr','.RRR.']};
function mascara(t,v,P,o){
 const n=o.fecha||o.tonto?'fecha':o.olho>1?'brilha':o.bravo?'bravo':o.olho?'aberto':'calmo',l=(o.ab||0)>.5?'grita':(o.ab||0)>.15?'aberto':'calmo';
 for(const s of v.lado?[-1]:[-1,1])t.fim(P(9.4,s*4.5,2.4),(c,x,y)=>{carimbo(c,x,y,(v.lado?PERFIL:OLHO)[n],TM,{vira:!v.lado&&s<0});o.olhos.push([x,y])},14);
 t.fim(P(11,0,-8),(c,x,y)=>v.lado?(c.caixa(x,y,3,1,TM.r),c.caixa(x-1,y-1,3,1,TM.R),c.caixa(x,y+1,2,1,TM.q)):carimbo(c,x,y+1,LABIO[l],TM),14);
 // Pinta de tragédia: uma lágrima de ouro pintada na porcelana.
 t.fim(P(10,v.lado?-5:-5.2,-3.4),(c,x,y)=>{c.caixa(x,y,1,3,C.ouro[3]);c.ponto(x,y+3,C.ouro[4])},12);
 if(o.racha)t.fim(P(10,0,2),(c,x,y)=>{const T=[[1,-10],[2,-9],[1,-8],[0,-7],[1,-6],[2,-5],[1,-4],[0,-3],[1,-2],[0,-1],[-1,0],[0,1],[1,2],[0,3],[-1,4],[-2,5],[-1,6],[-2,7],[-3,8]],q=R(min(1,o.racha*1.3)*T.length);for(const [a,b] of T.slice(0,q)){c.ponto(x+a,y+b,'#12081c');c.ponto(x+a+1,y+b,o.racha>.55?'#ff9a2e':'#fff')}if(o.racha>.4)for(const [a,b] of [[3,-4],[4,-3],[5,-3],[6,-2],[-1,1],[-2,1],[-3,2],[-4,2],[2,4],[3,5],[4,5]])c.ponto(x+a,y+b,'#12081c');if(o.racha>.75)for(const [a,b] of [[4,-2],[5,-2],[-3,1],[3,6]])c.caixa(x+a,y+b,2,2,'#ff9a2e')},16);
}
/* ═══ Rosto da segunda fase ═══ */
const TC={k:'#0a0716',K:'#2a2444',o:'#e8641a',O:'#ffae2a',Y:'#fff2a0',x:'#0a0716',w:'#ffffff',W:'#ffffff',d:'#8a87a4',r:'#7a1f3c',L:'#2a0f1c',P:'#8a3fb8',p:'#c06be0'};
const ORBITA={olho:['.kkkkk.','kkkkkkk','kkOOOkk','kOOxOOk','kkOOOkk','.kkkkk.','..kkr..','...r...'],brilha:['.kkkkk.','kOOOOOk','OOYYYOO','OYWWWYO','OOYYYOO','.OOOOO.','..kOk..','...o...'],tonto:['.kkkkk.','kkkkkkk','kkkkkkk','kOOOOOk','kkkkkkk','.kkkkk.','..kkr..','...r...']};
const ORBITAL={olho:['.kkkkk','kkkkkk','OOkkkk','xOOkkk','OOkkk.','.kkk..','.kr...'],brilha:['.kkkkk','OOOOkk','YYYOOk','WWYYOk','YYYOk.','.OOk..','.ko...'],tonto:['.kkkkk','kkkkkk','kkkkkk','OOOkkk','kkkkk.','.kkk..','.kr...']};
function caveira(t,v,P,J,o){
 const n=o.tonto||o.fecha?'tonto':o.olho>1?'brilha':'olho',ab=o.ab||0;
 if(v.lado)t.fim(P(9.6,-5,2),(c,x,y)=>{carimbo(c,x+1,y,ORBITAL[n],TC);o.olhos.push([x,y])},16);
 else{t.fim(P(9.6,-4.8,2),(c,x,y)=>{carimbo(c,x,y,ORBITA[n],TC,{vira:true});o.olhos.push([x,y])},16);t.fim(P(11,5,1.6),(c,x,y)=>{carimbo(c,x,y,OLHO[n==='brilha'?'brilha':'fecha'],{...TM,...(n==='brilha'?{}:{L:'#2a0f1c'})});o.olhos.push([x,y])},16)}
 t.fim(P(12,v.lado?-1:-.6,-3),(c,x,y)=>v.lado?(c.caixa(x+1,y-1,2,3,TC.k)):carimbo(c,x,y,['.k.k.','kk.kk','k...k'],TC),14);
 // Dentes: fileira de cima com duas presas, fileira de baixo quando abre.
 t.fim(P(11.4,0,-7.6),(c,x,y)=>{if(v.lado){c.linha(x-1,y,x+7,y,TC.k);for(let i=0;i<8;i+=2)c.caixa(x-1+i,y+1,1,i===0?6:3,'#ffffff')}else{c.linha(x-6,y,x+6,y,TC.k);for(let i=-6;i<=6;i+=2)c.caixa(x+i,y+1,1,abs(i)===4?6:3,'#ffffff')}},o.crava?3:16);
 if(ab>.16)t.fim(J(11,0,1),(c,x,y)=>{if(v.lado)for(let i=0;i<7;i+=2)c.caixa(x+i,y-2,1,i?2:4,'#ffffff');else for(let i=-5;i<=5;i+=2)c.caixa(x+i,y-(abs(i)===3?4:2),1,abs(i)===3?4:2,'#ffffff')},16);
}
/* ═══ Cabeça ═══ */
const COURO_={...escama('verde'),pinta:null};
function cabeca(t,v,p,o,f2){
 const {P,e}=eixos(p,o.th||0,o.vl||0),ab=o.ab||0,q=ab*.8,J=(a,l,b)=>P(a*cos(q)+b*sin(q)-2*sin(q),l,-6-a*sin(q)+b*cos(q)-ab*1.4);
 t.massa('cranio',P(-3,0,2.4),[e(10.6,0,0),e(0,10.6,0),e(0,0,10.8)],f2?escama('verde'):COURO_,{k:2});
 if(f2){
  // Capelo de naja: abre atrás da cabeça, com um olho pintado de cada lado.
  const k=o.capelo??1;if(k>.05)for(const s of [-1,1]){
   const c=P(-9,s*15*k,-7),a=[e(3.4,s*-2.6,0),e(-5*k,s*23*k,3),e(0,0,33)];
   t.massa('capelo',c,a,mat(C.capelo,{chao:0,sombra:.1,det:({v:w,a:x,b:y})=>abs((x*3.4+y*y*.6)%1)<.16?w-.12:w,pinta:({a:x,b:y,tom})=>{const X=x,h=hypot(X-.3,(y+.02)*1.4);if(v.costas)return h<.16?C.sangue[min(5,tom+1)]:h<.3?null:h<.4?C.alva[tom]:null;const r=hypot(X,y);return r>.86?null:h<.12?'#12040c':h<.24?(o.olho>1?'#fff2a0':C.ouro[min(5,tom+2)]):h<.34?C.breu[max(0,tom-1)]:C.breu[min(5,tom+(r>.74?1:0))]}}),{k:2,dz:-2,ab:[1,2]});
  }
  t.massa('rosto',P(1.6,0,1),[e(8.6,0,0),e(0,9.2,0),e(0,0,10.4)],OSSO,{k:3,dz:.8});
  for(const s of [-1,1]){t.massa('rosto',P(5.4,s*5.6,-2.6),[e(4,0,0),e(0,3.6,0),e(0,0,3)],OSSO,{k:2,dz:.8});t.membro('rosto',[[P(8.4,s*2,6.6),1.6],[P(6.4,s*7.6,8),1.7]],OSSO,{k:1.4,dz:1})}
  t.membro('rosto',[[P(6,0,-1),4.8],[P(10,0,-4.4),4]],OSSO,{k:2.6,dz:.8});
  t.membro('maxila',[[J(0,0,-1),6.4],[J(7,0,-2),5.6],[J(11,0,-3),4]],OSSO,{k:2,dz:.4});t.membro('maxila',[[J(10,0,-6),2.6],[J(11,0,-10),1.1]],OSSO,{k:2,dz:.4});
  if(ab>.1)t.membro('goela',[[J(1,0,3.4),6],[J(9,0,1.6),4.6]],BOCA,{dz:.9});
  // O caco que não caiu: testa e bochecha esquerdas, com a beira de ouro.
  t.massa('caco',P(4.4,4.6,2.4),[e(7.2,0,0),e(0,5.6,0),e(0,0,8.8)],{...LOUCA,pinta:({a,b,tom})=>null},{k:0,dz:1.6});
  t.membro('cacob',macia([P(9.8,.2,10.4),P(12,1.6,6),P(11.8,-.2,3),P(12.2,1.8,0),P(11.2,1.2,-3.6),P(9.4,4.6,-6)],4).map(r=>[r,.7]),OURO,{dz:2.6});
 }else{
  t.massa('cara',P(.6,0,-.6),[e(8.4,0,0),e(0,9,0),e(0,0,11)],PELE,{k:3,dz:.4});
  for(const s of [-1,1])t.membro('orelha'+s,[[P(-1,s*9.6,0),2.2],[P(-1.6,s*10,-3),1.8]],PELE,{dz:.8});
  const m=[t,'masc'];t.massa('masc',P(3.4,0,.4),[e(7.4,0,0),e(0,8.6,0),e(0,0,11)],LOUCA,{k:3,dz:1});
  t.massa('masc',P(5,0,-6.6),[e(5,0,0),e(0,4.6,0),e(0,0,5)],LOUCA,{k:3,dz:1});
  for(const s of [-1,1])t.massa('masc',P(6.4,s*4.6,-3),[e(3.6,0,0),e(0,3.2,0),e(0,0,3.2)],LOUCA,{k:3,dz:1});
  t.membro('masc',[[P(10,0,3.6),1],[P(12,0,-2.4),1.5]],LOUCA,{k:2.4,dz:1});
  if(ab>.4)t.membro('goela',[[P(10,0,-8),2.4],[P(10,0,-9.6),2]],BOCA,{dz:1.8});
  // Aro de ouro onde a porcelana encosta no rosto.
  t.membro('aro',Array.from({length:19},(_,n)=>{const a=(n/18-.5)*PI*1.56+PI;return [P(1.4,sin(a)*9.2,-cos(a)*-11.6+.2),1.25]}),OURO,{dz:1.2});
 }
 // Diadema: ouro com pontas de templo e a pedra roxa; na segunda fase ele entortou.
 {const W=f2?VELHO:OURO,to=f2?.16:0;t.pano('coroa',170,16,(a,h)=>{const g=a*1.75,d=abs(((a*7.5)%1+1)%1-.5)*2,u=8.2+h*(3.4+(abs(a)<.13?5*(1-abs(a)/.13):1.6*(1-d)))+a*to*14;if(f2&&a>.28&&a<.44)return null;return [P(cos(g)*(10.2-h*.6)-.6,sin(g)*(10.4-h*.4),u),.8-h*.26-abs(a)*.14]},{...W,pinta:({b,tom})=>b<.16||b>.34&&b<.44?W.cs[max(0,tom-2)]:null},{dz:2.4});
 t.fim(P(10.6,0,11),(c,x,y)=>carimbo(c,x,y,['.o.','oPo','opo','.o.'],{o:W.cs[1],P:f2?'#ffb02a':'#f7e2ff',p:f2?'#e8641a':'#8f4cc6'}),10)}
 if(!f2)for(const s of [-1,1])t.fim(P(-1,s*10.4,-6.4),(c,x,y)=>{c.caixa(x-1,y,2,2,C.ouro[4]);c.caixa(x-1,y+2,2,4,C.ouro[2]);c.ponto(x-1,y+6,'#c78aee')},7);
 o.pontos.boca=f2?J(11,0,1):P(11,0,-8);o.pontos.rosto=P(4,0,0);o.pontos.pesco=P(-1,0,-11);o.pontos.nuca=P(-12,0,9);
 if(!v.costas)f2?caveira(t,v,P,J,o):mascara(t,v,P,o);
 // Língua comprida e partida na ponta.
 if(f2&&o.lin&&!o.semlin){const w=o.hs,a=J(9,0,1.6),b=soma(a,[7,sin(w)*2,-7]),c=soma(a,[8+cos(w)*2,sin(w+1)*5,-19*o.lin]),d=soma(c,[4,sin(w+2)*5,-9*o.lin]);t.membro('lingua',macia([a,b,c,d],6).map((p,i,l)=>[p,mist(2.7,1.5,i/l.length)]),LING,{k:1,dz:1.6});for(const s of [-1,1])t.membro('lingua',[[d,1.4],[soma(d,[3,s*4.4,-4]),.6]],LING,{k:0,dz:1.6})}
}
/* ═══ Cauda ═══ */
function ferrao(t,z,d){const r=(k,l=0)=>soma(soma(z,d,k),[0,l,0]);t.membro('ferrao',[[r(0),4],[r(5),4.4],[r(11),2.4],[r(19),.5]],OSSO,{k:1,dz:1});for(const s of [-1,1])t.membro('ferrao'+s,[[r(3,s*2),2],[soma(r(7),[0,s*7,3]),.5]],OSSO,{dz:1})}
function rabo(t,v,J,o,f2){
 const q=J.quadril,p0=o.rabo[0],desce=[[q[0]-.4,q[1],q[2]+1],[mist(q[0],p0[0],.3)+4,mist(q[1],p0[1],.3),mist(q[2],p0[2],.36)],[mist(q[0],p0[0],.72)+3,mist(q[1],p0[1],.72),mist(q[2],p0[2],.74)]],W=k=>sin(o.cs-k*9)*(.6+1.4*k);
 const pts=macia([...desce,...o.rabo.map((p,n)=>[p[0],p[1]+W(n/NR)*(p[2]>20?.4:1),max(3.6,p[2])])],6);
 const N=pts.length-1,raio=k=>k<.07?mist(10.4,12.6,k/.07):k<.5?12.6:mist(12.6,3.4,((k-.5)/.5)**1.3),S=couro(f2?C.alva:C.cauda,f2?C.sangue:C.ouro,f2?VENTRE2:VENTRE1,o.escorre);
 // Cada volta é um grupo: assim uma cobre a outra com linha de contorno em vez de virar uma massa só.
 const passo=16;for(let n=0;n<N;n+=passo){const l=pts.slice(n,n+passo+2);let s=0;for(let i=1;i<=n;i++)s+=hypot(...tira(pts[i],pts[i-1]));t.membro('volta'+(n/passo|0),l.map((p,i)=>[p,raio((n+i)/N)]),{...S,det:g=>S.det({...g,a:g.a+s}),pinta:g=>S.pinta({...g,a:g.a+s})},{k:0,dz:n?0:.4})}
 {const l=pts.slice(2,18);t.membro('volta0',l.map((p,n)=>{const k=n/17;return [[p[0]+4.6*(1-k*.2),p[1],p[2]-k*1.6],mist(8.8,10.6,min(1,k*2.4))*(1-max(0,k-.72)*2)]}),PLACA(f2?VENTRE2:VENTRE1),{k:0,parte:2,dz:.7})}
 const z=pts[N],d=norma(tira(z,pts[N-3]));
 if(f2)ferrao(t,z,d);
 else for(let n=0;n<5;n++){const g=(o.guizo||0)*n*.5;t.massa('guizo'+n,soma(z,[d[0]*(3+n*4)+g*.4,d[1]*(3+n*4)+g,d[2]*(3+n*4)]),[[4.6-n*.6,0,0],[0,5-n*.6,0],[0,0,2.5]],{...OURO,pinta:({b,tom})=>b<-.3?C.ouro[max(0,tom-3)]:null},{dz:1+n*.05,ab:[0,2]})}
}
/* Couro que sabe para onde a barriga olha em cada ponto do caminho: aparece na frente quando o corpo está de
   pé e some para o chão quando ele deita. O losango encolhe junto com a grossura. */
function couroVivo(t,pts,r,cs,sela,ventre,corre){
 const q=pts.map(p=>t.leva(p)),N=q.length-1,S=[0],F_=[0],nb=[],nz=[];
 for(let i=1;i<=N;i++){const d=hypot(...tira(q[i],q[i-1]));S[i]=S[i-1]+d;F_[i]=F_[i-1]+d/((r[i]+r[i-1])/2+1.4)}
 for(let i=0;i<=N;i++){
  const a=max(0,i-1),b=min(N,i+1),T=norma(tira(pts[b],pts[a])),n0=[max(0,-T[2]),0,-hypot(T[0],T[1])],w=n0[0]*T[0]+n0[2]*T[2],n3=norma(n0.map((x,j)=>x-T[j]*w)),n=t.lin(n3),dx=q[b][0]-q[a][0],dy=q[b][1]-q[a][1],l=hypot(dx,dy)||1,x=(n[0]*dy-n[1]*dx)/l,z=n[2]+n3[2]*mist(.5,2.1,hypot(T[0],T[1])**6),h=hypot(x,z)||1;nb[i]=x/h;nz[i]=z/h;
 }
 const onde=(a,b)=>{let i=0;if(a>=S[N])i=N-1;else{let j=N;while(j-i>1){const m=(i+j)>>1;S[m]<=a?i=m:j=m}}const k=u01((a-S[i])/(S[i+1]-S[i]||1)),x=mist(nb[i],nb[i+1],k),z=mist(nz[i],nz[i+1],k),c=Math.sqrt(max(0,1-b*b));return [b*x+c*z,b*z-c*x,F_[i]+(F_[i+1]-F_[i])*k+corre/11]};
 return mat(cs,{chao:.03,det:({v,a,b})=>{const [bar,lat,f]=onde(a,b);if(bar>.5)return ((f*3.1)%1+1)%1<.26?v-.2:v+.08;const y=f*4.2,x=lat*4.4+(((F(y)%2)+2)%2)*.5,e=y-F(y);return e+abs(x-F(x)-.5)*.8<.32?v-.13:v+.02},
  pinta:({a,b,tom})=>{const [bar,lat,f]=onde(a,b);if(bar>.5)return ventre[tom];if(bar>.36)return cs[max(0,tom-2)];const d=abs(((f/2.15)%1+1)%1-.5)*2.1+abs(lat)*1.3;return bar>.1?null:d<.3?cs[max(0,tom-2)]:d<.64?sela[tom]:d<.8?cs[max(0,tom-2)]:null}});
}
const PISO=mat(['#1b1230','#33284e','#4b3f6c','#685a8c','#8576a8','#a99cc4'],{chao:0});
/* `curto`: só o que desce até o chão, o resto é do jogo · `toca`: a ponta entra num buraco da laje. */
function cauda(t,J,o,f2){
 const q=J.quadril,H=[q[0]-.4,q[1],q[2]+1],W=k=>sin(o.cs-k*9)*(.4+1.4*k),p0=o.rabo[0];let P;
 if(o.curto)P=[H,[q[0]*.7+1.6,q[1]*.7,q[2]*.66],[q[0]*.3+2,q[1]*.3,q[2]*.32],[1,0,9]];
 else if(o.solto)P=[H,...o.rabo.map((p,n)=>[p[0]+(n<2?q[0]*(.7-n*.35):0),p[1]+W(n/NR)*(n>2?1:0)+(n<2?q[1]*(.7-n*.35):0),p[2]])];
 else P=[H,[mist(q[0],p0[0],.3)+3.4,mist(q[1],p0[1],.3),mist(q[2],p0[2],.38)],[mist(q[0],p0[0],.72)+2.6,mist(q[1],p0[1],.72),mist(q[2],p0[2],.76)],...o.rabo.map((p,n)=>[p[0],p[1]+W(n/NR)*(p[2]>20?.4:1),p[2]])];
 // De frente a cauda fica atrás dela: o S abre mais para aparecer dos dois lados da saia.
 if(o.solto&&!f2&&t.v.frente)P.forEach((p,n)=>{p[1]*=1+.75*min(1,n/7)});
 const pts=macia(P,6),N=pts.length-1,cheio=o.curto||o.toca,r=pts.map((_,n)=>{const k=n/N;return o.toca?mist(11.4,7.2,k**1.3):cheio?mist(10,11.6,min(1,k*1.6)):k<.08?mist(10,11.2,k/.08):mist(11.2,2.5,((k-.08)/.92)**1.35)});
 pts.forEach((p,n)=>{p[2]=max(p[2],r[n]*.72)});
 t.membro('cauda',pts.map((p,n)=>[p,r[n]]),couroVivo(t,pts,r,f2?C.alva:C.cauda,f2?C.sangue:C.ouro,f2?VENTRE2:VENTRE1,o.escorre||0),{k:0});
 if(o.curto)return;
 if(o.toca){const z=pts[N];t.massa('fundo',[z[0]-1,z[1]+1,3],[[12,0,0],[0,13,0],[0,0,1.4]],mat(['#0b0614','#0b0614','#120a1e','#1b1230','#1b1230','#1b1230'],{chao:0}),{dz:-8});for(let n=0;n<13;n++){const a=n/13*PI*2,c=(n*5%4)*.7;t.massa('laje'+n,[z[0]-1+cos(a)*12.5,z[1]+1+sin(a)*13.5,1.6+c],[[2.6+n%2,0,0],[0,3.2,0],[0,0,1.8+c]],PISO,{dz:cos(a)>.1?9:-9,k:0})}return}
 const z=pts[N],d=norma(tira(z,pts[N-3]));if(f2)return ferrao(t,z,d);
 for(let n=0;n<5;n++){const g=(o.guizo||0)*n*.5;t.massa('guizo'+n,soma(z,[d[0]*(2+n*3.4)+g*.4,d[1]*(2+n*3.4)+g,d[2]*(2+n*3.4)]),[[3.9-n*.5,0,0],[0,4.2-n*.5,0],[0,0,2.2]],{...OURO,pinta:({b,tom})=>b<-.3?C.ouro[max(0,tom-3)]:null},{dz:1+n*.05,ab:[0,2]})}
}
/* ═══ Corpo ═══ */
function medusa(dir,est,i){
 const v=vista(dir,CX,PE,.4),f2=est.endsWith('2'),o=pose(est,i),J=esqueleto(f2?M2:M1,o),t=new Talhe(LARG,ALT,v),{dir:D,esq:E}=J.lados,s0=sin(o.inc),c0=cos(o.inc),PL=f2?MORTA:PELE,OU=f2?VELHO:OURO;
 if(o.treme)t.o[0]+=o.treme;o.olhos=[];o.pontos={};
 const mb=t.membro.bind(t);t.membro=(g,l,...r)=>mb(g,l.map(([p,w])=>p[2]<w*.7?[[p[0],p[1],w*.7],w]:[p,w]),...r);
 const gi=o.gira||0,tron=(k,f,l,u=0)=>{const p=mist(J.quadril,J.peito,k),g=gi*k,F_=f*cos(g)-l*sin(g),L=l*cos(g)+f*sin(g);return [p[0]+F_*c0+u*s0,p[1]+L,p[2]-F_*s0+u*c0]},ex=(f,l,u)=>[f*c0+u*s0,l,-f*s0+u*c0];
 if(!f2||o.curto||o.toca||o.solto)cauda(t,J,o,f2);else rabo(t,v,J,o,f2);
 // ── Quadril: escama que sobe em V pela cintura.
 const ESC=escama('verde'),TR=f2?mat(C.alva,{det:({v:w,a,b})=>((a*9+(F(b*5)%2)*.5)%1+1)%1<.3?w-.14:w}):mat(C.cauda,{det:({v:w,a,b})=>((b*7+(F(a*6)%2)*.5)%1+1)%1<.3?w-.14:w});
 t.massa('tronco',tron(.04,0,0),[ex(9.6,0,0),[0,11.4,0],ex(0,0,8.6)],TR,{k:5});
 if(f2){
  // Torso seco: costelas aparecendo e o trapo do quíton amarrado de lado.
  t.massa('tronco',tron(.42,0,0),[ex(7,0,0),[0,8.2,0],ex(0,0,10)],MORTA,{k:4});
  t.massa('peito',tron(.88,.4,0),[ex(9.4,0,0),[0,13.6,0],ex(0,0,11)],{...MORTA,det:({v:w,a,b})=>{const y=b*4.4+abs(a)*1.5,q=((y%1)+1)%1;return b<.42&&abs(a)>.08?(q<.3?w-.26:q>.7?w+.06:w):w}},{k:3,ab:[1,2]});
  t.pano('trapo',90,60,(a,h)=>{const g=a*1.5+.2,k=mist(1.06,.36,h),r=12.8-h*3.6;if(h>.7&&F((a+1)*6)%2||a<-.35&&h<.5)return null;const p=tron(k,cos(g)*r*.78+.6,sin(g)*r);return [p,.62+cos(a*9+h*3)*.12-h*.16]},mat(C.trapo,{chao:0}),{dz:1.2});
 }else{
  // Quíton: cintura marcada, pregas no peito e a faixa do manto atravessada.
  t.massa('tronco',tron(.4,0,0),[ex(7.6,0,0),[0,8.8,0],ex(0,0,9.6)],prega(C.marfim,3.4),{k:4});
  t.massa('peito',tron(.86,.8,0),[ex(9.2,0,0),[0,12,0],ex(0,0,10.4)],prega(C.marfim,2.6),{k:3,ab:[1,2]});
  {const L=macia([tron(1.1,3,11.4),tron(1,9,7),tron(.7,10.4,.4),tron(.36,8.6,-5.6),tron(.16,5,-9.6)],8),N=L.length-1;t.pano('faixa',18,120,(a,h)=>{const n=min(N-1,F(h*N)),p=mist(L[n],L[n+1],h*N-n);return [[p[0]-abs(a)*1.2,p[1]+a*2.9,p[2]+a*3.4],.5+(1-abs(a+.2))*.16-h*.1]},mat(C.vinho,{chao:0,pinta:({a,tom})=>abs(a)>.78?C.ouro[min(4,tom+1)]:abs(a-.12)<.13?C.vinho[max(0,tom-1)]:null}),{dz:2.6})}
 }
 // ── Cinto e saiote de pregas; na segunda fase, só tiras.
 const cin=(a,h,r=0)=>{const p=tron(.17,0,0,-1);return [p[0]+cos(a)*(9.6+r),p[1]+sin(a)*(11.6+r),p[2]-h]},SAIA=mat(f2?C.trapo:C.marfim,{chao:.04,pinta:({b,tom})=>!f2&&b>.8&&b<.93?C.vinho[min(5,tom+1)]:null});
 t.pano('saia',330,70,(a,h)=>{const g=a*PI,n=((a*8)%1+1)%1,L=f2?13+7*abs(sin(a*23)):17-(abs(g)<.5?0:0);if(f2&&n<.42*h+.08)return null;const bal=sin(o.cs+g*2+h*2)*1.2*h,p=cin(g+bal*.03,h*L,1+h*(4.6+cos(a*50)*1.1)+bal*.3);return [p,.72+.2*cos(n*PI*2)-h*.12-(n<.12?.18:0)]},SAIA,{dz:4});
 t.pano('cinto',320,18,(a,h)=>{const g=a*PI;return [cin(g,h*6-3.4,2+sin(h*PI)*1.2),.78-h*.4-sin(g)*.08]},{...OU,pinta:({a,b,tom})=>b>.34&&b<.68&&F((a+1)*20)%2?OU.cs[max(0,tom-2)]:null},{dz:5});
 t.fim(cin(0,-.4,3.6),(c,x,y)=>{if(!v.costas)carimbo(c,x,y,['.ooo.','oPpPo','opppo','.ooo.'],{o:OU.cs[2],P:f2?'#ffb02a':'#f7e2ff',p:f2?'#a83a4a':'#8f4cc6'})},12);
 if(!f2)for(const [g,cor] of [[-.95,C.aco[4]],[-1.2,C.aco[3]],[-1.45,C.cabo[4]]])t.fim(cin(g,5,3.4),(c,x,y)=>{c.caixa(x,y-6,2,4,C.cabo[3]);c.caixa(x,y-2,1,8,cor);c.caixa(x+1,y-2,1,8,C.aco[1])},9);
 // ── Manto: preso no ombro esquerdo, cai pelas costas até a cauda.
 {const cs=f2?C.breu:C.vinho,ven=o.vento||0;t.pano('manto',110,110,(a,h)=>{
  const w=mist(9,f2?15:19,h),L=h*(f2?46:54),bal=sin(o.cs+h*3.4)*3*h+a*a*0;if(f2&&(h>.62&&F((a+1)*4.5)%2||h>.35&&abs(a-.3)<.1))return null;
  const p=tron(1.08,-8.6,0),pr=cos(a*8.6+h*1.4);return [[p[0]-3-h*(9+26*ven)+pr*1.4-abs(a)*-3,p[1]+(f2?0:2)+a*w+bal,max(9,p[2]-L*(1-.35*ven))+pr*.4],.6+pr*.2-h*.14]},mat(cs,{chao:.05,pinta:({b,tom})=>!f2&&b>.92?C.ouro[min(5,tom+1)]:null}),{dz:-1})}
 // ── Pescoço, gola e cabeça.
 const cb=J.cabeca,ng=eixos(cb,o.th||0,o.vl||0).P(-2,0,-8);
 if(!o.sem){t.membro('pesco',[[tron(1.04,0,0,1),f2?5.6:5.8],[mist(tron(1.04,0,0,1),ng,.5),f2?4.6:4.8],[ng,5]],PL,{k:2,dz:-.2});cabeca(t,v,cb,o,f2);cabelo(t,v,eixos(cb,o.th||0,o.vl||0).P,o,f2)}
 else{const g=tron(1.04,0,0,6);t.membro('pesco',[[tron(1.04,0,0,1),5.6],[g,5]],PL,{k:2});o.pontos.pesco=g;t.fim(soma(g,[0,0,4]),(c,x,y)=>{c.caixa(x-4,y,9,2,'#c77dff');c.caixa(x-3,y-1,7,2,'#f3dcff')},14)}
 t.pano('gola',220,14,(a,h)=>{const g=a*PI,p=tron(1.04,0,0,0);return [[p[0]+cos(g)*(5.8+h*5),p[1]+sin(g)*(6.4+h*7),p[2]+1.6-h*5],.8-h*.34-sin(g)*.1]},{...OU,pinta:({a,b,tom})=>b>.42&&b<.66?F((a+1)*13)%2?(f2?C.breu:['#33195a','#5b2c8e','#8f4cc6','#c78aee','#f7e2ff','#fff'])[min(5,tom+1)]:OU.cs[max(0,tom-2)]:null},{dz:1.8});
 // ── Braços.
 for(const [l,n] of [[E,'bE'],[D,'bD']]){
  const a=l.ombro,co=l.cotovelo,m=l.mao,dm=norma(tira(m,co)),r=f2?.92:1;
  if(f2){t.membro(n,[[a,5.2*r],[mist(a,co,.5),4.6*r],[co,3.8*r]],PL,{k:3});t.membro(n,[[co,3.8*r],[mist(co,m,.3),4.2*r],[m,3]],PL,{k:2})}
  else{t.membro(n,[[a,3.9],[mist(a,co,.35),3.5],[co,2.7]],PL,{k:2});t.membro(n,[[co,2.7],[mist(co,m,.3),3],[m,2]],PL,{k:1.6})}
  if(f2){for(let k=0;k<3;k++)t.membro(n+'e',[[soma(a,[-2+k*2.4,l.s*2,3]),2],[soma(a,[-3+k*2.6,l.s*(5-k*.6),6.4-k*1.4]),.5]],OSSO,{k:0,parte:k+1,dz:.6});t.membro(n+'c',[[co,2.6],[soma(co,[-6,l.s*2.4,-1]),.5]],OSSO,{dz:.4})}
  else{t.membro(n+'o',[[soma(a,[0,-l.s*.6,1.2]),4.7],[mist(a,co,.16),4.6]],prega(C.marfim,.3),{k:0,dz:.4});t.membro(n,[[mist(a,co,.56),4],[mist(a,co,.68),3.8]],OURO,{k:0,parte:2,dz:.2})}
  t.membro(n,[[mist(co,m,f2?.5:.6),f2?4.4:3.5],[mist(co,m,.86),f2?3.8:3]],{...OU,pinta:({a:s,tom})=>s>2&&s<3.6?(f2?C.breu:C.vinho)[min(5,tom+1)]:null},{k:0,parte:3});
  const late=v.lado?[1,0,0]:[0,1,0],palma=soma(m,dm,2.4),segura=!f2&&!(o.abre&&(l.s>0||o.semM));t.membro(n,[[m,f2?3.3:2.4],[palma,f2?3.8:3]],PL,{k:2,parte:5});
  if(segura){const dir_=norma(l.s<0?o.mD:o.cE);for(const w of [-1.6,1.6])t.membro('d'+n+w,[[soma(palma,dir_,w),2.2],[soma(soma(palma,dir_,w),[2.4,0,0]),1.7]],PL,{k:1,dz:2.2})}
  else for(const w of [-1,0,1]){const g=soma(palma,late,w*2.5),z=soma(soma(g,dm,f2?5:4),late,w*(f2?2:.8));t.membro('d'+n+w,[[g,1.9],[z,f2?1.7:1.4]],PL,{k:1,dz:.8});if(f2)t.membro('d'+n+w,[[z,1.7],[soma(soma(z,dm,5),late,w*.6),1.3],[soma(soma(z,dm,10),late,-w*1.2),.5]],UNHA,{k:0,parte:2,dz:1})}
  o.pontos[n]=m;
  if(segura&&l.s<0&&!o.semM){ // martelo de escultor
   const d=norma(o.mD),x=soma(palma,d,18),A=[.74,.67,0],m0=A[0]*d[0]+A[1]*d[1],B_=norma(tira(A,d.map(q=>q*m0)));
   t.membro('cabo',[[soma(palma,d,-6),1.9],[soma(palma,d,15),1.9]],{...CABO,pinta:({a:s,tom})=>s<3?C.ouro[min(5,tom+1)]:s>4&&s<12&&F(s/1.6)%2?C.vinho[min(5,tom)]:null},{dz:1.4});
   t.membro('cabeca_m',[[soma(x,B_,-5.6),4.5],[soma(x,B_,5.6),4.5]],{...FERRO,pinta:({a:s,tom})=>s>3.6&&s<7.6?C.ouro[min(5,tom+1)]:null},{k:0,dz:1.6});o.pontos.martelo=x;
  }
  if(segura&&l.s>0&&!o.semC){const d=norma(o.cE);t.membro('cinzel',[[soma(palma,d,-8),2.4],[soma(palma,d,-5),2]],OURO,{k:0,parte:2,dz:1.4});t.membro('cinzel',[[soma(palma,d,-5),1.6],[soma(palma,d,13),1.6],[soma(palma,d,18),2.3],[soma(palma,d,21),1.2]],ACO,{k:0,dz:1.4});o.pontos.cinzel=soma(palma,d,21)}
 }
 // Fíbula do manto.
 if(!f2)t.massa('fibula',tron(1.12,3.4,10.4),[[2.6,0,0],[0,3.6,0],[0,0,3.6]],{...OURO,pinta:({a,b})=>hypot(a,b)<.42?'#c78aee':null},{dz:4,ab:[1,2]});
 if(o.naMao){const m=E.mao,L=[[2,0,2],[-3,4,7],[2,9,12],[-4,14,16],[3,18,20]].map(q=>soma(m,q));t.membro('solta',macia(L,6).map((p,n,l)=>[p,mist(3,4,n/l.length)]),FIO,{dz:3});cobra(t,v,L.at(-1),[.6,.5,.5],{k:.72,pele:'verde',g:'soltac',boc:1,dz:3})}
 if(o.faisca&&o.pontos.cinzel)t.fim(o.pontos.cinzel,(c,x,y)=>{for(const [a,b,w,q] of [[0,0,3,'#ffffff'],[-5,-3,2,'#fff4bc'],[4,-5,2,'#fbcf6a'],[6,2,2,'#dc9d36'],[-3,4,2,'#fbcf6a'],[-8,1,1,'#fff4bc'],[1,-9,1,'#fff4bc'],[9,-3,1,'#fbcf6a']])c.caixa(x+a,y+b,w,w,q)},60);
 let g=t.talha();if(o.risco)g=riscos(g,v,J,o.risco);
 if(o.sopro){const [x,y]=v.p(o.pontos.boca);for(let n=0;n<16;n++){const d=4+n*(1+o.sopro*.6),e=sin(n*5.1)*(1+n*.36);const [X,Y]=v.p(soma(o.pontos.boca,[d,e,-n*.2]));g.caixa(R(X),R(Y),1+n%3,1+n%2,['#fff8dc','#e9dcd6','#bfaebb'][n%3])}}
 g.olhos=o.olhos;g.pontos=Object.fromEntries(Object.entries(o.pontos).map(([n,p])=>[n,v.p(p)]));return g;
}
/* Rastro do martelo: 1 varre de lado, 2 desce de cima. */
function riscos(q,v,J,s){
 const c=new Tela(LARG,ALT),f=s===1?k=>{const a=-1.7+k*2.5;return [v.p([J.peito[0]+cos(a)*36,sin(a)*36,J.peito[2]-2-k*8]),5.4]}:k=>{const a=2.1-k*2.5;return [v.p([J.quadril[0]+4+cos(a)*50,-3,J.quadril[2]-2+sin(a)*50]),6]};
 let [a]=f(0);for(let n=1;n<=18;n++){const k=n/18,[b,w0]=f(k),w=w0*k,h=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/h*w,ny=(b[0]-a[0])/h*w;c.poli([a[0]-nx*.94,a[1]-ny*.94,a[0]+nx*.94,a[1]+ny*.94,b[0]+nx,b[1]+ny,b[0]-nx,b[1]-ny],k>.66?'#ffffff':k>.36?'#d0dee9':'#7f93bd');a=b}
 const z=new Tela(LARG,ALT);if(v.costas){z.colar(c);z.colar(q)}else{z.colar(q);z.colar(c);}return z;
}
/* Troca as cores pelo brilho: vira estátua, com o contorno escuro no lugar. */
const MARMORE=['#241c30','#453850','#6e5d74','#9a8794','#c8b6b0','#f0e2cc'];
function pedra(t,cs,trinca=0,sem=7){
 const q=new Tela(t.w,t.h),L=(r,g,b)=>(r*.35+g*.5+b*.15)/255;
 for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++){const i=(y*t.w+x)*4;if(!t.d[i+3])continue;const l=L(t.d[i],t.d[i+1],t.d[i+2]);q.ponto(x,y,l<.075?TINTA:cs[grampo((l-.05)*cs.length*1.12,cs.length-1)])}
 if(trinca){const m=t.limites();let u=sem;const r=()=>{u=(u*1103515245+12345)&0x7fffffff;return u/0x7fffffff};for(let n=0;n<9;n++){let x=mist(m.l,m.r,.3+r()*.4),y=mist(m.t,m.b,r()*.8),a=r()*PI*2;for(let k=0;k<10+r()*14;k++){const X=R(x),Y=R(y),i=(Y*t.w+X)*4;if(X>0&&Y>0&&X<t.w-1&&Y<t.h&&t.d[i+3]){q.ponto(X,Y,cs[0]);if(t.d[i+7])q.ponto(X+1,Y,cs[5])}x+=cos(a);y+=sin(a);if(r()<.3)a+=(r()-.5)*2}}}
 q.olhos=[];q.pontos=t.pontos;return q;
}
const quadro=(dir,est,i)=>est==='estatua2'?pedra(medusa(dir,'queda2',9),MARMORE,1,11):medusa(dir,est,i);
/* Só a cabeça, já cortada: 0 olho aceso · 1 olhos fechados · 2 virou pedra. As cobras se juntam onde a mão
   segura (PEGA) e caem moles em volta. A folha é 96×96. */
const PEGA=[48,40];
function trofeu(i){
 const L=96,v=vista('south',48,62,.4),t=new Talhe(L,L,v),o={...G2,capelo:0,th:-.05,ab:.35,lin:i===2?0:.55,olho:i?0:2,tonto:i===1,olhos:[],pontos:{}};
 cabeca(t,v,[0,0,0],o,true);const no=[-1,0,27];
 for(let n=0;n<12;n++){const a=1.42+n/11*3.44,x=cos(a),y=sin(a)*(1.12-.3*(n%2)),cai=n%3,L2=15+cai*5+(n%2)*3,l=[[x*5-2,y*7,7],[x*7-1,y*9,15],[x*2-1,y*3.4,23],no,[x*4,y*7,30+cai],[x*8,y*14,26+cai*2],[x*10,y*(17+cai*1.5),17],[x*11+1,y*(19+cai*2),17-L2]];
  const pts=macia(l,4).map((q,k,s)=>[q,mist(3,1.9,k/s.length)]);t.membro('fio'+n,pts,escama('verde',.8),{k:1.2,parte:n+1});
  const z=pts.at(-1)[0];cobra(t,v,z,norma([.45,y*.35+(n%2?.2:-.2),-.9]),{k:.52,pele:'verde',g:'fc'+n,boc:n%4===0?.8:0,lin:0,olhos:null,brilho:i===0,fecha:i===1});
 }
 const q=t.talha();return i===2?pedra(q,MARMORE,1,5):q;
}
const RITMO={idle:8,walk:8,chega:11,martelo:12,bloco:14,esculpe:12,conta:8,olha:8,solta:10,gira:10,tonto:6,vira:10,idle2:8,walk2:8,vira2:12,arpao2:10,voa2:6,cacos2:10,pente2:11,aperta2:8,obra2:12,tonto2:6,presa2:8,queda2:10,estatua2:1};
module.exports={trofeu,PEGA,LARG,ALT,CX,PE,C,RITMO,quadro,pose,macia,eixos,pedra};
