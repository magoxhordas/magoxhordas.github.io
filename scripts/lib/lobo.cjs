/* Lobo Branco, mini-chefe da onda 14. Duas formas com a mesma cabeça: o lobo de quatro patas
   e a fera em pé, de músculo e garra de gelo. As poses são pensadas em três eixos (boneco.cjs),
   então o golpe é o mesmo de frente, de lado e de costas. */
const {Tela,cabe}=require('./escultor.cjs'),B=require('./boneco.cjs'),{chave,L2}=require('./piratas.cjs'),{cristal}=require('./neve.cjs');
const {TINTA,soma,tira,norma,mist,suave,tr,grampo,vista,passo,dobra,esqueleto,volume}=B;
const {sin,cos,PI,min,max,abs,round:R,floor:F}=Math;
const LARG=136,ALT=124,CX=68,PE=105,MOLE='#6c7da6',MOLE2='#3b486c',DENTRO='#33405f';
const C={
 pelo:['#2c3757','#50618a','#8495ba','#b7c5de','#e2eaf6','#ffffff'],
 longe:['#1c2440','#334063','#56678f','#7486ac','#93a4c4','#b0bfd8'],
 pele:['#1e2338','#3a4160','#626c90','#8b97b8'],
 boca:['#27060f','#6d1424','#b8343f','#f08a82'],osso:['#a7aebf','#e9ebe6','#ffffff'],
 gelo:['#12305f','#2467b0','#4fa2e2','#93dcfa','#dffaff','#ffffff'],
 azul:['#0d3a86','#3ea6ff','#d9f6ff'],sangue:['#7c0a18','#ff2b38','#ffd2c2'],
};
/* Pelo: volume frio com mechas curtas na diagonal. */
const pelo=(claro=0,cs=C.pelo)=>(x,y,nx,ny)=>volume(cs,{claro:claro+(((F(x*.9+y*.55)+300)%6)===0?-.1:0)+(((F(x*.5-y*.8)+300)%9)===0?.06:0),grao:.13})(x,y,nx,ny);
/* Contorno macio entre as partes do corpo e escuro só na silhueta: o bicho lê como um só. */
class Fila extends B.Fila{
 poe(z,fn,tinta=DENTRO){return super.poe(z,fn,tinta)}
 pinta(){
  const t=super.pinta(),d=t.d,cor=k=>'#'+[0,1,2].map(n=>d[k+n].toString(16).padStart(2,'0')).join(''),l=[];
  for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++)if(t.cheio(x,y)&&!(t.cheio(x-1,y)&&t.cheio(x+1,y)&&t.cheio(x,y-1)&&t.cheio(x,y+1))&&[DENTRO,MOLE,MOLE2].includes(cor((y*t.w+x)*4)))l.push([x,y]);
  for(const [x,y] of l)t.ponto(x,y,TINTA);return t;
 }
}
const mecha=(c,a,b,r,cs)=>c.tubo([[...a,r],[a[0]+(b[0]-a[0])*.5,a[1]+(b[1]-a[1])*.5,r*.62],[...b,.35]],cs);

/* Fiapo: um risco curto de sombra com a luz do lado, para o pelo não ficar liso. */
const fiapo=(c,p,dx,dy,k=0)=>{const x=R(p[0]),y=R(p[1]);if(!c.cheio(x,y)||!c.cheio(x+dx,y+dy))return;c.linha(x,y,x+dx,y+dy,C.pelo[2+k]);c.linha(x+(dx>0?0:1),y-1,x+dx,y+dy-1,C.pelo[5])};
/* Golpe de garra: três meias-luas juntas, finas nas pontas e cheias no meio. */
function corte(fila,S,pts,aber=5){
 fila.poe(fila.v.costas?-22:40,c=>{for(const k of [-1,1,0]){const n=pts.length-1,l=pts.map((p,i)=>{const g=i/n,a=S(p),b=S(pts[min(n,i+1)]),d=S(pts[max(0,i-1)]),x=b[0]-d[0],y=b[1]-d[1],m=Math.hypot(x,y)||1;return [a[0]-y/m*k*aber,a[1]+x/m*k*aber,.2+(k?1.2:1.7)*sin(PI*min(1,g*(k?1.12:1.02)))]});c.tubo(l,(x,y,nx,ny,d,q)=>q<-.3?C.gelo[3]:q<.3?C.gelo[4]:'#ffffff')}},'#2467b0');
}

