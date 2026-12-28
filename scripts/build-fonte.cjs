/* Fonte Misteriosa: duas máscaras de pedra lado a lado. A que gargalha cospe água boa (turquesa),
   a emburrada cospe água ruim (roxa), e as duas se misturam na bacia.
   Folha de 8 quadros por linha, 88×104 cada, pé na linha 98: calma em cima, agitada embaixo.
   Uso: node scripts/build-fonte.cjs */
const path=require('node:path'),{Tela,TRAMA}=require('./lib/escultor.cjs');
const {floor:F,round:R,sqrt,sin,cos,hypot,min,max,abs,PI}=Math;
const N=88,H=104,CX=44,TINTA='#0b0d18';
const lim=(v,n)=>max(0,min(n,F(v))),tr=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)];
const PEDRA=['#171b2c','#2a3148','#435069','#667690','#93a4b8','#c3d0d8','#eef5f0'],MUSGO=['#17382f','#2a5e3f','#4f8f4a','#93c062'];
const BOA=['#0a2b45','#0d5470','#148a96','#35c4b8','#8df2d8','#f1fffa'],RUIM=['#1d0f45','#3d1c7c','#6a33b4','#a15be0','#d6a2fb','#fbf0ff'];
const GEMA=[BOA,RUIM],tom=(cs,v,x,y,g=.1)=>cs[lim((v+tr(x,y)*g)*cs.length,cs.length-1)];
const BACIA={y:72,rx:32,ry:11.5,ix:26.5,iy:8.2,alto:13};

