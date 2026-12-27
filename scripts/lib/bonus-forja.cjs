/* A bigorna da Arma de Partida e da Bigorna de Viagem, o saco do Crédito do Mercador, o fogo e as
   relíquias do Troféu Vivo e as ferramentas da coleta (Machado e Picareta). */
const {sorte,mist,um,serie,desfaz,lasca,BRASA,NUVEM}=require('./bonus-oficina.cjs');
const {Tela}=require('./escultor.cjs');
const {sin,cos,PI,round:R,floor:F,min,max,abs,hypot,sqrt}=Math,G=PI/180;
const TINTA='#070b16',FERRO=['#111626','#222b42','#3a4766','#5c6e92','#90a4c5','#d3dff0'],PAU=['#24130f','#472619','#744225','#a56736','#cf9654'],OURO=['#5a2f0a','#a8650f','#e8a51e','#ffd65a','#fff6c4'],COURO=['#25130f','#4c2718','#7c4325','#ae6834','#d99a55','#f6d08c'];

/* ═══ Bigorna ═══ cai, leva duas marteladas e some. O pé da bigorna fica em (ax, ay). */
function bigorna(){
 const CX=58,CY=106;
 const giro=[null,null,282,232,183,214,286,228,183,206,206,null,null];
 return {ax:CX,ay:CY,q:serie(13,132,122,(t,i)=>{
  const cai=i===0?-52:0,X=v=>CX+v,Y=v=>CY+v+cai,achata=i===1?3:(i===4||i===8)?1:0;
  // Corpo de ferro: bico, mesa, cintura e pé, cada parte com a sua luz.
  t.peca(TINTA,q=>{
   q.poli([X(-17),Y(1),X(-14),Y(-6),X(-7),Y(-9),X(-6),Y(-18+achata),X(-12),Y(-23+achata),X(15),Y(-23+achata),X(8),Y(-18+achata),X(9),Y(-9),X(16),Y(-6),X(19),Y(1)],(x,y)=>{const u=(x-X(0))/16,v=(y-Y(-10))/12;return FERRO[max(0,min(5,F(2.6-u*1.7-v*.9+(y>Y(-7)&&y<Y(-4)?1:0))))]});
   q.poli([X(-13),Y(-34+achata),X(20),Y(-34+achata),X(20),Y(-24+achata),X(12),Y(-21+achata),X(-12),Y(-22+achata),X(-27),Y(-27+achata),X(-37),Y(-33+achata),X(-24),Y(-34+achata)],(x,y)=>{const v=y-Y(-34+achata);return FERRO[v<2?5:v<4?4:v<7?3:v<10?2:1]});
  });
  t.linha(X(-34),Y(-33+achata),X(18),Y(-33+achata),'#f2f7ff');t.caixa(X(13),Y(-32+achata),3,2,FERRO[0]);
  if(i===4||i===5||i===8||i===9){for(let j=0;j<16;j++){const a=-PI*(.04+.92*sorte(j,i>6?2:1)),m=(i>6?1.25:.9),k=i%4===0?.35:.8,d=(16+34*sorte(j,5))*k*m,x=CX-2+cos(a)*d*1.2,y=CY-36+sin(a)*d+k*k*16;lasca(t,x,y,a+k,9*(1-k*.4),.4,BRASA[min(4,F(k*3)+j%2)])}}
  if(i===4||i===8){const m=i===8?1.25:.85;for(const [z,c] of [[1,BRASA[3]],[.78,BRASA[2]],[.55,BRASA[1]],[.32,'#ffffff']]){const p=[];for(let j=0;j<18;j++){const a=j*PI/9,r=(j%2?8:j%4?20:34)*z*m*(.8+.4*sorte(j,i));p.push(CX-2+cos(a)*r,CY-36+sin(a)*r*.75)}t.poli(p,c)}}
  // Martelo: cabo na direita, cabeça quadrada; na descida, o rastro do arco.
  if(giro[i]!=null){
   const a=giro[i]*G,px=CX+38,py=CY-38,l=40,c=cos(a),s=sin(a),P=(u,v)=>[px+c*u-s*v,py+s*u+c*v];
   if(i===3||i===7){const L=[],de=giro[i-1]*G;for(let k=0;k<=10;k++){const z=mist(de,a,k/10);L.push(px+cos(z)*(l+8),py+sin(z)*(l+8))}for(let k=10;k>=0;k--){const z=mist(de,a,k/10),r=l-9*(k/10);L.push(px+cos(z)*r,py+sin(z)*r)}t.poli(L,(x,y)=>(R(x)+R(y))%2?'#ffe08a':'#ee5a1c')}
   t.peca(TINTA,q=>{q.tubo([[...P(-6,0),2.2],[...P(l,0),1.9]],PAU);q.poli([...P(l-8,-11),...P(l+7,-11),...P(l+8,-6),...P(l+8,8),...P(l+6,12),...P(l-7,12),...P(l-9,7),...P(l-9,-7)],(x,y)=>{const v=(x-px)*s-(y-py)*c;return FERRO[max(1,min(5,F(3+v*.16)))]})});
   t.linha(...P(l-8,-3),...P(l+7,-3),OURO[3]);t.linha(...P(l-8,3),...P(l+7,3),OURO[2]);
  }
  if(i===0)for(let j=0;j<5;j++)t.linha(CX-28+j*13,CY-100+j%2*8,CX-28+j*13,CY-90+j%2*10,FERRO[4]);
  if(i===1||i===2)for(let j=0;j<10;j++){const l=j%2?1:-1,k=i===1?.4:.9,x=CX+l*(16+26*k*(.5+.6*sorte(j,2))),r=(i===1?4.6:3)*(.6+.5*sorte(j,4));t.bola(x,CY+1-r*.6-k*5*sorte(j,6),r*1.25,r*.9,NUVEM)}
  if(i>9)desfaz(t,[.18,.5,.82][i-10],3);
 })};
}

