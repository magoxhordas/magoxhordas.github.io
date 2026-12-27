/* Abertura do capítulo VII em planos soltos, para o jogo animar cada um: o céu do eclipse, o coliseu na
   ilha, a górgona de pedra que é a fachada dele (dormindo e acordada) e o cais de onde o herói olha.
   A boca dela é o portão. As cobras do cabelo são desenhadas ao vivo em src/campaign/arena-crossing.js.
   Uso: node scripts/build-travessia-arena.cjs [conferência.png] */
const path=require('node:path');
const {Tela,TRAMA}=require('./lib/escultor.cjs');
const {Pintor,clamp,mist,com}=require('./lib/pintor.cjs');
const {pedra}=require('./lib/medusa.cjs'),G=require('./lib/grecia.cjs');
const {floor:F,round:R,sqrt,sin,cos,hypot,min,max,abs,PI,atan2,asin,exp}=Math;
const DIR=path.join(__dirname,'..','assets','crossings'),W=704,H=396,SOL=[520,106,80],HOR=252,CX=520,TINTA='#070512';
const trama=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)],liso=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
/* Tons chapados, com só um fio de trama entre um e outro: a pedra parece talhada, não borrada. */
const tom=(cs,k,x,y,g=.22)=>cs[clamp(F(k*cs.length+(trama(x,y)-.47)*g),0,cs.length-1)];
const gauss=(a,b)=>exp(-a*a-b*b);
/* As mesmas pedras da arena, para a abertura e a luta serem o mesmo lugar. */
const PEDRA=['#0b0817','#1a1530','#2a2345','#403860','#5f5580','#8a80a4','#c0b2c4','#f3e8dc'];
const CLARAO=['#1c0c3a','#3c1a78','#6a34bd','#a45cf0','#d9a8ff','#fbeeff'],OURO=['#3a1a26','#7a3a2a','#c4742c','#f0b04a','#ffe6a0'],RUBRO=['#22091a','#4a1026','#821d36','#b8323f','#e8705a'];