/* Cilindro visto um pouco de cima: parede entre dois raios, clara à esquerda e com luz de volta à direita. */
function parede(t,y0,rx0,ry0,alto,rx1,cor){
 for(let x=-R(rx0);x<=R(rx0);x++){
  const u=x/rx0,frente=ry0*sqrt(max(0,1-u*u));
  for(let j=0;j<=alto;j++){const l=rx0+(rx1-rx0)*j/alto;if(abs(x)>l)continue;t.ponto(CX+x,y0+frente+j,cor(x,j,u))}
 }
}
const cilindro=u=>.62-abs(u+.42)*.5+(u>.86?.18:0);
function base(t){
 // Degrau de baixo, com pedras soltas e musgo.
 t.peca(TINTA,q=>{
  parede(q,82,37,12,4,37,(x,j,u)=>tom(PEDRA,cilindro(u)-.1-j*.05-((x+40)%13===0?.2:0),x,j));
  q.bola(CX,82,37,12,(x,y,nx,ny)=>tom(PEDRA,.56-nx*.14+ny*.1-(abs(sin(Math.atan2(ny,nx)*7))<.07?.2:0),x,y));
 });
 // Parede da bacia: blocos, uma faixa de runas e a base mais estreita.
 t.peca(TINTA,q=>parede(q,BACIA.y,BACIA.rx,BACIA.ry,BACIA.alto,27,(x,j,u)=>{
  const junta=j<4?0:(R(x+48)%16===(j>9?8:0)?.2:0)+(j===9?.12:0);
  return tom(PEDRA,cilindro(u)-(j<2?.26:j<4?.02:.06)-j*.012-junta,x,j);
 }));
}
const RUNAS=[[0,0,0,1,0,2,0,3,1,1,2,0],[0,0,1,1,2,2,1,3,1,0],[0,3,1,2,2,1,1,0,0,1],[1,0,1,1,1,2,1,3,0,1,2,1]];
function runas(t,brilho){
 [-23,-15,-7,6,14,21].forEach((x,i)=>{
  const y=R(BACIA.y+BACIA.ry*sqrt(1-(x/BACIA.rx)**2)+4.4),cs=GEMA[x<0?0:1],k=lim(1.6+brilho*3,5);
  for(let j=0,r=RUNAS[i%4];j<r.length;j+=2){t.ponto(CX+x+r[j],y+r[j+1]+1,PEDRA[0]);t.ponto(CX+x+r[j],y+r[j+1],cs[k])}
 });
}
function borda(t){
 t.peca(TINTA,q=>q.bola(CX,BACIA.y,BACIA.rx,BACIA.ry,(x,y,nx,ny)=>{
  const u=(x-CX)/BACIA.ix,v=(y-BACIA.y)/BACIA.iy,d=hypot(u,v),a=Math.atan2(ny,nx),corte=abs(sin(a*6+.4))<.09;
  return tom(PEDRA,.74-nx*.2+ny*.06-(corte?.26:0)+(d<1.1&&ny>0?.14:0)-(d<1.12&&ny<0?.2:0),x,y);
 }));
 // Lascas e musgo na beira.
 for(const [x,y] of [[20,71],[21,72],[66,69],[67,69]])t.ponto(x,y+8,PEDRA[1]);
 for(const [x,y,k] of [[14,66,2],[15,67,3],[16,68,2],[15,68,1],[17,69,2],[14,67,1],[16,69,1],[15,69,1],[15,70,0],[15,71,1],[16,70,1],[70,67,2],[71,66,3],[72,66,2],[71,67,1],[72,67,1],[71,68,0]])t.ponto(x,y+8,MUSGO[k]);
}
/* Água: metade de cada cor, com a divisa em S que ondula, e anéis onde os jatos caem. */
function agua(t,q,viva){
 t.bola(CX,BACIA.y,BACIA.ix,BACIA.iy,(x,y,nx,ny)=>{
  const s=x-CX-4.6*sin(ny*2.6+q)-1.2*sin(ny*6-q),cs=GEMA[s<0?0:1];
  if(abs(s)<.9)return tr(x,y)>-.2?'#eafcff':cs[4];
  let v=.3+ny*.13+(viva?.08:0)-(ny<-.55?.2:0);
  for(const [jx,sg] of [[CX-20,1],[CX+20,-1]]){const d=hypot(x-jx,(y-BACIA.y-1)*2.5);if(d<17)v+=max(0,sin(d*.9-q*(viva?2:1)))**3*(.5-d*.022)}
  if(sin(x*.55+q+ny*5)>.93)v+=.16;
  return tom(cs,v,x,y,.12);
 });
}
/* Máscara de frente, um pouco virada para fora. (u,v) são as medidas dentro do rosto. */
const MASC={x:11.6,y:35,giro:.13};
const naMasc=(lado,u,v)=>{const g=lado*MASC.giro,c=cos(g),s=sin(g);return [CX+lado*MASC.x+u*c-v*s,MASC.y+u*s+v*c]};
function mascara(t,lado,acesa){
 const riso=lado<0,g=lado*MASC.giro,c=cos(g),s=sin(g),mx=CX+lado*MASC.x;
 t.peca(TINTA,q=>{for(let y=MASC.y-15;y<=MASC.y+15;y++)for(let x=R(mx)-15;x<=R(mx)+15;x++){
  const dx=x-mx,dy=y-MASC.y,u=dx*c+dy*s,v=-dx*s+dy*c,a=abs(u);
  const l=v<0?10.8*sqrt(max(0,1-(v/12.4)**2*.86)):10.8-(v/12.6)**1.9*5.4;if(v<-12||v>12.6||a>l)continue;
  let k=.78-u/l*.13-v*.013-(a>l-1.6?.12:0)-(v<-9.6?-.1:0);
  // Nariz: um risco de luz e a sombra ao lado.
  if(v>-3&&v<2.6){if(u>=-1&&u<.4)k+=.14;else if(u>=.4&&u<2)k-=.2}
  if(v>=2.6&&v<3.6&&a<2.2)k-=.3;
  let cor=null;
  if(riso){
   const o=a-5,olho=-4.6+o*o*.3;                                   // olhos fechados de tanto rir
   if(abs(o)<3.3&&v>=olho&&v<olho+1.9)cor=PEDRA[0];else if(abs(o)<3.3&&v>=olho+1.9&&v<olho+3.1)k-=.12;
   if(abs(o)<3&&v>=olho-3.6&&v<olho-2.4)k-=.22;
   if(hypot(a-7,v-1.4)<2.3)k+=.12;
   const b=(u/6.6)**2,cima=4.6-b*2.4,baixo=4.6+5.6*(1-b)-b*1.4;
   if(a<=6.6&&v>=cima&&v<=baixo)cor=v<cima+1.3&&a<5.4?PEDRA[6]:BOA[0];else if(a<8&&v>=cima-1.3&&v<cima)k-=.16;
  }else{
   const testa=-7.4+(8.4-a)*.62;                                   // sobrancelhas que descem para o nariz
   if(a>1.4&&a<8.6&&v>=testa&&v<testa+2)k=.93;else if(a>1.8&&a<8.4&&v>=testa+2&&v<testa+3.3)cor=PEDRA[0];
   else if(a>2.8&&a<7.4&&v>=testa+3.3&&v<testa+5)cor=RUIM[acesa?4:3];else if(a>2.8&&a<7.4&&v>=testa+5&&v<testa+6)cor=PEDRA[1];
   if(a<1.3&&v>-7&&v<-3.4)k-=.26;
   const b=(u/5.8)**2,cima=9.2-4.6*(1-b),baixo=9.4+b*1.4;
   if(a<=5.8&&v>=cima&&v<=baixo)cor=RUIM[0];else if(a<7&&v>=cima-1.2&&v<cima)k-=.2;
  }
  q.ponto(x,y,cor||tom(PEDRA,k-(riso?0:.07),x,y,.09));
 }});
}
function coluna(t,brilho){
 // Coluna atrás das máscaras e o pedestal que sai da água.
 t.peca(TINTA,q=>q.poli([CX-6,20,CX+7,20,CX+7,54,CX-6,54],(x,y)=>tom(PEDRA,.42-(x-CX)*.03-(y%7===0?.18:0),x,y)));
 t.peca(TINTA,q=>{q.poli([CX-7,52,CX+8,52,CX+10,70,CX-9,70],(x,y)=>tom(PEDRA,.58-(x-CX)*.028-(y>66?.2:0)-(y%7===3?.16:0)+(x>CX+7?.14:0),x,y));q.bola(CX,69,9.4,2.4,()=>PEDRA[1])});
 t.peca(TINTA,q=>q.bola(CX,52,11,3,(x,y,nx,ny)=>tom(PEDRA,.72-nx*.2-ny*.2,x,y)));
 // Lua no alto.
 t.peca(TINTA,q=>{for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){const d=hypot(x,y),e=hypot(x,y+4.4);if(d<=8.2&&e>6.3)q.ponto(CX+x,11+y,tom(PEDRA,.95-x*.03-(e<7.2?.14:0)-(d>7.2&&y>3?.16:0),x,y))}});
}
function gema(t,brilho){
 t.peca(TINTA,q=>{q.poli([CX-7,20,CX,17.4,CX+8,20,CX+5,25,CX,28,CX-4,25],(x,y)=>tom(PEDRA,.8-(x-CX)*.02-(y>24?.16:0),x,y))});
 t.peca(TINTA,q=>{for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)if(abs(x)+abs(y)<=3){const cs=GEMA[x<0||(x===0&&y<0)?0:1];q.ponto(CX+x,22+y,cs[lim(2.8+brilho*1.4-y*.5-(abs(x)+abs(y)===3?.8:0),5)])}});
 t.ponto(CX-1,20,'#ffffff');
}
/* Jato da boca até a bacia, com cristas claras que descem. */
function jato(t,lado,f,viva){
 const cs=GEMA[lado<0?0:1],[x0,y0]=naMasc(lado,0,lado<0?7:8.2),x1=CX+lado*20,y1=BACIA.y+1,q=viva?1.3:1;
 t.peca(cs[1],p=>{for(let i=0;i<=80;i++){const k=i/80,x=x0+(x1-x0)*(1-(1-k)**2)+lado*(viva?1.6:.6)*sin(k*PI),y=y0+(y1-y0)*k-(viva?1.5:.6)*sin(k*PI),g=(1.7-.6*sin(min(1,k*1.6)*PI)+k*.9)*q;
  for(let a=-g;a<=g;a+=.5){const crista=((i/8-f*.5+800+(a>0?1.3:0))%4);p.ponto(x+a,y,cs[lim(3.5+(crista<1.1?1.6:0)-abs(a+.5)*.7+tr(x+a,y),5)])}}});
 for(let i=0;i<11;i++){const a=i*2.4+f*.8,r=2+((i*5+f)%4)*(viva?1.7:1.2);t.ponto(x1+cos(a)*r*1.5,y1+sin(a)*r*.5,i%3?cs[4]:'#ffffff')}
 for(let i=0;i<(viva?7:4);i++){const k=((f+i*2.7)%8)/8,x=x1+(i%2?1:-1)*(1.5+k*(viva?9:6)),y=y1-2-sin(k*PI)*(viva?13:7)-i%2;t.ponto(x,y,k<.5?'#ffffff':cs[4]);if(viva&&k>.2&&k<.8)t.ponto(x,y+1,cs[3])}
}
function quadro(f,viva){
 const t=new Tela(N,H),q=f/8*PI*2,brilho=viva?.8+.2*sin(q):.25+.25*sin(q);
 base(t);runas(t,brilho);borda(t);agua(t,q,viva);coluna(t);
 for(const s of [-1,1])for(let x=2;x<=9;x++)t.ponto(CX+s*x,70+(x+f)%2,(s<0?BOA:RUIM)[4]);
 // Hera que sobe pelo pedestal.
 for(const [x,y,k] of [[40,55,2],[39,56,3],[40,57,1],[38,58,2],[39,59,2],[37,60,1],[38,61,3],[37,62,2],[38,63,1],[36,65,2],[37,66,2],[37,67,1],[41,56,1],[42,57,2]])t.ponto(x,y,MUSGO[k]);
 mascara(t,1,viva||f<4);mascara(t,-1);gema(t,brilho);
 for(const s of [-1,1])jato(t,s,f,viva);
 return t;
}
const folha=new Tela(8*N,2*H);
for(let l=0;l<2;l++)for(let f=0;f<8;f++)folha.colar(quadro(f,!!l),f*N,l*H);
if(require.main===module){folha.salvar(path.join(__dirname,'../assets/objects/fonte.png'));console.log('fonte.png '+folha.w+'x'+folha.h)}
module.exports={quadro,N,H};
