/* Aranha Caçadora, objetivo da onda 9 e duelo do Modo Chefão. Uma tarântula ferrugem que usa a
   caveira de um cervo como máscara, carrega flechas de quem tentou caçá-la e um casulo de troféu.
   As poses são pensadas em três eixos (boneco.cjs), então o golpe é o mesmo nas três vistas. */
const {Tela,cabe}=require('./escultor.cjs'),B=require('./boneco.cjs'),{chave,L2}=require('./piratas.cjs');
const {TINTA,soma,mist,tr,vista,passo,dobra,volume,Fila,suave}=B;
const {sin,cos,PI,min,max,abs,round:R,floor:F,hypot}=Math;
const LARG=168,ALT=140,CX=84,PE=104;
const C={
 pelo:['#1c0a18','#3a1424','#64212b','#95392b','#c86330','#efa254'],
 longe:['#150812','#280e1b','#431722','#632527','#823a29','#9c5533'],
 creme:['#5b434c','#94765f','#cdb283','#efdcaa','#fff6d2'],
 cremeLonge:['#38293a','#5b4749','#7e6958','#998468','#ac997a'],
 quit:['#120c1c','#211730','#372744','#574060','#866c86'],
 osso:['#4b3f50','#887a74','#c2b498','#ebe1c4','#fffdf0'],
 ossoLonge:['#33293a','#5c5055','#857868','#a89c82','#beb394'],
 olho:['#2f6a12','#9fee35','#f6ffc4'],veneno:['#2d6b1c','#6fd03a','#d2ff7e'],
 seda:['#7d8fa6','#b7cad6','#e4f1f3','#ffffff'],musgo:['#20391f','#3f6a2c','#7ba03d'],boca:['#2a0712','#7b1730','#c4405a'],
};
const pelo=(claro=0,cs=C.pelo)=>(x,y,nx,ny)=>volume(cs,{claro:claro-.07+(((F(x*.9+y*.6)+300)%5)===0?-.09:0)+(((F(x*.6-y*.9)+300)%8)===0?.07:0),grao:.12})(x,y,nx,ny);
const mecha=(c,a,b,r,cs)=>c.tubo([[...a,r],[a[0]+(b[0]-a[0])*.5,a[1]+(b[1]-a[1])*.5,r*.62],[...b,.3]],cs);
/* Quatro pares de pernas, do da frente (as lanças) para o de trás: onde nascem, onde pisam e o tamanho dos ossos. */
const PERNAS=[{q:[15,5.5],p:[40,15],a:25,b:37},{q:[11,7.5],p:[21,33],a:24,b:34},{q:[6,7.5],p:[-8,35],a:24,b:34},{q:[1,6],p:[-35,25],a:27,b:37}];
const RITMO={idle:8,walk:8,corre:6,mordida:9,cospe:9,tece:8,laco:8,puxa:4,encolhe:6,sobe:4,cai:2,pousa:5,presa:6,furia:8,morte:12};

