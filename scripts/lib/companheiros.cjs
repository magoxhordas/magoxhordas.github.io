/* Os três companheiros que flutuam ao lado dos heróis: o grimório do Mago, o falcão do Arqueiro
   e a alma do Necromante. Cada um tem oito quadros soltos e oito de ataque, numa célula de 44. */
const {Tela}=require('./escultor.cjs');
const {sin,cos,PI,round:R,floor:F,abs,min,max}=Math;
const N=44,M=22,TINTA='#0d0a16',QUADROS=8;
const u01=v=>max(0,min(1,v)),mist=(a,b,t)=>a+(b-a)*t;

/* ═══ Grimório ═══ Aberto, de capa grossa, com a página virando e a tinta saindo do papel. */
const COURO=['#1c0f38','#35195f','#552a8c','#7a45b8','#a673dc'],OURO=['#6e3d14','#b9752a','#f0b648','#ffe9a0'],
 PAPEL=['#8f6a50','#cfa777','#efd9a4','#fff3cf','#fffdf0'],MAGIA=['#7a35d8','#b46cff','#e2b4ff','#ffffff'];
function grimorio(n,ataca){
 const t=new Tela(N,N),a=n/QUADROS*PI*2,forca=ataca?sin(PI*u01((n+.5)/QUADROS)):0,cy=27,abre=12+R(forca*1);
 const sobe=s=>x=>cy-R(sin(u01(x/abre)*PI*.86)*(3.4+forca*1.6)+x*.12); // barriga da página
 t.peca(TINTA,q=>{
  // capa: duas asas de couro com cantoneiras douradas
  for(const s of [-1,1])for(let x=0;x<=abre+1;x++){
   const y=sobe(s)(x)+2;
   for(let j=0;j<6;j++)q.ponto(M+s*x,y+j,COURO[j===0?4:j<3?3:j<5?2:1]);
   if(x>=abre-2)for(let j=0;j<6;j++)q.ponto(M+s*x,y+j,OURO[j<1?3:j<4?2:1]);
  }
  q.caixa(M-1,cy+2,3,6,COURO[1]);q.caixa(M-1,cy+2,3,1,OURO[2]);q.caixa(M-1,cy+7,3,1,OURO[1]);
  // miolo: folhas empilhadas embaixo e a página lisa em cima
  for(const s of [-1,1])for(let x=0;x<=abre-1;x++){
   const y=sobe(s)(x);
   q.ponto(M+s*x,y+3,PAPEL[x%3?1:0]);q.ponto(M+s*x,y+2,PAPEL[1]);
   for(let j=-7;j<=1;j++)q.ponto(M+s*x,y+j,PAPEL[x<1?1:x<3?2:s<0?(j<-5?4:3):(x>abre-3?2:3)]);
  }
 });
 // escrita: linhas de tinta à esquerda, um selo à direita
 for(let l=0;l<3;l++)for(let x=3;x<abre-2;x++)if((x*7+l*5)%5)t.ponto(M-x,sobe(-1)(x)-5+l*2,l===1?'#8a4f9e':'#6b4a63');
 const sel=[[6,-5],[5,-4],[7,-4],[4,-3],[8,-3],[6,-3],[5,-2],[7,-2],[6,-1]];
 for(const [x,y] of sel)t.ponto(M+x,sobe(1)(x)+y,forca>.4?MAGIA[3]:MAGIA[(n>>1)%2?1:0]);
 // página virando por cima da lombada
 const v=ataca?(n%4)/4:(n>=3&&n<=6)?(n-2.5)/4:-1;
 if(v>=0){
  const g=PI*v,px=cos(g)*(abre-2),alto=sin(g)*9;
  t.peca(TINTA,q=>{for(let i=0;i<=20;i++){const k=i/20,x=M+px*k,y=cy-sin(k*PI*.5)*alto-1;for(let j=-7;j<=0;j++)q.ponto(x,y+j,PAPEL[j===-7?4:k>.8?2:3])}});
 }
 // fita vermelha e brilho que sobe do meio
 t.peca(TINTA,q=>{const d=R(sin(a)*1.4);q.caixa(M-1,cy+8,2,3,'#d8374a');q.caixa(M-1+d,cy+11,2,3,'#a92038');q.ponto(M-1+d,cy+14,'#a92038')});
 for(let i=0;i<(ataca?9:4);i++){
  const k=((n/QUADROS+i*.27)%1),x=M+sin(i*2.4+k*4)*(4+forca*6),y=cy-9-k*(ataca?16:10);
  if(k<.92)t.ponto(x,y,MAGIA[k<.3?3:k<.6?2:1]);if(ataca&&k<.5)t.ponto(x,y-1,MAGIA[2]);
 }
 if(forca>.35)for(const [i,[dx,dy]] of [[-9,-17],[0,-21],[9,-17]].entries()){ // runas flutuando no ataque
  const x=M+dx,y=cy+dy+4-R(forca*3)+(i+n)%2;for(const [u,w] of [[0,-2],[-1,-1],[1,-1],[0,0],[-1,1],[1,1],[0,2]])t.ponto(x+u,y+w,(u+w)&1?MAGIA[2]:MAGIA[3]);
 }
 return t;
}