/* ═══ Céu: noite roxa e o eclipse que não sai do lugar ═══ */
function ceu(){
 const c=new Pintor(W,H,4177),[mx,my,r]=SOL;
 c.degrau(0,0,W,HOR+6,['#04030c','#0a0720','#170f36','#2a1a54','#472a76','#6d4198','#9562b2']);
 for(let i=0;i<520;i++)c.ponto(c.int(0,W),c.int(0,180),com(i%8?'#ddd6ff':'#ffe6b8',.12+c.r()*.66));
 c.brilho(mx,my,330,226,'#7a45d8',.62);c.brilho(mx,my,158,150,'#ffd9a8',.55);
 // Faixas de nuvem compridas, acesas na beira que olha para o eclipse.
 for(let y=6;y<HOR;y++)for(let x=0;x<W;x++){
  const e=y/HOR,n=c.z.f(x/190+3,y/(13+e*8))*.85+c.z.f(x/52,y/6+20)*.2,q=.66+.2*(1-liso(.03,.3,e))-.1*liso(.4,.95,e)+.14*clamp(1.1-hypot(x-mx,y-my)/120);if(n<q)continue;
  const b=n-(c.z.f(x/190+3,(y+(y<my?-3:3))/(13+e*8))*.85+c.z.f(x/52,(y+(y<my?-3:3))/6+20)*.2),perto=clamp(1-hypot((x-mx)/330,(y-my)/170)),k=clamp(.2+b*6);
  c.ponto(x,y,com(mist(mist('#0e0926','#3d2468',e),mist('#8a5cc8','#ffdcb4',perto),F(k*4)/4*(.35+perto*.65)),clamp((n-q)*15)*.84));
 }
 // A coroa: lâminas longas nas oito direções, curtas entre elas; o aro e o disco por cima.
 for(let i=0;i<96;i++){const a=i*PI/48+c.r()*.03,l=r+8+(i%12===0?58:i%6===0?34:c.r()*17);for(let j=r;j<l;j++){const k=1-(j-r)/(l-r);for(let w=0;w<(i%12===0&&k>.45?2:1);w++)c.ponto(mx+cos(a)*j-sin(a)*w,my+sin(a)*j+cos(a)*w,com(j<r+9?'#ffedc8':j<r+22?'#e8b8ff':'#a878f0',.72*k))}}
 for(let y=-r-6;y<=r+6;y++)for(let x=-r-6;x<=r+6;x++){
  const d=hypot(x,y);if(d<r)c.ponto(mx+x,my+y,mist('#030209','#1c1036',clamp((d/r)**7*.95+trama(x,y)*.03)));
  else if(d<r+1.6)c.ponto(mx+x,my+y,'#fffaf0');else if(d<r+3)c.ponto(mx+x,my+y,'#ffd890');else if(d<r+4.2)c.ponto(mx+x,my+y,com('#d08a5a',.75));
 }
 // Serras em três distâncias; na do meio, templos em ruína.
 [['#4a3480',214,28,150,.7,'#a98ae0'],['#2b1e56',226,24,96,1.4,'#6a50a8'],['#160f33',240,18,60,2.2,'#38296a']].forEach(([p,base,alt,larg,sx,luz],n)=>{
  for(let x=0;x<W;x++){const topo=base-alt*(c.z.f(x/larg+sx*40,sx)*1.5-.3)-(c.z.n(x/9,sx)*4);for(let y=F(topo);y<HOR+8;y++)c.ponto(x,y,y-topo<1.4?luz:mist(p,'#7a58b8',clamp((y-topo)/110)))}
  if(n===1)for(const [x,y,k,falta] of [[344,206,1,2],[276,212,.7,1]]){
   const col=R(4*k),l=R(46*k),h=R(22*k),p2='#1f1545',q='#7a5cbc';c.caixa(x-l/2-3,y+h,l+6,3,p2);
   for(let i=0;i<6;i++){const hh=i===falta?h*.4:h;c.caixa(R(x-l/2+i*(l-col)/5),R(y+h-hh),col,R(hh),p2);c.caixa(R(x-l/2+i*(l-col)/5)+col-1,R(y+h-hh),1,R(hh),q)}
   for(let i=0;i<l+4;i++){if(falta>1&&i>l*.3&&i<l*.52)continue;c.caixa(R(x-l/2-2+i),y-3,1,3,p2);const t=R((1-abs(i/(l+3)*2-1))*9*k);c.caixa(R(x-l/2-2+i),y-3-t,1,t,p2);c.ponto(R(x-l/2-2+i),y-4-t,q)}
  }
 });
 return c.assentar(7);
}