const zero=[0,0,0],base={b:0,f:0,l:0,inc:0,abd:0,cab:zero,th:0,boca:.1,p1:zero,p2:zero,p3:zero,p4:zero,as:0,treme:0,brilho:1,palpo:0,er:0};
/* p1..p4: quanto o pé de cada par sai do lugar [frente, para fora, para cima]. */
function pose(est,i){
 const n=RITMO[est],a=i/n*PI*2;
 if(est==='idle')return {...base,b:sin(a)*.9,abd:sin(a+.8)*1.3,cab:[0,i===5?1:0,sin(a+.5)*.8],palpo:sin(a*2)*1.6,lado1:[[i===2?3:0,0,i===2?5:0],zero]};
 if(est==='walk'||est==='corre'){
  const c=est==='corre',S=c?13:8,al=c?9:7;
  // Tetrápode: quatro pernas no chão enquanto as outras quatro avançam.
  const anda=(k,s)=>{const r=passo(i/n+(((k+(s>0?1:0))%2)?.5:0)+k*.06,S,al);return [r.f,0,r.u]};
  return {...base,b:c?-3+sin(a*2)*1.2:sin(a*2)*1,f:c?3:0,inc:c?-.06:0,abd:sin(a*2+1)*1.6-(c?2:0),cab:[c?3:0,sin(a)*.7,-1],th:c?-.12:0,boca:c?.7:.15,palpo:sin(a*2)*2,anda,brilho:c?2:1};
 }
 if(est==='mordida'){const K=chave([[0,{b:0,f:0,inc:0,abd:0,cab:zero,th:0,boca:.1,p1:zero,p2:zero,er:0}],[2.4,{b:3,f:-7,inc:.36,abd:-4,cab:[-3,0,1],th:.05,boca:.9,p1:[13,11,44],p2:[1,4,4],er:1}],[3.4,{b:4,f:-9,inc:.42,abd:-5,cab:[-4,0,2],th:.08,boca:1.1,p1:[10,14,56],p2:[1,5,6],er:1}],[4.2,{b:-5,f:10,inc:-.16,abd:3,cab:[3,0,-2],th:-.3,boca:.5,p1:[13,-7,0],p2:[5,0,0],er:0}],[6,{b:-3,f:7,inc:-.1,abd:2,cab:[2,0,-1],th:-.24,boca:.2,p1:[10,-5,0],p2:[4,0,0],er:0}],[8,{b:0,f:0,inc:0,abd:0,cab:zero,th:0,boca:.1,p1:zero,p2:zero,er:0}]],i);return {...base,...K,brilho:i>1&&i<7?2:1,risco:i===4?1:i===5?.5:0}}
 if(est==='cospe'){const K=chave([[0,{b:0,f:0,inc:0,abd:0,cab:zero,th:0,boca:.1,p1:zero}],[3,{b:-2,f:-6,inc:.1,abd:6,cab:[-4,0,4],th:.5,boca:.35,p1:[-3,4,4]}],[5,{b:-2,f:-8,inc:.14,abd:9,cab:[-6,0,6],th:.62,boca:.5,p1:[-4,6,7]}],[6,{b:-1,f:5,inc:-.06,abd:-3,cab:[6,0,-1],th:-.05,boca:1.4,p1:[3,2,0]}],[7.4,{b:0,f:3,inc:-.03,abd:-1,cab:[3,0,-1],th:-.06,boca:.9,p1:[1,1,0]}],[8.6,{b:0,f:0,inc:0,abd:0,cab:zero,th:0,boca:.1,p1:zero}]],i);return {...base,...K,brilho:i>2&&i<8?2:1,inchado:i>1&&i<6?(i-1)/4:0,baba:i>=5}}
 if(est==='tece'){const u=min(1,i/2)*min(1,(8-i)/1.6),s=i%2?1:-1;return {...base,b:2*u,f:2*u,inc:-.2*u,abd:9*u,cab:[1,0,-2*u],th:-.15*u,p4:[4*u,-10*u,11*u],as4:[s*5*u,0,s*4*u],fio:u,palpo:s*1.4}}
 if(est==='laco'){const K=chave([[0,{b:0,f:0,inc:0,abd:0,cab:zero,th:0,boca:.1,p1:zero,p2:zero,er:0}],[2,{b:2,f:-6,inc:.28,abd:-3,cab:[-2,0,1],th:.02,boca:.3,p1:[8,2,40],p2:[1,2,3],er:1}],[4.8,{b:3,f:-8,inc:.33,abd:-4,cab:[-3,0,2],th:.04,boca:.4,p1:[4,4,48],p2:[1,2,3],er:1}],[5.5,{b:-1,f:6,inc:.02,abd:2,cab:[2,0,0],th:-.08,boca:.9,p1:[20,-7,16],p2:[3,1,0],er:.6}],[7,{b:-1,f:5,inc:.02,abd:1,cab:[2,0,0],th:-.08,boca:.6,p1:[18,-6,13],p2:[3,1,0],er:.6}]],i);return {...base,...K,brilho:2,laco:i>0&&i<5?i:0}}
 if(est==='puxa'){const s=sin(a);return {...base,b:-1,f:-5,inc:.12,abd:-1,cab:[-1,s*.8,1],th:.08,boca:.8,p1:[-3,-7,15],as1:[s*7,0,cos(a)*4],p2:[3,2,0],p3:[2,2,0],p4:[-4,1,0],brilho:2,treme:i%2?.8:-.8}}
 if(est==='encolhe'){const k=suave(min(1,i/3)),t=i>2?(i%2?1:-1):0;return {...base,b:-8*k,f:-5*k,inc:-.04*k,abd:4*k,cab:[-1,0,-1*k],th:-.2*k,boca:.5*k,p1:[-7*k,3*k,0],p2:[-3*k,3*k,0],p3:[2*k,3*k,0],p4:[6*k,3*k,0],treme:t*1.1,brilho:2}}
 if(est==='sobe'){const s=sin(a);return {...base,b:2,inc:-.2,abd:6,cab:[0,0,-1],th:-.3,boca:.3,p1:[-13,-3,15+s*2],p2:[-6,-13,20-s*2],p3:[5,-15,22+s*2],p4:[13,-9,26-s*2],l:0,brilho:2}}
 if(est==='cai'){return {...base,b:4,inc:-.3,abd:8,cab:[1,0,-2],th:-.4,boca:1.2,p1:[-5,6,9+i*4],p2:[4,8,17+i*4],p3:[0,8,19+i*4],p4:[-4,10,21+i*4],brilho:2}}
 if(est==='pousa'){const k=[1,.86,.55,.25,.05][i];return {...base,b:-12*k,abd:-5*k+(i===2?3:0),cab:[2*k,0,-1],th:-.1*k,boca:.8*k+.1,p1:[3*k,8*k,0],p2:[3*k,8*k,0],p3:[-1*k,8*k,0],p4:[-5*k,8*k,0],brilho:2}}
 if(est==='presa'){const s=sin(a),q=cos(a);return {...base,b:-9+s*.8,inc:.05*s,abd:-2+q,cab:[0,s*2.4,-2+q],th:-.2+.12*s,boca:.6,p1:[-4,1,5+s*5],p2:[-2,-4,6-s*5],p3:[2,-5,5+q*5],p4:[8,-6,6-q*4],as1:[s*4,0,q*4],as2:[q*4,0,s*4],as3:[-s*3,0,q*4],as4:[-q*3,0,-s*3],enrolada:1,brilho:.6}}
 if(est==='furia'){const K=chave([[0,{b:0,f:0,inc:0,abd:0,cab:zero,th:0,boca:.1,p1:zero,p2:zero,er:0}],[2,{b:-6,f:-4,inc:-.06,abd:3,cab:[0,0,-2],th:-.35,boca:.3,p1:[-4,3,0],p2:zero,er:0}],[3.4,{b:6,f:-7,inc:.44,abd:-5,cab:[-3,0,4],th:.3,boca:1.5,p1:[2,18,58],p2:[8,10,28],er:1}],[6,{b:6,f:-7,inc:.44,abd:-5,cab:[-3,0,4],th:.26,boca:1.4,p1:[2,20,59],p2:[8,11,29],er:1}],[8,{b:0,f:0,inc:0,abd:0,cab:zero,th:0,boca:.1,p1:zero,p2:zero,er:0}]],i);return {...base,...K,brilho:3,treme:i>3&&i<7?(i%2?1:-1):0}}
 // morte: cambaleia, desaba e as pernas se fecham sobre o corpo, como toda aranha.
 const k=min(1,max(0,(i-3)/6)),c=suave(k),w=i<4?sin(i*2.4)*2.4:0;
 return {...base,b:i<4?-2*i:-8-5*c,l:w,inc:i<4?.08*i:.3*(1-c),abd:-3*c,cab:[-2*c,w*.6,-3*c],th:-.2-.5*c,boca:.7*(1-c)+.1,fecha:c,p1:i<4?[0,3,i*4]:zero,p2:i<4?[0,2,(3-i)*3]:zero,brilho:i>6?0:i>4?.5:1,morta:i>6,chifre:c};
}

