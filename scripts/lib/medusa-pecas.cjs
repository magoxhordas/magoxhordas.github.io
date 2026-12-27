/* O que os golpes da Medusa deixam na arena: bloco de mármore, lasca, cinzel, caco de espelho e a cobra que
   fura o chão. A cabeça cortada da cena final (trofeu) fica em medusa.cjs. */
const {Tela,TRAMA}=require('./escultor.cjs'),{Talhe}=require('./talhe.cjs'),{vista}=require('./boneco.cjs'),S=require('./serpe.cjs');
const {sin,cos,PI,min,max,abs,hypot,round:R,floor:F}=Math,TINTA='#130f1c';
const MARMORE=['#2a2140','#54476c','#8778a0','#b8aac4','#ddd3dc','#f6f0ec','#ffffff'],OURO=['#653414','#a5661d','#dc9d36','#fbcf6a','#fff4bc'],ACO=['#333c58','#5f6f90','#96a9c4','#d0dee9','#ffffff'];
const tr=(x,y)=>TRAMA[(y&3)*4+(x&3)],sorte=(x,y=0)=>{const n=sin(x*127.1+y*311.7)*43758.5453;return n-F(n)};
/* Bloco bruto com um herói começado: 0 inteiro · 1 rachou · 2 rachou de vez · 3 caído, de tampo partido. */
function bloco(i){
 const t=new Tela(48,64),x0=5,x1=42,topo=13,chao=59;
 for(let y=topo;y<=chao;y++)for(let x=x0;x<=x1;x++){
  const u=(x-x0)/(x1-x0),v=(y-topo)/(chao-topo),beira=(y<topo+2&&sorte(x>>2,1)>.6)||(x<x0+2&&sorte(y>>2,2)>.62)||(x>x1-2&&sorte(y>>2,3)>.62)||(y>chao-2&&sorte(x>>2,4)>.7);if(beira)continue;
  let k=5.1-u*2.1-v*1.3+tr(x,y)*.5;const veio=abs(sin(x*.21+y*.13+sin(y*.3)*.8));if(veio<.07)k-=1.2;if((x*3+y*5)%17<1&&sorte(x,y)>.35)k-=.9;
  t.ponto(x,y,MARMORE[max(1,min(6,F(k)))]);
 }
 // Tampo, visto de cima.
 for(let y=3;y<topo;y++){const a=(topo-y)*.5;for(let x=F(x0+a);x<=x1-a*.2;x++){if(i===3&&x>24+(y&3)&&y<10)continue;t.ponto(x,y,MARMORE[min(6,F(5.6+tr(x,y)*.7-(x-x0)/(x1-x0)*.8))])}}
 t.linha(x0,topo,x1,topo,'#ffffff');
 // Rosto que já começou a sair da pedra: testa, olhos arregalados, boca de susto e a mão pedindo calma.
 const f=(x,y,w,h,q)=>t.caixa(x,y,w,h,MARMORE[q]);
 f(15,22,18,2,2);f(14,24,2,14,2);f(32,24,2,14,3);f(16,24,16,14,5);f(16,24,16,2,6);f(18,28,4,4,6);f(26,28,4,4,6);f(19,29,2,2,1);f(27,29,2,2,1);f(17,26,5,1,2);f(26,26,5,1,2);f(23,29,2,4,3);f(21,34,6,3,1);f(17,38,14,2,2);f(20,40,8,3,3);
 f(33,42,6,8,5);f(33,39,1,4,5);f(35,38,1,5,5);f(37,39,1,4,5);f(33,50,6,2,2);
 for(let n=0;n<9;n++)f(8+F(sorte(n,7)*5),18+n*4,3,1,2+n%2);
 const racha=(p)=>{t.traco(p,MARMORE[0]);t.traco(p.map((q,n)=>n%2?q:q+1),MARMORE[6])};
 if(i===1||i===2)racha([13,14,10,24,13,34,8,44,12,58]);if(i===2){racha([13,34,5,30]);racha([36,14,39,24,35,33,41,38]);racha([22,43,26,49,21,58])}if(i===3){racha([33,6,37,16,36,24,41,30]);racha([12,48,17,52,13,59])}
 for(let n=0;n<10;n++)t.caixa(R(4+sorte(n,9)*38),R(57+sorte(n,5)*3),2+n%3,2,MARMORE[2+n%4]);
 t.contorno(TINTA);return t;
}
/* Lasca girando: um caco comprido de mármore. */
function lasca(i){
 const t=new Tela(20,20),a=i/8*PI*2,P=[[-8,0],[-2,-4],[5,-3],[8,1],[1,4],[-4,3]].map(([x,y])=>[10+x*cos(a)-y*sin(a),10+x*sin(a)+y*cos(a)]);
 t.poli(P.flat(),MARMORE[4]);t.poli([P[0],P[1],P[2],[10,10]].flat(),MARMORE[6]);t.poli([P[3],P[4],P[5],[10,10]].flat(),MARMORE[2]);t.contorno(TINTA);return t;
}
/* Cinzel gigante: 0 caindo de ponta · 1 cravado, com a pedra levantada em volta. */
function cinzel(i){
 const t=new Tela(22,54),x=11;t.caixa(x-4,3,8,4,OURO[3]);t.caixa(x-4,3,8,1,OURO[4]);t.caixa(x-4,6,8,1,OURO[1]);t.caixa(x-3,7,6,12,OURO[2]);t.caixa(x-3,7,2,12,OURO[4]);t.caixa(x+2,7,1,12,OURO[0]);for(const y of [10,14])t.caixa(x-3,y,6,1,OURO[0]);
 t.caixa(x-2,19,5,22,ACO[2]);t.caixa(x-2,19,2,22,ACO[4]);t.caixa(x+2,19,1,22,ACO[0]);t.poli([x-4,38,x+4,38,x+1,50,x-1,50],ACO[3]);t.poli([x+1,38,x+4,38,x+1,50],ACO[1]);t.linha(x-3,39,x-1,49,ACO[4]);
 if(i){for(let y=46;y<54;y++)for(let k=0;k<22;k++)t.ponto(k,y,null);for(const [a,b,w,h,q] of [[2,44,5,4,3],[15,43,5,5,2],[6,47,4,3,4],[12,47,5,3,3],[0,47,3,2,2],[19,47,3,2,2],[8,48,7,2,1]])t.caixa(a,b,w,h,MARMORE[q])}
 t.contorno(TINTA);return t;
}
/* Caco da máscara fincado, liso como espelho: 0-2 a luz corre · 3 devolvendo o olhar. */
function espelho(i){
 const t=new Tela(34,50),P=[7,16,14,4,22,9,29,3,27,22,30,31,22,45,9,46,5,30],on=i===3;
 t.poli(P,OURO[2]);t.poli(P.map((q,n)=>n%2?mist(25,q,.9):mist(17,q,.84)),on?'#c77dff':'#8a6cb0');
 for(let y=3;y<46;y++)for(let x=4;x<31;x++){const k=((y*34+x)*4);if(!t.d[k+3])continue;const o=t.d[k]===rgb_(on?'#c77dff':'#8a6cb0')[0];if(!o)continue;const w=((x+y*.7-i*9)%27+27)%27;t.ponto(x,y,on?(w<8?'#ffffff':w<15?'#f3dcff':'#e0a8ff'):w<3?'#ffffff':w<6?'#e9dcf6':w<13?'#b79fd6':y>30?'#6a4e92':'#8a6cb0')}
 for(const [x,y,w,h] of [[2,45,6,3],[24,44,7,4],[9,47,5,2],[17,46,6,3]])t.caixa(x,y,w,h,MARMORE[3+x%2]);
 t.contorno(TINTA);return t;
}
const mist=(a,b,k)=>a+(b-a)*k,rgb_=h=>[1,3,5].map(n=>parseInt(h.slice(n,n+2),16));
/* Cobra do cabelo que fura o chão, virada para a esquerda: 0-1 estoura a laje · 2 arma o bote · 3 morde ·
   4-5 balança de capelo aberto · 6-7 volta para o buraco. */