/* ═══ A górgona da fachada ═══ */
const GW=132,GH=140,GX=66,GY=70,K=47;
/* Relevo do rosto: soma de volumes; a luz sai da inclinação dele. */
function relevo(u,v,rindo){
 const larg=v<-.5?sqrt(max(.02,1-((-v-.5)/.95)**2)):v<.3?1-.04*liso(-.3,.3,v):.96-.42*liso(.3,1.36,v)**1.5,q=abs(u),cx=u/larg;
 if(abs(cx)>1||v<-1.4||v>1.36)return null;
 let z=.92*(1-abs(cx)**3)*sqrt(max(.05,1-(v/1.7)**2));
 z+=.34*exp(-((u/.1)**2))*liso(-.42,.1,v)*(1-liso(.32,.4,v))+.2*gauss(u/.14,(v-.29)/.09)+.1*gauss((q-.15)/.06,(v-.33)/.06);
 z+=.24*gauss((v+.42+.34*(q-.42))/.07,(q-.42)/.4);
 z-=.4*gauss((q-.42)/.25,(v+.13)/.14);z+=.13*gauss((q-.42)/.19,(v+.12)/.085);
 z+=.26*gauss((q-.66)/.2,(v-.14)/.12)-.24*gauss((q-.6)/.16,(v-.54)/.24);
 if(!rindo)z+=.12*gauss(u/.24,(v-.62)/.05)+.13*gauss(u/.2,(v-.76)/.06)-.14*gauss(u/.3,(v-.69)/.022);
 return z+.14*gauss(u/.22,(v-1.08)/.14)-.06*gauss(u/.22,(v-.9)/.05);
}
/* Boca aberta: o vão do portão, do lábio de cima até o chão. */
const vao=(i,j)=>{const a=i/23;if(abs(a)>1)return 0;const cima=25-5*(1-a*a)+3*abs(a);return j<cima?0:j<cima+2?1:2};
function gorgona(acordada){
 const t=new Pintor(GW,GH,6067);
 for(let y=0;y<GH;y++)for(let x=GX-K-1;x<=GX+K+1;x++){
  const u=(x-GX)/K,v=(y-GY)/K,z=relevo(u,v,acordada);if(z===null)continue;
  const e=.022,zx=((relevo(u+e,v,acordada)??z-.08)-(relevo(u-e,v,acordada)??z-.08))/(2*e),zy=((relevo(u,v+e,acordada)??z-.07)-(relevo(u,v-e,acordada)??z-.07))/(2*e),n=1/hypot(zx,zy,1),nx=-zx*n,ny=-zy*n,nz=n;
  // O eclipse recorta por trás; de frente só chega o clarão que sai da boca.
  const beira=v<.75&&(relevo(u-.055,v-.05,acordada)===null||relevo(u+.055,v-.05,acordada)===null)?1:0;
  let l=.13+.62*max(0,nx*-.34+ny*-.66+nz*.4)-.12*max(0,nx)+beira*.34,f=max(0,ny*.86+nz*.2)*liso(-.75,1.15,v)*(acordada?1:.3);
  // Blocos: a fiada e a junta de cada pedra, com um tom próprio.
  const fi=F((y+3)/13),jx=(x+fi*9+400)%19,bloco=t.z.n(F((x+fi*9+400)/19)*4.7,fi*3.1);l+=(bloco-.5)*.1;if((y+3)%13===0||jx===0)l-=.1;else if((y+3)%13===1)l+=.05;
  const q=abs(u),chora=gauss((q-.42-.05*sin(v*8))/.05,0)*liso(-.05,.08,v)*(1-liso(.4,1,v));l-=chora*.16;
  if(!acordada&&abs(v+.07-.1*(1-((q-.42)/.2)**2))<.024&&q>.2&&q<.64)l-=.34;
  const a=tom(PEDRA,l,x,y);t.ponto(x,y,f>.06?mist(a,tom(CLARAO,min(1,f*1.1+l*.5),x,y),clamp(f*1.2)*.8):a);
 }
 // Rachaduras, com o fio de luz na beira.
 const racha=(x,y,a,n)=>{for(let i=0;i<n;i++){t.ponto(x,y,PEDRA[0]);t.ponto(x+1,y,acordada?CLARAO[3]:PEDRA[1]);if(i%2)t.ponto(x+2,y,PEDRA[5]);a+=(t.r()-.5)*1.1;x+=cos(a)*1.3;y+=sin(a)*1.3}};
 racha(GX+22,GY-44,1.9,22);racha(GX-33,GY+2,1.2,16);racha(GX+30,GY+14,2.1,17);racha(GX-7,GY-50,1.5,12);
 if(acordada){
  // Olhos abertos: o globo aceso é pintado aqui e o brilho vem do jogo.
  for(const s of [-1,1])for(let j=-8;j<=8;j++)for(let i=-12;i<=12;i++){
   const a=i/11.5,arco=1-a*a;if(arco<=0)continue;const inc=j+s*i*-.3,b=inc/(5.8*sqrt(arco));if(abs(b)>1)continue;const d=hypot(i/6.4,inc/4.8);
   t.ponto(R(GX+s*.42*K+i),R(GY-.13*K+j),abs(b)>.8||abs(a)>.9?PEDRA[0]:abs(i)<1&&abs(inc)<4.4?'#1c0c3a':d<.55?'#ffffff':d<.9?'#f3d8ff':d<1.3?'#b86cff':'#6a34bd');
  }
  // O portão: a garganta acesa, o lábio e as presas de pedra.
  for(let j=16;j<GH-GY;j++)for(let i=-23;i<=23;i++){const q=vao(i,j);if(!q)continue;const k=clamp((j-22)/44),lado=abs(i)/23;t.ponto(GX+i,GY+j,q===1?PEDRA[1]:lado>.88?CLARAO[0]:tom(CLARAO,.2+k*.74-lado*lado*.34,i,j,.4))}
  for(const [x,h,w] of [[-15,20,7],[15,20,7],[-7,9,5],[7,9,5],[0,6,4]])for(let j=0;j<h;j++){const l=max(1,R(w*(1-j/h)));for(let i=0;i<l;i++)t.ponto(R(GX+x-l/2)+i,GY+21+j+R(abs(x)*.12),i<1?PEDRA[7]:i>l-2&&l>2?PEDRA[4]:PEDRA[6])}
 }
 // Diadema de bronze gasto, com a gema da arena.
 const B=['#17101a','#3a2628','#6b4630','#a87440','#e6bd74','#fff0b8'];
 for(let x=GX-44;x<=GX+44;x++){const u=(x-GX)/44,y=GY-38-13*(1-u*u)-(abs(u)<.22?8*(1-abs(u)/.22):0);for(let j=0;j<8;j++)t.ponto(x,y+j,j===0||j===7?B[0]:tom(B,.92-j*.1-abs(u)*.36+((x*7)%13<2?-.18:0),x,j))}
 for(let j=-6;j<=6;j++)for(let i=-5;i<=5;i++)if(abs(i)/5+abs(j)/6<=1)t.ponto(GX+i,GY-54+j,abs(i)/5+abs(j)/6>.78?B[0]:i+j<-1?'#fbeeff':j>1?CLARAO[2]:CLARAO[3]);
 // Contorno de tinta por fora de tudo.
 const o=new Tela(GW,GH);for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(!t.cheio(x,y)&&(t.cheio(x-1,y)||t.cheio(x+1,y)||t.cheio(x,y-1)||t.cheio(x,y+1)))o.ponto(x,y,TINTA);
 return t.colar(o);
}