/* Pelo do abdome: divisas creme sobre a ferrugem, com o dorso escuro. */
function desenho(v,o){
 return (x,y,nx,ny)=>{
  const inch=o.inchado||0;
  if(v.lado){
   const q=nx*3.1+abs(ny+.25)*1.1+.35,f=q-F(q);
   if(ny>.52)return pelo(-.2,C.quit)(x,y,nx,ny);
   if(f<.27&&ny<.42&&nx>-.86)return volume(C.creme,{claro:.02,grao:.1})(x,y,nx,ny);
   if(ny<-.62)return pelo(-.02,C.quit)(x,y,nx,ny);
   return pelo(f>.86?-.14:.02)(x,y,nx,ny);
  }
  const Y=v.costas?ny:ny+.2,q=Y*2.9-abs(nx)*1.5+2.35,f=q-F(q);
  if(abs(nx)<.11&&Y<.72)return pelo(-.05,C.quit)(x,y,nx,ny);
  if(f<.3&&abs(nx)<.78&&Y<.78)return volume(C.creme,{claro:.04,grao:.1})(x,y,nx,ny);
  if(abs(nx)>.86)return pelo(-.08,C.quit)(x,y,nx,ny);
  return pelo(f>.86?-.14:inch*.1+.03)(x,y,nx,ny);
 };
}

