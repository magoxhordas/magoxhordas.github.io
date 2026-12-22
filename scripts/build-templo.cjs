/* Templo Antigo: a tela de descanso entre as ondas, em planos soltos (704×396).
   fundo = céu e serra; templo = ruína e estátua; fogo/graca = a mesma ruína vista só pela luz
   da fogueira e pela luz da estátua, que o jogo acende e apaga; frente = moldura escura.
   Uso: node scripts/build-templo.cjs [conferência.png] */
const path=require('node:path'),{Tela,TRAMA}=require('./lib/escultor.cjs'),{Pintor,clamp,mist,com}=require('./lib/pintor.cjs');
const {floor:F,round:R,sqrt,sin,cos,hypot,min,max,abs,PI,atan2}=Math;
const DIR=path.join(__dirname,'..','assets','temple'),W=704,H=396,CX=352,TINTA='#070a16';
const FOGO=[CX,224],ASTRO=[CX,86],PISO=190,ARCO={y:92,r:74};
const PEDRA=['#0c1122','#161f36','#22304c','#334665','#4b6382','#6d88a1','#9ab2bf','#d0dfdc'],MUSGO=['#0f2a28','#1c463a','#327052','#62a56f','#a5d79a'];
const tr=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)],lim=(v,n)=>max(0,min(n,v));
/* Guarda para que lado cada pixel olha: é o que faz a luz do fogo dar volta nas colunas. */
const NX=new Float32Array(W*H),marca=(x,y,n)=>{x=R(x);y=R(y);if(x>=0&&y>=0&&x<W&&y<H)NX[y*W+x]=n};

function fundo(){
 const p=new Pintor(W,H,2207),[mx,my]=[208,74];
 p.degrau(0,0,W,250,['#050716','#0b1130','#142349','#24406a','#3f6788','#6e95a0']);
 for(let i=0;i<620;i++)p.ponto(p.int(0,W),p.int(0,200),com('#dcebff',.12+p.r()*.7));
 // Via de estrelas atravessando o céu.
 for(let i=0;i<1500;i++){const t=p.r(),x=t*W,y=150-t*130+(p.r()+p.r()+p.r()-1.5)*40;p.ponto(x,y,com(p.r()<.2?'#ffe9cf':'#a9c2ff',.1+p.r()*.4))}
 p.brilho(mx,my,190,150,'#7fb4e0',.4);p.brilho(mx,my,72,70,'#e6f4ff',.5);
 p.disco(mx,my,30,(u,v)=>mist('#6f93b8','#fbfff2',clamp(.96-.2*u-.2*v-(p.z.f(u*2.6+3,v*2.6+7)>.54?.17:0)-max(0,hypot(u,v)-.84)+tr(mx+u*30,my+v*30)*.05)));
 // Nuvens finas com a borda prateada.
 for(let y=20;y<200;y++)for(let x=0;x<W;x++){const v=p.z.f(x/150+y*.004,y/15+3),k=p.z.f(x/150,(y-2)/15+3);if(v<.56)continue;const d=clamp(1-hypot((x-mx)/2.2,y-my)/150);p.ponto(x,y,com(k<.575?mist('#4d6f94','#e4f3ff',d):'#0f1b38',clamp((v-.56)*9)*(.55+.3*d)))}
 // Três serras e o pinheiral.
 [[182,46,86,'#2c4b6c','#5d86a0'],[200,40,58,'#1c3352','#3f6684'],[216,32,38,'#101f38','#2b4a66']].forEach(([b,a,l,c,q],i)=>{for(let x=0;x<W;x++){const h=b-a*(p.z.f(x/l+i*9,i*3)-.2)*1.6,g=p.z.f((x+3)/l+i*9,i*3)<p.z.f(x/l+i*9,i*3);for(let y=R(h);y<H;y++)p.ponto(x,y,y<h+1.6?q:mist(c,g&&y<h+16?q:'#0d1830',g&&y<h+16?.28:(y-h)/110))}});
 for(let i=0;i<150;i++){const x=p.int(0,W),b=p.int(206,226),h=p.int(12,34);for(let j=0;j<h;j++){const l=(j/h)*h*.26*(.7+.5*((j%5)/5));p.linha(x-l,b-h+j,x+l,b-h+j,'#0a1428');if(j%5===4)p.ponto(x-l,b-h+j,'#2f506b')}}
 return p.assentar(7);
}

