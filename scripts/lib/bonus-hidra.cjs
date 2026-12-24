/* As animações dos Ecos da Hidra: as cabeças que brotam das costas do herói (Três Bocas), a maré que
   se levanta em volta dele (Maré Cheia) e o filhote que nasce no ombro (Cabeça Nova).
   As cabeças são a mesma escultura do chefe (hidra.cjs), menores e com outra pele. */
const H=require('./hidra.cjs'),{sorte,mist,um,serie,desfaz,curva,lasca}=require('./bonus-oficina.cjs');
const {sin,cos,PI,round:R,floor:F,min,max,abs,hypot,sqrt}=Math;
const LUZ=[-.5,-.7,.5],TINTA='#04121c';
const AGUA=['#0b2a4a','#114a76','#1b719f','#2f9fc6','#66cfe4','#b2f0f2','#f4ffff'];
const base=H.PELES.rei;
const PELE={
 filhote:{...base,corpo:['#062019','#0b3630','#125548','#1f7f68','#39ac88','#72d6a8','#bdf5cf','#f4fff2'],halo:1.2},
 agua:{corpo:['#0a2747','#10416d','#176191','#258ab4','#45b4d2','#86dce6','#c8f5f3','#ffffff'],ventre:['#2a6f96','#4fa6c4','#86d2de','#b9edee','#e2fbfa','#ffffff'],fino:['#103e68','#1b6592','#3594b8','#6cc5d8','#b0ecf0','#f4ffff'],
  chifre:['#1c5f8a','#4aa8c8','#8fdbe6','#d0f7f6','#ffffff'],osso:['#7cc4d6','#c4f0f2','#ffffff','#ffffff'],boca:['#072038','#0d3557','#175681','#3a90b4','#8fd8e4'],halo:1.5}
};
/* Respingo: lasca de água em pé, clara em cima. */
const gota=(t,x,y,r=1.6)=>{x=R(x);y=R(y);const h=r<1?1:r<1.7?3:5;t.caixa(x,y,r<1.4?1:2,h,AGUA[4]);t.caixa(x,y,r<1.4?1:2,max(1,h>>1),AGUA[6]);if(r>=1.7)t.ponto(x+1,y+h,AGUA[2])};
const respingo=(t,cx,cy,k,n,{abre=1.2,alto=40,larg=46,s=1,r=2}={})=>{if(k<=0||k>=1)return;for(let j=0;j<n;j++){const a=((j+.5)/n-.5)*2*abre,v=.6+.6*sorte(j,s);gota(t,cx+sin(a)*larg*v*k,cy-cos(a)*alto*v*k*1.7+k*k*alto*1.5,r*(1-k*.6)*(.6+.7*sorte(j,s+3)))}};