function perna(fila,v,S,o,n,s,quadril){
 const P=PERNAS[n],off=o['p'+(n+1)]||zero,as=o['as'+(n+1)],lonja=v.lado&&s>0,extra=o.anda?o.anda(n,s):o.lado1&&n===0&&s<0?o.lado1[0]:zero;
 let pe=[P.p[0]+off[0]+extra[0]+(o.fixo?0:0),s*(P.p[1]+off[1]),max(0,off[2]+extra[2])];
 if(as){pe=[pe[0]+as[0]*s,pe[1],max(0,pe[2]+as[2]*s)]}
 let para=[(P.p[0]-P.q[0])*.008,s*(v.lado?.08:.34),1],a=P.a,b=P.b;const lanca=n===0;
 // Perna erguida em ameaça: o joelho cai para fora e a ponta aponta para o alto.
 if(o.er&&off[2]>8){para=mist(para,v.lado?[.35,s*.7,-.8]:[.1,s*1.2,-.1],o.er);if(lanca)pe=v.lado?[pe[0]+(s<0?5:-5)*o.er,pe[1],pe[2]+(s<0?-7:5)*o.er]:[pe[0]-26*o.er,pe[1]+s*8*o.er,pe[2]+7*o.er]}
 if(o.fecha){ // pernas se fecham: o pé sobe e volta para cima do corpo
  const c=o.fecha,al=[8-n*7,s*(5+n),25+n*1.5];pe=mist(pe,al,c);para=mist(para,[(P.p[0])*.03,s*1.6,.5],c);
 }
 const [j,fim]=dobra(quadril,pe,a,b,para),cor=lonja?C.longe:C.pelo,creme=lonja?C.cremeLonge:C.creme;
 const k=mist(j,fim,.46);
 // O joelho tem um degrau: fêmur grosso, patela, tíbia peluda e a ponta fina.
 const z=v.lado?(s<0?(lanca&&pe[2]>14?19:12-abs(n-1.5)):-12+abs(n-1.5)):min(lanca&&pe[2]<14?24:99,(P.q[0]+pe[0])/2)*(v.costas?-1:1);
 fila.poe(z,c=>{
  const Q=S(quadril),J=S(j),K=S(k),E=S(fim),d1=hypot(J[0]-Q[0],J[1]-Q[1]),d2=hypot(K[0]-J[0],K[1]-J[1]);
  const listra=(x,y,nx,ny,m)=>{const u=m<d1?m/d1:1+(m-d1)/(d2||1);return (u>.8&&u<.97||u>1.5&&u<1.74)?volume(creme,{claro:.02})(x,y,nx,ny):u>.96&&u<1.14?volume(C.quit,{claro:lonja?-.1:.04})(x,y,nx,ny):pelo(lonja?-.06:.02,cor)(x,y,nx,ny)};
  c.tubo([[...Q,2.7],[...S(mist(quadril,j,.5)),3.3],[...J,2.7],[...K,2.2]],listra);
  if(lanca){ // lança de osso: grossa no meio e afiada na ponta
   const m=S(mist(k,fim,.4));c.tubo([[...K,2],[...m,2.5],[...E,.4]],volume(lonja?C.ossoLonge:C.osso,{claro:.04}));
   const u=S(mist(k,fim,.18));c.linha(u[0]-2,u[1],u[0]+2,u[1],lonja?C.seda[0]:C.seda[1]);
  }else c.tubo([[...K,2],[...S(mist(k,fim,.6)),1.4],[...E,.7]],pelo(lonja?-.1:-.05,lonja?C.longe:C.quit));
  // Cerdas do lado de fora da coxa.
  for(let h=1;h<4;h++){const p=S(mist(quadril,j,.25*h+.05)),q=S(mist(quadril,j,.25*h+.16)),dx=v.lado?(P.p[0]>8?-1:1):s*(v.costas?-1:1);c.linha(p[0]+dx*2,p[1]-3,q[0]+dx*4,q[1]-4,cor[3])}
 });
}

