/* Ruínas do Véu: salas, porta, espelhos, lajes, estátuas e os efeitos dos amuletos.
   Mesmo material e mesma luz da vila (vila.cjs). Um pixel daqui vale dois na sala. */
const V=require('./vila.cjs');
const {Tela,TRAMA,P,T,TINTA,acaso,area,pedra,viga,hera,gema,flamula,sin,cos,PI,R,F,abs,min,max,hypot,sqrt}=V;
const AZUL=['#0a1238','#152a72','#2551b8','#3d92e8','#7fd6ff','#e9fdff'];
const MURO=['#0b1024','#182040','#28335c','#3d4c7c','#5d71a3','#93a8cf'];
const PISO=['#0f1530','#1d2749','#2c3963','#3e4e7d','#566a9b','#8197c4'];
const OURO=P.ouro,VEU=['#140c33','#2a1a5e','#4a2f94','#7350c8','#a988ee','#e2d2ff'];
const trama=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)];
const uma=(w,h,ax,ay,fn)=>{const t=new Tela(w,h);fn(t);return {q:[t],ax,ay}};
const varias=(n,w,h,ax,ay,fn)=>({q:[...Array(n)].map((_,i)=>{const t=new Tela(w,h);fn(t,i);return t}),ax,ay});
const sombra=(t,cx,cy,rx,ry)=>{for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++)if(hypot(x/(rx+.3),y/(ry+.3))<=1)t.ponto(cx+x,cy+y,'#050818a0')};

/* Hera em ramos: cada um desce torto de um ponto e solta folhas dos dois lados, mais cheias no alto. */
const FOLHA=['#07161b','#0d2a2c','#17443a','#2b6846','#4f9455','#8cc46c'];
function ramos(q,x,y,w,h,sem=1,n=7){
 for(let k=0;k<n;k++){
  let u=x+w*(k+.5)/n+acaso(k,sem)*3;const m=h*(.35+acaso(k,sem+3)*.65);
  for(let j=0;j<m;j++){
   u+=sin(j*.17+k*2+sem)*.35;const cai=j/m,l=(1-cai)*4.6+1.2;if(q.cheio(u,y+j))q.ponto(u,y+j,FOLHA[0]);
   for(let i=0;i<3;i++){const a=acaso(j*3+i,k+sem*7),X=R(u+(a-.5)*2*l),Y=R(y+j+acaso(i,j)*2);if(a*1.3>1.15-cai*.35||!q.cheio(X,Y))continue;
    const v=3.4-cai*1.2-(X-u)/l*1.1+(acaso(j,i+k)-.5)*1.6;q.ponto(X,Y+1,FOLHA[0]);q.caixa(X,Y,2,1,FOLHA[T(v)]);if(i===0&&j%3===0)q.ponto(X,Y-1,FOLHA[T(v+1)])}
  }
 }
}
/* Ruído suave de 0 a 1. */
const ruido=(x,y)=>{const i=F(x),j=F(y),u=x-i,v=y-j,s=k=>k*k*(3-2*k),m=(p,q,t)=>p+(q-p)*t;return m(m(acaso(i,j),acaso(i+1,j),s(u)),m(acaso(i,j+1),acaso(i+1,j+1),s(u)),s(v))};
/* ═══ Luz ═══ Cada material tem 8 tons e quatro temperaturas, do luar ao fogo. A luz soma tons;
   o fogo troca a temperatura. Assim a sala inteira usa poucas cores e a luz manda na leitura. */
