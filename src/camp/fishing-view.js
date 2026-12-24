// Desenhos da pescaria: água, coluna de captura, vara, boia e respingos.
// Nada aqui decide regra: recebe o estado e pinta em pixels inteiros.
(function(g){
 'use strict';
 const R=Math.round,{sin,cos,PI,abs,floor,max,min}=Math;
 const TINTA='#03060c';
 // Cinco faixas de água, da superfície ao fundo; céu, morro e brilho de cada lugar.
 const AGUA={
   rio:{faixas:['#4fb0c8','#358aad','#27678e','#1c4a70','#143353'],ceu:['#2b3c66','#a8688a','#ffb27c'],morro:'#33426a',luz:'#dffaff',astro:'#ffe9b0',planta:['#1d6a57','#3fa577'],pedra:['#2c3a55','#4d6188','#7f97bd']},
   lago:{faixas:['#4793cf','#3272b0','#25568d','#1a3e6b','#122a4c'],ceu:['#1c2149','#6b4a86','#f2a08c'],morro:'#2c2f5e',luz:'#d6f5ff',astro:'#fff4bc',planta:['#1b5a52','#37916e'],pedra:['#26324f','#435882','#7288b3']},
   abismo:{faixas:['#7a4fb0','#563686','#3d2566','#281748','#180d2e'],ceu:['#150d28','#4d2262','#c75a92'],morro:'#2c1746',luz:'#e6c9ff',astro:'#ff9ac6',planta:['#4a1f6b','#9a4fc4'],pedra:['#1f1236','#3e2563','#6d48a0']},
   noite:{faixas:['#3f63ad','#2d4a8a','#20376c','#16274f','#0e1a38'],ceu:['#0d1230','#26305f','#5f78b4'],morro:'#1a2248',luz:'#cfe0ff',astro:'#f2f6ff',planta:['#17405a','#2c7a8c'],pedra:['#1a2340','#33446e','#5f76a6']}
 };
 const parado=()=>!!g.MXWorld?.cfg?.motion;
 const acaso=n=>{const s=sin(n*127.1+311.7)*43758.5453;return s-floor(s)};
 const fundos={};
 function papel(w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv}
 // Faixas chapadas com uma linha pontilhada na troca: profundidade sem degradê.
 function mergulho(c,x,y,w,h,tons){
   const passo=h/tons.length;
   tons.forEach((t,i)=>{c.fillStyle=t;c.fillRect(x,y+R(i*passo),w,h-R(i*passo))});
   tons.forEach((t,i)=>{
     if(!i)return;const v=y+R(i*passo);
     for(let u=0;u<w;u++){c.fillStyle=t;if(u%2)c.fillRect(x+u,v-1,1,1);if(u%4===0)c.fillRect(x+u,v-3,1,1)}
   });
 }
 function pedras(c,x,y,w,tons,semente){
   for(let u=x-2,i=0;u<x+w;i++){
     const l=5+floor(acaso(semente+i)*9),a=3+floor(acaso(semente+i*3.1)*6);
     for(let j=0;j<a;j++){
       const e=j<1?2:j<2?1:0;
       c.fillStyle=tons[j<1?2:j<a-1?1:0];c.fillRect(max(x,u+e),y-a+j,min(x+w,u+l-e)-max(x,u+e),1);
     }
     u+=l-1;
   }
 }

 /* ── Cartão de cada água: céu, morro, superfície e quem mora embaixo ── */
 const NIVEL=13;
 function vista(lugar,w,h){
   const chave='v'+lugar+w+'x'+h;if(fundos[chave])return fundos[chave];
   const cv=papel(w,h),c=cv.getContext('2d'),a=AGUA[lugar];
   a.ceu.forEach((t,i)=>{c.fillStyle=t;c.fillRect(0,R(i*NIVEL/3),w,NIVEL)});
   for(let i=0;i<9;i++){c.fillStyle=a.luz;c.globalAlpha=.6;c.fillRect(floor(acaso(i+3)*w),floor(acaso(i*7)*6),1,1)}
   c.globalAlpha=1;
   const sx=R(w*.72);c.fillStyle=a.astro;c.fillRect(sx-2,3,5,7);c.fillRect(sx-3,4,7,5);
   if(lugar==='noite'){c.fillStyle=a.ceu[1];c.fillRect(sx,2,4,5)}
   c.fillStyle=a.morro;
   for(let x=0;x<w;x++){const y=R(5+3*sin(x*.11+lugar.length)+2*sin(x*.31));c.fillRect(x,NIVEL-max(1,8-y),1,9)}
   mergulho(c,0,NIVEL,w,h-NIVEL,a.faixas);
   c.fillStyle=a.luz;c.fillRect(0,NIVEL,w,1);
   pedras(c,0,h,w,a.pedra,lugar.length*13);
   return fundos[chave]=cv;
 }
 function algas(c,a,x,base,alt,t,fase){
   for(let j=0;j<alt;j++){
     const d=R(sin(t*.0016+fase+j*.35)*j*.12);
     c.fillStyle=a.planta[j%4===3?1:0];c.fillRect(x+d,base-j,2,1);
     if(j%4===2){c.fillStyle=a.planta[1];c.fillRect(x+d+(j%8===2?2:-1),base-j,1,1)}
   }
 }
 function cartao(cv,lugar,especies,t){
   const w=cv.width,h=cv.height,c=cv.getContext('2d'),a=AGUA[lugar];
   if(parado())t=0;
   c.imageSmoothingEnabled=false;c.drawImage(vista(lugar,w,h),0,0);
   for(let i=0;i<3;i++)algas(c,a,R(w*(.12+i*.37)),h-3,9+i*3,t,i*2);
   const faixa=h-NIVEL;
   // Todos no mesmo passo e em fila: um peixe nunca cobre o outro.
   const volta=max(w+g.CampFishArt.LARG+12,especies.length*46),vira=lugar==='lago'||lugar==='noite';
   especies.forEach((e,i)=>{
     const v=.014*t+i*volta/especies.length;
     const p=((v%volta)+volta)%volta-g.CampFishArt.LARG/2-6,x=vira?w-p:p;
     const y=NIVEL+faixa*(especies.length<2?.5:.36+.34*((i*2)%especies.length)/(especies.length-1))+sin(t*.0012+i)*1.5;
     c.globalAlpha=e.visto?1:.5;
     g.CampFishArt.desenhar(c,e.id,x,y,{vira,quadro:floor(t/150)+i,sombra:e.visto?'':TINTA});
   });
   c.globalAlpha=.55;c.fillStyle=a.luz;
   for(let i=0;i<7;i++)c.fillRect(R((i*w/6+t*.006+i*i*5)%(w+10))-8,NIVEL+1+(i*5)%4,4+i%3*3,1);
   c.globalAlpha=1;
 }

 /* ── Coluna de captura ── */
 const COL={w:78,agua:62};
 function poco(lugar,h){
   const chave='p'+lugar+h;if(fundos[chave])return fundos[chave];
   const cv=papel(COL.agua,h),c=cv.getContext('2d'),a=AGUA[lugar];
   mergulho(c,0,0,COL.agua,h,a.faixas);
   // Feixes de luz entrando pela superfície.
   c.fillStyle=a.luz;
   for(const [x,l,k] of [[8,7,.5],[26,4,.62],[41,9,.44]])for(let y=0;y<h*k;y++){c.globalAlpha=.13*(1-y/(h*k));c.fillRect(x+floor(y*.22),y,l,1)}
   c.globalAlpha=1;
   pedras(c,0,h,COL.agua,a.pedra,lugar.length*7);
   for(const [lado,y,n] of [[0,.34,5],[1,.58,7],[0,.8,6]])for(let j=-n;j<=n;j++){
     const l=R((n-abs(j))*.8);if(l<1)continue;const v=R(h*y)+j;
     c.fillStyle=a.pedra[j<0?1:0];c.fillRect(lado?COL.agua-l:0,v,l,1);
     c.fillStyle=a.pedra[2];if(j<0)c.fillRect(lado?COL.agua-l:l-1,v,1,1);
   }
   return fundos[chave]=cv;
 }
 // mg: {fishY,barY,barH,progress,pressing}; alt: altura da régua usada nas regras.
 function coluna(cv,mg,peixe,dentro,t,lugar,alt){
   const c=cv.getContext('2d'),H=cv.height,k=H/alt,a=AGUA[lugar]||AGUA.lago,L=COL.agua,tt=parado()?0:t;
   c.imageSmoothingEnabled=false;c.clearRect(0,0,COL.w,H);
   c.drawImage(poco(lugar in AGUA?lugar:'lago',H),0,0);
   algas(c,a,6,H-4,16,tt,0);algas(c,a,12,H-4,10,tt,2);algas(c,a,L-12,H-4,20,tt,1);
   for(let i=0;i<9;i++){
     const y=H-((i*53+tt*(.014+.004*(i%3)))%(H+6)),x=R(5+(i*23)%(L-10)+sin(tt*.002+i)*2);
     c.globalAlpha=.55;c.fillStyle=a.luz;
     if(i%3){c.fillRect(x,R(y),1,1)}else{c.fillRect(x,R(y)-1,2,1);c.fillRect(x,R(y)+2,2,1);c.fillRect(x-1,R(y),1,2);c.fillRect(x+2,R(y),1,2)}
   }
   c.globalAlpha=1;

   // Faixa de captura: cantoneiras de metal e um véu claro por dentro.
   const y0=R((mg.barY-mg.barH/2)*k),y1=R((mg.barY+mg.barH/2)*k),cor=dentro?'#b6ff9a':'#ffd27a',cheia=dentro?'#5fd47a':'#d98a3a';
   c.globalAlpha=dentro?.34:.2;c.fillStyle=cheia;c.fillRect(2,y0,L-4,y1-y0);
   c.globalAlpha=dentro?.3:.16;c.fillStyle=cor;
   for(let y=y0+2+((R(tt*.012)%6)+6)%6;y<y1-2;y+=6)for(let x=4+(y%12?0:3);x<L-4;x+=6)c.fillRect(x,mg.pressing?y1-(y-y0):y,2,1);
   c.globalAlpha=1;
   for(const [y,s] of [[y0,1],[y1-1,-1]]){
     c.fillStyle=TINTA;c.fillRect(1,y-s,L-2,1);c.fillStyle=cheia;c.fillRect(2,y,L-4,1);
     c.fillStyle=cor;c.fillRect(2,y,9,1);c.fillRect(L-11,y,9,1);
     c.fillRect(2,s>0?y:y-5,2,6);c.fillRect(L-4,s>0?y:y-5,2,6);
   }

   // Linha esticada até a boca do peixe.
   const fx=R(L/2+sin(t*.0017)*6),fy=R(mg.fishY*k),vira=cos(t*.0017)<0,boca=fx+(vira?-16:16);
   c.fillStyle=dentro?'#ffffff':'#ffb9a0';
   for(let y=0;y<fy+1;y++)c.fillRect(R(L/2+(boca-L/2)*(y/max(1,fy))+(dentro?0:sin(y*.3+t*.03)*1.2)),y,1,1);
   g.CampFishArt.desenhar(c,peixe.id,fx,fy,{vira,quadro:floor(t/(dentro?70:120))});

   // Superfície ondulada e moldura.
   for(let x=0;x<L;x++){const y=R(1.5+sin(x*.35+tt*.004));c.fillStyle=a.luz;c.fillRect(x,y,1,1);c.fillStyle=a.ceu[1];c.fillRect(x,0,1,y)}
   moldura(c,0,0,L,H);

   // Medidor ao lado: cada dente aceso é um pedaço da captura.
   const gx=L+4,gl=COL.w-gx,n=floor((H-8)/6),acesos=mg.progress>=1?n:floor(mg.progress*n+.001);
   c.fillStyle=TINTA;c.fillRect(gx,0,gl,H);c.fillStyle='#2b3e63';c.fillRect(gx+1,1,gl-2,H-2);c.fillStyle='#070c18';c.fillRect(gx+2,2,gl-4,H-4);
   const base=H-4-floor((H-8-n*6)/2);
   for(let i=0;i<n;i++){
     const y=base-(i+1)*6+1,f=i/n,on=i<acesos,tom=f<.34?['#8c2340','#cf4a62','#ffa0b0']:f<.67?['#a57527','#d9ad52','#fbe7a6']:['#33704f','#5fd47a','#d4ffc4'];
     c.fillStyle=on?tom[1]:'#16223a';c.fillRect(gx+3,y,gl-6,5);
     if(on){c.fillStyle=tom[2];c.fillRect(gx+3,y,gl-6,1);c.fillStyle=tom[0];c.fillRect(gx+3,y+4,gl-6,1)}
   }
 }
 function moldura(c,x,y,w,h){
   for(const [i,t] of [[0,TINTA],[1,'#6f8fc0'],[2,'#1a2843']]){
     c.fillStyle=t;c.fillRect(x+i,y+i,w-2*i,1);c.fillRect(x+i,y+h-1-i,w-2*i,1);c.fillRect(x+i,y+i,1,h-2*i);c.fillRect(x+w-1-i,y+i,1,h-2*i);
   }
   for(const [u,v] of [[0,0],[w-1,0],[0,h-1],[w-1,h-1]])c.clearRect(x+u,y+v,1,1);
 }

 /* ── Cena do píer: tudo preso à grade de 2 pixels do cenário ── */
 const P=2,g2=v=>R(v/P)*P;
 const ponto=(c,x,y,cor,n=1,m=n)=>{c.fillStyle=cor;c.fillRect(g2(x),g2(y),n*P,m*P)};
 function curva(c,x,y,mx,my,u,v,cor,n=1){
   const passos=max(2,R((abs(u-x)+abs(v-y))/P));
   for(let i=0;i<=passos;i++){const k=i/passos,q=1-k;ponto(c,q*q*x+2*q*k*mx+k*k*u,q*q*y+2*q*k*my+k*k*v,cor,n)}
 }
 function vara(c,base,ponta,verga){
   const mx=(base.x+ponta.x)/2,my=(base.y+ponta.y)/2-6+verga;
   curva(c,base.x,base.y+2,mx,my+2,ponta.x,ponta.y+verga+2,TINTA,1);
   curva(c,base.x,base.y-2,mx,my-2,ponta.x,ponta.y+verga,'#c3946c',1);
   curva(c,base.x,base.y,mx,my,ponta.x,ponta.y+verga,'#936645',1);
   ponto(c,base.x-3,base.y-2,TINTA,4,4);ponto(c,base.x-1,base.y,'#8fadcc',2,2);
   return {x:ponta.x,y:ponta.y+verga};
 }
 function fio(c,a,b,folga){curva(c,a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2+folga,b.x,b.y,'#d2e6fa',1)}
 const BOIA=['...kk...','...yy...','..kyyk..','.krRrrk.','krRrrrrk','krrrrrrk','kwwwwwsk','kwwwwssk','.kwwssk.','..kkkk..'];
 const BCOR={k:TINTA,y:'#fbe7a6',r:'#cf4a62',R:'#ffa0b0',w:'#eaf6ff',s:'#9fb0c6'};
 function boia(c,x,y,afunda){
   const corte=BOIA.length-floor(afunda/P);
   BOIA.forEach((l,j)=>{if(j>=corte)return;for(let i=0;i<8;i++)if(l[i]!=='.')ponto(c,x+(i-4)*P,y+(j-7)*P+afunda,BCOR[l[i]])});
 }
 function ondas(c,x,y,t,n,forca=1){
   for(let i=0;i<n;i++){
     const k=((t*.0006*forca)+i/n)%1,rx=8+k*34,ry=2+k*9;
     c.globalAlpha=(1-k)*.75;
     for(let a=0;a<44;a++){if((a+i)%5===0)continue;const f=a/44*2*PI;ponto(c,x+cos(f)*rx,y+sin(f)*ry,a<22?'#8fd0ee':'#d6f5ff')}
   }
   c.globalAlpha=1;
 }
 function respingo(c,x,y,t,n=9){
   for(let i=0;i<n;i++){
     const k=((t*.0021)+i/n)%1,l=i%2?1:-1;
     c.globalAlpha=1-k;ponto(c,x+l*(4+i*3.4)*k,y-sin(k*PI)*(14+i*2.6),i%3?'#8fd0ee':'#ffffff',i%4===0?2:1);
   }
   c.globalAlpha=1;
 }
 const AVISO=['.kkkk.','kyYYyk','kyYYyk','kyYYyk','kyYYyk','.kyyk.','.kyyk.','..kk..','.kyyk.','.kyyk.','..kk..'];
 function aviso(c,x,y){AVISO.forEach((l,j)=>{for(let i=0;i<6;i++){const s=l[i];if(s!=='.')ponto(c,x+(i-3)*P,y+j*P,s==='k'?TINTA:s==='Y'?'#fff6c8':'#ffc23d')}})}
 // Salto do peixe da água até as mãos: k vai de 0 a 1.
 function salto(c,id,de,ate,k,t){
   const x=de.x+(ate.x-de.x)*k,y=de.y+(ate.y-de.y)*k-sin(k*PI)*90;
   for(let i=1;i<7;i++){
     const q=k-i*.06;if(q<=0)continue;
     c.globalAlpha=(1-q)*.8;ponto(c,de.x+(ate.x-de.x)*q+((i%2)*8-4),de.y+(ate.y-de.y)*q-sin(q*PI)*90+i*3,i%2?'#8fd0ee':'#ffffff');
   }
   c.globalAlpha=1;
   if(k>=1)for(let i=0;i<8;i++){
     const f=i/8*2*PI+(parado()?0:t*.0012),r=58+(parado()?0:sin(t*.005+i)*6);
     ponto(c,x+cos(f)*r,y+sin(f)*r*.62-2,'#fff6c8',1,3);ponto(c,x+cos(f)*r-2,y+sin(f)*r*.62,'#fff6c8',3,1);
   }
   g.CampFishArt.desenhar(c,id,g2(x),g2(y),{escala:P,vira:true,quadro:floor(t/90),giro:k<1?-.5+k*.5:0});
 }
 function sombra(c,id,x,y,t){
   const f=parado()?0:t*.0011,vira=cos(f+PI/2)<0;
   c.globalAlpha=.34+.08*sin(t*.003);
   g.CampFishArt.desenhar(c,id,g2(x+cos(f)*46),g2(y+16+sin(f)*9),{escala:P,vira,quadro:floor(t/130),sombra:TINTA});
   c.globalAlpha=1;
 }
 g.FishingView={mergulho,pedras,algas,acaso,AGUA,COL,NIVEL,cartao,coluna,vara,fio,boia,ondas,respingo,aviso,salto,sombra,ponto};
})(globalThis);
