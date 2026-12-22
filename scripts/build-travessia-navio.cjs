/* Abertura do capítulo VI em planos soltos, para o jogo animar cada um:
   céu, clarão das nuvens, mar, navio, píer e as três cabeças da hidra.
   Uso: node scripts/build-travessia-navio.cjs [conferência.png] */
const path=require('node:path');
const {Tela,TRAMA}=require('./lib/escultor.cjs');
const {Pintor,clamp,mist,com}=require('./lib/pintor.cjs');
const {PELES,pescoco,cabecaPerfil,cabecaRei}=require('./lib/hidra.cjs');
const {floor:F,round:R,sqrt,sin,cos,hypot,min,max,abs,PI,atan2}=Math;
const DIR=path.join(__dirname,'..','assets','crossings'),W=704,H=396,LUA=[534,112],HOR=246;
const TINTA='#040914',norma=v=>{const n=hypot(...v);return v.map(k=>k/n)};
const trama=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)];

/* ═══ Céu de tempestade ═══ */
function ceu(){
 const c=new Pintor(W,H,9091),[mx,my]=LUA;
 c.degrau(0,0,W,HOR+4,['#060818','#0a1230','#10294a','#1b4a62','#3b7c84','#7fb8a6']);
 for(let i=0;i<520;i++)c.ponto(c.int(0,W),c.int(0,190),com('#d9f2ff',.15+c.r()*.65));
 c.brilho(mx,my,330,240,'#5fb7b4',.55);c.brilho(mx,my,150,140,'#c9fff0',.5);
 // Lua cheia com mares e crateras.
 const crateras=[[-.35,-.3,.24],[.2,.1,.3],[-.2,.42,.2],[.45,-.38,.16],[.02,-.6,.12],[.52,.34,.13],[-.62,.12,.12]];
 c.disco(mx,my,82,(u,v)=>{
  let k=.93-.16*u-.14*v-.2*max(0,c.z.f(u*2.4+5,v*2.4+9)-.46)*3;
  for(const [a,b,r] of crateras){const d=hypot(u-a,v-b)/r;if(d<1)k-=.12*(1-d*d);else if(d<1.18)k+=.05}
  k+=trama(mx+u*82,my+v*82)*.05;k-=max(0,hypot(u,v)-.86)*.9;
  return mist('#3f8590','#f4ffe9',clamp(k));
 });
 // Nuvens: densidade com dobra, borda acesa pelo lado da lua.
 // Bancos de nuvem em faixas, com tufos redondos por cima (ruído dobrado em módulo).
 const tufo=(x,y)=>{let v=0,a=.5,k=1;for(let i=0;i<4;i++){v+=a*(1-abs(c.z.n(x*k+i*19,y*k+i*7)*2-1));a*=.5;k*=2.1}return v};
 const dens=(x,y)=>{const e=y/HOR,faixa=c.z.f(x/210+2,y/46+e*1.5+6),alto=e<.3?.13*(1-e/.3):0,baixo=e>.62?(e-.62)*.42:0;return faixa*.72+tufo(x/74,y/(27-7*e))*.34-.05+alto+baixo};
 const claro=new Pintor(W,H,7);
 for(let y=0;y<HOR+2;y++)for(let x=0;x<W;x++){
  const v=dens(x,y),dx=mx-x,dy=my-y,d=hypot(dx,dy)||1,q=.545+clamp(1-d/84)*.16;
  if(v<q)continue;
  const borda=v-dens(x+dx/d*4,y+dy/d*3-1),perto=clamp(1-d/330),e=y/HOR;
  let k=.2+borda*4.4*(.35+perto)+perto*.16+trama(x,y)*.07;k=clamp(F(k*6)/5);
  const a=clamp((v-q)*13);
  c.ponto(x,y,com(mist(mist('#080c1f','#12253d',e),mist('#4d8f98','#d5fff0',perto),k*(.35+.65*perto)),a*.97));
  // O clarão reusa as mesmas nuvens, acesas por dentro.
  claro.ponto(x,y,com(mist('#3c6f9a','#eafcff',clamp(.34+borda*4.2+trama(x,y)*.2)),a*(.42+.5*clamp((v-q)*3))));
 }
 c.assentar(7).salvar(path.join(DIR,'6-sky.png'));claro.assentar(16).salvar(path.join(DIR,'6-clarao.png'));
 return [c,claro];
}