/* ═══ Crédito do Mercador ═══ o saco cai, amassa, abre e esvazia. */
function saco(){
 const CX=30,CY=52,Q=[[-24,13,17,0],[0,20,10,0],[0,16,15,0],[0,17,15,.5],[0,18,13,1],[0,18,9,1],[0,19,5,1],[0,19,5,1]];
 return {ax:CX,ay:CY,q:serie(8,60,62,(t,i)=>{
  const [cai,w,h,ab]=Q[i],y=CY+cai-h*.72;
  t.peca(TINTA,q=>{q.bola(CX,y,w,h*.8,COURO,{grao:.1});if(ab<.5)q.poli([CX-5,y-h*.62,CX-8,y-h*.62-9,CX-2,y-h*.62-7,CX+2,y-h*.62-10,CX+8,y-h*.62-8,CX+5,y-h*.62],(x)=>x<CX?COURO[4]:COURO[2])});
  if(ab<.5){t.peca(TINTA,q=>q.caixa(CX-6,R(y-h*.62-1),12,3,OURO[2]));t.caixa(CX-5,R(y-h*.62-1),5,1,OURO[4]);t.caixa(CX+4,R(y-h*.5),2,6,OURO[2])}
  else if(i<7){t.peca(TINTA,q=>q.bola(CX,y-h*.5,w*.62,h*.26+1.6,()=>COURO[1]));if(i<5)for(let j=0;j<7;j++)t.peca('#5a2f0a',q=>q.bola(CX-9+j*3,y-h*.5-1-j%2*2,2.4,1.8,OURO))}
  // Remendo costurado e a marca do mercador.
  if(h>9){t.caixa(R(CX-w*.55),R(y+h*.1),6,5,COURO[4]);t.ponto(R(CX-w*.55)+1,R(y+h*.1)-1,COURO[5]);t.ponto(R(CX-w*.55)+4,R(y+h*.1)+5,COURO[5]);t.peca('#5a2f0a',q=>q.bola(CX+4,y+h*.18,3.4,3.4,OURO));t.linha(CX+4,y+h*.18-2,CX+4,y+h*.18+2,OURO[1])}
  if(i===4)for(let j=0;j<9;j++){const a=-PI*(.12+.76*j/8);lasca(t,CX+cos(a)*22,y-h*.4+sin(a)*22,a,9,.6,OURO[3+j%2])}
  if(i===1)for(const l of [-1,1])for(let j=0;j<3;j++)t.bola(CX+l*(20+j*4),CY-j*2,3-j*.6,2.2-j*.4,NUVEM);
  if(i===7)desfaz(t,.55,5);
 })};
}
const moeda=()=>({ax:6,ay:6,q:serie(6,13,13,(t,i)=>{const w=[4.2,3.2,1.6,.5,1.6,3.2][i];t.peca('#3a1c08',q=>q.bola(6,6,w,4.2,OURO,{claro:.08}));if(w>2){t.linha(6,4,6,8,OURO[1]);t.ponto(5,3,OURO[4])}else t.linha(6,3,6,9,OURO[4])})});

