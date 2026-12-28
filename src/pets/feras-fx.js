/* Desenho dos golpes das feras. Lê os números de feras.js e não decide nada.
   As peças (osso, pena, pata, coluna, selo…) são pintadas ponto a ponto uma única vez,
   em blocos de 2, e guardadas prontas. Avisos ficam no chão, sempre pontilhados. */
(function(g){
 'use strict';
 const {PI,sin,cos,atan2,hypot,min,max,floor:F,ceil:C,round:R,abs:A,sqrt}=Math,TAU=PI*2;
 const M=g.MXFeras,{ACH,PATA,GOLPES}=M,{u01,mist,suave,herois,pe}=M.util;
 const P=()=>g.MXPixelFx,parado=()=>!!g.MXWorld?.cfg?.motion,sobra=()=>g.MXWorld?.cfg?.particles!==false&&!parado();
 const box=(c,x,y,w,h,q)=>{c.fillStyle=q;c.fillRect(R(x),R(y),R(w),R(h))};
 const TRAMA=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
 const acaso=(x,y=0)=>{const n=sin(x*127.1+y*311.7)*43758.5453;return n-F(n)};
 const tela=(w,h)=>{if(typeof document==='undefined')return null;const k=document.createElement('canvas');k.width=w;k.height=h;return k};
 const pisca=(k,t)=>k>.74&&F(t/70)%2;

 /* ── Oficina de peças ── */
 const pecas={};
 function assa(nome,w,h,n,fn){
  if(pecas[nome])return pecas[nome];
  const im=tela(w*n,h),o=pecas[nome]={im,w,h,n};if(!im)return o;const c=im.getContext('2d');
  for(let f=0;f<n;f++)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=fn(x,y,f);if(q){c.fillStyle=q;c.fillRect(f*w+x,y,1,1)}}
  return o;
 }
 const grade=(nome,quadros,pal)=>assa(nome,quadros[0][0].length,quadros[0].length,quadros.length,(x,y,f)=>pal[quadros[f][y]?.[x]]);
 /* A mesma peça em n ângulos, para girar sem borrar. */
 function gira(nome,linhas,pal,n=16){
  const w=linhas[0].length,h=linhas.length,d=C(hypot(w,h));
  return assa(nome,d,d,n,(x,y,f)=>{const a=-f*TAU/n,X=x-d/2+.5,Y=y-d/2+.5,u=F(X*cos(a)-Y*sin(a)+w/2),v=F(X*sin(a)+Y*cos(a)+h/2);return pal[linhas[v]?.[u]]});
 }
 /* Carimba o quadro f com o ponto de apoio `ap` (0 topo, 1 base) em (x,y). `corte` esconde a parte de baixo. */
 function poe(c,o,f,x,y,{esc=2,ap=.5,vira=false,alfa=1,corte=0}={}){
  if(!o?.im)return;const n=((F(f)%o.n)+o.n)%o.n,h=o.h-R(corte);if(h<1)return;
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=alfa;c.translate(R(x/2)*2,R(y/2)*2);if(vira)c.scale(-1,1);
  c.drawImage(o.im,n*o.w,0,o.w,h,R(-o.w*esc/2),R(-o.h*ap*esc+corte*esc*(ap===1?1:0)),o.w*esc,h*esc);c.restore();
 }
 const T='#0d0920';
 const osso=()=>gira('osso',['..kk........kk..','.kbbk......kbbk.','kbbbbkkkkkkbbbbk','kbbbbbbbbbbbbbbk','.kbbbbbbbbbbbsk.','kbbsssssssssbbsk','kbbskkkkkkkkbbsk','.kkk........kkk.'],{k:'#4a1410',b:'#fff1cf',s:'#ff8a34'});
 const pena=()=>grade('pena',[['....k....','...kwk...','..kwwck..','..kwwck..','.kwwwcck.','.kwwwcck.','.kwwlcck.','.kwwlcbk.','.kwwlcbk.','.kwclcbk.','.kwclcbk.','..kclbk..','.kcclbbk.','..kclbk..','...klk...','...klk...','....y....','....y....'],['....k....','...kwk...','..kwwwk..','..kwwwk..','.kwwwwwk.','.kwwwwwk.','.kwwlwwk.','.kwwlwwk.','.kwwlwck.','.kwwlwck.','.kwwlwck.','..kwlck..','.kwwlcck.','..kwlck..','...klk...','...klk...','....y....','....y....']],{k:'#101835',w:'#f4fbff',c:'#5cc8f0',b:'#2f68b4',l:'#fff39a',y:'#ffb23f'});
 const penaVoa=()=>gira('penaVoa',['....k....','...kwk...','..kwwck..','.kwwwcck.','.kwwlcck.','.kwwlcbk.','.kwclcbk.','..kclbk..','.kcclbbk.','..kclbk..','...klk...','....y....'],{k:'#101835',w:'#f4fbff',c:'#5cc8f0',b:'#2f68b4',l:'#fff39a',y:'#ffb23f'});
 const NUVEM=['........kkkk..........','.....kkkggggkkk.......','...kkgggwwwwgggkkk....','..kggwwwwwwwwwggggk...','.kgwwwwgggwwwgggggkk..','.kgwwggggggggggddddgk.','kggggggddddggggddddddk','kgdddddddddddddddddddk','.kddddddddddddddddddk.','..kkddddkkdddddkkddk..','....kkkk..kkkkk..kk...'];
 const nuvem=()=>assa('nuvem',22,11,4,(x,y,f)=>[{k:'#24386b',w:'#ffffff',g:'#c3ddf2',d:'#8fb4d8'},{k:'#1b2b58',w:'#cfe0f2',g:'#93b1d2',d:'#5f82b2'},{k:'#141f46',w:'#9db6d6',g:'#66809f',d:'#40587f'},{k:'#0d1534',w:'#7d8fb4',g:'#485a80',d:'#2b3a60'}][f][NUVEM[y][x]]);
 const olhoAviso=()=>grade('olhoAviso',[['.................','.................','.................','kk.............kk','.kkw.........wkk.','..kkkkwwwwwkkkk..','...k.kkkkkkk.k...','..k...k.k.k...k..','.................'],['.................','.................','...kkkkkkkkkkk...','.kkwwwwwwwwwwwkk.','kwwwwwckkkcwwwwwk','.kkwwwwccccwwwkk.','...kkkkkkkkkkk...','.................','.................'],['.....kkkkkkk.....','...kkwwwwwwwkk...','..kwwwwcccwwwwk..','.kwwwwcckkcwwwwk.','kwwwwwckkkcwwwwwk','.kwwwwcckkcwwwwk.','..kwwwwcccwwwwk..','...kkwwwwwwwkk...','.....kkkkkkk.....']],{k:'#132250',w:'#f6fdff',c:'#33d6f4'});
 const PEGADA=['....oo.oo....','...ooo.ooo...','.oo.oo.oo.oo.','.ooo.....ooo.','..oo.ooo.oo..','....ooooo....','...ooooooo...','...ooooooo...','....oo.oo....'];
 const pegada=n=>gira('pegada'+n,PEGADA,{o:['#4a1710','#b5321a','#ff9a2e','#fff3c0'][n]});
 const OLHOS=['kk..................kk','kbbkk............kkbbk','.kbwbbk........kbbwbk.','..kbwwkbk....kbkwwbk..','...kbbbkk....kkbbbk...','.....kkk......kkk.....'];
 const olhos=falso=>grade(falso?'olhosR':'olhosA',[OLHOS],falso?{k:'#4b0f3c',b:'#ff5fb0',w:'#ffd9ee'}:{k:'#0f3b55',b:'#4fe9ff',w:'#ffffff'});

 const FOGO=['#5a1410','#b3281a','#ff541c','#ffa42b','#ffe27a','#fffbe0'];
 const chama=()=>assa('chama',14,20,8,(x,y,f)=>{
  const u=(x-6.5)/6.6,v=1-y/19,t=f/8*TAU,o=sin(v*4.6-t)*.26*v+sin(v*9-t*2+1)*.1*v,l=A(u-o)/(1.02-v*.86);
  if(l>1||v>.98-.14*sin(t+x))return null;const k=(1-l)*.78+(1-v)*.36-.1;return FOGO[max(0,min(5,F(k*6)))];
 });
 const pedra=()=>assa('pedra',34,24,6,(x,y,f)=>{ // 0 fria · 1 a 4 esquentando · 5 fria que salva
  const m=min(x,y*1.2,33-x,(23-y)*1.2);if(m<1)return null;
  const cantos=(x<3||x>30)&&(y<3||y>20);if(cantos&&m<2.4)return null;
  const topo=y<3,base=y>19,n=acaso(x*.7+f*0,y*1.3),r=A(sin(x*.55+sin(y*.7)*1.6+2)*1.2+cos(y*.62+x*.13))<.16&&m>3;
  if(f===5){if(m<2)return '#1c3558';if(topo||x<3)return '#a9d8f0';if(base||x>30)return '#2d5279';return n>.86?'#7fb4d6':n<.12?'#466f98':'#5c8cb4'}
  if(m<2)return ['#241a2b','#3b1a22','#5a1a1a','#8a2417','#c23a16'][f];
  if(r)return ['#241a2b','#a8321a','#ff5a1e','#ffa42b','#fff0a8'][f];
  if(topo||x<3)return ['#6d5a70','#7d5560','#96544c','#c4583a','#ff8a34'][f];
  if(base||x>30)return ['#332839','#3f2430','#55222a','#7a2820','#a8331a'][f];
  return n>.86?['#5b4a60','#69485a','#7f4548','#a84a34','#e0621f'][f]:['#4b3c52','#593a49','#6c363c','#8f3a2c','#c44a1c'][f];
 });
 const lava=()=>assa('lava',34,24,6,(x,y,f)=>{
  if(min(x,33-x,y,23-y)<0)return null;const t=f/6*TAU,k=sin(x*.42+t)+sin(y*.6-t+x*.2)+sin((x+y)*.31+t*2+1);
  return k>1.5?'#fffbe0':k>.8?'#ffe27a':k>.1?'#ffa42b':k>-.7?'#ff6a1e':k>-1.6?'#e23a14':'#a8220f';
 });
 const cristal=()=>assa('cristal',13,26,4,(x,y,f)=>{
  const h=[25,21,16,11][f],v=(26-y)/h;if(v>1)return null;const w=(v>.68?(1-v)/.32:.7+.3*v)*(f<2?5:4),u=x-6-[1.4,-1.2,.8,-.6][f]*v*2;
  if(A(u)>w+.9)return null;if(A(u)>w)return '#1b4a7c';return u<-w*.35?'#f4fdff':u<w*.15?'#a6e6ff':u<w*.6?'#5bb6ec':'#3a83c4';
 });
 const pingente=()=>assa('pingente',11,26,1,(x,y)=>{const v=y/26,w=(1-v)*4.6+.3,u=x-5;if(A(u)>w+.8)return null;return A(u)>w?'#1b4a7c':u<-w*.3?'#f4fdff':u<w*.3?'#a6e6ff':'#5bb6ec'});
 const lua=()=>assa('lua',17,17,8,(x,y,f)=>{
  const u=(x-8)/7.6,v=(y-8)/7.6,d=hypot(u,v);if(d>1.08)return null;if(d>.95)return '#2c0f55';
  const a=f/8*TAU,s=hypot(u-cos(a)*.62,v-sin(a)*.34);if(s<.72)return d>.8?'#8a42d8':acaso(x,y)>.8?'#3b1a72':'#2a1156';
  return s>1.15?'#ffffff':s>.94?'#ffd6ff':s>.82?'#f08bff':'#c050ee';
 });
 const buraco=()=>assa('buraco',38,24,6,(x,y,f)=>{
  const u=(x-18.5)/17.6,v=(y-11.5)/10.4,a=atan2(v,u),d=hypot(u,v)+sin(a*5+1)*.035;if(d>1.04)return null;
  if(d>.93)return v<0?'#6a35ad':'#b070f0';if(d>.84)return '#2c1258';
  const e=sin(a*3+d*9-f/6*TAU);return e>.72?'#3d1c78':e>.35?'#1c0b3c':'#0a0518';
 });
 const buracoGelo=()=>assa('buracoGelo',38,26,4,(x,y,f)=>{
  const u=(x-18.5)/17.8,v=(y-12)/11,a=atan2(v,u),d=hypot(u,v)*(1.06+.05*sin(a*3+1.3)+.045*sin(a*8+.6));if(d>1.02)return null;
  // Beirada quebrada: neve por fora, a parede do gelo em cima e a água escura no fundo.
  if(d>.9)return acaso(x>>1,y)>.7?'#d2f0ff':'#ffffff';if(d>.84)return '#3f7fb4';if(v<0&&d>.62)return (x+F(y/2))%7<2?'#8ec9e8':'#5b9fce';
  const e=(d*5.4-f/4)%1;return d<.72&&e<.13&&A(sin(a*1.5+F(d*5.4-f/4)*2))>.45?'#4f9fca':d>.5?'#123a60':'#0b2746';
 });
 const pata=()=>assa('pata',28,46,2,(x,y,f)=>{ // 0 garras de fora · 1 batendo
  const X=x-13.5,cy=f?13:11,dy=y-cy,pd=hypot(X/11.5,dy/9);
  for(const o of [-7.5,0,7.5]){const gx=X-o,gy=y-(cy-9-(o?0:2));if(gy<=1&&gy>-(f?5:9)&&A(gx-gy*(o/7.5)*.16)<1.6+gy*.17)return gx<0?'#ffffff':'#c9b6ff'}
  for(const o of [-7.5,0,7.5])if(hypot(X-o,y-(cy-7-(o?0:2)))<4.4){const l=hypot(X-o,y-(cy-7-(o?0:2)));return l>3.5?'#170f32':y<cy-8?'#8662cb':'#4e3590'}
  if(pd<1.06){if(pd>.93)return '#170f32';if(hypot(X/5.4,(dy-2)/4)<1)return hypot(X/5.4,(dy-2)/4)>.75?'#7a2f86':'#dc62f6';return dy<-3&&X<4?'#6b49b4':X>6?'#302259':'#4e3590'}
  if(y>cy+4){const w=7.6+(y-cy)*.03;if(A(X)<w+1){if(A(X)>w)return '#170f32';if((y+F(A(X)*.5))%9<2&&y<42)return '#9b4fe0';return X<-3?'#6b49b4':X>4?'#302259':'#4e3590'}}
  return null;
 });
 const coluna=()=>assa('coluna',34,74,4,(x,y,f)=>{ // 0 nova · 1 rachada · 2 e 3 caída
  const X=x-16.5;if(f>1){const topo=54+sin(x*1.3)*3+acaso(x)*3+(f-2)*4;if(y<topo)return null}
  const base=y>65,cap=y<11,w=base?15.5:cap?14.5-(y>7?2:0):10.6;if(A(X)>w)return null;
  if(A(X)>w-1||y===0||y===73||(y===65)||(y===11))return '#4a2718';
  if(f===1){const r=X-(sin(y*.42)*4.5+sin(y*.13+2)*3);if(A(r)<.9&&y>14&&y<60)return '#4a2718';if(A(r-1.4)<.7&&y>14&&y<60)return '#fff2c4'}
  if(cap&&hypot(X/4,(y-5)/3.4)<1)return '#87ffff';if((y>12&&y<15)||(y>61&&y<64))return X<0?'#ffdb60':'#d98a2c';
  const l=X/w,s=base||cap?0:sin(X*1.18)*.3,k=.62-l*.42+s+acaso(x,y)*.07;return k>.98?'#fff6d8':k>.72?'#f0dca0':k>.46?'#d9b574':k>.24?'#b98a4e':'#8a5c34';
 });
 const selo=()=>assa('selo',36,24,3,(x,y,f)=>{ // 0 apagado · 1 aceso · 2 aceso forte
  const u=(x-17.5)/17,v=(y-11.5)/11,d=max(A(u),A(v),(A(u)+A(v))*.72);if(d>1)return null;if(d>.93)return '#3a1c14';
  const G=[['#c98a3a','#7a4a26','#93612f','#5b3220'],['#fff1a8','#ffb12e','#ffcf55','#fffbe0'],['#ffffff','#ffd85a','#fff1a8','#ffffff']][f];
  if(d>.78)return v<0?G[0]:G[1];if(d>.72)return '#3a1c14';
  const X=x-17.5,Y=y-11.5,coroa=Y>1&&Y<4.4&&A(X)<7.4||Y<=1&&Y>-5.5&&[-6,0,6].some(o=>A(X-o)<(Y+6)*.42+.5);return coroa?G[3]:acaso(x,y)>.85?G[1]:G[2];
 });
 const solzinho=()=>assa('solzinho',27,27,4,(x,y,f)=>{
  const u=x-13,v=y-13,d=hypot(u,v),a=atan2(v,u);if(d<6.4)return d>5.4?'#ffb12e':hypot(u+1.6,v+1.6)<2.6?'#ffffff':'#fff1a8';
  const k=A(sin(a*4+(f%2)*PI/4));return d>7.4&&d<12.8-(f>1?1.6:0)&&k>.55+(d-7)*.07?(d>10?'#ff9a2e':'#ffdb60'):null;
 });
 const placa=()=>assa('placa',13,34,4,(x,y,f)=>{ // gomo do escudo de luz
  const u=(x-6)/6,v=(y-16.5)/17,d=max(A(u),(A(u)*.6+A(v)));if(d>1)return null;if(d>.86)return f===3?'#ffffff':'#a35a17';
  const b=(y+f*6)%34;if(b<3)return '#ffffff';return d>.7?'#ffdb60':u<-.1?'#fff1a8':'#ffc23e';
 });
 const DIG=['111101101101111','010110010010111','111001111100111','111001011001111','101101111001001'];
 const digito=(c,n,x,y,e,q)=>{for(let i=0;i<15;i++)if(DIG[n][i]==='1')box(c,x+(i%3-1.5)*e,y+(F(i/3)-2.5)*e,e,e,q)};

 /* ── Traços no chão ── (cada ponto leva um contorno escuro: some menos em piso claro) */
 const TINTA='#0b0a24';
 function tracejo(c,x,y,u,v,q,{w=4,h=3,passo=12,corre=0}={}){const n=hypot(u-x,v-y);for(const [cor,m] of [[TINTA,1],[q,0]]){c.fillStyle=cor;for(let d=((corre%passo)+passo)%passo;d<n;d+=passo)c.fillRect(R(x+(u-x)*d/n-w/2)-m,R(y+(v-y)*d/n-h/2)-m,w+m*2,h+m*3)}}
 function anel(c,x,y,r,q,{w=4,passo=13,giro=0}={}){const n=max(6,R(r*TAU/passo));for(const [cor,m] of [[TINTA,1],[q,0]]){c.fillStyle=cor;for(let i=0;i<n;i++){const a=giro+i*TAU/n;c.fillRect(R(x+cos(a)*r-w/2)-m,R(y+sin(a)*r*ACH-1)-m,w+m*2,3+m*3)}}}
 /* Mancha pontilhada que enche com k: o aviso padrão de onde algo vai cair. */
 function mancha(c,x,y,r,k,cor,luz,t){
  c.save();c.globalAlpha=.5+.45*k;anel(c,x,y,r,pisca(k,t)?'#ffffff':luz,{passo:9});c.globalAlpha=.2+.4*k;c.fillStyle=cor;
  const n=r*u01(k*1.1);for(let Y=-n*ACH;Y<=n*ACH;Y+=6)for(let X=-n;X<=n;X+=6)if(hypot(X,Y/ACH)<n&&((R(X/6)+R(Y/6))&1))c.fillRect(R(x+X-2),R(y+Y-1),4,3);c.restore();
 }
 const sombraChao=(c,x,y,rx,q='#07061a',k=.4)=>{c.save();c.globalAlpha*=k;c.fillStyle=q;const ry=rx*.36;for(let j=-ry;j<=ry;j+=2){const l=rx*sqrt(max(0,1-(j/(ry+1))**2));c.fillRect(R(x-l),R(y+j),R(l*2),2)}c.restore()};

 /* ── Véu: a tela inteira coberta, com janelas de luz em volta de alguém ── */
 let veuTela=null,veuC=null;
 function veu(c,furos,cor,alfa,CEL=6){
  const K=g.MXCamera,V=g.MXView;if(!K||!V)return;const x0=F(K.x/CEL)*CEL-CEL,y0=F(K.y/CEL)*CEL-CEL,w=C(V.w/K.z/CEL)+3,h=C(V.h/K.z/CEL)+3;
  if(typeof document==='undefined')return;if(!veuTela||veuTela.width<w||veuTela.height<h){veuTela=tela(max(w,veuTela?.width||0),max(h,veuTela?.height||0));veuC=veuTela.getContext('2d')}
  veuC.globalCompositeOperation='source-over';veuC.clearRect(0,0,veuTela.width,veuTela.height);veuC.fillStyle=cor;veuC.fillRect(0,0,w,h);
  for(const [fx,fy,r,ac=.8] of furos){
   const X=(fx-x0)/CEL,Y=(fy-y0)/CEL,n=r/CEL;for(let y=max(0,F(Y-n*ac-3));y<min(h,Y+n*ac+4);y++)for(let x=max(0,F(X-n-3));x<min(w,X+n+4);x++){
    const d=hypot(x+.5-X,(y+.5-Y)/ac)/n;if(d<.86+TRAMA[(y&3)*4+(x&3)]*.34)veuC.clearRect(x,y,1,1);
   }
  }
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha=alfa;c.drawImage(veuTela,0,0,w,h,x0,y0,w*CEL,h*CEL);c.restore();
 }

 /* ── Sombra do herói: a própria silhueta dele, pintada de roxo ── */
 let vultoT=null,vultoC=null;
 function vulto(c,p,o,t,k){
  if(typeof document==='undefined'||!g.MXAnimation)return;vultoT??=tela(112,112);vultoC??=vultoT.getContext('2d');const L=vultoC;
  L.setTransform(1,0,0,1,0,0);L.globalCompositeOperation='source-over';L.clearRect(0,0,112,112);
  const lado=o.dir==='left'||o.dir==='right',q=Object.assign(Object.create(p),{x:56,isCasting:false,dir:o.dir});
  const ok=g.MXAnimation.draw(L,q,92,{state:o.mov?'walk':'idle',frame:F(o.t/110)%6,age:0},o.t,o.dir==='right',o.dir==='up'?'up':lado?'side':'down',0);if(!ok)return;
  L.setTransform(1,0,0,1,0,0);L.globalCompositeOperation='source-atop';L.fillStyle='#dc62f6';L.fillRect(0,0,112,112);
  c.save();c.imageSmoothingEnabled=false;const X=R(o.x)-56,Y=R(o.y)+14-92;sombraChao(c,o.x,o.y+13,15,'#2c0f55',k);
  // Contorno aceso: a mesma silhueta um passo para cada lado, por trás da escura.
  c.globalAlpha=k*.8;for(const [a,b] of [[-2,0],[2,0],[0,-2],[0,2]])c.drawImage(vultoT,X+a,Y+b);
  L.fillStyle='#1d0c40';L.fillRect(0,0,112,112);L.fillStyle='#3d1c78';for(let y=0;y<112;y+=4)L.fillRect(0,y+F(t/90)%4,112,1);c.globalAlpha=k;c.drawImage(vultoT,X,Y);
  if(o.dir!=='up'){const e=lado?(o.dir==='left'?-5:3):-5;box(c,o.x+e,o.y-12,3,3,'#ff9cf6');if(!lado)box(c,o.x+3,o.y-12,3,3,'#ff9cf6')}
  c.restore();
  if(sobra())for(let i=0;i<4;i++){const u=(t*.0011+i*.27)%1;c.globalAlpha=k*(1-u);box(c,o.x+sin(i*2.4+t*.003)*13,o.y+12-u*42,3,3,i%2?'#dc62f6':'#6a35ad')}c.globalAlpha=1;
 }

 /* ── Bola de neve: esfera pintada de novo a cada quadro, com as manchas girando ── */
 let bolaT=null,bolaC=null,bolaD=null,bolaB=null;const cor32=h=>{const v=parseInt(h.slice(1),16);return (255<<24|(v&255)<<16|(v&0xff00)|v>>16)>>>0},NEVE=['#5a86b8','#86b4dc','#b4dcf4','#def4ff','#ffffff'].map(cor32),BORDA=cor32('#23406e');
 function bola(c,o){
  if(typeof document==='undefined')return;if(!bolaT){bolaT=tela(64,64);bolaC=bolaT.getContext('2d');bolaD=bolaC.createImageData(64,64);bolaB=new Uint32Array(bolaD.data.buffer)}
  const r=min(30,o.r/2),ca=cos(o.a),sa=sin(o.a)*.8,g0=o.rola;bolaB.fill(0);
  for(let y=-C(r)-1;y<=r+1;y++)for(let x=-C(r)-1;x<=r+1;x++){
   const d=hypot(x,y);if(d>r+.9)continue;const i=(y+32)*64+x+32;if(d>r-.35){bolaB[i]=BORDA;continue}
   const X=x/r,Y=y/r,Z=sqrt(max(0,1-X*X-Y*Y)),f=X*ca+Y*sa,l=-X*sa+Y*ca,fr=f*cos(g0)-Z*sin(g0),fz=f*sin(g0)+Z*cos(g0),n=sin(fr*7+1)*sin(l*6+2)+sin(fz*8+l*3);
   const k=.56-X*.24-Y*.36+Z*.22+n*.09+(TRAMA[(y&3)*4+(x&3)]-.5)*.12;bolaB[i]=NEVE[max(0,min(4,F(k*4.6)))];
  }
  bolaC.putImageData(bolaD,0,0);sombraChao(c,o.x,o.y+3,o.r*1.02);c.save();c.imageSmoothingEnabled=false;c.drawImage(bolaT,R(o.x/2)*2-64,R((o.y-o.r*.82)/2)*2-64,128,128);c.restore();
 }

 /* ── Lago: pintado inteiro quando o golpe começa ── */
 function lago(c0){
  if(c0.tela||typeof document==='undefined')return;const w=c0.rx,h=c0.ry,k=c0.tela=tela(w,h),c=k.getContext('2d'),I=c.createImageData(w,h),b=new Uint32Array(I.data.buffer),q=['#4f8fc4','#6fb2dc','#8fcdea','#b4e4f6','#e6faff'].map(cor32),z=c0.buracos[0]?.i||3;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=(x-w/2)/(w/2),v=(y-h/2)/(h/2),a=atan2(v,u),d=hypot(u,v)+.03*sin(a*7+z)+.02*sin(a*17);if(d>.97+TRAMA[(y&3)*4+(x&3)]*.05)continue;
   const r=sin((x+y*1.9)*.055+sin(y*.05)*1.2),risco=A(sin(x*.043+y*.021+z)*9-y*.12%7+3)<.12,k2=d>.92?4:risco?4:r>.86?3:r>.5?2:acaso(x>>2,y>>1)>.9?0:1;b[y*w+x]=q[k2];
  }
  c.putImageData(I,0,0);
 }

 /* ════════ NO CHÃO ════════ */
 const U={};
 U.memoria=(c,b,q,t)=>{
  const n=q.ordem.length,fim=q.fim?u01((q.time-q.last)/260):0,i=F((q.time-q.T0)/q.passo),acende=q.time>q.T0&&i<n?q.ordem[i]:-1,na=(q.time-q.T0)%q.passo,m=q.time-q.mordeu;
  c.save();c.globalAlpha=suave(q.time/300)*(1-fim);const X=q.cx,Y=q.cy;
  for(let k=0;k<3;k++){const a=q.base+(k+.5)*TAU/3;tracejo(c,X+cos(a)*26,Y+sin(a)*26*ACH,X+cos(a)*q.raio,Y+sin(a)*q.raio*ACH,'#ff8a34',{passo:14,corre:-t*.02})}anel(c,X,Y,q.raio,'#c23a16',{passo:16,giro:t*.0002});
  for(let k=0;k<3;k++){
   const a0=q.base+k*TAU/3,morde=q.boca===k&&m<400,luz=morde?1-m/400:k===acende?.35+.5*sin(PI*na/q.passo):0;
   if(luz>0){const v=c.globalAlpha;c.globalAlpha=v*luz;for(let d=30;d<q.raio-6;d+=13){const N=max(2,F(d*TAU/3/15));for(let j=0;j<N;j++)if(morde||(j+F(d/13))&1){const a=a0+((j+.5)/N-.5)*TAU/3*.96;box(c,X+cos(a)*d-4,Y+sin(a)*d*ACH-3,8,6,morde?FOGO[2+F(acaso(j,d+F(t/60))*4)]:'#ff7a1e')}}c.globalAlpha=v}
   // Quem morde primeiro: o número fica no chão enquanto a memória ajuda.
   const vez=q.ordem.map((s,j)=>s===k?j:-1).filter(j=>j>=0&&j>=q.feitos&&(j<=i||q.time>q.T1-380));
   if(vez.length&&(!q.mudo||k===acende)){const px=X+cos(a0)*214,py=Y+sin(a0)*214*ACH;vez.forEach((j,z)=>{const x=px+(z-(vez.length-1)/2)*44;digito(c,j+1,x+2,py+3,7,'#3a0d0a');digito(c,j+1,x,py,7,j===q.feitos&&q.time>q.T1-380?'#fffbe0':'#ffb03a')})}
  }c.restore();
 };
 U.buscar=(c,b,q,t)=>{const o=q.osso;if(!o||q.fim)return;const k=o.chegou?1:u01(q.ms/o.voo);c.save();c.globalAlpha=.4+.5*k;const a=atan2(o.y-b.y,o.x-b.x),ux=-sin(a)*42,uy=cos(a)*42*ACH;for(const s of [-1,1])tracejo(c,b.x+ux*s,b.y+PATA+uy*s,o.x+ux*s,o.y+PATA+uy*s,pisca(k,t)?'#fffbe0':'#ff8a34',{passo:15,corre:t*.12});c.restore();if(!o.chegou)mancha(c,o.x,o.y+PATA,38,k,'#ff541c','#ffa42b',t)};
 U.pegadas=(c,b,q)=>{for(const o of q.pegs){const k=o.ms/q.pavio,f=R((o.a+PI/2)/TAU*16);if(k<1)poe(c,pegada(k<.34?0:k<.62?1:k<.86||F(o.ms/50)%2?2:3),f,o.x,o.y,{alfa:u01(o.ms/90)})}};
 U.lava=(c,b,q,t)=>{
  const {CEL:[w,h],COLS,LINS}=GOLPES.lava,some=q.fim?1-u01((q.time-q.last)/300):u01(q.time/260),n=q.time-(q.estourou??-1e9),ferve=n<330;c.save();
  for(let j=0;j<LINS;j++)for(let i=0;i<COLS;i++){
   const x=q.x0+(i+.5)*w,y=q.y0+(j+.5)*h,atraso=suave((some*1.6-acaso(i,j)*.6));if(atraso<=0)continue;
   const era=ferve&&q.mapas[q.feitos-1](i,j),vem=!q.fim&&q.feitos<q.n&&!(ferve&&n<200)&&q.mapas[q.k](i,j),e=2*atraso;
   if(era){poe(c,lava(),t/70+i*2+j,x,y-2*sin(PI*n/330),{esc:2})}
   else if(vem){const k=q.calor;poe(c,pedra(),1+min(3,F(k*4.2)),x,y+(k>.8?R(sin(t*.08+i)*1):0),{esc:e})}
   else poe(c,pedra(),q.fim||q.feitos>=q.n?0:5,x,y,{esc:e});
  }c.restore();
 };
 U.varal=(c,b,q,t)=>{if(q.fim)return;const m=q.time-q.T;for(const o of q.penas)if(q.time>o.cai-260&&q.time<o.cai+60)mancha(c,o.x,o.y,18,u01((q.time-o.cai+260)/260),'#31d7ff','#a3ffff',t);if(q.time<q.pronto||m>0)return;const k=1+m/740;c.save();c.globalAlpha=.35+.6*u01(k);for(const [i,j] of q.fios)tracejo(c,q.penas[i].x,q.penas[i].y,q.penas[j].x,q.penas[j].y,pisca(k,t)?'#ffffff':'#5fe0ff',{passo:11,corre:t*.1,w:5});c.restore()};
 U.pararaios=(c,b,q,t)=>{if(q.fim)return;const k=q.carga;for(const o of q.penas){c.save();c.globalAlpha=.75;anel(c,o.x,o.y,GOLPES.pararaios.ALC-6,'#fff39a',{passo:12,giro:t*.0012});anel(c,o.x,o.y,GOLPES.pararaios.ALC-20,'#ffb23f',{passo:17,giro:-t*.0016,w:3});c.restore()}
  if(!q.caiu)for(const p of q.presos)if(!p.dead){c.save();c.globalAlpha=.4+.5*k;anel(c,p.x,pe(p),mist(46,30,k),pisca(k,t)?'#ffffff':'#5fe0ff',{passo:10,giro:-t*.002});c.restore()}};
 U.olho=(c,b,q,t)=>{const k=q.forca??0;if(k<=0)return;c.save();for(let i=0;i<4;i++){c.globalAlpha=k*(.95-i*.2);anel(c,q.ox,q.oy,q.raio+i*13,i?'#79c8ee':q.raio&&F(t/160)%2?'#ffffff':'#d2f6ff',{passo:12+i*7,giro:t*(.0016+i*.0004),w:5+i})}c.restore()};
 U.oito=(c,b,q,t)=>{
  if(q.fim)return;const n=q.pts.length-1,voa=q.fase==='voa',k=voa?1:q.k||0;c.save();
  for(let i=0;i<n;i++){const o=q.pts[i],z=q.pts[i+1],f=i/n;if(voa&&f<q.p-.01)continue;if(!voa&&f>k*1.25)break;const l=hypot(z.x-o.x,z.y-o.y)||1,nx=-(z.y-o.y)/l,ny=(z.x-o.x)/l;c.globalAlpha=.42+.5*k;const cor=pisca(k,t)&&!voa?'#ffffff':'#5fe0ff';for(const s of [-1,1]){const X=o.x+nx*31*s,Y=o.y+ny*31*s*ACH;box(c,X-4,Y-2,10,7,TINTA);box(c,X-3,Y-1,8,4,cor)}
   if((i+F(t/60))%6===0){c.globalAlpha=.9;const ux=(z.x-o.x)/l,uy=(z.y-o.y)/l;for(const m of [1,0])for(let j=0;j<4;j++)for(const s of [-1,1])box(c,o.x+ux*(8-j*4)+nx*j*4*s-2-m,o.y+uy*(8-j*4)+ny*j*4*s-1-m,5+m*2,4+m*3,m?TINTA:'#ffffff')}}
  if(voa&&sobra())for(let i=0;i<=n;i++){const f=i/n,d=q.p-f;if(d<0||d>.24)continue;const o=q.pts[i];c.globalAlpha=1-d/.24;for(let j=-2;j<=2;j++)box(c,o.x+j*11+sin(i+t*.01)*4,o.y+j*3-d*60,9,2,j%2?'#a3ffff':'#ffffff')}
  c.restore();
 };
 U.estatua=(c,b,q,t)=>{for(const o of q.pingos){if(o.ms<0)continue;if(o.ms<o.cai)mancha(c,o.x,o.y,32,o.ms/o.cai,'#58b6f2','#cefff9',t);else{const k=(o.ms-o.cai)/380;c.save();c.globalAlpha=1-k;for(let i=0;i<7;i++){const a=i*TAU/7+o.x,d=14+k*30;box(c,o.x+cos(a)*d-3,o.y+sin(a)*d*ACH-2,6,4,i%2?'#ffffff':'#76cdf4')}c.restore()}}
  if(q.olhar>=1&&!q.fim){c.save();c.globalAlpha=.55;const a=t*.004;for(let i=0;i<3;i++)anel(c,b.x,b.y+PATA,((t*.35+i*190)%570)+40,'#cefff9',{passo:22,giro:a*(i%2?1:-1),w:6});c.restore()}};
 U.floco=(c,b,q,t)=>{for(const f of q.flocos){const k=u01(1+f.ms/900);c.save();if(f.ms<0){c.globalAlpha=.35+.6*k;for(const s of f.l)if(k*1.5>s.d/222)tracejo(c,f.x+s.x,f.y+s.y*ACH,f.x+s.u,f.y+s.v*ACH,pisca(k,t)?'#ffffff':'#76cdf4',{passo:s.w>12?11:9,w:s.w>12?6:4,corre:t*.03});c.restore();continue}
  const m=f.ms;c.globalAlpha=1-u01((m-950)/300);
  for(const s of f.l){const L=hypot(s.u-s.x,s.v-s.y),n=max(2,R(L/(s.w>12?15:12)));for(let i=0;i<=n;i++){const u=i/n,d=mist(s.d,s.e,u),h=m/1000*460-d;if(h<0)continue;const sobe=u01(h/55)*(1-u01((m-900)/280)*.6),z=F(acaso(i+s.x,s.y+3)*2)+(s.w>12?0:2);poe(c,cristal(),z,f.x+mist(s.x,s.u,u)+(acaso(i,s.u)-.5)*7,f.y+mist(s.y,s.v,u)*ACH+3,{ap:1,corte:26*(1-sobe)})}}c.restore()}};
 U.bola=(c,b,q)=>{for(const o of q.bolas)(o.rastro||[]).forEach(([x,y,r],i,l)=>{if(i%3)return;c.globalAlpha=.55*i/l.length;for(const s of [-.45,0,.5])box(c,x-r*.3+acaso(i,s)*6,y+s*r*.5,r*.6,2,s?'#cfeaff':'#ffffff')});c.globalAlpha=1};
 U.lago=(c,b,q,t)=>{
  lago(q);const k=q.gelo??0;if(k<=0||!q.tela)return;c.save();c.imageSmoothingEnabled=false;c.globalAlpha=.86*k;const w=q.tela.width*k,h=q.tela.height*k,x=R((q.cx-w)/2)*2,y=R((q.cy-h)/2)*2;c.drawImage(q.tela,x,y,w*2,h*2);c.restore();
  const m=q.time-q.aviso;q.buracos.forEach((o,i)=>{const z=u01((q.time-q.aviso*.35-i*70)/420)*k;if(o.abre){const e=u01(1-(o.abre-q.time)/980);if(e<1&&k>0){mancha(c,o.x,o.y,o.r,e,'#2f6ea4','#17456f',t);c.save();c.globalAlpha=k;for(let j=0;j<5;j++){let a=j*TAU/5+o.i,X=o.x,Y=o.y;for(let d=0;d<o.r*e*1.2;d+=7){a+=(acaso(j,d+o.i)-.5)*1.1;const u=X+cos(a)*7,v=Y+sin(a)*7*ACH;tracejo(c,X,Y,u,v,'#17456f',{passo:3,w:3});X=u;Y=v}}c.restore();return}poe(c,buracoGelo(),t/190+o.i,o.x,o.y,{esc:o.r/17*k*suave((q.time-o.abre)/110)});return}
   if(z>0){if(m<0)mancha(c,o.x,o.y,o.r,u01(q.time/q.aviso),'#17456f','#2f6ea4',t);poe(c,buracoGelo(),t/190+o.i,o.x,o.y,{esc:o.r/17*z})}});
  const v=q.vento;if(!v||q.fim)return;const f=q.time<v.de?1-(v.de-q.time)/620:1,sopra=q.time>=v.de&&q.time<v.ate;if(q.time>v.ate)return;
  c.save();c.globalAlpha=sopra?.95:.3+.5*f;const ca=cos(v.a),sa=sin(v.a)*ACH;for(let i=0;i<18;i++){const a=acaso(i,v.de)*TAU,d=sqrt(acaso(i+9,v.de))*.86,corre=((t*(sopra?.42:.07)+i*37)%90)-45,X=q.cx+cos(a)*d*q.rx+ca*corre,Y=q.cy+sin(a)*d*q.ry+sa*corre;if(sopra)for(let j=0;j<5;j++)box(c,X-ca*j*9,Y-sa*j*9,8,2,j<2?'#ffffff':'#9fdcf6');else for(let j=0;j<4;j++)for(const s of [-1,1])box(c,X-ca*j*4-sa*j*4*s-2,Y-sa*j*4+ca*j*3*s-1,4,3,'#2f6ea4')}c.restore();
 };
 U.sombra=(c,b,q)=>{if(q.fim)return;c.save();for(const p of herois()){const l=q.trilha.get(p)||[],de=q.time-q.atrasos.at(-1);for(let i=0;i<l.length;i+=5){const o=l[i];if(o.t<de)continue;c.globalAlpha=.3+.45*u01((q.time-o.t)/900);box(c,o.x-3,o.y+12,6,3,'#9b4fe0');box(c,o.x-1,o.y+12,2,2,'#ffd6ff')}}c.restore()};
 U.luas=(c,b,q,t)=>{if(q.fim)return;for(const z of q.grupos){if(z.p.dead)continue;c.save();c.globalAlpha=.42*u01(q.time/900);anel(c,z.x,z.y,GOLPES.luas.RAIO,'#8a42d8',{passo:18,giro:q.giro});for(const o of z.l)if(o.est==='mira'){const k=u01(o.ms/430),L=GOLPES.luas.RAIO*2+50;c.globalAlpha=.5+.45*k;for(const s of [-1,1])tracejo(c,o.x-o.dy*14*s,o.y+o.dx*14*s*ACH,o.x+o.dx*L-o.dy*14*s,o.y+o.dy*L*ACH+o.dx*14*s*ACH,pisca(k,t)?'#ffffff':'#f08bff',{passo:13,corre:t*.16})}c.restore()}};
 U.toca=(c,b,q,t)=>{
  const k=q.fim?1-u01((q.time-q.last)/300):q.abre??0;if(k<=0)return;if(q.time<900)poe(c,buraco(),t/110,q.casa.x,q.casa.y,{esc:2*suave(q.time/300)*(1-u01((q.time-640)/260))});
  q.furos.forEach((o,i)=>{const alvo=i===q.qual&&!q.fim,br=alvo&&q.fase==='brilha'?u01(q.ms/q.dur):0;if(br){mancha(c,o.x,o.y,52,br,'#8a42d8','#f08bff',t)}poe(c,buraco(),t/110+i*2,o.x,o.y,{esc:2*k});
   if(br>.12){c.save();const s=R(2+br*2);for(const e of [-1,1]){box(c,o.x+e*10-s,o.y-2,s*2,s+1,'#4fe9ff');box(c,o.x+e*10-1,o.y-1,2,s,'#ffffff')}c.restore()}
   if(alvo&&q.fase==='pata'&&q.bateu){const m=u01((q.ms-110)/260);c.save();c.globalAlpha=1-m;for(let j=0;j<12;j++){const a=j*TAU/12+.2,d=28+m*28;for(let z=0;z<3;z++)box(c,o.x+cos(a)*(d+z*6)-3,o.y+sin(a)*(d+z*6)*ACH-2,6-z,4,z?'#8a42d8':'#ffd6ff')}c.restore()}});
 };
 U.relogio=(c,b,q,t)=>{
  const X=q.cx,Y=q.cy,k=q.fim?1-u01((q.time-q.last)/300):u01(q.time/420);c.save();
  for(let i=0;i<12;i++){const a=i*TAU/12-PI/2,f=u01(k*2-i/12),n=i%3?2:5;if(f<=0)continue;c.globalAlpha=f*.9;for(let j=0;j<n;j++)box(c,X+cos(a)*(318-j*8)-4,Y+sin(a)*(318-j*8)*ACH-2,8,5,i%3?'#d98a2c':'#ffe27a');if(i%3===0)anel(c,X+cos(a)*338,Y+sin(a)*338*ACH,9,'#ffdb60',{passo:6,w:3})}
  c.globalAlpha=k*.6;anel(c,X,Y,318,'#c98a3a',{passo:19});
  for(const o of q.maos){
   const ca=cos(o.a),sa=sin(o.a)*ACH,forca=q.fim?0:q.time<q.aviso?0:q.forca??0,av=q.time<q.aviso?q.time/q.aviso:q.virando?.9:0;
   if(av>0){c.globalAlpha=.4+.55*av;for(const s of [-1,1])tracejo(c,X+ca*40-sin(o.a)*12*s,Y+sa*40+cos(o.a)*12*s*ACH,X+ca*o.n-sin(o.a)*12*s,Y+sa*o.n+cos(o.a)*12*s*ACH,pisca(av,t)?'#ffffff':'#ffb12e',{passo:14});
    const sen=Math.sign(o.v)*(q.virando?-1:q.rumo);for(let i=1;i<8;i++){const a=o.a+sen*(i*.055+.06);c.globalAlpha=(.4+.5*av)*(1-i/9);box(c,X+cos(a)*(o.n-26)-4,Y+sin(a)*(o.n-26)*ACH-2,8,5,'#ffffff')}}
   if(forca>0){const N=o.n*forca;for(let d=38;d<N;d+=5){const w=8+4*sin(d*.16-t*.02),f=d>N-30?(N-d)/30:1;c.globalAlpha=.42;box(c,X+ca*d-w-5,Y+sa*d-w*.6-4,w*2+10,w*1.2+8,'#ff9a2e');c.globalAlpha=.95*f+.05;box(c,X+ca*d-w,Y+sa*d-w*.6,w*2,w*1.2,'#ffdb60');box(c,X+ca*d-w*.5,Y+sa*d-w*.3,w,w*.6,'#fffbe0')}}
  }c.restore();
 };
 U.escudo=(c,b,q,t)=>{
  if(q.fim)return;const X=b.x,Y=b.y+PATA;c.save();if(q.fase==='marcha'){c.globalAlpha=.55;const a=q.a+PI;for(let i=-3;i<=3;i++){const z=a+i*.2;for(let d=66;d<112;d+=16)box(c,X+cos(z)*d-3,Y+sin(z)*d*ACH-2,6,4,(F(t/140)+d/16)%2<1?'#8ceabd':'#e9fff4')}}
  if(q.fase==='bate'&&q.ms<700){const k=q.ms/700;c.globalAlpha=.4+.5*k;const cor=pisca(k,t)?'#ffffff':'#ffb12e';for(let i=-12;i<=12;i++){const a=q.a+i/12*.95;box(c,X+cos(a)*205-4,Y+sin(a)*205*ACH-2,7,4,cor);if(i%2===0)for(let d=60;d<60+140*k;d+=20)box(c,X+cos(a)*d-2,Y+sin(a)*d*ACH-2,5,4,'#ffdb60')}for(const s of [-1,1])tracejo(c,X+cos(q.a+s*.95)*60,Y+sin(q.a+s*.95)*60*ACH,X+cos(q.a+s*.95)*205,Y+sin(q.a+s*.95)*205*ACH,cor)}
  if(q.onda>0){const d=60+145*q.onda;c.globalAlpha=1-q.onda*.7;for(let i=-16;i<=16;i++){const a=q.a+i/16*.95;for(let j=0;j<3;j++)box(c,X+cos(a)*(d-j*11)-6,Y+sin(a)*(d-j*11)*ACH-5,11,9-j*2,['#fffbe0','#ffdb60','#ff9a2e'][j])}}c.restore();
 };
 U.sol=(c,b,q,t)=>{
  const lx=b.x,ly=b.y+PATA,k=q.fase==='carga'?suave(q.ms/500):q.fase==='clarao'?1-u01(q.ms/500):0;if(k>0&&!q.fim){c.save();
   for(const o of q.colunas){if(q.fase==='carga'&&o.racha>1)continue;const dx=o.x-lx,dy=(o.y-ly)/ACH,d=hypot(dx,dy)||1,ux=dx/d,uy=dy/d,{LARG,COMP}=GOLPES.sol;for(let f=0;f<COMP;f+=8){const w=LARG*(1+f/COMP*.7),x=o.x+ux*f,y=o.y+uy*f*ACH;c.globalAlpha=k*.62*(1-max(0,f/COMP-.6));for(let s=-w;s<=w;s+=8)box(c,x-uy*s-5,y+ux*s*ACH-3,10,7,'#1d1436')}
    c.globalAlpha=k*.95;for(const s of [-1,1])tracejo(c,o.x-uy*LARG*s,o.y+ux*LARG*s*ACH,o.x+ux*COMP-uy*LARG*1.7*s,o.y+(uy*COMP+ux*LARG*1.7*s)*ACH,'#8ceabd',{passo:13,corre:t*.03})}
   if(q.fase==='carga'){const f=q.carga;for(let i=0;i<20;i++){const a=i*TAU/20+t*.0003,z=((t*.0007+i*.37)%1),d=360*(1-z)+30;c.globalAlpha=k*f*.8*sin(PI*z);box(c,lx+cos(a)*d-6,ly+sin(a)*d*ACH-1,13,3,'#ffdb60')}}c.restore()}
 };
 U.selos=(c,b,q,t)=>{
  const k=q.fim?1-u01((q.time-q.last-200)/400):u01(q.time/380);if(k<=0)return;q.selos.forEach(o=>{const z=o.em?u01((q.time-o.em)/160):0;poe(c,selo(),o.em?(F(t/150)%2?1:2):0,o.x,o.y+(o.em?3:0),{esc:2*suave(k)});if(!o.em&&!q.rugiu){c.save();c.globalAlpha=.55+.35*sin(t*.008);anel(c,o.x,o.y,44,pisca(q.carga,t)?'#ffffff':'#ffdb60',{passo:12,giro:t*.0011});c.restore()}else if(z<1&&o.em){c.save();c.globalAlpha=1-z;anel(c,o.x,o.y,30+z*34,'#fffbe0',{passo:9});c.restore()}});
  if(q.rugiu&&q.sobra){const m=(q.time-q.rugiu)/760;c.save();for(let j=0;j<4;j++){const r=m*760-j*46;if(r<20||m>1)continue;c.globalAlpha=(1-m)*(1-j*.18);anel(c,b.x,b.y+PATA,r,['#fffbe0','#ffdb60','#ff9a2e','#c15329'][j],{passo:16,w:12-j*2,giro:j*.1})}c.restore()}
 };
 /* Chamado no lugar dos avisos comuns quando o chefe é uma fera. */
 function under(c,b,t=performance.now()){
  const s=M.estado(b);if(!s||b.dead||b.tamed||b.hp<=0)return;
  for(const o of s.fogo){const k=min(u01(o.ms/140),u01((o.dura-o.ms)/420));if(k<=0)continue;c.save();c.globalAlpha=.5*k;box(c,o.x-11,o.y-2,22,6,'#7a1c10');box(c,o.x-7,o.y-1,14,4,'#ff541c');c.restore();poe(c,chama(),t/70+o.i,o.x,o.y+3,{ap:1,esc:2*(.55+.45*k),vira:o.i%2>0})}
  const q=M.atual(b);if(q)U[q.golpe]?.(c,b,q,t);
 }

 /* ════════ DE PÉ: entra na fila de quem está na frente ════════ */
 const E={};
 E.buscar=(l,c,b,q,t)=>{const o=q.osso;if(q.fim||!o&&q.fase!=='mira')return;const z=o?o.y+PATA:b.y+1;l.push({y:z+1,fn:()=>{if(!o){poe(c,osso(),t/90,b.x+(b.facingLeft?-46:46),b.y-4);return}const k=o.chegou?1:u01(q.ms/o.voo),x=mist(o.x0,o.x,k),y=mist(o.y0,o.y+PATA-6,k)-sin(PI*k)*96;sombraChao(c,x,mist(o.y0+PATA,o.y+PATA,k),12);if(sobra()&&!o.chegou)for(let i=1;i<5;i++){const j=max(0,k-i*.045);c.globalAlpha=.7-i*.14;box(c,mist(o.x0,o.x,j)-3,mist(o.y0,o.y+PATA,j)-sin(PI*j)*96-3,6,6,i%2?'#ffa42b':'#ff541c')}c.globalAlpha=1;poe(c,osso(),o.chegou?2:t/38,x,y)}})};
 E.pegadas=(l,c,b,q)=>{for(const o of q.pegs){const m=o.ms-q.pavio;if(m>=0)l.push({y:o.y+4,fn:()=>{const k=m/420;poe(c,chama(),2+m/50,o.x-10,o.y+6,{ap:1,esc:3*(1-k*k),vira:true});poe(c,chama(),m/50,o.x+9,o.y+4,{ap:1,esc:2.6*(1-k*k)});poe(c,chama(),5+m/45,o.x,o.y+9,{ap:1,esc:4*sin(PI*min(1,k+.25)),alfa:1-k*k})}})}};
 const bate=(o,c,x,y,q,t)=>{const k=u01((q.time-o.cai+280)/280);if(k<1){if(k<=0)return;const X=mist(x,o.x,k),Y=mist(y,o.y,k*k);sombraChao(c,X,o.y,8);poe(c,penaVoa(),(atan2(o.y-y,o.x-x)-PI/2)/TAU*16+8,X,Y)}else{sombraChao(c,o.x,o.y+1,9);poe(c,pena(),q.time>q.T-220&&F(t/60)%2?1:0,o.x,o.y+3+(q.time-o.cai<90?-3:0),{ap:1})}};
 E.varal=(l,c,b,q,t)=>{const vai=q.fim?u01((q.time-q.last)/420):0;for(const o of q.penas)l.push({y:o.y+3,fn:()=>{if(vai){if(vai<1)poe(c,penaVoa(),t/30,mist(o.x,b.x,vai*vai),mist(o.y-16,b.y-40,vai*vai))}else bate(o,c,b.x,b.y-70-q.z,q,t)}})};
 E.pararaios=(l,c,b,q,t)=>{if(q.fim)return;for(const o of q.penas)l.push({y:o.y+3,fn:()=>{const z=suave((q.time-q.inicio)/260);sombraChao(c,o.x,o.y+1,12);poe(c,pena(),F(t/170)%2,o.x,o.y+4-(1-z)*170,{ap:1,esc:3});if(sobra()&&F(t/90)%3===0)P().bolt(c,o.x+(acaso(F(t/90))-.5)*26,o.y-20-acaso(F(t/90),2)*30,o.x,o.y-48,F(t/90),'#ffb23f','#fffef0',3)}})};
 E.estatua=(l,c,b,q)=>{for(const o of q.pingos)if(o.ms>0&&o.ms<o.cai){const k=(o.ms/o.cai)**3,z=(1-k)*300;l.push({y:o.y,fn:()=>{sombraChao(c,o.x,o.y,6+k*12);poe(c,pingente(),0,o.x,o.y+4-z,{ap:1,alfa:u01(o.ms/200)})}})}};
 E.bola=(l,c,b,q)=>{for(const o of q.bolas)l.push({y:o.y,fn:()=>bola(c,o)})};
 E.sombra=(l,c,b,q,t)=>{if(q.fim)return;for(const p of herois())for(const at of q.atrasos){const o=GOLPES.sombra.onde(q,p,at);if(o)l.push({y:o.y-.5,fn:()=>vulto(c,p,o,t,u01((q.time-at-80)/340))})}};
 E.luas=(l,c,b,q,t)=>{for(const z of q.grupos)z.l.forEach((o,i)=>{const k=q.fim?u01((q.time-q.last)/360):0;if(k>=1)return;const x=mist(o.x,b.x,k*k),y=mist(o.y,b.y-30,k*k);l.push({y:y+8,fn:()=>{sombraChao(c,x,y+8,14);if(o.est==='corta'&&sobra())for(let j=1;j<6;j++)poe(c,lua(),t/60-j,x-o.dx*j*15,y-16-o.dy*j*15,{alfa:.42-j*.07});poe(c,lua(),t/(o.est==='gira'?120:45)+i*2,x,y-16+(o.est==='gira'?sin(t*.006+i*2)*4:0),{esc:o.est==='mira'&&F(t/70)%2?2.5:2})}})})};
 E.toca=(l,c,b,q)=>{if(q.fase!=='pata'||q.fim)return;const o=q.furos[q.qual],m=q.ms,sobe=m<110?suave(m/110):1-suave((m-260)/170);l.push({y:o.y+6,fn:()=>{poe(c,pata(),m<110?0:1,o.x+(m<110?0:sin(m*.09)*(m<220?3:0)),o.y+6,{ap:1,esc:2.4,corte:46*(1-sobe)})}})};
 E.escudo=(l,c,b,q,t)=>{
  const k=q.fim?0:q.ergue??0;if(k<=0)return;const N=7,X=b.x,Y=b.y+PATA,avanca=q.fase==='bate'?(q.ms<700?-10*q.ms/700:22*sin(PI*u01((q.ms-700)/320))):0,bri=q.time-(q.tinido??-1e9)<120;
  for(let i=0;i<N;i++){const a=q.a+(i/(N-1)-.5)*GOLPES.escudo.MEIO*1.75,d=(66+avanca)*(.6+.4*k),x=X+cos(a)*d,y=Y+sin(a)*d*ACH;const alto=max(0,-sin(a))*72; // de costas para a tela, as placas aparecem acima da juba
   l.push({y:y+(sin(a)<0?-6:6)+(sin(q.a)<-.2?-30:0),fn:()=>{sombraChao(c,x,y+3,12);poe(c,placa(),bri?3:F(t/110+i)%3,x+cos(a)*alto*.35,y+2-(1-k)*26-alto,{ap:1,alfa:k,esc:2.1})}})}
 };
 E.sol=(l,c,b,q,t)=>{q.colunas.forEach(o=>{const s=q.fim?1-u01((q.time-q.last-500)/600):suave(o.ms/420);if(s<=0)return;l.push({y:o.y+6,fn:()=>{sombraChao(c,o.x,o.y+4,34);const treme=q.fase==='carga'&&q.carga>.75&&o.racha>0?R(sin(t*.09)*1.4):0;poe(c,coluna(),o.racha,o.x+treme,o.y+10,{ap:1,corte:74*(1-s)})}})})};
 function ents(c,t=performance.now()){const b=typeof petBoss!=='undefined'?petBoss:null,q=M.atual(b),l=[];if(q)E[q.golpe]?.(l,c,b,q,t);return l}

 /* ════════ POR CIMA DE TUDO ════════ */
 const O={};
 O.memoria=(c,b,q,t)=>{
  const m=q.time-q.mordeu,s=b.facingLeft?-1:1,i=F((q.time-q.T0)/q.passo);
  // Cada cabeça sopra a sua brasa quando chama o pedaço dela.
  if(q.time>q.T0&&i<q.ordem.length&&!q.feitos){const k=((q.time-q.T0)%q.passo)/q.passo,h=q.ordem[i],hx=b.x+s*[36,-10,68][h],hy=b.y-[62,58,40][h];c.save();c.globalAlpha=sin(PI*k);for(let j=0;j<3;j++)poe(c,chama(),t/50+j*2,hx+s*(8+j*9),hy+10-j*4,{ap:1,esc:2.4-j*.4});c.restore()}
  if(m>380||q.boca==null)return;const a=q.base+q.boca*TAU/3,x=q.cx+cos(a)*165,y=q.cy+sin(a)*165*ACH,k=m<90?suave(m/90):1,abre=(1-k)*70,al=1-u01((m-220)/160),L=96;
  c.save();c.globalAlpha=al;for(const v of [-1,1]){const Y=y+v*abre-(v<0?8:-8);for(let X=-L;X<=L;X+=4){const cur=(1-(X/L)**2)*26;box(c,x+X,Y+(v<0?-cur-12:cur),4,12,'#a82a16');box(c,x+X,Y+(v<0?-cur-6:cur),4,6,'#ff541c');const d=((X+L)%24)-12,h=max(0,26-A(d)*2.3);if(h>0){box(c,x+X,v<0?Y-cur:Y+cur-h,4,h,'#fffbe0');if(d>2)box(c,x+X,v<0?Y-cur:Y+cur-h,4,h,'#ffd08a')}}}c.restore();
 };
 O.lava=(c,b,q,t)=>{const n=q.time-(q.estourou??-1e9);if(n>330)return;const {CEL:[w,h],COLS,LINS}=GOLPES.lava,f=q.mapas[q.feitos-1];for(let j=0;j<LINS;j++)for(let i=0;i<COLS;i++)if(f?.(i,j)&&(i*3+j*5)%4<2)poe(c,chama(),t/50+i+j*3,q.x0+(i+.5)*w+(acaso(i,j)-.5)*34,q.y0+(j+.8)*h,{ap:1,esc:3.4*sin(PI*n/330),vira:(i+j)%2>0})};
 O.varal=(c,b,q,t)=>{const m=q.time-q.T;if(m<0||q.fim)return;q.fios.forEach(([i,j],n)=>{const k=m-n*(q.furia?95:115);if(k<0||k>240)return;const u=q.penas[i],v=q.penas[j],z=min(1,k/60),X=mist(u.x,v.x,z),Y=mist(u.y,v.y,z);c.save();c.globalAlpha=1-u01((k-140)/100);P().bolt(c,u.x,u.y-30,X,Y-30,F(t/40)+n,'#31d7ff','#fffef0',7);P().bolt(c,u.x,u.y-2,X,Y-2,F(t/40)+n*3,'#2f68b4','#a3ffff',5);P().star(c,X,Y-14,15,.3+k/600,'#5fe0ff');c.restore()})};
 O.pararaios=(c,b,q,t)=>{
  if(!q.caiu&&!q.fim)for(const p of q.presos){if(p.dead)continue;const k=q.carga,z=suave((q.time-q.inicio)/300),y=p.y-62-(1-z)*50;poe(c,nuvem(),min(3,F(k*4)),p.x+R(sin(t*.004)*3)+(k>.75?R(sin(t*.09)*2):0),y,{alfa:z,esc:2.4});if(sobra()&&F(t/(k>.7?70:150))%2)P().bolt(c,p.x-14+acaso(F(t/90))*28,y+13,p.x-8+acaso(F(t/90),3)*16,y+24+k*12,F(t/60),'#5fe0ff','#ffffff',3)}
  if(q.raios&&q.caiu){const m=q.time-q.caiu,y0=(g.MXCamera?.y??b.y-400)-10;if(m<360){c.save();c.globalAlpha=1-u01((m-120)/240);for(const [x,y] of q.raios){P().bolt(c,x+30,y0,x,y-4,F(t/45),'#2f68b4','#5fe0ff',15);P().bolt(c,x+30,y0,x,y-4,F(t/45),'#a3ffff','#ffffff',7);P().star(c,x,y-6,30,u01(m/360),'#5fe0ff')}if(q.volta){const v=q.volta;P().bolt(c,v.x,v.y-50,b.x,b.y-30-(m<170?46:0),F(t/40)+5,'#ffb23f','#fffef0',10)}c.restore()}}
 };
 O.olho=(c,b,q,t)=>{
  const k=q.forca??0,K=g.MXCamera,V=g.MXView;if(k<=0||!K||!V)return;veu(c,[[q.ox,q.oy,q.raio*1.06,ACH]],'#0b2046',.5*k);
  const fora=(x,y)=>hypot(x-q.ox,(y-q.oy)/ACH)>q.raio;c.save();c.globalAlpha=.75*k;const w=V.w/K.z,h=V.h/K.z,n=parado()?26:84;
  for(let i=0;i<n;i++){const v=.62+acaso(i)*.5,y=K.y+((acaso(i,4)*h+t*v)%(h+40))-20,x=K.x+((acaso(i,2)*w-t*v*.34+w*99)%w);if(fora(x,y+16))for(let j=0;j<3;j++)box(c,x-j*2,y+j*6,2,6,i%4?'#6fb2e6':'#d2f0ff')}
  for(let i=0;i<9;i++){const z=(t*.0016+i*.19)%1,x=K.x+acaso(i,F(t*.0016+i*.19))*w,y=K.y+acaso(i+7,F(t*.0016+i*.19))*h;if(fora(x,y)&&z<.4){box(c,x-5-z*12,y,5,2,'#a3dcff');box(c,x+z*12,y,5,2,'#a3dcff')}}
  c.restore();for(const o of q.queda||[]){const m=q.time-o.ms;if(m<240){c.save();c.globalAlpha=1-m/240;P().bolt(c,o.x+18,o.y-190,o.x,o.y,F(t/40),'#31d7ff','#ffffff',5);c.restore()}}
 };
 O.estatua=(c,b,q,t)=>{
  if(q.fim)return;const k=q.olhar||0,f=k>=1?2:k>0?1:0;if(k>=1){veu(c,[[b.x,b.y-10,118,.9],...herois().map(p=>[p.x,p.y-8,54,1])],'#7fd8ff',.2)}
  const y=b.y-124+(f===2?0:R(sin(t*.004)*2));sombraChao(c,b.x,y+22,20,'#132250',.35);poe(c,olhoAviso(),f,b.x,y,{esc:f===2&&q.ms<130?4:3});
  if(f===0&&sobra())for(let i=0;i<3;i++){const u=(t*.0007+i/3)%1;c.save();c.globalAlpha=sin(PI*u);const x=b.x+34+u*18,Y=y-6-u*26,s=2+i%2;box(c,x,Y,s*4,s,'#cefff9');box(c,x+s*2,Y+s,s,s,'#cefff9');box(c,x+s,Y+s*2,s,s,'#cefff9');box(c,x,Y+s*3,s*4,s,'#cefff9');c.restore()}
  if(f===2&&sobra())for(const s of [-1,1]){const x=b.x+s*14,Y=b.y-22;P().glint(c,x,Y,9+F(t/60)%3,'#e8ffff')}
 };
 O.apagao=(c,b,q,t)=>{
  if(!q.escuro)return;const k=q.escuro;veu(c,herois().map(p=>[p.x,p.y-6,86,.86]),'#070312',(parado()?.7:.9)*k);
  if(q.fase==='olhos'||q.fase==='salta'){
   const m=q.ms,ab=q.fase==='olhos'?min(1,m/130):1,pis=q.fase==='olhos'&&m>q.dur-150;
   const par=(x,y,falso)=>{c.save();c.globalAlpha=ab*(falso?1-u01((m-q.dur*.7)/160):1);for(const e of [-1,1]){c.globalAlpha*=.999;box(c,x+e*15-12,y-7,24,14,falso?'#ff5fb022':'#4fe9ff22')}poe(c,olhos(falso),0,x,y,{esc:pis&&!falso?3:2.4});c.restore()};
   if(q.fase==='olhos'){for(const o of q.falsos)par(o.x,o.y-10,true);par(b.x,b.y-10,false);const p=suave((m-q.dur*.45)/(q.dur*.5));if(p>0){c.save();c.globalAlpha=.75*p;const o=q.bote;tracejo(c,o.x0,o.y0+PATA-10,mist(o.x0,o.x,p),mist(o.y0,o.y,p)+PATA-10,'#4fe9ff',{passo:15,w:6});c.restore()}}
   else{const o=q.bote;c.save();for(let i=4;i>0;i--){const z=q.salta-i*.11;if(z<0)continue;c.globalAlpha=.42-i*.08;g.MXFamiliars.sprite(c,b.petId,true,mist(o.x0,o.x,z),mist(o.y0,o.y,z)+44,b.facingLeft,2,4)}c.globalAlpha=1;g.MXFamiliars.sprite(c,b.petId,true,b.x,b.y+44-sin(PI*q.salta)*26,b.facingLeft,2,4+(q.salta>.6?1:0));c.restore();
    c.save();const ux=cos(o.a),uy=sin(o.a);for(const s of [-1,0,1])for(let d=0;d<120;d+=6){c.globalAlpha=1-d/120;box(c,b.x-ux*d-uy*s*15-3,b.y+10-uy*d+ux*s*15-1,7,3,s?'#dc62f6':'#ffffff')}c.restore()}
  }
 };
 O.sol=(c,b,q,t)=>{
  if(q.fase==='carga'&&!q.fim){const k=q.carga,y=b.y-86-k*54;c.save();c.globalAlpha=.35+.65*k;poe(c,solzinho(),t/110,b.x,y,{esc:1.4+k*2.4});if(sobra()&&k>.4)for(let i=0;i<8;i++){const a=i*TAU/8+t*.002,d=30+k*36;box(c,b.x+cos(a)*d-2,y+sin(a)*d-2,5,5,i%2?'#ffffff':'#ffdb60')}c.restore()}
  if(q.fase==='clarao'&&!q.fim){const m=q.ms/620,K=g.MXCamera,V=g.MXView;if(K&&V){const forte=g.MXWorld?.cfg?.flash!==false&&!parado();c.save();c.globalAlpha=(forte?.72:.3)*(1-m)**2;c.fillStyle='#fff3b8';c.fillRect(K.x-4,K.y-4,V.w/K.z+8,V.h/K.z+8);c.restore()}c.save();c.globalAlpha=1-m;for(let i=0;i<20;i++){const a=i*TAU/20+.1,d=60+m*520;for(let j=0;j<5;j++)box(c,b.x+cos(a)*(d+j*13)-5,b.y-10+sin(a)*(d+j*13)*.8-4,11-j,8-j,j<2?'#ffffff':'#ffc23e')}c.restore()}
 };
 O.selos=(c,b,q,t)=>{if(q.rugiu||q.fim)return;const k=q.carga,y=b.y-104;c.save();const w=70;box(c,b.x-w/2-3,y-3,w+6,13,'#2a1220');box(c,b.x-w/2,y,w,7,'#5b3220');box(c,b.x-w/2,y,R(w*k/2)*2,7,pisca(k,t)?'#ffffff':'#ff9a2e');box(c,b.x-w/2,y,R(w*k/2)*2,2,'#ffe27a');q.selos.forEach((o,i)=>{const x=b.x+(i-(q.selos.length-1)/2)*18;box(c,x-6,y-17,12,10,'#2a1220');box(c,x-4,y-15,8,6,o.em?'#fff1a8':'#7a4a26')});c.restore();if(sobra())for(let i=0;i<6;i++){const u=(t*.0012+i/6)%1,a=i*1.7;c.globalAlpha=u*k;box(c,b.x+cos(a)*70*(1-u),b.y-30+sin(a)*50*(1-u),6,2,'#ffdb60')}c.globalAlpha=1};
 function over(c,t=performance.now()){
  const b=typeof petBoss!=='undefined'?petBoss:null,s=b&&M.estado(b);if(!s||b.dead||b.tamed||b.hp<=0)return;const q=M.atual(b);if(q)O[q.golpe]?.(c,b,q,t);
  if(sobra())for(const o of s.graos){if(o.ms<0)continue;const k=o.ms/o.dur;c.globalAlpha=1-k*k;box(c,o.x+o.dx*k,o.y+o.dy*k-sin(PI*k)*o.h*.6,o.s,o.s,o.c)}c.globalAlpha=1;
  if(q?.tonto&&g.MXBodyFx&&!(b._rvBroken>g.MXWorld?.elapsed))g.MXBodyFx.tonto({x:b.x,y:b.y-10,radius:46},c,t);
 }
 /* Nome do golpe e a dica de como escapar, no alto da tela. */
 function hud(c,b,x,y){
  const q=M.atual(b);if(!q)return;const abre=!!q.fim,cor=abre?'#8ceabd':q.color,k=abre?1-u01((q.time-q.last)/(q.fim-q.last)):u01(q.barra);
  const nome=abre?(q.tonto?'FERA TONTA  +25%':'CONTRA-ATAQUE  +25%'):q.name.toUpperCase();
  c.save();c.translate(R(x),R(y));c.textAlign='center';c.textBaseline='middle';c.font=globalThis.VigilCanvas?.letra?.(c,11)||'11px monospace';let w=c.measureText(nome).width/2;c.font=globalThis.VigilCanvas?.letra?.(c,9)||'9px monospace';if(!abre)w=max(w,c.measureText(q.dica).width/2);w=R(w)+14;const h=abre?18:31;
  box(c,-w,0,w*2,h,'#090e20f0');box(c,-w,h-2,w*2,2,'#22305a');box(c,-w,h-2,w*2*k,2,cor);for(const i of [-1,1]){box(c,i*w-2,-1,4,4,cor);box(c,i*w-2,h-3,4,4,cor)}
  c.font=globalThis.VigilCanvas?.letra?.(c,11)||'11px monospace';c.fillStyle=abre?cor:'#fff5df';c.fillText(nome,0,9);if(!abre){c.font=globalThis.VigilCanvas?.letra?.(c,9)||'9px monospace';c.fillStyle='#a9c8ff';c.fillText(q.dica,0,21)}c.restore();
 }
 Object.assign(M,{under,ents,over,hud});
})(globalThis);