/* ═══ Mar e pedras ═══ */
const MAR=['#040d1a','#081b2b','#0e2f40','#174a57','#2a7075','#57a298','#a9e2c8','#edfff0'];
function pedra(t,x,y,w,h,cs){
 const s=t.r()*90,pico=w*(.35+t.r()*.3),n=5+F(t.r()*3),alt=Array.from({length:n+1},(_,i)=>{const u=i/n;return i===0||i===n?.12:(1-abs(u*2-1)**1.7)*(.72+t.r()*.34)});
 for(let i=0;i<w;i++){
  const q=i/w*n,a=F(q),topo=h*(alt[a]+(alt[a+1]-alt[a])*(q-a)),desce=alt[a+1]<alt[a];
  for(let j=0;j<topo;j++){const veio=t.z.n((i+s)*.09+j*.05,(j+s)*.08),luz=(desce?.2:.46)+(veio>.6?.16:0)-(abs(veio-.5)<.03?.22:0)+(j/h)*.2+(topo-j<3?.2:0)+trama(i,j)*.14;t.ponto(x-w/2+i,y-j,cs[clamp(F(luz*cs.length),0,cs.length-2)])}
  if(topo>2)t.ponto(x-w/2+i,y-topo,cs[cs.length-1]);
 }
}
function mar(){
 const r=new Pintor(W,H,5057),[mx]=LUA;
 for(const [x,w,h] of [[278,44,96],[302,20,52],[716,40,104],[690,22,58],[246,26,44]])pedra(r,x,HOR+6,w,h,['#060d1b','#0b1c2e','#12303f','#1f5058','#5b9c94']);
 for(let i=0;i<30;i++)r.brilho(r.int(230,704),HOR-r.int(0,18),r.int(40,120),r.int(7,16),'#4c9c96',.2);
 for(let y=HOR;y<H;y++)for(let x=0;x<W;x++){
  const k=(y-HOR)/(H-HOR),e=5+k*52,n=r.z.f(x/(e*2.5)+y*.02,y/(1.3+k*7)),lua=clamp(1-abs(x-mx-8*sin(y*.32))/(40+k*120));
  r.ponto(x,y,MAR[clamp(F(1.1+n*3.7-k*2+lua*2*(n>.42?1.25:.1)+trama(x,y)*.6),0,7)]);
 }
 // Cristas: um traço claro, a barriga escura logo abaixo.
 for(let i=0;i<520;i++){
  const y=HOR+2+F(r.r()**1.5*(H-HOR)),k=(y-HOR)/(H-HOR),x=r.int(-10,W),w=R(3+k*34+r.r()*8),perto=abs(x+w/2-mx)<46+k*130;
  for(let j=0;j<w;j++){const v=y-R(sin(j/w*PI)*(1+k*3));r.ponto(x+j,v,com(perto?'#e8fff0':'#6bb0a8',.25+r.r()*.6));r.ponto(x+j,v+1+R(k*2),com(MAR[1],.55))}
 }
 return r.assentar(7);
}

