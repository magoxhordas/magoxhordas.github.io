// Desenho da horta do acampamento: terra arada e as cinco culturas.
// Tudo na grade do cenário, em que um pixel de arte vale dois de mundo. Cada planta é
// pintada uma vez por fase, variação e inclinação, e depois só copiada.
(function(g){
 'use strict';
 const {round:R,sin,sqrt,abs,max,min}=Math;
 const LARG=34,ALT=34,CX=17,BASE=29,DOBRA=3;
 const SOLO={w:34,h:22,x:4,y:3};
 // Linha da raiz de cada fileira, a partir do canto do canteiro.
 const FILEIRAS=[8,15,22];
 const ink='#150f1f';
 const verde=['#123738','#1d6049','#3a9257','#79c768','#c8ef8c'];
 const ouro=['#6d3a22','#a8652a','#dd9a36','#ffcf5e','#fff2b4'];

 function tela(w,h){
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
   return [cv,c];
 }
 // Sorteio próprio e fixo: a mesma célula tem sempre a mesma cara.
 const acaso=n=>{const v=sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)};

 // ── Terra ────────────────────────────────────────────────────────
 const TERRA={
   seca:{vale:'#25161d',sombra:'#3b2327',corpo:'#5a3630',crista:'#7a4c38',luz:'#a56c48'},
   molhada:{vale:'#15121f',sombra:'#241a24',corpo:'#38262b',crista:'#4b3335',luz:'#6b4c48'}
 };
 const solos={};
 function solo(molhada,v){
   const chave=(molhada?'m':'s')+v;
   if(solos[chave])return solos[chave];
   const [cv,c]=tela(SOLO.w,SOLO.h),p=molhada?TERRA.molhada:TERRA.seca;
   const r=(x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(x,y,w,h)};
   r(0,0,SOLO.w,SOLO.h,p.vale);
   for(let f=0;f<3;f++){
     const y=1+7*f;
     for(let x=1;x<SOLO.w-1;x++){
       const ponta=x<3||x>SOLO.w-4?1:0,n=acaso(x*3+f*97+v*431);
       const topo=y+ponta+(n>.72?1:0);
       r(x,topo,1,5-ponta,p.corpo);
       r(x,topo,1,2,p.crista);
       if(n<.62)r(x,topo,1,1,p.luz);
       r(x,y+5,1,1,p.sombra);
     }
     // Torrões soltos quebram a linha reta do arado.
     for(let i=0;i<5;i++){
       const x=2+Math.floor(acaso(i*17+f*53+v*71)*(SOLO.w-5)),n=acaso(i*29+f*13+v*7);
       r(x,y+3+(n>.5?1:0),2,1,n>.5?p.sombra:p.luz);
       if(n>.7)r(x+1,y+6,1,1,p.corpo);
     }
   }
   if(molhada)for(let i=0;i<9;i++){
     const x=2+Math.floor(acaso(i*41+v*19)*(SOLO.w-7));
     r(x,7+7*(i%3)-(i%2),2+i%3,1,i%3?'#2f4a63':'#4d7d94');
   }
   return solos[chave]=cv;
 }

 // ── Plantas ──────────────────────────────────────────────────────
 // r(x,y,w,h,cor): x a partir do caule, y negativo para cima da terra.
 function broto(r,a,b,v){
   r(-3,-1,6,1,'#7a4c38');r(-2,-2,4,1,'#8d5b40');
   r(0,-5,1,4,verde[2]);
   r(-2,-6,2,1,a);r(-3,-7,2,1,b);
   r(1,-5-v%2,2,1,a);r(2,-6-v%2,2,1,b);
 }
 // Três hastes por muda, sempre a quatro pixels uma da outra: lado a lado, as mudas
 // formam uma fileira contínua em que cada espiga ainda se lê sozinha.
 function trigo(r,e,v){
   if(e===0){broto(r,verde[3],verde[4],v);return}
   if(e<3){
     const base=e===1?5:10;
     [-4,0,4].forEach((x,i)=>{
       const h=base+[0,2,1][(i+v)%3];
       r(x,-h,1,h,verde[2]);r(x,-h,1,e+1,verde[4]);r(x,-2,1,2,verde[1]);
       // Duas folhas abertas em alturas diferentes.
       r(x-1,-h+e+2,1,e+1,verde[3]);if(e===2){r(x-2,-h+3,1,2,verde[3]);r(x+1,-h+6,1,3,verde[1])}
     });return;
   }
   const madura=e===4;
   const haste=madura?ouro[1]:'#5f9a4a',pe=madura?ouro[0]:verde[1],folha=madura?ouro[2]:verde[3];
   const [escuro,medio,claro,brilho]=madura?ouro.slice(1):['#4f8446','#8db552','#c3d364','#eef0a0'];
   // Palha ao fundo: junta as mudas numa fileira só e tira o preto entre as espigas.
   const palha=madura?['#4a2519','#8a4c25','#b06a2b']:['#1b4436','#356f42','#53904a'];
   for(let x=-6;x<6;x++){
     const alto=(madura?12:9)+R(acaso(x*5+v*37)*2);
     r(x,-alto,1,alto,palha[1]);r(x,-alto,1,2,palha[2]);r(x,-4,1,4,palha[0]);
   }
   [-4,0,4].forEach((x,i)=>{
     const h=(madura?15:12)+[0,2,1][(i+v)%3],s=(i+v)%2?1:-1;
     r(x,-h+6,1,h-6,haste);r(x,-2,1,2,pe);
     r(x+s,-6,1,2,folha);
     // Espiga trançada: os grãos saem alternados dos dois lados do miolo.
     r(x,-h,1,7,medio);r(x,-h,1,2,claro);r(x,-h+4,1,1,claro);
     for(const k of [1,3,5])r(x-1,-h+k,1,1,k===1?brilho:claro);
     for(const k of [2,4,6])r(x+1,-h+k,1,1,escuro);
     if(!madura)return;
     // Barbas finas no alto, abertas para o lado em que a espiga pende.
     r(x,-h-2,1,2,claro);r(x+s,-h-1,1,1,medio);r(x+2*s,-h-2,1,1,claro);
   });
 }
 // Folhagem cheia: silhueta redonda, sombra embaixo e folhas claras em cima.
 function moita(r,cx,cy,a,b,v){
   for(let j=-b;j<=b;j++){
     const u=R(a*sqrt(max(0,1-j*j/(b*b+.6))));
     for(let i=-u;i<=u;i++){
       const n=acaso((i+9)*7+(j+9)*31+v*57),alto=-j-i*.45;
       const tom=n>.83?0:alto>b*.35?(n>.45?3:2):alto>-b*.4?(n>.55?2:1):(n>.7?1:0);
       r(cx+i,cy+j,1,1,verde[tom]);
     }
   }
 }
 function folhinha(r,x,y,s,a,b){r(x,y,2*s<0?2:2,1,a);r(x+(s>0?1:0),y-1,1,1,b)}
 // Tomateiro preso a uma estaca: arbusto largo, e não um cone.
 function tomate(r,e,v){
   if(e===0){broto(r,verde[3],verde[4],v);return}
   const h=[0,8,12,15,16][e];
   if(e>1){r(0,-h-2,2,h+2,'#63392f');r(0,-h-2,1,h+2,'#b07a4c');r(0,-h-2,2,1,'#dca86c')}
   else r(0,-h+3,1,h-3,verde[1]);
   if(e===1){
     for(const [x,y,s] of [[-3,-3,-1],[1,-4,1],[-3,-6,-1],[1,-7,1]])folhinha(r,x,y,s,verde[2],verde[4]);
     r(-1,-9,3,1,verde[3]);r(0,-10,1,1,verde[4]);return;
   }
   if(e===2){moita(r,-2,-4,3,3,v);moita(r,3,-5,3,3,v+1);moita(r,0,-8,4,3,v+3)}
   else{moita(r,-4,-4,3,3,v);moita(r,4,-5,3,4,v+2);moita(r,-3,-9,4,4,v+5);moita(r,3,-11,4,3,v+8);r(-1,-h-1,3,1,'#f0d9a8')}
   const fruto=(x,y,cor)=>{
     r(x+1,y,2,4,cor[1]);r(x,y+1,4,2,cor[1]);
     r(x+1,y+3,2,1,cor[0]);r(x+3,y+2,1,1,cor[0]);r(x+1,y+1,1,1,cor[3]);r(x+2,y,1,1,cor[2]);
     r(x+1,y-1,2,1,verde[4]);
   };
   if(e===3){
     for(const [x,y] of [[-5,-9],[5,-9],[2,-13]]){r(x-1,y,3,1,'#ffd75e');r(x,y-1,1,3,'#ffe99a');r(x,y,1,1,'#d8852f')}
     fruto(-2,-6,['#2f6b3c','#79b04c','#aed867','#e4f7a4']);fruto(3,-5,['#2f6b3c','#79b04c','#aed867','#e4f7a4']);
   }
   if(e===4){
     const vermelho=['#7e1730','#dc2f33','#ff6a4a','#ffe0c0'];
     const pontos=v%2?[[-7,-6],[-1,-5],[4,-7],[-4,-12],[2,-13]]:[[-6,-5],[0,-7],[5,-5],[-5,-11],[2,-13]];
     for(const [x,y] of pontos)fruto(x,y,vermelho);
   }
 }
 // Folha pontuda que sai do pé e cai para o lado, com a nervura clara.
 function lanca(r,dx,dy,cores){
   const n=max(abs(dx),dy);
   for(let i=0;i<=n;i++){
     const u=i/n,x=R(dx*u),y=-1-R(dy*sin(u*1.75));
     const gorda=u>.15&&u<.8;
     r(x,y,gorda?2:1,gorda?2:1,cores[u>.72?2:1]);
     if(gorda)r(x,y+1,2,1,cores[0]);
     if(i%2===0&&gorda)r(x,y,1,1,cores[3]);
   }
 }
 function erva(r,e,v){
   const c=['#15634f','#2aa06a','#5fe09a','#c4ffb4'];
   if(e===0){broto(r,c[1],c[3],v);return}
   const t=[0,.7,.82,.92,1][e];
   for(const [x,y] of [[-8,4],[8,4],[-6,8],[6,8],[-2,10],[3,10]].slice(0,e===1?4:6))lanca(r,R(x*t)||1,R(y*t),c);
   r(0,-R(6*t),1,R(6*t),c[1]);
   if(e<3)return;
   // Botões na fase anterior, flores abertas na colheita.
   for(const [x,y] of v%2?[[-5,-9],[1,-12],[6,-8]]:[[-6,-8],[-1,-12],[5,-9]]){
     r(x,y+1,1,4,c[0]);
     if(e===3){r(x,y,1,2,'#d9ffd0');continue}
     r(x-1,y,3,1,'#ffd9f2');r(x,y-1,1,3,'#fff6ff');r(x,y,1,1,'#ffc84e');
   }
 }
 function cogumelo(r,e,v){
   const roxo=['#40227c','#7a49d6','#b48bff','#f3e2ff'],pe=['#a98299','#f3d2c4','#fff2e2'];
   const chapeu=(x,h,a)=>{
     // a: meia largura do chapéu
     const w=max(1,R(a*.22)),alto=max(2,R(a*.95));
     r(x-w,-h,2*w+1,h,pe[1]);r(x-w,-h,1,h,pe[2]);r(x+w,-h,1,h,pe[0]);
     r(x-a+1,-h,2*a-1,1,roxo[0]);
     for(let j=0;j<alto;j++){
       const u=R(a*sqrt(1-(j/alto)**2));
       r(x-u,-h-1-j,2*u+1,1,roxo[1]);
       r(x+R(u*.4),-h-1-j,u-R(u*.4)+1,1,j?roxo[1]:roxo[0]);
       if(j)r(x-u+(j<alto-1?1:0),-h-1-j,max(1,R(u*.7)),1,roxo[2]);
     }
     if(a<3)return;
     r(x-R(a*.4),-h-alto+1,2,1,roxo[3]);
     const luz=e===4?'#9ff6ff':'#d7bbff';
     r(x+1,-h-R(alto*.6),2,1,luz);r(x-a+1,-h-2,1,1,luz);r(x+a-2,-h-2,1,1,luz);
   };
   if(e===0){
     r(-3,-1,6,1,'#7a4c38');
     for(const [x,y] of [[-4,-2],[-1,-3],[2,-2],[4,-3]]){r(x,y,1,-y,pe[1]);r(x,y,1,1,pe[2])}
     return;
   }
   if(e===1){chapeu(-3,2,1);chapeu(2,3,1+v%2);return}
   if(e===2){chapeu(4,3,2);chapeu(-1,4,3);return}
   if(e===3){chapeu(-5,3,2);chapeu(5,3,3);chapeu(0,6,4);return}
   if(v%2){chapeu(6,4,3);chapeu(-6,3,3);chapeu(0,8,6)}
   else{chapeu(-6,5,3);chapeu(6,3,3);chapeu(0,8,6)}
 }
 function raiz(r,e,v){
   const talo='#b3224f',veia='#ff5f83',folha=['#12393a','#1f5f4c','#398a55','#7fc06a'];
   if(e===0){broto(r,'#b3224f','#ff8fa6',v);return}
   const pa=(x,h,s,a)=>{
     // Talo vermelho e uma folha larga que abre no alto.
     for(let i=0;i<h;i++)r(R(x*(.3+.7*i/h)),-1-i,1,1,talo);
     const n=R(a*2.2);
     for(let j=0;j<n;j++){
       const u=max(0,R(a*sin((j+.8)/n*Math.PI*.92)/1.6)),y=-h-j+1;
       r(x-u,y,2*u+1,1,folha[1]);r(s<0?x-u:x+1,y,max(1,u),1,folha[2]);
       if(u)r(x-u,y,1,1,folha[s<0?3:0]);
       r(x,y,1,1,j%3===2?veia:talo);
     }
     if(e===4)r(x,-h-n+1,1,1,veia);
   };
   if(e===1){pa(-2,4,-1,2);pa(2,5,1,2);return}
   if(e===2){pa(-4,3,-1,2);pa(4,3,1,2);pa(0,5,-1,3);return}
   pa(-6,e,-1,3);pa(6,e,1,3);pa(-2,e+3,-1,3);pa(3,e+4,1,3);
   // O ombro da raiz aponta para fora da terra quando está perto da colheita.
   const a=e===4?4:3;
   r(-a+1,-a,2*a-1,1,'#d22b74');r(-a,-a+1,2*a+1,a-1,'#a3195b');
   r(-a+1,-a+1,2,1,'#ffa1cd');r(-a+1,-1,2*a-1,1,'#6f1145');r(a-1,-a+1,1,a-1,'#7e144c');
   if(e===4)r(-1,-a+1,1,2,'#ff5fa5');
 }
 // Quantas mudas cabem em cada fileira e quais fileiras a cultura ocupa. `continua` liga
 // uma muda na outra, sem contorno entre elas.
 const CULTURAS={
   semente_trigo:{pintar:trigo,fileiras:[0,1,2],passos:[-12,0,12],continua:true,vento:2.4,brilho:'#fff2b4'},
   semente_tomate:{pintar:tomate,fileiras:[0,2],passos:[-11,0,11],vento:1.1,brilho:'#ffe0c0'},
   semente_erva:{pintar:erva,fileiras:[0,2],passos:[-10,0,10],vento:1.6,brilho:'#eaffd8'},
   semente_cogumelo_lua:{pintar:cogumelo,fileiras:[0,2],passos:[-10,1,11],vento:0,brilho:'#9ff6ff'},
   semente_raiz_sangue:{pintar:raiz,fileiras:[0,2],passos:[-10,0,10],vento:1.2,brilho:'#ff9fbb'}
 };
 const ALTURA=[7,11,15,19,21],prontas={};
 function muda(semente,fase,v,dobra){
   const chave=semente+fase+v+':'+dobra;
   if(prontas[chave])return prontas[chave];
   const [reta,a]=tela(LARG,ALT);
   CULTURAS[semente].pintar((x,y,w,h,cor)=>{a.fillStyle=cor;a.fillRect(CX+x,BASE+y,w,h)},fase,v);
   // Inclina linha por linha: o pé fica parado e a ponta vai mais longe.
   let corpo=reta;
   if(dobra){
     const [torta,b]=tela(LARG,ALT);
     for(let y=0;y<ALT;y++){
       const alto=max(0,BASE-y)/ALTURA[fase];
       b.drawImage(reta,0,y,LARG,1,R(dobra*min(1.2,alto)**1.5),y,LARG,1);
     }
     corpo=torta;
   }
   const [contorno,b]=tela(LARG,ALT);
   const junta=CULTURAS[semente].continua&&fase>2;
   b.drawImage(corpo,0,0);b.globalCompositeOperation='source-in';
   b.fillStyle=junta?(fase===4?'#63331e':'#1b4436'):ink;b.fillRect(0,0,LARG,ALT);
   const [cv,c]=tela(LARG,ALT);
   const largo=[4,6,7,9,9][fase];
   c.fillStyle='#0c08128c';c.fillRect(CX-largo,BASE-1,2*largo+1,1);c.fillRect(CX-largo+1,BASE,2*largo-1,1);
   const lados=junta?[[0,-1]]:[[-1,0],[1,0],[0,-1],[0,1]];
   for(const [x,y] of lados)c.drawImage(contorno,x,y);
   c.drawImage(corpo,0,0);
   return prontas[chave]=cv;
 }
 // Fase pela onda: plantada, brotando, jovem, quase pronta e pronta.
 function faseDe(cell){
   if(cell.state==='ready')return 4;
   if(cell.state!=='watered')return 0;
   const u=cell.wavesToGrow>0?(cell.wavesWatered||0)/cell.wavesToGrow:0;
   return u<.34?1:u<.75?2:3;
 }
 const culturaDe=s=>Object.hasOwn(CULTURAS,s)?s:'semente_erva';
 g.CampCropArt=Object.freeze({LARG,ALT,CX,BASE,DOBRA,SOLO,FILEIRAS,CULTURAS,solo,muda,faseDe,culturaDe,acaso});
})(globalThis);