/* ═══ Coliseu na ilha ═══ */
function coliseu(){
 const r=new Pintor(W,H,3391),RX=164,RY=16,base=HOR-18,AND=27,VAO=24;
 // Altura da muralha: inteira à esquerda, quebrada em degraus à direita.
 const altura=x=>{const n=r.z.n(x*.13+40,3)*8+r.z.n(x*.6,9)*4;return x<72?AND*3+13-(x<-150?n*2.4:0):x<112?AND*2+9-n*.7:x<146?AND+17-n*.8:15-n*.6};
 // O outro lado da volta, visto por cima da parte quebrada: degraus com as luzes da torcida.
 for(let x=40;x<=RX-8;x++){const a=asin(x/RX),y0=base-RY*cos(a),h=66-6*r.z.n(x*.12,77)-max(0,x-120)*.5;for(let j=0;j<h;j++){const y=R(y0-j);let k=.2+(j%7===6?.16:0)-j/h*.06;let q=tom(PEDRA,k,CX+x,y);if(j%7>1&&j%7<5&&r.z.n(x*1.3+F(j/7)*13,F(j/7)*7+3)>.7)q=r.um(['#5f4a86','#8a4660','#c4742c']);if(h-j<2)q=PEDRA[5];r.ponto(CX+x,y,q)}}
 // Frente: três ordens de arcos grandes, meia-coluna entre eles e cornija em cada andar.
 for(let x=-RX;x<=RX;x++){
  const a=asin(clamp(x/RX,-1,1)),so=a*RX*.92+480,chao=base+RY*cos(a),h=altura(x),n0=F(so/VAO),m=so-n0*VAO-VAO/2;
  for(let j=0;j<h;j++){
   const y=R(chao-j),n=F(j/AND),v=j-n*AND,alto=n===0?19:20,l=6.6,dentro=abs(m)<l&&v>=(n?2:0)&&(v<alto-l||hypot(m,v-(alto-l))<l);
   if(n<3&&dentro&&h-j>3){
    // Vão: luz de fogo que sobe do chão, breu no alto e gente em contraluz.
    const aceso=r.z.n(n0*5.3+n*17,n*3.1)>.3,k=aceso?.95-v/alto*.95:.2;let q=tom(OURO,k,CX+x,y,.5);if(!aceso)q=PEDRA[v<5?1:0];
    const w=m+(r.z.n(n0*2.9,n+4)-.5)*5;if(n>0&&aceso&&r.z.n(n0*3.7+n*11,4)>.36&&(hypot(w,v-9)<2||v<7.6&&abs(w)<3.1-(v>5?1:0)))q='#120818';
    r.ponto(CX+x,y,q);continue;
   }
   const cornija=v>=AND-4,coluna=abs(m)>VAO/2-2.6&&!cornija&&n<3,arco=!dentro&&n<3&&(abs(m)<l+2&&v<alto-l||v>=alto-l&&hypot(m,v-(alto-l))<l+2);
   const fi=F(j/6),bl=r.z.n(F((so+fi*7)/13)*3.3,fi*5.7);let k=.3+(bl-.5)*.1-abs(x)/RX*.06;
   if(!coluna&&!cornija&&(j%6===0||F(so+fi*7)%13===0))k-=.09;if(arco)k+=.1;if(coluna)k+=m>0?.13:-.07;
   if(cornija)k=v>=AND-1?.7:v>=AND-2?.56:v>=AND-3?.36:.16;if(n>=3)k=h-j<4?.5:.3+((F(so)%8)<4?.1:-.1);if(h-j<2)k=.84;
   r.ponto(CX+x,y,tom(PEDRA,k,CX+x,y));
  }
 }
 // Estandartes rubros, os mesmos da arena, pendurados na cornija do terceiro andar.
 for(const [x,l,h] of [[-128,13,42],[-80,15,47],[82,14,30]]){const a=asin(x/RX),y=R(base+RY*cos(a)-(x>72?AND*2-3:AND*3-4)),X=CX+x-F(l/2);
  r.caixa(X-2,y-2,l+4,3,OURO[1]);r.caixa(X-2,y-2,l+4,1,OURO[3]);
  for(let j=0;j<h;j++)for(let i=0;i<l;i++){if(j>h-7&&abs(i-(l-1)/2)<(j-h+7)*.9)continue;const b=i===0||i===l-1||j<1;r.ponto(X+i,y+1+j,b?OURO[2]:tom(RUBRO,.52+.16*sin(i*.9+j*.09)-j/h*.16,i,j))}
  for(let i=-3;i<=3;i++)for(let j=-4;j<=4;j++){const d=abs(i)/3+abs(j)/4;if(d<=1)r.ponto(X+F(l/2)+i,y+15+j,d>.55?OURO[3]:CLARAO[3])}}
 // Gente em pé na beira do muro, recortada contra o eclipse.
 for(let x=-146;x<70;x+=5){if(r.r()<.3||abs(x)<52)continue;const y=R(base+RY*cos(asin(x/RX))-altura(x)),q=r.r()<.4;r.caixa(CX+x,y-4,3,5,TINTA);r.caixa(CX+x,y-6,2,2,TINTA);r.ponto(CX+x+2,y-4,'#a98ae0');if(q){r.caixa(CX+x-1,y-8,1,5,TINTA);r.caixa(CX+x+3,y-8,1,5,TINTA)}}
 // Ilha: rochedo sob a muralha, com a beira acesa.
 for(let x=318;x<704;x++){
  const u=(x-CX)/RX,q=max(0,abs(x-CX)-RX+2)/34,topo=(1-min(1,q**.8))*(base+RY*sqrt(max(0,1-u*u))-1)+min(1,q**.8)*(HOR+4)+r.z.n(x*.14,5)*4*(1-min(1,q)),fim=HOR+3+R(r.z.n(x*.2,8)*3);
  for(let y=F(topo);y<=fim;y++)if(q<1)r.ponto(x,y,tom(PEDRA,.3-(y-topo)/40+(r.z.f(x/7,y/4)-.5)*.34+(y-topo<1.5?.26:0),x,y))}
 // Pedaços da muralha suspensos pela magia, com luz por baixo.
 for(const [x,y,w,h,g] of [[632,128,34,30,-.2],[668,158,20,18,.3],[604,146,13,11,.5],[668,112,12,10,-.5]]){
  const cg=cos(g),sg=sin(g),rr=hypot(w,h)/2+2;r.brilho(x,y+h/2+4,w*.8,8,'#a45cf0',.5);
  for(let b=-rr;b<=rr;b++)for(let a=-rr;a<=rr;a++){
   const i=a*cg+b*sg+w/2,j=-a*sg+b*cg+h/2,q=r.z.n(i*.35+x,j*.35+y)*5;if(i<q*.5||i>w-q*.7||j<q*.35||j>h-q*1.1)continue;
   const v=((h-j)%24+24)%24,m=((i%18)+18)%18-9,buraco=w>24&&abs(m)<5&&(v<12||hypot(m,v-12)<5),borda=i<q*.5+1.5||j<q*.35+1.5,baixo=j>h-q*1.1-2;
   r.ponto(R(x+a),R(y+b),buraco?TINTA:baixo?CLARAO[3]:tom(PEDRA,borda?.82:.36-j/h*.12+(v>=20?.2:0)-(F(j)%6===0?.08:0),x+a,y+b));
  }
 }
 return r;
}
/* Escadaria que sai da boca e desce até a água. */
function escada(r){for(let j=0;j<13;j++){const l=26+j*2.6,y=HOR-8+j;for(let i=-F(l);i<=l;i++){const k=1-abs(i)/l;r.ponto(CX+i,y,mist(j%3===0?PEDRA[6]:j%3===1?PEDRA[4]:PEDRA[2],CLARAO[4],clamp(k*.75-j*.03)))}r.ponto(CX-F(l),y,TINTA);r.ponto(CX+F(l),y,TINTA)}return r}
/* Mar parado: devolve o que está em cima, quebrado em fatias. */
function mar(r,cena){
 const AGUA=['#05040f','#0b0820','#150f36','#241a52','#3c2c78','#684aa4'];
 for(let y=HOR+2;y<H;y++)for(let x=0;x<W;x++){
  if(r.cheio(x,y))continue;const k=(y-HOR)/(H-HOR),d=y-HOR-1,n=r.z.f(x/(12+k*70),y/(1.4+k*5)),des=R((r.z.n(x/(14+k*50)+7,y/(1.4+k*3))-.5)*(5+k*46));
  const sy=HOR-1-R(d*1.42),o=((max(0,sy))*W+clamp(x+des,0,W-1))*4,esp=sy>2&&cena.d[o+3]?[cena.d[o],cena.d[o+1],cena.d[o+2],255]:null;
  let q=tom(AGUA,.6-k*.66+(n-.5)*.5,x,y);if(esp)q=mist(q,esp,clamp(.7-k*.62)*(n>.34?1:.5));r.ponto(x,y,q);
 }
 for(let i=0;i<300;i++){const y=HOR+4+F(r.r()**1.4*(H-HOR)),k=(y-HOR)/(H-HOR),x=r.int(-10,W),w=R(4+k*34+r.r()*8),perto=abs(x+w/2-CX)<44+k*90;r.caixa(x,y,w,1,com(perto?'#f0d0ff':'#7a5cc0',.14+r.r()*(perto?.5:.26)))}
 return r;
}

