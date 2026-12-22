/* A Hidra dos Afogados em pixel: cabeça de perfil, cabeça do rei de frente, pescoço e peles.
   A abertura do capítulo VI e a luta usam este mesmo desenho, cada uma no seu tamanho.
   `o` é o pincel: {x,y} do centro, k escala, s lado (+1 olha para a direita), a inclinação
   em radianos (positiva abaixa o focinho) e kx encurta o perfil para a vista de três quartos. */
const {TRAMA}=require('./escultor.cjs');
const {clamp}=require('./pintor.cjs');
const {floor:F,round:R,sqrt,sin,cos,hypot,min,max,abs}=Math;
const TINTA='#040914',norma=v=>{const n=hypot(...v);return v.map(k=>k/n)};
const trama=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)];

const PELES={
 noite:{corpo:['#050d18','#091b29','#0f2f3e','#184d57','#2b7673','#58a893','#a5dfbb','#eafff0'],ventre:['#16232d','#33454a','#5f7268','#97a381','#d3cf9a','#f8f2c8'],fino:['#1d0713','#430f1f','#7d1f2b','#c4452f','#f28a3f','#ffd083'],chifre:['#231a1c','#5a4030','#9c7440','#dcb05a','#ffe9a6'],osso:['#4b5a58','#a9b39a','#f0eccb','#fffdf0'],boca:['#14040c','#3d0a18','#7a1a2a','#c23b45','#f2787a'],halo:1},
 // Peles da luta: o rei é azul-petróleo com chifre de ouro; as menores, verdes com chifre de osso.
 rei:{corpo:['#06121f','#0c2638','#144152','#1f646c','#34908a','#69c0a8','#b6ebc8','#f2fff2'],ventre:['#2b2a2c','#5a4f42','#8f7c56','#c4aa6b','#ecd796','#fff6cf'],fino:['#2a0812','#5c1120','#a02a2c','#dd5230','#ff9a45','#ffd88f'],chifre:['#2e1c16','#74501f','#c08a2e','#f3c653','#fff0b0'],osso:['#5d665c','#bcc0a4','#f7f2d2','#ffffff'],boca:['#19040e','#4a0c1c','#8f2031','#d5474f','#ff8b86'],halo:1.15},
 lateral:{corpo:['#07140f','#0f2b1c','#1b4a2c','#2f713b','#55a04e','#8fcb70','#ccf0a0','#f6ffe0'],ventre:['#2c2a24','#5b5240','#91825a','#c3b377','#e8dfa4','#fdf8d4'],fino:['#1d0c26','#46173f','#8a2a4e','#d0514a','#f59a58','#ffdca0'],chifre:['#38322f','#7d7263','#b8ab8f','#e6dcc0','#fffbea'],osso:['#5d665c','#bcc0a4','#f7f2d2','#ffffff'],boca:['#19040e','#4a0c1c','#8f2031','#d5474f','#ff8b86'],halo:1},
 raio:{corpo:['#081a2c','#113a52','#1d6074','#33908f','#6cc8b4','#b4f2d8','#ecfff6','#ffffff'],ventre:['#2a3f4c','#5e757a','#98aa9c','#d2d8b4','#f8f5d6','#ffffff'],fino:['#3a0f20','#7a1f30','#c4413a','#f58048','#ffc174','#fff0c4'],chifre:['#43342f','#8b6b45','#d0a75c','#ffe29a','#fffbe0'],osso:['#76908c','#d6decb','#ffffff','#ffffff'],boca:['#220814','#5a1222','#a42b3a','#e85a5e','#ffa3a0'],halo:1.7}
};
/* Volume com luz de lado, contraluz da lua na borda e escamas em fileiras. */
function couro(t,rampa,luz,{escama=1,halo=1,tom=0}={}){
 const l=norma(luz);
 return (x,y,nx,ny,s,lado)=>{
  const nz=sqrt(max(0,1-nx*nx-ny*ny)),d=nx*l[0]+ny*l[1]+nz*l[2],borda=clamp((hypot(nx,ny)-.74)/.26)*clamp((nx*l[0]+ny*l[1])*1.5+.1);
  let v=.27+max(0,d)*.4+borda*.4*halo+tom;
  if(escama){const j=F(y/3),i=(x+(j&1)*2.5)%5,q=y-j*3;v+=(i<1||q<.9&&i>3.2?-.1:i>1.6&&i<3.4&&q<1.6?.075:0)*escama}
  return rampa[clamp(F((v+trama(x,y)*.09)*rampa.length),0,rampa.length-1)];
 };
}
const mira=(o,x,y)=>{const a=o.a||0,u=x*(o.kx||1);return [o.x+(u*cos(a)-y*sin(a))*o.k*o.s,o.y+(u*sin(a)+y*cos(a))*o.k]};
const pts=(o,p)=>p.flatMap((v,i)=>i&1?[]:mira(o,v,p[i+1]));
/* Membrana em leque: ossos claros e couro fino entre eles. */
function barbatana(t,o,x,y,raios,cs){
 const [cx,cy]=mira(o,x,y),pt=raios.map(([a,r])=>mira(o,x+cos(a)*r,y+sin(a)*r));
 t.peca(TINTA,q=>{for(let i=1;i<pt.length;i++){const [a,b]=pt[i-1],[c,d]=pt[i],mx=cx+((a+c)/2-cx)*.78,my=cy+((b+d)/2-cy)*.78;
  for(const tri of [[cx,cy,a,b,mx,my],[cx,cy,mx,my,c,d]])q.poli(tri,(X,Y)=>{const f=hypot(X-cx,Y-cy)/(max(...raios.map(r=>r[1]))*o.k);return cs[clamp(F(.9+f*3.1+trama(X,Y)*.9),0,4)]})}});
 for(const [a,b] of pt){t.linha(cx,cy,a,b,cs[4]);t.ponto(a,b,cs[5])}
}
function chifre(t,o,p,cs){t.peca(TINTA,q=>q.tubo(p.map(([x,y,r])=>[...mira(o,x,y),r*o.k]),(x,y,nx,ny,s)=>cs[clamp(F((.5-ny*.32+nx*o.s*.12-(F(s/(4.2*o.k))%2?.12:0)+trama(x,y)*.1)*5),0,4)]))}
function dente(t,o,x,y,h,w,cs,sobe=0){const a=mira(o,x-w,y),b=mira(o,x+w,y),c=mira(o,x+w*.2,y+(sobe?-h:h));t.peca(TINTA,q=>{q.poli([...a,...b,...c],(X)=>(X-c[0])*o.s<0?cs[3]:cs[2]);q.linha(...mira(o,x,y),...c,cs[3])})}