/* ═══ Navio ═══ */
const CASCO=['#0a0a14','#1c141d','#33202a','#523332','#76493a','#a26d49','#d59d66','#f6d29a'];
const PANO=['#101a2a','#1f3040','#365058','#5b7c7a','#8fb1a2','#c9e3c8','#f1fbe0'];
function velaRedonda(p,x,y,w,h,{caveira=false,furos=2}={}){
 // Pano redondo cheio de vento, com pregas, costuras e barra rasgada. A lua atravessa o tecido.
 const s=p.r()*400,rasgos=Array.from({length:furos},()=>[(p.r()-.5)*.7,.25+p.r()*.45,.035+p.r()*.05,.06+p.r()*.07]);
 for(let j=0;j<=h;j++){
  const v=j/h,larg=w*(.9+.14*sin(v*PI)),arco=sin(v*PI)*w*.07;
  for(let i=-F(larg/2);i<=larg/2;i++){
   const u=i/(larg/2),barra=1-.13*p.z.n(i*.31+s,s)*1.6-(1-abs(u))*.07;
   if(v>barra)continue;
   if(rasgos.some(([a,b,rx,ry])=>hypot((u/2-a)/rx,(v-b)/ry)<.8+.5*p.z.n(i*.7+s,j*.7)))continue;
   const prega=sin((u*.5+.5)*PI*5+v*1.6)*.09,luz=.35+.4*cos(u*1.35-.35)+.22*sin(v*PI)-.2*v+prega-(p.z.f(i*.09+s,j*.09)-.5)*.35+trama(x+i,y+j)*.07;
   let k=clamp(F(luz*PANO.length),0,6);if(abs(u)>.96||v<.03)k=max(0,k-2);if(abs(abs(u)-.34)<1.2/larg)k=max(0,k-1);
   p.ponto(x+i-arco,y+j,PANO[k]);
  }
 }
 if(caveira){const cx=x-w*.06,cy=y+h*.42,k=w/52,c='#0e1622';
  p.bola(cx,cy,7*k,6.4*k,()=>c);p.caixa(R(cx-3.6*k),R(cy+4*k),R(7.2*k),R(4*k),c);
  for(const q of [-1,1]){p.bola(cx+q*2.9*k,cy+.4*k,1.9*k,2*k,()=>'#9ff5df');p.linha(cx-11*k*q,cy+6*k,cx+11*k*q,cy+13*k,c,2)}
  for(let q=-1;q<2;q++)p.caixa(R(cx+q*2*k),R(cy+5*k),1,R(3*k),PANO[4])}
}
function navio(){
 const p=new Pintor(200,160,417),X=108,Y=140,L=134,ink=CASCO[0];
 const topo=u=>Y-(18+13*(1-u)**4*2+(u>.7?17*clamp((u-.7)/.035):0)+(u<.14?5:0)),fundo=u=>Y+(7-30*clamp(1-u/.15)**2-17*clamp((u-.93)/.07)**2);
 const px=u=>X+(u-.5)*L;
 const mastros=[[.19,80],[.46,108],[.72,72]];
 // Gurupés e vela de proa primeiro: ficam atrás do casco.
 p.linha(px(.03),topo(.03)+3,px(-.21),topo(.03)-25,ink,5);p.linha(px(.03),topo(.03)+2,px(-.21),topo(.03)-26,CASCO[4],2);p.linha(px(.03),topo(.03)+1,px(-.21),topo(.03)-27,CASCO[6]);
 const [m0,h0]=mastros[0];
 for(const [a,b] of [[.94,.98],[.66,.7]])p.linha(px(m0),topo(m0)-h0*a,px(-.2*b),topo(.03)-25*b,com(ink,.9));
 p.poli([px(m0)-3,topo(m0)-h0*.8,px(-.18),topo(.03)-22,px(.06),topo(.03)-13],(x,y)=>PANO[clamp(F(3.4+(x-px(-.05))*.05+trama(x,y)*.8-(y-topo(.03)+20)*.03),1,5)]);
 for(const [u,h] of mastros){
  const x=px(u),b=topo(u)+4;
  // Enxárcias em escada.
  for(const s of [-1,1]){for(let q=0;q<3;q++)p.linha(x,b-h*.66,x+s*(9+q*5),b,com(ink,.92));for(let j=1;j<11;j++){const f=j/11;p.linha(x+s*9*(1-f)*1,b-h*.66*f,x+s*19*(1-f),b-h*.66*f,com('#1a2531',.85))}}
  for(let j=0;j<h;j++){const g=2.6-1.4*j/h;for(let i=-R(g);i<=R(g);i++)p.ponto(x+i,b-j,CASCO[i<-g*.4?5:i<g*.4?3:1])}
  for(let j=8;j<h;j+=13)p.caixa(R(x-3),R(b-j),6,2,ink);
 }
 for(const [i,[u,h]] of mastros.entries()){
  const x=px(u),b=topo(u)+4,velas=i===1?[[.95,.3,.2],[.74,.43,.27],[.45,.5,.27]]:[[.93,.36,.24],[.67,.52,.32],[.33,.56,.2]];
  for(const [n,[v,w,a]] of velas.entries()){
   if(i===2&&n===2)continue;
   const y=b-h*v,vw=h*w,vh=h*a;velaRedonda(p,x-2,y+1,R(vw*(i===1?1.12:1.1)),R(vh),{caveira:i===1&&n===1,furos:1+n%2});
   p.linha(x-vw*.62,y,x+vw*.62,y-1,ink,3);p.linha(x-vw*.62,y-1,x+vw*.62,y-2,CASCO[5]);
   for(let q=-3;q<4;q++)p.caixa(R(x+q*vw*.17),R(y),2,2,CASCO[1]);
  }
  // Gávea e bandeira rasgada.
  p.caixa(R(x-6),R(b-h*.7),12,4,ink);p.caixa(R(x-5),R(b-h*.7),10,1,CASCO[5]);
  for(let q=0;q<(i===1?26:15);q++){const v=b-h-3+sin(q*.42)*2.2,l=(i===1?8:5)*(1-q/40)-(q>(i===1?20:11)?(q%3):0);for(let j=0;j<l;j++)p.ponto(x+1+q,v+j,q%7<1?'#3f0e1c':j<2?'#c4414a':'#8a2434')}
 }
 // Casco: tábuas, cintas, brilho da lua na borda e sombra embaixo.
 for(let i=-1;i<=L+1;i++){
  const u=clamp(i/L),a=topo(u),b=fundo(u),x=X-L/2+i;
  for(let j=F(a);j<=b;j++){
   const v=(j-a)/(b-a),n=F((j-Y)/3),veio=p.z.n(i*.08,n*7),junta=(i+n*37)%43===0;
   let t=4.6-v*3.9+(u<.3?.7:0)-(veio>.62?1:0)-((j-Y)%3===0?1:0)-(junta?1:0)+trama(x,j)*.7;
   if(j<a+2)t=7;else if(j<a+3)t=2;if(abs(v-.36)<.05)t=5.6-(j&1);
   if(i<0||i>L||j>b-1)t=0;p.ponto(x,j,CASCO[clamp(F(t),0,7)]);
  }
 }
 for(let q=0;q<7;q++){const x=R(px(.16+q*.078)),y=R(topo(.45)+11);p.caixa(x-1,y-1,8,7,ink);p.caixa(x,y,6,5,'#0a0508');p.caixa(x,y-4,6,3,CASCO[5]);p.caixa(x,y-4,6,1,CASCO[6]);p.caixa(x-3,y+1,6,3,'#2b3340');p.caixa(x-3,y+1,6,1,'#93a4b2');p.ponto(x-3,y+2,'#05070c')}
 // Castelo de popa: vitrais acesos, varanda e lampião.
 for(let q=0;q<5;q++){const x=R(px(.745)+q*6.4),y=R(topo(.8)+6);p.caixa(x-1,y-1,6,9,ink);p.caixa(x,y,4,7,'#ff9f3a');p.caixa(x,y,4,3,'#ffe39a');p.caixa(x+2,y,1,7,'#7b3a1a');p.ponto(x,y+4,'#7b3a1a')}
 p.caixa(R(px(.72)),R(topo(.8)+16),R(L*.29),2,CASCO[6]);p.caixa(R(px(.72)),R(topo(.8)+18),R(L*.29),1,ink);
 for(let q=0;q<=11;q++){const x=R(px(.725+q*.0245)),y=R(topo(.85));p.caixa(x,y-6,1,6,CASCO[4])}p.caixa(R(px(.72)),R(topo(.85)-7),R(L*.29),1,CASCO[7]);
 for(let q=0;q<14;q++){const x=R(px(.12+q*.042));p.caixa(x,R(topo(.12+q*.042))-4,1,4,CASCO[3])}
 for(let u=.12;u<.7;u+=.004)p.ponto(px(u),topo(u)-5,CASCO[5]);
 const lx=px(1.02),ly=topo(1)-12;p.linha(px(.985),topo(1),lx,ly+5,ink,2);p.caixa(R(lx-3),R(ly-4),7,9,ink);p.caixa(R(lx-2),R(ly-3),5,7,'#ffb340');p.caixa(R(lx-1),R(ly-2),3,4,'#fff5c8');p.caixa(R(lx-2),R(ly-6),5,2,CASCO[5]);
 // Carranca: serpente dourada na proa.
 p.tubo([[px(.02),topo(.03)+9,5],[px(-.05),topo(.03)+3,4],[px(-.085),topo(.03)-7,3.2],[px(-.12),topo(.03)-10,2.6],[px(-.15),topo(.03)-7,1.4]],['#2a1620','#6e3d2c','#b27440','#eab667','#fff0b8']);
 p.ponto(px(-.118),topo(.03)-11,'#7dfff0');
 // Linha d'água recortada: o mar cobre o que sobra.
 for(let x=0;x<p.w;x++){const corte=Y+3+R(sin(x*.21)*1.3+sin(x*.07)*1.4);for(let y=corte;y<p.h;y++)p.d[(y*p.w+x)*4+3]=0}
 return p;
}