const mistura=(a,b,k)=>'#'+[1,3,5].map(i=>R(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const material=(frio,quente)=>[0,.33,.66,1].map(k=>frio.map((c,i)=>mistura(c,quente[i],k)));
const ROCHEDO=material(['#070919','#10142e','#1b2247','#2a3565','#3f4f86','#5f75a9','#8da6cd','#cfe2f4'],['#0d0714','#241124','#472033','#74373a','#a85c42','#d58d54','#f3c37c','#ffedbd']);
const LAJEDO=material(['#080a1c','#10152f','#192146','#252f5c','#364576','#516595','#7e97c1','#bcd4ee'],['#0f0816','#231226','#422037','#6a3440','#985446','#c78354','#eab974','#ffe6b4']);
const VELUDO=material(['#0d0722','#1b0f3e','#2d1a5e','#432883','#5f3da8','#8460cb','#b094e6','#dccdfa'],['#160618','#33102e','#5a1b44','#872e55','#b54a60','#dc7566','#f4a97c','#ffdcae']);
const VIDRACA=material(['#060b22','#0c1a45','#143070','#1f4d9f','#3575c9','#5fa3e6','#9accf6','#dff4ff'],['#14102a','#2c2150','#54407a','#86699a','#b893a8','#dfb9a8','#f5dcb4','#fff6da']);
const DOURADO=material(['#1c1526','#33263a','#5a4247','#8a6a50','#b8935c','#dcbd78','#f3e0a6','#fffbe2'],['#2a1018','#53221f','#8a4522','#c07a2c','#eaa93e','#ffd068','#ffeaa0','#fffbe0']);
const tom=(m,v,q,x,y)=>{const k=trama(x,y);return m[max(0,min(3,F(q*3.2+k*.8+.5)))][max(0,min(7,F(v+k*.42+.5)))]};
const pocas=l=>(x,y)=>{let v=0;for(const [cx,cy,rx,ry,f] of l){const d=hypot((x-cx)/rx,(y-cy)/ry);if(d<1)v+=f*(1-d)*(1-d*.35)}return v};
/* Arco ogival: distância até a borda, negativa por dentro. `s` é onde a curva nasce. */
const ogiva=(x,y,cx,s,m,alt)=>{if(y>=s)return abs(x-cx)-m;const Y=(s-y)*1.732*m/alt;return max(hypot(x-cx+m,Y),hypot(x-cx-m,Y))-2*m};
/* Silhar: blocos de largura desigual com chanfro, lascas e veios. Devolve só o relevo. */
function silhar(x,y,h,w,sem=0){
 const f=F(y/h),j=y-f*h,o=F(acaso(f,sem)*w),X=x+o+w*40,n=F(X/w),corte=F(w*(.3+acaso(n,f+sem)*.4)),meio=acaso(n+7,f*3+sem)>.55,i=X-n*w,ii=meio&&i>=corte?i-corte:i,l=meio?(i>=corte?w-corte:corte):w,a=acaso(n*2+(meio&&i>=corte?1:0),f+sem*5);
 if(j===0||ii===0)return -2.1;
 const lasca=acaso(F(x/2)+sem,F(y/2))>.965?-.9:0;
 return (a-.5)*1.15+(j===1?.95:j===h-1?-.75:0)+(ii===1?.45:ii===l-1?-.5:0)+lasca+(a>.8&&abs(ii-l*.5-sin(j*.9+n)*2)<.6?-1:0);
}

/* ═══ Salas ═══ 480×270. O muro vai até y=92; o piso, de 92 ao fim. */
const W=480,H=270,MURO_Y=92,VAOS=[56,136,344,424,-24,504,-104,584],PILARES=[16,96,176,304,384,464,-64,544];
/* O puzzle cabe no miolo de 480×270, mas a tela de quem joga pode ser mais larga (celular, monitor ultralargo)
   ou mais alta (tablet). Cada cenário é pintado com sobra: de X0 a X1 e de Y0 a Y1. O jogo mostra o que couber. */
const X0=-120,X1=599,Y0=-45,Y1=314;
class Larga extends Tela{
 constructor(){super(X1-X0+1,Y1-Y0+1)}
 ponto(x,y,c){super.ponto(R(x)-X0,R(y)-Y0,c)}
 cheio(x,y){return super.cheio(R(x)-X0,R(y)-Y0)}
 crua(){const t=new Tela(this.w,this.h);t.d=this.d;return t}
 contorno(c,d){this.crua().contorno(c,d);return this}
 colar(o,x=0,y=0){this.crua().colar(o.crua?o.crua():o,x,y);return this}
}
const cena=fn=>{const t=new Larga();fn(t);return {q:[t.crua()],ax:-X0,ay:-Y0}};
/* Olho fechado do Véu: a marca das ruínas, em pontos de uma cor. */
const OLHO=['..#.......#..','#..#.....#..#','.#..#####..#.','..##.....##..','.#..#.#.#..#.','#..#..#..#..#','...#..#..#...'];
const olho=(q,cx,cy,c)=>OLHO.forEach((l,j)=>[...l].forEach((v,i)=>{if(v==='#')q.ponto(cx-6+i,cy-3+j,c)}));
/* Olho entalhado grande, para mosaico e folhas de porta. Devolve 0 fora, 1 traço, 2 íris, 3 brilho. */
const olhao=(x,y,cx,cy,m,aberto=1)=>{
 const u=(x-cx)/m,v=(y-cy)/m,a=(1-u*u)*.52*aberto;if(abs(u)<=1){if(abs(abs(v)-a)<.09)return 1;if(abs(v)<a){const d=hypot(u,v);return d<.13?3:d<.36?2:0}}
 const an=Math.atan2(v,u),d=hypot(u,v*1.35);return d>.92&&d<1.28&&abs(u)<.92&&abs(((an*4/PI+20)%1)-.5)<.11?1:0;
};
const VITRAL=[['#0b1a4a','#143a8e','#2a72cf','#6cc0f5','#d8f6ff'],['#1a0f4c','#3a2391','#6644c9','#a68bf0','#ecdfff'],['#4a2a3c','#a0622f','#e0a03c','#ffdc7c','#fff7cf']];
/* Janela alta de vitral: losangos de chumbo e um olho no alto. */
function vitral(t,cx,s,m,alt,base,sem){
 t.peca(TINTA,q=>area(q,cx-m-5,s-alt-6,cx+m+5,base+4,(x,y)=>{const d=ogiva(x,y,cx,s,m,alt);if(y>base)return abs(x-cx)<=m+5?tom(ROCHEDO,y===base+1?6:3.4-(x-cx)*.05,0,x,y):null;return d<=0||d>4?null:tom(ROCHEDO,d>3?5.6-(x-cx)*.06:d>2?2.2:4.2-(x-cx)*.07,0,x,y)}));
 area(t,cx-m,s-alt,cx+m,base,(x,y)=>{
  const d=ogiva(x,y,cx,s,m,alt);if(d>0)return null;if(d>-1)return '#060818';
  const r=hypot(x-cx,y-s-2),lua=max(0,1.25-hypot(x-cx+3,(y-s-4)*.8)/24);
  if(r<8.6){if(r>7.4)return '#0a0c20';const o=olhao(x,y,cx,s+2,6.4);return VITRAL[2][o===3?4:o===2?1:o?4:r>5.6?2:1]}
  const a=x-cx,b=y-s,g1=((a+b+200)%9+9)%9,g2=((a-b+200)%9+9)%9;if(x===cx||g1<1||g2<1)return '#0a0c20';
  const k=acaso(F((a+b+200)/9)+sem,F((a-b+200)/9)),c=VITRAL[k>.9?2:k>.52?1:0];
  return c[max(0,min(4,F(1+lua*2.4+(g1<2||g2<2?.5:0)+k*.6-.3+trama(x,y)*.4)))];
 });
}
/* Pilar de três fustes, com anel dourado, capitel de folhas e nervuras que somem no escuro. */
function pilar(t,cx,luz){
 t.peca('#04050f',q=>{
  for(const s of [-1,1])for(let k=0;k<34;k++){const x=cx+s*(k*k*.03+k*.18),y=27-k;area(q,x-1,y,x+1,y,(u,v)=>tom(ROCHEDO,2.9-k*.08+(u<x?1:0),0,u,v))}
  area(q,cx-9,30,cx+9,MURO_Y-1,(x,y)=>{
   const e=x-cx,c=e<-3?-6:e>3?6:0,n=(e-c)/(c?3.4:3.6);if(abs(n)>1.05)return null;const an=(y+cx+260)%26===0;
   return tom(ROCHEDO,an?1:4.6-abs(n+.4)*2.5-(c>0?1.2:c?0:-.3)+luz(x,y)-(y<44?(44-y)*.07:0)+((y+cx+260)%26===1?.8:0),luz(x,y)*.4,x,y);
  });
  // capitel
  area(q,cx-12,22,cx+12,31,(x,y)=>{const e=x-cx,m=y<25?12:12-(y-25)*.55;if(abs(e)>m)return null;if(y<25)return tom(ROCHEDO,y===22?5.6-e*.08:3-e*.08,0,x,y);const f=((e+24)%6);return tom(ROCHEDO,f===0?1.2:4.6-abs(f-2.5)*.7-e*.09-(y-25)*.12,0,x,y)});
  area(q,cx-10,54,cx+10,56,(x,y)=>tom(DOURADO,(y===54?5.6:y===56?2:4)-abs(x-cx+4)*.2,luz(x,y)*.6,x,y));
  // base em três degraus
  for(const [m,y,h] of [[10,MURO_Y-15,4],[12,MURO_Y-11,5],[14,MURO_Y-6,8]])area(q,cx-m,y,cx+m,y+h-1,(x,v)=>tom(ROCHEDO,(v===y?5.6:v===y+h-1?1.4:3.5)-(x-cx)/m*1.1+luz(x,v),luz(x,v)*.6,x,v));
 });
}
const FOGOS=[30,175,305,450,-64,544];
function muro(t,{fogos=FOGOS,vidro=true}={}){
 const luz=pocas(fogos.map(x=>[x,96,62,58,2.3]));
 area(t,X0,Y0,X1,MURO_Y-1,(x,y)=>{
  const cx=VAOS.find(v=>abs(x-v)<=31),d=cx?ogiva(x,y,cx,42,29,32):9,q=luz(x,y);
  let v=2.1+silhar(x,y,9,24,3)*.8-max(0,34-y)*.055+q*.9;
  if(d<0)v-=1.05-(d>-2?-.9:0);else if(d<4)v=(d>=3?1.2:4.2-abs(d-1.4)*.6-(x-cx)*.03)+q-max(0,34-y)*.05-(acaso(F(Math.atan2(y-42,x-cx)*5),cx)>.8?.6:0);
  return tom(ROCHEDO,v,q*.42,x,y);
 });
 for(const [i,cx] of VAOS.entries())if(vidro)vitral(t,cx,38,13,24,68,i*5);
 // friso entalhado e rodapé
 area(t,X0,MURO_Y-16,X1,MURO_Y-1,(x,y)=>{const j=y-MURO_Y+16,q=luz(x,y),i=(x+140)%14;let v=j===0?5.2:j===1?3.4:j===2?1.2:j>13?1.4:j===12?4.6:j===13?3:2.5;if(j>2&&j<12){const a=abs(i-7),b=ogiva(i,j,7,8,4,5);v=a===7?3.4:b<0?1.1+(j===11?.6:0):b<1?4.1:2.7}return tom(ROCHEDO,v+q*.9-min(1,abs(x-W/2)/W)*.8,q*.42,x,y)});
 for(const cx of PILARES)pilar(t,cx,luz);
}
/* Quanto o ponto está longe do centro da luz; nas abas o escuro cresce mais devagar. */
const longe=(x,y)=>hypot(min(abs(x-W/2),240)/250+max(0,abs(x-W/2)-240)/560,min(y-172,98)/112+max(0,y-270)/300);
/* Piso no compasso do puzzle: cada laje é uma casa de 32×26, com losango de latão nos cantos. */
const CASA=[32,26],ORIGEM=[64,106];
function piso(t,{fogos=FOGOS,janelas=true,tapete=true,y0=MURO_Y,y1=Y1+1,mosaico=false}={}){
 const luz=pocas(fogos.map(x=>[x,102,86,54,3.1])),luar=pocas([[W/2,170,250,120,1.7]]);
 // luz do vitral deitada no chão
 const vidraca=(x,y)=>{if(!janelas)return null;for(const c of VAOS){const v=(y-110)/86;if(v<0||v>1)continue;const u=x-c-8-(y-110)*.42,m=13+v*3;
   const d=v>.62?ogiva(u,-(v-.62)*86,0,0,m,33):abs(u)-m;if(d>0)continue;const g1=(((u+(y-110)*.7)%13)+13)%13,g2=(((u-(y-110)*.7)%13)+13)%13;return [d>-1.2||abs(u)<.8||g1<1||g2<1?.25:1.55-v*.5,acaso(F((u+(y-110)*.7)/13+40),F((u-(y-110)*.7)/13+40)+c)>.55?1:0]}return null};
 area(t,X0,y0,X1,y1-1,(x,y)=>{
  const c=F((x-ORIGEM[0])/CASA[0]),l=F((y-ORIGEM[1])/CASA[1]),i=x-ORIGEM[0]-c*CASA[0],j=y-ORIGEM[1]-l*CASA[1],a=acaso(c+31,l+5),q=luz(x,y);
  const canto=min(i,CASA[0]-i)*.8+min(j,CASA[1]-j),fora=longe(x,y),viz=vidraca(x,y);
  let v=1.95+luar(x,y)+q-max(0,fora-.78)*3.4,m=LAJEDO;
  if(canto<4.4){const o=canto>3.4;return tom(o?LAJEDO:DOURADO,o?.6:v*.55+1.2+(j>CASA[1]/2&&i>CASA[0]/2?.9:-.2),q*.4,x,y)}
  if(i===0||j===0)return tom(m,v-2.1,q*.36,x,y);
  v+=(c+l)%2?.42:-.12;v+=(a-.5)*.5+(j===1?.75:j===CASA[1]-1?-.6:0)+(i===1?.35:i===CASA[0]-1?-.4:0);
  // desgaste: manchas largas e raras, veios finos em poucas lajes
  if(ruido(x*.09+7,y*.13)>.66)v+=.35;if(a>.8&&abs(i-j*.7-6-ruido(j*.4,c)*7)<.7)v-=1.3;if(a<.13&&hypot(i-26,j-5)<4+ruido(x*.7,y*.7)*3)v-=1.1;
  if(viz){v+=viz[0];m=viz[1]?VELUDO:VIDRACA;if(viz[1])v+=.25}
  if(y<MURO_Y+7)v-=(MURO_Y+7-y)*.3;
  return tom(m,v,q*.36,x,y);
 });
 if(mosaico){const cx=240,cy=184;area(t,cx-92,cy-60,cx+92,cy+60,(x,y)=>{
  const r=hypot((x-cx)/92,(y-cy)/60),an=Math.atan2((y-cy)*1.53,x-cx);if(r>1)return null;const q=luz(x,y),k=((an/PI*16+64)%1),v0=1.9+luar(x,y)*.8+q;
  if(r>.965||abs(r-.8)<.014||abs(r-.5)<.018)return tom(DOURADO,v0+.9-(y>cy?.5:0),q*.4,x,y);
  if(r>.8){const e=((an/PI*12+48)%1);return tom(e<.08?LAJEDO:VELUDO,e<.08?.7:v0-.2+(e<.5?.5:-.1),q*.4,x,y)}
  if(r>.5)return tom(LAJEDO,k<.05||abs(r-.65)<.012?.8:v0+.35+(F(an/PI*16+64)+(r>.65?1:0))%2*.8,q*.4,x,y);
  const o=olhao(x,y+0,cx,cy,34);return tom(o?DOURADO:VELUDO,o===3?7:o===2?2.6:o?v0+1.3:v0-.6,q*.4,x,y);
 })}
 if(tapete)area(t,W/2-21,y0,W/2+21,y1-1,(x,y)=>{
  const e=abs(x-W/2),rasgo=ruido(y*.21,x<W/2?3:8)*3.2;if(e>21-(ruido(y*.6,x<W/2?1:5)>.7?rasgo:0))return null;const q=luz(x,y),v=1.35+luar(x,y)*.95+q*.8-max(0,hypot((x-W/2)/250,(y-172)/112)-.78)*3;
  if(e>20)return tom(VELUDO,.8,q*.4,x,y);if(e>17)return tom(DOURADO,v+(e===18?1.3:.2)+((y>>1)%3===0?-.8:0),q*.4,x,y);if(e>15)return tom(VELUDO,v-1,q*.4,x,y);
  const j=(y+14)%44,o=olhao(x,j,W/2,22,10),b=abs(abs(x-W/2)*1.1+abs(j-22))-20;return o===1||o===3||abs(b)<.7?tom(DOURADO,v+.5,q*.4,x,y):tom(VELUDO,v+(o===2?-1:.35)+((x+y)%4===0?.35:0)+(ruido(x*.15,y*.1)>.62?-.5:0),q*.4,x,y);
 });
 // musgo só onde a luz não chega, nas juntas
 for(let k=0;k<70;k++){const c=F(acaso(k,1)*13)-1,x=ORIGEM[0]+c*CASA[0]+R(acaso(k,2)*CASA[0])-32,y=ORIGEM[1]+F(acaso(k,3)*6)*CASA[1];if(abs(x-W/2)<120||y<y0+3||y>y1-4)continue;for(let i=0;i<7;i++)t.ponto(x+F(acaso(k,i+4)*9),y+F(acaso(k,i+9)*3)-1,P.folha[1+(i+k)%3])}
}
/* Feixes do vitral no ar: camada clara por cima da sala, que respira no jogo. */
const raios=()=>cena(t=>area(t,X0,40,X1,200,(x,y)=>{for(const c of VAOS){const u=x-c-(y-52)*.4,m=11+(y-52)*.045;if(abs(u)>m)continue;const f=(1-(y-40)/160)*(1-(abs(u)/m)**2)*(.75+.25*sin(u*1.1+c));return f>.5+trama(x,y)*.5?'#7fb6ff2c':f>.16+trama(x,y)*.3?'#6f9cff18':null}return null}));
/* Escombro de canto: pedras de tamanhos diferentes, a maior com um pedaço de friso. */
function escombro(t,x,y,s){
 for(const [a,b,r] of [[-4,-2,9],[12,0,6],[23,2,4],[3,5,5],[17,6,3],[33,5,2.4]])t.peca(TINTA,q=>q.poli([x+s*(a-r*1.3),y+b,x+s*(a-r),y+b-r*.9,x+s*(a-r*.2),y+b-r*1.35,x+s*(a+r*.8),y+b-r,x+s*(a+r*1.4),y+b],(u,v)=>{const k=(v-y-b)/r;return tom(ROCHEDO,k<-.82+(u-x-s*a)/r*.18?5.6:4-(u-x-s*a)/r*.9+k*.4-(r>8&&v===y+b-4?1.6:0),0,u,v)}));
}
// A penumbra das beiradas é do jogo (ruinas.js), porque depende do tamanho da tela.
const sala=()=>cena(t=>{muro(t);piso(t);escombro(t,26,258,1);escombro(t,456,262,-1);escombro(t,-92,196,1);escombro(t,570,206,-1);ramos(t,2,-4,26,88,4,5);ramos(t,452,-4,26,76,11,5);ramos(t,-90,-8,30,92,21,6);ramos(t,540,-8,34,98,23,6)});
/* Sala das estátuas: sem vitral no chão, com o mosaico do olho no centro. */
const cripta=()=>cena(t=>{muro(t);piso(t,{janelas:false,tapete:false,mosaico:true});ramos(t,2,-4,30,72,6,6);ramos(t,448,-4,30,92,13,6);ramos(t,-100,-8,34,86,25,6);ramos(t,548,-8,30,80,27,6)});
/* A mesma sala com um abismo: sobram a beira de cima e a de baixo. */
const POCO={y0:108,y1:238};
const abismo=()=>cena(t=>{const fogos=[30,450,-64,544];muro(t,{fogos});piso(t,{fogos,janelas:false,tapete:false});
 const FUNDO=['#04050f','#080a1e','#0d1232','#151c4c','#22296b','#383e94','#5a63bd','#8f9fe4'];
 area(t,X0,POCO.y0,X1,POCO.y1,(x,y)=>{
  const b=y-POCO.y0,beira=5+F(ruido(x*.13,4)*7);
  if(b<beira)return tom(LAJEDO,b===0?6.2:b===1?4.6:3.6-b*.32+((x+128)%32===0?-1.6:0),0,x,y);
  if(b<beira+26-ruido(x*.05,9)*14)return tom(ROCHEDO,2.5+silhar(x,y,8,19,8)*.8-(b-beira)*.1,0,x,y);
  const k=b/130,n=ruido(x*.018,y*.045+3)*.6+ruido(x*.05+9,y*.11)*.4;return FUNDO[max(0,min(7,F(k*k*5.6+(n-.36)*5.4*k+trama(x,y)*.7)))];
 });
 // colunas partidas que sobem da névoa
 for(const [cx,topo,m] of [[24,164,9],[67,138,13],[412,146,14],[458,176,9],[-34,150,12],[-88,182,9],[512,158,11],[566,134,14]])t.peca(null,q=>area(q,cx-m-3,topo-8,cx+m+3,POCO.y1,(x,y)=>{
  const n=(x-cx)/m,q0=topo+ruido(x*.3,cx)*8;if(y<q0)return null;const nevoa=max(0,(y-186)/40)+(ruido(x*.08,y*.12)-.5)*.5;if(nevoa+trama(x,y)*.9>.62)return null;const anel=(y-topo)%24;if(abs(n)>1&&!(y<topo+13&&y>topo+7))return null;
  const v=y<q0+2?6:4-abs(n+.4)*2.4+(abs(x-cx)%4===3?-.7:0)+(anel===0?-1.6:anel===1?.8:0);return tom(ROCHEDO,v-nevoa*.4,0,x,y)}));
 for(let x=X0;x<=X1;x++){const d=F(ruido(x*.17,6)*7);for(let y=POCO.y1-d;y<=POCO.y1;y++)t.ponto(x,y,tom(LAJEDO,y===POCO.y1-d?6.4:y===POCO.y1-d+1?5:3.4,0,x,y))}});
const CASCA_F=material(['#070612','#110e20','#1d1a33','#2c2a4a','#434266','#626489','#8d92b3','#c4cbe0'],['#0d0714','#241124','#472033','#74373a','#a85c42','#d58d54','#f3c37c','#ffedbd']);
const PINHO=material(['#040b14','#07141f','#0b2130','#12344a','#1c4d62','#2f6f7c','#56989a','#9bd0c0'],['#0f0f12','#231c18','#42341f','#6a5428','#957a36','#bfa24c','#e3cb74','#fbeeb0']);
/* Do lado de fora: noite, fachada partida, lua cheia de névoa e a escada que leva à porta. */
const fora=()=>cena(t=>{
 const CEU=['#04071a','#081030','#0e1b48','#172b66','#254488','#3b66ab','#6496cf'],LX=96,LY=62,luz=pocas([[168,182,74,46,3.4],[312,182,74,46,3.4]]);
 area(t,X0,Y0,X1,Y1,(x,y)=>{const d=hypot(x-LX,y-LY),nuv=ruido(x*.022+3,y*.07)*.6+ruido(x*.06,y*.16+8)*.4;return CEU[max(0,min(6,F(y/62+max(0,1-d/96)*2.7+(nuv>.54?(nuv-.54)*7*(.4+max(0,1-d/170)):0)+trama(x,y)*.55)))]});
 for(let k=0;k<80;k++){const x=F(acaso(k,21)*W),y=F(acaso(k,22)*84);if(hypot(x-LX,y-LY)<42)continue;t.ponto(x,y,k%4?'#7fa4dc':'#eef8ff');if(k%19===0)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])t.ponto(x+a,y+b,'#4d76bb')}
 for(let k=0;k<54;k++){const x=k%2?X0+F(acaso(k,71)*118):W+F(acaso(k,71)*118),y=Y0+F(acaso(k,72)*126);t.ponto(x,y,k%4?'#7fa4dc':'#eef8ff');if(k%13===0)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])t.ponto(x+a,y+b,'#4d76bb')}
 t.bola(LX,LY,21,21,(x,y,nx,ny)=>{const c=hypot(x-LX+6,y-LY+5)<4.5||hypot(x-LX-7,y-LY-6)<6||hypot(x-LX-5,y-LY+10)<3||hypot(x-LX+9,y-LY-8)<3.4;return ['#8fb8e8','#bcdaf6','#e2f3ff','#ffffff'][max(0,min(3,F(2.9-nx*.9-ny*.7-(c?1.2:0)+trama(x,y)*.6)))]});
 area(t,LX-44,LY-26,LX+60,LY+26,(x,y)=>{const n=ruido(x*.045+2,y*.22+1);return n>.62&&abs(y-LY-6)<14?(n>.7?'#17306ce0':'#2a4f94b0'):null});
 // três planos de floresta, cada um mais escuro e mais perto
 for(const [b,n,al,lar,c1,c2,sem] of [[136,46,34,6,'#1c3a75','#2b5296',1],[150,34,46,8,'#112655','#1d3c78',2],[166,24,58,10,'#0a1738','#142c5a',3]]){
  area(t,X0,b-6,X1,Y1,(x,y)=>y>b-5+ruido(x*.05,sem)*6?c1:null);
  for(let k=-F(n*.27);k<n*1.27;k++){const x=k*W/n+acaso(k,30+sem)*lar,h=al*(.6+acaso(k,33+sem)*.6),y=b+3;for(let j=0;j<h;j++){const g=j/h,m=(g*lar*.62)*(.62+(j%7)/9);for(let i=-R(m);i<=R(m);i++)t.ponto(x+i,y-h+j,i<-m*.35?c2:c1)}}
 }
 // fachada: empena partida, rosácea e contrafortes
 t.peca('#04050f',q=>{area(q,116,14,364,176,(x,y)=>{
  const c=abs(x-240),que=ruido(x*.16,2)*9+ruido(x*.5,6)*3,topo=(x<240?6+c*.62:18+c*.72)+que+(x>318?14:0);if(y<topo||c>118)return null;const q=luz(x,y),arco=ogiva(x,y,240,96,58,66);
  let v=2.8+silhar(x,y,9,24,12)*.85-(x-116)/250*1.3+(y<topo+2?2:0)+q-(y>166?.8:0);
  if(arco>0&&arco<7)v=(arco<1||arco>6?1.3:4.3-(x-240)*.012-abs(arco-3)*.4)+q;else if(arco<0)v-=.75;
  return tom(ROCHEDO,v,q*.4,x,y)});
  for(const [cx,y0] of [[122,84],[172,40],[308,54],[358,100]])area(q,cx-9,y0,cx+9,176,(x,y)=>{const e=x-cx,m=y<y0+9?(y-y0)*.8+1:y<130?7:9;if(abs(e)>m)return null;const q=luz(x,y);return tom(ROCHEDO,(e<-m+2?5:e>m-2?1.6:3.4)-(x-116)/250*.8+(y%13===0?-1.4:y%13===1?.6:0)+(y<y0+10?1:0)+(y===130||y===131?1.6:0)+q,q*.4,x,y)});
 });
 // rosácea acesa por dentro
 for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++){const d=hypot(x,y),X=240+x,Y=58+y;if(d>15)continue;if(d>12.4){t.ponto(X,Y,tom(ROCHEDO,d>14.2?1:5-(x+y)*.09,0,X,Y));continue}const an=((Math.atan2(y,x)/PI*4+8)%1);if(d>11.4||abs(d-5.2)<.6||(d>5&&(an<.09||an>.91)))t.ponto(X,Y,'#090b1e');else t.ponto(X,Y,VITRAL[d<5?2:F(Math.atan2(y,x)/PI*4+8)%2][max(0,min(4,F((d<5?3.6:2.8)-d*.1+trama(X,Y)*.6)))])}
 ramos(t,118,62,44,104,7,8);ramos(t,300,56,20,52,3,4);ramos(t,322,66,42,100,9,8);
 // chão: relva em tufos, com a luz da lua à esquerda e o fogo perto da escada
 const RELVA=material(['#061019','#0a1c26','#103036','#184a46','#256858','#3f8d6c','#74b98a','#bfe6b8'],['#0f0f12','#231c18','#42341f','#6a5428','#957a36','#bfa24c','#e3cb74','#fbeeb0']);
 area(t,X0,158,X1,Y1,(x,y)=>{const b=162+ruido(x*.06,3)*5-(acaso(x,8)>.5?1:0)-(acaso(F(x/2),9)>.8?2:0);if(y<b)return null;const f=F(y/5),X=x+f*3.7,tufo=F(X/6),i=X-tufo*6,j=y%5,a=acaso(tufo,f),q=luz(x,y),ponta=abs(i-3)<(j<2?.8:j<4?1.9:3);
  return tom(RELVA,1.9+ruido(x*.02,y*.05)*2.3-min(1,(y-166)/120)*1.4-max(0,min(1,x/W))*.5+(ruido(x*.045+4,y*.1)>.42&&acaso(tufo,f+3)>.62?(ponta?(j<2?1.1:.4):-.4):0)+(a>.7?.35:0)+q*.7+(y<b+2?1.2:0),q*.36,x,y)});
 area(t,X0,174,X1,Y1,(x,y)=>{const m=40+(y-174)*.6+(ruido(y*.18,x<240?1:6)-.5)*13,c=abs(x-240);if(c>m)return null;const f=F((y-174)/(9+(y-174)*.05)),j=(y-174)-f*(9+(y-174)*.05),i=(x+f*17+800)%27,q=luz(x,y),a=acaso(F((x+f*17+800)/27),f);if(c>m-3&&a>.4)return null;return tom(LAJEDO,i<1||j<1?.8:3.1+(a-.5)*1.3+(j<2?.8:0)-(y-174)/80+q*.8,q*.36,x,y)});
 for(let i=0;i<4;i++)t.peca(TINTA,q=>area(q,240-48-i*7,160+i*5,240+48+i*7,165+i*5,(x,y)=>{const v=luz(x,y),j=y-160-i*5;return tom(ROCHEDO,(j===0?6:j<3?4.6:2.2)-(x-240)/70-(acaso(F(x/9),i)>.85&&j<2?1.4:0)+v*.5,v*.36,x,y)}));
 // colunas caídas e dois braseiros
 for(const [cx,a] of [[44,88],[438,66],[-52,58],[526,104]])t.peca(TINTA,q=>{area(q,cx-10,172-a,cx+10,174,(x,y)=>{if(y<172-a+ruido(x*.4,cx)*14)return null;const e=(x-cx)/10,s=(y+cx)%23;return tom(ROCHEDO,(s===0?1:4.3-abs(e+.45)*2.5+(s===1?.8:0)-(abs(x-cx)%5===4?.7:0)),0,x,y)});area(q,cx-14,166,cx+14,176,(x,y)=>tom(ROCHEDO,(y===166?5.8:y>174?1.4:3.6)-(x-cx)/11,0,x,y))});
 for(let k=0;k<74;k++){const aba=k>33,x=aba?(k%2?X0+F(acaso(k,41)*118):W+F(acaso(k,41)*118)):F(acaso(k,41)*W),y=190+F(acaso(k,42)*(aba?118:70));if(abs(x-240)<104)continue;for(const [a,h] of [[-2,5],[0,8],[2,6]])for(let j=0;j<h;j++)t.ponto(x+a+(j>3?F(a/2):0),y-j,RELVA[0][j>h-3?6:4]);if(k%3===0){t.caixa(x-1,y-10,2,2,k%2?'#b9a2ff':'#9fdcff');t.ponto(x,y-11,'#ffffff')}}
 // árvores de perto fecham a clareira nas telas largas
 for(const [cx,b,al,m,sem] of [[-104,232,178,40,1],[588,246,196,44,2],[-30,190,104,24,3],[556,186,96,22,4]])t.peca('#040914',q=>{
  area(q,cx-5,b-18,cx+5,b,(x,y)=>{const n=(x-cx)/5;return abs(n)>1-(b-y)*.01?null:tom(CASCA_F,3.6-n*1.8+(ruido(x*.5,y*.12)-.5)*1.4,0,x,y)});
  for(let y=b-al;y<b-10;y++){const g=(y-b+al)/al,an=g*7+acaso(sem,3),deg=an-F(an),l=m*g*(.55+deg*.5)+1.5;for(let x=R(cx-l);x<=cx+l;x++){const n=(x-cx)/l,borda=l-abs(x-cx);if(borda<2.4&&acaso(x,y+sem)>.45)continue;q.ponto(x,y,tom(PINHO,2.6-n*1.7-deg*1.5+(1-deg)*.7+(acaso(F(x/2)+sem,y)>.8?.9:0)-(x>240?.7:0),0,x,y))}}
 });});

