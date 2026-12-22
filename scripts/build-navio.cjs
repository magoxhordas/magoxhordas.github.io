/* Gera a arte do Navio dos Afogados: horizonte, travessia do capítulo e peças do convés.
   Uso: node scripts/build-navio.cjs [pasta-de-conferência] */
const path=require('node:path');
const {Tela,folha,TRAMA}=require('./lib/escultor.cjs');
const {Pintor,clamp,mist,com,vela,caveira,navio,MADEIRA:M}=require('./lib/pintor.cjs');
const {floor:F,round:R,sqrt,sin,cos,hypot,min,max,abs,PI}=Math;
const A=path.join(__dirname,'../assets'),OURO=['#3d2214','#7a4a1c','#b9822b','#f0c052','#fff0ae'],FERRO=['#141827','#2b3347','#4c586f','#8391a8','#cfdbe6'],TINTA='#0b0913';
const MAR=['#050c1c','#081a2e','#0d2b41','#134154','#1d5e6b','#37867f','#7fc7ae','#d8fff0'];
function ceu(p,H,hor,lx,ly,lr,{alto='#060818',meio='#122642',baixo='#3f7f86',luz='#dffbe4',limiar=.47}={}){
 p.degrau(0,0,p.w,hor+2,[alto,'#0a1330',meio,'#1f4a63',baixo]);
 for(let i=0;i<p.w*hor/520;i++){const x=p.int(0,p.w),y=p.int(0,hor*.6);p.ponto(x,y,com('#cfeeff',.25+p.r()*.6));}
 p.brilho(lx,ly,lr*7,lr*4.6,'#79d4c4',.55);p.brilho(lx,ly,lr*2.6,lr*2.4,luz,.6);
 p.disco(lx,ly,lr,(u,v)=>{const n=p.z.f(u*3.1+9,v*3.1+4),s=.72-.2*u-.26*v-(n>.55?.2:0)-(n>.66?.16:0);return mist('#5fa9a0',luz,s+.1)});
 // Bancos de nuvem carregados, acesos por baixo pelo luar.
 for(let y=0;y<hor;y++)for(let x=0;x<p.w;x++){
  const e=y/hor,v=p.z.f(x/74,y/17+3*sin(x*.006)),k=p.z.f(x/74,(y+3)/17+3*sin(x*.006)),d=hypot((x-lx)/1.9,(y-ly)*1.1)/lr;
  const corte=limiar+(1-e)*-.03+clamp(1.35-d)*.3;
  if(v<corte)continue;
  const borda=k<corte+.03,perto=clamp(1-d/6.5);
  p.ponto(x,y,com(mist(mist('#0a0f22','#19304a',e),'#4d8f94',borda?.28+perto*.7:perto*.16),clamp((v-corte)*16)*.94));
 }
}
function mar(p,hor,fim,lx,{raio=26,espuma=1}={}){
 for(let y=hor;y<fim;y++)for(let x=0;x<p.w;x++){
  const k=(y-hor)/(fim-hor),esc=5+k*26,n=p.z.f(x/(esc*2.6)+y*.01,y/(1.4+k*4)),lua=clamp(1-abs(x-lx-6*sin(y*.5))/(raio+k*95));
  let i=1.3+n*3.3-k*1.1+lua*1.5*(n>.42?1.3:.2);
  p.ponto(x,y,MAR[clamp(F(i+TRAMA[(y&3)*4+(x&3)]*.6),0,6)]);
 }
 for(let i=0;i<p.w*(fim-hor)/170*espuma;i++){
  const y=hor+F((p.r()**1.5)*(fim-hor)),k=(y-hor)/(fim-hor),x=p.int(0,p.w),w=R(2+k*13+p.r()*5),perto=abs(x-lx)<40+k*90;
  p.linha(x,y,x+w,y,com(perto?'#d9fff0':'#6fb9ac',.35+p.r()*.5));if(p.r()<.4)p.linha(x+2,y+1,x+w-2,y+1,com(MAR[1],.7));
 }
}
/* Serpente ao longe: arcos de lombo saindo da água. */
function lombo(p,x,y,n,s,c=['#071321','#0d2433','#173c49','#2d6a6b']){
 for(let i=0;i<n;i++){
  const r=(11-i*1.6)*s,cx=x+i*19*s;
  p.tubo(Array.from({length:14},(_,j)=>[cx+cos(PI-j/13*PI)*r,y-sin(j/13*PI)*r*1.25,(3.3-i*.35)*s]),c);
  for(let j=2;j<12;j+=2){const a=PI-j/13*PI;p.linha(cx+cos(a)*(r+3*s),y-sin(a)*(r*1.25+3*s),cx+cos(a)*(r+6*s)+s,y-sin(a)*(r*1.25+6*s),c[1])}
  p.linha(cx-r-6*s,y,cx+r+6*s,y,com('#9fe0cf',.6));
 }
}
function pedra(p,x,y,w,h,c=['#080d1c','#101d30','#1c3447','#36656f']){
 for(let j=0;j<h;j++){const t=j/h,l=w*(.12+.88*t**1.25)*(.8+.4*p.z.n(j*.17+x,x));for(let i=-l;i<l;i++){const n=p.z.f((x+i)*.12,j*.09),v=(-i/l*.4+.42)+n*.5-t*.32;p.ponto(x+i+(1-t)*w*.18,y-h+j,c[clamp(F(v*4),0,3)])}}
}
/* Lampião de popa: gaiola de ouro com chama dentro. */
function lampiao(p,x,y,k=1){
 p.brilho(x,y,30*k,26*k,'#ffb347',.55);
 p.caixa(R(x-4*k),R(y-6*k),R(9*k),R(12*k),TINTA);p.caixa(R(x-3*k),R(y-5*k),R(7*k),R(10*k),'#c9661c');p.caixa(R(x-2*k),R(y-4*k),R(5*k),R(8*k),'#ffb43f');p.caixa(R(x-1*k),R(y-2*k),R(3*k),R(5*k),'#fff4c2');
 for(const i of [-4,0,4])p.linha(x+i*k,y-6*k,x+i*k,y+5*k,OURO[i?2:1]);
 p.poli([x-6*k,y-6*k,x,y-12*k,x+6*k,y-6*k],OURO[2]);p.linha(x-5*k,y-7*k,x,y-11*k,OURO[4]);p.caixa(R(x-5*k),R(y+5*k),R(11*k),R(2*k),OURO[3]);p.caixa(R(x-1),R(y-14*k),2,R(3*k),OURO[3]);
}
/* Castelo de popa visto do convés: camarote do capitão, escadas e timão contra a lua. */
function popa(p,X,B){
 const tabua=(x,y,w,h,base=3)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const f=F(j/5),n=p.z.n((x+i)*.09,f*7+x),sulco=j%5===0,junta=(i+f*37)%46===0;p.ponto(x+i,y+j,M[clamp(sulco?base-2:base+(j%5===1?1:0)-(n>.62?1:0)-(junta?2:0),0,6)])}};
 const T=B-50;
 // Corpo do camarote.
 p.caixa(X-94,T-2,189,B-T+2,TINTA);tabua(X-92,T,185,B-T);
 for(const s of [-1,1])for(const d of [22,57,90]){p.caixa(X+s*d-3,T-2,7,B-T+2,TINTA);p.caixa(X+s*d-2,T-2,5,B-T+2,M[4]);p.caixa(X+s*d-2,T-2,1,B-T+2,M[6]);for(let y=T+6;y<B;y+=14)p.caixa(X+s*d-1,y,3,2,OURO[2])}
 // Janelas em arco com vitral quente.
 for(const s of [-1,1])for(const d of [39,73]){
  const x=X+s*d,y=T+14;
  p.bola(x,y+1,11,11,()=>TINTA);p.caixa(x-11,y+1,23,23,TINTA);p.bola(x,y+1,10,10,()=>OURO[2]);p.caixa(x-10,y+1,21,21,OURO[2]);
  for(let j=-8;j<20;j++)for(let i=-8;i<=8;i++){if(j<0&&i*i+j*j>70)continue;const v=clamp(1-hypot(i/11,(j-6)/17));p.ponto(x+i,y+1+j,mist('#8a3a1a','#ffe68a',v*1.4+p.z.n(i*.5+x,j*.4)*.25-.12))}
  for(const i of [-3,3])p.linha(x+i,y-7,x+i,y+20,'#2a1512');for(let j=-4;j<20;j+=6)p.linha(x-8,y+j,x+8,y+j,'#2a1512');
  p.caixa(x-12,y+21,25,3,TINTA);p.caixa(x-11,y+21,23,1,OURO[4]);p.brilho(x,y+6,26,28,'#ff9f3b',.34);
 }
 // Porta do capitão sob uma caveira com tentáculos entalhados.
 p.bola(X,B-15,14,14,()=>TINTA);p.caixa(X-14,B-15,29,16,TINTA);p.bola(X,B-15,12,12,()=>OURO[1]);p.caixa(X-12,B-15,25,16,OURO[1]);p.linha(X-12,B-15,X-12,B,OURO[3]);
 p.bola(X,B-14,10,10,()=>M[2]);p.caixa(X-10,B-14,21,15,M[2]);for(let i=-10;i<=10;i+=5)p.linha(X+i,B-22+abs(i)*.5,X+i,B,M[0]);for(const y of [B-15,B-6]){p.caixa(X-10,y,21,2,FERRO[2]);p.caixa(X-10,y,21,1,FERRO[3])}p.bola(X+6,B-10,2,2,OURO);
 for(const s of [-1,1])for(let k=0;k<3;k++){const w=[0,1,2,3,4,5,6,7,8].map(i=>[X+s*(4+i*(1.6+k*.55)),T+11-k*2.4+sin(i*.75+k)*2.6+i*(k*.8-.3),2-i*.17]);p.tubo(w.map(q=>[q[0],q[1]+1,q[2]+1]),()=>TINTA);p.tubo(w,OURO.slice(1))}
 caveira(p,X,T+7,1.6,OURO[3],'#25100f');p.ponto(X-2,T+8,'#6dffe0');p.ponto(X+2,T+8,'#6dffe0');
 // Sacada, balaústres e timão.
 p.caixa(X-100,T-5,201,6,TINTA);p.caixa(X-99,T-4,199,3,M[5]);p.caixa(X-99,T-4,199,1,M[6]);
 for(let x=X-97;x<=X+97;x+=8){if(abs(x-X)<20)continue;p.caixa(x-1,T-16,4,12,TINTA);p.caixa(x,T-15,2,11,M[4]);p.bola(x+.5,T-10,1.8,2.4,[M[2],M[4],M[6]])}
 for(const s of [-1,1]){const a=s<0?X-100:X+20;p.caixa(a,T-19,81,4,TINTA);p.caixa(a+1,T-18,79,2,M[5]);p.caixa(a+1,T-18,79,1,'#e7c58a')}
 const ty=T-16;p.caixa(X-3,ty,7,14,TINTA);p.caixa(X-2,ty,5,13,M[4]);
 for(let i=0;i<8;i++){const a=i*PI/4+PI/8;p.linha(X,ty,X+cos(a)*17,ty+sin(a)*17,TINTA,3);p.linha(X,ty,X+cos(a)*16,ty+sin(a)*16,M[5],1);p.bola(X+cos(a)*16.5,ty+sin(a)*16.5,1.7,1.7,OURO)}
 for(let a=0;a<PI*2;a+=.02){for(const [r,c] of [[13,TINTA],[12,M[4]],[11,M[6]],[10,TINTA]])p.ponto(X+cos(a)*r,ty+sin(a)*r,c)}p.bola(X,ty,3.4,3.4,OURO);
 // Escadas laterais.
 for(const s of [-1,1]){
  for(let i=0;i<11;i++){const x=X+s*(98+i*3.4),y=T+i*4.6;p.caixa(R(min(x,x+s*4)),y,8,B-y,M[1]);p.caixa(R(min(x-s*3,x+s*5)),y,10,3,TINTA);p.caixa(R(min(x-s*3,x+s*5)),y,10,2,M[4]);p.caixa(R(min(x-s*3,x+s*5)),y,10,1,M[6])}
  p.linha(X+s*99,T-17,X+s*139,B-14,TINTA,4);p.linha(X+s*99,T-17,X+s*139,B-14,M[6],1);
  for(let i=1;i<6;i++)p.linha(X+s*(98+i*7),T-16+i*7,X+s*(98+i*7),T-4+i*8.6,M[3],2);
  p.linha(X+s*92,T-34,X+s*92,T-4,TINTA,4);p.linha(X+s*92+1,T-34,X+s*92+1,T-4,OURO[2],1);lampiao(p,X+s*92,T-34,.95);
 }
}
/* Mastro lateral com vela enrolada, enxárcia e cesto. */
function mastroLateral(p,x,B,s,h){
 p.linha(x-3,B-h,x-3,B,TINTA,9);for(let y=B-h;y<B;y++){const n=p.z.n(y*.2,x);p.caixa(x-2,y,7,1,M[n>.6?2:3]);p.ponto(x-2,y,M[5]);p.ponto(x-1,y,M[4]);p.ponto(x+4,y,M[1])}
 for(let y=B-h+9;y<B;y+=19){p.caixa(x-4,y,11,3,TINTA);p.caixa(x-3,y,9,1,FERRO[3])}
 const y=B-h*.66;p.linha(x-58,y+3,x+60,y-2,TINTA,6);p.linha(x-57,y+3,x+59,y-2,M[4],3);p.linha(x-57,y+3,x+59,y-2,M[6],1);
 vela(p,x-28,y+4,48,R(h*.35),{furos:4,curva:.08});vela(p,x+33,y+2,46,R(h*.28),{furos:3,curva:.08});
 for(let i=0;i<4;i++){const u=x+s*(34+i*13);p.linha(x,B-h,u,B-12,com(TINTA,.95),1)}
 for(let j=0;j<10;j++){const t=.3+j*.07;p.linha(x+s*34*t,B-h+(h-12)*t,x+s*73*t,B-h+(h-12)*t,com(TINTA,.85))}
}
/* Amurada do fundo: corrimão, balaústres, cabos enrolados e barris. */
function amurada(p,a,b,B){
 p.caixa(a,B-15,b-a,16,TINTA);
 for(let y=B-13;y<=B;y++)for(let x=a;x<b;x++){const f=F((y-B+20)/5),n=p.z.n(x*.07,f*9);p.ponto(x,y,M[clamp(((y-B+20)%5===0?1:3)-(n>.6?1:0)+((y-B+20)%5===1?1:0),0,6)])}
 p.caixa(a,B-19,b-a,5,TINTA);p.caixa(a,B-18,b-a,3,M[4]);p.caixa(a,B-18,b-a,1,'#dcb478');
 for(let x=a+6;x<b;x+=23){p.caixa(x-3,B-22,7,22,TINTA);p.caixa(x-2,B-21,5,21,M[4]);p.caixa(x-2,B-21,1,21,M[6]);p.bola(x,B-22,3,2.4,OURO)}
}
function horizonte(){
 const W=1008,H=135,X=504,hor=86,p=new Pintor(W,H,4471);
 ceu(p,H,hor,X,64,27);
 for(const [x,w,h] of [[62,24,44],[118,13,26],[205,17,36],[262,9,17],[742,11,22],[806,20,50],[868,12,28],[938,26,41]])pedra(p,x,hor+3,w,h);
 mar(p,hor,H,X);
 lombo(p,286,hor+7,4,.62);lombo(p,652,hor+5,3,.5);
 // Destroços: proa partida e mastro inclinado.
 for(const [x,s] of [[158,1],[902,-1]]){p.linha(x,hor+8,x+s*17,hor-31,TINTA,3);p.linha(x+s*2,hor-16,x+s*25,hor-9,TINTA,2);vela(p,x+s*14,hor-14,17,14,{furos:2});p.poli([x-26,hor+10,x-21,hor-2,x-3,hor+3,x+21,hor+1,x+27,hor+11],M[1]);p.linha(x-21,hor-2,x+21,hor+2,M[4]);p.linha(x-34,hor+11,x+36,hor+11,com('#b9f0de',.6))}
 for(let i=0;i<46;i++)p.brilho(p.int(0,W),hor+p.int(-7,5),p.int(28,80),p.int(4,9),'#4b9c98',.2);
 // Daqui para baixo é o que fica na frente do mar: o navio inimigo passa por trás.
 const mar0=Uint8Array.from(p.d);
 for(const [x,s,h] of [[332,-1,133],[676,1,133],[118,-1,120],[890,1,120]])mastroLateral(p,x,H,s,h);
 amurada(p,0,X-134,H);amurada(p,X+135,W,H);
 for(const s of [-1,1])for(const [d,k] of [[152,0],[163,1],[208,1],[258,0],[268,1],[330,0],[402,1],[414,0],[470,1]]){
  const x=X+s*d,y=H-2;
  if(k){p.bola(x,y-7,6.4,8,()=>TINTA);p.bola(x,y-7,5.4,7,M.slice(1,6));for(const j of [-4,3]){p.linha(x-5,y-7+j,x+5,y-7+j,FERRO[2]);p.linha(x-5,y-7+j,x-1,y-7+j,FERRO[4])}}
  else{for(let j=0;j<3;j++){p.bola(x,y-2-j*2.4,7-j,3,()=>TINTA);p.bola(x,y-2.4-j*2.4,6-j,2.1,['#5b3f2a','#9a7447','#d9b878'])}}
 }
 popa(p,X,H);
 const frente=new Pintor(W,H,1);
 for(let i=0;i<W*H*4;i+=4){
  if(abs(p.d[i]-mar0[i])+abs(p.d[i+1]-mar0[i+1])+abs(p.d[i+2]-mar0[i+2])<54)continue;
  for(let k=0;k<4;k++)frente.d[i+k]=p.d[i+k];
 }
 p.brilho(X,64,150,50,'#8fe3d0',.1);
 return {p:p.assentar(8),frente:frente.assentar(8)};
}
const saida=process.argv.slice(2).find(a=>!a.startsWith('--')),mostra=(nome,t,k=1)=>{if(saida)folha([t],1,k).salvar(path.join(saida,nome+'.png'))};
if(!process.argv.includes('--so-pecas')){const {p:h,frente}=horizonte();h.salvar(path.join(A,'horizons/ship.png'));frente.salvar(path.join(A,'horizons/ship-frente.png'));mostra('horizonte',h,2);mostra('frente',frente,2)}
/* ── Peças do convés: ladrilho de 36×44 com a base em (18,39), gravado em dobro ── */
const dobro=t=>new Tela(t.w*2,t.h*2).colar(t,0,0,2);
function barrilEmPe(q,x,y,rx,h,{tampa=true}={}){
 for(let j=0;j<h;j++){const t=j/(h-1),l=rx*(.84+.16*sin(t*PI)),aro=abs(t-.2)<.055||abs(t-.8)<.055;for(let i=-l;i<=l;i++){const u=i/l,v=.62-u*.55+(aro?.1:0),k=F((u+1)*3.4)%2;q.ponto(x+i,y-h+j,aro?FERRO[clamp(F(v*5),0,4)]:M[clamp(F(v*5.4)+(k?0:1),1,6)])}}
 if(tampa){q.bola(x,y-h,rx*.84,rx*.34,()=>M[2]);q.bola(x,y-h,rx*.7,rx*.24,()=>M[5]);q.linha(x-rx*.5,y-h,x+rx*.5,y-h,M[3])}
}
const PECAS={
 vault(t){
  t.peca(TINTA,q=>{q.poli([5,29,31,29,30,40,6,40],(x,y)=>M[clamp((y===29?6:4)-(y%4===0?2:0)-(x>25?1:0),0,6)]);for(const x of [8,17,26]){q.caixa(x,29,3,11,OURO[2]);q.caixa(x,29,1,11,OURO[4])}});
  t.peca(TINTA,q=>{q.poli([5,15,8,10,28,10,31,15,31,21,5,21],(x,y)=>M[clamp((y<12?5:y<16?4:2)-(y%4===0?1:0),0,6)]);for(const x of [8,17,26]){q.caixa(x,10,3,11,OURO[2]);q.caixa(x,10,1,11,OURO[3])}q.caixa(6,20,25,2,'#160c12')});
  t.peca(TINTA,q=>{for(let i=0;i<19;i++){const x=7+i*1.2,h=4+3.4*sin(i/18*PI)+(i%3);q.bola(x,29-h*.5,2,h*.6,OURO.slice(1))}q.ponto(11,24,'#fff');q.ponto(20,22,'#fff');q.bola(15,24,1.6,1.8,['#0b5a57','#23b7a0','#b6fff0']);q.bola(24,25,1.4,1.6,['#711f35','#d8475a','#ffc3b8'])});
  t.peca(TINTA,q=>{q.caixa(16,29,5,6,OURO[3]);q.caixa(16,29,5,1,OURO[4]);q.caixa(18,31,1,3,TINTA)});
 },
 shrine(t){
  // Concha gigante com pérola: a cura do mapa.
  const c=['#1d3a4d','#2f6b7a','#57a7a4','#9fdcc4','#e9fff0'];
  t.peca(TINTA,q=>{q.poli([18,38,4,26,2,17,7,9,14,5,22,5,29,9,34,17,32,26],(x,y)=>{const a=Math.atan2(x-18,38-y),k=abs(sin(a*7.5)),d=hypot(x-18,y-38)/33;return c[clamp(F(k*2.4+d*2),0,4)]});});
  t.peca(TINTA,q=>{q.bola(18,37,14,5.4,c);for(let i=-12;i<=12;i+=4)q.linha(18+i,34+abs(i)*.12,18+i*.7,41,c[1])});
  t.bola(18,34,11,3,()=>'#0e2233');
  t.peca(TINTA,q=>{q.bola(18,27,6.4,6.4,['#3bb49a','#7feccb','#c8ffe8','#fbfff6'],{claro:.1})});
  t.caixa(17,24,3,7,'#1d8f79');t.caixa(15,26,7,3,'#1d8f79');t.brilho?.(18,27,14,14,'#8effd8',.3);
 },
 rune(t){
  // Bitácula com rosa dos ventos: o juramento.
  t.peca(TINTA,q=>{q.poli([12,24,24,24,26,40,10,40],(x,y)=>M[clamp((x<15?5:x<21?4:2)-(y%5===0?1:0),0,6)]);q.caixa(8,38,20,3,M[4]);q.caixa(8,38,20,1,M[6]);for(const y of [27,35]){q.caixa(11,y,14,2,OURO[2]);q.caixa(11,y,6,1,OURO[4])}});
  t.peca(TINTA,q=>{q.bola(18,17,10,9,OURO);q.bola(18,17,7.6,6.8,()=>'#0d2a3c');});
  for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?4:7;t.linha(18,17,18+cos(a)*r,17+sin(a)*r*.88,i%2?'#4f9c9a':'#c8fff0')}t.linha(18,17,21,12,'#ff6a4a');t.ponto(18,17,'#fff');
  t.peca(TINTA,q=>{q.bola(18,7,2.4,2.4,OURO)});
 },
 torch(t){
  // Braseiro sobre barril; o fogo vivo nasce na linha 21.
  t.peca(TINTA,q=>barrilEmPe(q,18,40,8,12));
  t.peca(TINTA,q=>{q.poli([9,20,27,20,24,28,12,28],(x,y)=>FERRO[clamp((x<13?3:x<20?2:1)-(y===24?1:0),0,4)]);q.caixa(8,20,21,2,FERRO[2]);q.caixa(8,20,21,1,FERRO[3])});
  t.caixa(11,19,15,2,'#7c2a16');t.caixa(13,19,11,1,'#ffb347');
 },
 ruin_0(t){t.peca(TINTA,q=>barrilEmPe(q,11,40,7.4,15));t.peca(TINTA,q=>barrilEmPe(q,26,39,7,14));t.peca(TINTA,q=>barrilEmPe(q,18.5,27,7,14));t.ponto(12,33,'#ff6a2a')},
 ruin_1(t){
  const caixote=(x,y,l,h)=>t.peca(TINTA,q=>{q.caixa(x,y-h-4,l,5,M[5]);q.caixa(x,y-h-4,l,1,M[6]);q.caixa(x+2,y-h-2,l-4,1,M[3]);q.caixa(x,y-h,l,h,M[3]);for(let j=0;j<h;j+=4)q.caixa(x,y-h+j,l,1,M[2]);q.linha(x+2,y-1,x+l-3,y-h+1,M[4],2);q.caixa(x,y-h,2,h,M[5]);q.caixa(x+l-2,y-h,2,h,M[2]);q.caixa(x,y-h,l,1,M[6]);q.caixa(x,y-2,l,2,M[2])});
  caixote(3,40,17,13);caixote(19,38,14,11);caixote(8,24,16,12);
  for(let i=0;i<9;i++)t.linha(8+i*2,11,5+i*2.4,27-(i%3)*3,com('#d9c18a',.55));for(let j=0;j<4;j++)t.linha(7,13+j*4,25,14+j*4,com('#d9c18a',.5));
  t.peca(TINTA,q=>{q.linha(14,2,20,11,FERRO[3],2);q.caixa(12,6,7,2,OURO[2])});
 },
 ruin_2(t){
  // Toco de mastro partido, âncora e cabo.
  t.peca(TINTA,q=>{for(let y=10;y<40;y++){const topo=11+abs(sin(y))*0;for(let x=9;x<20;x++){const dente=10+((x*7)%5)*1.8+(x>14?3:0);if(y<dente)continue;const n=(x-9)/11;q.ponto(x,y,M[clamp((n<.2?6:n<.5?5:n<.75?3:2)-((x*3+y)%9===0?1:0),0,6)])}}q.caixa(8,20,13,3,FERRO[2]);q.caixa(8,20,7,1,FERRO[4])});
  t.peca(TINTA,q=>{for(let j=0;j<4;j++){q.bola(14,38-j*2.6,9.6-j*.5,2.6,['#5b3f2a','#8f6c42','#c9a56c','#eed8a4'])}});
  t.peca(TINTA,q=>{q.linha(26,17,26,36,FERRO[2],2);q.linha(26,17,26,36,FERRO[4]);q.linha(22,21,30,21,FERRO[3],2);q.bola(26.5,15,2.4,2.4,FERRO);q.traco([20,31,22,36,26,39,30,36,32,31],FERRO[3],2);q.ponto(26,15,TINTA)});
 }
};
/* Canhão de convés visto de trás e do alto (56×66, ancorado em x 28, y 54): o tubo aponta
   para o mar e mostra a boca. estado: 'pronto' (pavio aceso), 'fogo' (boca em brasa), 'frio'. */