/* Pescoço em S: ventre em placas de um lado, escamas e crista do outro. */
function pescoco(t,o,p,P,luz,{ventre=1,crista=1,fr=false}={}){
 const n=46,curva=[];
 for(let i=0;i<=n;i++){ // Catmull-Rom pelos pontos de controle
  const u=i/n*(p.length-1),j=min(p.length-2,F(u)),f=u-j,q=[p[max(0,j-1)],p[j],p[j+1],p[min(p.length-1,j+2)]];
  curva.push([0,1,2].map(e=>.5*(2*q[1][e]+(q[2][e]-q[0][e])*f+(2*q[0][e]-5*q[1][e]+4*q[2][e]-q[3][e])*f*f+(3*q[1][e]-q[0][e]-3*q[2][e]+q[3][e])*f**3)));
 }
 if(crista)for(let i=3;i<n-1;i+=3){
  const [x,y,r]=curva[i],[a,b]=curva[i+1],dx=a-x,dy=b-y,l=hypot(dx,dy)||1,nx=dy/l*crista,ny=-dx/l*crista,h=r*(.62+.4*sin(i*.55+1)**2)+3,[c,d]=curva[min(n,i+3)];
  t.peca(TINTA,q=>q.poli([x+nx*r*.7,y+ny*r*.7,x+nx*(r+h)-dx/l*h*.55,y+ny*(r+h)-dy/l*h*.55,c+nx*r*.7,d+ny*r*.7],(X,Y)=>P.fino[clamp(F(1.2+hypot(X-x-nx*r,Y-y-ny*r)/h*3.4+trama(X,Y)),0,5)]));
 }
 const pele=couro(t,P.corpo,luz,{halo:P.halo}),frente=couro(t,P.ventre,luz,{escama:0,halo:P.halo*.6,tom:.12});
 t.peca(TINTA,q=>q.tubo(curva,(x,y,nx,ny,s,lado)=>{
  const v=fr?abs(lado)<.52?1-abs(lado):-1:lado*ventre;
  if(fr?v>0:v>.3){ // placas do ventre: linha escura, lábio claro
   const a=(s+(fr?(1-v)*7:v*5))%8;if(a<1.1)return P.ventre[0];
   const c=frente(x,y,nx,ny);return a<2.3?P.ventre[min(5,P.ventre.indexOf(c)+1)]:c;
  }
  if(fr?abs(lado)<.6:v>.2)return P.corpo[1];
  return pele(x,y,nx,ny,s,lado);
 }));
 return curva;
}
/* Tonta, o olho vira um xis; com dor, uma linha apertada. */
function olhoFechado(t,o,x,y){
 const [a,b]=mira(o,x,y).map(R);t.caixa(a-3,b-2,7,5,TINTA);
 if(o.olho==='xis'){t.linha(a-2,b-2,a+2,b+2,'#ffe27a');t.linha(a-2,b+2,a+2,b-2,'#ffe27a')}
 else{t.linha(a-3,b-1,a,b+1,'#ffb52e');t.linha(a,b+1,a+3,b-1,'#ffb52e')}
}
/* Cabeça de perfil olhando para +x. `ab` abre a boca de 0 a 1. */
function cabecaPerfil(t,o,P,luz,ab){
 const g=ab*.62,sobe=ab*.2,cor=couro(t,P.corpo,[luz[0],luz[1],luz[2]],{halo:P.halo});
 const J=[2,9],gira=(x,y,a)=>[J[0]+(x-J[0])*cos(a)-(y-J[1])*sin(a),J[1]+(x-J[0])*sin(a)+(y-J[1])*cos(a)];
 const mb=(x,y,r)=>{const [a,b]=gira(x,y,g);return [...mira(o,a,b),r*o.k]},mx=(x,y,r)=>{const [a,b]=gira(x,y,-sobe);return [...mira(o,a,b),(r||0)*o.k]};
 const cima=(x,y)=>gira(x,y,-sobe),baixo=(x,y)=>gira(x,y,g);
 barbatana(t,o,-6,6,[[2.05,24],[2.45,31],[2.85,35],[3.25,35],[3.65,30],[4.05,22]],P.fino);
 chifre(t,o,o.curto?[[-4,-13,4.6],[-16,-20,3.6],[-28,-21,2.2],[-37,-17,.8]]:[[-4,-14,5],[-20,-25,4.2],[-37,-30,3.2],[-53,-27,2.1],[-64,-19,.8]],P.chifre);
 // Interior da boca, língua e queixo.
 if(ab>.1){const a=cima(66,8),b=baixo(62,18),c=cima(6,4);t.poli([...mira(o,...c),...mira(o,...a),...mira(o,...b),...mira(o,...baixo(4,18))],(x,y)=>P.boca[clamp(F(.3+abs(x-o.x)/(66*o.k)*2.6+trama(x,y)*.6),0,2)]);
  t.peca(P.boca[0],q=>q.tubo([mb(8,15,3.6),mb(28,13,4),mb(44,9-ab*3,3),mb(56,5-ab*7,1.4)],(x,y,nx,ny)=>P.boca[clamp(F(3.6-ny*1.2),2,4)]))}
 for(const [x,h] of [[62,8],[54,5],[45,6],[36,4],[27,5]]){const [a,b]=baixo(x,14.5);if(ab>.05)dente(t,o,a,b,h*(.6+ab*.4),1.7,P.osso,1)}
 t.peca(TINTA,q=>{q.tubo([mb(0,15,9),mb(18,20,7.6),mb(38,20.5,5.8),mb(55,19.5,4.8),mb(66,17.5,3.4)],cor);
  q.tubo([mb(4,23,3.4),mb(24,25.4,2.8),mb(46,24,2)],couro(t,P.ventre,luz,{escama:0,halo:.6,tom:.1}))});
 for(const [x,l,q] of [[50,12,.2],[38,10,-.1],[62,9,.4]]){const [a,b]=baixo(x,23);chifre(t,o,[[a,b,1.6],[a-3+q*4,b+l*.6,1.1],[a-7,b+l,.4]],P.fino.slice(1))}
 // Crânio, arcada e focinho.
 t.peca(TINTA,q=>{
  q.tubo([mx(-6,2,17),mx(10,-3,17.5),mx(24,-3,14)],cor);
  q.tubo([mx(18,-4,13.5),mx(36,-1,10.4),mx(52,1.6,8.6),mx(66,3,7.4),mx(71,3.6,6.4)],cor);
  q.tubo([mx(64,-3,4.6),mx(71,-2,4.2)],cor);
 });
 // Músculo da mandíbula e lábio.
 t.peca(null,q=>q.bola(...mira(o,1,9),10*o.k,8*o.k,couro(t,P.corpo,luz,{halo:.2,tom:.03})));
 const lab=[8,12,22,11,36,10,50,11,62,11,72,8].reduce((a,v,i,l)=>i&1?a:[...a,...mira(o,...cima(v,l[i+1]))],[]);t.traco(lab,TINTA,max(1,R(o.k)));t.traco(lab.map((v,i)=>i&1?v-1:v),P.corpo[4]);
 for(const [x,h] of [[70,8],[63,5],[56,10],[48,5],[40,7],[32,4],[24,5]]){const [a,b]=cima(x,10.6);dente(t,o,a,b,h*(.7+ab*.3),2,P.osso)}
 // Escudos do focinho e crista da cabeça.
 for(let i=0;i<5;i++){const [a,b]=cima(30+i*8.6,[-13,-10,-7.6,-5.6,-4.2][i]);t.peca(TINTA,q=>q.poli([...mira(o,a-4,b+3),...mira(o,a-2.5,b-4.6+i*.5),...mira(o,a+4.6,b+2.6)],(X,Y)=>P.corpo[Y<mira(o,a,b)[1]-1?6:4]))}
 for(let i=0;i<6;i++){const [a,b]=cima([20,12,4,-4,-12,-19][i],[-15,-18.6,-19.4,-18.4,-14,-8][i]),h=[8,12,16,17,15,11][i];t.peca(TINTA,q=>q.poli([...mira(o,a+5,b+4),...mira(o,a-h*.62,b-h),...mira(o,a-5,b+5)],(X,Y)=>P.fino[clamp(F(1+(mira(o,a,b+4)[1]-Y)/(h*o.k)*3.7+trama(X,Y)),0,5)]))}
 chifre(t,o,o.curto?[[...cima(3,-13),4.8],[-9,-25,3.8],[-22,-31,2.4],[-34,-30,.8]]:[[...cima(2,-13),4.4],[-14,-31,3.8],[-31,-41,2.9],[-48,-42,1.9],[-61,-36,.8]],P.chifre);
 // Olho em brasa sob a arcada pesada.
 const [ex,ey]=cima(24,-6.4);
 if(!o.olho){t.peca(TINTA,q=>q.poli([...mira(o,ex-6,ey-1),...mira(o,ex+1,ey-4.4),...mira(o,ex+6.6,ey+.6),...mira(o,ex,ey+3.2)],(X,Y)=>Y<mira(o,ex,ey)[1]?'#fff3a4':'#ffb02e'));
 {const [a,b]=mira(o,ex+1.4,ey-.4);t.caixa(R(a-.4*o.k),R(b-2.4*o.k),max(1,R(1.2*o.k)),max(2,R(4.6*o.k)),'#2a0610')}}
 t.peca(TINTA,q=>q.tubo([[...mira(o,...cima(13,-14)),3.6*o.k],[...mira(o,...cima(24,-12.4)),3.4*o.k],[...mira(o,...cima(35,-6)),1.5*o.k]],couro(t,P.corpo,luz,{halo:P.halo,tom:.14,escama:.4})));
 if(o.olho)olhoFechado(t,o,ex+1,ey+1);
 {const [a,b]=mira(o,...cima(71,-3));t.peca(null,q=>q.bola(a,b,1.9*o.k,1.3*o.k,()=>TINTA))}
 return mira(o,ex,ey);
}
/* Rei de frente, curvado sobre o navio. */
function cabecaRei(t,o,P,luz,ab){
 const cor=couro(t,P.corpo,luz,{halo:P.halo}),L=(x,y,r)=>[...mira(o,x,y),r*o.k],qy=33+ab*20;
 for(const s of [-1,1]){const q={...o,s};
  barbatana(t,q,19,-2,[[-1.15,30],[-.75,40],[-.34,46],[.06,45],[.44,38],[.82,27]],P.fino);
  chifre(t,q,o.curto?[[11,-24,6.4],[22,-34,5],[31,-44,3.2],[34,-56,1]]:[[10,-25,7],[23,-36,6],[37,-43,4.8],[50,-53,3.5],[55,-68,2.2],[51,-80,.8]],P.chifre);
  if(!o.curto)chifre(t,q,[[20,-17,4],[33,-22,3.2],[44,-29,2],[49,-38,.7]],P.chifre);
 }
 // Queixo e garganta.
 t.peca(TINTA,q=>{q.tubo([L(-13,12,8),L(-9,qy,6.4)],cor);q.tubo([L(13,12,8),L(9,qy,6.4)],cor);q.bola(...mira(o,0,qy+2),11.5*o.k,7*o.k,cor);q.bola(...mira(o,0,qy+5),7.5*o.k,3.6*o.k,couro(t,P.ventre,luz,{escama:0,halo:.5,tom:.14}))});
 if(ab>.08){
  t.peca(TINTA,q=>q.poli([...mira(o,-11,26),...mira(o,11,26),...mira(o,9.5,qy),...mira(o,5,qy+2.6),...mira(o,-5,qy+2.6),...mira(o,-9.5,qy)],(x,y)=>P.boca[clamp(F((y-mira(o,0,26)[1])/((qy-24)*o.k)*2.4+trama(x,y)*.5),0,2)]));
  t.peca(P.boca[0],q=>q.tubo([L(0,qy-6*ab-2,3.6),L(0,qy,3.8),L(0,qy+3+ab*2,2.4)],(x,y,nx)=>P.boca[clamp(F(3.7-abs(nx)*1.4),2,4)]));
  for(const [x,h] of [[-8,8],[-4,4.4],[4,4.4],[8,8]])dente(t,o,x,qy+1,h*(.5+ab*.6),1.7,P.osso,1);
 }
 for(const s of [-1,0,1])chifre(t,o,[[s*7,qy+7,1.7],[s*9,qy+13,1.1],[s*8,qy+19-abs(s)*3,.4]],P.fino.slice(1));
 // Crânio largo, maçãs do rosto e focinho que vem para a frente.
 t.peca(TINTA,q=>{
  for(const s of [-1,1])q.bola(...mira(o,s*17,-2),11.5*o.k,11*o.k,cor);
  q.tubo([L(0,-22,16),L(0,-10,20),L(0,2,16)],cor);
 });
 t.peca(P.corpo[0],q=>{q.tubo([L(0,-4,12.4),L(0,12,11),L(0,22,12)],couro(t,P.corpo,luz,{halo:P.halo*.5,tom:.05}));for(const s of [-1,1])q.bola(...mira(o,s*7.6,22),6.6*o.k,6*o.k,couro(t,P.corpo,luz,{halo:.5,tom:.06}))});
 for(const s of [-1,1]){const q={...o,s};
  t.peca(TINTA,g=>g.poli([...mira(q,4.5,19),...mira(q,9,17),...mira(q,10,20),...mira(q,6,21.6)],()=>'#02050b'));t.linha(...mira(q,4.4,17.6),...mira(q,9.6,15.6),P.corpo[6]);
  // Olho: fenda em brasa puxada para cima.
  if(!o.olho){t.peca(TINTA,g=>g.poli([...mira(q,6.4,1.6),...mira(q,11,-3.6),...mira(q,20,-7.4),...mira(q,18,-1),...mira(q,11,2.6)],(X,Y)=>Y<mira(q,0,-2.4)[1]?'#fff3a4':'#ffa526'));
  {const [a,b]=mira(q,13.4,-2.2);t.caixa(R(a-.8*o.k),R(b-2.6*o.k),max(1,R(1.5*o.k)),max(2,R(4.8*o.k)),'#2a0610')}}
  // Arcada de osso e placas da testa.
  t.peca(TINTA,g=>g.tubo([L(s*4,-3,2.6),L(s*12,-8.4,4),L(s*22,-13,3.6),L(s*29,-19,1.4)],couro(t,P.corpo,luz,{halo:P.halo,tom:.16,escama:.3})));
  for(const [x,y,h] of [[24,4,7],[22,11,6],[18,17,5]])dente(t,q,x,y,h,2.2,P.chifre);
 }
 for(let i=0;i<6;i++){const y=-30+i*7.4,w=5.6-i*.42;t.peca(TINTA,q=>q.poli([...mira(o,-w,y),...mira(o,0,y-5.4),...mira(o,w,y),...mira(o,0,y+5.4)],(X,Y)=>P.corpo[Y<mira(o,0,y)[1]?(X<mira(o,0,0)[0]?7:6):4]))}
 for(let i=-2;i<=2;i++){const h=20-abs(i)*4.4,x=i*6.6;t.peca(TINTA,q=>q.poli([...mira(o,x-4,-34+abs(i)*2),...mira(o,x*1.35,-34-h+abs(i)*2),...mira(o,x+4,-34+abs(i)*2)],(X,Y)=>P.fino[clamp(F(1+(mira(o,0,-34)[1]-Y)/(h*o.k)*4+trama(X,Y)),0,5)]))}
 if(o.olho)for(const s of [-1,1])olhoFechado(t,{...o,s},13,-1);
 // Lábio e presas de cima.
 t.traco([-15,25,-9,28.6,0,27,9,28.6,15,25].reduce((a,v,i,l)=>i&1?a:[...a,...mira(o,v,l[i+1])],[]),TINTA,2);
 for(const [x,h] of [[-12.4,13],[-7.6,7],[-3,5],[3,5],[7.6,7],[12.4,13]])dente(t,o,x,27.4,h*(.62+ab*.38),2.1,P.osso);
 // Cicatriz de guerra sobre o olho direito.
 if(o.curto)return;
 t.linha(...mira(o,20,-22),...mira(o,12,8),P.corpo[0],2);t.linha(...mira(o,21,-22),...mira(o,13,8),P.corpo[6]);
}
/* De costas: nuca com a crista no meio, para quando o alvo está atrás dela. */
function cabecaCostas(t,o,P,luz,ab){
 const cor=couro(t,P.corpo,luz,{halo:P.halo}),L=(x,y,r)=>[...mira(o,x,y),r*o.k];
 // Focinho aparecendo por cima, porque ela olha para longe e um pouco para o alto.
 t.peca(TINTA,q=>{q.tubo([L(0,-14,13),L(0,-30-ab*4,10.5),L(0,-40-ab*7,9)],cor)});
 for(const s of [-1,1]){const q={...o,s};
  barbatana(t,q,17,2,[[-1.2,27],[-.78,37],[-.34,43],[.08,43],[.48,37],[.86,27]],P.fino);
 }
 t.peca(TINTA,q=>{for(const s of [-1,1])q.bola(...mira(o,s*15,0),12*o.k,12*o.k,cor);q.tubo([L(0,-14,17),L(0,-2,20),L(0,14,16.5)],cor)});
 for(const s of [-1,1]){const q={...o,s};
  chifre(t,q,o.curto?[[12,-14,6.4],[23,-22,5],[32,-33,3.2],[34,-46,1]]:[[11,-15,7],[24,-25,6],[38,-33,4.8],[50,-45,3.5],[54,-61,2.2],[49,-73,.8]],P.chifre);
  for(const [x,y] of [[13,-2],[15,9],[9,17]])t.peca(P.corpo[1],g=>g.poli([...mira(q,x-4,y),...mira(q,x,y-4),...mira(q,x+4,y),...mira(q,x,y+5)],(X,Y)=>P.corpo[Y<mira(q,x,y)[1]?5:3]));
 }
 for(let i=0;i<6;i++){const y=-22+i*8.4,h=13-abs(i-2)*1.6,w=4.6-abs(i-2)*.4;t.peca(TINTA,q=>q.poli([...mira(o,-w,y+3),...mira(o,0,y-h),...mira(o,w,y+3),...mira(o,0,y+6)],(X,Y)=>P.fino[clamp(F(1+(mira(o,0,y+4)[1]-Y)/(h*o.k)*3.6+(X<mira(o,0,0)[0]?.9:0)+trama(X,Y)*.6),0,5)]))}
}
module.exports={PELES,couro,mira,barbatana,chifre,dente,pescoco,cabecaPerfil,cabecaRei,cabecaCostas,trama,TINTA};