/* ═══ Porta ═══ Quatro tempos: fechada, o olho abre, meia abertura, aberta. O pé fica no meio da soleira. */
const porta=()=>varias(4,104,104,52,98,(t,i)=>{
 const CX=52,B=98,m=22,s=B-40,alt=30,vao=(x,y)=>ogiva(x,y,CX,s,m,alt),abre=[0,.06,.55,1][i];
 t.peca('#04050f',q=>{
  // arquivoltas: pedra, latão e pedra; por fora, colunelos
  area(q,CX-m-16,s-alt-17,CX+m+16,B,(x,y)=>{const d=vao(x,y);if(d<=0||d>14.5)return null;const e=x-CX,an=y<s?F((Math.atan2(y-s,e)+PI)*6):F((y-s)/9)+30,j=y>=s&&(y-s)%9===0,l=-e*.022-(y<s?(y-s)*.018:0);
   if(d>4&&d<6.4)return tom(DOURADO,(d<5?5.6:3.4)+l*1.4+(((y<s?an*3:y)&3)===0?-1:0),.15,x,y);
   if(d<=4)return tom(ROCHEDO,(d<1.4?.9:3.2)+l*1.4,0,x,y);
   return tom(ROCHEDO,j?1.4:(d>13?5.7:d>12?4.6:d<7.4?1.4:3.7)+l*1.5+(acaso(an,4)-.5)*1.1,0,x,y)});
  for(const k of [-1,1]){area(q,CX+k*33-3,s-4,CX+k*33+3,B-6,(x,y)=>tom(ROCHEDO,5-abs(x-CX-k*33+1.4)*1.1-(k>0?.7:0)+(y%13===0?-1.4:0),0,x,y));area(q,CX+k*33-5,s-9,CX+k*33+5,s-4,(x,y)=>tom(DOURADO,(y===s-9?6:y===s-4?2:4)-(x-CX-k*33)*.2-(k>0?.8:0),.1,x,y));area(q,CX+k*33-1,s-22,CX+k*33+1,s-10,(x,y)=>tom(ROCHEDO,5-(x-CX-k*33)-(k>0?.8:0),0,x,y));q.bola(CX+k*33,s-23,2.4,2.4,(x,y,nx,ny)=>tom(DOURADO,4.6-nx*1.6-ny*1.6,.1,x,y))}
 });
 t.peca('#04050f',q=>{area(q,CX-41,B-7,CX+41,B,(x,y)=>tom(ROCHEDO,(y===B-7?6.2:y===B-6?4.8:y===B?1.6:3.4)-(x-CX)/34-(x%19===0&&y>B-7?1.4:0),0,x,y))});
 // dentro: claridade do véu, com degraus de luz
 for(let y=s-alt;y<B-7;y++)for(let x=CX-m;x<=CX+m;x++)if(vao(x,y)<=0){const c=hypot((x-CX)/m,(y-B+26)/46),v=4.9-c*3.1+trama(x,y)*.7+(ruido(x*.16,y*.1+i)-.5)*1.4;t.ponto(x,y,i>1?AZUL[T(v)]:'#050716')}
 // folhas de bronze azulado que correm para os lados
 const anda=R(abre*(m+1));
 for(let y=s-alt;y<B-7;y++)for(let x=-m;x<=m;x++){
  if(vao(CX+x,y)>0||abs(x)<anda&&i>1)continue;
  const la=x<0?-1:1,e=abs(x)-(i>1?anda:0),j=y-s,X=CX+x,borda=vao(CX+x,y)>-2,painel=(j+40)%19,u=e%22;
  let v=2.5-x/m*.7+(ruido(x*.4,y*.22)-.5)*.5,mat=ROCHEDO;
  if(e===0)v=i?6:.4;else if(borda){mat=DOURADO;v=3.6-x/m*1.1-(j<0?j*.02:0)}
  else if(painel===0)v=.9;else if(painel===1)v+=1.5;else if(u===3||u===17){v+=u===3?1.1:-1.1}
  else if(painel===10&&(u===10||u===11)){mat=DOURADO;v=5}
  t.ponto(X,y,tom(mat,v,0,X,y));
 }
 // o olho da porta: fechado, só cílios; aberto, com íris
 if(i<2){
  const cy=s+4,o=i?olhao:null;t.peca('#060818',q=>area(q,CX-13,cy-9,CX+13,cy+9,(x,y)=>{if(!i)return null;const k=o(x,y,CX,cy,10.5);return k===3?'#ffffff':k===2?AZUL[4]:k?AZUL[5]:hypot((x-CX)/10.5,(y-cy)/5)<.95?AZUL[2]:null}));
  if(!i){olho(t,CX,cy+1,'#050716');olho(t,CX,cy,AZUL[4])}
  for(const k of [-1,1]){t.peca('#060818',q=>{for(let a=0;a<26;a++)q.ponto(CX+k*7+cos(a/26*2*PI)*3.4,B-23+sin(a/26*2*PI)*3.8,tom(DOURADO,a>12&&a<21?6:3.4,.1,0,0));q.caixa(CX+k*7-1,B-28,3,2,'#f3e0a6')})}
 }
 t.peca('#04050f',q=>{q.bola(CX,s-alt-9,6,6,(x,y,nx,ny)=>tom(DOURADO,4.4-nx*2-ny*2,.1,x,y));gema(q,CX,s-alt-9,5,i?AZUL:VEU)});
});

/* ═══ Espelhos ═══ Vidro em moldura trabalhada sobre um prato giratório. Tempos: "/", de frente, "\". */
function espelho(cs,aro=cs){
 const quadro=i=>{
  const w=46,h=60,CX=23,B=50,t=new Tela(w,h);sombra(t,CX+1,B+1,15,6);
  t.peca(TINTA,q=>{ // prato: pedra embaixo, latão com marcas em cima
   q.bola(CX,B-1,14,6,(x,y,nx,ny)=>tom(ROCHEDO,3.4-nx*1.6-ny*1,0,x,y));area(q,CX-14,B-5,CX+14,B-1,(x,y)=>tom(ROCHEDO,4-(x-CX)*.12,0,x,y));
   q.bola(CX,B-5,14,5.6,(x,y,nx,ny)=>{const r=hypot(nx,ny),an=((Math.atan2(ny,nx)/PI*6+12)%1);return tom(DOURADO,r>.9?5.6-nx-ny*.4:r>.66?(an<.18?1.4:3.8-nx):2.2-nx*.8+(ny<0?.4:0),.12,x,y)});
  });
  const [x0,y0,x1,y1]=i===1?[CX-12,B-7,CX+12,B-7]:[CX-12,B-3,CX+12,B-12],A=28,ch=x=>y0+(y1-y0)*(x-x0)/(x1-x0);
  t.peca(TINTA,q=>{for(let x=x0;x<=x1;x++){const k=(x-x0)/(x1-x0),b=R(ch(x)),c=(k-.5)*2,arco=R((1-sqrt(max(0,1-c*c*.92)))*11);for(let j=0;j<=A-arco;j++){
   const y=b-j,topo=A-arco-j,borda=min(x-x0,x1-x,j,topo),mol=borda<3;
   if(mol){q.ponto(x,y,aro[T(borda===2?1.2:3.5-k*1.3+(topo<2?1.2:0)+(x-x0<1?.8:0)-(j<1?1.6:0)-((x*2+j)%6===0?.9:0))]);continue}
   const f=(x-x0+j*.8)%17;q.ponto(x,y,f<2.2?AZUL[5]:f>4&&f<5.4?AZUL[4]:AZUL[T(1.3+j/A*2.3-k*.6+trama(x,y)*.4)]);
  }}});
  // crista com a pedra da cor do par
  const my=R(ch(CX))-A;t.peca(TINTA,q=>{for(const s of [-1,1])q.tubo([[CX+s*2,my+1,1.6],[CX+s*6,my+1-s*(i===1?0:1.6),1.4],[CX+s*8,my+4-s*(i===1?0:2.6),.8]],aro);gema(q,CX,my-2,5,cs)});
  t.peca(TINTA,q=>{for(const [x,y] of [[x0,y0],[x1,y1]]){q.caixa(x-1,y-1,3,4,aro[2]);q.ponto(x-1,y-1,aro[5])}});
  return t;
 };
 const a=quadro(0),b=quadro(1),c=quadro(0).espelho();return {q:[a,b,c.recorte(-1+1,0,c.w,c.h)],ax:23,ay:50};
}
/* Fonte da luz: cristal erguido por garras de latão. */
const farol=()=>varias(4,50,60,25,50,(t,i)=>{
 const CX=25,B=50;sombra(t,CX+1,B+1,17,6);
 t.peca(TINTA,q=>{for(const [m,y,h] of [[14,B-5,6],[10,B-13,8],[12,B-16,4]])area(q,CX-m,y,CX+m,y+h-1,(x,v)=>tom(m===12?DOURADO:ROCHEDO,(v===y?5.8:v===y+h-1?1.6:3.6)-(x-CX)/m*1.3-0,.1,x,v));olho(q,CX,B-9,AZUL[3])});
 t.peca(TINTA,q=>{for(const s of [-1,1])q.tubo([[CX+s*5,B-16,2.2],[CX+s*14,B-21,2],[CX+s*14,B-32,1.6],[CX+s*9,B-37,.8]],OURO)});
 t.peca('#0b1a4a',q=>{for(let v=0;v<33;v++){const k=v/33,m=k<.32?9*k/.32:9*(1-(k-.32)/.68)**.85;for(let u=-R(m);u<=R(m);u++){const n=u/(m||1),veio=k<.32?abs(u)<.6:n>-.3&&n<-.12;q.ponto(CX+u,B-17-v,AZUL[T((veio?5:n<-.25?4.2:n<.3?3.5:2.2)+[0,.35,.8,.35][i]*(1-abs(n)*.6)-(k<.12?.8:0))])}}});
 for(const [x,y] of [[[37,17],[12,30]],[[40,24],[10,19]],[[36,12],[13,36]],[[39,31],[9,24]]][i]){t.ponto(x,y,'#ffffff');for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])t.ponto(x+a,y+b,AZUL[4])}
});
/* Clarão onde a luz bate no vidro. */
const clarao=()=>varias(3,22,22,11,11,(t,i)=>{const r=[7,9,6][i];for(let k=-r;k<=r;k++){const c=AZUL[abs(k)<2?5:abs(k)<r*.6?4:3];t.ponto(11+k,11,c);t.ponto(11,11+k,c);if(abs(k)<r*.45){t.ponto(11+k,11+k,AZUL[4]);t.ponto(11+k,11-k,AZUL[4])}}t.caixa(10,10,3,3,'#ffffff')});

/* ═══ Lajes ═══ 32×26 de tampo, 7 de lado. Quatro entalhes. */
const laje=()=>varias(4,36,42,18,14,(t,i)=>{
 t.peca('#04050f',q=>{
  area(q,3,28,32,37,(x,y)=>y>35-ruido(x*.5,i)*3?null:tom(ROCHEDO,(y===28?1.4:4.1)-(y-28)*.3-(x-3)/30*.9+((x+i*5)%11===0?-1.2:0),0,x,y));
  area(q,3,2,32,27,(x,y)=>{
   const u=x-17.5,v=y-14.5,e=min(x-3,32-x),f=min(y-2,27-y),b=min(e,f),lu=x-3<y-2+0?0:0;let s=4.35-(x-3)/30*.7+(ruido(x*.22+i*9,y*.25)-.5)*1.1;
   if(b===0)s=x===3||y===2?6:1.7;else if(b===1)s=x===4||y===3?5:2.4;else if(b===4)s=x<17.5&&x-3===4||y<14&&y-2===4?1.6:5;
   const d=hypot(u,v*1.15);if(i%2===0&&abs(d-6.5)<.6)s=v<0?1.7:4.9;if(i%2&&abs(abs(u)+abs(v)*1.1-7.5)<.7)s=v<0?1.7:4.9;if(d<1.6)s=v<0?1.8:4.6;
   if(i===1&&abs(x-24-ruido(y*.5,2)*5)<.7&&y>12||i===3&&abs(y-19+ruido(x*.4,5)*6)<.7&&x<18)s=1;
   if(i===2&&x+y>50)s-=1.8;return tom(LAJEDO,s,0,x,y)});
 });
 if(i===0||i===3)for(let k=0;k<9;k++)t.ponto(4+F(acaso(k,i)*7),24+F(acaso(k,i+4)*4),P.folha[2+k%2]);
});
/* A marca acesa sobre a laje certa: o entalhe se enche de luz. */
const marca=()=>varias(3,36,42,18,14,(t,i)=>{
 area(t,3,2,32,27,(x,y)=>{const b=min(x-3,32-x,y-2,27-y),d=max(abs(x-17.5)/14.5,abs(y-14.5)/12.5),f=[.1,.25,.4][i];
  if(b===0)return AZUL[5];if(b===1)return AZUL[4];if(b===2)return '#3d92e8c0';if(b===4)return AZUL[3];return '#1f4fc0'+(d>.62-f*.5?'b0':'78')});
 const o=(x,y)=>olhao(x,y,17.5,14.5,9.5);area(t,5,4,31,25,(x,y)=>{const k=o(x,y);return k===3?'#ffffff':k===2?AZUL[4]:k?AZUL[5]:null});
});
const estilhaco=()=>varias(3,10,8,5,4,(t,i)=>t.peca(TINTA,q=>q.poli([[1,5,4,1,8,3,6,6],[2,2,7,1,8,5,3,6],[1,3,5,1,7,6,2,6]][i],(x,y)=>tom(LAJEDO,5.6-y*.6,0,x,y))));