/* ═══ Três Bocas ═══ inclinação: -1 para cima, 0 reto, 1 para baixo. O pé é o ombro de onde ela sai. */
function cabeca(mira){
 const CX=46,CY=78;
 //      x    y    giro  boca
 const P=[[2,-12,.55,0],[-8,-31,-.25,0],[-13,-38,-.42,.55],[16,-33,-.02,1],[27,-28,.08,1],[30,-27,.12,.05],[14,-34,-.12,0],[0,-24,.3,0],[1,-9,.6,0]];
 return {ax:CX,ay:CY,q:serie(9,124,112,(t,i)=>{
  let [x,y,a,ab]=P[i];const vai=i>2&&i<7?1:.35;a+=mira*.42*vai;y+=mira*13*vai;x-=abs(mira)*4*vai;
  const k=[.3,.38,.4,.42,.42,.42,.4,.36,.28][i],o={x:CX+x,y:CY+y,k,s:1,a,curto:true};
  const n=[CX+x-7*k-2,CY+y+10*k];
  H.pescoco(t,o,[[CX-2,CY+14,6],[CX-7,CY-2,6.4],[mist(CX-9,n[0],.45),mist(CY-14,n[1],.5),5.6],[n[0],n[1],5]],PELE.filhote,LUZ,{ventre:1,crista:1});
  H.cabecaPerfil(t,o,PELE.filhote,LUZ,ab);
  if(i===3||i===4){ // baba verde que escapa quando ela abre a boca
   const c=cos(a),s=sin(a),bx=CX+x+c*32,by=CY+y+s*32+3;
   for(let j=0;j<8;j++){const z=(j-3.5)*.2,d=(i-2)*(7+7*sorte(j,2));t.caixa(R(bx+cos(a+z)*d),R(by+sin(a+z)*d),j%3?2:3,j%3?2:3,['#eafff0','#8ff0c0','#39ac88'][j%3])}
  }
 })};
}
/* Dentada no corpo de quem foi mordido: as duas fileiras fecham, estalam e somem em baba. */
function dentada(){
 const C=38,V=['#eafff0','#8ff0c0','#39ac88','#125548'];
 return {ax:C,ay:C,q:serie(8,76,76,(t,i)=>{
  const abre=[25,19,8,1,2,5,9,13][i],k=i<5?0:(i-4)/4;
  for(const l of [-1,1])t.peca(i<6?TINTA:null,q=>{
   const L=[];for(let j=0;j<=16;j++){const u=j/16*2-1;L.push(C+u*23,C+l*(abre+9-u*u*11))}for(let j=16;j>=0;j--){const u=j/16*2-1;L.push(C+u*19,C+l*(abre+4-u*u*8))}
   q.poli(L,(x,y)=>(y-C)*l>abre+5-((x-C)/23)**2*10?V[3]:V[2]);
   for(let j=0;j<7;j++){const u=(j-3)/3.4,x=C+u*18,y=C+l*(abre+5-u*u*8),h=(j%2?7:11)*(1-abs(u)*.25);q.poli([x-2.6,y,x+2.6,y,x+(l>0?.4:-.4),y-l*h],(X)=>X<x?'#ffffff':'#d9e2c4')}
  });
  if(i===3||i===4){const m=i===3?1:.6;for(const [z,c] of [[1,V[2]],[.75,V[1]],[.45,'#ffffff']]){const p=[];for(let j=0;j<16;j++){const a=j*PI/8+.2,r=(j%2?7:(j%4?20:32))*z*m;p.push(C+cos(a)*r,C+sin(a)*r*.7)}t.poli(p,c)}}
  if(i>2)for(let j=0;j<10;j++){const a=j*.63+.3,q=(i-2)/6,d=8+30*q*(.6+.6*sorte(j,2)),s=q<.5?3:2;if(q<1)t.caixa(R(C+cos(a)*d),R(C+sin(a)*d*.8+q*q*16),s,s,V[j%3])}
  desfaz(t,k,3);
 })};
}

/* ═══ Maré Cheia ═══ */
/* Onda de lado: sobe, enrola a crista em garras de espuma e quebra. */
function ondaLado(){
 const CX=34,CY=50;
 const E=[[9,0,20],[21,.1,22],[33,.4,23],[38,.8,23],[36,1.15,24],[27,1.3,26],[14,.2,28],[6,0,30]];
 return {ax:CX,ay:CY,q:serie(8,76,60,(t,i)=>{
  const [h,q,b]=E[i],X=v=>CX+v,Y=v=>CY-v,fundo=i>5;
  t.peca(AGUA[0],p=>{
   // Corpo: costas em rampa e barriga côncava.
   const L=[];for(let j=0;j<=14;j++){const u=j/14;L.push(X(-b+(b-2+4*q)*u),Y(h*sin(u*PI/2)**1.5))}
   for(let j=0;j<=14;j++){const u=j/14;L.push(X(2+4*q+b*.62*u**.6-7*q*sin(u*PI)),Y(h*(1-u)**1.25))}
   p.poli(L,(x,y)=>{const u=(x-X(-b))/(b*1.7),alto=(CY-y)/max(8,h),z=u*1.1-alto*.38+sin(x*.5+y*.35)*.07;return AGUA[max(1,min(5,F(1+(1-z)*3.6+(alto>.86?1.4:0))))]});
   // Veios claros que acompanham a subida.
   for(let j=0;j<3;j++){const r=.35+j*.2,l=[];for(let k=0;k<9;k++){const u=k/8;l.push(X(-b*(1-r)+(b*(1-r)*.9+3*q)*u),Y(h*r*1.05*sin(u*PI/2)**1.3))}if(h>18)p.traco(l,AGUA[4+(j&1)])}
   // Crista enrolada.
   if(q>.05&&!fundo){const l=[],n=12,g=q*2.5;for(let j=0;j<=n;j++){const u=j/n,a=-PI/2+g*u,r=6+5*q;l.push([X(3*q+cos(a)*r+2),Y(h-r)+sin(a)*r,mist(4.2,1.6,u)])}
    p.tubo(l,(x,y,nx,ny,s,lado)=>AGUA[lado<-.15?6:lado<.35?5:3]);
    const [fx,fy]=l[n];for(let j=0;j<5;j++){const a=-.5+g*.55+j*.5,d=4+j%2*3;p.bola(fx+cos(a)*d,fy+sin(a)*d,1.9-j%2*.5,1.6-j%2*.4,()=>AGUA[6])}}
  });
  // Espuma da crista e da base.
  for(let j=0;j<7;j++){const u=j/6,x=X(-b*.55+(b*.6+3*q)*u),y=Y(h*sin((.42+.58*u)*PI/2)**1.5+1);if(h>12&&!fundo&&sorte(j,i)>.25)t.caixa(R(x),R(y),3,2,AGUA[6])}
  for(let j=0;j<11;j++){const x=X(-b+j*(b*1.72)/10),r=(i<2?1.5:2.2)+sorte(j,i)*1.8*(i>4?1.4:1);t.bola(x,CY-1-sorte(j,i+3)*(i>4?5:2),r*1.2,r*.8,(u,v)=>v<CY-2?AGUA[6]:AGUA[5])}
  if(i>3)respingo(t,X(14),Y(12),(i-3)/5,8,{abre:1.3,alto:20,larg:26,s:i,r:2.2});
  if(i>5)desfaz(t,(i-5)*.3,2);
 })};
}
/* Onda que vem de frente (frente=1) ou vai embora de costas (0): lombo redondo, veios em leque e o
   lábio de espuma que se dobra e pinga. */