/* ═══ Cabeça ═══ `th` ergue o focinho, `ab` abre a boca, `ore` deita as orelhas. Devolve os olhos. */
function cabeca(fila,v,S,p,o,e=1){
 const [x,y]=S(p).map(R),{th=0,ab=0,ore=0,raiva=0,morto=false,olho=C.azul,zc=8}=o,ca=cos(th),sa=sin(th),cs=pelo(.04),olhos=[];
 if(v.lado){
  const W=(a,b)=>[x-(a*ca-b*sa)*e,y-(a*sa+b*ca)*e],q=ab*.72,J=(a,b)=>W(a*cos(q)+b*sin(q),-3-a*sin(q)+b*cos(q));
  const orelha=(k,cl)=>c=>{const a=W(-2-k,4.4),b=W(-5.4-k-ore*5,12.4-ore*5.4);c.tubo([[...a,3.4*e],[...b,.4]],pelo(cl));if(cl>=0)c.tubo([[...W(-2.2-k,5.4),1.2*e],[...W(-4.6-k-ore*4,10-ore*4.6),.3]],()=>'#8a5a74')};
  fila.poe(zc-.5,orelha(-2.4,-.2));
  fila.poe(zc-.4,c=>{if(ab>.05){c.poli([...W(0,-1.6),...W(14.6,-2),...J(12.4,.6),...J(0,.8)],(X,Y)=>C.boca[tr(X,Y)>.1?1:0]);c.tubo([[...J(3,1.2),1.6*e],[...J(9.6,1.6+ab),1.1*e]],()=>C.boca[2])}});
  fila.poe(zc-.3,c=>c.tubo([[...J(0,-.4),3.2*e],[...J(7,-.3),2.3*e],[...J(12.6,.1),1.4*e]],pelo(-.1)));
  fila.poe(zc,c=>{c.bola(...W(0,0),7*e,6.6*e,cs);c.tubo([[...W(1,.2),5.4*e],[...W(8,-.5),4*e],[...W(14.6,-.9),2.7*e]],cs);for(const [a,b,d,f,r] of [[-3,3,-10,3.4,2.8],[-3,0,-11,-2.4,3],[-2,-3,-8.6,-8,2.9],[1.4,-4.6,-3,-10.4,2.6]])mecha(c,W(a,b),W(d,f),r*e,pelo(-.02))});
  fila.poe(zc+.2,orelha(0,.03));
  fila.poe(zc+.4,c=>{
   const n=W(17,.4).map(R);c.caixa(n[0]-1,n[1]-1,3,3,TINTA);c.ponto(n[0]-1,n[1]-1,'#6d7da2');
   const a=W(5.4,1.8).map(R);
   if(morto){c.linha(a[0]-2,a[1]-1,a[0]+1,a[1]+2,TINTA);c.linha(a[0]+1,a[1]-1,a[0]-2,a[1]+2,TINTA)}
   else{c.linha(...W(2.6,4),...W(8.6,2),MOLE2);c.caixa(a[0]-2,a[1]-1,4,3,TINTA);c.caixa(a[0]-2,a[1],3,1,olho[1]);c.ponto(a[0]-1,a[1],olho[2]);if(raiva)c.ponto(a[0]+2,a[1]-1,olho[1]);olhos.push([a[0]-1,a[1]])}
   // Cicatriz que corta o olho.
   c.linha(...W(3.4,6),...W(6.6,-2.4),'#9a7f95');
   const dente=(P,a,b,h,s=1)=>{const k=P(a,b).map(R);for(let j=0;j<h;j++)c.ponto(k[0],k[1]+j*s,j===h-1&&h>2?C.osso[1]:C.osso[2]);if(h>2)c.ponto(k[0]+1,k[1],C.osso[1])};
   if(ab>.05||raiva){dente(W,14,-3,R(4*e));for(const k of [11.4,9.4,7.4,5.4])dente(W,k,-3,2);if(ab>.2){dente(J,11,2,R(3*e),-1);for(const k of [8.6,6.4])dente(J,k,1.8,2,-1)}}
   else c.linha(...W(15.6,-3),...W(5,-3.4),MOLE2);
   if(raiva)for(const k of [8.4,10.8])c.linha(...W(k,2.2),...W(k-1,.2),MOLE);
  },null);
  return olhos;
 }
 const s0=v.costas?-1:1,k=th*8*e,orelhas=()=>{for(const s of [-1,1])fila.poe(zc-.2*s0,c=>{const a=[x+s*5*e,y-4*e],b=[x+s*(7.4+ore*1.8)*e,y-(13-ore*4)*e];c.tubo([[...a,3.2*e],[...b,.4]],pelo(.02));if(!v.costas)c.tubo([[a[0]+s*.4,a[1]-1,1.3*e],[mist(a[0],b[0],.7),mist(a[1],b[1],.7),.3]],()=>'#8a5a74')})};
 orelhas();
 if(v.costas){fila.poe(zc,c=>{c.bola(x,y,8*e,7.2*e,cs);for(const [a,b,d,f] of [[-5,1,-11,6],[5,1,11,6],[-3,3,-6,11],[3,3,6,11],[0,3,0,13]])mecha(c,[x+a*e,y+b*e],[x+d*e,y+f*e],3*e,pelo(-.02))});if(th>.5)fila.poe(zc+.2,c=>c.tubo([[x,y-3*e,4*e],[x,y-11*e*th,2.4*e]],cs));return olhos}
 fila.poe(zc-.1,c=>{for(const s of [-1,1])for(const [a,b,d,f] of [[5,-1,12,1],[5,2,12,6.6],[4,4,9,11]])mecha(c,[x+s*a*e,y+b*e],[x+s*d*e,y+f*e],3*e,pelo(-.02));c.bola(x,y-e,8.2*e,7*e,cs)});
 const my=y+4.4*e-k;
 fila.poe(zc+.1,c=>{c.bola(x,my+(3.4+ab*4.6)*e,3.8*e,(2.2+ab*1.2)*e,pelo(-.12));if(ab>.05){c.bola(x,my+(3+ab*2.4)*e,3.4*e,(.8+ab*2.9)*e,(X,Y)=>C.boca[tr(X,Y)>.1?1:0]);c.bola(x,my+(4+ab*3.8)*e,1.9*e,1.3*e*ab,()=>C.boca[2])}});
 fila.poe(zc+.2,c=>{c.tubo([[x,my-3.4*e,4*e],[x,my,4.2*e]],pelo(.06));c.bola(x-2.4*e,my+1.4*e,2.9*e,2.4*e,pelo(.05));c.bola(x+2.4*e,my+1.4*e,2.9*e,2.4*e,pelo(-.02))},MOLE);
 fila.poe(zc+.4,c=>{
  c.caixa(R(x-2*e),R(my-1.4*e),R(4*e)+1,R(2*e)+1,TINTA);c.caixa(R(x-e),R(my-1.4*e),2,1,'#6d7da2');
  if(th<.6)for(const s of [-1,1]){
   const a=R(x+s*4.4*e),b=R(y-1.4*e-k*.3);
   if(morto){c.linha(a-1,b-1,a+1,b+1,TINTA);c.linha(a+1,b-1,a-1,b+1,TINTA);continue}
   c.linha(a+s*2,b-3,a-s*2,b-1,MOLE2);c.caixa(a-1,b-1,3,3,TINTA);c.ponto(a-s,b,olho[1]);c.ponto(a,b,olho[2]);c.ponto(a+s,b-1,olho[1]);olhos.push([a,b]);
  }
  c.linha(x+3*e,y-7*e-k*.3,x+6*e,y+3*e-k*.3,'#9a7f95');
  if(ab>.05||raiva)for(const s of [-1,1]){const a=R(x+s*2.6*e);c.caixa(a,R(my+2.8*e),1,R(3*e),C.osso[2]);c.ponto(R(x+s*1.2*e),R(my+2.8*e),C.osso[1]);if(ab>.3)c.caixa(R(x+s*2*e),R(my+(3.4+ab*4.2)*e)-1,1,2,C.osso[2])}
  if(raiva)for(const s of [-1,1])c.linha(x+s*1.4*e,my-4*e,x+s*2.6*e,my-2.6*e,MOLE);
 },null);
 return olhos;
}

