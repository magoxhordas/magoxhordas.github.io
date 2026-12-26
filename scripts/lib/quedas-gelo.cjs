/* Gigante de Gelo. O frio dele se volta contra o corpo: congela dos pés ao elmo, trinca, perde um
   braço e um chifre, e desaba em blocos. O elmo cai por cima do monte, com o visor se apagando. */
const Q=require('./quedas.cjs'),{sin,cos,PI,round:R,max,min,abs:A,floor:F}=Math;
const {CX,CHAO,sorte,faixa,suave,mist,nova,abre,cor,cada,tinge,corta,estilhaca,poe,voo,poeira,faiscas,sombra}=Q;
const DX=CX-32,DY=CHAO-53,TINTA='#0c1836';
const PARADO=tinge(abre('assets/bosses/icegolem/idle_south.png'),(c,x,y)=>x<20&&y<27||x<16&&y<33||x>45&&y<26||x>46&&y<28||x>48&&y<33?null:c);
const GELO=['#ffffff','#d6f6ff','#8fdcf6','#4b9bd8','#2c5fa8','#17305f'],NEVOA=['#ffffff','#cfe8f7','#93b9de'];
/* Congelado: o mesmo corpo, claro e fosco, para a trinca aparecer. */
const CONGELA=c=>{const l=c[0]*.3+c[1]*.5+c[2]*.2;return l<16?TINTA:l<52?'#4a7fbe':l<96?'#78b2de':l<150?'#a5d8f1':l<205?'#d3f1fc':'#ffffff'},FRIO=tinge(PARADO,CONGELA);
/* Trincas: caminhos tortos que saem do peito e fogem do rosto. Cada ponto sabe quando aparece (0 a 1). */
const TRINCAS=(()=>{const l=[];
 for(const [i,[x,y,a,n]] of [[31,37,2.75,18],[34,37,.35,18],[31,40,2.2,16],[34,41,.95,17],[33,42,1.6,11],[27,33,-2.2,11],[38,33,-.95,11],[33,20,-1.2,9]].entries()){
  let X=x,Y=y,g=a;for(let j=0;j<n;j++){if(j%3===2)g=a+(j%2?1:-1)*(.35+sorte(i*40+j)*.55);X+=cos(g);Y+=sin(g);l.push([R(X),R(Y),i*.07+j/n*.44]);if(j===7){let u=X,v=Y;const h=g+(sorte(i,j)>.5?1:-1)*1.25;for(let m=0;m<5;m++){u+=cos(h);v+=sin(h);l.push([R(u),R(v),i*.07+j/n*.44+m*.025])}}}
 }
 return l;
})();
const trincado=k=>{const t=new Q.Tela(FRIO.w,FRIO.h),m=new Set(TRINCAS.filter(p=>p[2]<k).map(p=>p[0]+','+p[1]));t.colar(FRIO);
 for(const s of m){const [x,y]=s.split(',').map(Number);if(!cor(FRIO,x,y))continue;t.ponto(x,y,'#122a66');for(const [a,b,c] of [[1,0,'#ffffff'],[0,1,'#ffffff']])if(cor(FRIO,x+a,y+b)&&!m.has((x+a)+','+(y+b)))t.ponto(x+a,y+b,c)}return t};