/* Máscara: caveira de cervo com a galhada. Os olhos acesos são os dela, lá dentro. */
function mascara(fila,v,S,o,H,th){
 const [x,y]=S(H).map(R),q=o.boca,br=o.brilho,sg=v.costas?-1:1,zb=v.lado?17:26*sg,olhos=[];let boca=[x,y];
 const olho=(c,a,b,g=1)=>{a=R(a);b=R(b);if(o.morta||br<=0)return;if(g>1){c.caixa(a-1,b-1,3,3,C.olho[1]);c.ponto(a-1,b-1,C.olho[0]);c.ponto(a+1,b+1,C.olho[0]);c.caixa(a-(br>1?1:0),b,br>1?2:1,1,C.olho[2]);if(br>1)c.ponto(a,b-1,C.olho[2])}else{c.ponto(a,b,C.olho[br>.7?1:0]);if(br>1)c.ponto(a+1,b,C.olho[2])}};
 const galho=(c,P,cs,cl=0)=>{for(const l of P)c.tubo(l,volume(cs,{claro:cl,grao:.1}))};
 const cai=(o.chifre||0);
 if(v.lado){
  const ca=cos(th),sa=sin(th),W=(a,b)=>[x-(a*ca-b*sa),y-(a*sa+b*ca)];
  const chifre=(dx,dy,cs,cl)=>c=>{const T=(a,b)=>W(a+dx,b+dy);galho(c,[
   [[...T(-3,6),2],[...T(-8,13),1.8],[...T(-9,20),1.5],[...T(-5,27),1.1],[...T(1,31),.5]],
   [[...T(-6.6,11),1.4],[...T(-1,16),1],[...T(5,18),.4]],[[...T(-9,18),1.3],[...T(-15,22),.9],[...T(-17,27),.4]],[[...T(-6.6,24.6),1.1],[...T(-11,29),.8],[...T(-11,34),.4]]],cs,cl)};
  fila.poe(-3,chifre(4.4,1.8,C.ossoLonge,-.04));
  // Palpos e presas por baixo do focinho.
  fila.poe(zb-1.6,c=>{const m=o.palpo;c.tubo([[...W(2,-5),2.2],[...W(9+m*.4,-7+m*.5),1.9],[...W(13+m,-14+m*.4),1]],pelo(-.05,C.longe))});
  fila.poe(zb-1,c=>{for(const [d,cs] of [[2.4,C.longe],[0,C.pelo]]){c.tubo([[...W(4+d,-4),3.1],[...W(7+d+q*2,-9-q*1.4),2.7]],pelo(-.03,cs));c.tubo([[...W(7+d+q*2.4,-10-q*1.6),1.5],[...W(9.5+d+q*3.6,-14-q*1.2),1],[...W(7.6+d+q*4.2,-18-q*.6),.35]],volume(C.quit,{claro:.12}))}const p=W(8+q*4.2,-17-q*.6);c.ponto(p[0],p[1],C.veneno[2]);boca=W(11,-9)});
  fila.poe(zb,c=>{
   const cr=volume(C.osso,{claro:.06,grao:.1});
   c.tubo([[...W(1,1),6],[...W(9,-2.4),4.2],[...W(17,-6),2.7],[...W(20,-7.4),1.9]],cr);c.bola(...W(-.6,2.6),7.2,6.2,cr);
   c.tubo([[...W(-3,-2.4),2.6],[...W(3,-4.4),2]],volume(C.osso,{claro:-.12}));
  });
  fila.poe(zb+.2,c=>{
   const e=W(3.6,.6).map(R);c.bola(e[0],e[1],3,2.8,()=>'#1a0f1f');c.ponto(e[0]-3,e[1]-2,C.osso[4]);
   if(o.morta){c.linha(e[0]-1,e[1]-1,e[0]+1,e[1]+1,C.osso[1])}else olho(c,e[0],e[1],2);
   olhos.push(e);
   const n=W(17.6,-5).map(R);c.caixa(n[0]-1,n[1],3,2,'#2a1b2b');c.ponto(n[0]-2,n[1]+1,'#2a1b2b');
   c.traco([...W(8,.8),...W(12,-2.4),...W(15,-3)].map(R),C.osso[2]);c.traco([...W(-3,8),...W(-1.4,5),...W(-3,3.4),...W(-1,1)].map(R),C.osso[1]);
   for(let k=0;k<5;k++){const d=W(7+k*2.2,-6.6-k*.75).map(R);c.ponto(d[0],d[1],C.osso[4]);c.ponto(d[0],d[1]+1,C.osso[3])}
   // Os outros olhos dela, por cima da máscara.
   for(const [a,b] of [[-6,6.6],[-8.6,4.4]]){const p=W(a,b);olho(c,p[0],p[1])}
  },null);
  fila.poe(zb+.4,chifre(0,0,C.osso,.02));
  fila.poe(zb+.5,c=>{for(const [a,b,l] of [[-11,19,6],[-8,12,5],[-9,28,4]]){const p=W(a,b).map(R),w=R((o.b||0)*.3);for(let k=0;k<l;k++)c.ponto(p[0]+(k>l/2?w:0),p[1]+1+k,C.musgo[k<2?2:k<4?1:0]);c.ponto(p[0]+1,p[1]+2,C.musgo[1])}},null);
  return {olhos,boca};
 }
 const k=th*7,abre=v.costas?1:1;
 const chifres=c=>{for(const s of [-1,1]){const T=(a,b)=>[x+s*a*abre,y+b-k*.35];galho(c,[
  [[...T(4.4,-6),2],[...T(9,-11),1.9],[...T(14.5,-17),1.6],[...T(16,-24),1.2],[...T(13.4,-31),.5]],
  [[...T(8,-10),1.4],[...T(8.4,-16),1],[...T(6.4,-21),.4]],[[...T(14,-16),1.3],[...T(20,-18.6),.9],[...T(23.4,-23),.4]],[[...T(16,-23),1.1],[...T(20.6,-27),.8],[...T(21.4,-32),.4]]],v.costas?C.ossoLonge:C.osso,s<0?.06:-.04)}};
 fila.poe(v.costas?zb-1:zb-.8,chifres);
 fila.poe(v.costas?zb-.9:zb-.7,c=>{for(const s of [-1,1])for(const [a,b,l] of [[18,-17,6],[11,-12,5]]){const px=R(x+s*a),py=R(y+b-k*.35);for(let j=0;j<l;j++)c.ponto(px,py+1+j,C.musgo[j<2?2:j<4?1:0])}},null);
 if(v.costas){fila.poe(zb,c=>c.bola(x,y-1,8,7,volume(C.osso,{claro:-.16})));return {olhos,boca}}
 fila.poe(zb-.6,c=>{for(const s of [-1,1]){const m=o.palpo*s*.6;c.tubo([[x+s*6,y+4,2.2],[x+s*(11+m),y+8-k*.4,1.9],[x+s*(10+m),y+16-k*.4,1]],pelo(-.05,C.longe))}});
 fila.poe(zb-.4,c=>{for(const s of [-1,1]){c.tubo([[x+s*3,y+7-k*.6,3.1],[x+s*(4+q*2),y+13-k*.8,2.8]],pelo(s<0?.02:-.06));c.tubo([[x+s*(4+q*2.4),y+14-k*.8,1.5],[x+s*(4.4+q*3.4),y+18-k*.8,1.1],[x+s*(1.6+q*3),y+21.6-k*.8,.35]],volume(C.quit,{claro:.12}));c.ponto(x+s*(1.6+q*3),y+21-k*.8,C.veneno[2])}
  if(q>.6)c.bola(x,y+13-k*.7,2.4,2.6*q,()=>C.boca[q>1?1:0])});
 boca=[x,y+14-k*.7];
 fila.poe(zb,c=>{
  const cr=volume(C.osso,{claro:.05,grao:.1});
  c.tubo([[x,y,6.4],[x,y+6-k*.6,4.3],[x,y+11-k*.9,3.3]],cr);c.bola(x,y-2-k*.2,8,6.2,cr);
  for(const s of [-1,1])c.tubo([[x+s*6.4,y,2.4],[x+s*4.6,y+4.6-k*.4,1.8]],volume(C.osso,{claro:s<0?.02:-.14}));
 });
 fila.poe(zb+.2,c=>{
  for(const s of [-1,1]){const a=R(x+s*4),b=R(y+.4-k*.3);c.bola(a,b,2.7,2.5,()=>'#1a0f1f');if(o.morta)c.linha(a-1,b-1,a+1,b+1,C.osso[1]);else olho(c,a,b,2);olhos.push([a,b]);
   c.caixa(R(x+s*1.6)-(s<0?1:0),R(y+9-k*.8),2,3,'#2a1b2b');for(const [d,e] of [[2,-8.6],[5.4,-7.6]])olho(c,x+s*d,y+e-k*.3)}
  c.linha(x,R(y+4-k*.5),x,R(y+8-k*.7),C.osso[2]);c.traco([x+2,y-8,x+3,y-5,x+1,y-3,x+2,y-1].map(R),C.osso[1]);
  for(let j=-2;j<=2;j++)c.ponto(R(x+j*1.3),R(y+14.4-k),C.osso[4]);
 },null);
 return {olhos,boca};
}