/* ═══ Estátuas ═══ Mármore azulado com latão, sobre pedestal de três degraus.
   Tempos: quieta, falando, olhos azuis (verdade), olhos vermelhos (mentira). */
const RUBRO=['#3a0a16','#7a1426','#c22a38','#ff5a4a','#ffb08a'];
const ROCHA=['#12152e','#232b52','#3b4877','#5b6b9c','#8697c0','#b8c7e2','#e8f1fb'];
/* Volume de mármore: luz do alto à esquerda, contraluz azul na beira direita e veios. */
const marmore=(sem=0,mais=0)=>(x,y,nx,ny)=>{
 const nz=sqrt(max(0,1-nx*nx-ny*ny)),v=(nx*-.52+ny*-.68+nz*.52)*4.1+2+mais,r=hypot(nx,ny);
 if(r>.86&&nx>.35&&ny>-.55)return '#4f7fc9';
 const veio=abs(ruido(x*.13+sem,y*.09+sem)-.5)<.022?-1.1:0;return ROCHA[max(0,min(6,F(v+veio+trama(x,y)*.4+.5)))];
};
const M=(v,x,y)=>ROCHA[max(0,min(6,F(v+trama(x,y)*.4+.5)))];
const lat=(v,x,y)=>tom(DOURADO,v,.22,x,y);
function base(t,CX,B){
 sombra(t,CX+3,B,31,9);
 t.peca('#04050f',q=>{
  for(const [m,y,h] of [[29,B-6,8],[25,B-11,5],[20,B-25,14],[24,B-29,4]])area(q,CX-m,y,CX+m,y+h-1,(x,v)=>{const e=(x-CX)/m;
   let k=(v===y?5.8:v===y+1?4.6:v===y+h-1?1.2:3.2)-e*1.1+(acaso(F(x/7),v>>2)>.85?-.5:0);
   if(m===20){const i=abs(x-CX);if(i===17||v===y+1||v===y+h-2)k=v===y+1||x<CX&&i===17?1.4:5;}
   return tom(ROCHEDO,k,0,x,v)});
  area(q,CX-24,B-26,CX+24,B-26,(x,y)=>lat(4.6-(x-CX)/16,x,y));
 });
 olho(t,CX,B-17,'#04050f');olho(t,CX,B-18,AZUL[3]);
 for(const s of [-1,1])for(let k=0;k<9;k++)t.ponto(CX+s*(18+F(acaso(k,s+5)*10)),B-6-F(acaso(k,3)*2),FOLHA[2+k%3]);
}
const olhos=(q,l,i,r=1)=>{for(const [x,y] of l){const c=i===2?AZUL:i===3?RUBRO:null;
 if(c)for(let b=-r-2;b<=r+2;b++)for(let a=-r-2;a<=r+2;a++)if(hypot(a,b)<=r+2.2&&trama(x+a,y+b)>.0)q.ponto(x+a,y+b,c[2]);
 q.caixa(x-r,y-r,r*2+1,r*2+1,c?c[3]:'#04050f');if(c){q.caixa(x-r+1,y-r+1,r*2-1,r*2-1,c[4]);q.ponto(x,y,'#ffffff')}else q.ponto(x-r,y-r,ROCHA[4])}};
const coruja=()=>varias(4,72,106,36,96,(t,i)=>{
 const CX=36,B=96;base(t,CX,B);
 t.peca('#04050f',q=>{q.poli([CX-6,B-32,CX+6,B-32,CX+4,B-24,CX-4,B-24],(x,y)=>M(2.4+((x+y)%3===0?-1:0),x,y));q.bola(CX,B-47,18,20,(x,y,nx,ny)=>{const c=abs(nx)<.62&&ny>-.35,f=F((y+200)/5),u=(x-CX+f%2*3+300)%6,j=(y+200)%5,m=marmore(3);if(!c)return m(x,y,nx,ny);const g=hypot((u-2.5)/3.2,(j+.4)/4.4);return M((g>1?1.3:g>.7?3:4.9)-nx*1.2-max(0,ny)*1.1,x,y)})});
 // asas dobradas, em três fiadas de penas
 for(const s of [-1,1])t.peca('#04050f',q=>{for(let k=2;k>=0;k--)q.poli([CX+s*9,B-62+k*2,CX+s*(21-k),B-52+k*5,CX+s*(21-k*2),B-34+k*5,CX+s*(16-k*2),B-27+k*3,CX+s*(13-k),B-38+k*3],(x,y)=>M((s<0?4.4:2.4)-k*.5-((y*2+x*s+400)%7===0?1.6:0)+((y*2+x*s+400)%7===1?.7:0),x,y))});
 t.peca('#04050f',q=>{q.bola(CX,B-69,18,14,marmore(9));for(const s of [-1,1])q.poli([CX+s*4,B-79,CX+s*18,B-89,CX+s*18,B-70],(x,y)=>M((s<0?5:2.8)-((x*s-CX*s+y+300)%5===0?1.4:0),x,y))});
 // discos do rosto com aro de latão
 for(const s of [-1,1])t.peca('#04050f',q=>q.bola(CX+s*8,B-69,7.4,7.4,(x,y,nx,ny)=>{const r=hypot(nx,ny),an=((Math.atan2(ny,nx)/PI*6+12)%1);return r>.86?lat(5-nx*1.6-ny*1.6,x,y):r>.5?M((an<.22?2.4:4.9)-nx*.8-ny*.8,x,y):M(1.6,x,y)}));
 olhos(t,[[CX-8,B-69],[CX+8,B-69]],i,2);
 t.peca('#04050f',q=>{if(i===1)q.poli([CX-3,B-62,CX+4,B-62,CX+.5,B-54],(x,y)=>lat(2,x,y));q.poli([CX-4,B-69,CX+5,B-69,CX+.5,i===1?B-62:B-59],(x,y)=>lat(5.4-(x-CX)*.6,x,y))});
 for(const s of [-1,1])t.peca('#04050f',q=>{for(const k of [0,4,8])q.tubo([[CX+s*9-4+k,B-31,1.6],[CX+s*9-4+k,B-27,1]],DOURADO[1])});
});
const sapo=()=>varias(4,80,100,40,90,(t,i)=>{
 const CX=40,B=90,ab=i===1?6:0,m=marmore(5);base(t,CX,B);
 for(const s of [-1,1])t.peca('#04050f',q=>{q.bola(CX+s*21,B-39,10,11,marmore(2,s<0?.2:-.4));q.bola(CX+s*22,B-31,9,3.6,marmore(1));for(const k of [-6,0,6])q.bola(CX+s*24+k,B-29,2.4,1.8,marmore(0,.4))});
 t.peca('#04050f',q=>q.bola(CX,B-47,24,18,m));
 t.peca(null,q=>q.bola(CX,B-39,17,10,(x,y,nx,ny)=>{const j=(y+200)%4;return M((j===3?2.2:j===0?5.8:4.8)-nx*1.3-max(0,ny)*1.4,x,y)}));
 for(const s of [-1,1])t.peca('#04050f',q=>{q.tubo([[CX+s*15,B-36,3.4],[CX+s*12,B-30,2.6]],ROCHA.slice(1));for(const k of [-4,0,4])q.bola(CX+s*12+k,B-29,1.9,1.6,marmore(0,.5))});
 for(const s of [-1,1])t.peca('#04050f',q=>q.bola(CX+s*13,B-63,8,8,marmore(7)));
 for(const s of [-1,1])t.bola(CX+s*13,B-63,5,5,(x,y,nx,ny)=>M(5.4-nx-ny,x,y));
 olhos(t,[[CX-13,B-63],[CX+13,B-63]],i,2);
 // boca larga: linha funda e lábio claro
 for(let x=-19;x<=19;x++){const y=B-51-R(x*x*.018)+3;for(let j=1;j<=ab;j++)if(abs(x)<18-j*1.5)t.ponto(CX+x,y+j,j===ab?ROCHA[5]:j>2&&abs(x)<7?'#6a2446':'#04050f');t.ponto(CX+x,y,'#04050f');t.ponto(CX+x,y-1,M(5.2-x*.05,CX+x,y))}
 for(const [x,y,r] of [[-9,-58,1.4],[3,-60,1.8],[19,-52,1.6],[-20,-50,1.8],[17,-44,1.4],[-4,-57,1]])t.bola(CX+x,B+y,r,r,(u,v,nx,ny)=>M(4.8-nx*2-ny*2,u,v));
 // monóculo com corrente, gola e cartola torta de barão
 t.peca(null,q=>{for(let a=0;a<44;a++)q.ponto(CX+13+cos(a/44*2*PI)*7.4,B-63+sin(a/44*2*PI)*7.4,lat(a>20&&a<36?6.4:4,0,0));for(let k=0;k<16;k++)if(k%2===0)q.ponto(CX+20+sin(k*.25)*3,B-60+k,lat(5,0,0))});
 t.peca('#04050f',q=>{area(q,CX-9,B-84,CX+4,B-70,(x,y)=>{const e=x-CX+2-(B-70-y)*.12;return abs(e)>6?null:y>B-75?lat(5-e*.3,x,y):M((y===B-84?5.6:3.4)-e*.35,x,y)});area(q,CX-12,B-70,CX+8,B-68,(x,y)=>M((y===B-70?5.6:2.4)-(x-CX)*.1,x,y))});
});
const caveira=()=>varias(4,72,110,36,100,(t,i)=>{
 const CX=36,B=100,ab=i===1?5:0;base(t,CX,B);
 // hábito com dobras fundas e mangas juntas
 t.peca('#04050f',q=>q.poli([CX-20,B-30,CX-21,B-46,CX-15,B-62,CX+15,B-62,CX+21,B-46,CX+20,B-30],(x,y)=>{const d=((x-CX)*(1+(B-30-y)*.012)+300)%8;return M(4.2-(x-CX)/14-(d<1?2.4:d<2.2?-.9:d>6?.7:0)-(y>B-33?.8:0),x,y)}));
 t.peca('#04050f',q=>{q.poli([CX-17,B-58,CX-6,B-50,CX-5,B-40,CX-19,B-42],(x,y)=>M(4.8-(y-B+58)*.12-((x+y)%6===0?1:0),x,y));q.poli([CX+17,B-58,CX+6,B-50,CX+5,B-40,CX+19,B-42],(x,y)=>M(3.2-(y-B+58)*.12-((x-y+300)%6===0?1:0),x,y));q.bola(CX,B-44,6.5,4,marmore(1,.8))});
 for(let k=-4;k<=4;k+=2)t.linha(CX+k,B-46,CX+k*.6,B-42,ROCHA[1]);
 // capuz pontudo com forro escuro
 t.peca('#04050f',q=>q.poli([CX-19,B-55,CX-20,B-72,CX-13,B-87,CX+1,B-96,CX+13,B-87,CX+20,B-72,CX+19,B-55,CX+8,B-51,CX-8,B-51],(x,y)=>{const e=hypot((x-CX)/20,(y-B+70)/26);return e>.95&&x>CX+8?'#4f7fc9':M(4.6-(x-CX)/12-(y-B+96)*.02-(abs(x-CX+(y-B+90)*.12)<.7&&y<B-82?1.6:0)-(((x-CX)*.6+y+300)%9<1&&abs(x-CX)>13?1.2:0),x,y)}));
 area(t,CX-14,B-86,CX+14,B-54,(x,y)=>{const r=hypot((x-CX)/13,(y-B+69)/15);return r>1?null:r>.88?lat(4.8-(x-CX)*.12-(y-B+69)*.06,x,y):'#04050f'});
 t.peca(TINTA,q=>{q.bola(CX,B-71,10,9.6,marmore(4,.9));area(q,CX-6,B-64,CX+6,B-59,(x,y)=>M(5-(x-CX)/5,x,y));area(q,CX-6,B-58+ab,CX+6,B-55+ab,(x,y)=>M(4-(x-CX)/5-(y===B-55+ab?1:0),x,y))});
 if(ab)t.caixa(CX-5,B-58,11,ab,'#04050f');for(let k=-5;k<=5;k+=2){t.linha(CX+k,B-61,CX+k,B-59,ROCHA[1]);if(ab)t.ponto(CX+k,B-58+ab,ROCHA[1])}
 olhos(t,[[CX-4,B-71],[CX+5,B-71]],i,2);t.caixa(CX,B-67,2,2,'#04050f');t.linha(CX+5,B-79,CX+3,B-75,ROCHA[2]);
 // corda com nós e chave falsa pendurada
 t.peca('#04050f',q=>{for(let x=-19;x<=19;x++)q.caixa(CX+x,B-37+R(x*x*-.004),1,3,lat((x+40)%3===0?2.4:5-x*.06,0,0));for(const [x,l] of [[8,8],[11,11]])for(let j=0;j<l;j++)q.caixa(CX+x,B-35+j,2,1,lat(j%4===3?6.4:4,0,0))});
});

/* ═══ Prêmio ═══ */
const altar=()=>uma(60,52,30,42,t=>{sombra(t,32,43,24,8);
 t.peca('#04050f',q=>{
  for(const [m,y,h] of [[23,37,7],[19,32,5],[13,17,15],[19,11,6]])area(q,30-m,y,30+m,y+h-1,(x,v)=>{const e=(x-30)/m;return tom(ROCHEDO,(v===y?6:v===y+1?4.8:v===y+h-1?1.4:3.5)-e*1.2-(m===13&&(abs(x-30)%5===4)?1.5:0),0,x,v)});
  area(q,11,14,49,14,(x,y)=>lat(5-(x-30)/14,x,y));
  // almofada de veludo com borlas
  q.bola(30,8,16,5,(x,y,nx,ny)=>tom(VELUDO,5-nx*1.4-ny*2.2-(abs(nx)<.12&&ny>0?1:0),.05,x,y));for(const s of [-1,1]){q.caixa(30+s*16-1,8,3,3,lat(5,0,0));q.caixa(30+s*16,11,1,4,lat(3.4,0,0))}
 });olho(t,30,25,'#04050f');olho(t,30,24,DOURADO[1][5])});
/* Fogo de vela e de braseiro: miolo claro, corpo dourado, ponta rubra que lambe para os lados. */
const CHAMA=['#7a1f2a','#c8432c','#f5862f','#ffc552','#fff3b8'];
function chama(t,cx,y,m,h,i,sem=0){for(let j=0;j<h;j++){const k=j/h,w=m*sin(min(1,k*2.1+.32)*PI*.5)*(1-k)**.62,des=sin(i*1.57+k*4.4+sem)*k*k*m*.75;for(let u=-Math.ceil(w);u<=w;u++){const n=abs(u)/(w+.4);if(n>1)continue;t.ponto(cx+u+des,y-j,CHAMA[max(0,min(4,F(4.9-n*2.1-k*3+trama(cx+u,y-j)*.6)))])}}}
/* Três velas gastas num prato. */
const vela=()=>varias(4,30,42,15,36,(t,i)=>{sombra(t,16,36,12,4);
 t.peca('#04050f',q=>{q.bola(15,35,11,3.4,(x,y,nx,ny)=>lat(4.6-nx*1.6-ny*1.4,x,y));for(const [x,h] of [[9,11],[21,8],[15,17]]){area(q,x-2,34-h,x+2,34,(u,v)=>['#8a7da6','#c9bcd0','#f1e4d6','#fff8e6'][max(0,min(3,F(3.6-(u-x+2)*.7+(v<36-h?.8:0)-(v>31?.6:0))))]);q.caixa(x-3,36-h,1,3+x%3,'#fff8e6')}});
 for(const [x,h,s] of [[9,11,1],[21,8,3],[15,17,0]])chama(t,x,33-h,x===15?2.6:2,x===15?11:8,i,s);
});
/* Braseiro da escada: taça de ferro com carvão. */
const braseiro=()=>varias(4,36,58,18,52,(t,i)=>{sombra(t,19,52,13,4);
 t.peca('#04050f',q=>{for(const s of [-1,1])q.tubo([[18+s*10,51,1.4],[18+s*3,40,1.3],[18+s*8,31,1.3]],ROCHEDO[1]);q.tubo([[18,51,1.4],[18,40,1.6]],ROCHEDO[1]);q.bola(18,28,12,7,(x,y,nx,ny)=>ny<-.25?null:tom(ROCHEDO,4.6-nx*1.6-ny*1.6,.6,x,y));area(q,5,25,31,27,(x,y)=>lat((y===25?6:3.6)-(x-18)*.08,x,y))});
 for(let x=-10;x<=10;x++)if(acaso(x+30,i)>.3)t.ponto(18+x,24,CHAMA[1+F(acaso(x+40,i)*3)]);
 chama(t,12,25,4,13,i,2);chama(t,24,25,4,12,i,4);chama(t,18,25,6.4,23,i);
 for(let k=0;k<3;k++){const u=(i/4+k/3)%1;t.ponto(18+sin(k*3+u*5)*8,14-u*13,CHAMA[u<.5?3:1])}
});