/* ═══ Hidras ═══ */
/* Cada folha: 3 bocas (fechada, meio, rugido) × 2 luzes (noite, relâmpago). */
const HIDRAS={
 esquerda:{w:196,h:190,luz:[.8,-.5,.42],faz(t,P,ab,luz){
  const c=pescoco(t,null,[[58,196,21],[30,150,19],[30,104,16.5],[58,70,14.5],[82,60,13.5]],P,luz,{ventre:1,crista:1});
  cabecaPerfil(t,{x:92,y:62,k:1.12,s:1},P,luz,ab);return c}},
 direita:{w:196,h:190,luz:[-.8,-.5,.42],faz(t,P,ab,luz){
  pescoco(t,null,[[132,196,21],[164,152,19],[166,108,16.5],[140,74,14.5],[116,64,13.5]],P,luz,{ventre:-1,crista:-1});
  cabecaPerfil(t,{x:106,y:66,k:1.12,s:-1},P,luz,ab)}},
 rei:{w:220,h:272,luz:[-.1,-.86,.42],faz(t,P,ab,luz){
  pescoco(t,null,[[118,282,27],[138,228,25],[138,178,22.5],[120,140,20],[110,112,17]],P,luz,{fr:true,crista:1});
  cabecaRei(t,{x:110,y:92,k:1.16,s:1},P,luz,ab)}}
};
function hidras(){
 const saida={};
 for(const [nome,m] of Object.entries(HIDRAS)){
  const f=new Tela(m.w*3,m.h*2);
  ['noite','raio'].forEach((luz,j)=>[0,.45,1].forEach((ab,i)=>{const t=new Tela(m.w,m.h);m.faz(t,PELES[luz],ab,m.luz);f.colar(t,i*m.w,j*m.h)}));
  f.salvar(path.join(DIR,'6-hidra-'+nome+'.png'));saida[nome]=f;
 }
 return saida;
}