/* ═══ Falcão ═══ De perfil, virado para a esquerda, com penas compridas e garras. */
const PENA=['#2a1a1c','#4a2f2b','#75503c','#a57a50','#d3ab74'],PEITO=['#b08a63','#e6cda0','#fff4d6'],VERDE=['#1d6b45','#3fbf74','#a8f5b0'];
function asa(q,x,y,g,comp,longe){
 // g = ângulo da asa: 1 toda para cima, -1 toda para baixo. Braço, mão e sete penas.
 const cs=longe?PENA.slice(0,4):PENA,ax=x+3.2,ay=y-g*comp*.42,mx=ax+2.6,my=ay-g*comp*.3;
 for(let i=0;i<7;i++){
  const k=i/6,bx=mist(x+1,mx,k),by=mist(y,my,k),l=comp*(.5+.42*sin(k*2.2)),an=mist(-.35,1.3,k)*g;
  q.tubo([[bx,by,1.7],[bx+cos(an)*l*.62,by-sin(an)*l*.62,1.5],[bx+cos(an)*l,by-sin(an)*l,.4]],(X,Y,nx,ny,s)=>cs[max(0,min(cs.length-1,(s>l*.66?0:s>l*.34?1:2)+(i%2&&s>l*.3?1:0)+(ny<-.5?1:0)))]);
 }
 q.tubo([[x,y,2.3],[ax,ay,2],[mx,my,1.2]],cs.slice(-3));
}
function falcao(n,ataca){
 const t=new Tela(N,N),a=n/QUADROS*PI*2;
 // Solto: bate asas no lugar. Ataque: recolhe, mergulha com as garras na frente e abre as asas para frear.
 const g=ataca?[.9,.2,-.5,-.8,-.5,.5,1,.8][n]:cos(a),dx=ataca?[2,0,-4,-7,-8,-6,-3,0][n]:0,dy=ataca?[-4,-6,-2,3,5,3,0,0][n]:R(sin(a)*1.6);
 const x=M-1+dx,y=23+dy,incl=ataca?[0,-.2,.35,.6,.5,-.1,-.25,0][n]:-.08;
 const P=(u,v)=>[x+u*cos(incl)-v*sin(incl)*-1,y+v*cos(incl)-u*sin(incl)*1];
 t.peca(TINTA,q=>asa(q,...P(1,-1),g*.9,11,true));
 t.peca(TINTA,q=>{ // cauda em leque
  for(let i=-1;i<=1;i++){const [u,v]=P(6,1),[U,V]=P(14,2.5+i*2.4);q.tubo([[u,v,2],[U,V,1.3]],(X,Y,nx,ny,s)=>s>6?PENA[(R(s)%3)?1:0]:PENA[2+(ny<0)])}
 });
 t.peca(TINTA,q=>{
  const [bx,by]=P(1,0),[px,py]=P(-3,1),[r,s]=P(6,1);
  q.tubo([[px,py,4.4],[bx,by,4.8],[r,s,2.4]],(X,Y,nx,ny,k)=>ny>-.1&&k<9?PEITO[nx<0?2:1]:PENA[ny<-.6?4:3]);
  for(const [i,j] of [[-3,3],[0,4],[2,2],[-1,2],[-4,1]]){const [u,v]=P(i,j);q.ponto(u,v,PENA[2])}
  // coleira verde, cabeça com capacete escuro e bico em gancho
  const [hx,hy]=P(-6.4,-3.4);
  q.bola(hx,hy,3.7,3.5,(X,Y,nx,ny)=>ny>.25&&nx<.5?PEITO[2]:PENA[ny<-.35?3:2]);
  const [cx,cy]=P(-4.4,-.6);q.linha(cx-1,cy+2,cx+2,cy-3,VERDE[1],1);q.linha(cx,cy+2,cx+3,cy-3,VERDE[0],1);q.ponto(cx,cy-1,VERDE[2]);
  q.caixa(hx-6,hy,3,2,'#ffb52e');q.ponto(hx-6,hy+2,'#c26a16');q.ponto(hx-4,hy-1,'#ffe08a');
  q.ponto(hx-2,hy,TINTA);q.ponto(hx-2,hy-1,'#ffe15a');q.ponto(hx-1,hy,TINTA);q.linha(hx-1,hy+1,hx-1,hy+3,PENA[0]);
 });
 t.peca(TINTA,q=>{ // garras: encolhidas no voo, abertas na frente no bote
  const f=ataca&&n>=2&&n<=5;for(const i of [0,1]){const [u,v]=P(f?-3+i*2:1+i*2,4),X=u-(f?5:0),Y=v+(f?3:2);q.linha(u,v,X,Y,'#e09a2c',1);for(const [a1,b1] of f?[[-2,0],[-1,2],[0,2]]:[[-1,1],[1,1]])q.linha(X,Y,X+a1,Y+b1,'#ffc65a',1)}
 });
 t.peca(TINTA,q=>asa(q,...P(0,-2),g,13,false));
 if(ataca&&n>=2&&n<=4)for(let i=0;i<3;i++)t.linha(x+10+i*3,y-10+i*6,x+16+i*3,y-14+i*6,i?VERDE[1]:VERDE[2],1);
 return t;
}