const TRONCO0=['#1c0f1c','#3b2028','#643a35','#935d43','#c18a58','#e8bf86'];
/* ═══ Peças das salas novas ═══ */
/* Pátio: a sala sem o tapete, para os puzzles que usam o piso inteiro. */
const cenarios=require('./ruinas-cenarios.cjs')({Tela,uma,cena,X0,X1,Y0,Y1,longe,area,muro,piso,escombro,ramos,tom,trama,ruido,acaso,ogiva,olho,pocas,material,ROCHEDO,LAJEDO,VELUDO,VIDRACA,DOURADO,VITRAL,FOLHA,AZUL,VEU,OURO,W,H,MURO_Y,VAOS,TINTA,R,F,abs,min,max,hypot,sin,cos,PI});
/* Pedras que cantam: menires com uma runa funda. Pares: apagada, acesa. */
const CANTO=[AZUL,VEU,SANGUE0(),OURO,FOLHA];
function SANGUE0(){return ['#2a0718','#5e0f2b','#9c1c3c','#d8394f','#ff7a72','#ffd0c0']}
const RUNA=[
 ['....#....','...###...','..#.#.#..','.#..#..#.','....#....','....#....','..#.#.#..','...###...','....#....'],
 ['..#####..','.#.....#.','#..###..#','#.#...#.#','#.#.#.#.#','#.#..##.#','#..#....#','.#..####.','..#......'],
 ['#...#...#','##..#..##','.##.#.##.','..#####..','....#....','...###...','..##.##..','.##...##.','##.....##'],
 ['...###...','..#...#..','.#..#..#.','....#....','#########','....#....','.#..#..#.','..#...#..','...###...'],
 ['....#....','...#.#...','..#...#..','.#..#..#.','#..###..#','....#....','.#######.','....#....','....#....']];
/* Placas de pisar: latão, azul e violeta; cada uma solta e apertada. */
const placa=()=>varias(6,36,30,18,15,(t,n)=>{
 const cs=[DOURADO[0].slice(1),['#0a1238',...AZUL],['#140c33',...VEU]][n>>1],on=n&1;
 area(t,3,2,32,27,(x,y)=>{const i=x-3,j=y-2,b=min(i,29-i,j,25-j),d=max(abs(x-17.5)/14.5,abs(y-14.5)/12.5);if(b===0&&(i<2||i>27)&&(j<2||j>23))return null;
  if(b===0)return '#04050f';if(b<3)return tom(ROCHEDO,(j<3||i<3?(on?2:5.4):(on?5:2)),0,x,y);if(b===3)return '#060818';
  const v=(on?5:3.1)-(x-17)/30-(y-14)/26+trama(x,y)*.4+(b===4?.9:0);return cs[max(0,min(6,F(v)))]});
 area(t,6,5,29,24,(x,y)=>{const k=olhao(x,y,17.5,14.5,8.6);return k===3?'#ffffff':k===2?cs[on?6:1]:k?cs[on?6:5]:null});
});
/* Sombras: três figuras de 180×60 cortadas em três quadrados que giram. */
const FIGURAS=[
 // navio de três mastros sobre as ondas
 q=>{const c='#1a1440';q.poli([12,40,30,42,150,42,172,34,164,50,150,55,34,55,22,50],c);for(const [x,h] of [[46,30],[90,37],[134,28]]){q.caixa(x-1,42-h,2,h,c);q.poli([x+3,44-h,x+19,48-h*.7,x+20,37,x+3,39],c);q.poli([x-3,46-h,x-13,37,x-3,38],c)}q.poli([91,5,103,8,91,11],c);q.poli([166,36,178,27,170,38],c);for(let x=6;x<176;x+=11)q.poli([x,59,x+5,56,x+11,59],c);q.caixa(24,34,14,8,c);q.caixa(22,31,5,5,c)},
 // dragão comprido: cabeça à esquerda, asa no meio, cauda à direita
 q=>{const c='#1a1440';q.tubo([[24,22,5],[34,34,6],[56,44,8],[88,42,10],[118,46,7],[142,42,5],[158,28,3.4],[166,14,2]],c);q.poli([28,14,18,12,4,22,8,26,20,27,30,28],c);q.poli([8,28,20,29,16,33],c);q.poli([26,14,34,4,31,17],c);q.poli([22,12,26,3,27,14],c);q.poli([74,40,66,16,84,4,82,14,98,6,97,17,114,14,102,38],c);for(const x of [58,104]){q.poli([x,46,x+10,48,x+7,58,x-4,58],c)}q.poli([160,16,166,2,176,10,170,18],c);for(let k=0;k<5;k++)q.poli([118+k*8,40-k*2.5,122+k*8,32-k*3.4,126+k*8,38-k*3],c)},
 // castelo torto, com a lua e uma bandeira
 q=>{const c='#1a1440';q.poli([4,59,4,50,30,44,60,47,120,45,150,48,176,59],c);for(const [x,w,y] of [[14,16,24],[66,24,16],[96,20,24],[142,20,30]]){q.caixa(x,y,w,34,c);for(let k=0;k<w;k+=6)q.caixa(x+k,y-4,3,4,c)}q.poli([64,13,78,0,92,13],c);q.poli([140,27,152,12,164,27],c);q.caixa(30,36,40,12,c);q.caixa(114,38,30,10,c);q.caixa(22,8,2,14,c);q.poli([24,8,38,12,24,16],c);q.bola(126,13,9,9,()=>c);for(const [x,y] of [[76,26],[104,34],[20,32],[150,38]])for(let j=0;j<7;j++)for(let i=0;i<4;i++){const k=((y+j)*q.w+x+i)*4;q.d[k+3]=0}},
];
const inteira=n=>{const t=new Tela(180,60);FIGURAS[n](t);return t};
const figura=n=>()=>{const f=inteira(n);return varias(3,62,62,31,31,(t,i)=>{for(let y=0;y<60;y++)for(let x=0;x<60;x++)if(f.cheio(x+i*60,y))t.ponto(x+1,y+1,trama(x,y)>.3?'#241c56':'#1a1440')})};
/* Contorno costurado em ouro: o lugar que a sombra precisa preencher. */
const contorno=n=>()=>{const f=inteira(n);return varias(3,62,62,31,31,(t,i)=>{for(let y=-1;y<=60;y++)for(let x=0;x<60;x++){const X=x+i*60;if(!f.cheio(X,y)&&(f.cheio(X+1,y)||f.cheio(X-1,y)||f.cheio(X,y+1)||f.cheio(X,y-1)))t.ponto(x+1,y+1,(X+y)%5<3?'#b0702a':'#f0c26a')}})};
const novas=require('./ruinas-pecas.cjs')({uma,varias,area,sombra,tom,trama,ruido,acaso,olho,marmore,M,lat,silhar,ROCHEDO,LAJEDO,DOURADO,TRONCO0,ROCHA,FOLHA,AZUL,VEU,OURO,RUBRO,CANTO,RUNA,SANGUE:SANGUE0(),R,F,abs,min,max,hypot,sin,cos,PI,Tela});
const {petala,...proprios}=cenarios;
const cenas={fora,sala,cripta,abismo,...proprios};
const pecas={petala,...novas,placa,po:()=>poeira(0),...Object.fromEntries([0,1,2].flatMap(n=>[['figura'+n,figura(n)],['contorno'+n,contorno(n)]])),raios,porta,espelho_ouro:()=>espelho(OURO),espelho_violeta:()=>espelho(VEU),espelho_rubro:()=>espelho(P.rubi),farol,clarao,laje,marca,estilhaco,coruja,sapo,caveira,altar,vela,braseiro};

/* ═══ Efeitos dos amuletos na arena ═══ */
const raiz=()=>varias(8,64,34,32,18,(t,i)=>{
 const k=(i+1)/8,cs=['#1c0f1c','#3b2028','#643a35','#935d43','#c18a58','#e8bf86'];
 for(let n=0;n<8;n++){const a=n/8*2*PI+.35,l=(13+acaso(n,3)*13)*min(1,k*1.25-acaso(n,6)*.2);if(l<3)continue;const p=[];let x=32+cos(a)*6,y=18+sin(a)*3,g=a;for(let j=0;j<=8;j++){const u=j/8;p.push([x,y-sin(u*PI)*2.6,2.5*(1-u*.78)]);g=a+sin(u*4+n*2)*.75;x+=cos(g)*l/8;y+=sin(g)*l/15}
  for(const [u,v] of p)t.caixa(u-1,v+3,3,1,'#05081870');t.peca(TINTA,q=>q.tubo(p,(u,v,nx,ny)=>cs[max(1,min(5,F(3.6-nx*.8-ny*1.9)))]));
  if(k>.6){const [u,v]=p[4+n%3],d=n%2?1:-1;t.peca('#07161b',q=>q.poli([u,v-1,u+d*3,v-5,u+d*6,v-4,u+d*3,v-1],FOLHA[4]));t.linha(u+d,v-2,u+d*4,v-4,FOLHA[5]);if(k>.9&&n%3===0){t.caixa(u-d*2-1,v-4,3,3,'#f4faff');t.ponto(u-d*2,v-3,OURO[4])}}}
 if(i<4)for(let n=0;n<10;n++){const a=n/10*2*PI,d=8+i*4;t.caixa(32+cos(a)*d,17+sin(a)*d*.45-sin(i/4*PI)*6*acaso(n,2),2,2,cs[2+n%3])}
});
/* A casca estoura em cacos que saem do contorno do corpo. */
const casca=()=>varias(7,72,64,36,56,(t,i)=>{
 const k=i/6;
 for(let n=0;n<13;n++){
  // nasce espalhada pelo corpo e cai para os dois lados
  const u=(n%2?1:-1)*(3+acaso(n,2)*8),y0=29+n*2,x=36+u*(1+k*2.3)+(n%2?1:-1)*k*6*acaso(n,7),y=y0-sin(k*PI)*7*acaso(n,3)+k*k*(54-y0),m=(2.9-k*1.1)*(.7+acaso(n,5)*.6),g=n+k*(n%2?4:-4);
  t.peca(TINTA,q=>q.poli([x+cos(g)*m*1.5,y+sin(g)*m*1.5,x+cos(g+2.2)*m,y+sin(g+2.2)*m,x+cos(g+4)*m,y+sin(g+4)*m],P.arenito[n%3+3]));
 }
});
/* Estouro baixo e sujo: labareda rasgada que sobe, abre buracos e vira fiapos de fumaça. */
const estouro=()=>varias(9,64,64,32,52,(t,i)=>{
 const k=i/8,FOGO=['#5a1626','#a92e24','#ee6c26','#ffb340','#fff0b0'],FUMO=['#191628','#2c2740','#474060'],abre=1-(1-min(1,k*1.7))**3,cy=44-k*15;
 for(let y=2;y<56;y++)for(let x=2;x<62;x++){
  const dx=(x-32)/(6+abre*17),dy=(y-cy)/(y<cy?5+abre*19:4+abre*9),an=Math.atan2(dy,dx),d=hypot(dx,dy);
  const lingua=ruido(an*2.6+9,i*.35)*.55+ruido(x*.23+i,y*.19+i*1.1)*.5,cheia=1.12-d-lingua*.62;if(cheia<0)continue;
  const furo=ruido(x*.31-i*.4,y*.27+i*1.3)+trama(x,y)*.22;if(furo<(k-.3)*1.35)continue;
  const calor=cheia*4.2+2.1-k*6.4+trama(x,y)*.9;
  t.ponto(x,y,calor>0?FOGO[min(4,F(calor))]:FUMO[max(0,min(2,F(2.4+calor*.5+trama(x,y))))]);
 }
 for(let n=0;n<10&&k<.8;n++){const a=acaso(n,8)*2*PI,d=9+k*26*(.5+acaso(n,9)*.7);t.caixa(32+cos(a)*d,41+sin(a)*d*.55-k*10,k<.35?2:1,k<.35?2:1,FOGO[k<.4?4:2])}
});
/* ═══ Os amuletos ═══ Um quadro por amuleto, na ordem de MXAmuletos.LISTA. Todos pendem do mesmo
   cordão com argola de ouro; o corpo de cada um conta o que ele faz. */