function ondaFrente(frente){
 const CX=34,CY=50,A=[7,18,29,34,32,23,11,5];
 return {ax:CX,ay:CY,q:serie(8,68,64,(t,i)=>{
  const h=A[i],q=[0,.15,.5,.85,1,.9,.2,0][i],L=28,topo=x=>{const d=(x-CX)/L;return h*max(0,1-abs(d)**2.3)**.62*(1+.05*sin(x*.8+i*1.7))};
  t.peca(AGUA[0],p=>{
   for(let x=CX-L;x<=CX+L;x++){const H1=topo(x),d=(x-CX)/L,onda=sin(x*.62+i)*1.5+sin(x*.27)*1.5;
    for(let y=0;y<H1;y++){const u=y/H1,g=d/(1.15-u*.55),v=sin(g*9.5+.6)+.45*sin(g*23+u*2),labio=H1-y<(2.4+4.2*q)+onda*.6*q,sombra=!labio&&H1-y<(5+11*q)+onda*q;let c;
     if(labio)c=H1-y<2.2+onda*.3?6:5;else if(frente&&sombra)c=v>1?2:1;else c=(v>.9?5:v>.35?4:v>-.4?3:2)-(d>.5?1:0);
     p.ponto(x,CY-y,AGUA[max(1,c)])}}
   if(frente&&q>.3)for(let j=0;j<9;j++){const x=CX-22+j*5.4+sorte(j,i)*2,y=CY-topo(x)+4+4*q,l=(1+7*sorte(j,4))*q;p.caixa(R(x),R(y),2,R(l)+1,AGUA[j%3?6:5]);if(l>4)p.ponto(x,y+l+2,AGUA[5])}
  });
  // Borrifo arrancado da crista: riscos curtos que voam para cima e para trás.
  if(i>0&&i<6)for(let j=0;j<11;j++){const x=CX-25+j*5,y=CY-topo(x)-1-sorte(j,i)*(3+4*q);if(sorte(j,i+7)>.35)t.caixa(R(x),R(y),sorte(j,i+2)>.5?3:2,1,AGUA[j%2?6:5])}
  for(let j=0;j<20;j++){const x=CX-29+j*3,l=3+F(sorte(j,i)*5);t.caixa(R(x),CY-F(sorte(j,i+3)*3),l,2,AGUA[j%3?6:5])}
  if(i>5)desfaz(t,(i-5)*.3,2);
 })};
}
/* Lâmina de espuma que a onda larga no chão e que se rasga. */
const espuma=()=>({ax:28,ay:9,q:serie(6,56,18,(t,i)=>{
 for(let j=0;j<26;j++){const x=4+sorte(j,1)*44,y=2+sorte(j,2)*13,m=1-abs(y-8)/9,l=(5+11*sorte(j,3))*m*(1-i*.08);if(abs(x-26)>24*m+4||sorte(j,9)<i*.17)continue;t.caixa(R(x),R(y),max(2,R(l)),1+(j%3===0),AGUA[i<2?[5,4,3][j%3]:[4,3,2][j%3]])}
})});
/* A Hidra de água que se ergue atrás do herói, ruge e se desmancha. */
function reiAgua(){
 const CX=66,CY=138;
 //      alto  boca k
 const Q=[[18,0,.44],[50,.1,.52],[78,.45,.58],[84,1,.6],[85,1,.6],[82,.7,.6],[74,.3,.58],[52,.1,.54]];
 return {ax:CX,ay:CY,q:serie(8,132,150,(t,i)=>{
  const [h,ab,k]=Q[i],o={x:CX,y:CY-h,k,s:1,curto:true},bal=sin(i*1.1)*2;
  H.pescoco(t,o,[[CX+3,CY-3,14],[CX-5+bal,CY-h*.3,13],[CX+3-bal,CY-h*.62,12],[CX,CY-h+6,10]],PELE.agua,LUZ,{fr:true,crista:0});
  H.cabecaRei(t,o,PELE.agua,LUZ,ab);
  if(i>5)desfaz(t,(i-5)*.34,6);
  // Tronco d'água: colarinho de espuma onde ela sai do chão e fios que escorrem.
  for(let j=0;j<34;j++){const a=j*.37+i*.3,q=.7+.5*sorte(j,i),x=CX+cos(a)*24*q,y=CY+2+sin(a)*6*q,l=3+F(sorte(j,2)*6);if(sin(a)<-.2&&abs(x-CX)<13)continue;t.caixa(R(x-l/2),R(y),l,sin(a)>0?3:2,AGUA[sin(a)>.1?6:4+j%2])}
  for(let j=0;j<9;j++){const a=-PI*(.08+.84*j/8),d=17+9*sorte(j,i+4);lasca(t,CX+cos(a)*d,CY-1+sin(a)*d*.62,a,11+5*sorte(j,i),1.7,AGUA[5+j%2])}
  for(let j=0;j<8;j++){const x=CX-15+j*4.4,y=CY-h*.7+((i*13+j*17)%R(h*.62+8));t.caixa(R(x),R(y),1,4+j%3*2,AGUA[5+j%2])}
  respingo(t,CX,CY-4,(i+.8)/7,12,{abre:1.35,alto:34,larg:50,s:5,r:2.8});
  if(i>2&&i<6)for(const l of [-1,1])respingo(t,CX+l*42,CY-h,(i-2)/4,4,{abre:1,alto:16,larg:18,s:8+l,r:2});
 })};
}