/* ═══ Forma 1: lobo de quatro patas ═══ */
const PATAS=[['f',-1],['f',1],['t',-1],['t',1]],zero=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]];
const base={b:0,f:0,arq:0,inc:0,cab:[0,0,0],th:-.12,boca:0,rabo:0,rh:0,ore:0,pes:zero,crina:0,raiva:0,gira:0};
const patas=(a,b,c,d)=>({pes:[a,b,c,d]});
function poseLobo(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...base,b:sin(a)*.9,arq:.5+sin(a)*.5,cab:[0,cos(a)*.8,-1+sin(a+.6)*1.1],rabo:sin(a)*2.6,ore:i===2?.7:0,boca:i>3?.12:0,crina:.2+.15*sin(a)}}
 if(est==='walk'){ // ronda: cabeça baixa, ombros que sobem um de cada vez
  const ph=i/8,a=ph*PI*2,p=k=>{const r=passo(ph+k,9,6);return [r.f,r.u,r.ponta]};
  return {...base,b:-1.4+sin(a*2+.7)*1.2,arq:1+sin(a*2)*.6,cab:[2,sin(a)*.9,-7-sin(a*2+.7)*.8],th:-.2,rabo:sin(a)*3.4,rh:-2,crina:.5,raiva:1,boca:.06,...patas(p(0),p(.5),p(.55),p(.05))};
 }
 if(est==='corre'){ // galope: encolhe, estica, encolhe
  const ph=i/8,a=ph*PI*2,e=cos(a),g=(k,c,l)=>{const q=a+k;return [c+l*cos(q),max(0,sin(q))*8,sin(q)>0?-.5*cos(q):.4]};
  return {...base,b:1+sin(a+.6)*3,f:0,arq:-1.4*e+.4,inc:sin(a)*.12,cab:[4+e*2,0,-3-sin(a)*1.6],th:-.05,boca:.35,ore:1,rabo:sin(a)*1.6,rh:3+sin(a)*2,crina:.9,raiva:1,...patas(g(0,3,13),g(-.5,3,13),g(PI*.92,-2,13),g(PI*.92-.5,-2,13))};
 }
 if(est==='salto'){ // 0-3 encolhe e rosna · 4-7 no ar, garras na frente · 8-11 derrapa
  const K=chave([[0,{b:0,f:0,arq:.5,inc:0,cab:[0,0,-1],th:-.12,boca:0,rabo:0,rh:0,cr:.2,pa:[0,0],pt:[0,0]}],[2,{b:-7,f:-5,arq:3,inc:-.14,cab:[-1,0,-4],th:-.05,boca:.25,rabo:3,rh:2,cr:1,pa:[4,0],pt:[5,0]}],[3.4,{b:-8.6,f:-7,arq:3.6,inc:-.2,cab:[-3,0,-4],th:.05,boca:.35,rabo:4,rh:3,cr:1.2,pa:[5,0],pt:[6,0]}],
   [4.6,{b:8,f:4,arq:-1,inc:.28,cab:[4,0,0],th:.1,boca:.9,rabo:-1,rh:-3,cr:1.2,pa:[15,14],pt:[-13,5]}],[6,{b:10,f:7,arq:-1.6,inc:.02,cab:[5,0,-1],th:-.1,boca:1,rabo:-2,rh:2,cr:1.2,pa:[17,9],pt:[-15,10]}],[7.4,{b:3,f:6,arq:.6,inc:-.22,cab:[4,0,-4],th:-.3,boca:.5,rabo:-2,rh:6,cr:1,pa:[13,1],pt:[1,9]}],[8.6,{b:-6,f:5,arq:3,inc:-.16,cab:[1,0,-4],th:-.1,boca:.15,rabo:3,rh:3,cr:.8,pa:[11,0],pt:[9,0]}],[11.6,{b:0,f:0,arq:.5,inc:0,cab:[0,0,-1],th:-.12,boca:0,rabo:0,rh:0,cr:.2,pa:[0,0],pt:[0,0]}]],i),ar=K.pa[1]>2;
  return {...base,...K,crina:K.cr,raiva:i>0&&i<10?1:0,ore:i>0&&i<9?1.1:0,vento:i>=4&&i<=6,treme:i===2?-.8:i===3?.8:0,...patas([K.pa[0]+(ar?2:0),K.pa[1],ar?-.6:0],[K.pa[0]-(ar?2:0),K.pa[1]*.8,ar?-.6:0],[K.pt[0],K.pt[1],K.pt[1]>1?1:0],[K.pt[0]-1.4,K.pt[1]*.8,K.pt[1]>1?1:0])};
 }
 if(est==='sacode'){ // sacode o gelo do pelo: cada quadro torce para um lado
  const f=i>1&&i<8,l=f?(i%2?1:-1):0;return {...base,b:i<2?-3-i:f?-1.6:-1,arq:f?1.6:2,cab:[f?-1:0,l*4.4,f?-1:-5],th:-.1,rabo:-l*8,rh:f?4:0,ore:f?1:.4,crina:f?1.7:.8,gira:l*.34,ql:l*2,boca:f?.2:0,raiva:1,gelo:f?1:0,...patas([2,0,0],[2,0,0],[-1,0,0],[-1,0,0])};
 }
 if(est==='uivo'){ // baixa a cabeça, enche o peito e uiva para o alto
  const K=chave([[0,{b:0,cab:[0,0,-1],th:-.12,boca:0,rh:0,cr:.2,ore:0,inc:0}],[2,{b:-3,cab:[1,0,-9],th:-.5,boca:0,rh:-3,cr:.4,ore:.4,inc:-.06}],[4,{b:2,cab:[-4,0,6],th:1.05,boca:.7,rh:1,cr:1,ore:1.2,inc:.1}],[7,{b:2.6,cab:[-5,0,7],th:1.16,boca:.8,rh:2,cr:1.1,ore:1.3,inc:.12}],[9.4,{b:0,cab:[0,0,-1],th:-.12,boca:0,rh:0,cr:.3,ore:0,inc:0}]],i);
  return {...base,...K,crina:K.cr,boca:K.boca*(i>4&&i<8?(i%2?.9:1.1):1),...patas([1,0,0],[1,0,0],[-2,0,0],[-2,0,0])};
 }
 if(est==='tonto'){const a=i/6*PI*2;return {...base,b:-3+sin(a*2)*.6,arq:1,cab:[0,sin(a)*4.6,-6+cos(a*2)],th:-.35,boca:.35,ore:1.3,rabo:-sin(a)*3,rh:-3,...patas([2,0,0],[3,0,0],[0,0,0],[-1,0,0])}}
 // vira: as costas arqueiam, a cabeça afunda e o corpo treme antes de explodir em neve
 const k=i/5,s=i%2?1:-1;return {...base,b:-4-k*3,arq:3+k*5,inc:-.05*k,cab:[-3*k,s*k*1.8,-6-k*3],th:-.55,boca:.4+.5*k,ore:1.3,rabo:s*3*k,rh:-3,crina:1+k*1.2,raiva:1,vermelho:i>2,treme:s*k*1.3,...patas([3,0,0],[2,0,0],[2,0,0],[1,0,0])};
}
function lobo(dir,est,i,troca){
 const t=new Tela(LARG,ALT),v=vista(dir,CX,PE,.46),o=poseLobo(est,i),fila=new Fila(t,v),S=v.p,tx=o.treme||0,gi=o.gira||0;
 const ajeita=c=>troca?(x,y,a,b)=>{const q=c(x,y,a,b);return q}:c;
 const corpo=(f,l,u)=>[f*cos(o.inc)+o.f+tx,l+(o.ql||0)*(u/26),u+o.b+sin(o.inc)*f],ombro=corpo(12.6,0,29),meio=corpo(-1.4,0,28+o.arq),anca=corpo(-14,0,27+o.arq*.3),cs=ajeita(pelo());
 PATAS.forEach(([a,s],n)=>{
  const fr=a==='f',[df,du,dp]=o.pes[n],Lg=v.lado?4.8:6.8,q=corpo(fr?12:-14,s*Lg*.92,fr?25.4:25),p=[(fr?13:-15)+df+tx*.4,s*(Lg+(fr?.4:1.4)),2.2+du],lon=v.lado&&s>0,c2=pelo(lon?-.04:0,lon?C.longe:C.pelo);
  fila.poe(v.lado?-s*6:(fr?12:-14)*(v.costas?-1:1)*.9-1,c=>{
   const z=soma(p,[fr?-.6:-2.6,0,fr?5.4:8]),[j,zz]=dobra(q,z,fr?9.4:9.8,fr?8.8:9.2,fr?[-1,0,.1]:[1,0,.1]),bico=soma(p,[4.4*cos(dp||0),0,-.4-3.4*sin(dp||0)]);
   c.tubo([L2(S(z),2.1),L2(S(p),2.4),L2(S(bico),2.3)],c2);
   c.tubo([L2(S(q),fr?6:8),L2(S(mist(q,j,.5)),fr?4.5:6),L2(S(j),fr?2.9:3.4),L2(S(z),2)],c2);
   for(const [k,r] of [[.35,3.4],[.75,2.6]]){const m=mist(q,j,k);mecha(c,S(soma(m,[-1,0,0])),S(soma(m,[fr?-6:-7,0,fr?-5:-4])),r,c2)}
   const e=S(soma(p,[6.4*cos(dp||0),0,-1.2-3.4*sin(dp||0)])).map(R);for(const w of v.lado?[-1,1]:[-2,0,2]){c.ponto(e[0]+w,e[1],C.gelo[3]);c.ponto(e[0]+w-(v.lado?1:0),e[1]+(v.lado?0:1),C.gelo[5])}
  });
 });
 // Cauda cheia, de ponta cinza.
 const rb=corpo(-19,0,29),r1=soma(rb,[-7,o.rabo*.8,-1+o.rh*.7]),r2=soma(rb,[-14,o.rabo*1.5,-5+o.rh*1.6]),r3=soma(rb,[-20,o.rabo*2.1,-8+o.rh*2.4]);
 fila.poe(v.lado?.4:v.costas?17:-17,c=>{c.tubo([L2(S(rb),3),L2(S(r1),4.9),L2(S(r2),4.7),L2(S(r3),.8)],cs);mecha(c,S(r1),S(soma(r2,[1,0,-7])),3,pelo(-.08));mecha(c,S(r2),S(soma(r3,[-1,0,3])),2.6,pelo(-.2));mecha(c,S(r2),S(r3),2.2,pelo(-.26))});
 fila.poe(0,c=>{
  const k=v.lado?1:1.1;c.tubo([L2(S(soma(anca,[-1,0,-.4])),8.8*k),L2(S(soma(anca,[6,0,.6])),8*k),L2(S(meio),8*k),L2(S(soma(ombro,[-3,0,-1.4])),11.4*k),L2(S(soma(ombro,[4.4,0,.4])),9.6*k)],cs);
  if(v.lado)for(const [f,u,r] of [[-8,-5,3],[-3,-6,3.4],[2,-8,3.6],[7,-9,3.8]])mecha(c,S(corpo(f,-3,28+u)),S(corpo(f-4,-3,28+u-6)),r,pelo(-.14));
 });
 // Crina de mechas grossas, do lombo até o peito.
 const nuca=corpo(14.6,0,32),cb=soma(corpo(25,0,37),o.cab),alto=1+o.crina*.5;
 fila.poe(v.lado?.6:v.costas?4:3,c=>{
  // Pontas primeiro, manto liso por cima e fiapos no fim: só a borda fica arrepiada.
  const abre=1+o.crina*.6,A0=corpo(-11,0,31+o.arq*.6),A1=soma(nuca,[-1,0,3]),em=(k,l=0,u=0)=>soma(mist(A0,A1,k),[0,l,u+sin(k*PI)*1.2]);
  if(v.lado)[7,5,10,6,12,8,13].forEach((g,n)=>{const k=.02+n/6.4,p=em(k);mecha(c,S(p),S(soma(p,[-g,0,(1.6+g*.42)*abre])),3.4+k*1.8,pelo(-.04))});
  else for(let n=0;n<6;n++){const k=n/5,w=5+k*6;for(const s of [-1,1]){const p=em(k,s*w*.7);mecha(c,S(p),S(soma(p,[-7,s*(3.6+k*2)*abre,v.costas?-1:2.4*abre])),3.4,pelo(-.05))}}
  c.tubo(v.lado?[L2(S(em(0)),2.4),L2(S(em(.5,0,-1)),4.4),L2(S(em(1,0,-2)),7)]:[L2(S(em(0)),6),L2(S(em(.6)),9.4),L2(S(em(1)),11)],pelo(.02));
  for(let n=0;n<(v.lado?15:16);n++){const k=((n*7)%16)/15,l=v.lado?-1:((n*5)%7-3)*(1.3+k*1.3),p=S(em(k,l,v.lado?-((n*3)%5)*(.8+k*1.4):0));v.lado?fiapo(c,p,4,2,n%2):fiapo(c,p,l>0?1:-1,v.costas?3:-3,n%2)}
 });
 if(v.lado)fila.poe(.7,c=>{for(let n=0;n<16;n++){const k=((n*7)%16)/15;fiapo(c,S(corpo(-9+k*22,-5,20+((n*5)%9)+k*2)),3,2,n%2)}},null);
 const zc=v.lado?5:v.costas?-15:19;
 fila.poe(zc-1.6,c=>{const m=mist(nuca,cb,.55);c.tubo([L2(S(soma(nuca,[-3,0,-1])),9.4),L2(S(m),8),L2(S(soma(cb,[-2,0,-1])),6)],cs);
  if(!v.costas)for(const [k,l,d] of v.lado?[[.05,0,12],[.3,0,11],[.55,0,9],[.8,0,7]]:[[.1,-7,9],[.1,7,9],[.2,-3.4,12],[.2,3.4,12],[.3,0,13]]){const p=mist(nuca,cb,k),a=soma(p,[3,l*.7,-4]);mecha(c,S(a),S(soma(a,[-2+k*2,l*.5,-d])),3.8,pelo(-.04))}});
 const olhos=cabeca(fila,v,S,cb,{th:o.th,ab:o.boca,ore:o.ore,raiva:o.raiva,olho:o.vermelho?C.sangue:C.azul,zc},1);
 if(o.vento)fila.poe(-24,c=>{for(const [l,u,k] of [[-4,30,12],[5,20,17],[0,36,9],[-6,14,11]]){const a=S(corpo(-20,l,u)),b=S(corpo(-20-k,l,u));c.linha(a[0],a[1],b[0],b[1],u>25?'#dffaff':'#93dcfa')}},null);
 if(o.gelo)fila.poe(30,c=>{for(let n=0;n<11;n++){const a=n*2.4+i*1.1,r=22+(n*7+i*5)%15,x=CX+cos(a)*r*1.15,y=PE-26-o.b+sin(a)*r*.72;c.linha(x,y,x+cos(a)*4,y+sin(a)*3,C.gelo[3+n%3]);c.ponto(x,y,C.gelo[5])}},null);
 const q=fila.pinta();q.olhos=olhos;return q;
}