const FERRO=['#070814','#14172c','#262c4a','#414a70','#6b779f','#aab8d8'],OSSO=['#4a4263','#81779a','#b8abc0','#e2d6d4','#fbf4e6','#ffffff'],SANGUE=['#2a0718','#5e0f2b','#9c1c3c','#d8394f','#ff7a72','#ffc4b0'],TRONCO=['#1c0f1c','#3b2028','#643a35','#935d43','#c18a58','#e8bf86'];
const vol=(cs,o={})=>(x,y,nx,ny)=>{const nz=sqrt(max(0,1-nx*nx-ny*ny)),r=hypot(nx,ny);if(o.contra&&r>.84&&nx>.2&&ny>.1)return o.contra;return cs[T((nx*-.52+ny*-.68+nz*.52)*3.3+1.7+(o.mais||0)+trama(x,y)*.4)]};
function cordao(t,cx,y){
 t.peca(TINTA,q=>{for(const s of [-1,1])q.tubo([[cx+s*17,0,1.1],[cx+s*12,y*.45,1.1],[cx+s*2,y-3,1.1]],(x,yy)=>TRONCO[(x*s+yy*2+99)%4<2?4:2])});
 t.peca(TINTA,q=>{for(let a=0;a<28;a++){const c=cos(a/28*2*PI),s=sin(a/28*2*PI);q.caixa(cx+c*3.2-.5,y+s*3.2-.5,2,2,OURO[T(3.2-c*1.3-s*1.5)])}});
}
const aroOuro=(q,cx,cy,r,l=2.6)=>area(q,cx-r-l,cy-r-l,cx+r+l,cy+r+l,(x,y)=>{const d=hypot(x-cx,y-cy);if(d<r||d>r+l)return null;const n=(x-cx+y-cy)/(r*1.5);return OURO[T((d>r+l-1?3.7:d<r+1?1.4:3)-n*1.6)]});
const joias=()=>({q:[
 // Passo Fantasma: a bota e as duas pegadas de luz que ela deixa
 t=>{const bota=dx=>[21,19,32,19,31.5,27,33,32,38,35,43,38,44.5,42,44,46,30,46,28,43.5,26,46,19,46,18.5,41,21,34,21.5,27].map((v,k)=>k%2?v:v+dx);
  t.peca(null,q=>q.poli(bota(-14),(x,y)=>trama(x,y)>.12?'#3d92e8':null));t.peca(null,q=>q.poli(bota(-7),(x,y)=>trama(x,y)>-.2?'#2f78d4':null));
  t.peca(TINTA,q=>q.poli(bota(0),(x,y)=>AZUL[T(4.5-(x-19)/11+(y<34&&x<24?.8:0)-(y>41?.7:0)+(x>36&&y<39?1.3:0)+trama(x,y)*.4)]));
  t.peca(TINTA,q=>{q.poli([18,44,28,44,30,46,45,44.5,45,48,30,49,28,47,18,48.5],(x,y)=>OURO[T(4.6-(y-44)*.6-(x-18)/18)]);q.poli([19,17,34,16,34,21,19,22],(x,y)=>OURO[T(4.8-(y-17)*.55-(x-19)/12)])});
  for(const [x,y] of [[27,26],[28,30],[31,34]]){t.linha(x-3,y+1,x+4,y-1,OURO[2]);t.linha(x-3,y,x+4,y-2,OURO[5])}gema(t,23,40,3,VEU);
  t.peca(TINTA,q=>{for(const [l,y,c] of [[13,24,0],[9,28,1],[5,32,2]])for(let k=0;k<=l;k++){const h=3.4*(1-k/l*.75);for(let v=0;v<h;v++)q.ponto(32+k,y-k*.62+v,OSSO[T(4.7-v*.8-c*.3)])}});},
 // Último Suspiro: ampulheta com o grão que falta
 t=>{t.peca(TINTA,q=>area(q,12,19,36,48,(x,y)=>{const v=(y-33.5)/14.5,m=2+10*abs(v)**.75,e=abs(x-24);if(e>m)return null;const areia=y>33?y>45-3.6*(1-(e/10)**2)*1.6:y<26&&y>22.5+e*.12;return areia?SANGUE[T(3.8-(x-24)*.12+(acaso(x,y)>.75?1:0))]:e>m-1.4?AZUL[x<24?5:3]:x-24<-m*.35&&x-24>-m*.6?AZUL[5]:AZUL[T(1.5+abs(v)*.8-(x-24)*.04)]}));
  for(let y=26;y<44;y+=2)t.ponto(24,y,SANGUE[4]);t.caixa(23,34,3,3,SANGUE[4]);t.ponto(24,35,'#ffffff');for(const [a,b] of [[-3,0],[3,0],[0,-3],[0,3]])t.ponto(24+a,35+b,SANGUE[5]);
  t.peca(TINTA,q=>{for(const y of [15,46]){area(q,9,y,39,y+5,(x,v)=>OURO[T((v===y?5:v===y+1?4:v===y+5?1:2.7)-(x-9)/17)])}for(const x of [11,37])for(let y=21;y<46;y++)q.caixa(x-1,y,3,1,OURO[T(((y-21)%8<2?4.8:3)-(x>24?1.2:0))])});
  t.peca(TINTA,q=>{q.bola(24,17,4.2,3.6,vol(OSSO,{mais:.6}));q.caixa(22,20,5,2,OSSO[3])});t.caixa(22,16,2,2,TINTA);t.caixa(25,16,2,2,TINTA);},
 // Moeda Faminta: ouro com dentes
 t=>{t.peca(TINTA,q=>{q.bola(25,34,16,16,(x,y)=>OURO[T(1.4)]);q.bola(23,33,16,16,(x,y,nx,ny)=>{const r=hypot(nx,ny);return OURO[T(r>.88?4.4-nx*1.4-ny*1.4:r>.8?1:3-nx*.9-ny*.9+trama(x,y)*.4)]})});
  for(let a=0;a<28;a++)t.ponto(23+cos(a/28*2*PI)*15.2,33+sin(a/28*2*PI)*15.2,OURO[a%2?1:5]);
  t.peca(TINTA,q=>q.poli([10.5,33,17,35,23,35.6,29,35,35.5,33,33,41,27,45.5,23,46,19,45.5,13,41],(x,y)=>y>41?SANGUE[T(3-(y-41)*.3)]:'#1a0610'));
  for(let k=0;k<6;k++){const x=12+k*4;t.peca(null,q=>{q.poli([x,34.5,x+4,34.5+(k>0&&k<5?1:0),x+2,40],(u,v)=>OSSO[T(4.6-(u-x)*.7)]);if(k>0&&k<5)q.poli([x+.5,45,x+4,45,x+2,41],(u,v)=>OSSO[T(3.8-(u-x)*.7)])})}
  for(const s of [-1,1]){t.peca(TINTA,q=>q.bola(23+s*6,26,4,4,(x,y,nx,ny)=>OSSO[T(4.4-nx-ny)]));t.caixa(23+s*6-(s>0?1:0),25,2,3,SANGUE[2]);t.linha(23+s*2,24,23+s*10,20,OURO[0],2)}
  t.peca(TINTA,q=>{q.bola(38,45,4.4,4.4,(x,y,nx,ny)=>hypot(x-41,y-42)<3?null:OURO[T(4-nx*1.4-ny*1.4)])});},
 // Casca Vazia: caracol fóssil de ouro velho, com luz na fresta
 t=>{t.peca(TINTA,q=>{q.poli([8,46,14,41,30,42,42,40,44,46,38,49,12,49],(x,y)=>OSSO[T(4.4-(y-40)*.35-(x-8)/22)]);q.bola(24,31,16,15,(x,y,nx,ny)=>{const r=hypot(x-22,(y-32)*1.05),an=Math.atan2(y-32,x-22),k=((r-an*2.05/2+60)/6.4)%1,es=((an*3.6+r*.32+90)%1);return P.arenito[T((k<.17?.4:4.5-abs(k-.46)*2.6)-nx*1.1-ny*1.1+(es<.22?-1:.2)+trama(x,y)*.3)]})});
  t.peca(null,q=>{for(const [x,y,u,v] of [[34,17,30,24],[30,24,35,28],[35,28,31,35],[35,28,39,31]]){q.linha(x,y,u,v,TINTA,3);q.linha(x+1,y+1,u+1,v+1,AZUL[4])}});gema(t,22,32,3,AZUL);
  t.peca(TINTA,q=>area(q,14,45,38,47,(x,y)=>OURO[T((y===45?4.8:2.6)-(x-14)/14)]));},
 // Pavio Curto: bomba de ferro com careta em brasa
 t=>{t.peca(TINTA,q=>q.bola(23,35,14.5,14,vol(FERRO,{contra:'#d2592c'})));t.peca(TINTA,q=>{for(let x=-14;x<=14;x++){const y=30+R(sqrt(max(0,1-(x/14.5)**2))*2.4);q.caixa(23+x,y-3,1,3,OURO[T(3.8-x*.11)])}});
  for(const s of [-1,1])t.peca(null,q=>q.poli([23+s*3,36.5,23+s*10,33.6,23+s*9,38.4,23+s*4,39],(x,y)=>CHAMA[T(4.4-abs(y-37))]));
  t.peca(null,q=>q.poli([13,40.5,17,42.4,19,41,21.5,43.4,24,41.4,26.5,43.4,29,41,31,42.4,34,40.5,30,46,23,47.4,17,46],(x,y)=>CHAMA[max(1,min(4,F(4.6-abs(x-23)*.17-(y-42)*.25)))]));
  t.peca(TINTA,q=>{area(q,18,16,29,22,(x,y)=>FERRO[T((y===16?5:3.4)-(x-18)*.22)])});t.peca(TINTA,q=>q.tubo([[24,17,1.4],[29,12,1.4],[35,13,1.4],[38,18,1.2]],(x,y)=>TRONCO[(x+y)%3?4:2]));
  for(const [a,l] of [[0,6],[45,4],[90,6],[135,4],[180,6],[225,4],[270,6],[315,4]])for(let k=1;k<=l;k++)t.ponto(39+cos(a*PI/180)*k,19+sin(a*PI/180)*k,CHAMA[k<3?4:k<5?3:2]);t.caixa(38,18,3,3,'#ffffff');},
 // Pés de Raiz: semente com miolo de âmbar agarrada por raízes
 t=>{t.peca(TINTA,q=>{for(const p of [[[20,36,3],[11,40,2.2],[8,47,1.4],[4,49,.7]],[[28,36,3],[37,40,2.2],[40,47,1.4],[44,49,.7]],[[22,40,2.6],[19,46,1.8],[20,51,.8]],[[27,40,2.4],[31,46,1.7],[29,51,.8]],[[17,30,2],[10,32,1.4],[6,37,.8]],[[32,30,2],[39,31,1.4],[43,36,.8]]])q.tubo(p,TRONCO)});
  t.peca(TINTA,q=>q.bola(24,31,11,12,(x,y,nx,ny)=>{const k=(abs(nx)*7+ruido(y*.2,3)*2+20)%2;return TRONCO[T(3.4-nx*1.4-ny*1.2-(k<.5?1.5:0)+trama(x,y)*.4)]}));
  t.peca(OURO[1],q=>q.bola(24,32,5,6.4,(x,y,nx,ny)=>CHAMA[T(3.4-nx*.7-ny*1.1-hypot(nx,ny)*.8+1)]));t.caixa(22,28,2,3,'#ffffff');
  for(const [x,y,s,k] of [[17,19,-1,0],[31,18,1,-1],[24,16,1,0]])t.peca(TINTA,q=>{for(let j=0;j<10;j++){const w=sin(min(1,(j+1)/9)*PI)*3.2;for(let i=-R(w);i<=R(w);i++)q.ponto(x+s*j*.9,y-j*.35+i+2,P.folha[i===0?2:T(4.6+k-(i>0?1.2:0)-j*.1)])}});},
 // Coração Emprestado: rubi rachado, costurado com fio de ouro
 t=>{t.peca(TINTA,q=>{q.tubo([[19,22,3],[17,15,2.4]],SANGUE);q.tubo([[28,22,3.4],[31,14,2.6],[36,13,2]],SANGUE)});
  t.peca(TINTA,q=>{const den=(x,y)=>{const u=(x-24)/16,v=-(y-33)/15;return (u*u+v*v-.62)**3-u*u*v*v*v<0};area(q,6,16,42,50,(x,y)=>{if(!den(x,y))return null;const u=(x-24)/15,v=(y-32)/16,f=abs(u)*.9+(v>.1?.25:0);if(!den(x+2,y+2)&&x>24)return SANGUE[4];return SANGUE[T(2.1-u*.9-v*1.5-f*.35+((F((x-y*.6+90)/7)%2)?.45:-.2)+trama(x,y)*.5)]})});
  t.caixa(14,25,5,2,SANGUE[5]);t.caixa(13,26,2,3,SANGUE[4]);
  t.traco([29,20,25,26,29,31,23,37,25,43],TINTA,2);for(const [x,y] of [[28,24],[28,30],[26,35],[25,41]]){t.peca(TINTA,q=>{q.linha(x-3,y+1,x+3,y-1,OURO[4]);q.linha(x-3,y+2,x+3,y,OURO[2])});t.ponto(x-3,y+1,OURO[5])}},
 // Sombra Atrasada: máscara de osso e a outra, que chega depois
 t=>{const mas=(dx,dy,cor)=>q=>q.poli([12+dx,19+dy,18+dx,23+dy,24+dx,21+dy,30+dx,23+dy,36+dx,19+dy,36+dx,32+dy,32+dx,41+dy,24+dx,48+dy,16+dx,41+dy,12+dx,32+dy],cor);
  t.peca(null,mas(9,2,(x,y)=>trama(x,y)>-.1?VEU[1]+'d0':null));t.peca(TINTA,mas(5,0,(x,y)=>VEU[T(2.6-(x-30)/14+trama(x,y)*.6)]));t.caixa(38,30,3,3,VEU[5]);
  t.peca(TINTA,mas(-4,0,(x,y)=>OSSO[T(4.4-(x-20)/11-(y-30)/22+(abs(x-20)<1?.7:0)+trama(x,y)*.3)]));
  for(const s of [-1,1])t.peca(null,q=>q.poli([20+s*2,33,20+s*9,28,20+s*9,33,20+s*5,36],'#120a26'));t.caixa(14,31,2,2,VEU[4]);t.caixa(25,31,2,2,VEU[4]);
  t.traco([20,21,18,25,21,28],VEU[2]);t.linha(13,38,16,42,VEU[3]);t.linha(17,41,23,41,'#120a26',1);for(const x of [18,20,22])t.ponto(x,42,'#120a26');gema(t,20,25,3,VEU);},
].map((fn,i)=>{const t=new Tela(50,54);cordao(t,24,i===4?15:14);fn(t);return t}),ax:24,ay:53});
/* Uma tira por grupo de oito; "alto" desce a argola quando o corpo do amuleto é baixo. */
const tira=(l,alto={})=>()=>({q:l.map((fn,i)=>{const t=new Tela(50,54);cordao(t,24,alto[i]||14);fn(t);return t}),ax:24,ay:53});
const poli=(t,p,cor)=>t.peca(TINTA,q=>q.poli(p,cor)),LIMO=['#0c2418','#1c4a2a','#35803a','#63b548','#a7e35e','#e9ffb0'];
const joias2=tira([
 // Bota Engolida: couro mordido, sola aberta feito boca e gosma do estômago
 t=>{poli(t,[14,19,29,17,30,30,36,34,43,36,45,40,30,41,14,42],(x,y)=>TRONCO[T(4.2-(x-14)/11-(y>38?1:0)+(x>34&&y<38?1.2:0)+trama(x,y)*.5)]);
  poli(t,[13,43,29,43,42,48,45,46,44,51,28,50,13,49],(x,y)=>TRONCO[T(3-(y-43)*.3)]);
  for(let k=0;k<5;k++)t.peca(null,q=>q.poli([30+k*3,41.5,33+k*3,41.8,31.5+k*3,44.5],()=>OSSO[4]));
  poli(t,[30,45,38,46,44,44,47,46,42,49,34,48],(x,y)=>SANGUE[T(3.8-(y-44)*.5)]);
  for(const [x,y] of [[20,26],[21,31],[24,35]]){t.linha(x,y,x+7,y-2,TINTA,2);t.linha(x,y-1,x+7,y-3,TRONCO[5])}
  t.peca(TINTA,q=>area(q,12,16,31,34,(x,y)=>{const m=19+sin(x*.9)*2+(x%7<3?acaso(x-x%7,3)*11:0);return y<m&&y>15.5+(x-12)*-.06?LIMO[T(4-(x-12)/9-(y-16)*.12+trama(x,y)*.4)]:null}));t.caixa(16,18,3,1,LIMO[5]);t.ponto(16,19,LIMO[5])},
 // Dente Guloso: molar com boca e raiz ensanguentada
 t=>{poli(t,[10,20,16,17,23,20,30,17,37,20,39,29,36,37,34,49,30,50,27,41,21,41,18,50,14,49,12,37,9,29],(x,y)=>y>43?SANGUE[T(4-(y-43)*.3-(x-24)/14)]:OSSO[T(4.3-(x-24)/11-(y-28)/20+(y<21?.7:0)+trama(x,y)*.4)]);
  for(const s of [-1,1]){t.caixa(24+s*6-2,24,4,4,TINTA);t.caixa(24+s*6-1,25,2,2,SANGUE[4]);t.linha(24+s*3,24,24+s*9,21,TINTA,2)}
  t.peca(TINTA,q=>q.poli([14,30,34,30,31,37,24,39,17,37],(x,y)=>y>35?SANGUE[3]:'#1a0610'));for(let k=0;k<5;k++)t.peca(null,q=>q.poli([15+k*4,30,19+k*4,30,17+k*4,34],()=>OSSO[5]));for(const x of [19,24,28])t.peca(null,q=>q.poli([x,38,x+3,38,x+1.5,35],()=>OSSO[4]))},
 // Relógio Parado: vidro estalado e ponteiros travados
 t=>{t.peca(TINTA,q=>{q.caixa(21,15,7,5,OURO[3]);q.caixa(21,15,7,1,OURO[5]);q.bola(24,34,17,16.5,vol(OURO,{mais:.3}));});
  t.peca(TINTA,q=>q.bola(24,34,13,12.6,(x,y,nx,ny)=>OSSO[T(4.8-nx*.5-ny*.6-(hypot(nx,ny)>.86?1.6:0))]));
  for(let a=0;a<12;a++){const x=R(24+cos(a/6*PI)*10),y=R(34+sin(a/6*PI)*10);t.caixa(x-(a%3?0:1),y-(a%3?0:1),a%3?1:3,a%3?1:3,'#3b2028')}
  t.linha(24,34,24,26,TINTA,2);t.linha(24,34,31,38,TINTA,2);t.caixa(23,33,3,3,SANGUE[3]);t.traco([33,24,29,29,31,32,26,35,28,41,24,45],AZUL[3]);t.traco([29,29,24,28,20,31],AZUL[3]);t.traco([34,24,30,29],'#ffffff');
  for(const [x,y] of [[8,40],[11,45],[38,46]])t.peca(TINTA,q=>q.poli([x,y-4,x+3,y,x,y+4,x-3,y],(u,v)=>AZUL[T(4.6-(u-x)*.6-(v-y)*.3)]))},
 // Taça Cheia: cálice de ouro com vinho até a borda
 t=>{poli(t,[21,38,27,38,27,45,21,45],(x)=>OURO[T(4-(x-21)*.4)]);t.peca(TINTA,q=>{q.bola(24,41,4.4,2.6,vol(OURO,{mais:.8}));q.bola(24,48,11,3.4,vol(OURO,{mais:.5}))});
  t.peca(TINTA,q=>area(q,10,20,38,39,(x,y)=>{const m=14-max(0,y-25)**1.75*.082;return abs(x-24)>m?null:OURO[T(4.4-(x-24)/m*1.9-(y-20)*.05+(abs(x-24+m*.45)<1.6?1:0)+trama(x,y)*.4)]}));
  t.peca(TINTA,q=>q.bola(24,20,14,3.6,(x,y,nx,ny)=>hypot(nx,ny)>.84?OURO[T(4.8-nx*.8)]:SANGUE[T(3.4-ny-nx*.6)]));gema(t,24,29,4,AZUL);for(const s of [-1,1])gema(t,24+s*8,27,2,SANGUE);
  t.peca(TINTA,q=>{q.poli([36,21,40,22,39,31,37,33,35,29],()=>SANGUE[3])});t.caixa(37,23,1,5,SANGUE[5]);t.caixa(37,37,2,3,SANGUE[3]);t.caixa(17,19,5,1,SANGUE[5])},
 // Corda Bamba: corda puída por um fio, com caveirinha de contrapeso
 t=>{const cor=(x,y)=>TRONCO[T(3.8+(((x+y*1.7)%5)<2?-1.5:.6)-(y>29?.7:0))];t.peca(TINTA,q=>{q.tubo([[5,24,3.4],[16,28,3.4]],cor);q.tubo([[32,28,3.4],[43,24,3.4]],cor)});
  for(const [a,b] of [[-2,-3],[0,3],[2,-1]]){t.linha(17,28+a,21,28+b+a,TRONCO[4]);t.linha(31,28+a,27,28-b+a,TRONCO[4])}t.linha(17,28,31,28,TINTA,3);t.linha(17,28,31,28,OSSO[4]);
  for(const x of [7,41])t.peca(TINTA,q=>area(q,x-2,18,x+3,31,(u,v)=>OURO[T(4.4-(u-x)*.7-(v-18)*.1)]));
  t.linha(24,29,24,34,TRONCO[4],2);t.peca(TINTA,q=>{q.bola(24,40,8.4,7.4,vol(OSSO,{mais:.7}));area(q,20,45,28,51,(x,y)=>OSSO[T(3.8-(x-20)*.2-(x%3===2&&y>47?2.4:0))])});for(const s of [-1,1]){t.caixa(24+s*4-2,39,4,4,TINTA);t.ponto(24+s*4,40,SANGUE[4])}t.caixa(23,44,2,2,TINTA)},
 // Olho Solitário: globo com íris de luneta, pálpebra de bronze
 t=>{t.peca(TINTA,q=>{q.poli([4,33,13,21,24,17,35,21,45,33,35,45,24,49,13,45],(x,y)=>OURO[T(4-(x-24)/15-(y-33)/12+(y<24?.6:0))]);});t.peca(TINTA,q=>q.poli([8,33,16,25,24,22,33,25,41,33,33,41,24,44,16,41],(x,y)=>OSSO[T(5-(abs(x-24)/9)-(y>38?1:0)-(y<27?1.6:0)+trama(x,y)*.4)]));
  t.peca(TINTA,q=>q.bola(24,33,8.6,8.6,(x,y,nx,ny)=>{const r=hypot(nx,ny);return r<.42?'#0a0620':r>.86?AZUL[1]:AZUL[T(2.4+(1-r)*3-ny+((F(Math.atan2(ny,nx)*5)%2)?.7:0))]}));t.caixa(20,28,4,3,'#ffffff');t.ponto(28,37,AZUL[5]);
  for(const [x,y] of [[15,27],[33,39]])t.traco([x-4,y+4,x,y+1,x+3,y+3],SANGUE[3]);for(const x of [10,24,38])t.peca(TINTA,q=>q.caixa(x-1,x===24?17:26,3,3,SANGUE[4]))},
 // Abraço de Urso: patas peludas apertando um coração
 t=>{t.peca(TINTA,q=>{q.bola(14,22,5,5,vol(TRONCO));q.bola(34,22,5,5,vol(TRONCO));q.bola(24,29,14,12,(x,y,nx,ny)=>TRONCO[T(3.2-nx*1.2-ny*1.4+(acaso(x,F(y/2))>.7?.7:0))])});for(const x of [14,34])t.peca(null,q=>q.bola(x,22,2.4,2.4,()=>SANGUE[3]));
  t.peca(TINTA,q=>q.bola(24,33,6,4.6,vol(OSSO,{mais:-.4})));t.caixa(22,30,5,3,TINTA);t.caixa(24,33,1,3,TINTA);t.traco([21,37,24,35,27,37],TINTA);for(const s of [-1,1]){t.caixa(24+s*7-1,26,3,3,TINTA);t.ponto(24+s*7,26,'#ffffff');t.linha(24+s*4,25,24+s*9,23,TINTA)}
  for(const s of [-1,1])t.peca(TINTA,q=>{q.tubo([[24+s*15,34,5],[24+s*13,43,5.4],[24+s*6,45,5]],(x,y)=>TRONCO[T(3.8-(x-24)*.05-(y-38)*.12+(acaso(x,F(y/2))>.7?.7:0))]);for(let k=0;k<3;k++)q.poli([24+s*(8-k*2.4),47,24+s*(6-k*2.4),47,24+s*(5.4-k*2.4),52],()=>OSSO[4])})},
 // Sino Rachado: bronze esverdeado com a boca partida
 t=>{t.peca(TINTA,q=>q.bola(26,46,4.4,4.2,vol(FERRO,{mais:1})));t.peca(TINTA,q=>area(q,7,18,41,45,(x,y)=>{const k=(y-18)/27,m=6.5+k**.5*6+(k>.72?(k-.72)*17:0);if(abs(x-24)>m)return null;const v=4.5-((x-24)/m+.35)*2.2+(y>41?.7:0)-(y===40||y===25?1.8:0)+trama(x,y)*.4;return acaso(F(x/3),F(y/3))>.83&&k>.2?['#0e3038','#1c5a5a','#3a8f80','#74c9a8'][T(v-1)>3?3:T(v-1)]:OURO[T(v)]}));
  t.peca(null,q=>q.poli([30,46,27,38,31,34,28,28,31,33.5,30.6,38,35,46],()=>TINTA));t.traco([26,38,30,34,27,28],OURO[5]);for(const x of [15,19]){t.caixa(x,30,2,5,TINTA)}t.caixa(17,31,2,1,TINTA);gema(t,20,32,3,VEU)},
]);
const joias3=tira([
 // Dados Viciados: um sorri, o outro também
 t=>{const dado=(cx,cy,cs,face)=>{t.peca(TINTA,q=>{q.poli([cx,cy-10,cx+11,cy-5,cx,cy,cx-11,cy-5],(x,y)=>cs[T(4.9-(x-cx)/20)]);q.poli([cx-11,cy-5,cx,cy,cx,cy+12,cx-11,cy+6],()=>cs[3]);q.poli([cx,cy,cx+11,cy-5,cx+11,cy+6,cx,cy+12],()=>cs[2])});t.linha(cx-10,cy-5,cx,cy,cs[5]);t.linha(cx,cy,cx+10,cy-5,cs[4]);t.linha(cx,cy+1,cx,cy+11,cs[4]);
   for(const [x,y] of [[-4,-6],[4,-6],[0,-5]])t.caixa(cx+x-1,cy+y,3,2,TINTA);if(face){t.caixa(cx-9,cy,2,3,TINTA);t.caixa(cx-4,cy+2,2,3,TINTA);t.traco([cx-9,cy+4,cx-6,cy+7,cx-3,cy+7],TINTA,2)}else for(const [x,y] of [[-9,-1],[-3,7]])t.caixa(cx+x,cy+y,2,3,TINTA);for(const [x,y] of [[3,2],[8,0],[3,7],[8,4]])t.caixa(cx+x,cy+y,2,3,TINTA)};
  dado(31,30,OSSO,0);dado(17,39,SANGUE,1)},
 // Bolso Furado: saco remendado que derrama moedas
 t=>{poli(t,[18,18,30,18,28,23,36,29,40,38,36,47,24,49,12,47,8,38,12,29,20,23],(x,y)=>TRONCO[T(4-(x-24)/12-(y-32)/15+(y<22?.4:0)+((x+y)%6===0?-.5:0)+trama(x,y)*.5)]);t.peca(TINTA,q=>area(q,18,22,30,25,(x,y)=>OURO[T((y===22?5:3)-(x-18)/8)]));
  t.peca(TINTA,q=>q.poli([26,36,33,34,36,40,32,46,26,44],()=>'#12071a'));for(const [x,y,u,v] of [[25,36,27,34],[34,33,36,35],[36,42,38,43],[25,45,27,47]])t.linha(x,y,u,v,OSSO[4]);
  for(const [x,y,r] of [[31,42,3.6],[37,47,3.8],[42,41,3],[30,49,3]])t.peca(TINTA,q=>q.bola(x,y,r,r,(a,b,nx,ny)=>OURO[T(4-nx*1.5-ny*1.5-(abs(nx)<.25&&abs(ny)<.5?1.6:0))]));
  area(t,13,32,21,40,(x,y)=>VEU[T(3.4-(x-13)*.1+trama(x,y)*.4)]);for(let k=0;k<9;k+=3){t.ponto(13+k,31,OSSO[4]);t.ponto(13+k,41,OSSO[4]);t.ponto(12,32+k,OSSO[4]);t.ponto(22,32+k,OSSO[4])}},
 // Boneco de Pano: olho de botão, boca costurada, alfinete
 t=>{const pano=(x,y,m=0)=>P.arenito[T(4-(x-24)/14+m+((x+y)%4===0||(x-y+40)%4===0?-.6:0))];t.peca(TINTA,q=>{q.tubo([[17,36,3.4],[9,31,3.6]],(x,y)=>pano(x,y,.4));q.tubo([[31,36,3.4],[39,31,3.6]],(x,y)=>pano(x,y,-.4));q.tubo([[20,44,3.6],[17,50,3.6]],(x,y)=>pano(x,y));q.tubo([[28,44,3.6],[31,50,3.6]],(x,y)=>pano(x,y,-.6))});poli(t,[17,33,31,33,33,46,15,46],(x,y)=>pano(x,y,-.3));
  t.peca(TINTA,q=>q.bola(24,25,11,9.6,(x,y,nx,ny)=>P.arenito[T(4.2-nx*1.3-ny*1.3+((x+y)%4===0||(x-y+40)%4===0?-.5:0))]));t.peca(TINTA,q=>q.bola(19,24,3,3,(x,y,nx,ny)=>AZUL[T(3.8-nx-ny)]));t.ponto(18,24,TINTA);t.ponto(20,24,TINTA);
  t.linha(26,22,31,27,TINTA,2);t.linha(31,22,26,27,TINTA,2);t.traco([18,30,22,32,30,30],TINTA);for(const x of [20,23,26,29])t.linha(x,29,x,32,TINTA);poli(t,[24,37,21,35,19,38,24,43,29,38,27,35],()=>SANGUE[3]);t.linha(37,20,27,38,FERRO[5]);t.peca(TINTA,q=>q.bola(38,19,2.6,2.6,vol(SANGUE,{mais:.8})))},
 // Pote de Vaga-lumes
 t=>{t.peca(TINTA,q=>area(q,10,21,38,50,(x,y)=>{const m=y<25?11:14-max(0,y-46)*.8,e=abs(x-24);if(e>m)return null;const luz=max(0,1-hypot(x-18,y-32)/12)+max(0,1-hypot(x-30,y-40)/11)+max(0,1-hypot(x-25,y-27)/8);return e>m-1.5?AZUL[x<24?5:3]:luz>.15?[...LIMO.slice(1,5)][min(3,F(luz*4+trama(x,y)*.7))]:AZUL[T(1.2-(x-24)*.03+trama(x,y)*.4)]}));
  t.peca(TINTA,q=>{area(q,12,16,36,21,(x,y)=>TRONCO[T((y===16?5:3.2)-(x-12)/14-(x%4===0?1:0))])});for(const [x,y,s] of [[18,32,1],[30,40,-1],[25,27,1]]){t.caixa(x-3*s,y-3,3,2,'#e9fdff');t.caixa(x+1*s,y-4,2,2,AZUL[4]);t.peca(TINTA,q=>{q.caixa(x-1,y-1,4,3,TRONCO[2])});t.caixa(x-4*s,y-1,3,3,LIMO[5]);t.ponto(x-4*s+1,y,'#ffffff')}for(let y=26;y<44;y++)t.ponto(13,y,'#ffffff');for(let k=0;k<9;k++)t.linha(14+k*2.4,49,13+k*2.6,45-k%3,FOLHA[4])},
 // Bigorna no Bolso
 t=>{t.peca(TINTA,q=>{q.poli([12,24,41,24,41,31,33,33,30,38,32,43,38,45,38,50,11,50,11,45,17,43,19,38,16,33,12,32],(x,y)=>FERRO[T((y<26?5:3.8)-(x-24)/13-(y-30)/16+(y===45||y===46?1:0)+trama(x,y)*.4)]);q.poli([12,25,3,28,12,32],(x,y)=>FERRO[T(4.4-(y-25)*.3)])});t.linha(13,24,40,24,FERRO[5]);
  t.peca(TINTA,q=>area(q,20,18,29,23,(x,y)=>FERRO[T((y===18?5:3)-(x-20)*.2)]));for(const x of [15,34]){t.caixa(x,47,2,2,OURO[4])}gema(t,25,38,4,CHAMA.concat('#ffffff'));for(const [x,y] of [[36,19],[40,16],[43,20],[38,14]])t.caixa(x,y,2,2,CHAMA[x%2?4:3])},
 // Asa de Mariposa: um olho em cada asa
 t=>{for(const s of [-1,1]){poli(t,[24+s*2,28,24+s*8,18,24+s*20,17,24+s*22,24,24+s*17,33,24+s*4,35],(x,y)=>VEU[T(4-(abs(x-24)-8)/9-(((abs(x-24)*.8+(y-28)+60)%5)<1?1.6:0)+(s<0?.5:-.3)+trama(x,y)*.4)]);poli(t,[24+s*3,34,24+s*16,34,24+s*17,42,24+s*11,50,24+s*5,43],(x,y)=>CHAMA[T(3.4-(y-34)/7+(s<0?.4:-.3)+trama(x,y)*.5)]);
   t.peca(TINTA,q=>q.bola(24+s*13,25,4.6,4.4,(x,y,nx,ny)=>{const r=hypot(nx,ny);return r<.45?'#0a0620':r<.75?AZUL[4]:OURO[4]}));t.ponto(24+s*13-1,24,'#ffffff');t.traco([24+s*2,20,24+s*5,14,24+s*10,12],OURO[4])}
  t.peca(TINTA,q=>q.tubo([[24,21,3.6],[24,30,4],[24,44,2]],(x,y)=>OSSO[T(4-(x-24)*.5-(y%4===0?1.6:0))]));t.caixa(21,20,2,2,TINTA);t.caixa(25,20,2,2,TINTA)},
 // Coroa de Lata: torta, amassada e com tampinha no lugar da joia
 t=>{poli(t,[7,24,14,32,17,19,24,30,32,17,35,31,43,22,39,46,24,49,10,46],(x,y)=>FERRO[T(4.4-(x-24)/13+(ruido(x*.25,y*.25)-.5)*2.2-(y>41?.6:0)+trama(x,y)*.3)]);t.peca(TINTA,q=>area(q,9,40,40,47,(x,y)=>{const d=y-40-((x-24)/15)**2*-2.4;return d<0||d>5?null:OURO[T((d<1?5:d>4?1.4:3.4)-(x-24)/14)]}));
  for(const [x,y] of [[7,23],[17,18],[32,16],[43,21]])t.peca(TINTA,q=>q.bola(x,y,2.6,2.6,vol(OURO,{mais:.6})));t.peca(TINTA,q=>q.bola(24,37,5,5,(x,y,nx,ny)=>SANGUE[T(3.8-nx-ny+(F(Math.atan2(ny,nx)*4)%2&&hypot(nx,ny)>.7?-1.6:0))]));t.traco([22,37,24,39,27,35],'#ffffff');for(const x of [14,34]){t.linha(x-1,36,x+1,38,TINTA);t.linha(x+1,36,x-1,38,TINTA)}},
 // Espelho de Bolso: tampa aberta, e o reflexo devolve o tiro
 t=>{t.peca(TINTA,q=>{q.bola(29,28,14,13.4,vol(OURO,{mais:.2}));q.bola(20,37,15,13.6,vol(OURO,{mais:.4}))});t.peca(TINTA,q=>q.bola(20,36,11,10,(x,y,nx,ny)=>{const f=(x-y+60)%13;return AZUL[T(2.6-nx*.6-ny*.9+(f<3?2:f<5?1:0)+trama(x,y)*.4)]}));
  for(const s of [-1,1]){t.caixa(20+s*4-1,33,2,3,TINTA)}t.traco([15,39,18,41,22,41,25,38],TINTA,1);t.peca(TINTA,q=>q.tubo([[31,36,1],[37,33,2],[43,30,3.2]],CHAMA));t.caixa(42,28,2,2,'#ffffff');gema(t,34,20,3,VEU);for(const [x,y] of [[30,38],[33,41],[29,42]])t.caixa(x,y,2,2,AZUL[5])},
],{3:12});