/* ═══ Troféu Vivo ═══ */
/* Labareda em línguas, em seis tempos que se repetem. */
function labareda(){
 const CX=28,CY=62,C=['#4a0d14','#a32016','#ec4a1a','#ff9c2a','#ffe27a','#fffbe0'];
 return {ax:CX,ay:CY,q:serie(6,56,70,(t,i)=>{
  const z=i*PI/3;
  C.forEach((cor,n)=>{const m=1-n*.17;if(m<=0)return;const p=[CX-21*m,CY];
   [[-17,24],[-11,38],[-4,52],[4,57],[11,42],[17,27]].forEach(([x,h],j)=>{const b=h*m*(.86+.2*sin(z+j*2.1)),vx=x*m+sin(z*1+j*1.7)*2.6;p.push(CX+(x-3.2)*m,CY-b*.45,CX+vx,CY-b,CX+(x+3.2)*m,CY-b*.42)});
   p.push(CX+21*m,CY);t.poli(p,cor)});
  for(let j=0;j<6;j++){const k=((i/6+j*.29)%1),x=CX-16+j*6.5+sin(k*6+j)*3;t.caixa(R(x),R(CY-26-k*40),k<.5?2:1,k<.5?2:1,k<.4?C[4]:C[2])}
 })};
}
// Uma por capítulo; a Medusa fecha a campanha e não deixa bônus para depois.
const RELIQUIAS=['skeleton_king','aracne','ice_giant','worm','balrog','hydra'];
const reliquia=id=>{const o=require('./vila-premios.cjs').pecas['trofeu_'+id]().q[0],t=o.recorte(0,0,o.w,30),m=t.limites();return {ax:R((m.l+m.r)/2),ay:m.b,q:[t]}};