const ACO=['#070a14','#131c2e','#243450','#3d5678','#6488a6','#9dc4d6','#e6f7fb'],LATAO=['#38200f','#76471a','#bb832a','#eebd4e','#fff0ad'];
function canhao(r=0,estado='pronto'){
 const t=new Pintor(56,66,7),X=28,y=r,tr=(a,b)=>TRAMA[(R(b)&3)*4+(R(a)&3)],m=(k,x,v)=>M[clamp(F(k+tr(x,v)*.7),1,6)];
 // Cabos que seguram o recuo, presos em argolas no convés.
 for(const s of [-1,1]){const p=[];for(let i=0;i<=14;i++){const k=i/14;p.push(X+s*(11+k*13),46+y*.6+sin(k*PI)*5-k*1)}t.traco(p,TINTA,3);t.traco(p,'#b08f5c',1);for(let i=2;i<p.length;i+=6)t.ponto(p[i],p[i+1],'#efdcae');t.peca(TINTA,q=>{q.bola(X+s*24.5,46,1.9,1.5,ACO.slice(0,6))})}
 // Rodas de madeira com aro de ferro e cubo de latão; as da frente aparecem menores.
 const roda=(x,v,rx,ry)=>t.peca(TINTA,q=>{q.bola(x,v,rx,ry,(a,c,nx,ny)=>{const d=hypot(nx,ny);return d>.78?ACO[clamp(F(3.2-nx*1.5-ny*2.2),1,6)]:m(4.4-nx*1.4-ny*1.8-(abs(nx)<.16||abs(ny)<.12?1.4:0),a,c)});q.bola(x,v,rx*.34,ry*.28,LATAO)});
 for(const s of [-1,1])roda(X+s*15,31+y*.6,3,5);
 // Falcas em degraus, uma tábua grossa de cada lado.
 for(const s of [-1,1])t.peca(TINTA,q=>{
  for(const [v0,v1,x0,x1] of [[24,33,9,13],[33,42,9.4,14.6],[42,55,9.6,16.4]])for(let v=v0;v<v1;v++)for(let u=x0;u<=x1;u+=.5){const topo=v-v0;q.ponto(X+s*u,v+y*.8,m(topo===0?6.6:topo===1?5.8:(s<0?5:3.6)-topo*.14-(R(u)%3===0?.8:0),X+s*u,v))}
  for(const [v,l] of [[37,13.8],[48,15.6]]){for(let u=9.8;u<=l;u+=.5){q.ponto(X+s*u,v+y*.8,ACO[s<0?4:3]);q.ponto(X+s*u,v+1+y*.8,ACO[1])}q.ponto(X+s*(l-1),v+y*.8,ACO[6])}
 });
 for(const s of [-1,1])roda(X+s*18.6,49+y*.7,3.4,6);
 // Leito entre as falcas e travessa de trás.
 t.peca(null,q=>{for(let i=-9;i<=9;i++)for(let j=44;j<54;j++)q.ponto(X+i,j+y*.8,m(2.4-(j-44)*.05,X+i,j))});
 t.peca(TINTA,q=>{for(let i=-13;i<=13;i++)for(let j=0;j<4;j++)q.ponto(X+i,52+j+y*.8,m(j===0?6.4:4.4-j*.6-(i>5?.9:0),X+i,j))});
 // Tubo comprido: engrossa em direção à culatra; luz fria à esquerda, reflexo na borda direita.
 const L=v=>v<14?7.4-(v-8)*.24:5.9+(v-14)/33*3.4;
 const aco=(u,v,x)=>{const k=.8-abs(u+.4)*.86+(u>.74?.2:0)-(v-8)*.003+tr(x,v)*.07;return ACO[clamp(F(k*7),0,6)]};
 t.peca(TINTA,q=>{for(let v=9;v<=47;v++){const l=L(v);for(let i=-l;i<=l;i+=.5)q.ponto(X+i,v+y+R((1-(i/l)**2)*(v>44?1.6:0)),aco(i/l,v,X+i))}});
 // Anéis finos de latão e a cinta larga da culatra.
 for(const [v,h] of [[17,1],[27,2],[29,0],[38,2],[45,3]])t.peca(h?TINTA:null,q=>{const l=L(v)+.9;for(let i=-l;i<=l;i+=.5)for(let j=0;j<h;j++){const u=i/l;q.ponto(X+i,v+j+y+R((1-u*u)*1.3),LATAO[clamp(F(4-abs(u+.4)*3.5-j*.6+(u>.78?.8:0)),0,4)])}});
 // Alças e o olho da serpente gravado no meio do tubo.
 for(const s of [-1,1])t.peca(TINTA,q=>q.tubo([[X+s*3.6,20.6+y,.9],[X+s*5.4,22+y,1],[X+s*4,24+y,.8]],LATAO));
 t.traco([X-3,33.4+y,X,31.4+y,X+3,33.4+y,X,35.4+y,X-3,33.4+y],LATAO[3]);t.caixa(X,32.6+y,1,3,estado==='frio'?'#2a6470':'#8ffcf0');
 // Boca: lábio de latão e o vazio, que fica em brasa depois do tiro.
 t.peca(TINTA,q=>q.bola(X,8+y,8.6,4.8,(a,c,nx,ny)=>LATAO[clamp(F(2.7-nx*1.3-ny*1.6),0,4)]));
 t.peca(LATAO[0],q=>q.bola(X,8.2+y,5.8,2.8,(a,c,nx,ny)=>estado==='fogo'?(hypot(nx,ny)<.55?'#fff2b0':ny>.1?'#ff9a35':'#c8401c'):ny<-.1?'#02040a':ny<.5?'#0b111d':'#22324a'));
 // Botão da culatra, ouvido e pavio.
 t.peca(TINTA,q=>{q.bola(X,51.4+y,2.6,1.8,ACO);q.bola(X,54.4+y,2.3,2.2,LATAO)});
 t.caixa(X-1,42+y,3,2,LATAO[3]);t.ponto(X,42+y,'#120a10');
 if(estado==='pronto'){t.traco([X,42+y,X+2,40+y,X+3,37.6+y,X+5,36.6+y],'#efdcae');t.caixa(X+5,35+y,2,2,'#ff9a35');t.ponto(X+5,35+y,'#fff6c4');t.ponto(X+7,34+y,'#ffd15a')}
 return t;
}
/* Pilha de balas e balde do lado do canhão: ficam parados enquanto ele recua. */
function apetrechos(){
 const t=new Pintor(26,20,3);
 for(const [x,y] of [[5,15],[11,15],[17,15],[8,10.6],[14,10.6],[11,6.4]])t.peca(TINTA,q=>{q.bola(x,y,3.1,3.1,ACO);q.ponto(x-1,y-1.6,ACO[6])});
 t.peca(TINTA,q=>{q.caixa(2,18,19,1,M[4])});return t;
}
function bala(){const t=new Pintor(9,9);t.peca(TINTA,q=>q.bola(4,4,3,3,FERRO));return t}
/* Barril deitado, rolando: as aduelas passam e os aros ficam. */
function barrilRola(f){
 const t=new Pintor(26,20,9);
 t.peca(TINTA,q=>{
  for(let x=-11;x<=11;x++){
   const r=5.4+2.3*cos(x/11*PI/2),aro=abs(x)===8||abs(x)===9||abs(x)===3;
   for(let y=-R(r);y<=R(r);y++){
    const v=clamp(y/(r+.4),-1,1),a=Math.asin(v)/PI*5+f/4*1.25+20,emenda=a%1.25<.24,luz=.78-abs(v+.38)*.72;
    q.ponto(13+x,9+y,aro?FERRO[clamp(F(luz*5),0,4)]:M[clamp(F(luz*6)+(emenda?-1:1),1,6)]);
   }
  }
 });
 t.caixa(23,8,2,3,M[1]);
 return t;
}
/* O mesmo barril visto pela tampa, para quando rola de lado. */
function barrilTampa(f){
 const t=new Pintor(26,24,9),g0=f*PI/8;
 t.peca(TINTA,q=>{
  q.bola(13,9.5,9,8.6,M.slice(1,5));
  q.disco(13,13,9,(u,v)=>{const l=.8-(u*.35+v*.5+.2)*.6;return FERRO[clamp(F(l*5),0,4)]});
  q.disco(13,13,7,(u,v)=>{const a=u*cos(g0)+v*sin(g0),b=-u*sin(g0)+v*cos(g0),s=F((a+1)*2.6),junta=abs((a+1)*2.6-s)<.18,l=.62-(u*.3+v*.45);return M[clamp(F(l*5)+(s%2)-(junta?2:0)+(abs(b)<.16&&abs(a)<.8?1:0),1,6)]});
 });
 t.caixa(R(12+cos(g0)*3),R(12+sin(g0)*3),2,2,'#0c0810');
 return t;
}
/* Explosão de pólvora em 7 quadros: clarão, bola de fogo e fumaça que se desmancha. */
function estouro(f){
 const t=new Pintor(56,56,77),cx=28,cy=32,gomos=Array.from({length:15},(_,i)=>({a:i*2.4,d:.25+t.r()*.75,s:.7+t.r()*.6,h:t.r()}));
 const abre=[.3,.72,.92,1,1.06,1.1,1.12][f],raio=[7,10,10.5,9.5,8,5.4,3][f],calor=[1,.92,.7,.42,.18,.04,0][f];
 const fogo=['#4a1420','#8f2a20','#d9501f','#ff8a2a','#ffc34d','#fff0a8','#fffdf0'],fumo=['#1a1420','#2c2430','#443a45','#64565a','#8a7a74'];
 t.peca(f<1?null:f<3?'#5a1a1c':'#120d16',q=>{
  for(const g of [...gomos].sort((a,b)=>b.d-a.d)){
   const x=cx+cos(g.a)*g.d*19*abre,y=cy+sin(g.a)*g.d*13*abre-f*1.5*(1+g.h)-(f>2?(f-2)*2*g.h:0),r=raio*g.s*(1-g.d*.28);
   if(r<1.2||f>4&&g.h<(f-4)*.32)continue;
   const quente=calor-g.d*.34+g.h*.12;
   q.bola(x,y,r,r*.94,quente>.04?(px,py,nx,ny)=>fogo[clamp(F((quente*.95+.2-(nx*.3+ny*.42+.1)*.55)*7+TRAMA[(R(py)&3)*4+(R(px)&3)]*1.2),0,6)]:fumo,{grao:.12});
  }
 });
 if(f<4)for(let i=0;i<14;i++){const a=i*.449+.2,d=(15+i%4*4)*abre+f*2.6;t.caixa(R(cx+cos(a)*d),R(cy-3+sin(a)*d*.8-f),f<2?2:1,f<2?2:1,f<2?'#fff0a8':i%2?'#ffb347':'#d9501f')}
 return t;
}
/* Rombo no convés: 0 rachadura, 1 abrindo, 2 aberto. */
function rombo(fase,n=0){
 const W=66,H=48,t=new Pintor(W,H,91+n*13),cx=33,cy=25,k=[.34,.72,1][fase];
 const raio=a=>(1+.17*sin(a*5+n)+.12*sin(a*9+n*2)+.08*sin(a*17))*k;
 const dentro=(x,y,m=1)=>{const a=Math.atan2((y-cy)/17,(x-cx)/25),d=hypot((x-cx)/25,(y-cy)/17);return d<raio(a)*m};
 if(fase===0){for(let i=0;i<9;i++){let a=i*PI*2/9+t.r()*.5,x=cx,y=cy;for(let j=0;j<4;j++){const u=x+cos(a)*t.int(4,8),v=y+sin(a)*t.int(3,5);t.linha(x,y,u,v,TINTA,j<2?2:1);t.linha(x,y+2,u,v+2,com(M[6],.55));x=u;y=v;a+=(t.r()-.5)*1.1}}return t}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(!dentro(x,y))continue;
  if(!dentro(x,y,.9)){t.ponto(x,y,y>cy?M[6]:M[2]);continue}
  const parede=!dentro(x,y-7,.88);
  if(parede&&y<cy+4){t.ponto(x,y,M[clamp((y%4===0?0:2)+(x%7===0?-1:0),0,3)]);continue}
  const v=t.z.f(x*.13,y*.34),e=hypot((x-cx)/25,(y-cy)/17)/k;t.ponto(x,y,MAR[clamp(F(v*3.6+(1-e)*1.2-.2),0,5)]);
 }
 for(let i=0;i<13;i++){const a=i*PI*2/13+t.r()*.3,q=raio(a),x=cx+cos(a)*25*q,y=cy+sin(a)*17*q,l=t.int(3,8)*k,s=t.int(1,3);t.poli([x-s,y,x+s,y+1,x-cos(a)*l+(t.r()-.5)*4,y-sin(a)*l*.7+2],TINTA);t.poli([x-s,y-1,x+s,y,x-cos(a)*l+(t.r()-.5)*3,y-sin(a)*l*.7+1],M[t.int(3,5)])}
 for(let i=0;i<8;i++){const a=t.r()*PI*2,q=1.18+t.r()*.22,x=cx+cos(a)*25*k*q,y=cy+sin(a)*17*k*q;t.linha(x,y,x+t.int(-5,5),y+t.int(-2,2),M[t.int(4,6)],2);t.ponto(x,y+2,TINTA)}
 return t;
}
function navioInimigo(){const t=new Pintor(178,124,33);navio(t,93,108,1.02,{luzes:'#74ffcf',casco:['#070b14','#121a24','#1f2c33','#2f4546','#47665f','#6c9280','#a8d3b4'],fantasma:['#0d1f2b','#17404a','#256a68','#4aa48f','#9df0c8']});return t}
for(const [n,fn] of Object.entries(PECAS)){const t=new Pintor(36,44,5);fn(t);dobro(t).salvar(path.join(A,'navio/'+n+'.png'));PECAS[n]=t}
const outras={canhao_0:canhao(0),canhao_1:canhao(5,'fogo'),canhao_2:canhao(0,'frio'),balas:apetrechos(),bala:bala(),barril_0:barrilRola(0),barril_1:barrilRola(1),barril_2:barrilRola(2),barril_3:barrilRola(3),...Object.fromEntries([0,1,2,3].map(f=>['tampa_'+f,barrilTampa(f)])),...Object.fromEntries([0,1,2,3,4,5,6].map(f=>['estouro_'+f,estouro(f)])),rombo_0:rombo(0),rombo_1:rombo(1),rombo_2:rombo(2),rombo_3:rombo(2,1),rombo_4:rombo(2,2),inimigo:navioInimigo()};
for(const [n,t] of Object.entries(outras))t.salvar(path.join(A,'navio/'+n+'.png'));
mostra('pecas',folha(Object.values(PECAS),7,4));mostra('pecas2',folha(Object.values(outras),5,3));