/* ═══ Efeitos dos amuletos novos ═══ */
const vaga=()=>varias(4,21,19,10,9,(t,i)=>{
 const r=[7.4,6.6,5.8,6.6][i];for(let y=0;y<19;y++)for(let x=0;x<21;x++){const d=hypot(x-7,(y-10)*1.15);if(d<r&&trama(x,y)>d/r*1.1-.62)t.ponto(x,y,d<3.6?'#d8ff8ec0':'#7ccf4e58')}
 const a=[-5,-2,2,-2][i];for(const [x,c] of [[10,'#e9fdff'],[12,'#9fd4ff']])t.poli([x,9,x-3+(x>11?5:0),9+a,x+(x>11?5:0),9+a*1.15,x+1.6,9],c);
 t.peca('#0c1a10',q=>{q.bola(6.5,10,2.6,2.1,(x,y)=>x<6||y<10?'#f7ffd0':'#a7e35e');q.bola(11,10,2.2,1.8,(x,y)=>y<10?'#8a5a3c':'#4a2a26');q.caixa(14,9,2,2,'#643a35')});t.ponto(15,9,'#ffc552');t.linha(15,8,17,6,'#1c0f1c')});
/* A badalada: o sino desce, bate e estala. */
const sino=()=>varias(8,40,44,20,40,(t,i)=>{
 const g=[0,-3,-6,7,-5,4,-2,0][i],y0=[2,5,8,9,8,7,6,4][i],some=i===7;t.peca('#04050f',q=>{for(let j=0;j<16;j++){const k=j/15,m=3+k**.5*3.6+(k>.72?(k-.72)*11:0),dx=g*k*.75;for(let u=-R(m);u<=R(m);u++){const X=R(20+u+dx),Y=y0+j;if(some&&trama(X,Y)>0)continue;q.ponto(X,Y,OURO[T(4.4-(u/m+.3)*2.1-(j===12?1.6:0)+trama(X,Y)*.4)])}}});
 if(!some)t.peca('#04050f',q=>q.bola(20+g*1.3,y0+17,2,1.9,vol(FERRO,{mais:1})));t.traco([21+g*.7,y0+14,20+g*.5,y0+10,22+g*.4,y0+7],TINTA,1);
 if(i===3||i===4)for(const s of [-1,1])for(let k=0;k<3;k++)t.linha(20+s*(11+(i-3)*3),y0+8+k*4,20+s*(14+(i-3)*3),y0+6+k*5,OURO[5])});