/* ═══ Cabeça Nova ═══ nasce (0 a 4), respira, pisca e põe a língua para fora (5 a 10). */
function broto(){
 const CX=22,CY=44;
 return {ax:CX,ay:CY,q:serie(11,58,58,(t,i)=>{
  const k=[.1,.14,.18,.22,.2][i]??.2,h=[5,11,18,25,22][i]??22+[0,1,1,0,-1,0][i-5],vivo=i>4,o={x:CX+1+(vivo?[0,0,1,1,0,0][i-5]:0),y:CY-h,k,s:1,a:i<3?-.7+i*.25:vivo?[-.05,-.1,-.06,.02,.05,0][i-5]:-.1,curto:true};
  if(i===7)o.olho='linha';
  if(i===0){t.peca(TINTA,q=>q.bola(CX,CY-4,5,6,PELE.filhote.corpo.slice(2)));t.linha(CX-2,CY-8,CX+1,CY-3,PELE.filhote.corpo[6]);return}
  H.pescoco(t,o,[[CX,CY+4,3.3],[CX-4,CY-h*.4,3.2],[CX-3,CY-h+4*k*3,2.6]],PELE.filhote,LUZ,{ventre:1,crista:1});
  H.cabecaPerfil(t,o,PELE.filhote,LUZ,i===3?.8:vivo&&(i===8||i===9)?.28:0);
  if(i===8||i===9){const x=o.x+15,y=o.y+4,l=i===9?7:4;t.linha(x,y,x+l,y+1,'#ff6a72');t.ponto(x+l+1,y,'#ff6a72');t.ponto(x+l+1,y+2,'#ff6a72')}
  if(i>0&&i<4)for(let j=0;j<5;j++){const a=-PI*(.1+.2*j),d=8+i*4;t.caixa(R(CX+cos(a)*d),R(CY-h+sin(a)*d),2,2,['#eafff0','#8ff0c0'][j%2])}
 })};
}
/* Escama viva que sobe pelo corpo enquanto a vida volta: gira e brilha. */
const escama=()=>({ax:6,ay:6,q:serie(6,13,13,(t,i)=>{const w=[4,3,1.4,.6,1.6,3][i];t.peca('#06302a',q=>q.poli([6,1.5,6+w,6,6,11.5,6-w,6],(x,y)=>y<6?(x<6?'#eafff0':'#a4f5cf'):x<6?'#5fdcae':'#2a9a78'));if(i===1){t.linha(6,3,6,9,'#ffffff');t.linha(3,6,9,6,'#ffffff')}})});
module.exports={AGUA,pecas:{
 cabeca0:()=>cabeca(-1),cabeca1:()=>cabeca(0),cabeca2:()=>cabeca(1),dentada,onda_lado:ondaLado,onda_frente:()=>ondaFrente(1),onda_costas:()=>ondaFrente(0),espuma,rei_agua:reiAgua,broto,escama
}};
