/* O Kraken do Porão em pixel: só o corpo. Os oito tentáculos são desenhados pelo jogo
   (src/rendering/limbs.js) e saem de baixo da saia que fica na linha PE. */
const {couro,trama,TINTA}=require('./hidra.cjs');
const {clamp}=require('./pintor.cjs'),{Tela}=require('./escultor.cjs');
const {floor:F,round:R,sin,cos,hypot,min,max,abs,PI}=Math;
const LARG=104,ALT=112,PE=100,CX=52,LUZ=[-.5,-.7,.5];
const P={
 corpo:['#12061c','#2a0d36','#4d1a52','#7a2a66','#a8406f','#d0627c','#f0928f','#ffd0bf'],
 fundo:['#0e0518','#200a2c','#3a1444','#5c2158','#7f3264','#a24a70','#c06a7c','#e09a98'],
 ventosa:['#5a2a50','#8f5577','#c98397','#f3c7ba','#fff0dc'],olho:['#5a1608','#b8470f','#f08a1c','#ffc93f','#fff2a0'],
 bico:['#3a2216','#7a4f28','#b98a48','#e8c98a','#fff3cf'],craca:['#3d3a44','#77737a','#b3ada8','#e6e0d0'],boca:['#19040e','#4a0c1c','#8f2031'],
};
const MANCHAS=[[-13,30,4.4],[6,24,3.8],[15,36,4.2],[-6,42,3.4],[-17,46,3.2],[8,46,2.8],[-3,18,2.8],[17,50,2.6],[-10,56,2.4],[2,33,2.4],[11,57,2.2],[-19,37,2]];
/* o: re respira (-1..1), est estica, inc inclina o alto, incha, boca 0..1, olho, bravo.
   vira: -1 esquerda, 0 frente, 1 direita. costas: de trás. */
