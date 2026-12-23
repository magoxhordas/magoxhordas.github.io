/* As poses dos heróis. O tempo do golpe corre de -0,4 (armando) a 1 (de volta ao descanso) e o
   acerto é no zero, que é quando o jogo solta o projétil. Cada classe alterna três golpes. */
const {quadro,norma,planoArma,dobra,CORTES}=require('./herois-boneco.cjs'),{passo}=require('./boneco.cjs'),{Tela}=require('./escultor.cjs');
const {sin,cos,PI,round:R,min,max,abs,hypot}=Math,TAU=PI*2,suave=k=>k*k*(3-2*k);
const J={
 mage:{S:4.6,alto:2.6,braco:3,inc:1},warrior:{S:6.8,alto:3.4,braco:4,inc:2},archer:{S:6,alto:3.2,braco:4,inc:2.4},
 viking:{S:6.8,alto:3.4,braco:4.6,inc:1.8},necromancer:{S:4.6,alto:2.6,braco:2.6,inc:1}
};
/* Mistura duas poses: número com número e vetor com vetor; o que só existe em uma delas vale a partir da metade. */
function mistura(a,b,k){
 const o={};
 for(const n of new Set([...Object.keys(a),...Object.keys(b)])){
  const p=a[n],q=b[n];
  if(Array.isArray(p)&&Array.isArray(q)){o[n]=p.map((v,i)=>v+(q[i]-v)*k);if(n==='arma'){const l=hypot(...p)*(1-k)+hypot(...q)*k;o[n]=norma(o[n]).map(v=>v*l)}}
  else if(typeof p==='number'&&typeof q==='number')o[n]=p+(q-p)*k;
  else if(typeof p==='number'||typeof q==='number')o[n]=(p||0)*(1-k)+(q||0)*k;
  else if(k<.5?p!==undefined:q!==undefined)o[n]=k<.5?p:q;
 }
 return o;
}
const naHora=(l,t)=>{if(t<=l[0][0])return {...l[0][1]};for(let i=1;i<l.length;i++)if(t<=l[i][0]){const [a,p]=l[i-1],[b,q,seco]=l[i];const k=(t-a)/(b-a);return mistura(p,q,seco?k:suave(k))}return {...l.at(-1)[1]}};
const BASE={mage:{maoD:[6,-5.4,-1],arma:[0,0,3],orbe:4},warrior:{maoD:[3,-3,-11],arma:[7,-3,-17]},viking:{maoD:[3,-3,-10],arma:[8,-2,-16]},archer:{maoE:[5,1,-8],maoD:[2,-1,-9],arma:[12,0,-14]},necromancer:{maoD:[5,-2,-5],arma:[1,-1,16],fogo:.4}};
const pes=(d,e)=>({peD:d,peE:e}),firme=pes([-3,-.5,0],[3.4,.5,0]);
const GOLPES={
 warrior:[
  // Talho de cima, da direita para a esquerda.
  [[-.4,BASE.warrior],[-.12,{maoD:[-3,-8,8],arma:[-8,-9,15],inc:-1.6,lat:-1.6,b:1,balE:3,abreE:1,...pes([-3,0,0],[2,0,0])}],[0,{maoD:[6,-8,7],arma:[13,-10,12],inc:1,lat:-1,b:0,balE:0,...pes([-3,0,0],[5,0,1])},1],[.12,{maoD:[11,-1,2],arma:[19,2,3],inc:3,b:1,balE:-3,...pes([-4,0,0],[5,0,0])},1],[.26,{maoD:[9,5,-5],arma:[9,14,-11],inc:3.4,lat:1.6,b:2,balE:-4,...pes([-4,0,0],[5,0,0])},1],[.5,{maoD:[7,7,-7],arma:[3,14,-14],inc:2.8,lat:1.8,b:2,balE:-4,...pes([-4,0,0],[5,0,0])}],[.88,{...BASE.warrior,inc:.6}]],
  // Volta do corte, da esquerda para a direita e subindo.
  [[-.4,BASE.warrior],[-.12,{maoD:[5,7,-6],arma:[-3,13,-13],inc:-.6,lat:1.8,b:1,balE:-3,...pes([4,0,0],[-3,0,0])}],[0,{maoD:[9,6,-5],arma:[12,11,-9],inc:1.4,lat:1,b:1,...pes([5,0,1],[-3,0,0])},1],[.12,{maoD:[12,-1,2],arma:[17,-5,6],inc:2.6,lat:-.4,b:1,balE:2,...pes([5,0,0],[-4,0,0])},1],[.26,{maoD:[6,-9,8],arma:[5,-13,14],inc:1.4,lat:-2,b:1,balE:4,abreE:1,...pes([5,0,0],[-4,0,0])},1],[.5,{maoD:[2,-9,9],arma:[-3,-13,14],inc:.4,lat:-2,b:1,balE:4,abreE:1,...pes([5,0,0],[-4,0,0])}],[.88,{...BASE.warrior,inc:.4}]],
  // Espadada de cima para baixo, com o corpo todo.
  [[-.4,BASE.warrior],[-.12,{maoD:[-2,-2,13],arma:[-13,-3,13],inc:-2.4,b:-1,balE:-2,abreE:2,...pes([-3,0,0],[1,0,2])}],[0,{maoD:[7,-3,10],arma:[11,-10,13],inc:1,b:-1,balE:0,...pes([-3,0,0],[5,0,2])},1],[.12,{maoD:[13,-1,1],arma:[20,0,-3],inc:4,b:2,balE:4,...pes([-5,0,0],[6,0,0])},1],[.26,{maoD:[11,-1,-7],arma:[15,0,-13],inc:5,b:4,balE:5,abreE:1,...pes([-5,0,0],[6,0,0])},1],[.55,{maoD:[10,-1,-8],arma:[14,0,-14],inc:4.4,b:4,balE:4,abreE:1,...pes([-5,0,0],[6,0,0])}],[.88,{...BASE.warrior,inc:.6,b:1}]]
 ],
 viking:[
  // Machadada aberta, girando o quadril.
  [[-.4,BASE.viking],[-.12,{maoD:[-6,-10,2],arma:[-13,-13,5],inc:-1,lat:-2.4,b:2,balE:4,...pes([-4,-1,0],[3,1,0])}],[0,{maoD:[6,-10,2],arma:[12,-14,3],inc:1,lat:-1.6,b:2,balE:2,...pes([-4,-1,0],[5,1,0])},1],[.12,{maoD:[12,-1,1],arma:[19,1,1],inc:3,b:2,balE:-2,...pes([-4,-1,0],[5,1,0])},1],[.26,{maoD:[5,8,0],arma:[7,17,0],inc:2,lat:2.4,b:2,balE:-5,abreE:2,...pes([-4,-1,0],[5,1,0])},1],[.5,{maoD:[0,10,1],arma:[-6,17,3],inc:1,lat:2.6,b:2,balE:-5,abreE:2,...pes([-4,-1,0],[5,1,0])}],[.88,{...BASE.viking,inc:.6}]],
  // Rachador: machado acima da cabeça e de volta ao chão.
  [[-.4,BASE.viking],[-.12,{maoD:[-3,-2,12],arma:[-15,-2,10],inc:-3,b:-1,balE:-3,abreE:2,...pes([-3,0,0],[1,0,3])}],[0,{maoD:[6,-3,11],arma:[9,-10,14],inc:1,b:-2,balE:0,...pes([-3,0,1],[5,0,3])},1],[.12,{maoD:[12,-1,1],arma:[19,0,-2],inc:4,b:2,balE:4,...pes([-5,0,0],[6,0,0])},1],[.26,{maoD:[11,-1,-7],arma:[14,0,-13],inc:5.4,b:5,balE:5,abreE:1,...pes([-5,0,0],[6,0,0])},1],[.58,{maoD:[10,-1,-8],arma:[13,0,-14],inc:5,b:5,balE:4,abreE:1,...pes([-5,0,0],[6,0,0])}],[.88,{...BASE.viking,inc:.8,b:1}]],
  // Gancho: vem de baixo e termina no alto.
  [[-.4,BASE.viking],[-.12,{maoD:[-5,-6,-9],arma:[-11,-5,-14],inc:2.4,lat:-1.4,b:4,balE:3,...pes([-4,-1,0],[4,1,0])}],[0,{maoD:[7,-6,-8],arma:[14,-5,-11],inc:2,lat:-1,b:3,balE:1,...pes([-4,-1,0],[5,1,0])},1],[.12,{maoD:[12,-1,2],arma:[18,2,5],inc:0,b:0,balE:-3,...pes([-4,0,0],[5,0,0])},1],[.26,{maoD:[6,3,11],arma:[6,7,17],inc:-2,lat:1.4,b:-1,balE:-5,abreE:2,...pes([-4,0,1],[4,0,0])},1],[.5,{maoD:[2,3,13],arma:[-5,7,17],inc:-2.4,lat:1.6,b:-1,balE:-5,abreE:2,...pes([-4,0,1],[4,0,0])}],[.88,{...BASE.viking,inc:.2}]]
 ],
 archer:[
  // Tiro em pé.
  [[-.4,{...BASE.archer,flecha:1}],[-.24,{maoE:[7,-8,-1],maoD:[6,7,-2],arma:[18,0,0],inc:.6,puxa:1,flecha:1,...firme}],[-.02,{maoE:[8,-8,1],maoD:[-1,6,1],cotD:[-1,-1,.4],arma:[18,0,1],inc:-1,puxa:1,flecha:1,...firme}],[0,{maoE:[8,-8,1],maoD:[-4,-2,2],cotD:[-1,-1,.4],arma:[18,0,1],inc:.6,...firme},1],[.2,{maoE:[9,-6,0],maoD:[-5,-6,1],arma:[18,0,-1],inc:1.4,...firme}],[.5,{maoE:[10,-2,-2],maoD:[-2,-4,-5],arma:[17,0,-6],inc:.8,...firme}],[.88,BASE.archer]],
  // Tiro agachado, com o joelho no chão.
  [[-.4,{...BASE.archer,flecha:1}],[-.24,{maoE:[7,-8,-1],maoD:[6,7,-2],arma:[18,0,0],inc:1.4,b:3,puxa:1,flecha:1,...pes([-5,0,0],[5,0,0])}],[-.02,{maoE:[8,-8,2],maoD:[-1,6,1],cotD:[-1,-1,.4],arma:[18,0,3],inc:.4,b:4,puxa:1,flecha:1,...pes([-5,0,0],[5,0,0])}],[0,{maoE:[8,-8,2],maoD:[-4,-2,2],cotD:[-1,-1,.4],arma:[18,0,3],inc:1.6,b:4,...pes([-5,0,0],[5,0,0])},1],[.26,{maoE:[9,-6,1],maoD:[-5,-6,0],arma:[18,0,1],inc:2,b:4,...pes([-5,0,0],[5,0,0])}],[.55,{maoE:[9,-2,-3],maoD:[-2,-4,-5],arma:[16,0,-8],inc:1,b:2,...firme}],[.88,BASE.archer]],
  // Tiro no ar, com um pulinho.
  [[-.4,{...BASE.archer,flecha:1,b:2}],[-.24,{maoE:[7,-8,1],maoD:[6,7,0],arma:[18,0,1],inc:0,b:-2,puxa:1,flecha:1,...pes([-3,0,2],[2,0,3])}],[-.02,{maoE:[8,-8,1],maoD:[-1,6,1],cotD:[-1,-1,.4],arma:[18,0,-1],inc:-.6,b:-5,puxa:1,flecha:1,...pes([-4,0,5],[2,0,6])}],[0,{maoE:[8,-8,1],maoD:[-4,-2,2],cotD:[-1,-1,.4],arma:[18,0,-1],inc:.6,b:-5,...pes([-4,0,5],[3,0,6])},1],[.24,{maoE:[9,-6,1],maoD:[-5,-6,2],arma:[18,0,-1],inc:1,b:-2,...pes([-4,0,2],[4,0,2])}],[.44,{maoE:[9,-2,-3],maoD:[-2,-5,-4],arma:[16,0,-8],inc:1.4,b:3,...firme}],[.88,BASE.archer]]
 ],
 mage:[
  // Empurra o orbe com a palma.
  [[-.4,BASE.mage],[-.06,{maoD:[-3,-5,1],orbe:5.2,inc:-1.4,lat:-1,b:1,balE:-3,...firme}],[0,{maoD:[8,-2,1],arma:[4,0,0],orbe:4.2,inc:1,balE:1,...firme},1],[.14,{maoD:[10.4,0,1],arma:[7,0,0],orbe:0,inc:2.4,b:1,balE:4,...firme},1],[.3,{maoD:[10.4,0,1],orbe:0,inc:2.2,b:1,balE:4,...firme}],[.55,{maoD:[8,0,-1],orbe:1.6,inc:1,balE:1,...firme}],[.88,BASE.mage]],
  // Levanta o orbe acima do chapéu e joga para a frente.
  [[-.4,BASE.mage],[-.08,{maoD:[-1,-7,8],arma:[0,-1,5],orbe:5.4,inc:-1.8,b:-1,balE:-2,...firme}],[0,{maoD:[6,-5,8],arma:[4,0,3],orbe:4.2,inc:.6,b:-1,...firme},1],[.14,{maoD:[10,-1,-1],arma:[6,0,-2],orbe:0,inc:3,b:2,balE:4,...firme},1],[.3,{maoD:[9,0,-5],orbe:0,inc:3,b:2,balE:4,...firme}],[.55,{maoD:[7,0,-5],orbe:1.6,inc:1.4,b:1,...firme}],[.88,BASE.mage]],
  // Junta as duas mãos e solta de uma vez.
  [[-.4,{...BASE.mage,maoE:[5,-1,-6]}],[-.06,{maoD:[2,4,-2],maoE:[2,-4,-2],arma:[2,2,0],orbe:5.4,inc:1.4,b:2,...pes([-3,0,0],[-1,0,0])}],[0,{maoD:[9,3,0],maoE:[9,-3,0],arma:[4,3,0],orbe:4.2,inc:.6,b:0,...firme},1],[.14,{maoD:[9.4,-3,1],maoE:[9.4,3,1],arma:[6,4,0],orbe:0,inc:1.6,...firme},1],[.34,{maoD:[6,-8,2],maoE:[6,8,2],orbe:0,inc:.4,...firme}],[.6,{maoD:[6,-5,-3],maoE:[5,5,-3],orbe:1.6,...firme}],[.88,{...BASE.mage,maoE:[4,0,-8]}]]
 ],
 necromancer:[
  // Finca o cajado no chão e a mão livre chama.
  [[-.4,BASE.necromancer],[-.08,{maoD:[4,-3,7],maoE:[3,3,-5],arma:[0,-2,17],fogo:1.2,inc:-1.4,b:-1,...firme}],[0,{maoD:[6,-3,-1],maoE:[8,2,2],arma:[1,-1,17],fogo:2.2,inc:1,b:1,...firme},1],[.2,{maoD:[6,-3,-3],maoE:[9,2,4],arma:[1,-1,17],fogo:2.6,inc:1.6,b:2,...firme}],[.5,{maoD:[6,-3,-3],maoE:[8,2,2],arma:[1,-1,17],fogo:1.4,inc:1,b:1,...firme}],[.88,{...BASE.necromancer,maoE:[3,1,-9]}]],
  // Aponta a chama para o alvo.
  [[-.4,BASE.necromancer],[-.08,{maoD:[-3,-6,3],arma:[-6,-6,14],fogo:1.2,inc:-1.6,lat:-1,b:1,balE:-3,...firme}],[0,{maoD:[8,-3,2],arma:[15,-2,3],fogo:2.2,inc:1.6,balE:1,...firme},1],[.18,{maoD:[10,-3,0],arma:[17,-2,0],fogo:2.6,inc:2.6,b:1,balE:4,...firme},1],[.5,{maoD:[9,-3,-1],arma:[14,-2,4],fogo:1.4,inc:1.6,b:1,balE:2,...firme}],[.88,BASE.necromancer]],
  // Ergue o cajado e os dois braços.
  [[-.4,BASE.necromancer],[-.08,{maoD:[3,-4,-5],maoE:[3,4,-5],arma:[4,-2,15],fogo:.8,inc:2,b:3,...firme}],[0,{maoD:[4,-6,6],maoE:[4,6,6],arma:[1,-4,16],fogo:2,inc:-.6,b:0,...firme},1],[.18,{maoD:[2,-7,8],maoE:[2,7,8],arma:[-1,-5,16],fogo:2.8,inc:-1.8,b:-1,...firme}],[.5,{maoD:[3,-6,5],maoE:[3,6,5],arma:[0,-3,16],fogo:1.6,inc:-.8,...firme}],[.88,{...BASE.necromancer,maoE:[3,1,-9]}]]
 ]
};
const C_BARRA={mage:1,necromancer:1};
const NQ={idle:8,walk:8,dash:4,land:3,hurt:4,prep:3,atk:8};
/* Pose de cada estado. Devolve o que o boneco entende. */
function pose(cls,estado,i,v=0){
 const M=J[cls],n=NQ[estado];
 if(estado==='idle'){const f=i/n*TAU,r=(1-cos(f))/2;return {resp:r>.5?1:0,cab:[0,i>=3&&i<=6&&!(r>.5)?1:0],fase:f,onda:1.1,flutua:R(sin(f+1)*1),ponta:R(sin(f-.6)*.9),balD:0,i}}
 if(estado==='walk'){
  const ph=i/n,d=passo(ph,M.S,M.alto),e=passo(ph+.5,M.S,M.alto),c=cos(ph*TAU*2);
  return {peD:[d.f,0,d.u],peE:[e.f,0,e.u],b:c>.2?1:0,inc:M.inc,lat:R(sin(ph*TAU)*1.1),balD:-sin((ph+.18)*TAU)*M.braco*-1*-1,balE:sin((ph+.18)*TAU)*M.braco*1,cab:[0,0],fase:-ph*TAU,onda:1.2,vento:1.8,saia:C_BARRA[cls]?-.4:1.6,ponta:R(-c*.9),i};
 }
 if(estado==='dash'){
  const k=[[3,2,[4,0,0],[-6,0,1],3,1],[6,3,[8,0,3],[-8,0,3],6,5],[7,3,[7,0,4],[-9,0,4],7,6],[5,2,[8,0,1],[-5,0,3],6,4]][i];
  return {inc:k[0],b:k[1],peD:k[3],peE:k[2],vento:k[4]*.8,saia:k[4]*.7,balD:-k[5]-1,balE:-k[5]-1,abreD:1,abreE:1,onda:1.4,fase:i*1.7,ponta:2,cab:[0,1],i};
 }
 if(estado==='land'){const k=[[4,5,3],[2,4,2],[1,1,1]][i];return {b:k[0],inc:k[2],peD:[-k[1],-1,0],peE:[k[1],1,0],balD:-k[1]*.7,balE:k[1]*.5,abreD:2-i,abreE:2-i,vento:-k[0]*.7,saia:-1,onda:1.2,fase:i,cab:[0,i?0:1],ponta:-1,i}}
 if(estado==='hurt'){const k=[[-4,-2,2,3],[-6,-3.4,3,5],[-4,-2,2,3],[-1,0,1,1]][i],bate=i<3?{maoD:[[7,-7,1],[8,-8,5],[5,-7,-4]][i],maoE:[[5,7,2],[6,8,6],[4,7,-3]][i]}:{};return {...bate,inc:k[0],lat:k[1],b:i===2?2:1,peD:[-k[2],-1,0],peE:[2,1,i<2?3:0],balD:k[3],balE:k[3],abreD:k[2],abreE:k[2],vento:-k[2]*1.2,saia:-2,onda:1,fase:i*2,cab:[0,i<2?-1:1],ponta:-2,i}}
 return {};
}
function golpe(cls,v,t){const l=GOLPES[cls][v],p=naHora(l,t);p.onda=1;p.fase=t*9;p.vento=max(0,(p.inc||0))*.7;p.saia=(p.inc||0)*.4;p.i=R((t+.4)*20);return p}
/* O fio do machado vem sempre na frente do movimento: olha para que lado a arma gira no golpe, naquela vista. */
function ladoDoFio(cls,dir,em){let soma=0,antes=null;for(let k=-.06;k<=.24;k+=.02){const [x,y]=planoArma(dir,em(k).arma),a=Math.atan2(y,x);if(antes!==null&&hypot(x,y)>4)soma+=Math.atan2(sin(a-antes),cos(a-antes));antes=a}return soma<0?-1:1}
/* A maior parte dos quadros fica no corte: a arma passa pelo inimigo devagar o bastante para ser vista. */
const CORTE=[.02,.07,.12,.18,.25,.36,.55,1];
const tempo=(estado,i)=>estado==='prep'?-.34+i*.12:CORTE[i];
/* Mira nas diagonais. Gira na tela o braço e a arma do golpe de lado: ang positivo aponta para baixo. */
const MIRA={'':0,D:.74,U:-.74};
function mirar(cls,v,p,ang,t){
 if(!ang)return p;
 const w=t<-.12?suave(max(0,(t+.4)/.28)):t>.5?suave(max(0,1-(t-.5)/.38)):1,c=cos(ang*w),s=sin(ang*w);
 const gira=([f,l,u],a,b)=>{const x=f+l*a,y=u+l*b;return [c*x+s*y-l*a,l,c*y-s*x-l*b]};
 for(const n of ['maoD','maoE'])if(p[n])p[n]=gira(p[n],.18,.24);
 // O cajado fincado ou erguido continua em pé; só a mão que chama segue o alvo.
 if(p.arma&&!(cls==='necromancer'&&v!==1))p.arma=gira(p.arma,.12,.55);
 // O braço do arco estica para o alvo, senão a mira some na frente do peito.
 if(cls==='archer'&&p.maoE){const e=3.4*w;p.maoE=[p.maoE[0]+e*c,p.maoE[1],p.maoE[2]-e*s]}
 p.inc=(p.inc||0)+(ang>0?1.4:-1.8)*w;if(ang>0)p.b=(p.b||0)+w;
 return p;
}
/* Efeito do acerto, preso à arma: terra que salta, faísca na ponta. */
const impacto={
 warrior:{2:1},viking:{1:1}
};
function depois(cls,v,t){
 return (q,{tela,C,dir})=>{
  if(!impacto[cls]?.[v]||t<.2||t>.7||dir==='up')return;
  const p=naHora(GOLPES[cls][v],t),m=tela(C.oD,p.maoD),d=planoArma(dir,p.arma),h=[m[0]+d[0],m[1]+d[1]],k=(t-.2)/.5,cs=cls==='viking'?['#cdb89a','#8f7b68','#f0f9f9']:['#fdf423','#ff9804','#fbfdf9'];
  for(let j=0;j<9;j++){const a=-PI*(j+.5)/9,r=4+k*13+(j*5%4);if(k>.6&&j%2)continue;q.caixa(R(h[0]+cos(a)*r),R(h[1]+sin(a)*r*.7+k*k*6),k<.4&&j%3===0?2:1,k<.4?2:1,cs[j%3])}
 };
}
/* De costas, o arco e o golpe de cima abrem para o lado do corpo, e o Mago troca o golpe que a capa esconderia. */
function deCostas(cls,v,p){if((cls==='warrior'&&v===2||cls==='viking'&&v===1)&&p.maoD[0]>3){p.maoD=[p.maoD[0]*.7,p.maoD[1]-6,p.maoD[2]+3];p.arma=[p.arma[0],p.arma[1]-7,p.arma[2]+5]}if(cls==='archer'&&p.maoE){p.maoE=[p.maoE[0]*.5,p.maoE[1]*.2+7,p.maoE[2]+4];p.arma=[17,2,2]}return p}
/* De frente, o golpe de cima cai no meio, em cima de quem está embaixo. */
function deFrente(cls,v,p,t){
 if(!(cls==='warrior'&&v===2||cls==='viking'&&v===1)||t<-.06)return p;
 const w=t<.06?(t+.06)/.12:t>.5?max(0,1-(t-.5)/.38):1;p.maoD=[p.maoD[0],p.maoD[1]+7*w,p.maoD[2]];p.arma=[p.arma[0]+3*w,p.arma[1]+5*w,p.arma[2]];return p;
}
/* Quadro do golpe v no instante t (-0,4 a 1). */
function noInstante(cls,dir,v,t,camada,solta,mira=''){
 if(cls==='mage'&&dir==='up'&&v===2)v=1;
 const em=k=>{const q=golpe(cls,v,k);return dir==='up'?deCostas(cls,v,q):dir==='side'?mirar(cls,v,q,MIRA[mira],k):deFrente(cls,v,q,k)},p=em(t);if(cls==='viking')p.vira=ladoDoFio(cls,dir,em);
 if(solta){delete p.maoD;delete p.maoE;delete p.arma}
 if(t>=0&&t<.42&&(cls==='warrior'||cls==='viking')){p.rastro=[];const ini=max(-.09,t-.24);for(let k=0;k<=12;k++){const q=em(ini+(t-ini)*k/12);p.rastro.push([q.maoD,q.arma])}}
 p.depois=depois(cls,v,t);p.camada=camada;
 return quadro(cls,dir,p);
}
function monta(cls,dir,estado,i,v,camada,mira){
 if(estado!=='atk'&&estado!=='prep')return quadro(cls,dir,{...pose(cls,estado,i),camada});
 return noInstante(cls,dir,v,tempo(estado,i),camada,estado==='atk'&&i===NQ.atk-1,mira);
}
/* Pescaria, sempre de lado e sem arma: 0 a 2 lança a linha, 3 e 4 espera, 5 e 6 puxa. */
const PESCA=[
 {maoD:[-1,-5,9],maoE:[2,3,8],inc:-2.6,...pes([-3,0,0],[2,0,0])},
 {maoD:[6,-3,9],maoE:[5,3,8],inc:.4,...pes([-3,0,0],[4,0,0])},
 {maoD:[11,-2,2],maoE:[10,2,1],inc:3,b:1,...pes([-4,0,0],[4,0,0])},
 {maoD:[8,-2,-3],maoE:[6,2,-5],inc:.6,...firme},{maoD:[8,-2,-3],maoE:[6,2,-5],inc:.6,resp:1,...firme},
 {maoD:[7,-3,3],maoE:[4,2,0],inc:-3.2,b:2,vento:1,...pes([-4,0,0],[4,0,0])},{maoD:[6,-3,4],maoE:[4,2,1],inc:-4.4,b:3,vento:1.4,...pes([-4,0,0],[4,0,0])}
];
/* Devolve o quadro e o ponto da tela em que a mão segura a vara. */
function pescando(cls,i){
 let mao;const q=quadro(cls,'side',{...PESCA[i],onda:1,fase:i,i,depois:(_,{tela,C})=>{const [a,b]=CORTES[cls].ossos;mao=tela(C.oD,dobra([0,0,0],PESCA[i].maoD,a,b,[-.7,-.8,-.4])[1])}});
 return {q,mao};
}
module.exports={NQ,monta,noInstante,GOLPES,BASE,naHora,pose,golpe,PESCA,pescando};