/* ═══ Forma 2: a fera em pé ═══ */
const CORPO={quadril:30,tronco:22,pescoco:7,ombro:15,abre:6.6,coxa:13,canela:12,braco:15,ante:16,joelho:.3};
const G={b:-2,f:0,inc:.32,gira:0,ql:0,peD:[-2,-10,0,0],peE:[4,10,0,0],maoD:[3,-18,-23],maoE:[4,18,-23],cab:[5,0,0],th:-.1,boca:.12,ore:.2,rabo:10,rh:0,ga:.5,crina:.4,raiva:1,esc:1};
const lado2=(p,s)=>[p[0],-p[1],p[2]];
function poseFera(est,i){
 if(est==='idle'){const a=i/8*PI*2;return {...G,b:-2+sin(a)*1,inc:.32+sin(a)*.03,maoD:[3,-18-cos(a)*.6,-23+sin(a+.8)*1.3],maoE:[4,18+cos(a)*.6,-23+sin(a+.3)*1.3],cab:[5,0,sin(a+.7)*.9],boca:.14+.14*max(0,sin(a)),rabo:10+sin(a)*3,ga:.5+.4*max(0,sin(a+PI)),crina:.4+.25*sin(a)}}
 if(est==='walk'){const ph=i/8,a=ph*PI*2,e=passo(ph,10,7),d=passo(ph+.5,10,7),q=sin(a*2+.5);return {...G,b:-3+q*1.8,inc:.44,gira:-.3*cos(a),ql:sin(a)*1.6,peE:[e.f+1,8,e.u,e.ponta],peD:[d.f+1,-8,d.u,d.ponta],maoD:[3+cos(a)*11,-17,-22+abs(cos(a))*3],maoE:[3-cos(a)*11,17,-22+abs(cos(a))*3],cab:[6,-sin(a)*1,-1],rabo:10+sin(a)*4,crina:.5}}
 if(est==='corre'){ // de quatro, atrás de sangue
  const ph=i/8,a=ph*PI*2,g=(k,c,l)=>{const q=a+k;return [c+l*cos(q),max(0,sin(q))*8,sin(q)>0?.4:.1]},p=(k,s,c)=>{const [f,u,w]=g(k,c,13);return [f,s*8.4,u,w]},m=(k,s)=>{const [f,u]=g(k,9,12);return [f,s*12,u-27-sin(a+.6)*2.4]};
  return {...G,b:-8+sin(a+.6)*2.6,f:-7,inc:1.12+sin(a)*.08,peD:p(PI*.92,-1,-5),peE:p(PI*.92-.5,1,-5),maoD:m(0,-1),maoE:m(-.5,1),cotD:[-1,-.4,.3],cotE:[-1,.4,.3],cab:[7,0,2],th:-.02,boca:.55,ore:1,rabo:4+sin(a)*3,rh:4+sin(a)*2,crina:1,vermelho:1};
 }
 if(est==='garras'){ // direita, esquerda e as duas de cima para baixo
  const p=chave([[0,G],[2.4,{...G,b:-4,inc:.2,gira:1,maoD:[-9,-17,9],maoE:[12,12,-10],cotD:[-.4,-1,.3],peD:[-6,-9,0,0],peE:[6,9,0,0],cab:[5,-1,0],boca:.5,ga:1}],[3.4,{...G,b:-5,inc:.6,gira:-.7,maoD:[18,6,-12],maoE:[4,15,-10],peD:[-7,-9,0,.3],peE:[10,9,0,0],cab:[8,1,-2],boca:.9,ga:1}],[5.6,{...G,b:-4,inc:.24,gira:-1,maoD:[8,-10,-14],maoE:[-9,17,9],cotE:[-.4,1,.3],peD:[2,-9,0,0],peE:[2,9,0,0],cab:[5,1,0],boca:.5,ga:1}],[6.6,{...G,b:-5,inc:.62,gira:.7,maoD:[4,-15,-10],maoE:[18,-6,-12],peD:[10,-9,0,0],peE:[-6,9,0,.3],cab:[8,-1,-2],boca:.9,ga:1}],
   [9,{...G,b:1.6,inc:.02,maoD:[-2,-11,24],maoE:[-2,11,24],cotD:[.2,-1,0],cotE:[.2,1,0],peD:[-3,-9,0,.2],peE:[5,9,0,0],cab:[3,0,2],th:.25,boca:1,ga:1,crina:1}],[9.6,{...G,b:1.8,inc:-.02,maoD:[-3,-11,24],maoE:[-3,11,24],cotD:[.2,-1,0],cotE:[.2,1,0],peD:[-3,-9,0,.2],peE:[5,9,0,0],cab:[3,0,2],th:.3,boca:1,ga:1,crina:1}],[10.6,{...G,b:-11,inc:.95,maoD:[17,-8,-18],maoE:[17,8,-18],peD:[-7,-9.6,0,.3],peE:[5,9.6,0,0],cab:[7,0,0],th:-.2,boca:.8,ga:1,crina:1}],[11.6,{...G,b:-11,inc:.95,maoD:[17,-8,-18],maoE:[17,8,-18],peD:[-7,-9.6,0,.3],peE:[5,9.6,0,0],cab:[7,0,0],th:-.2,boca:.6,ga:1}],[13.6,G]],i);
  // O corte desce do ombro até o quadril do outro lado, passando pela frente do corpo.
  const arco=(s,de,ate,n=10)=>Array.from({length:n},(_,k)=>{const q=mist(de,ate,k/(n-1));return [13+15*sin(.25+q*2.6),-s*(19-38*q),17-38*q]});
  if(i===3)p.riscos=arco(1,0,.8);if(i===4)p.riscos=arco(1,.4,1);if(i===6)p.riscos=arco(-1,0,.8);if(i===7)p.riscos=arco(-1,.4,1);
  if(i===10)p.desce=1;return p;
 }
 if(est==='salto'){ // o bote: encolhe, voa com as garras abertas e aterrissa
  const p=chave([[0,G],[2,{...G,b:-12,f:-3,inc:.9,maoD:[2,-15,-17],maoE:[2,15,-17],peD:[-4,-10,0,.2],peE:[3,10,0,.2],cab:[6,0,2],boca:.3,ore:1,crina:1}],[3.4,{...G,b:-14.4,f:-6,inc:1,maoD:[-3,-16,-15],maoE:[-3,16,-15],peD:[-5,-10,0,.3],peE:[2,10,0,.3],cab:[6,0,3],boca:.5,ore:1.2,crina:1.3}],[4.6,{...G,b:7,f:2,inc:.7,maoD:[14,-13,14],maoE:[14,13,14],peD:[-14,-8,3,1],peE:[-11,8,6,1],cab:[7,0,2],th:.15,boca:1,ore:1,ga:1,crina:1.2,rh:-4}],[6,{...G,b:9,f:2,inc:.86,maoD:[20,-12,8],maoE:[20,12,8],peD:[-15,-8,9,1],peE:[-10,8,13,.8],cab:[8,0,1],th:0,boca:1,ore:1,ga:1,crina:1.2,rh:1}],[7.4,{...G,b:1,f:2,inc:.9,maoD:[20,-10,-8],maoE:[20,10,-8],peD:[-6,-9,6,.4],peE:[0,9,8,.2],cab:[7,0,0],th:-.2,boca:.9,ga:1,crina:1,rh:5}],[8.6,{...G,b:-12.6,f:0,inc:1,maoD:[15,-12,-17],maoE:[15,12,-17],peD:[-6,-10,0,.3],peE:[2,10,0,.1],cab:[6,0,2],th:-.1,boca:.4,ga:1,crina:.8,rh:3}],[11.6,G]],i);
  return {...p,vento:i>=4&&i<=6,treme:i===2?-.8:i===3?.8:0};
 }
 if(est==='agarra'){ // em cima da presa: uma garra sobe enquanto a outra rasga
  const s=i<4?1:-1,k=i%4,q=[{alto:[8,14,13],baixo:[14,7,-18],inc:.86,cab:0},{alto:[11,13,15],baixo:[14,7,-18],inc:.8,cab:1},{alto:[18,3,-10],baixo:[12,9,-17],inc:1,cab:3},{alto:[15,-2,-19],baixo:[12,10,-15],inc:1.04,cab:3}][k],D=s>0?q.alto:q.baixo,E=s>0?q.baixo:q.alto;
  const p={...G,b:-11,f:-6,inc:q.inc,gira:s*(k<2?.5:-.4),maoD:[D[0],-D[1],D[2]],maoE:E,peD:[-4,-11,0,.2],peE:[2,11,0,.1],cab:[7,s*(k<2?-1:1.6),q.cab?1-q.cab*.6:1],th:-.45,boca:.7+.3*(k===2),ore:1.2,ga:1,crina:1.2,vermelho:1,rabo:10+s*4,rh:3};
  if(k===2||k===3)p.riscos=Array.from({length:8},(_,n)=>{const w=(k-2)*.3+n/7*.7;return [13+9*sin(w*2.8),-s*(15-w*24),14-w*34]});return p;
 }
 if(est==='crava'){ // garra acesa no alto, crava no chão e rasga o gelo para a frente
  const p=chave([[0,G],[3,{...G,b:-1,inc:.1,gira:.9,maoD:[-8,-14,20],maoE:[13,12,-8],cotD:[-.2,-1,.2],peD:[-7,-9,0,0],peE:[7,9,0,0],cab:[4,-1,1],th:.1,boca:.6,ga:1,crina:1}],[5,{...G,b:0,inc:.02,gira:1.05,maoD:[-10,-13,21],maoE:[13,12,-8],cotD:[-.2,-1,.2],peD:[-7,-9,0,0],peE:[7,9,0,0],cab:[4,-1,1],th:.15,boca:.8,ga:1,crina:1.1,luz:1}],[6.4,{...G,b:-12.4,inc:1.04,gira:-.4,maoD:[19,-3,-16.4],maoE:[5,17,-10],peD:[-9,-10,0,.4],peE:[7,10,0,0],cab:[7,1,1],th:-.2,boca:1,ga:1,crina:1.1,luz:1}],[8.6,{...G,b:-12,inc:1,gira:-.4,maoD:[21,-3,-16],maoE:[5,17,-10],peD:[-9,-10,0,.4],peE:[7,10,0,0],cab:[7,1,1],th:-.15,boca:.7,ga:1,crina:.9,luz:.6}],[11.6,G]],i);
  if(i===6)p.riscos=Array.from({length:10},(_,n)=>{const q=2-n/9*2.5;return [cos(q)*22+5,-4-sin(q)*4,sin(q)*24-2]});return p;
 }
 if(est==='arremesso'){ // enfia as duas mãos no gelo, arranca um bloco e joga
  const p=chave([[0,G],[2,{...G,b:-13,inc:1.05,maoD:[16,-8,-17],maoE:[16,8,-17],peD:[-6,-10,0,.2],peE:[4,10,0,0],cab:[6,0,2],th:-.3,boca:.3,crina:.8}],[3,{...G,b:-13.4,inc:1.08,maoD:[15,-8,-17],maoE:[15,8,-17],peD:[-6,-10,0,.2],peE:[4,10,0,0],cab:[6,0,2],th:-.3,boca:.5,crina:1}],[5.4,{...G,b:1,inc:-.06,maoD:[1,-9,24],maoE:[1,9,24],cotD:[.3,-1,0],cotE:[.3,1,0],peD:[-5,-9,0,0],peE:[5,9,0,0],cab:[4,0,1],th:.2,boca:.9,crina:1}],[6.4,{...G,b:1,inc:-.14,maoD:[-4,-9,23],maoE:[-4,9,23],cotD:[.3,-1,0],cotE:[.3,1,0],peD:[-5,-9,0,0],peE:[6,9,0,0],cab:[4,0,1],th:.2,boca:1,crina:1}],[7.4,{...G,b:-6,inc:.8,maoD:[20,-9,3],maoE:[20,9,3],peD:[-8,-9,0,.6],peE:[8,9,0,0],cab:[7,0,0],th:-.1,boca:1,ga:1,crina:1}],[11.6,G]],i);
  p.bloco=i>=2&&i<=6?[0,0,.5,.8,1,1,1][i]:0;return p;
 }
 if(est==='uivo'){const s=i%2?1:-1,p=chave([[0,G],[2.4,{...G,b:-10,inc:.9,maoD:[4,-13,-14],maoE:[4,13,-14],cab:[5,0,-2],th:-.5,boca:.1,crina:.6}],[4.4,{...G,b:1,inc:-.1,maoD:[-5,-21,-6],maoE:[-5,21,-6],cotD:[-.6,-.6,-.6],cotE:[-.6,.6,-.6],peD:[-3,-11,0,0],peE:[3,11,0,0],cab:[0,0,3],th:1.08,boca:.9,ore:1.3,ga:1,crina:1.3,rh:3}],[9,{...G,b:1.4,inc:-.14,maoD:[-6,-22,-5],maoE:[-6,22,-5],cotD:[-.6,-.6,-.6],cotE:[-.6,.6,-.6],peD:[-3,-11,0,0],peE:[3,11,0,0],cab:[0,0,3],th:1.16,boca:1,ore:1.3,ga:1,crina:1.4,rh:4}],[11.6,G]],i);return {...p,treme:i>4&&i<10?s*.6:0}}
 if(est==='tonto'){const a=i/6*PI*2;return {...G,b:-9+sin(a*2)*.8,inc:.72,ql:sin(a)*2,peD:[-4,-11,0,0],peE:[4,11,0,0],maoD:[12,-12,-20+sin(a)],maoE:[12,12,-20-sin(a)],cab:[6,sin(a)*4,-3+cos(a*2)],th:-.4,boca:.4,ore:1.4,ga:.1,raiva:0,rabo:9-sin(a)*4,rh:-2,crina:.1}}
 if(est==='cresce'){ // 0-3 bicho pequeno em convulsão · 4-8 braços e costas estouram · 9-13 fica em pé e urra
  const s=i%2?1:-1,p=chave([[0,{...G,esc:.7,b:-14,inc:1.25,maoD:[9,-10,-14],maoE:[9,10,-14],peD:[-5,-9,0,.2],peE:[-1,9,0,.2],cab:[5,0,1],th:-.6,boca:.6,ore:1.3,crina:1}],[3,{...G,esc:.74,b:-14,inc:1.3,maoD:[8,-13,-13],maoE:[8,13,-13],peD:[-5,-10,0,.2],peE:[0,10,0,.2],cab:[4,0,-2],th:-.8,boca:.8,ore:1.3,crina:1.7}],[6,{...G,esc:.88,b:-10,inc:1,maoD:[4,-20,-8],maoE:[4,20,-8],cotD:[-.3,-.8,.4],cotE:[-.3,.8,.4],peD:[-5,-10.6,0,0],peE:[3,10.6,0,0],cab:[4,0,-3],th:-.7,boca:1,ore:1.3,crina:1.8}],[8.4,{...G,esc:.98,b:-5,inc:.5,maoD:[8,-13,-2],maoE:[8,13,-2],peD:[-4,-10.6,0,0],peE:[4,10.6,0,0],cab:[4,0,-3],th:-.4,boca:.5,ore:1,crina:1.2}],[10,{...G,esc:1,b:1,inc:-.1,maoD:[-5,-22,-5],maoE:[-5,22,-5],cotD:[-.6,-.6,-.6],cotE:[-.6,.6,-.6],peD:[-3,-11,0,0],peE:[3,11,0,0],cab:[2,0,2],th:.5,boca:1,ore:1.2,crina:1.5,rh:3}],[13,{...G,esc:1,b:1,inc:-.06,maoD:[-4,-22,-6],maoE:[-4,22,-6],cotD:[-.6,-.6,-.6],cotE:[-.6,.6,-.6],peD:[-3,-11,0,0],peE:[3,11,0,0],cab:[3,0,2],th:.2,boca:1,ore:1.2,crina:1.3,rh:3}]],i);
  return {...p,ga:1,vermelho:1,treme:i<8?s*(.6+i*.14):s*.5};
 }
 // morte: cambaleia, cai de joelhos, tomba para a frente
 return {...chave([[0,{...G,b:-2,inc:-.1,maoD:[-4,-19,-4],maoE:[-4,19,-4],cab:[1,0,1],th:.4,boca:1,ore:1.2,crina:1}],[2.4,{...G,b:-6,inc:.3,ql:2,maoD:[8,-8,-6],maoE:[4,16,-14],peD:[-5,-9,0,0],peE:[2,10,0,0],cab:[5,1,-2],th:-.2,boca:.7,ore:1.2}],[5,{...G,b:-14,inc:.5,peD:[-9,-10,0,1],peE:[-7,10,0,1],maoD:[10,-12,-19],maoE:[10,12,-19],cab:[6,0,-4],th:-.6,boca:.5,ore:1.4,crina:.2}],[8,{...G,b:-19,inc:1.2,peD:[-15,-10,1,1],peE:[-13,10,1,1],maoD:[19,-14,-9],maoE:[17,14,-9],cab:[7,0,-4],th:-.3,boca:.3,ore:1.5,crina:0,rh:-6}],[9.4,{...G,b:-20,inc:1.42,peD:[-18,-9.6,1.4,1],peE:[-15,9.6,1.4,1],maoD:[20,-13,-5.4],maoE:[17,14,-5.4],cab:[9,2,-6],th:-.12,boca:.24,ore:1.6,crina:0,rh:-9}],[12,{...G,b:-20,inc:1.44,peD:[-18,-9.6,1.4,1],peE:[-15,9.6,1.4,1],maoD:[20,-13,-5.4],maoE:[17,14,-5.4],cab:[9,2,-6.4],th:-.1,boca:.2,ore:1.6,crina:0,rh:-10}]],i),ga:.2,raiva:0,morto:i>=6,cai:i};
}
/* Músculo: bola com contorno macio, para o relevo aparecer dentro do pelo branco. */
function musculo(fila,z,lista,cs=pelo(.05),tinta=MOLE){fila.poe(z,c=>{for(const [p,rx,ry,g=0] of lista)c.bola(p[0],p[1],rx,ry,cs,{giro:g})},tinta)}
function fera(dir,est,i){
 const t=new Tela(LARG,ALT),v=vista(dir,CX,PE,.4),o=poseFera(est,i);if(est!=='corre')for(const m of ['maoD','maoE'])o[m]=o[m].map(k=>k*1.12);
 const e=o.esc||1,J=esqueleto(CORPO,o),fila=new Fila(t,v),tx=o.treme||0;
 const S=p=>v.p([(p[0]+tx)*e,p[1]*e,p[2]*e]),{dir:D,esq:E}=J.lados,sin0=sin(o.inc),cos0=cos(o.inc);
 // Eixo do tronco: para a frente do peito e ao longo da coluna.
 const tron=(k,f,l,u=0)=>{const p=mist(J.quadril,J.peito,k);return [p[0]+f*cos0+u*sin0,p[1]+l,p[2]-f*sin0+u*cos0]};
 const longe=l=>v.lado&&l===E,cor=(l,k=0)=>pelo(k-.05,longe(l)?C.longe:C.pelo);
 // ── Pernas de bicho: joelho para a frente, calcanhar alto atrás, dedos no chão.
 for(const [l,pe] of [[D,o.peD],[E,o.peE]]){
  const cs=cor(l),pt=pe[3]||0,p=[pe[0],pe[1],pe[2]+2.6],z=soma(p,[-5.6*cos(pt)-3*sin(pt),0,8.4*cos(pt)+2*sin(pt)]),[j]=dobra(l.quadril,z,13.6,12.6,[1,l.s*.35,.15]),zz=v.z(j)*.45-(v.costas?0:2)+(v.lado?0:0);
  fila.poe(zz-.4,c=>{
   const m=mist(p,z,.4);for(const w of v.lado?[-1.4,1.4]:[-2.6,0,2.6]){const b=soma(p,[5*cos(pt),w,-.6-4*sin(pt)]);c.tubo([L2(S(p),2.8*e),L2(S(b),1.9*e)],cs);const g=S(soma(b,[3.4*cos(pt),w*.3,-1.4-2*sin(pt)])),h=S(b);c.linha(h[0]-(v.lado?1:0),h[1]+1,g[0],g[1]+(v.lado?0:1),C.gelo[4]);c.ponto(g[0],g[1]+(v.lado?0:1),C.gelo[5])}
   c.tubo([L2(S(z),2.9*e),L2(S(m),2.8*e),L2(S(p),3*e)],cs);
   mecha(c,S(z),S(soma(z,[-5,0,2])),2.4*e,cs);
  });
  fila.poe(zz,c=>{
   c.tubo([L2(S(j),4.3*e),L2(S(mist(j,z,.36)),5*e),L2(S(z),2.7*e)],cs);
   c.tubo([L2(S(soma(l.quadril,[0,0,-1])),7.4*e),L2(S(mist(l.quadril,j,.45)),7.5*e),L2(S(j),4.5*e)],cs);
   mecha(c,S(soma(j,[-1,l.s*2,2])),S(soma(j,[-4,l.s*5,-4])),2.8*e,cs);
  });
  // Coxa em dois feixes e o joelho marcado.
  if(!v.costas)fila.poe(zz+.1,c=>{const a=S(soma(mist(l.quadril,j,.2),[4,0,0])),b=S(soma(j,[1,0,3])),q=v.lado?[-1.6,0]:[l.s*1.4,0];c.linha(a[0]+q[0],a[1]+1,b[0]+q[0]*.4,b[1],MOLE);const g=S(j);c.linha(g[0]-2,g[1]+3,g[0]+1,g[1]+4,MOLE);c.linha(g[0]-2,g[1]-3,g[0],g[1]-4,'#ffffff')},null);
  else fila.poe(zz+.1,c=>{const a=S(mist(l.quadril,j,.35)),b=S(mist(j,z,.3));c.linha(a[0],a[1]-3,a[0]-l.s,a[1]+5,MOLE);c.linha(b[0],b[1]-2,b[0],b[1]+3,MOLE)},null);
 }
 // ── Cauda.
 const rb=soma(J.quadril,[-7,0,1]),rl=v.lado?0:o.rabo,r1=soma(rb,[-7,rl*.55,-3+o.rh*.4]),r2=soma(rb,[-14,rl*1.15,-6+o.rh]),r3=soma(rb,[-22,rl*1.7,-5+o.rh*1.8]);
 fila.poe(v.lado?-1.5:v.costas?9:-16,c=>{c.tubo([L2(S(rb),3.4*e),L2(S(r1),5*e),L2(S(r2),6*e),L2(S(r3),.7)],pelo(-.03));mecha(c,S(r1),S(soma(r2,[-3,rl*.2,-9])),3.8*e,pelo(-.12));mecha(c,S(r2),S(soma(r3,[-1,rl*.1,5])),3.6*e,pelo(-.18));mecha(c,S(r2),S(soma(r3,[0,0,-4])),3.4*e,pelo(-.26))});
 // ── Tronco em V: cintura fina, costas largas.
 fila.poe(0,c=>{
  const k=v.lado?.88:1;c.tubo([L2(S(tron(0,0,0,-2)),8.2*k*e),L2(S(tron(.34,0,0)),7.6*k*e),L2(S(tron(.8,v.lado?1:0,0)),12*k*e),L2(S(tron(1,0,0)),11*k*e)],pelo(-.08));
  if(!v.lado)for(const s of [-1,1])c.tubo([L2(S(tron(.46,0,s*4.4)),5*e),L2(S(tron(.9,0,s*9.6)),7.6*e)],pelo(s*(v.costas?-1:1)<0?-.05:-.13));
  // Tufo do quadril.
  for(const [l,d] of v.lado?[[0,8],[0,6]]:[[-4,7],[0,10],[4,7]])mecha(c,S(tron(.02,v.lado?3-d*.3:4,l,-3)),S(tron(0,v.lado?1-d*.2:3,l*1.2,-6-d)),4*e,pelo(-.05));
 });
 if(v.frente){
  // Abdômen em gomos e peitoral partido.
  const ab=[];for(let n=0;n<3;n++)for(const s of [-1,1])ab.push([S(tron(.16+n*.17,7,s*2.9)),(3-n*.05)*e,2.3*e]);musculo(fila,2,ab);
  musculo(fila,1.9,[-1,1].flatMap(s=>[[S(tron(.34,5,s*7)),2*e,3.2*e,s*.5],[S(tron(.54,5,s*8.4)),2.2*e,3.2*e,s*.5]]),pelo(-.1));
  musculo(fila,2.2,[-1,1].map(s=>[S(tron(.82,8,s*5.8)),6.6*e,5*e,s*.16]),pelo(.05));
  fila.poe(2.3,c=>{const a=S(tron(1,8,0)),b=S(tron(.1,8,0));c.linha(a[0],a[1]+2,b[0],b[1],MOLE2)},null);
 }else if(v.lado){
  musculo(fila,1,[[S(tron(.2,5.6,0)),2.6*e,2.7*e],[S(tron(.38,5.8,0)),2.6*e,2.8*e],[S(tron(.55,6.4,0)),2.6*e,2.8*e]]);
  musculo(fila,1.1,[[S(tron(.84,6,-3)),5.2*e,5*e,.3]],pelo(.07));
  fila.poe(1.2,c=>{for(const n of [.3,.44,.58]){const a=S(tron(n,2,-4)),b=S(tron(n+.1,-3,-4));c.linha(a[0],a[1],b[0],b[1],MOLE)}},null);
 }else{
  musculo(fila,2,[-1,1].flatMap(s=>[[S(tron(.52,-4,s*7)),4.6*e,7*e,-s*.35],[S(tron(.95,-5,s*9)),6*e,5*e,-s*.3]]),pelo(-.04));
  fila.poe(2.1,c=>{const a=S(tron(.9,-6,0)),b=S(tron(.02,-6,0));c.linha(a[0],a[1],b[0],b[1],MOLE2);for(const s of [-1,1]){const p=S(tron(.2,-6,s*3));c.linha(p[0],p[1]-2,p[0]+s,p[1]+2,MOLE)}},null);
 }
 // ── Juba: pontas compridas na borda, manto liso por cima e fiapos no fim.
 const cb=J.cabeca,nuca=tron(1.04,-1,0),cr=1+(o.crina||0)*.4,zj=v.lado?2.4:v.costas?7:1.5;
 fila.poe(zj,c=>{
  if(v.lado){
   [[7,-5],[11,-5],[8,-2],[15,-2],[10,2],[16,4],[9,7],[11,9]].forEach(([g,u],n)=>{const k=n/7,p=mist(tron(.36,-6,0),soma(cb,[-3,0,3]),k);mecha(c,S(p),S(soma(p,[-g*cr,0,u*cr])),(3.8+g*.12)*e,pelo(-.06))});
   c.tubo([L2(S(tron(.4,-3,0)),4*e),L2(S(tron(.8,-3.4,0)),7*e),L2(S(soma(nuca,[-1,0,1])),8*e),L2(S(soma(cb,[-3,0,0])),6*e)],pelo(-.03));
   for(let n=0;n<14;n++){const k=((n*5)%14)/13,p=mist(tron(.45,-5,0),soma(cb,[-4,0,1]),k);fiapo(c,S(soma(p,[((n*3)%5)*1.6-2,0,-((n*3)%4)])),4,1,n%2)}
  }else{
   for(const [l,u,dl,du,r] of [[-12,1,-11,-1,5],[12,1,11,-1,5],[-10,4,-7,4,4.4],[10,4,7,4,4.4],[-7.4,6,-8,9,5],[7.4,6,8,9,5],[-3,7,-2,7,4.4],[3,7,2,7,4.4]]){const p=soma(nuca,[-1,l,u]);mecha(c,S(p),S(soma(p,[-3,dl*cr*.9,du*cr*.9])),r*e,pelo(-.06))}
   if(v.costas)for(let n=0;n<4;n++){const p=tron(.95-n*.2,-7,0),w=11-n*2.4;for(const s of [-1,1])mecha(c,S(soma(p,[0,s*w*.6,0])),S(soma(p,[-2,s*(w+5),-6])),4*e,pelo(-.06))}
   c.tubo(v.costas?[L2(S(tron(.24,-6,0)),3*e),L2(S(tron(.7,-6,0)),7.4*e),L2(S(soma(nuca,[-2,0,0])),11*e)]:[L2(S(soma(nuca,[-2,-7,2])),6*e),L2(S(soma(nuca,[-2,7,2])),6*e)],pelo(-.02));
   if(v.costas)for(let n=0;n<18;n++){const k=((n*7)%18)/17,l=((n*5)%7-3)*(.9+k*1.7);fiapo(c,S(tron(.3+k*.72,-6,l)),l>0?1:-1,3,n%2)}
  }
 });
 // Pescoço.
 const zc=(v.lado?4:v.costas?-1:7)+(v.costas&&o.inc>.9?-6:0);
 fila.poe(zc-1,c=>{c.tubo([L2(S(soma(nuca,[0,0,-1])),7.6*e),L2(S(soma(cb,[-2,0,-1])),6*e)],pelo(-.08));if(!v.costas)for(const [l,d] of v.lado?[[0,7],[0,5]]:[[-6,5],[6,5],[-3,7],[3,7]]){const a=soma(mist(nuca,cb,v.lado?.3+d*.04:.4),[3,l,-2]);mecha(c,S(a),S(soma(a,[1,l*.5,-d])),3.4*e,pelo(-.08))}});
 const olhos=cabeca(fila,v,S,cb,{th:o.th,ab:o.boca,ore:o.ore,raiva:o.raiva,morto:o.morto,olho:C.sangue,zc},e*.98);
 // ── Braços: ombro de bola, antebraço mais grosso que o braço e garras de gelo.
 for(const l of [D,E]){
  const cs=cor(l),a=l.ombro,c0=l.cotovelo,m=l.mao,dm=norma(tira(m,c0)),zb=v.lado?(l===D?6:-6):v.z(mist(c0,m,.6))*.55+(v.costas?1:3);
  fila.poe(zb,c=>{
   c.tubo([L2(S(a),5.6*e),L2(S(mist(a,c0,.5)),5.4*e),L2(S(c0),3.8*e)],cs);
   mecha(c,S(c0),S(soma(c0,[-5,l.s*3,1])),3*e,cs);
   c.tubo([L2(S(c0),4*e),L2(S(mist(c0,m,.36)),5.2*e),L2(S(m),3.1*e)],cs);
  });
  fila.poe(zb-.1,c=>{for(const [d,u] of [[7,3],[8,-2],[6,-6]]){const p=soma(a,[-1,l.s*3,u*.5]);mecha(c,S(p),S(soma(p,[v.lado?-d:-2,l.s*d,u*1.3])),3.6*e,cor(l,-.04))}});
  musculo(fila,zb+.1,[[S(soma(a,[0,l.s*1.2,.6])),6.8*e,6.2*e]],cor(l,.06),longe(l)?MOLE2:MOLE);
  fila.poe(zb+.15,c=>{const p=S(mist(a,c0,.62)),q=S(mist(c0,m,.45));c.linha(p[0]-2,p[1]+1,p[0]+2,p[1]+2,MOLE);c.linha(q[0]-1,q[1]-3,q[0]+1,q[1]+3,MOLE)},null);
  // Mão: dedos abertos conforme `ga`, cada um com uma garra curva.
  fila.poe(zb+.2,c=>{
   const ga=o.ga??.5,luz=(o.luz||0)&&l===D,ab=v.lado?norma([dm[2],.4,-dm[0]]):norma([0,dm[2]||.01,-dm[1]]);c.bola(...S(soma(m,dm,1.4)),3.6*e,3.3*e,volume(longe(l)?C.pele:C.pele,{claro:.2}));
   for(let n=0;n<4;n++){
    const w=(n-1.5)*(1.6+ga*1.5),b=soma(soma(m,dm,4.4-abs(w)*.2),ab,w),g=soma(soma(soma(b,dm,5.6+ga*2.4),ab,w*.5),[1.2,0,-.8]);
    c.tubo([L2(S(soma(m,dm,2)),1.9*e),L2(S(b),1.5*e)],volume(C.pele,{claro:.14}));
    const p=S(b),q=S(g);c.tubo([[p[0],p[1],1.5*e],[q[0],q[1],.3]],(X,Y,nx,ny)=>C.gelo[luz?5:nx<0?4:2]);c.linha(p[0],p[1],q[0],q[1],luz?'#ffffff':C.gelo[4]);
   }
  });
 }
 // ── Rastro das garras, preso ao peito.
 if(o.riscos)corte(fila,S,o.riscos.map(p=>soma(J.peito,p)));
 if(o.desce)for(const s of [-1,1])corte(fila,S,Array.from({length:8},(_,n)=>{const q=n/7;return soma(J.peito,[2+20*sin(.4+q*1.9),s*(11-q*3),26-44*q])}),3.6);
 if(o.bloco){const m=mist(D.mao,E.mao,.5),k=o.bloco,[x,y]=S(soma(m,[v.lado?3:2,0,k<.9?-2:5]));fila.poe(v.costas?-8:9,c=>pedra(c,x,y,13*k,.15))}
 if(o.vento)fila.poe(-24,c=>{for(const [l,u,k] of [[-6,52,15],[8,40,19],[0,60,11],[-9,30,13]]){const a=S([-16,l,u+o.b]),b=S([-16-k,l,u+o.b]);c.linha(a[0],a[1],b[0],b[1],u>45?'#dffaff':'#93dcfa')}},null);
 const q=fila.pinta();q.olhos=olhos;return q;
}
/* Bloco de gelo arrancado do chão, em quatro giros. */
function pedra(c,x,y,r,g){
 // Pedaço arrancado do chão: miolo quebrado em faces e pontas de cristal saindo dele. A luz não gira junto.
 const Q=(a,b)=>[x+(a*cos(g)-b*sin(g))*r,y+(a*sin(g)+b*cos(g))*r];
 for(const [a,b,h,w] of [[-1.05,-.72,.2,.2],[.5,-1.12,.25,.24],[1.16,.26,.2,.2],[-.32,1.1,.2,.19]])cristal(c,Q(a*h,b*h),Q(a*1.06,b*1.06),w*r,C.gelo);
 const V=[[-.86,.16],[-.5,-.52],[.16,-.72],[.74,-.36],[.7,.46],[.1,.78],[-.6,.68]],q=V.map(p=>Q(...p)),m=Q(-.08,-.06);
 for(let n=0;n<7;n++){const a=q[n],b=q[(n+1)%7],v=2.6-((a[0]+b[0]-2*x)*.32+(a[1]+b[1]-2*y)*.62)/r*1.9;c.poli([...a,...b,...m],()=>C.gelo[grampo(R(v),5)])}
 for(const n of [1,3,5])c.linha(...m,...q[n],C.gelo[n===1?5:1]);
 for(const n of [0,1,2,3])if(q[n][1]<y)c.caixa(R(q[n][0])-1,R(q[n][1]),3,1,'#ffffff');
 c.caixa(R(m[0])-1,R(m[1])-1,2,2,'#ffffff');
}
function bloco(i){const t=new Tela(32,32);t.peca(TINTA,c=>pedra(c,16,16,12.6,i*PI/4+.2));return t}
/* Fileira que o rasgo levanta: 0-2 sobe · 3-5 fica · 6-8 quebra. */
function espinho(i){
 const t=new Tela(48,72),k=[.34,.8,1.12,1,1,.98,.8,.5,.2][i],q=i>5?(i-5)/3:0;
 t.peca('#0d2246',c=>{for(const [a,b,h,w] of [[-7,-5,30,4],[7,4,26,3.8],[0,0,46,5.6],[-12,-12,16,3],[12,11,15,3]])cristal(c,[24+a*.7,64],[24+a+b*.7,64-h*k],w*(1-q*.4),C.gelo)});
 for(let n=0;n<7;n++){const a=n*2.4;if(q||i<3)t.caixa(R(24+cos(a)*(9+(q||.3)*13)),R(62-abs(sin(a))*(q?26*q:14)),2,2,C.gelo[3+n%3])}
 for(let n=-9;n<=9;n+=3)t.caixa(24+n*1.3-2,64+(n%2?1:0),5,2,n%2?'#dbe5f3':'#ffffff');
 return t;
}
const LOBO={idle:6,walk:8,corre:8,salto:12,sacode:10,uivo:10,tonto:6,vira:6},FERA={idle:8,walk:8,corre:8,garras:14,salto:12,agarra:8,crava:12,arremesso:12,uivo:12,tonto:6,cresce:14,morte:12};
/* Busto para os menus: a fera de frente, em guarda. */
function retrato(){return fera('south','idle',0)}
module.exports={LARG,ALT,CX,PE,LOBO,FERA,lobo:guarda(lobo),fera:guarda(fera),bloco,espinho,retrato,C};
/* Quadro que encosta na borda é empurrado para dentro, e os olhos vão junto. */
function guarda(f){return (...a)=>{const t=f(...a),m=t.limites(),x=m.l<1?m.l-1:m.r>LARG-2?m.r-LARG+2:0,y=m.t<1?m.t-1:m.b>ALT-2?m.b-ALT+2:0;if(!x&&!y)return t;const q=t.recorte(x,y,LARG,ALT);q.olhos=t.olhos.map(([u,w])=>[u-x,w-y]);q.empurrou=[x,y];return q}}