/* ═══ Alma ═══ Caveira de osso com coroa de fogo verde, mandíbula solta e cauda de fumaça. */
const OSSO=['#3b5a55','#7fa08c','#c7d8b4','#eef3d6','#ffffff'],FOGO=['#0b5a4a','#17a67d','#49efb0','#c2ffdf','#ffffff'];
function alma(n,ataca){
 const t=new Tela(N,N),f=n/QUADROS,morde=ataca?[0,.5,1,1,.2,0,.6,.2][n]:.25+.25*sin(f*PI*2),x=M,y=21+(ataca?[0,2,1,-2,-3,-1,0,0][n]:0),forca=ataca?1:0;
 const chama=(q,px,py,h,l,fase,cs)=>{for(let j=0;j<h;j++){const k=j/h,w=l*(1-k*k)**.9*(.9+.15*sin(fase+k*4)),d=sin(fase-k*3)*k*2.4;for(let i=-w;i<=w;i++)q.ponto(px+i+d,py-j,cs[max(0,min(cs.length-1,F((1-k)*2.2+(1-abs(i)/(w+.6))*1.9)))])}};
 // cauda: três fiapos que ondulam para baixo e se soltam
 t.peca(TINTA,q=>{for(let j=0;j<15;j++){const k=j/14,w=4.4*(1-k)**1.1,d=sin(f*PI*2-k*5)*k*4.2;for(let i=-w;i<=w;i++)q.ponto(x+i+d,y+7+j,FOGO[max(0,min(3,F(2.8-k*2.4+(abs(i)<w*.4?1:0))))])}});
 for(const [i,p] of [[-1,.1],[1,.6]]){const k=(f+p)%1;t.ponto(x+i*(3+k*4),y+13+k*8,FOGO[k<.5?2:1]);if(k<.5)t.ponto(x+i*(3+k*4),y+14+k*8,FOGO[1])}
 // coroa de fogo atrás do crânio
 t.peca(TINTA,q=>{for(const [d,h,l,p] of [[-7,9,3,1],[7,10,3,2.7],[-3.6,14,4.6,.3],[3.8,13,4.6,4.2],[0,16,5,2]])chama(q,x+d,y-1,h+forca*4+sin(f*PI*2+p)*2,l,f*PI*2+p,FOGO)});
 // mandíbula solta
 const mj=R(morde*4);
 t.peca(TINTA,q=>{q.caixa(x-4,y+6+mj,9,2,OSSO[2]);q.caixa(x-3,y+8+mj,7,1,OSSO[1]);q.caixa(x-1,y+9+mj,3,1,OSSO[1]);for(let i=-3;i<=3;i+=2)q.ponto(x+i,y+6+mj,OSSO[4]);q.ponto(x-5,y+5+mj,OSSO[2]);q.ponto(x+5,y+5+mj,OSSO[1])});
 // crânio com volume, têmporas e maçãs do rosto
 t.peca(TINTA,q=>{
  q.bola(x,y-1.4,7.4,6.6,OSSO.slice(0,4),{claro:.02});q.caixa(x-4,y-6,3,1,OSSO[4]);q.caixa(x-5,y-5,2,2,OSSO[4]);q.caixa(x-5,y+3,11,3,OSSO[2]);q.caixa(x-5,y+3,2,2,OSSO[3]);q.caixa(x+4,y+3,2,3,OSSO[1]);
  for(let i=-4;i<=4;i+=2){q.ponto(x+i,y+6,OSSO[4]);q.ponto(x+i+1,y+6,OSSO[1])}
 });
 for(const s of [-1,1]){
  const ox=x+s*3;t.caixa(ox-2,y-1,4,4,TINTA);t.caixa(ox-1,y-2,3,1,TINTA);
  const b=ataca?3:2;t.caixa(ox-1+(s<0?0:-0),y,2,2,FOGO[b]);t.ponto(ox-1,y,FOGO[4]);
  if(ataca){t.ponto(ox+s*3,y-3,FOGO[2]);t.ponto(ox+s*4,y-4,FOGO[1])}
 }
 t.ponto(x,y+3,TINTA);t.ponto(x-1,y+4,TINTA);t.ponto(x+1,y+4,TINTA);
 t.traco([x+2,y-8,x+3,y-6,x+2,y-5,x+4,y-3],OSSO[0]); // rachadura na testa
 return t;
}
const TIPOS={mage:grimorio,archer:falcao,necromancer:alma};
module.exports={TIPOS,N,QUADROS,grimorio,falcao,alma};