function corpo(t,vira,costas,o={}){
 const re=o.re||0,est=o.est||0,inch=o.incha||0,ab=o.boca||0,cx=CX+(o.dx||0);
 const alto=12-est*8-re*2.4+inch*1.5,lg=1+inch*.13-est*.1+re*.04,inc=(o.inc||0)-vira*7;
 const L=(x,y,r)=>{const u=max(0,(74-y)/64);return [cx+x*lg+inc*u*u,y<74?74-(74-y)*(74-alto)/65:y,r]};
 const pele=(cs,tom=0)=>{const base=couro(t,cs,LUZ,{escama:0,halo:1.1,tom:-.02+tom});return base};
 const m0=pele(P.corpo),manto=(x,y,nx,ny,s,lado)=>{
  let c=P.corpo.indexOf(m0(x,y,nx,ny,s,lado)),v=9-(74-y)*0;v=(74-(74-y)*65/(74-alto));
  const u=max(0,(74-v)/64),X=(x-cx-inc*u*u)/lg-vira*6;
  for(const [a,b,r] of MANCHAS){const h=hypot(X-(costas?-a:a),(v-b)*1.05);if(h<r)c+=h<r*.45?1:-1}
  if(ny>.35&&v>60)c+=costas?(v>76?1.6:.8)-(abs(x-cx)>14?.6:0):-1;c=F(c);
  return P.corpo[clamp(c,0,7)];
 };
 /* Barbatanas do alto: leques de pele com raios, batendo com a respiração. */
 for(const s of [-1,1]){
  const k=vira?(s===-vira?1:.45):1,raios=[-1.05,-.62,-.18,.26,.66].map((a,i)=>[a+re*.07-est*.2,[15,21,23,19,12][i]*k]);
  const b=L(s*13,26,0),tip=raios.map(([a,l])=>[b[0]+s*cos(a)*l,b[1]+sin(a)*l]);
  t.peca(TINTA,q=>{
   for(let i=1;i<tip.length;i++){const [a,c]=tip[i-1],[d,e]=tip[i],mx=b[0]+((a+d)/2-b[0])*.8,my=b[1]+((c+e)/2-b[1])*.8;
    for(const tri of [[b[0]-s*5,b[1],a,c,mx,my],[b[0]-s*5,b[1],mx,my,d,e]])q.poli(tri,(x,y)=>P.fundo[clamp(F(1.4+hypot(x-b[0],y-b[1])/22*3.6+trama(x,y)*.9),0,6)])}
   for(const [a,c] of tip){q.linha(b[0]-s*3,b[1],a,c,P.corpo[4]);q.ponto(a,c,P.corpo[6])}
  });
 }
 // Manto em bulbo, cintura estreita e a cabeça larga embaixo, onde ficam os olhos.
 t.peca(TINTA,q=>{
  q.tubo([L(0,70,20),L(0,80,22),L(0,89,18.5)],manto);
  q.tubo([L(0,13,4.5),L(0,20,12*lg),L(0,30,20.5*lg),L(0,41,24.6*lg),L(0,51,22.6*lg),L(0,60,18.6),L(0,68,19)],manto);
 });
 // Dobras da pele na cintura.
 if(!costas)for(const [y,w] of [[55,15],[58,11]]){const [a,b]=L(0,y,0);for(let i=-w;i<=w;i++){const q=b+abs(i)*.16-(i&3?0:.5);t.ponto(a+i,q,P.corpo[1]);if(i%5)t.ponto(a+i,q+1,P.corpo[i<0?6:5])}}
 // Cracas agarradas na pele e o arpão que ninguém conseguiu tirar.
 const craca=(x,y,r)=>{const [a,b]=L(x,y,0);t.peca(TINTA,q=>{q.bola(a,b,r,r*.86,(X,Y,nx,ny)=>P.craca[clamp(F(2.3-ny*1.2-nx*.8),0,3)]);q.caixa(R(a-.6),R(b-.8),2,2,'#17121c')})};
 if(!costas||1)for(const [x,y,r] of vira<0?[[15,44,2.8],[19,38,2.2],[12,49,2]]:[[-16,45,2.8],[-20,38,2.2],[-12,50,2]])craca(x,y,r);
 {const s=vira>0?-1:1,[a,b]=L(s*11,24,0).map(R);
  t.peca(TINTA,q=>{q.linha(a,b,a+s*13,b-15,'#6d4326',3);q.linha(a,b-1,a+s*13,b-16,'#c48a52',1);q.poli([a-s*4,b+5,a-s*1,b-3,a+s*4,b+1],(x,y)=>y<b?'#dbe6ee':'#7f8fa3')});
  for(let i=0;i<13;i++)t.caixa(a+s*(12-F(i*.35)),b-13+i,1,1,i%3?'#d8c39a':'#8f7c5a');
  for(const [x,y] of [[-1,5],[0,7],[-2,6],[0,9]])t.ponto(a+x*s,b+y,'#6a1024')}
 if(costas){
  // Nuca: dobra central e as brânquias dos dois lados.
  for(let i=0;i<15;i++){const [a,b]=L(sin(i*.7)*.8,22+i*3,0);t.caixa(a,b,1,2,P.corpo[2]);t.ponto(a-1,b,P.corpo[5])}
  // Rugas onde a cabeça encosta no manto e as manchas da nuca.
  for(const [y,w] of [[70,15],[74,17],[79,16]])for(let i=-w;i<=w;i++){const q=y+(i*i)/w*.16;t.ponto(cx+i,q,P.corpo[2]);if(i%4)t.ponto(cx+i,q+1,P.corpo[i<-3?6:5])}
  for(const [x,y,r] of [[-9,87,2.2],[2,90,1.8],[10,86,2]])t.bola(cx+x,y,r,r*.8,(X,Y,nx,ny)=>P.corpo[hypot(nx,ny)<.5?5:2]);
  for(const s of [-1,1])for(let i=0;i<4;i++){const [a,b]=L(s*13,54+i*4,0);t.linha(a-s*3,b,a+s*3,b+1.5,P.corpo[1],1);t.linha(a-s*3,b-1,a+s*2,b+.5,P.corpo[5],1)}
 }else rosto(t,cx,vira,o,L,ab);
}
function rosto(t,cx,vira,o,L,ab){
 const y0=71,bx=vira*10;
 // Bico entre as raízes: fecha em gancho, abre mostrando a garganta.
 const Y=84+ab,d=ab*8;
 t.peca(TINTA,q=>{
  if(ab>.12)q.poli([cx+bx-9,Y,cx+bx+9,Y,cx+bx+6,Y+7+d,cx+bx-6,Y+7+d],(x,y)=>P.boca[clamp(F((y-Y)/(7+d)*3),0,2)]);
  q.poli([cx+bx-6,Y+4+d,cx+bx,Y+1+d,cx+bx+6,Y+4+d,cx+bx+3,Y+9+d*.9,cx+bx,Y+10+d*.9,cx+bx-3,Y+9+d*.9],(x,y)=>P.bico[y<Y+5+d?2:1]);
  q.poli([cx+bx-11,Y,cx+bx-5,Y-5,cx+bx+5,Y-5,cx+bx+11,Y,cx+bx+7,Y+4,cx+bx+2+vira*2,Y+12-ab*3,cx+bx-1+vira*2,Y+12-ab*3,cx+bx-7,Y+4],(x,y)=>P.bico[clamp(F(4.4-(y-Y+5)/16*3.4-(x-cx-bx)*.07+trama(x,y)*.6),0,4)]);
 });
 t.caixa(R(cx+bx-3),R(Y-2),2,1,P.bico[0]);t.caixa(R(cx+bx+2),R(Y-2),2,1,P.bico[0]);
 // Olhos em brasa sob uma arcada pesada.
 for(const s of vira?[-vira,vira]:[-1,1]){
  const longe=vira&&s===-vira,perto=vira&&s===vira,x=cx+(vira?(perto?vira*18:-vira*3):s*12.6),w=vira?(perto?5:8.4):7.6,y=y0+(perto?.5:0);
  if(o.olho==='fechado'||o.olho==='dor'){t.peca(TINTA,q=>q.bola(x,y+1,w,4,(X,Yy)=>P.corpo[Yy<y?4:3]));t.linha(x-w+1,y+(o.olho==='dor'?0:2),x,y+(o.olho==='dor'?3:3),TINTA);t.linha(x,y+3,x+w-1,y+(o.olho==='dor'?0:2),TINTA)}
  else{
   t.peca(TINTA,q=>q.bola(x,y,w,5.6,(X,Yy,nx,ny)=>P.olho[clamp(F(4.6-hypot(nx,ny)*2.3-max(0,-ny)*1.8+trama(X,Yy)*.4),0,4)]));
   if(o.olho==='xis'){t.linha(x-3,y-3,x+3,y+3,TINTA,2);t.linha(x-3,y+3,x+3,y-3,TINTA,2)}
   else{const px=R(x+(vira?vira*2:-s*1.4)+(o.mira||0)),h=o.bravo?7:8;t.caixa(px-1,R(y-h/2+1),3,h,'#1c0508');t.caixa(px,R(y-h/2),1,h+2,'#1c0508');t.caixa(px-3,R(y-2),2,2,'#fffdf0')}
  }
  // Pálpebra de cima: cai para o bico quando está brava.
  const q0=vira?vira:-s,ca=(o.bravo?4.6:2.2)+(o.olho==='fechado'?2:0);
  t.peca(TINTA,q=>q.tubo([[x-q0*(w+2.4),y-7.2+(vira?1:0),2.6],[x,y-6.4+ca*.28,3.4],[x+q0*(w+1.6),y-5.4+ca,2.8]],couro(q,P.corpo,LUZ,{escama:0,halo:1.1,tom:.08})));
  // Olheira.
  t.linha(x-w*.7,y+7,x+w*.7,y+7,P.corpo[1]);t.linha(x-w*.5,y+8,x+w*.4,y+8,P.corpo[5]);
 }
}
/* Retrato das molduras: corpo inteiro, atarracado, com os braços curtos enrolados. */
function retrato(){
 const t=new Tela(LARG,ALT),pele=couro(t,P.corpo,LUZ,{escama:0,halo:1.1}),fundo=couro(t,P.fundo,LUZ,{escama:0,halo:.6});
 const braco=(s,x,y,l,sobe,cor)=>t.peca(TINTA,q=>{const p=[];for(let i=0;i<=16;i++){const u=i/16,a=(u<.45?.55-u*1.1:-(u-.45)*7.2)*sobe;const [px,py]=p.at(-1)||[x,y];p.push([px+s*cos(a)*l/16,py+sin(a)*l/16,6.6-u*4.6])}q.tubo(p,cor)});
 for(const s of [-1,1])braco(s,CX+s*13,80,36,1,fundo);
 corpo(t,0,false,{est:-1.75,bravo:1});
 for(const s of [-1,1]){braco(s,CX+s*12,91,28,.85,pele);for(let i=0;i<3;i++)t.caixa(R(CX+s*(18+i*4)),R(96-(i>1?1:0)),2,2,'#ffd7d0')}
 return t;
}
module.exports={corpo,PELE:P,LARG,ALT,PE,CX,retrato};
