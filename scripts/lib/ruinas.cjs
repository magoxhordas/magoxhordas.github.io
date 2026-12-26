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
const W=480,H=270,MURO_Y=92,VAOS=[56,136,344,424],PILARES=[16,96,176,304,384,464];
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
   const e=x-cx,c=e<-3?-6:e>3?6:0,n=(e-c)/(c?3.4:3.6);if(abs(n)>1.05)return null;const an=(y+cx)%26===0;
   return tom(ROCHEDO,an?1:4.6-abs(n+.4)*2.5-(c>0?1.2:c?0:-.3)+luz(x,y)-(y<44?(44-y)*.07:0)+((y+cx)%26===1?.8:0),luz(x,y)*.4,x,y);
  });
  // capitel
  area(q,cx-12,22,cx+12,31,(x,y)=>{const e=x-cx,m=y<25?12:12-(y-25)*.55;if(abs(e)>m)return null;if(y<25)return tom(ROCHEDO,y===22?5.6-e*.08:3-e*.08,0,x,y);const f=((e+24)%6);return tom(ROCHEDO,f===0?1.2:4.6-abs(f-2.5)*.7-e*.09-(y-25)*.12,0,x,y)});
  area(q,cx-10,54,cx+10,56,(x,y)=>tom(DOURADO,(y===54?5.6:y===56?2:4)-abs(x-cx+4)*.2,luz(x,y)*.6,x,y));
  // base em três degraus
  for(const [m,y,h] of [[10,MURO_Y-15,4],[12,MURO_Y-11,5],[14,MURO_Y-6,8]])area(q,cx-m,y,cx+m,y+h-1,(x,v)=>tom(ROCHEDO,(v===y?5.6:v===y+h-1?1.4:3.5)-(x-cx)/m*1.1+luz(x,v),luz(x,v)*.6,x,v));
 });
}
const FOGOS=[30,175,305,450];
function muro(t,{fogos=FOGOS,vidro=true}={}){
 const luz=pocas(fogos.map(x=>[x,96,62,58,2.3]));
 area(t,0,0,W-1,MURO_Y-1,(x,y)=>{
  const cx=VAOS.find(v=>abs(x-v)<=31),d=cx?ogiva(x,y,cx,42,29,32):9,q=luz(x,y);
  let v=2.1+silhar(x,y,9,24,3)*.8-max(0,34-y)*.055+q*.9;
  if(d<0)v-=1.05-(d>-2?-.9:0);else if(d<4)v=(d>=3?1.2:4.2-abs(d-1.4)*.6-(x-cx)*.03)+q-max(0,34-y)*.05-(acaso(F(Math.atan2(y-42,x-cx)*5),cx)>.8?.6:0);
  return tom(ROCHEDO,v,q*.42,x,y);
 });
 for(const [i,cx] of VAOS.entries())if(vidro)vitral(t,cx,38,13,24,68,i*5);
 // friso entalhado e rodapé
 area(t,0,MURO_Y-16,W-1,MURO_Y-1,(x,y)=>{const j=y-MURO_Y+16,q=luz(x,y),i=x%14;let v=j===0?5.2:j===1?3.4:j===2?1.2:j>13?1.4:j===12?4.6:j===13?3:2.5;if(j>2&&j<12){const a=abs(i-7),b=ogiva(i,j,7,8,4,5);v=a===7?3.4:b<0?1.1+(j===11?.6:0):b<1?4.1:2.7}return tom(ROCHEDO,v+q*.9-abs(x-W/2)/W*.8,q*.42,x,y)});
 for(const cx of PILARES)pilar(t,cx,luz);
}
/* Piso no compasso do puzzle: cada laje é uma casa de 32×26, com losango de latão nos cantos. */
const CASA=[32,26],ORIGEM=[64,106];
function piso(t,{fogos=FOGOS,janelas=true,tapete=true,y0=MURO_Y,y1=H,mosaico=false}={}){
 const luz=pocas(fogos.map(x=>[x,102,86,54,3.1])),luar=pocas([[W/2,170,250,120,1.7]]);
 // luz do vitral deitada no chão
 const vidraca=(x,y)=>{if(!janelas)return null;for(const c of VAOS){const v=(y-110)/86;if(v<0||v>1)continue;const u=x-c-8-(y-110)*.42,m=13+v*3;
   const d=v>.62?ogiva(u,-(v-.62)*86,0,0,m,33):abs(u)-m;if(d>0)continue;const g1=(((u+(y-110)*.7)%13)+13)%13,g2=(((u-(y-110)*.7)%13)+13)%13;return [d>-1.2||abs(u)<.8||g1<1||g2<1?.25:1.55-v*.5,acaso(F((u+(y-110)*.7)/13+40),F((u-(y-110)*.7)/13+40)+c)>.55?1:0]}return null};
 area(t,0,y0,W-1,y1-1,(x,y)=>{
  const c=F((x-ORIGEM[0])/CASA[0]),l=F((y-ORIGEM[1])/CASA[1]),i=x-ORIGEM[0]-c*CASA[0],j=y-ORIGEM[1]-l*CASA[1],a=acaso(c+31,l+5),q=luz(x,y);
  const canto=min(i,CASA[0]-i)*.8+min(j,CASA[1]-j),fora=hypot((x-W/2)/250,(y-172)/112),viz=vidraca(x,y);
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
const raios=()=>uma(W,H,0,0,t=>area(t,0,40,W-1,200,(x,y)=>{for(const c of VAOS){const u=x-c-(y-52)*.4,m=11+(y-52)*.045;if(abs(u)>m)continue;const f=(1-(y-40)/160)*(1-(abs(u)/m)**2)*(.75+.25*sin(u*1.1+c));return f>.5+trama(x,y)*.5?'#7fb6ff2c':f>.16+trama(x,y)*.3?'#6f9cff18':null}return null}));
/* Escombro de canto: pedras de tamanhos diferentes, a maior com um pedaço de friso. */
function escombro(t,x,y,s){
 for(const [a,b,r] of [[-4,-2,9],[12,0,6],[23,2,4],[3,5,5],[17,6,3],[33,5,2.4]])t.peca(TINTA,q=>q.poli([x+s*(a-r*1.3),y+b,x+s*(a-r),y+b-r*.9,x+s*(a-r*.2),y+b-r*1.35,x+s*(a+r*.8),y+b-r,x+s*(a+r*1.4),y+b],(u,v)=>{const k=(v-y-b)/r;return tom(ROCHEDO,k<-.82+(u-x-s*a)/r*.18?5.6:4-(u-x-s*a)/r*.9+k*.4-(r>8&&v===y+b-4?1.6:0),0,u,v)}));
}
const cobre=(t,ini=.86)=>area(t,0,0,W-1,H-1,(x,y)=>{const d=max(abs(x-W/2)/(W/2),(y-H/2)/(H/2)*.94);return d+trama(x,y)*.06>ini+.1?'#04061490':d+trama(x,y)*.08>ini?'#0406144c':null});
const sala=()=>uma(W,H,0,0,t=>{muro(t);piso(t);escombro(t,26,258,1);escombro(t,456,262,-1);ramos(t,2,-4,26,88,4,5);ramos(t,452,-4,26,76,11,5);cobre(t)});
/* Sala das estátuas: sem vitral no chão, com o mosaico do olho no centro. */
const cripta=()=>uma(W,H,0,0,t=>{muro(t);piso(t,{janelas:false,tapete:false,mosaico:true});ramos(t,2,-4,30,72,6,6);ramos(t,448,-4,30,92,13,6);cobre(t)});
/* A mesma sala com um abismo: sobram a beira de cima e a de baixo. */
const POCO={y0:108,y1:238};
const abismo=()=>uma(W,H,0,0,t=>{const fogos=[30,450];muro(t,{fogos});piso(t,{fogos,janelas:false,tapete:false});
 const FUNDO=['#04050f','#080a1e','#0d1232','#151c4c','#22296b','#383e94','#5a63bd','#8f9fe4'];
 area(t,0,POCO.y0,W-1,POCO.y1,(x,y)=>{
  const b=y-POCO.y0,beira=5+F(ruido(x*.13,4)*7);
  if(b<beira)return tom(LAJEDO,b===0?6.2:b===1?4.6:3.6-b*.32+(x%32===0?-1.6:0),0,x,y);
  if(b<beira+26-ruido(x*.05,9)*14)return tom(ROCHEDO,2.5+silhar(x,y,8,19,8)*.8-(b-beira)*.1,0,x,y);
  const k=b/130,n=ruido(x*.018,y*.045+3)*.6+ruido(x*.05+9,y*.11)*.4;return FUNDO[max(0,min(7,F(k*k*5.6+(n-.36)*5.4*k+trama(x,y)*.7)))];
 });
 // colunas partidas que sobem da névoa
 for(const [cx,topo,m] of [[24,164,9],[67,138,13],[412,146,14],[458,176,9]])t.peca(null,q=>area(q,cx-m-3,topo-8,cx+m+3,POCO.y1,(x,y)=>{
  const n=(x-cx)/m,q0=topo+ruido(x*.3,cx)*8;if(y<q0)return null;const nevoa=max(0,(y-186)/40)+(ruido(x*.08,y*.12)-.5)*.5;if(nevoa+trama(x,y)*.9>.62)return null;const anel=(y-topo)%24;if(abs(n)>1&&!(y<topo+13&&y>topo+7))return null;
  const v=y<q0+2?6:4-abs(n+.4)*2.4+(abs(x-cx)%4===3?-.7:0)+(anel===0?-1.6:anel===1?.8:0);return tom(ROCHEDO,v-nevoa*.4,0,x,y)}));
 for(let x=0;x<W;x++){const d=F(ruido(x*.17,6)*7);for(let y=POCO.y1-d;y<=POCO.y1;y++)t.ponto(x,y,tom(LAJEDO,y===POCO.y1-d?6.4:y===POCO.y1-d+1?5:3.4,0,x,y))}
 cobre(t)});
/* Do lado de fora: noite, fachada partida, lua cheia de névoa e a escada que leva à porta. */
const fora=()=>uma(W,H,0,0,t=>{
 const CEU=['#04071a','#081030','#0e1b48','#172b66','#254488','#3b66ab','#6496cf'],LX=96,LY=62,luz=pocas([[168,182,74,46,3.4],[312,182,74,46,3.4]]);
 area(t,0,0,W-1,H-1,(x,y)=>{const d=hypot(x-LX,y-LY),nuv=ruido(x*.022+3,y*.07)*.6+ruido(x*.06,y*.16+8)*.4;return CEU[max(0,min(6,F(y/62+max(0,1-d/96)*2.7+(nuv>.54?(nuv-.54)*7*(.4+max(0,1-d/170)):0)+trama(x,y)*.55)))]});
 for(let k=0;k<80;k++){const x=F(acaso(k,21)*W),y=F(acaso(k,22)*84);if(hypot(x-LX,y-LY)<42)continue;t.ponto(x,y,k%4?'#7fa4dc':'#eef8ff');if(k%19===0)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])t.ponto(x+a,y+b,'#4d76bb')}
 t.bola(LX,LY,21,21,(x,y,nx,ny)=>{const c=hypot(x-LX+6,y-LY+5)<4.5||hypot(x-LX-7,y-LY-6)<6||hypot(x-LX-5,y-LY+10)<3||hypot(x-LX+9,y-LY-8)<3.4;return ['#8fb8e8','#bcdaf6','#e2f3ff','#ffffff'][max(0,min(3,F(2.9-nx*.9-ny*.7-(c?1.2:0)+trama(x,y)*.6)))]});
 area(t,LX-44,LY-26,LX+60,LY+26,(x,y)=>{const n=ruido(x*.045+2,y*.22+1);return n>.62&&abs(y-LY-6)<14?(n>.7?'#17306ce0':'#2a4f94b0'):null});
 // três planos de floresta, cada um mais escuro e mais perto
 for(const [b,n,al,lar,c1,c2,sem] of [[136,46,34,6,'#1c3a75','#2b5296',1],[150,34,46,8,'#112655','#1d3c78',2],[166,24,58,10,'#0a1738','#142c5a',3]]){
  area(t,0,b-6,W-1,H-1,(x,y)=>y>b-5+ruido(x*.05,sem)*6?c1:null);
  for(let k=0;k<n;k++){const x=k*W/n+acaso(k,30+sem)*lar,h=al*(.6+acaso(k,33+sem)*.6),y=b+3;for(let j=0;j<h;j++){const g=j/h,m=(g*lar*.62)*(.62+(j%7)/9);for(let i=-R(m);i<=R(m);i++)t.ponto(x+i,y-h+j,i<-m*.35?c2:c1)}}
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
 area(t,0,158,W-1,H-1,(x,y)=>{const b=162+ruido(x*.06,3)*5-(acaso(x,8)>.5?1:0)-(acaso(F(x/2),9)>.8?2:0);if(y<b)return null;const f=F(y/5),X=x+f*3.7,tufo=F(X/6),i=X-tufo*6,j=y%5,a=acaso(tufo,f),q=luz(x,y),ponta=abs(i-3)<(j<2?.8:j<4?1.9:3);
  return tom(RELVA,1.9+ruido(x*.02,y*.05)*2.3-(y-166)/120*1.4-x/W*.5+(ruido(x*.045+4,y*.1)>.42&&acaso(tufo,f+3)>.62?(ponta?(j<2?1.1:.4):-.4):0)+(a>.7?.35:0)+q*.7+(y<b+2?1.2:0),q*.36,x,y)});
 area(t,0,174,W-1,H-1,(x,y)=>{const m=40+(y-174)*.6+(ruido(y*.18,x<240?1:6)-.5)*13,c=abs(x-240);if(c>m)return null;const f=F((y-174)/(9+(y-174)*.05)),j=(y-174)-f*(9+(y-174)*.05),i=(x+f*17+800)%27,q=luz(x,y),a=acaso(F((x+f*17+800)/27),f);if(c>m-3&&a>.4)return null;return tom(LAJEDO,i<1||j<1?.8:3.1+(a-.5)*1.3+(j<2?.8:0)-(y-174)/80+q*.8,q*.36,x,y)});
 for(let i=0;i<4;i++)t.peca(TINTA,q=>area(q,240-48-i*7,160+i*5,240+48+i*7,165+i*5,(x,y)=>{const v=luz(x,y),j=y-160-i*5;return tom(ROCHEDO,(j===0?6:j<3?4.6:2.2)-(x-240)/70-(acaso(F(x/9),i)>.85&&j<2?1.4:0)+v*.5,v*.36,x,y)}));
 // colunas caídas e dois braseiros
 for(const [cx,a] of [[44,88],[438,66]])t.peca(TINTA,q=>{area(q,cx-10,172-a,cx+10,174,(x,y)=>{if(y<172-a+ruido(x*.4,cx)*14)return null;const e=(x-cx)/10,s=(y+cx)%23;return tom(ROCHEDO,(s===0?1:4.3-abs(e+.45)*2.5+(s===1?.8:0)-(abs(x-cx)%5===4?.7:0)),0,x,y)});area(q,cx-14,166,cx+14,176,(x,y)=>tom(ROCHEDO,(y===166?5.8:y>174?1.4:3.6)-(x-cx)/11,0,x,y))});
 for(let k=0;k<34;k++){const x=F(acaso(k,41)*W),y=190+F(acaso(k,42)*70);if(abs(x-240)<104)continue;for(const [a,h] of [[-2,5],[0,8],[2,6]])for(let j=0;j<h;j++)t.ponto(x+a+(j>3?F(a/2):0),y-j,RELVA[0][j>h-3?6:4]);if(k%3===0){t.caixa(x-1,y-10,2,2,k%2?'#b9a2ff':'#9fdcff');t.ponto(x,y-11,'#ffffff')}}
 cobre(t,.9)});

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

const pecas={sala,cripta,raios,abismo,fora,porta,espelho_ouro:()=>espelho(OURO),espelho_violeta:()=>espelho(VEU),espelho_rubro:()=>espelho(P.rubi),farol,clarao,laje,marca,estilhaco,coruja,sapo,caveira,altar,vela,braseiro};

/* ═══ Efeitos dos amuletos na arena ═══ */
const raiz=()=>varias(6,44,20,22,11,(t,i)=>{
 const k=(i+1)/6;
 t.peca(TINTA,q=>{for(let n=0;n<6;n++){const s=n%2?1:-1,l=(6+acaso(n,3)*7)*k,y=11+(n-2.5)*1.5,p=[];for(let j=0;j<=6;j++){const u=j/6;p.push([22+s*(4+l*u),y+sin(u*5+n)*1.7-(u>.8?1.2*k:0),1.7*(1-u*.7)])}q.tubo(p,P.madeira)}});
 if(i>3)for(const [x,y] of [[5,8],[38,13],[9,15],[34,6]].slice(0,(i-3)*2)){t.ponto(x,y,P.folha[5]);t.ponto(x+1,y,P.folha[4]);t.ponto(x,y+1,P.folha[3])}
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
module.exports={pecas,efeitos:{raiz,casca,estouro,joias},POCO,MURO_Y};