const COSTAS=S.escama('verde',1),FRENTE={...COSTAS,det:({v,a,b})=>abs(b)<.62&&((a%3.6)+3.6)%3.6<1?v-.22:v+.02,pinta:({b,tom})=>abs(b)<.62?['#3a2b1e','#7c6a3a','#c2ae62','#efe0a0','#fff6cc','#fffbe8'][tom]:null};
function dente(i){
 const L=68,A=72,pe=62,v=vista('south',38,pe,.4),t=new Talhe(L,A,v),[H,joga,recua,boc,cap]=[[12,2,0,.3,.2],[34,4,-2,.7,.6],[45,-9,8,.9,1],[33,24,-6,1,.9],[42,3,5,.25,1],[43,-1,7,0,1],[24,2,3,.2,.5],[8,1,0,0,.1]][i],pts=[];
 // Caminho [frente, esquerda da tela, alto]: na vista de frente, esquerda negativa é a esquerda da tela.
 for(let n=0;n<=14;n++){const u=n/14,s=sin(u*PI*1.55);pts.push([[1+u*4,-(joga*u**2.2)+s*(recua+3.4)*(1-u*.3),-5+(H+5)*u],mist(6.8,4.3,u**.8)])}
 const z=pts.at(-1)[0],y=pts.at(-4)[0],d=norma_([z[0]-y[0],z[1]-y[1],z[2]-y[2]]);
 t.membro('c',pts,FRENTE,{k:1.2});
 if(cap>.15){const m=pts[11][0];t.massa('capelo',[m[0]-2.6,m[1]+1.4,m[2]-1],[[2.4,0,0],[0,10.5*cap,d[1]*-3],[d[0]*3,d[1]*6,9.4]],{...COSTAS,det:({v,a})=>abs(a)<.34?v+.1:v,pinta:({a,b,tom})=>abs(a)<.3?null:hypot(a,b)>.86?COSTAS.cs[max(0,tom-1)]:hypot(abs(a)-.56,b-.1)<.17?'#ffd23f':null},{k:0,dz:-1})}
 S.cabeca(t,v,z,[.42,-.95,i===3?-.28:i<2?.5:.06],{boc,pele:'verde',k:1.02,g:'h',lin:i===4||i===5?1:0});
 const q=t.talha();for(let y=pe+1;y<A;y++)for(let x=0;x<L;x++)q.ponto(x,y,null);
 for(let n=0;n<15;n++){const a=n/15*PI*2,x=38+cos(a)*14,y=pe-1+sin(a)*4.4;if(sin(a)>-.3||!q.cheio(x,y)){const s=2+n%3;q.caixa(R(x)-1,R(y)-s+1,3+n%2,s+1,MARMORE[1+n%4]);q.caixa(R(x)-1,R(y)-s+1,3+n%2,1,MARMORE[4+n%2])}}
 if(i<3||i>5)for(let n=0;n<11;n++)q.caixa(R(38+(sorte(n,i)-.5)*44),R(pe-5-sorte(i+1,n)*(i<2?34:16)),2+n%2,2,MARMORE[3+n%4]);
 return q;
}
const norma_=q=>{const l=hypot(...q)||1;return q.map(x=>x/l)};
module.exports={bloco,lasca,cinzel,espelho,dente,MARMORE};
