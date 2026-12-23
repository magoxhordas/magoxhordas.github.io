/* O golpe acertando: um desenho por família de arma, em oito quadros e cinco ângulos (0 a 90 graus;
   os outros são o espelho). Cada quadro tem duas partes: "corpo" é pintada só por cima da silhueta
   do inimigo e "fora" aparece solta, no ponto do contato. As cores são índices de quatro tons, do
   mais claro (1) ao mais escuro (4), trocados pelo elemento da arma na hora de desenhar. */
const {Tela}=require('./escultor.cjs');
const {sin,cos,PI,round:R,floor:F,min,max,abs,hypot}=Math;
const LADO=112,MEIO=56,QUADROS=8,ANGULOS=5;
const sorte=(n,s=0)=>{const x=sin(n*127.1+s*311.7)*43758.5453;return x-F(x)};
const TOM=['','#ffffff','#c0c0c0','#808080','#404040'];
/* Pincel no sistema do golpe: u vai para onde a arma empurra e v atravessa. */
function pincel(ang){
 const t=new Tela(LADO,LADO),c=cos(ang),s=sin(ang),P=(u,v)=>[MEIO+u*c-v*s+.013,MEIO+u*s+v*c+.017];
 const poli=(l,tom)=>t.poli(l.flatMap(([u,v])=>P(u,v)),TOM[tom]);
 /* Lasca: agulha de duas pontas, com o fio claro por dentro. */
 const lasca=(u,v,a,comp,larg,tom)=>{
  const x=cos(a),y=sin(a),f=(k,l)=>[u+x*comp*k-y*l,v+y*comp*k+x*l];
  if(larg<1.1){const [p,q]=[P(...f(-.5,0)),P(...f(.5,0))];t.linha(p[0],p[1],q[0],q[1],TOM[tom],1);return}
  poli([f(-.5,0),f(.1,larg),f(.5,0),f(.1,-larg)],tom);
 };
 /* Talho: lente curva de ponta a ponta, em camadas. ini e fim abrem e fecham o corte ao longo dele. */
 const talho=({comp,larg,curva=0,ini=0,fim=1,du=0,giro=0,tons=[4,3,2,1]})=>{
  if(fim-ini<.03)return;const n=22,cg=cos(giro),sg=sin(giro);
  tons.forEach((tom,j)=>{
   const w=larg*(1-j/tons.length),a=[],b=[];if(w<.45)return;
   for(let i=0;i<=n;i++){const k=ini+(fim-ini)*i/n,q=(k-.5)*comp,m=sin(PI*i/n)**.75*w,u=du+curva*(1-(2*k-1)**2)-curva*.5;for(const [l,z] of [[a,m],[b,-m]]){const x=u+z,y=q;l.push([x*cg-y*sg,x*sg+y*cg])}}
   poli([...a,...b.reverse()],tom);
  });
 };
 return {t,P,poli,lasca,talho};
}
/* Lascas que saem do contato num leque para a frente e param no ar, afinando. */
const leque=(p,i,{n,abre,vai,comp,larg,de=1,s=1,tons=[1,2,3]})=>{
 const k=(i-de+1)/(QUADROS-de);if(i<de||k>=1)return;const e=1-(1-k)**2.4;
 for(let j=0;j<n;j++){const r=sorte(j,s),a=((j+.5)/n-.5)*2*abre+(r-.5)*.3,d=vai*(.45+.55*sorte(j,s+9))*e+9;
  p.lasca(cos(a)*d,sin(a)*d,a,comp*(.7+.6*r)*(1-k*.75),larg*(1-k)*(.7+.5*r),tons[min(tons.length-1,F(k*tons.length+(j%2)*.4))])}
};
/* Estalo do primeiro instante, na beira do corpo: estrela de pontas finas, mais longa no sentido do corte. */
const estalo=(p,i,longo,curto,pontas=4)=>{
 if(i>1)return;const k=i?.62:1;
 for(const [z,tom] of [[1,3],[.78,2],[.5,1]]){const l=[];for(let j=0;j<pontas*2;j++){const a=j*PI/pontas+PI/2,r=(j%2?curto*.34:(j%(pontas)===0?longo:curto))*z*k;l.push([cos(a)*r-9,sin(a)*r])}p.poli(l,tom)}
};
const FAMILIAS={
 // Espada: risco longo e fino que abre de uma ponta à outra e fecha atrás do fio.
 espada:{
  corpo(p,i){const a=[.12,0,0,0,.12,.34,.58,.8][i],b=[.7,1,1,1,1,1,1,1][i];p.talho({comp:58,larg:[3.4,4.6,4,3.2,2.4,1.8,1.4,1][i],curva:7,ini:a,fim:b,tons:i<3?[4,3,2,1]:i<5?[4,3,2]:[4,3]})},
  fora(p,i){estalo(p,i,25,9);if(i&&i<6)p.talho({comp:68,larg:[0,2.8,2.4,1.8,1.3,.9][i],curva:8.5,ini:[0,0,.08,.3,.55,.78][i],fim:1,tons:[3,2,1]});leque(p,i,{n:7,abre:.95,vai:30,comp:13,larg:1.7,s:3})}
 },
 // Machado: rasgo grosso em cunha, com lascas pesadas.
 machado:{
  corpo(p,i){const w=[5,7.6,7,6,4.8,3.6,2.6,1.6][i];p.talho({comp:52,larg:w,curva:4,ini:[.1,0,0,0,.05,.12,.24,.36][i],fim:[.9,1,1,1,.95,.88,.76,.64][i],tons:i<3?[4,3,2,1]:i<5?[4,3,2]:[4,3]});
   if(i>0&&i<7)for(const [v,a,c] of [[-9,.5,13],[7,-.4,15],[1,.1,11]])p.lasca(8,v,a,c*(1-i*.08),i<4?1.8:1,i<4?3:4)},
  fora(p,i){estalo(p,i,31,15,4);if(i&&i<5)p.talho({comp:64,larg:[0,5.4,4.4,3,1.6][i],curva:6,ini:[0,0,.1,.36,.66][i],fim:1,tons:[4,3,2,1]});leque(p,i,{n:6,abre:.8,vai:26,comp:12,larg:3.6,s:7,tons:[1,2,3,4]});leque(p,i,{n:5,abre:1.3,vai:38,comp:8,larg:1.4,s:19})}
 },
 // Arco: a ponta entra, a haste fica cravada e vibra até sumir.
 arco:{
  corpo(p,i){const k=[.6,1,1,.9,.8,.7,.55,.4][i];for(const [a,c] of [[-.75,13],[.7,14],[-1.9,9],[2,8],[.05,17]])p.lasca(-4+cos(a)*c*k*.55,sin(a)*c*k*.55,a,c*k,i<4?1.5:1,i<2?1:i<4?3:4)},
  fora(p,i){estalo(p,i,17,10);const v=[0,1,-1,.7,-.5,.3,0,0][i]*.13,c=cos(v),s=sin(v),G=(u,w)=>[u*c-w*s,u*s+w*c],fim=[-26,-29,-29,-29,-29,-28,-25,-20][i];
   if(i<7){for(const [w,tom] of [[-1,4],[1,4],[0,2]])p.lasca(...G((fim-6)/2,w),v,abs(fim)-5,1,tom);for(const l of [-1,1])for(let j=0;j<3;j++)p.lasca(...G(fim+1+j*2.4,l*1.9),v+PI-l*.75,5.5,1,j===1?3:1)}
   leque(p,i,{n:5,abre:.6,vai:22,comp:10,larg:1.2,s:5})}
 },
 // Lança: risca reto pelo corpo e sai do outro lado.
 lanca:{
  corpo(p,i){const a=[-26,-24,-18,-8,2,12,18,22][i],b=[8,26,28,28,28,28,28,28][i];p.lasca((a+b)/2,0,0,b-a,[3.4,3.6,3,2.4,2,1.6,1.2,1][i],4);p.lasca((a+b)/2,0,0,(b-a)*.92,[2.2,2.4,1.9,1.4,1.1,1,1,1][i],i<3?1:i<5?2:3)},
  fora(p,i){estalo(p,i,12,14);if(i<5)for(const v of [-5,5])p.lasca(-10+i*9,v*(1+i*.25),v*.02,20-i*3,1,i<3?2:3);if(i>0)leque(p,i,{n:6,abre:.42,vai:40,comp:14,larg:1.5,s:11})}
 },
 besta:{
  corpo(p,i){FAMILIAS.lanca.corpo(p,i);if(i>0&&i<6)for(const l of [-1,1])p.lasca(6,l*6,l*.9,11-i,1.6,i<3?2:4)},
  fora(p,i){estalo(p,i,21,17);leque(p,i,{n:8,abre:1.2,vai:28,comp:10,larg:2.4,s:13});leque(p,i,{n:4,abre:.3,vai:44,comp:16,larg:1.4,s:17})}
 },
 // Martelo e escudo: a pancada abre rachaduras tortas e um leque de cunhas.
 martelo:{
  corpo(p,i){const k=min(1,(i+1)/2.4);for(let j=0;j<6;j++){let a=j*1.047+.35,u=0,v=0;for(let q=0;q<3;q++){const c=(8-q*1.2)*k*(.8+.4*sorte(j,q)),nu=u+cos(a)*c,nv=v+sin(a)*c;p.lasca((u+nu)/2,(v+nv)/2,Math.atan2(nv-v,nu-u),c*1.25,max(1,(i<5?3:1.8)-q*.8),i<2&&q<2?1:i<4?3:4);u=nu;v=nv;a+=(sorte(j,q+4)-.5)*1.5}}},
  fora(p,i){estalo(p,i,24,22,6);if(i>0&&i<6){const d=9+(1-(1-i/6)**2)*20;for(let j=0;j<7;j++){const a=((j+.5)/7-.5)*2.6,w=5.5*(1-i/6.4);p.poli([[cos(a)*(d+w*1.7),sin(a)*(d+w*1.7)],[cos(a+.17)*d,sin(a+.17)*d],[cos(a)*(d-w*.7),sin(a)*(d-w*.7)],[cos(a-.17)*d,sin(a-.17)*d]],i<3?1:i<5?2:3)}}leque(p,i,{n:7,abre:1.4,vai:34,comp:7,larg:2.6,s:23,tons:[2,3,4]})}
 },
 // Magia: raios que correm pelo corpo e estilhaços de cristal.
 cajado:{
  corpo(p,i){const vivo=1-max(0,i-3)/5;for(let j=0;j<5;j++){let a=j*1.257+(i>>1)*.35,u=0,v=0;for(let q=0;q<4;q++){const c=(7.4-q*.7)*min(1,(i+1)/2),nu=u+cos(a)*c,nv=v+sin(a)*c;if(sorte(j*7+q,i>>1)<vivo+.1){p.lasca((u+nu)/2,(v+nv)/2,Math.atan2(nv-v,nu-u),c*1.3,i<4&&q<2?2:1.2,i<2?1:q<2?2:3)}u=nu;v=nv;a+=q%2?1:-1}}},
  fora(p,i){estalo(p,i,20,20,4);const k=i/QUADROS,e=1-(1-k)**2;if(i>0)for(let j=0;j<6;j++){const a=((j+.5)/6-.5)*2.5,d=8+e*(22+8*sorte(j,2)),g=a+k*1.4*(j%2?1:-1),h=(1-k)*(4.4+2*sorte(j,6));if(h<1)continue;p.lasca(cos(a)*d,sin(a)*d,g,h*2.8,h*.75,i<3?2:3);p.lasca(cos(a)*d-1,sin(a)*d-1,g,h*1.6,h*.35,1)}leque(p,i,{n:4,abre:.5,vai:36,comp:9,larg:1.2,s:29})}
 },
 // Necromante: três garras rasgam em fila e a alma se solta em fiapos.
 necro:{
  corpo(p,i){for(let j=0;j<3;j++){const q=i-j*.7;if(q<0)continue;p.talho({comp:44-abs(j-1)*7,larg:q<4?3.1:2,curva:9,giro:.32,ini:q<3?0:min(.9,(q-3)*.2),fim:min(1,(q+1)*.55),du:(j-1)*10,tons:q<2.5?[4,3,1]:q<5?[4,3,2]:[4,3]})}},
  fora(p,i){if(i<2)estalo(p,i,18,9);for(let j=0;j<3;j++){const q=i-j*.7;if(q<0||q>3.2)continue;p.talho({comp:52-abs(j-1)*7,larg:1.8-q*.35,curva:9,giro:.32,ini:min(.95,q*.3),fim:1,du:(j-1)*10,tons:[3,1]})}
   for(let j=0;j<4;j++){const k=(i-1.5-j*.5)/5.4;if(k<=0||k>=1)continue;const a=(j-1.5)*.62,d=12+k*26,x=cos(a)*d,y=sin(a)*d+sin(k*7+j)*3;p.lasca(x,y,a+sin(k*7+j)*.6,14*(1-k*.6),2.6*(1-k),k<.45?1:k<.75?2:3)}}
 }
};
FAMILIAS.escudo=FAMILIAS.martelo;
/* Corrente: laço que chicoteia, mais curvo que a espada. */
FAMILIAS.corrente={
 corpo(p,i){for(const l of [-1,1])p.talho({comp:46,larg:[2.6,3.2,2.8,2.2,1.7,1.3,1,.8][i],curva:12*l,giro:.35*l,ini:max(0,(i-3)*.18),fim:min(1,.6+i*.4),tons:i<3?[4,3,1]:[4,3]})},
 fora(p,i){estalo(p,i,20,12);if(i<5)p.talho({comp:54,larg:[0,2,1.6,1.2,.8][i],curva:12,giro:.35,ini:[0,.05,.3,.52,.74][i],fim:1,tons:[3,2,1]});leque(p,i,{n:6,abre:1.3,vai:26,comp:8,larg:1.5,s:31})}
};
FAMILIAS.generico=FAMILIAS.espada;
const ORDEM=['espada','machado','arco','lanca','besta','martelo','cajado','necro','corrente'];
function desenha(fam,parte,ang,i){const p=pincel(ang*PI/2/(ANGULOS-1));FAMILIAS[fam][parte](p,i);return p.t}
module.exports={LADO,MEIO,QUADROS,ANGULOS,ORDEM,TOM,desenha};