/* O chão racha para fora, em pedaços que levantam e assentam. */
const trinca=()=>varias(7,142,100,71,50,(t,i)=>{
 const k=(i+1)/7.6,abre=1-(1-min(1,k*1.5))**2,some=max(0,k-.62)/.38,CX=71,CY=50,pedras=[];
 const passo=(n,x,y,a,lon,w,ramo)=>{for(let d=0;d<lon;d+=5){const g=a+(acaso(n,F(d/5)+(ramo?40:0))-.5)*1.9,u=x+cos(g)*5,v=y+sin(g)*3,m=max(1,R(w*(1-d/lon)*(1-some)));if(hypot((u-CX)/65,(v-CY)/43)>abre||acaso(n,d+7)<some*1.2){x=u;y=v;continue}
   t.linha(x,y+1,u,v+1,'#516595',m+1);t.linha(x,y,u,v,i<2?'#fff3b8':i<4?OURO[3]:'#070916',m+(i<4?0:1));if(!ramo&&d>10&&d%15===0)passo(n+d,u,v,a+(acaso(n,d)>.5?.9:-.9),lon*.32,w*.6,1);x=u;y=v}};
 for(let n=0;n<8;n++){const a=n/8*2*PI+acaso(n,2)*.5;passo(n,CX+cos(a)*5,CY+sin(a)*3,a,58+acaso(n,5)*16,3.4,0)}
 // lajes que se levantam numa onda, do centro para fora
 for(let n=0;n<15;n++){const a=n/15*2*PI+acaso(n,8)*.4,d=.28+(n%3)*.24+acaso(n,4)*.1,fase=(k*1.55-d*.75)/.5;if(fase<=0||fase>=1)continue;pedras.push([CX+cos(a)*d*60,CY+sin(a)*d*38,sin(fase*PI),5.5+acaso(n,6)*4,cos(a)])}
 for(const [x,y,h,m,lado] of pedras.sort((a,b)=>a[1]-b[1])){const z=h*(6+m*.7),g=lado*h*4;for(let j=0;j<3;j++)t.caixa(x-m+j,y+2+j,m*2-j*2,1,'#05071a90');
  t.peca(TINTA,q=>{q.poli([x-m,y-z-g*.5+1,x+m*.9,y-z+g*.5+1,x+m*.7,y-z+g*.5+5,x-m*.8,y-z-g*.5+5],(u,v)=>ROCHEDO[0][u<x?3:2]);q.poli([x-m*.7,y-z-4-g*.5,x+m,y-z-4+g*.3,x+m*.9,y-z+2+g*.5,x-m,y-z+2-g*.5],(u,v)=>tom(LAJEDO,5.6-(u-x)/m-(v-y+z)*.12,0,u,v))});
  for(let j=0;j<2;j++)t.caixa(x+(j?m*.4:-m*.6),y-z+7+acaso(m*9,j)*4,2,2,ROCHEDO[0][5])}
 // poeira na beira da onda
 for(let n=0;n<26;n++){const a=n/26*2*PI,d=abre*(.9+acaso(n,3)*.14),r=(2.4+acaso(n,5)*3)*(1-k*.6);const X=CX+cos(a)*d*61,Y=CY+sin(a)*d*40-k*5;area(t,X-r,Y-r,X+r,Y+r,(x,y)=>hypot(x-X,y-Y)<=r&&trama(x,y)>k*1.2-.75?(y<Y-r*.2?'#93a8cf':'#516595'):null)}
});
const coroaDeLata=(t,cx,y,brilho=-1,m=9)=>{t.peca(TINTA,q=>q.poli([cx-m,y-7,cx-m*.5,y-3,cx,y-10,cx+m*.5,y-3,cx+m,y-7,cx+m*.8,y+2,cx-m*.8,y+2],(x,v)=>OURO[T(4.2-(x-cx)/m*1.3-(v>y?1.2:0)+(abs(x-cx+m-brilho*m*.7)<2?1.4:0))]));t.caixa(cx-1,y-2,3,3,SANGUE[3]);t.ponto(cx-1,y-2,SANGUE[5]);for(const [a,b] of [[-m,-8],[0,-11],[m,-8]])t.caixa(cx+a-1,y+b,2,2,OURO[5])};
const coroa=()=>varias(4,24,16,12,13,(t,i)=>coroaDeLata(t,12,12,i));
const coroa_cai=()=>varias(9,56,60,28,46,(t,i)=>{
 // salta, gira de lado e quica no chão antes de sumir
 const k=i/8,salto=k<.62?sin(k/.62*PI)*24:sin((k-.62)/.38*PI)*6,x=28+k*9,y=44-salto,gira=abs(cos(min(1,k/.62)*PI*2)),m=k<.62?max(2.4,9*gira):9;
 for(let n=0;n<12;n++){const a=acaso(n,2),d=k*1.25-a*.35;if(d<=0||d>=1)continue;const u=28+(acaso(n,4)-.5)*46*d,v=36-sin(d*PI)*22*(.4+acaso(n,5)*.7)+d*d*10,c=OURO[d<.4?5:d<.75?4:2];t.caixa(u,v,d<.5?2:1,d<.5?3:2,c);if(d<.35&&n%3===0){t.ponto(u-1,v+1,c);t.ponto(u+2,v+1,c)}}
 if(i<8)coroaDeLata(t,x,y,i%4,m);if(k>.55&&k<.8)for(const s of [-1,1])t.linha(x+s*10,46,x+s*14,44,OURO[5]);
});
/* O boneco aparece no lugar do herói, leva o golpe e se desfaz em pano e enchimento. */
const boneco=()=>varias(9,56,56,28,52,(t,i)=>{
 const cai=max(0,i-2)/6,cor=(x,y)=>P.arenito[T(4-(x-28)/12+((x+y)%4===0?-.6:0))];
 if(i<6){const y=30+cai*13,g=i===2?3:0;t.peca(TINTA,q=>{for(const s of [-1,1]){q.tubo([[28+s*5,y+6,2.6],[28+s*(12-cai*3),y+(i%2?1:4)+cai*8,2.6]],cor);q.tubo([[28+s*3,y+13,2.8],[28+s*(5+cai*6),min(51,y+20),2.8]],cor)}q.poli([22,y+3,34,y+3,35,y+15,21,y+15],cor);q.bola(28+g,y-5+cai*3,8.4,7.6,(x,v,nx,ny)=>P.arenito[T(4.2-nx*1.2-ny*1.2)])});
  const Y=R(y-6+cai*3);for(const s of [-1,1]){t.linha(28+g+s*3-1,Y-1,28+g+s*3+1,Y+1,TINTA);t.linha(28+g+s*3+1,Y-1,28+g+s*3-1,Y+1,TINTA)}t.linha(25+g,Y+5,31+g,Y+4,TINTA);t.caixa(27,y+6,3,3,SANGUE[3])}
 if(i>1)for(let n=0;n<14;n++){const k=(i-1)/7,s=n%2?1:-1,x=28+s*(3+k*20*(.35+acaso(n,2))),y=32-sin(k*PI)*16*acaso(n,4)+k*k*19;if(n%3)t.caixa(x,y,3-(i>6?1:0),2,OSSO[n%2?5:3]);else t.peca(TINTA,q=>q.poli([x-3,y-1,x+2,y-3,x+3,y+2],()=>P.arenito[4]))}});
const poeira=(chute=1)=>varias(8,60,46,30,36,(t,i)=>{
 const k=i/7,PO=['#4a3f4c','#7d6a66','#a8947f','#d8c6a4','#f6e9c8'];
 // estrela do chute, só no começo
 if(chute&&i<3){const r=[6,9,6][i];t.peca('#5a1626',q=>{const p=[];for(let n=0;n<14;n++){const a=n/14*2*PI-.2,d=n%2?r*.42:r*(.75+acaso(n,i)*.5);p.push(30+cos(a)*d,24+sin(a)*d*.8)}q.poli(p,(x,y)=>hypot(x-30,y-24)<r*.45?'#ffffff':i<2?'#ffe9a8':'#ffb340')})}
 for(let n=0;n<11;n++){const s=n%2?1:-1,at=acaso(n,7)*.18,d=max(0,k-at)/(1-at),x=30+s*(4+(1-(1-d)**2)*22*(.35+acaso(n,2)*.7)),y=34-d*13*acaso(n,3)-(n%3)*2,r=(3.2+acaso(n,5)*3)*sin(min(1,d*1.3+.25)*PI*.72);if(r<1||d<=0&&i)continue;
  area(t,x-r,y-r,x+r,y+r,(a,b)=>{const q=hypot(a-x,b-y)/r;if(q>1||trama(a,b)+.5<(d-.45)*1.7)return null;return PO[max(0,min(4,F(3.2-(a-x)/r*.8-(b-y)/r*1.6-d*1.2+trama(a,b)*.8)))]})}
 for(let n=0;n<7;n++){const s=acaso(n,9)-.5,x=30+s*46*k,y=32-sin(min(1,k*1.15)*PI)*18*acaso(n,4)+k*3;if(k<.95)t.caixa(x,y,2,2,PO[n%2])}
});
/* O projétil vira cacos de vidro. */
const vidro=()=>varias(6,44,40,22,24,(t,i)=>{const k=i/5;for(let n=0;n<9;n++){const a=n/9*2*PI+acaso(n,3)*.5,d=2+k*15*(.6+acaso(n,4)*.5),x=22+cos(a)*d,y=20+sin(a)*d*.8+k*k*7,m=(3-k*1.9)*(.7+acaso(n,6)*.5),g=n+k*4;if(m<.8)continue;t.peca('#0a1238',q=>q.poli([x+cos(g)*m*1.5,y+sin(g)*m*1.5,x+cos(g+2.3)*m,y+sin(g+2.3)*m,x+cos(g+4)*m,y+sin(g+4)*m],AZUL[n%3+3]))}if(!i)t.caixa(20,18,5,5,'#ffffff')});
/* Moedas que pulam do corpo no golpe pago. */
const troco=()=>varias(10,72,66,36,60,(t,i)=>{
 const k=i/9;for(let n=0;n<5;n++){
  const s=n%2?1:-1,at=n*.05,d=max(0,min(1,(k-at)/(1-.25))),x=36+s*(4+d*(13+n*4.4)),chao=57-n%2*2,y=d<.72?38-sin(d/.72*PI*.92)*(16+n*3)+(d/.72)**2*(chao-38):chao-abs(sin((d-.72)/.28*PI))*6,w=[4,3,1.1,3][(i+n)%4];if(k>.88&&n%2===i%2)continue;
  t.peca(TINTA,q=>{q.bola(x+1,y,w,4.2,()=>OURO[1]);q.bola(x,y,w,4.2,(a,b,nx,ny)=>hypot(nx,ny)>.74?OURO[T(4.7-nx-ny)]:OURO[T(3.2+nx*.7+ny*.9)])});if(w>3)t.caixa(x-1,y-1,2,3,OURO[1]);if(w>4){t.ponto(x-2,y-3,'#ffffff');t.ponto(x-3,y-3,'#ffffff');t.ponto(x-2,y-4,'#ffffff')}
  if(d>.05&&d<.5)for(let j=1;j<4;j++)t.ponto(x-s*j*1.6,y+j*3,OURO[5-j])}
});
/* As mesmas joias na metade do tamanho, para a HUD: cada 2×2 vira o ponto mais comum, e o contorno é refeito. */
const joias_mini=()=>({q:[joias,joias2,joias3].flatMap(fn=>fn().q).map(j=>{
 const {l,t,r,b}=j.limites(),o=new Tela(28,29),dx=R((28-(r-l+1)/2)/2),dy=28-F((b-t+1)/2),tinta=[1,3,5].map(k=>parseInt(TINTA.slice(k,k+2),16)).join();
 for(let y=t;y<=b;y+=2)for(let x=l;x<=r;x+=2){
  const vistos=new Map();let n=0,melhor=null;
  for(const [a,c] of [[0,0],[1,0],[0,1],[1,1]]){if(!j.cheio(x+a,y+c))continue;n++;const i=((y+c)*j.w+x+a)*4,k=j.d.slice(i,i+3).join(),v=(vistos.get(k)||0)+(k===tinta?.55:1);vistos.set(k,v);if(!melhor||v>vistos.get(melhor))melhor=k}
  if(n>1)o.ponto(dx+(x-l>>1),dy+(y-t>>1),[...melhor.split(',').map(Number),255])}
 return o.contorno(TINTA)}),ax:14,ay:28});
module.exports={pecas,cenas,efeitos:{raiz,casca,estouro,joias,joias2,joias3,joias_mini,vaga,sino,trinca,coroa,coroa_cai,boneco,poeira,vidro,troco},POCO,MURO_Y};