/* ═══ Cais de onde se olha ═══ */
const LAJE=['#04030a','#0b0818','#16112c','#262042','#3e3560','#625888','#958ab2','#d8cfe0'];
function caminho(){
 const f=new Pintor(W,H,2909);
 // Cais de mármore em degraus, partido na ponta; a quina de cima pega a luz do eclipse.
 const placa=(x,y,w,h,b)=>{for(let i=0;i<w;i++){const q=f.z.n((x+i)*.13,y)*5,lim=h-(i<8?(8-i)*.7:0)-(i>w-14?(i-w+14)*.9:0),bl=f.z.n(F((x+i)/38)*3.1,y);for(let j=0;j<lim;j++){if(i<q*.3||i>w-q)continue;const k=j<1?b+.42:j<3?b+.2:j===3?b-.16:b-.04-j/h*.18+(bl-.5)*.12-((x+i)%38===0?.14:0);f.ponto(x+i,y+j,tom(LAJE,k,x+i,y+j))}}};
 placa(250,317,244,12,.4);placa(226,328,292,13,.32);placa(196,340,350,15,.25);placa(150,354,420,42,.17);
 // Rochas escuras fechando os dois cantos.
 const rocha=(x,w,h,b,sm)=>{for(let i=0;i<w;i++){const u=i/w*2-1,t=h*(1-abs(u)**2.2)*(.82+.3*f.z.n((x+i)*.1,sm));for(let j=0;j<t;j++)f.ponto(x-w/2+i,H-j,tom(LAJE,b+(t-j<2?.4:t-j<4?.16:0)+(f.z.f((x+i)/8,j/7)-.5)*.2,x+i,j))}};
 rocha(16,120,92,.1,7);rocha(92,110,64,.1,7);rocha(158,80,40,.1,7);rocha(612,124,44,.12,2);rocha(676,116,70,.12,2);
 // Coluna canelada: `topo` quebra o fuste, `cap` põe o capitel. A luz do eclipse pega a beira esquerda.
 const coluna=(x,y,h,l,{cap=true,b=.3}={})=>{
  for(let j=0;j<h;j++)for(let i=0;i<l;i++){if(!cap&&j>h-9&&f.z.n(i*.45+x,3)*11<j-h+9)continue;const u=i/(l-1)*2-1,k=b+(u<-.78?.4:u<-.5?.14:0)-u*.1+(F(i*1.02)%4===0?-.12:.02)-(j%30===29?.14:0);f.ponto(x-l/2+i,y-j,tom(LAJE,k,x+i,y-j))}
  f.caixa(R(x-l/2-3),y-3,l+6,5,LAJE[2]);f.caixa(R(x-l/2-3),y-3,l+6,1,LAJE[5]);
  if(cap){f.caixa(R(x-l/2-4),y-h-3,l+8,5,LAJE[2]);f.caixa(R(x-l/2-6),y-h-7,l+12,4,LAJE[3]);f.caixa(R(x-l/2-6),y-h-7,l+12,1,LAJE[6]);for(const s of [-1,1])f.bola(x+s*(l/2+3),y-h,4,4,(a,b2,nx,ny)=>LAJE[hypot(nx,ny)<.4?1:ny<-.3?5:3])}
 };
 coluna(686,352,236,27,{b:.2});f.caixa(662,84,42,26,LAJE[2]);f.caixa(662,84,42,2,LAJE[5]);f.caixa(662,104,42,1,LAJE[1]);for(let x=664;x<704;x+=7)f.caixa(x,91,4,9,LAJE[1]),f.caixa(x,91,4,1,LAJE[3]);
 coluna(268,319,62,17,{cap:false,b:.28});
 // A trinca acesa que sobe pela coluna da direita.
 {let x=682,y=330,a=-1.5;for(let i=0;i<96;i++){f.ponto(x-1,y,LAJE[0]);f.ponto(x,y,CLARAO[i%7<2?4:3]);if(i%5===0)a=-1.57+(f.r()-.5)*2.1;x+=cos(a)*1.4;y+=sin(a)*1.6-.3;x=clamp(x,677,695)}}
 petrificado(f,'minotauro','side','hit',3,628,362);petrificado(f,'hoplita','side','hit',3,584,366);petrificado(f,'hoplita','north','idle',0,306,317);
 return f.assentar(6);
}
/* Quem olhou para ela: os próprios inimigos do capítulo, virados em pedra pela mesma receita do jogo. */
function petrificado(f,tipo,dir,est,q,x,y){
 const t=pedra(G.seres[tipo].desenha(dir,est,q),x<400?['#0b0818','#1d1736','#322a52','#4f4574','#7d72a0','#b4a8c8']:['#07050f','#100c20','#1c1733','#2c254a','#453c68','#7a6ea0'],1,x);
 f.bola(x,y,tipo==='minotauro'?25:17,3.6,()=>LAJE[0]);f.colar(t,x-G.CX,y-G.PE);
}

const sky=ceu(),dorme=gorgona(false),acorda=gorgona(true),arena=escada(coliseu()),GPOS=[CX-GX,184-GY];
const montada=new Tela(W,H).colar(sky).colar(arena).colar(dorme,GPOS[0],GPOS[1]),agua=mar(arena,montada).assentar(6),frente=caminho();
sky.salvar(path.join(DIR,'7-sky.png'));agua.salvar(path.join(DIR,'7-realm.png'));frente.salvar(path.join(DIR,'7-cliff.png'));
new Tela(GW*2,GH).colar(dorme).colar(acorda,GW,0).salvar(path.join(DIR,'7-gorgona.png'));
if(process.argv[2]){const m=g=>new Tela(W,H).colar(sky).colar(agua).colar(g,GPOS[0],GPOS[1]).colar(frente);new Tela(W*2,H*4).colar(m(dorme),0,0,2).colar(m(acorda),0,H*2,2).salvar(path.resolve(process.argv[2]))}
console.log('Abertura da arena gravada em assets/crossings/7-*.png');