/* ═══ Coleta ═══ a ferramenta gira em volta da mão, olhando para a direita. */
const NIVEIS=[['#1c2130','#3b4257','#646d85','#98a2b8','#cbd3e0'],['#17233c','#2f4c78','#5682b8','#93bfe6','#e4f4ff'],['#4a2408','#9a5a12','#dc9a22','#ffd35c','#fff6c8'],['#0d2f4a','#17678c','#2fb4d0','#86ecf0','#ffffff']];
const GIROS=[-98,-128,-46,22,12,-34];
function ferramenta(tipo,nivel){
 const C=40,L=25,cor=NIVEIS[nivel];
 return {ax:C,ay:C,q:serie(6,80,80,(t,i)=>{
  const a=GIROS[i]*G,c=cos(a),s=sin(a),P=(u,v)=>[C+c*u-s*v,C+s*u+c*v];
  if(i===2||i===3){const de=GIROS[i-1]*G,p=[];for(let k=0;k<=12;k++){const z=mist(de,a,k/12);p.push(C+cos(z)*(L+9),C+sin(z)*(L+9))}for(let k=12;k>=0;k--){const z=mist(de,a,k/12),r=L+7-11*(k/12);p.push(C+cos(z)*r,C+sin(z)*r)}t.poli(p,(x,y)=>{const r=hypot(x-C,y-C);return r>L+6.4?cor[4]:(R(x)+R(y))%2?cor[3]:cor[2]})}
  t.peca(TINTA,q=>q.tubo([[...P(-7,0),1.7],[...P(L+2,0),1.5]],PAU));
  t.linha(...P(3,-1),...P(3,2),COURO[4]);t.linha(...P(6,-1),...P(6,2),COURO[4]);
  t.peca(TINTA,q=>{
   // Machado: olho estreito preso ao cabo, lâmina que abre em meia-lua com a barba para baixo.
   if(tipo==='machado')q.poli([...P(L-3,-5),...P(L+3,-5),...P(L+3,3),...P(L+5,8),...P(L+10,13),...P(L+6,15.5),...P(L,16.5),...P(L-6,15.5),...P(L-12,12),...P(L-7,8.5),...P(L-4,4)],(x,y)=>{const v=-(x-C)*s+(y-C)*c,u=(x-C)*c+(y-C)*s-L;return cor[v>13.4-abs(u+1)*.12?4:v>10?3:v>3.4?(u>1?3:2):v>-1?2:1]});
   // Picareta: arco fino, dois bicos claros, o miolo quadrado no cabo.
   else if(tipo==='picareta'){q.poli([...P(L-5,-20),...P(L+1,-12),...P(L+4,-4),...P(L+4,4),...P(L+1,12),...P(L-5,20),...P(L-3,11),...P(L-1,4),...P(L-1,-4),...P(L-3,-11)],(x,y)=>{const v=-(x-C)*s+(y-C)*c,u=(x-C)*c+(y-C)*s+abs(v)**2*.018;return cor[abs(v)>14.5?4:u>L+2.6?4:u>L+1?3:2]});q.poli([...P(L-3,-3),...P(L+5,-3),...P(L+5,3),...P(L-3,3)],(x,y)=>cor[(-(x-C)*s+(y-C)*c)<0?1:2])}
   else {const p=[];for(let k=0;k<=10;k++){const z=-1.9+k*.27;p.push(...P(L+8+cos(z)*11-9,8+sin(z)*11))}for(let k=10;k>=0;k--){const z=-1.9+k*.27;p.push(...P(L+7+cos(z)*8-9,8+sin(z)*(8.6)))}q.poli(p,(x,y)=>cor[(R(x)+R(y))%5?3:4])}
  });
 })};
}
/* Aparas que voam: seis giros de lasca de madeira, de pedra e de folha. */
const apara=(rampa,comp,larg)=>()=>({ax:6,ay:6,q:serie(6,13,13,(t,i)=>{const a=i*PI/6+.2,c=cos(a),s=sin(a),w=larg*(.55+.45*abs(cos(i*.9)));t.peca(TINTA,q=>q.poli([6-c*comp,6-s*comp,6-s*w,6+c*w,6+c*comp,6+s*comp,6+s*w,6-c*w],(x,y)=>rampa[(x-6)*s-(y-6)*c>0?1:0]))})});
/* O que se colhe, solto no ar: sete itens de 15 pixels. */
const VERDE=['#12321f','#1f5a33','#3c8a4e','#74bd5c','#c4ec8e'],ITENS={
 madeira(t){t.peca(TINTA,q=>{q.tubo([[3.5,10,3.4],[11,6.5,3.4]],PAU);q.bola(11.2,6.4,2.3,3.1,['#a56736','#cf9654','#f0c98a','#fbe6b8'],{giro:-.4})});t.ponto(11,6,PAU[2]);t.linha(4,8,7,6,PAU[4])},
 pedra(t){t.peca(TINTA,q=>q.poli([2,10,4,5,8,3,12,5,13,9,10,12.5,4,12.5],(x,y)=>['#39415a','#5a6480','#8792ae','#c3ccdf'][x+y<11?3:x+y<16?2:x<9?1:0]));t.linha(7,5,9,8,'#39415a')},
 trigo(t){t.peca(TINTA,q=>{for(const [a,x] of [[-1,3],[0,7],[1,11]]){q.linha(7,14,x,7,'#a8650f');for(let i=0;i<4;i++)q.ponto(x+(i%2?1:-1)*(i<3),1+i*2,OURO[4]);q.caixa(x,0+abs(a),1,7,OURO[2]);for(let i=0;i<3;i++){q.ponto(x-1,2+abs(a)+i*2,OURO[3]);q.ponto(x+1,1+abs(a)+i*2,OURO[4])}}});t.caixa(5,10,5,2,COURO[3])},
 erva(t){t.peca(TINTA,q=>{q.linha(7,13,7,5,VERDE[2]);for(const [x,y,a] of [[4,9,.6],[10,8,-.6],[4.6,5.5,.5],[9.6,4.8,-.5],[7,3,1.57]])q.bola(x,y,2.9,1.5,VERDE,{giro:a})})},
 cogumelo_lua(t){t.peca(TINTA,q=>{q.tubo([[7,12.5,1.9],[7,8,1.6]],['#8d86b8','#c9c2ea','#f4f0ff']);q.bola(7,6.2,5.4,3.6,['#2c1a5c','#51309a','#8353d8','#b98aff','#ecdcff'],{claro:.05})});t.ponto(5,5,'#f4f0ff');t.ponto(9,6,'#ecdcff');t.ponto(8,4,'#f4f0ff')},
 raiz_sangue(t){const R=['#4a0f38','#8a1a58','#c8306f','#f05a96','#ff9cc0','#ffe0ea'];t.peca(TINTA,q=>{q.bola(3.8,3,2.1,1,VERDE,{giro:.7});q.bola(8.2,3,2.1,1,VERDE,{giro:-.7});q.bola(6,2.6,.9,1.6,VERDE);q.tubo([[6,8.5,2],[6,11,.9],[6.4,12.6,.5]],R);q.bola(6,7,4,3,R)})},
 tomate(t){t.peca(TINTA,q=>q.bola(7,8,5,4.4,['#5a0f1a','#99202a','#d8403a','#f5795a','#ffd0a8']));t.peca(null,q=>{for(const a of [.3,1.2,2,2.9])q.bola(7+cos(a)*2.4,4-sin(a)*1.2,2,1,VERDE,{giro:-a})});t.caixa(7,1,1,3,VERDE[1])}
};
const pecas={bigorna,saco,moeda,labareda},coleta={lasca_madeira:apara(['#a56736','#eab676'],4.2,1.7),lasca_pedra:apara(['#5c6680','#b9c3d6'],3.4,2.7),lasca_folha:apara(['#3c8a4e','#a5e07a'],4,1.9)};
for(const id of RELIQUIAS)pecas['reliquia_'+id]=()=>reliquia(id);
for(let n=0;n<4;n++){coleta['machado'+n]=()=>ferramenta('machado',n);coleta['picareta'+n]=()=>ferramenta('picareta',n)}
coleta.foice=()=>ferramenta('foice',1);
for(const id in ITENS)coleta[id]=()=>{const t=new Tela(15,15);ITENS[id](t);return {q:[t],ax:7,ay:7}};
module.exports={pecas,coleta,RELIQUIAS};