function quadro_(dir,est,i){
 const t=new Tela(LARG,ALT),v=vista(dir,CX,PE,.46),o=pose(est,i),fila=new Fila(t,v),S=v.p,sg=v.costas?-1:1;
 const ci=cos(o.inc),si=sin(o.inc),G=20,corpo=(f,l,u)=>[f*ci-(u-G)*si+o.f+o.treme,l+o.l,G+o.b+f*si+(u-G)*ci];
 const M=corpo(8,0,21),A=corpo(-18,0,25+o.abd),H=soma(corpo(v.lado?24:22,0,v.lado?27:25),o.cab),inch=o.inchado||0;
 for(let n=0;n<4;n++)for(const s of [-1,1])perna(fila,v,S,o,n,s,corpo(PERNAS[n].q[0],s*PERNAS[n].q[1],18));
 // Abdome, com franja de pelo em volta.
 const [ax,ay]=S(A),rx=v.lado?19+inch*1.5:16.5+inch*1.5,ry=v.lado?14.5+inch:15+inch,za=v.lado?0:-18*sg,gi=v.lado?-(o.inc+(o.abd||0)*.03)-.1:0;
 fila.poe(za-.2,c=>{for(let j=0;j<26;j++){const q=j/26*PI*2+.2,l=1.6+((j*7)%5)*.7;if(v.lado&&cos(q)<-.6)continue;const u=[ax+cos(q)*rx*.86,ay+sin(q)*ry*.86],w=[ax+cos(q)*(rx+l),ay+sin(q)*(ry+l*.8)+(sin(q)>0?1:0)];mecha(c,u,w,2.2,pelo(-.08,sin(q)<-.2?C.pelo:C.longe))}});
 fila.poe(za,c=>c.bola(ax,ay,rx,ry,desenho(v,o),{giro:gi}));
 fila.poe(za+(v.costas?.3:-.3),c=>{const b=S(corpo(-37,0,21+o.abd*1.4));for(const s of [-1,1])c.tubo([[b[0]+(v.lado?6:s*2.4),b[1]+(v.lado?s:-3),2.4],[b[0]+(v.lado?-1:s*2.8),b[1]+(v.lado?s*1.6:2),1.2]],volume(C.quit,{claro:.1}))});
 // Flechas cravadas: quem tentou caçá-la deixou lembrança.
 for(const [f,l,u,df,dl,du,cor] of [[-14,-5,37,-6,-4,14,'#d6474f'],[-23,3,37,-11,3,11,'#5fb4e8'],[-28,-7,31,-13,-5,6,'#f1ead0']]){
  const p=corpo(f,l,u+o.abd),q=corpo(f+df,l+dl,u+du+o.abd),z=v.lado?l<0?1:-.5:za+.6*(v.costas?1:-1)+(v.costas?0:.2);
  fila.poe(z+.4,c=>{const a=S(p).map(R),b=S(q).map(R);c.linha(...a,...b,'#8a5b34');c.linha(a[0],a[1]-1,b[0],b[1]-1,'#c18a52');const d=[b[0]-a[0],b[1]-a[1]],m=hypot(...d)||1;for(const s of [-1,1])for(let k=0;k<3;k++){const X=b[0]-d[0]/m*k*1.4,Y=b[1]-d[1]/m*k*1.4;c.ponto(X-d[1]/m*s*1.6,Y+d[0]/m*s*1.6,cor);c.ponto(X-d[1]/m*s*2.4-d[0]/m,Y+d[0]/m*s*2.4-d[1]/m,cor)}});
 }
 // Troféu: um casulo pendurado do lado, com uma caveirinha à mostra.
 {const p=S(corpo(-24,-13,22+o.abd)),q=(()=>{const k=corpo(-26,-16,9+o.abd*.6);return S([k[0],k[1],max(15.5,k[2])])})();fila.poe(v.lado?13.5:za+(v.costas?1.2:-1.2),c=>{c.linha(...p.map(R),...q.map(R),C.seda[2]);c.bola(q[0],q[1]+3,4,6.6,(x,y,nx,ny)=>((R(y+x*.5)%3)===0?C.seda[0]:volume(C.seda,{claro:.06})(x,y,nx,ny)));const a=R(q[0]),b=R(q[1]+9);c.caixa(a-1,b,3,3,'#5a3520');c.caixa(a-1,b,3,1,'#9a6236');c.caixa(a-3,b+3,5,2,'#472718');c.caixa(a-3,b+3,3,1,'#7a4a2a')})}
 // Cabeça-tórax, com a sela escura.
 const [mx,my]=S(M);
 fila.poe(v.lado?3:9*sg,c=>{c.bola(mx,my,v.lado?12.5:10.5,v.lado?9:8.6,(x,y,nx,ny)=>{const raio=abs(sin((Math.atan2(ny,nx))*4))>.93;return (ny<-.1?(raio?pelo(.05):pelo(.06,C.quit)):pelo(-.1))(x,y,nx,ny)},{giro:v.lado?-o.inc:0});for(let j=0;j<5;j++){const q=PI+.5+j*.5,u=[mx+cos(q)*8,my+sin(q)*6],w=[mx+cos(q)*11.4,my+sin(q)*(9.4+j%2)];mecha(c,u,w,2,pelo(-.02))}});
 const th=o.th+o.inc*.45,{olhos,boca}=mascara(fila,v,S,o,H,th);
 // Fio de seda na mão das pernas de trás (tecendo) ou das lanças (laço).
 if(o.fio)fila.poe(v.lado?14:za*1.05,c=>{const b=S(corpo(-37,0,21+o.abd*1.4));for(const s of [-1,1]){const P=PERNAS[3],e=S([P.p[0]+o.p4[0]+o.as4[0]*s,s*(P.p[1]+o.p4[1]),o.p4[2]+o.as4[2]*s]);c.linha(...b.map(R),...e.map(R),C.seda[3]);c.linha(b[0],b[1]+1,e[0],e[1]+1,C.seda[1]);c.linha(...e.map(R),R(e[0]+(v.lado?9:s*5)),R(e[1]+12),C.seda[2])}},null);
 if(o.laco)fila.poe(v.lado?15:30*sg,c=>{const P=PERNAS[0],m=v.lado?S([P.p[0]+o.p1[0]-2,0,o.p1[2]+9]):[CX,S([24,0,o.p1[2]+34])[1]],g=o.laco*1.4;for(let k=0;k<26;k++){const q=k/26*PI*2,r=9+sin(q*2+g)*1.4,X=m[0]+cos(q+g)*r,Y=m[1]+sin(q+g)*r*.42-4;c.ponto(X,Y+1,C.seda[0]);c.ponto(X,Y,C.seda[k%5?3:2])}for(const s of [-1,1]){const e=v.lado?S([P.p[0]+o.p1[0]+(s<0?5:-5),s*(P.p[1]+o.p1[1]),o.p1[2]+(s<0?-7:5)]):S([P.p[0]+o.p1[0]-26,s*(P.p[1]+o.p1[1]+8),o.p1[2]+7]);c.linha(...e.map(R),R(m[0]+s*8),R(m[1]-4),C.seda[2])}},null);
 fila.pinta();
 if(o.enrolada)for(const [a,b,c2,d] of [[-34,-6,30,-24],[-30,-26,34,-8],[-22,-36,26,2],[-38,-14,20,-34]]){for(let k=0;k<=30;k++){const u=k/30,X=CX+a+(c2-a)*u,Y=PE-8+b+(d-b)*u+sin(u*PI)*5;if(!t.cheio(X,Y))continue;t.ponto(X,Y,C.seda[3]);t.ponto(X,Y+1,C.seda[1])}}
 if(o.baba&&boca)for(let k=0;k<3;k++)t.ponto(R(boca[0])+(k%2),R(boca[1])+2+k*2,C.veneno[k%2+1]);
 if(o.risco){ // o corte das duas lanças descendo
  const cs=['#5d3a2a','#d9a86c','#fff0c4','#ffffff'];for(const s of [-1,1]){const l=[];for(let k=0;k<=8;k++){const u=k/8,q=[46+18*sin(u*PI)+6*u,s*(26-18*u),58*(1-u)+1],w=sin(u*PI*.94+.1);l.push([S(q),S(soma(q,[-9*w,-s*2*w,-3*w]))])}B.rastro(t,l,o.risco>.7?cs:cs.slice(0,2))}
 }
 t.olhos=olhos;t.pontos={boca,ponta:S([PERNAS[0].p[0]+o.p1[0],0,o.p1[2]+4])};return t;
}
const quadro=cabe(quadro_);
/* Só a caveira de cervo, sem presas nem corpo: rola pelo chão na queda dela. */
function caveira(olhos){
 const t=new Tela(LARG,ALT),v=vista('south',CX,PE,.46),fila=new Fila(t,v);mascara(fila,v,()=>[CX,60],{...base,boca:0,brilho:olhos,morta:olhos<=0},zero,0);fila.pinta();
 const q=new Tela(LARG,ALT);for(let y=0;y<ALT;y++)for(let x=0;x<LARG;x++)if(t.cheio(x,y)&&(y<66||abs(x-CX)<=5&&y<76)){const k=(y*LARG+x)*4;if(t.d[k]-t.d[k+2]<62||t.d[k+1]>t.d[k])q.ponto(x,y,[t.d[k],t.d[k+1],t.d[k+2],255])}
 return q;
}
module.exports={LARG,ALT,CX,PE,RITMO,C,quadro,quadro_,pose,caveira};