const ROTO=trincado(1),PARTES=corta(ROTO,{
 braco:[[12,32,21,47]],chifre:[[38,11,45,24]],elmo:[(x,y)=>x>=26&&x<=39&&y>=15&&y<=33,[20,11,27,24]],
});
const dentro=(p,x,y)=>cor(p.q,x-R(p.x-(p.w-1)/2),y-R(p.y-(p.h-1)/2));
const CORPO=tinge(ROTO,(c,x,y)=>dentro(PARTES.braco,x,y)||dentro(PARTES.chifre,x,y)||dentro(PARTES.elmo,x,y)?null:c);
const CACOS=estilhaca(CORPO,11,4).sort((a,b)=>b.y-a.y),BRACO=estilhaca((()=>{const t=new Q.Tela(20,24);t.colar(PARTES.braco.q,2,2);return t})(),4,3);
/* Lasca facetada. */
const lasca=(w,h)=>{const t=nova(w+2,h+2);t.poli([1,h,w*.25+1,1,w*.7+1,h*.25,w,h],(x,y)=>x<w*.45?(y<h*.5?GELO[0]:GELO[1]):y<h*.55?GELO[2]:GELO[3]);return Q.pedaco(t)},LASCAS=[lasca(5,7),lasca(7,5),lasca(4,5),lasca(6,9),lasca(8,6)];
/* Bafo gelado: pufes baixos que rolam devagar. */
function bafo(q,t,forca){for(let i=0;i<8;i++){const k=(t*.55+sorte(i)*3)%1,l=i%2?1:-1;poeira(q,CX+l*(10+sorte(i,2)*26),mist(.12,.98,k),6+k*4,NEVOA,{s:i,forca:.55*forca,y:CHAO+1})}}
function visor(q,x,y,luz){if(luz<=0)return;for(let i=-2;i<=2;i++)for(let j=0;j<2;j++)q.ponto(x+i,y+j,[...(A(i)>1?[40,120,210]:[90,220,255]),R(255*luz)])}
const ESTALOS=[.62,.8,.98,1.24,1.46];
function quadro(t){
 const q=nova(),caiu=t>=1.56;
 sombra(q,CX,caiu?mist(20,30,faixa(t,1.6,1.9)):20);
 if(t<.24){const d=t<.05?0:R(sin(t*74)*1.6*(1-t/.24));q.colar(t<.09?tinge(PARADO,c=>c[0]+c[1]+c[2]<40?c:[255,255,255,255]):PARADO,DX+d,DY);return q}
 if(t<.6){
  // O gelo sobe pelo corpo; a borda dele é branca e cheia de pontas.
  const sobe=mist(56,8,suave(faixa(t,.24,.58)));q.colar(tinge(PARADO,(c,x,y)=>{const b=sobe+(sorte(x)-.5)*7;return y<b?c:y<b+1.6&&c[0]+c[1]+c[2]>30?'#ffffff':CONGELA(c)}),DX,DY);
  poeira(q,CX,faixa(t,.26,.62),20,NEVOA,{forca:.8});return q;
 }
 const k=faixa(t,.6,1.5),braco=t>=.98,chifre=t>=1.24,tranco=ESTALOS.some(m=>t>=m&&t<m+.07)?(F(t*50)%2?1:-1):0;
 if(!caiu){
  q.colar(tinge(trincado(k),(c,x,y)=>braco&&dentro(PARTES.braco,x,y)||chifre&&dentro(PARTES.chifre,x,y)?null:c),DX+tranco,DY+(t>1.46?1:0));
  ESTALOS.forEach((m,i)=>faiscas(q,CX+[-6,7,-15,9,0][i],CHAO-[18,14,24,34,20][i],faixa(t,m,m+.26),{n:i>2?11:7,raio:14,cores:GELO.slice(0,4),s:m*10,cai:8}));
 }
 // O braço despenca inteiro e se parte no chão.
 if(braco){const p=PARTES.braco,v=voo(t,{t0:.98,dur:.32,x0:p.x+DX,y0:p.y+DY,x1:CX-24,y1:CHAO-6,a1:-.7});
  if(!v.bateu)poe(q,p,v.x,v.y,v.ang,{contorno:TINTA});
  else{poeira(q,CX-24,faixa(t,1.3,1.64),12,NEVOA,{s:2});BRACO.forEach((c,i)=>{const o=voo(t,{t0:1.3,dur:.26,x0:CX-24+(c.x-9),y0:CHAO-6+(c.y-12)*.3,x1:CX-27+(c.x-9)*2,y1:CHAO-3-(i&1),alto:6+sorte(i)*7,quica:3,a1:(i%2?1:-1)*(.8+sorte(i,2)*1.2)});poe(q,c,o.x,o.y,o.ang,{contorno:TINTA})})}}
 if(caiu){
  poeira(q,CX,faixa(t,1.7,2.3),36,NEVOA,{forca:1.3});
  CACOS.forEach((c,i)=>{
   // Quem está embaixo só cede; quem vem de cima cai por último e sobe no monte.
   const andar=i<5?0:i<9?1:2,n=[5,4,2][andar],pos=(andar?i-(andar===1?5:9):i)-(n-1)/2,lado=pos*[13,9,8][andar],o=voo(t,{t0:1.56+andar*.05+sorte(i,2)*.04,dur:.2+andar*.08,x0:c.x+DX,y0:c.y+DY,x1:CX+lado,y1:CHAO-4-andar*6,quica:3+andar,a1:(sorte(i,5)-.5)*1.7});poe(q,c,o.x,o.y,o.ang,{contorno:TINTA});
  });
  for(let i=0;i<12;i++){const l=i%2?1:-1,p=LASCAS[i%5],o=voo(t,{t0:1.6+sorte(i,8)*.1,dur:.38+sorte(i)*.24,x0:CX+l*5,y0:CHAO-20-sorte(i,1)*14,x1:CX+l*(17+sorte(i,2)*31),y1:CHAO-1-(i%3),alto:9+sorte(i,3)*18,quica:3,a0:i,a1:i+l*4});if(!o.parado)poe(q,p,o.x,o.y,o.assentou?(sorte(i,6)-.5)*1.4:o.ang,{contorno:TINTA})}
 }
 if(chifre){const p=PARTES.chifre,o=voo(t,{t0:1.24,dur:.46,x0:p.x+DX,y0:p.y+DY,x1:CX+31,y1:CHAO-5,alto:8,quica:5,a1:PI*2+1.35});poe(q,p,o.x,o.y,o.ang,{contorno:TINTA})}
 if(caiu){
  const p=PARTES.elmo,o=voo(t,{t0:1.6,dur:.42,x0:p.x+DX,y0:p.y+DY,x1:CX-2,y1:CHAO-23,quica:6,a1:.2});poe(q,p,o.x,o.y,o.ang,{contorno:TINTA});
  visor(q,R(o.x+3-sin(o.ang)*6),R(o.y+6),t<2.3?1:(sin(t*55)>-.2?1:.25)*(1-faixa(t,2.42,2.68)));
  if(t>2)bafo(q,t,faixa(t,2,2.4));
 }
 return q;
}
module.exports={quadro,dura:3};