const pedraCor=(p,x,y,v)=>PEDRA[lim(F((v+(p.z.f(x*.09,y*.09)-.5)*.42+tr(x,y)*.09)*8),7)];
function musgo(p,x,y,l,h){for(let i=-l;i<=l;i++){const q=h*(.35+p.z.n(x*.3+i*.5,y*.2)*1.1)*(1-abs(i)/(l+1)*.5);for(let j=0;j<q;j++)p.ponto(x+i,y+j,MUSGO[lim(F(3.6-j/q*2.6-(i%3===0?1:0)+tr(x+i,y+j)),4)])}}
function hera(p,x,y,n){let a=PI*.5,u=x,v=y;for(let i=0;i<n;i++){a+=(p.r()-.5)*.7;a=max(.8,min(2.35,a));u+=cos(a)*1.4;v+=sin(a)*1.6;p.ponto(u,v,MUSGO[1]);if(i%2){const s=i%4?1:-1;p.ponto(u+s,v,MUSGO[3]);p.ponto(u+s*2,v,MUSGO[2]);p.ponto(u+s,v+1,MUSGO[2])}}}
function coluna(p,x,topo,base,r,{quebrada=false}={}){
 // Fuste canelado, com um leve bojo no meio.
 for(let y=topo;y<base;y++){
  const k=(y-topo)/(base-topo),l=r*(.93+.1*sin(k*PI)),dente=quebrada?topo+5*abs(sin(x))*0:0;
  for(let i=-R(l);i<=R(l);i++){
   if(quebrada&&y<topo+7*p.z.n(i*.4+x,3)*2.2+abs(i)*.4)continue;
   const u=i/l,canal=cos(u*PI*4.5)*.12*(1-abs(u)*.5),v=.42-u*.2-abs(u)**3*.22+canal-(((y+R(x))%38)<1?.25:0);
   p.ponto(x+i,y,pedraCor(p,x+i,y,v));marca(x+i,y,u);
  }
 }
 const tambor=(y,h,l,claro)=>{for(let j=0;j<h;j++)for(let i=-l;i<=l;i++){const u=i/l;p.ponto(x+i,y+j,pedraCor(p,x+i,y+j,claro-u*.16-j/h*.3+(j===0?.22:0)));marca(x+i,y+j,u*.8)}p.linha(x-l,y+h,x+l,y+h,TINTA)};
 tambor(base-9,4,r+3,.46);tambor(base-5,7,r+6,.5);
 if(!quebrada){tambor(topo-4,4,r+2,.5);tambor(topo-10,6,r+5,.56);for(const s of [-1,1]){p.peca(TINTA,q=>q.bola(x+s*(r+3),topo-5,3.4,3.4,(a,b,nx,ny)=>PEDRA[lim(F(4.6-nx-ny*2-(hypot(nx,ny)<.4?2.6:0)),7)]));}}
 p.linha(x-R(r)-1,topo+4,x-R(r)-1,base-10,com(TINTA,.8));p.linha(x+R(r)+1,topo+4,x+R(r)+1,base-10,com(TINTA,.8));
 // Rachadura.
 let u=x+(p.r()-.5)*r,v=topo+24+p.r()*40;for(let i=0;i<16;i++){p.ponto(u,v,PEDRA[0]);p.ponto(u+1,v,com(PEDRA[6],.5));u+=p.int(-1,1);v+=1.7}
}
function lintel(p,x0,x1,y,{fim=0}={}){
 for(let x=x0;x<=x1;x++)for(let j=0;j<20;j++){
  if(fim&&((fim>0?x1-x:x-x0)<14*p.z.n(j*.3,x0)+j*.3))continue;
  const friso=j>5&&j<14,q=(x-x0)%16,v=(j<3?.66:friso?.34:.46)-(j===3||j===14?.3:0)+(friso&&(abs(q-8)+abs(j-9.5)*1.2<4.4)?.26:0)-(friso&&q<1?.2:0);p.ponto(x,y+j,pedraCor(p,x,y+j,v));marca(x,y+j,(x-(x0+x1)/2)/(x1-x0));
 }
 p.linha(x0,y+20,x1-(fim>0?14:0),y+20,TINTA);
}
/* Portal redondo atrás da estátua: doze runas que acendem na bênção. */
const RUNAS=[];
function portal(p){
 const {y:cy,r}=ARCO;
 for(let y=cy-r-14;y<PISO;y++)for(let x=CX-r-14;x<=CX+r+14;x++){
  const dx=x-CX,dy=y-cy,d=hypot(dx,dy);if(d<r-9||d>r+10)continue;
  const a=atan2(dy,dx);if(a>-2.3&&a<-1.95&&d>r-2)continue; // lasca que caiu
  const k=(d-r+9)/19,junta=abs(((a/PI*12+24.5)%1)-.5)<.03,v=.4+(k<.16||k>.86?.2:0)-(abs(k-.2)<.04||abs(k-.82)<.04?.26:0)-dx/r*.12-dy/r*.16-(junta?.24:0);
  p.ponto(x,y,pedraCor(p,x,y,v));marca(x,y,(k-.5)*-1.3*(dx/d));
 }
 for(let i=0;i<=8;i++){const a=PI*(.93+i/8*1.14)+PI*0,x=CX+cos(a)*r,y=cy+sin(a)*r;RUNAS.push([R(x),R(y)]);p.bola(x,y,4,4,()=>PEDRA[1]);runa(p,R(x),R(y),i,PEDRA[4])}
}
function runa(t,x,y,i,c){const f=[[0,-3,0,3,-2,-1,0,-3,2,-1],[-2,-3,-2,3,2,0,-2,-3],[0,-3,2,0,0,3,-2,0,0,-3],[-2,-3,2,3,2,-3,-2,3],[0,3,0,-3,2,-1,0,1],[-2,3,0,-3,2,3,-1,1,1,1],[-2,-2,2,-2,0,3,0,-2],[0,-3,0,3,-2,1,2,1],[-2,-3,0,0,2,-3,0,0,0,3]][i%9];t.traco(f.map((v,k)=>v+(k&1?y:x)),c)}
/* A guardiã do Véu: capuz, asas fechadas e as mãos em volta de uma estrela que flutua. */
function estatua(p){
 const y0=168,sombra=(n=0)=>(x,y,nx,ny)=>{marca(x,y,nx);return pedraCor(p,x,y,.52-nx*.2-ny*.22+n)};
 // Pedestal e degraus.
 for(const [l,y,h] of [[62,PISO+4,9],[50,PISO-4,8],[38,PISO-12,8]]){for(let j=0;j<h;j++)for(let i=-l;i<=l;i++){const x=CX+i;p.ponto(x,y+j,pedraCor(p,x,y+j,(j<2?.78:.42)-i/l*.12-(j>1&&(i+l*3)%21===0?.24:0)));marca(x,y+j,i/l*.4)}p.linha(CX-l,y+h,CX+l,y+h,TINTA)}
 for(let j=0;j<12;j++)for(let i=-25;i<=25;i++){p.ponto(CX+i,y0+j,pedraCor(p,CX+i,y0+j,(j<2?.74:.44)-i/25*.16-(j===2||j===10?.2:0)));marca(CX+i,y0+j,i/25)}
 for(const s of [-1,1])p.traco([CX+s*4,y0+5,CX+s*10,y0+4,CX+s*14,y0+8,CX+s*19,y0+5],PEDRA[2]);runa(p,CX,y0+6,2,PEDRA[2]);
 // Asas: três fileiras de penas.
 for(const s of [-1,1]){
  for(let c=0;c<3;c++)for(let i=0;i<9;i++){const k=i/8,ax=CX+s*(9+sin(k*PI*.62)*(33-c*5)),ay=72-sin(k*PI*.9)*24+k*12+c*6,l=(58-c*15)*(1-k*.18)+(i%2)*3,bx=ax+s*(5-k*13+c),by=ay+l;
   p.peca(PEDRA[0],q=>q.tubo([[ax,ay,3.6],[(ax+bx)/2+s*2.4,(ay+by)/2,3.4],[bx,by,1.1]],sombra(-.12+c*.07-k*.04)))}
  p.peca(TINTA,q=>q.tubo([[CX+s*9,78,5],[CX+s*22,58,5],[CX+s*36,56,4.4],[CX+s*43,68,3]],sombra(.06)));
 }
 // Manto em pregas até o chão.
 p.peca(TINTA,q=>{for(let y=76;y<=y0;y++){const k=(y-76)/(y0-76),l=k<.3?13-k*14:8.8+(k-.3)**1.15*24;for(let i=-l;i<=l;i+=.5){const u=i/l,prega=sin(u*(5+k*3.2)*1.5+k*.8)*.17*(.3+k),v=.55-u*.24-abs(u)**4*.2+prega;q.ponto(CX+i,y,pedraCor(p,CX+i,y,v));marca(CX+i,y,u)}}});
 p.peca(TINTA,q=>{for(let i=-9;i<=9;i++)for(let j=0;j<3;j++)q.ponto(CX+i,99+j+(1-(i/9)**2)*2,PEDRA[lim(F(6-j*1.5-abs(i)*.2),7)])});p.linha(CX-1,103,CX-3,140,PEDRA[6]);p.linha(CX+2,103,CX+4,132,PEDRA[5]);
 // Braços e mãos.
 for(const s of [-1,1]){p.peca(TINTA,q=>q.tubo([[CX+s*12,81,5.4],[CX+s*17,93,5],[CX+s*10,98,3.8]],sombra(.04)));p.peca(TINTA,q=>q.poli([CX+s*18,90,CX+s*22,112,CX+s*15,110,CX+s*10,101],(x,y)=>{marca(x,y,s*.6);return pedraCor(p,x,y,.5-s*.14-(y-90)*.008)}));p.peca(TINTA,q=>q.tubo([[CX+s*10,97,3],[CX+s*7,91,2.4],[CX+s*8,87,1.4]],sombra(.16)))}
 // Capuz e rosto sereno.
 p.peca(TINTA,q=>{q.tubo([[CX,59,11],[CX,68,12],[CX,76,13]],sombra(.02))});p.peca(TINTA,q=>q.poli([CX-4,50,CX,43,CX+4,50],PEDRA[6]));
 p.peca(PEDRA[1],q=>q.bola(CX,65,7.4,9,(x,y,nx,ny)=>PEDRA[ny<-.45?1:lim(F(5.6-nx*1.2-ny*.4+tr(x,y)),7)]));
 for(const s of [-1,1]){p.linha(CX+s*2,65,CX+s*5,65.6,PEDRA[1]);p.linha(CX+s*2,63,CX+s*5,62.4,PEDRA[3])}p.linha(CX,64,CX,68,PEDRA[6]);p.linha(CX-1,71,CX+1,71,PEDRA[2]);
 musgo(p,CX-30,52,6,5);musgo(p,CX+17,y0,7,6);musgo(p,CX-22,y0+1,8,7);musgo(p,CX+40,PISO-12,9,5);musgo(p,CX-52,PISO-4,8,5);
}
function piso(p){
 // Lajes em perspectiva: as fileiras crescem e as juntas correm para o ponto de fuga.
 let y=PISO,h=4;const fuga=60;let n=0;
 while(y<H){
  const passo=max(4,R(h));
  for(let j=0;j<passo;j++){const v=y+j;if(v>=H)break;const k=(v-fuga)/(H-fuga),larg=92*k;
   for(let x=0;x<W;x++){const u=(x-CX)/larg+(n&1)*.5+50,q=u-F(u),id=F(u)*7+n*13,borda=j===0||q<1.2/larg,d=hypot((x-CX)/1.5,v-226);
    let t=.33+(p.z.n(id*3.7,n*5.1)-.5)*.16-(borda?.2:0)+(j===1?.12:0)-clamp((v-262)/170)*.2+clamp(1-d/130)*.05;
    if(p.z.f(x*.045,v*.11+9)>.66)t-=.1;p.ponto(x,v,pedraCor(p,x,v,t));marca(x,v,0)}}
  y+=passo;h*=1.27;n++;
 }
 for(let i=0;i<60;i++){const x=p.int(20,W-20),v=p.int(PISO+8,300);if(abs(x-CX)<80&&v<250)continue;for(let j=0;j<p.int(3,6);j++)p.linha(x+j*2-5,v,x+j*2-5+p.int(-2,2),v-p.int(2,6),MUSGO[p.int(1,3)])}
 for(let i=0;i<9;i++){const s=i%2?1:-1,x=CX+s*p.int(90,310),v=p.int(212,286),l=p.int(5,13);p.peca(TINTA,q=>q.poli([x-l,v,x-l*.7,v-l*.6,x+l*.2,v-l*.8,x+l,v-l*.2,x+l*.8,v+2],(a,b)=>pedraCor(p,a,b,b<v-l*.45?.66:.36-(a-x)/l*.12)))}
}
function templo(){
 const p=new Pintor(W,H,6143);
 // Muro baixo ao fundo, com vão no meio.
 for(let x=0;x<W;x++){if(abs(x-CX)<84)continue;const alto=PISO-24-R(16*p.z.n(x*.05,1))-(x<90||x>614?26:0);for(let y=alto;y<PISO+2;y++){const f=F((y-120)/9),q=(x+(f&1)*11)%23<1||(y-120)%9===0;p.ponto(x,y,pedraCor(p,x,y,(y<alto+2?.52:.24)-(q?.12:0)));marca(x,y,0)}}
 piso(p);portal(p);
 lintel(p,96,262,14,{fim:1});lintel(p,446,640,14,{fim:-1});
 coluna(p,128,44,212,13);coluna(p,222,44,204,11.5);coluna(p,482,44,204,11.5);coluna(p,578,44,212,13);
 coluna(p,40,118,226,15,{quebrada:true});coluna(p,664,96,226,15,{quebrada:true});
 estatua(p);
 for(const [x,y,n] of [[104,33,60],[150,34,34],[244,33,52],[462,33,40],[500,33,30],[600,34,66],[632,33,30],[300,46,26],[409,56,30]])hera(p,x,y,n);
 for(const [x,y,l,h] of [[128,33,16,8],[222,34,10,7],[578,33,18,9],[482,34,11,6],[40,132,12,10],[664,112,13,11]])musgo(p,x,y,l,h);
 // Bandeirolas azuis, puídas.
 for(const [x,y,l,h] of [[175,34,13,70],[530,34,13,82]])for(let j=0;j<h;j++)for(let i=-l;i<=l;i++){const fim=h-8+7*p.z.n(i*.4+x,2)-abs(i)*.3;if(j>fim||p.z.n((x+i)*.3,j*.25)>.88)continue;const u=i/l,v=.5+sin(u*4+j*.05)*.16-j/h*.14+tr(x+i,y+j)*.08,ouro=abs(i)>l-2||j<3;p.ponto(x+i,y+j,(ouro?['#4a3014','#8f6526','#d5a848','#f7dc92']:['#0c1740','#16296b','#2a4a9e','#4f7ccb'])[lim(F(v*4),3)]);if(abs(abs(i)+abs(j-26)*.7-6)<1||(abs(i)<1&&abs(j-26)<4))p.ponto(x+i,y+j,'#cfe0ff')}
 return p;
}
/* Recorta da ruína só o que uma luz alcança. */
function luz(p,[lx,ly],alcance,cs,{alto=1,chao=1,piso=1.5}={}){
 const t=new Tela(W,H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=y*W+x;if(p.d[i*4+3]<200)continue;
  const d=hypot((x-lx)/(y>PISO?1.35*chao:1),(y-ly)*(y>PISO?piso:alto)),f=clamp(1-d/alcance)**1.5;if(f<.02)continue;
  const lum=(p.d[i*4]+p.d[i*4+1]+p.d[i*4+2])/765,lado=NX[i]*Math.sign(lx-x)*min(1,abs(lx-x)/40),v=f*(.16+lum*1.5)*(1+lado*.95)+tr(x,y)*.05;
  if(v>.04)t.ponto(x,y,com(mist(cs[0],cs[1],clamp(v*1.25)),clamp(R(v*9)/9)));
 }
 return t;
}
function frente(){
 const p=new Pintor(W,H,811),cs=['#03050c','#070c19','#0d1628','#17263c','#2c455c'];
 const bloco=(x,y,l)=>{for(let j=y;j<H;j++)for(let i=-l;i<=l;i++){const u=i/l,q=y+9*p.z.n(i*.13+x,2)+abs(u)**3*10;if(j<q)continue;p.ponto(x+i,j,cs[lim(F((.36-u*(x<CX?-.3:.3)+(j<q+2?.36:0)-((j-y)%26<1?.2:0)+(p.z.f((x+i)*.1,j*.1)-.5)*.4)*5),4)])}};
 bloco(26,262,34);bloco(686,248,38);bloco(92,334,30);bloco(630,342,34);
 for(const [x,n,s] of [[0,9,1],[704,10,-1]])for(let i=0;i<n;i++){const l=40+p.r()*46,a=-.2-i/n*1.1;for(let k=0;k<l;k++){const q=k/l,u=x+s*cos(a+q*.9)*k,v=300+i*9+sin(a+q*.9)*k,w=(1-q)*3.4*sin(q*PI+.3);p.linha(u,v-w,u,v+w,cs[k%4?1:2])}}
 for(let i=0;i<130;i++){const x=p.r()<.5?p.int(0,150):p.int(560,703),h=p.int(8,26);p.linha(x,H,x+p.int(-5,5),H-h-(x<60||x>650?26:0),cs[p.int(1,2)])}
 return p;
}
/* Fogueira em duas camadas (72×30 cada): atrás das chamas e na frente delas. */
function fogueira(){
 const L=72,A=30,s=new Tela(L*2,A);let FX=36;const pedra=(ox,x,y,r)=>s.peca(TINTA,q=>{const k=(x*7)%3-1,X=ox+x;q.poli([X-r,y+2,X-r*.8,y-r*.35,X-r*.2+k,y-r*.72,X+r*.55,y-r*.55,X+r,y+r*.1,X+r*.8,y+r*.6,X-r*.6,y+r*.62],(a,b)=>{const alto=(y+r*.6-b)/(r*1.3),lado=(FX-a)/36;if(ox&&alto>.62)return ['#a4532c','#f0a050'][abs(a-FX)<16||tr(a,b)>.1?1:0];return PEDRA[lim(F(1.6+alto*3.4+lado*.5+tr(a,b)*.8),6)]})});
 const lenha=(ox,x0,y0,x1,y1,r)=>{s.peca(TINTA,q=>q.tubo([[ox+x0,y0,r],[ox+x1,y1,r*.9]],(a,b,nx,ny)=>['#25120d','#48241a','#6f3a22','#9b5a2f'][lim(F(2-ny*1.6+tr(a,b)),3)]));s.bola(ox+x0,y0,r*.8,r,(a,b,nx,ny)=>hypot(nx,ny)<.45?'#e9b878':'#b07a42')};
 for(const [x,y,r] of [[17,11,5],[27,8,4.4],[37,7,4.6],[47,8,4.4],[56,11,5]])pedra(0,x,y,r);
 lenha(0,20,14,52,9,3.2);lenha(0,53,15,22,9,3.2);
 lenha(L,14,20,48,14,3.4);lenha(L,58,20,24,14,3.4);
 for(let i=0;i<16;i++){const x=L+24+i*1.6,y=14+abs(i-8)*.35;s.ponto(x,y,i%3?'#ff8a2e':'#ffe08a')}
 FX=L+36;for(const [x,y,r] of [[10,18,5],[19,23,5.2],[30,25,5],[42,25,5.2],[53,23,5],[62,18,5]])pedra(L,x,y,r);
 return s;
}
const f=fundo(),t=templo(),q=frente(),fogo=luz(t,FOGO,250,['#c2431c','#ffd79a'],{alto:.92}),graca=luz(t,ASTRO,270,['#3b6fd6','#fff3c9'],{alto:.8,piso:.92,chao:1.15});
// Runas acesas entram na luz da bênção, uma por célula, para o jogo ligar na ordem.
const rs=new Tela(RUNAS.length*15,15);RUNAS.forEach(([x,y],i)=>{rs.bola(i*15+7,7,6,6,(a,b,nx,ny)=>com('#5fb6ff',.34*(1-hypot(nx,ny)*.8)));runa(rs,i*15+7,7,i,'#fffbe0')});
f.salvar(path.join(DIR,'fundo.png'));t.assentar(6).salvar(path.join(DIR,'templo.png'));fogo.salvar(path.join(DIR,'fogo.png'));graca.salvar(path.join(DIR,'graca.png'));q.salvar(path.join(DIR,'frente.png'));rs.salvar(path.join(DIR,'runas.png'));fogueira().salvar(path.join(DIR,'fogueira.png'));
console.log('Templo gravado em assets/temple. Runas: '+JSON.stringify(RUNAS));
if(process.argv[2]){const a=new Tela(W,H).colar(f).colar(t),b=new Tela(W,H).colar(a).colar(fogo),c=new Tela(W,H).colar(b).colar(graca);RUNAS.forEach(([x,y],i)=>c.colar(rs.recorte(i*15,0,15,15),x-7,y-7));new Tela(W*2,H*4).colar(b.colar(q),0,0,2).colar(c.colar(q),0,H*2,2).salvar(path.resolve(process.argv[2]))}