/* ═══ Píer ═══ */
const M=['#07070f','#150f18','#271a22','#40292b','#5f3d33','#86583f','#b67e52','#e4b378'];
function pier(){
 const f=new Pintor(W,H,7121);
 const tab=(x,y,w,h,b)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=F(j/6),n=f.z.f((x+i)*.045,q*9+y);f.ponto(x+i,y+j,M[clamp(F(b-(j%6===0?2:j%6===1?-1:0)-(n>.58?1:0)-((i+q*67)%89===0?2:0)-j/h*1.7+trama(x+i,y+j)*.6),0,7)])}};
 for(const x of [226,300,356,452,470]){f.caixa(x-6,322,13,74,TINTA);f.caixa(x-5,322,10,74,M[2]);f.caixa(x-5,322,3,74,M[4]);for(let j=0;j<5;j++)f.caixa(x-5,338+j*11+(x%5),10,1,M[1])}
 tab(196,316,284,26,5.4);f.caixa(196,313,284,3,TINTA);f.caixa(196,314,284,2,M[7]);f.caixa(196,342,282,3,TINTA);tab(168,345,276,51,3);
 for(const [x,h] of [[318,40],[462,34],[246,50]]){
  f.caixa(x-7,316-h,15,h+3,TINTA);for(let i=0;i<13;i++)for(let j=0;j<h;j++)f.ponto(x-6+i,317-h+j,M[clamp(F(5.6-i*.38-(f.z.n(i*.6,j*.09+x)>.6?1:0)),1,6)]);
  f.caixa(x-8,313-h,17,5,TINTA);f.caixa(x-7,314-h,15,3,M[6]);f.caixa(x-7,314-h,15,1,M[7]);
  for(let j=0;j<4;j++){f.caixa(x-8,325-h+j*3,17,2,'#dcbf88');f.caixa(x-8,327-h+j*3,17,1,'#6f4f34')}
 }
 const cabo=(x,y,u,v,q)=>{let a=x,b=y;for(let i=1;i<=50;i++){const t=i/50,m=x+(u-x)*t,n=y+(v-y)*t+4*q*t*(1-t);f.linha(a,b+1,m,n+1,TINTA,2);f.linha(a,b,m,n,i%2?'#c7a56b':'#8c6d45');a=m;b=n}};
 cabo(246,272,318,282,13);cabo(318,282,462,288,16);
 // Rochas em contraluz nos cantos e capim molhado.
 for(const [x,w,h] of [[604,64,40],[640,80,66],[676,90,88],[704,74,112]])pedra(f,x,H+4,w,h,['#04060f','#081120','#0e2131','#1a3d4a','#4a8783']);
 for(const [x,w,h] of [[20,90,128],[72,100,96],[124,84,70],[166,70,52],[0,70,80],[98,60,46]])pedra(f,x,H+4,w,h,['#03050d','#070e1c','#0b1929','#122d3c','#2c5a62']);
 for(let i=0;i<70;i++)f.caixa(f.int(560,703),f.int(354,392),f.int(4,20),1,com('#a9eada',.35));
 return f.assentar(7);
}

const [sky,claro]=ceu(),agua=mar(),barco=navio(),hs=hidras(),cais=pier();
agua.salvar(path.join(DIR,'6-realm.png'));barco.salvar(path.join(DIR,'6-navio.png'));cais.salvar(path.join(DIR,'6-cliff.png'));
if(process.argv[2]){
 // Conferência: a cena montada na noite e no relâmpago, com as bocas em estados diferentes.
 const POS={esquerda:[252,84],direita:[534,96],rei:[424,4]};
 const cena=luz=>{const t=new Tela(W,H).colar(sky);if(luz)t.colar(claro);t.colar(agua);
  for(const n of ['rei','esquerda','direita']){const m=HIDRAS[n],b=n==='rei'?2:luz?1:0,q=hs[n].recorte(b*m.w,luz*m.h,m.w,m.h),[x,y]=POS[n];t.colar(q.recorte(0,0,m.w,264-y),x,y)}
  return t.colar(barco,366,130).colar(cais)};
 const a=cena(0),b=cena(1);new Tela(W*2,H*4).colar(a,0,0,2).colar(b,0,H*2,2).salvar(path.resolve(process.argv[2]));
}
console.log('Abertura do navio gravada em assets/crossings/6-*.png');
