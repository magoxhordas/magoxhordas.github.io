/* Gera a arte da Arena das Górgonas: horizonte com a arquibancada, plateia que se mexe, mosaico e peças do chão.
   Uso: node scripts/build-grecia.cjs [pasta-de-conferência] */
const path=require('node:path');
const {Tela,folha,TRAMA}=require('./lib/escultor.cjs');
const {Pintor,clamp,mist,com,sorteio}=require('./lib/pintor.cjs');
const {floor:F,round:R,sqrt,sin,cos,hypot,min,max,abs,PI,atan2}=Math;
const A=path.join(__dirname,'../assets'),TINTA='#0f0816';
const P=['#0b0817','#1a1530','#2f2849','#4c4366','#736989','#a197ab','#d2c6cb','#f8efe0'],OURO=['#33200f','#6e4720','#ad7c2e','#e3b451','#fff0b8'],BRONZE=['#17101a','#3a2628','#6b4630','#a87440','#e6bd74'];
const RUBRO=['#22091a','#4a1026','#821d36','#b8323f','#e8705a'],ROXO=['#150d2e','#2b1a55','#4d3190','#7f58cc','#bfa0f8'],MAGIA=['#3c1a78','#7a3fd6','#b86cff','#efd2ff'],FERRO=['#0b0a16','#1e1d30','#3c3b56','#66668a','#a2a2c0'];
const trama=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)];
const W=1008,H=135,X=504,B=H;
/* A arquibancada é uma cuia: nas pontas ela está mais perto e por isso cresce. */
const cresce=x=>1+.3*((x-X)/504)**2,Y=(h,x)=>B-h*cresce(x);

/* ── Plateia ── Cada um cabe em 4 ou 6 pixels: cabeça, roupa e braços. Quadros: 0 sentado, 1 e 2 em pé gritando. */
const PELE=['#c98d68','#a86c4c','#e0ab82','#7d4c38'],CABELO=['#2b1a1c','#5a3222','#8a5a2c','#141018','#b9a48e'],TOGA=['#d9cdd2','#9c3044','#6a4aa8','#b08038','#54497c','#c4b4c4','#7a2438','#494880','#e8dfe0'];
function sorteiaGente(r){const q=r(),t=q<.63?'povo':q<.76?'caveira':q<.85?'pedra':q<.9?'alma':'guarda';return {t,pele:PELE[F(r()*4)],cab:CABELO[F(r()*5)],toga:TOGA[F(r()*9)],fase:r(),lado:r()<.5?-1:1}}
function gente(p,x,y,g,quadro,{grande=false,sombra=0,ar='#1a1438',quente=0}={}){
 const q=g.t==='pedra'?0:quadro,c=k=>{const a=mist(k,ar,sombra);return quente?mist(a,'#ffb06a',quente):a};
 const roupa=g.t==='pedra'?'#8d8496':g.t==='caveira'?'#3a2a48':g.t==='alma'?'#8f7fe0':g.t==='guarda'?'#8a5628':g.toga;
 const pele=g.t==='pedra'?'#b3aab8':g.t==='caveira'?'#e9e2cf':g.t==='alma'?'#a8ffe6':g.pele,cab=g.t==='pedra'?'#8d8496':g.t==='caveira'?'#e9e2cf':g.t==='alma'?'#6fe6cc':g.t==='guarda'?'#c89040':g.cab;
 const s=q?1+(q===2?1:0)*(g.fase>.5?1:0):0,cor=c(roupa),esc=c(mist(roupa,'#120818',.45)),pe=c(pele),ca=c(cab);
 if(grande){
  y-=s;p.caixa(x,y-4,5,5+s,cor);p.caixa(x+4,y-4,1,5+s,esc);p.ponto(x,y-4,esc);if(g.fase>.4)p.linha(x+1,y-4,x+3,y,c(mist(roupa,'#fff6e0',.35)));
  p.caixa(x+1,y-7,3,3,pe);p.caixa(x+1,y-8,3,1,ca);p.ponto(g.lado<0?x+3:x+1,y-7,ca);
  if(g.t==='caveira'){p.ponto(x+1,y-6,c('#1a0d1e'));p.ponto(x+3,y-6,c('#1a0d1e'))}
  if(g.t==='guarda'){p.caixa(x+1,y-8,3,2,ca);p.caixa(x+1,y-10,3,2,c('#c03a3c'));p.ponto(x+(g.lado<0?1:3),y-7,ca)}
  if(g.t==='povo'&&g.fase>.82){p.ponto(x+1,y-8,c('#7fae4a'));p.ponto(x+3,y-8,c('#7fae4a'))}
  if(q===1){for(const k of [-1,5]){p.caixa(x+k,y-8,1,5,cor);p.ponto(x+k,y-9,pe)}if(g.fase>.72)p.caixa(x+(g.lado<0?-1:5),y-13,1,4,c('#d8b26a')),p.caixa(x+(g.lado<0?-3:5),y-13,3,2,c(g.fase>.86?'#c03a3c':'#8a55c8'))}
  else if(q===2){const k=g.lado<0?-1:5;p.caixa(x+k,y-7,1,4,cor);p.ponto(x+k,y-8,pe);p.ponto(x+(k<0?5:-1),y-3,cor);p.ponto(x+(k<0?6:-2),y-4,pe)}
 }else{
  y-=s?1:0;p.caixa(x,y-2,3,3+(s?1:0),cor);p.ponto(x+2,y-1,esc);p.caixa(x,y-4,g.lado<0?2:3,2,pe);p.caixa(x,y-5,3,1,ca);p.ponto(g.lado<0?x+2:x,y-4,ca);
  if(g.t==='guarda')p.ponto(x+1,y-6,c('#c03a3c'));
  if(q===1){p.caixa(x-1,y-5,1,3,cor);p.caixa(x+3,y-5,1,3,cor)}else if(q===2){p.caixa(g.lado<0?x-1:x+3,y-5,1,3,cor)}
 }
}

/* ── Céu, serra e templo ── */
const SOL=[X-150,29,16];
function ceu(p){
 p.degrau(0,0,W,80,['#070512','#0f0a26','#1d133f','#33205c','#542f7c','#7d4a9a']);
 for(let i=0;i<170;i++)p.ponto(p.int(0,W),p.int(0,44),com(i%7?'#e2dcff':'#ffe6b8',.15+p.r()*.6));
 const [sx,sy,sr]=SOL;p.brilho(sx,sy,190,84,'#8a55e0',.55);p.brilho(sx,sy,60,46,'#ffe0b0',.6);
 // Nuvens finas, acesas só na beira que olha para o eclipse.
 for(let y=0;y<80;y++)for(let x=0;x<W;x++){
  const v=p.z.f(x/104,y/9+2.2*sin(x*.006)),k=p.z.f(x/104,(y+2)/9+2.2*sin(x*.006)),corte=.57-.03*(y/80)+clamp(1.5-hypot((x-sx)/36,(y-sy)/26))*.4;if(v<corte)continue;
  const borda=k<corte+.028,perto=clamp(1-hypot((x-sx)/280,(y-sy)/70));
  p.ponto(x,y,com(mist(mist('#0d0824','#3a2260',y/80),borda?'#e9c8ff':'#6a3f9c',borda?.22+perto*.6:perto*.3),clamp((v-corte)*16)*.86));
 }
 // Eclipse: disco negro num aro de ouro branco, com a coroa em lâminas.
 for(let i=0;i<40;i++){const a=i*PI/20+p.r()*.06,l=sr+4+(i%5===0?16:p.r()*8);for(let j=sr+2;j<l;j++)p.ponto(sx+cos(a)*j,sy+sin(a)*j,com(j<sr+6?'#ffe9c0':'#c79af5',.62*(1-(j-sr)/(l-sr))))}
 p.bola(sx,sy,sr+2.4,sr+2.4,()=>'#e8a45c');p.bola(sx,sy,sr+1.5,sr+1.5,()=>'#fff6dc');p.disco(sx,sy,sr,(u,v)=>mist('#04030c','#22123f',clamp(hypot(u,v)**5*.9)));
}
function templo(p,x,y,k,n,queda=0){
 const c=['#0f0a22','#1a1238','#2c2054','#6d57a6'],w=n*7*k;
 p.caixa(R(x-w/2-3),R(y-2*k),R(w+6),R(2*k)+1,c[1]);p.caixa(R(x-w/2-3),R(y-2*k),R(w+6),1,c[3]);
 for(let i=0;i<=n;i++){if(i===queda)continue;const u=x-w/2+i*7*k,h=(i===queda+1?7:14)*k;p.caixa(R(u-1.4*k),R(y-2*k-h),max(2,R(3*k)),R(h),c[1]);p.caixa(R(u-1.4*k),R(y-2*k-h),1,R(h),c[3]);if(h>8*k)p.caixa(R(u-2.4*k),R(y-2*k-h),max(3,R(5*k)),max(1,R(1.4*k)),c[2])}
 const l=x-w/2+(queda+1.5)*7*k,t=y-16*k;p.poli([l,t,x+w/2+3,t,x+w/2+3,t-3*k,l+4,t-3*k],c[2]);p.poli([x-2*k,t-3*k,x+w/2+4,t-3*k,x,t-10*k],c[1]);p.linha(x,t-10*k,x+w/2+4,t-3*k,c[3]);
}
function serra(p){
 for(const [base,alt,cor,luz,s] of [[80,46,'#3c2768','#a487dc',3],[88,38,'#1f1642','#5c4796',9]]){
  let ant=0;for(let x=0;x<W;x++){const h=alt*(p.z.f(x/52+s,s)*1.15-.05+.22*p.z.n(x*.09+s,s))+10*abs((x-X)/504)**1.2,topo=base-h;for(let y=F(topo);y<90;y++){const n=p.z.f(x*.05+s,y*.11);p.ponto(x,y,y<topo+1.4&&topo<ant+.3?luz:mist(cor,'#0c0820',clamp((y-topo)/42)+(n>.55?.14:0)))}ant=topo}
 }
 templo(p,132,46,1,6,1);templo(p,846,44,1.15,7,2);
}
/* ── Coliseu ── */
function pedraEm(p,x,y,base,passo=9,alto=5){const f=F(y/alto),j=(x+f*F(passo*.6)+4096)%passo===0||y%alto===0,n=p.z.n(j?0:F((x+f*F(passo*.6)+4096)/passo)*3.7+f,f*5.3);return P[clamp(F(base+(j?-1:0)+(n-.5)*.9+trama(x,y)*.3),0,7)]}
function arcada(p){
 for(let x=0;x<W;x++){
  const k=cresce(x),n=p.z.f(x*.021+5,3),queda=max(clamp((n-.52)*7),clamp(1.5-abs(x-SOL[0])/30))*25+(p.z.n(x*.19,8)>.6?2:0),topo=101-queda,dx=((x-X+11+4400)%22)-11;
  for(let y=F(B-topo*k);y<=B-70*k;y++){
   const h=(B-y)/k,vao=abs(dx)<6.4&&h>73&&h<86+sqrt(max(0,41-dx*dx));
   if(vao){if(h<76)p.ponto(x,y,P[1]);continue}
   const beira=h>topo-1.2,arco=abs(dx)<8.4&&h<88+sqrt(max(0,70-dx*dx))&&h>73;
   let t=1.9-(101-h)*.02+(arco?.9:0)-(abs(dx)>9?.6:0);if(h>93&&h<95)t=3.4;else if(h>=95&&h<97&&(x%3===0))t=1;
   p.ponto(x,y,beira?(abs(x-SOL[0])<150?'#e6d2ff':'#7d6cac'):pedraEm(p,x,y,t));
  }
 }
}
function arquibancada(p,quadro){
 const r=sorteio(90210);
 // Degraus: a tampa clara e o espelho escuro, com escadas de tempos em tempos.
 const FILAS=[[70,0],[62,0],[54,0],[42,1],[32,1]];
 for(let x=0;x<W;x++){const k=cresce(x);for(let y=F(B-72*k);y<=B-20*k;y++){const h=(B-y)/k;let t;
  if(h>=46&&h<51)t=h>50?4.6:h>49?3:2.1;
  else{const d=h>=51?(h-51)%8:(h-22+80)%10,a=h>=51?8:10;t=(d>a-1.4?3.1:d>a-2.4?2.2:1.1)-(h>51?.35:0);if(((x-X+4200)%84)<7)t=(F(h/2)%2?2.9:1.4)}
  p.ponto(x,y,pedraEm(p,x,y,t,14,50))}}
 // Um casal a cada 14 colunas: a onda da torcida troca o quadro sem cortar ninguém.
 for(const [h,g] of FILAS)for(let x0=-2;x0<W;x0+=7){
  const q=sorteiaGente(r),vazio=r()<.1,j=F(r()*2),x=x0+j+(g?0:1);if(vazio||((x+2-X+4200)%84)<8)continue;
  const tocha=min(...TOCHAS.map(d=>abs(x+2-X-d)));gente(p,x,R(Y(h-(g?7:6),x)),q,quadro,{grande:!!g,sombra:g?(h>40?.36:.14):.5+(h-54)*.012,quente:g?.2*clamp(1-tocha/34):0});
 }
}
/* Muro da arena: lajes, friso, grades e tochas. */
const GRADES=[-318,-128,128,318],TOCHAS=[-440,-372,-264,-182,-84,84,182,264,372,440];
function muro(p){
 for(let x=0;x<W;x++){const k=cresce(x);for(let y=F(B-24*k);y<B;y++){const h=(B-y)/k;let t=h>22.6?6:h>21.4?4.6:h>20.2?1.4:h>17.6&&h<19.4?(((x-X+4096)%6)<3?4:1.6):h>16.4?1.3:h<2.4?1.3:2.7-(15-h)*.06;p.ponto(x,y,h>19.4&&h<=20.4?OURO[2]:pedraEm(p,x,y,t,23,8))}}
 for(const d of GRADES){const x=X+d,k=cresce(x),alto=R(19*k);
  p.bola(x,B-alto+9,12,11,()=>TINTA);p.caixa(x-12,B-alto+9,25,alto-9,TINTA);p.bola(x,B-alto+9,11,10,()=>P[5]);p.caixa(x-11,B-alto+9,23,alto-9,P[4]);p.bola(x,B-alto+9,8,8,()=>'#07040c');p.caixa(x-8,B-alto+9,17,alto-9,'#07040c');
  for(let y=B-alto+3;y<B;y++)for(let i=-8;i<=8;i++){const v=clamp(1-(B-y)/alto);if((i*i+(y-(B-alto+9))**2<=66||y>B-alto+9)&&v<.35)p.ponto(x+i,y,com(ROXO[1],.35*(1-v)))}
  for(const s of [-1,1]){p.ponto(x+s*2,B-9,'#ff5a4a');p.ponto(x+s*2+1,B-9,'#ffc27a')}
  for(let i=-8;i<=8;i+=4)p.linha(x+i,B-alto+9-sqrt(max(0,64-i*i)),x+i,B-1,FERRO[2]);for(let y=B-alto+7;y<B;y+=5){p.linha(x-8,y,x+8,y,FERRO[1]);p.linha(x-8,y,x-2,y,FERRO[3])}
  p.poli([x-3,B-alto-3,x+3,B-alto-3,x+2,B-alto+1,x-2,B-alto+1],OURO[2]);
 }
 for(const d of TOCHAS){const x=X+d,k=cresce(x),y=R(B-16*k);p.brilho(x,y-4,40,26,'#ff9a45',.5);
  p.caixa(x-7,y,15,B-y,TINTA);for(let j=y+1;j<B;j++)for(let i=-6;i<=6;i++)p.ponto(x+i,j,P[j<y+3?6:j===y+3?1:j>B-3?5:clamp(F(4.4-abs(i+2)*.45),1,4)]);
  const v=R(y+9*k);p.bola(x,v,3.6,3.2,()=>P[6]);p.caixa(x-2,v+2,5,3,P[6]);p.caixa(x-3,v-1,2,2,TINTA);p.caixa(x+2,v-1,2,2,TINTA);p.ponto(x,v+2,TINTA);p.ponto(x-1,v+4,P[3]);p.ponto(x+1,v+4,P[3]);
  p.poli([x-6,y-5,x+7,y-5,x+3,y,x-2,y],TINTA);p.poli([x-5,y-4,x+6,y-4,x+2,y-1,x-1,y-1],BRONZE[2]);p.linha(x-5,y-4,x+6,y-4,BRONZE[4])}
 // Rachaduras por onde a magia vaza.
 const r=sorteio(77);for(let i=0;i<13;i++){let x=30+r()*950,y=B-3-r()*16;if(abs(x-X)<90)continue;for(let j=0;j<5;j++){const u=x+(r()-.5)*9,v=y+(r()-.3)*5;p.linha(x,y,u,v,TINTA,2);p.linha(x,y,u,v,MAGIA[j<2?2:1]);x=u;y=v}}
}
function coluna(p,x,h,r,{quebra=0,hera=true,s=1}={}){
 const t=B-h;p.peca(TINTA,q=>{
  for(let y=R(t);y<B;y++){const alt=y-t,cap=!quebra&&alt<9,base=B-y<8,l=r+(cap?4-F(alt/3):0)+(base?(B-y<4?4:2):0);for(let i=-l;i<=l;i++){
   const u=i/l,dente=quebra?abs(((i*7+91)%11)-5)*1.6+(i*s>0?5:0):0;if(alt<dente)continue;
   const gomo=((i+40)%4===0)&&!cap&&!base,luz=5.4-abs(u+.35)*3.4-(gomo?1.4:0)+(cap||base?.6:0)-(alt%31===0?1.6:0)+(p.z.n(i*.3+x,y*.14)>.66?-1:0);
   q.ponto(x+i,y,P[clamp(F(luz+trama(i,y)*.8),0,7)]);if(u>.72)q.ponto(x+i,y,com('#b48cff',.22))}}
 });
 let a=x+(s*r*.4),y=t+h*.3;for(let j=0;j<9;j++){const u=x+clamp((a-x)/r+(p.r()-.5)*1.3,-.8,.8)*r,v=y+3+p.r()*5;p.linha(a,y,u,v,TINTA,2);p.linha(a,y,u,v,MAGIA[j%3===1?3:2]);a=u;y=v}
 if(hera)for(let j=0;j<26;j++){const u=x+sin(j*.62+x)*r*.9,v=t+(quebra?8:4)+j*2.1;p.caixa(R(u),R(v),2,2,['#1b2c34','#2a4a48','#47725c'][p.int(0,2)]);if(p.r()<.3)p.ponto(u+s*2,v+1,'#6f9c78')}
}
/* Máscara da górgona: serpentes em pares espelhados, rosto em planos de cinzel, olhos rasgados e presas. */
function gorgona(p,x,y,k,{c=OURO,pele=c,olho='#e08bff',fundo=TINTA,presa='#fff3d2',boca=true}={}){
 const n=k<.8?4:6,larga=max(.7,k*.36);
 for(let i=n-1;i>=0;i--)for(const s of [-1,1]){
  const a=-PI/2+s*(.17+i/(n-1)*1.86),q=[];
  for(let j=0;j<8;j++){const l=(3.2+j*1.22)*k,b=a+s*sin(j*.92+(i%2?PI:0))*.36*(j/7);q.push([x+cos(b)*l,y-.6*k+sin(b)*l*.96,(1.5-j*.11)*k])}
  p.tubo(q.map(o=>[o[0],o[1],o[2]+larga]),()=>fundo);p.tubo(q,c.slice(1));
  const f=q[7],g=atan2(f[1]-q[6][1],f[0]-q[6][0]);p.bola(f[0]+cos(g)*.5*k,f[1]+sin(g)*.5*k,1.5*k+larga,1.15*k+larga,()=>fundo,{giro:g});p.bola(f[0]+cos(g)*.5*k,f[1]+sin(g)*.5*k,1.5*k,1.15*k,c.slice(2),{giro:g});
  if(k>=1.2)p.ponto(f[0]+cos(g)*.7*k,f[1]+sin(g)*.7*k-.4*k,fundo);
 }
 const forma=d=>[x-3.6*k-d,y-4.3*k-d,x+3.6*k+d,y-4.3*k-d,x+4.6*k+d,y-.4*k,x+3.9*k+d,y+2.8*k+d*.5,x+1.7*k+d*.6,y+5.4*k+d,x-1.7*k-d*.6,y+5.4*k+d,x-3.9*k-d,y+2.8*k+d*.5,x-4.6*k-d,y-.4*k];
 p.poli(forma(larga),fundo);
 p.poli(forma(0),(a,b)=>{const u=(a-x)/(4.6*k),v=(b-y)/(5*k),nariz=abs(u)<.16&&v<.42;return pele[clamp(F(3.3-u*1.25-abs(u)*.7-max(0,v)*.9+(nariz?(u<.05?.9:-.3):0)),1,4)]});
 for(const s of [-1,1]){
  p.poli([x+s*.7*k,y-.1*k,x+s*1.1*k,y-1.5*k,x+s*4.1*k,y-3*k,x+s*4*k,y-1.3*k,x+s*2.6*k,y+.3*k],fundo);
  if(k>=1)p.poli([x+s*1.2*k,y-.4*k,x+s*1.6*k,y-1.2*k,x+s*3.4*k,y-2*k,x+s*2.7*k,y-.4*k],olho);else p.caixa(R(x+s*2*k-.4),R(y-1*k),1,1,olho);
  if(k>=1.6)p.caixa(R(x+s*2.2*k-k*.2),R(y-1.3*k),max(1,R(k*.4)),max(1,R(k*.9)),fundo);
  p.linha(x+s*3.4*k,y+1.4*k,x+s*2.2*k,y+3.6*k,pele[1],max(1,R(k*.35)));
 }
 p.linha(x-.7*k,y+1.4*k,x+.7*k,y+1.4*k,fundo,max(1,R(k*.4)));
 if(boca){p.poli([x-2.3*k,y+2.6*k,x+2.3*k,y+2.6*k,x+1.6*k,y+4.2*k,x-1.6*k,y+4.2*k],fundo);if(k>=.9)for(const s of [-1,1])p.poli([x+s*1.9*k,y+2.6*k,x+s*1*k,y+2.6*k,x+s*1.4*k,y+4.3*k],presa)}
}
/* Tribuna: templo de quatro colunas com o trono vazio e o portão por onde os chefes entram. */
function tribuna(p){
 const chao=36,meia=66;
 // Corpo e sacada.
 p.caixa(X-meia-2,B-chao-1,meia*2+5,chao+1,TINTA);for(let y=B-chao;y<B;y++)for(let i=-meia;i<=meia;i++)p.ponto(X+i,y,pedraEm(p,X+i,y,3.2-(y-B+chao)*.03,19,7));
 // Fundo do templo: cortina rubra pregueada.
 p.caixa(X-meia+6,B-80,meia*2-11,45,TINTA);
 for(let y=B-79;y<B-chao;y++)for(let i=-meia+8;i<=meia-8;i++){const d=sin(i*.62+sin(y*.06)*.8),v=1.6+d*1.1-abs(i)*.012+(y<B-73?-.9:0);p.ponto(X+i,y,RUBRO[clamp(F(v+trama(i,y)*.8),0,4)])}
 for(let i=-meia+8;i<=meia-8;i++){const f=B-72+abs(sin(i*.16))*5;p.linha(X+i,B-79,X+i,f,RUBRO[clamp(F(2.6+sin(i*.62)),1,4)]);p.ponto(X+i,f,OURO[3])}
 // Trono de mármore sobre degraus.
 p.caixa(X-19,B-chao-3,39,3,P[5]);p.caixa(X-19,B-chao-3,39,1,P[7]);p.caixa(X-15,B-chao-6,31,3,P[4]);p.caixa(X-15,B-chao-6,31,1,P[6]);
 p.peca(TINTA,q=>{
  const y=B-chao;q.caixa(X-13,y-34,27,28,P[3]);q.caixa(X-13,y-34,2,28,P[6]);q.caixa(X+12,y-34,2,28,P[2]);
  // Encosto de veludo com botões e a almofada rubra do assento.
  for(let j=0;j<21;j++)for(let i=-9;i<=9;i++)q.ponto(X+i,y-31+j,ROXO[clamp(F(1.35-abs(i)*.09+(j<2?.9:0)+trama(i,j)*.5),0,3)]);
  for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)q.ponto(X+i*6+(j&1?3:0)-(j&1&&i>0?6:0),y-27+j*6,OURO[2]);
  q.caixa(X-10,y-10,21,4,RUBRO[2]);q.caixa(X-10,y-10,21,1,RUBRO[4]);
  q.poli([X-14,y-34,X,y-43,X+14,y-34],OURO[2]);q.linha(X-14,y-34,X,y-43,OURO[4]);q.linha(X,y-43,X+14,y-34,OURO[3]);q.bola(X,y-37,1.6,1.6,MAGIA);
  for(const s of [-1,1]){q.caixa(X+s*15-2,y-17,4,11,P[5]);q.caixa(X+s*15-2,y-17,1,11,P[7]);q.caixa(X+s*15-2,y-8,4,1,OURO[2]);q.bola(X+s*15,y-18,2.6,2.2,OURO);q.linha(X+s*13,y-34,X+s*15,y-38,OURO[3]);q.bola(X+s*15,y-39,1.3,1.3,OURO)}
 });
 // Colunas do templo.
 for(const d of [-58,-34,34,58]){p.caixa(X+d-5,B-82,11,46,TINTA);for(let y=B-81;y<B-chao;y++)for(let i=-3;i<=3;i++)p.ponto(X+d+i,y,P[clamp(F(6.4-abs(i+1.2)*1.1-((i+8)%2?0:.8)+trama(i,y)*.6),1,7)]);p.caixa(X+d-5,B-81,11,3,P[6]);p.caixa(X+d-5,B-81,11,1,P[7]);p.caixa(X+d-5,B-chao-3,11,3,P[5]);p.caixa(X+d-4,B-70,9,2,OURO[2])}
 // Frontão com a górgona de ouro.
 p.caixa(X-meia-4,B-88,meia*2+9,7,TINTA);p.caixa(X-meia-3,B-87,meia*2+7,5,P[4]);p.caixa(X-meia-3,B-87,meia*2+7,1,P[7]);for(let i=-meia;i<=meia;i+=6)p.caixa(X+i,B-85,3,3,OURO[i%12?2:3]);
 p.poli([X-meia-6,B-87,X,B-114,X+meia+7,B-87],TINTA);p.poli([X-meia-3,B-88,X,B-111,X+meia+4,B-88],(x,y)=>pedraEm(p,x,y,2.2,30,30));
 for(const s of [-1,1]){p.linha(X+s*(meia+4),B-88,X,B-112,P[7],2);p.linha(X+s*(meia+2),B-88,X,B-110,OURO[2])}
 gorgona(p,X,B-95,1.45);p.brilho(X,B-95,26,18,'#c06bff',.35);
 for(const [i,h] of [[-meia-4,9],[0,10],[meia+4,9]]){const y=i?B-88:B-113;p.peca(TINTA,q=>{q.linha(X+i,y,X+i,y-h,OURO[3],2);q.bola(X+i+.5,y-h,2.4,2.4,OURO)})}
 // Guarda-corpo da sacada, tapete e louros.
 p.caixa(X-meia-6,B-chao-4,meia*2+13,6,TINTA);p.caixa(X-meia-5,B-chao-3,meia*2+11,4,P[5]);p.caixa(X-meia-5,B-chao-3,meia*2+11,1,P[7]);
 p.poli([X-25,B-chao-2,X+25,B-chao-2,X+25,B-22,X-25,B-22],TINTA);for(let y=B-chao-1;y<B-22;y++)for(let i=-24;i<=24;i++)p.ponto(X+i,y,abs(i)>21||y>B-25?OURO[(i+y)%3?2:3]:RUBRO[clamp(F(2.5+sin(i*.5)*.6),1,4)]);
 for(const s of [-1,1])for(let j=0;j<7;j++){const a=-.9+j*.42;p.bola(X+s*(9*cos(a)+1),B-30+7*sin(a),1.7,1.1,['#8a5a1c','#f0c052','#fff0ae'],{giro:s*(a+1.2)})}p.bola(X,B-30,2.2,2.2,MAGIA);
 // Portão dos chefes.
 p.bola(X,B-9,20,12,()=>TINTA);p.caixa(X-20,B-9,41,9,TINTA);p.bola(X,B-9,18.6,10.6,()=>P[5]);p.caixa(X-18,B-9,37,9,P[5]);p.bola(X,B-9,15.6,8.4,()=>'#06030b');p.caixa(X-15,B-9,31,9,'#06030b');p.brilho(X,B-3,18,9,'#8a3fd6',.5);
 for(let i=-15;i<=15;i+=5)p.linha(X+i,B-9-sqrt(max(0,1-(i/16)**2))*8,X+i,B-1,FERRO[2]);p.linha(X-15,B-5,X+15,B-5,FERRO[3]);p.linha(X-15,B-10,X+15,B-10,FERRO[1]);
 for(const s of [-1,1])for(const d of [34,56]){const x=X+s*d;p.bola(x,B-11,7,7,()=>TINTA);p.bola(x,B-11,6,6,BRONZE);p.bola(x,B-11,4.4,4.4,()=>BRONZE[1]);for(let j=0;j<8;j++)p.ponto(x+cos(j*PI/4+.4)*4,B-11+sin(j*PI/4+.4)*4,OURO[3]);p.bola(x,B-11,2.6,2.8,OURO.slice(1));p.ponto(x-1,B-12,TINTA);p.ponto(x+1,B-12,TINTA);p.ponto(x,B-10,TINTA)}
}
function feixes(p){for(const [x,w,q] of [[180,26,120],[SOL[0]+30,34,150],[640,24,-120],[820,30,-140]])for(let y=30;y<B;y++){const k=(y-30)/105,a=x+q*k,l=w*(.5+k*.9);for(let i=F(a-l/2);i<a+l/2;i++){const e=1-abs((i-a)/(l/2));p.ponto(i,y,com('#b79cff',.075*e*(1-k*.5)))}}}
function horizonte(quadro){
 const p=new Pintor(W,H,7331);
 ceu(p);serra(p);arcada(p);
 // Névoa quente entre a serra e a arquibancada.
 arquibancada(p,quadro);feixes(p);muro(p);
 coluna(p,X-214,104,8,{s:-1});coluna(p,X+214,92,8,{quebra:1,s:1});coluna(p,X-414,84,9,{quebra:1,s:-1});coluna(p,X+414,112,9,{s:1});
 tribuna(p);return p.assentar(8);
}
const saida=process.argv.slice(2).find(a=>!a.startsWith('--')),mostra=(nome,t,k=1)=>{if(saida)folha([t],1,k).salvar(path.join(saida,nome+'.png'))};
const so=process.argv.find(a=>a.startsWith('--so='))?.slice(5);
if(!so||so==='horizonte'){
 const [h,a,b]=[0,1,2].map(horizonte);h.salvar(path.join(A,'horizons/greece.png'));
 // Só os pixels que mudam quando a plateia levanta.
 const topo=28,alto=92,f=new Tela(W,alto*2);[a,b].forEach((q,n)=>{for(let y=0;y<alto;y++)for(let x=0;x<W;x++){const i=((y+topo)*W+x)*4;if(abs(q.d[i]-h.d[i])+abs(q.d[i+1]-h.d[i+1])+abs(q.d[i+2]-h.d[i+2])<6)continue;const j=((y+n*alto)*W+x)*4;for(let k=0;k<4;k++)f.d[j+k]=q.d[i+k]}});
 f.salvar(path.join(A,'grecia/plateia.png'));
 mostra('gr-horizonte',h,2);mostra('gr-meio',h.recorte(204,0,600,135),3);mostra('gr-festa',a.recorte(204,0,600,135),3);
}
/* ── Círculo do centro ── Entalhe na pedra: aros, dezesseis letras, a estrela de oito pontas e a máscara.
   Devolve a pedra talhada e, separada, só a luz que corre por dentro dos sulcos. */
const LAJE=['#0c0918','#171329','#231e3b','#322b50','#443c67','#5c5381','#7f75a4'];
const LETRAS=['11110 10000 10000 10000 10000','01110 10001 10001 10001 01110','11110 10001 11110 10000 10000','01110 10001 10001 01010 11011','10001 11001 10101 10011 10001','11111 01000 00100 01000 11111','00100 01010 01010 10001 11111','10101 10101 01110 00100 00100'].map(l=>l.split(' '));
function circulo(){
 const w=208,h=118,cx=104,cy=59,E=.56,luz=new Pintor(w,h,8),p=new Pintor(w,h,515);
 const aro=(r,g,a)=>{const n=F(r*9);for(let i=0;i<n;i++){const t=i/n*PI*2;for(let j=0;j<g;j++)luz.ponto(cx+cos(t)*(r-j),cy+sin(t)*(r-j)*E,a)}};
 const traco=(a,b,r,q,c)=>{const n=160,x0=cx+cos(a)*r,y0=cy+sin(a)*r*E,x1=cx+cos(b)*q,y1=cy+sin(b)*q*E;for(let i=0;i<=n;i++)luz.ponto(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c)};
 aro(100,2,MAGIA[2]);aro(95,1,MAGIA[1]);aro(74,1,MAGIA[1]);aro(70,2,MAGIA[2]);aro(39,1,MAGIA[2]);aro(36,1,MAGIA[1]);
 for(let i=0;i<8;i++){const a=i*PI/4-PI/2;traco(a,a+PI*.75,69,69,MAGIA[1])}
 // A estrela passa por trás do medalhão do meio.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(hypot(x-cx,(y-cy)/E)<34.6)luz.d.fill(0,(y*w+x)*4,(y*w+x)*4+4);
 for(let i=0;i<16;i++){
  const a=(i+.5)*PI/8-PI/2,x=R(cx+cos(a)*84.6)-2,y=R(cy+sin(a)*84.6*E)-2;LETRAS[i%8].forEach((l,j)=>[...l].forEach((v,k)=>{if(v==='1')luz.ponto(x+k,y+j,MAGIA[3])}));
  const b=i*PI/8-PI/2;traco(b,b,76,93,MAGIA[0]);
 }
 for(let i=0;i<8;i++){const a=i*PI/4-PI/2,x=cx+cos(a)*70,y=cy+sin(a)*70*E;for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++)if(abs(j)+abs(k)<=3)luz.ponto(x+k,y+j*.8,abs(j)+abs(k)<2?MAGIA[3]:MAGIA[2])}
 const m=new Pintor(80,80,3);gorgona(m,40,40,2.15,{c:['#100a26','#2a1856','#43287e','#6338ac','#8f58de'],pele:['#160d30','#2b1a55','#3d2674','#523394','#6d47b8'],olho:MAGIA[3],fundo:'#0e0920',presa:'#cdb4ff'});
 for(let y=0;y<80;y++)for(let x=0;x<80;x++){const i=(y*80+x)*4;if(m.d[i+3])p.ponto(cx-40+x,cy-26+y*.66,[m.d[i],m.d[i+1],m.d[i+2],255])}
 const pedra=new Pintor(w,h,99);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x-cx,v=(y-cy)/E,d=hypot(u,v),a=atan2(v,u);if(d>102)continue;
  const faixa=d>74&&d<95,junta=faixa&&abs(((a/(PI*2)+1)*16)%1-.5)>.485,n=pedra.z.n(F((a/(PI*2)+1)*16)*2.3,faixa?7:d<36?3:F(d/18)*5);
  pedra.ponto(x,y,LAJE[clamp(F((faixa?2.7:d<36?1.2:2.05)+(n-.5)*.7-(junta?1.2:0)),0,6)]);
 }
 // Sulco: a sombra em cima, o fundo tingido e o fio claro embaixo.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(luz.cheio(x,y)){if(!luz.cheio(x,y+1))pedra.ponto(x,y+1,LAJE[4]);if(!luz.cheio(x,y-1))pedra.ponto(x,y-1,LAJE[0])}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(luz.cheio(x,y))pedra.ponto(x,y,mist([luz.d[(y*w+x)*4],luz.d[(y*w+x)*4+1],luz.d[(y*w+x)*4+2],255],'#150e2c',.6));
 pedra.colar(p);
 // Olhos da máscara e um halo de um pixel em volta de cada sulco, só na folha de luz.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(p.d[i+3]&&p.d[i]>200)luz.ponto(x,y,MAGIA[3])}
 const halo=new Pintor(w,h,4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(luz.cheio(x,y))continue;let n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(luz.cheio(x+i,y+j))n++;if(n)halo.ponto(x,y,com(MAGIA[1],.12+n*.05))}
 return [pedra,halo.colar(luz)];
}
/* ── Peças do chão: ladrilho de 36×44 com a base em (18,39), gravado em dobro ── */
const dobro=t=>new Tela(t.w*2,t.h*2).colar(t,0,0,2),marmore=(q,x,y,l)=>P[clamp(F(l+trama(x,y)*.8+(q.z.n(x*.35,y*.22)>.66?-.9:0)),0,7)];
function fuste(q,cx,y0,y1,r,{topo=0}={}){for(let y=y0;y<=y1;y++)for(let i=-r;i<=r;i++){const u=i/r;if(topo&&y<y0+abs(((i*7+91)%9)-4)*topo)continue;q.ponto(cx+i,y,marmore(q,cx+i,y,6.6-abs(u+.35)*3.6-((i+40)%3===0?1.2:0)))}}
function laje(q,x,y,l,h){for(let j=0;j<h;j++)for(let i=0;i<l;i++)q.ponto(x+i,y+j,marmore(q,x+i,y+j,j===0?7.2:j===1?6:4.4-(i/l)*1.8-j*.12))}
const PECAS={
 vault(t){ // Arca de oferendas: mármore com friso de ouro e a tampa caída atrás.
  t.peca(TINTA,q=>{q.poli([20,14,34,20,32,38,24,38],(x,y)=>marmore(q,x,y,3.4-(x-20)*.08))});
  t.peca(TINTA,q=>{laje(q,3,25,26,14);q.caixa(3,29,26,2,OURO[2]);q.caixa(3,29,26,1,OURO[4]);for(let i=0;i<6;i++){q.caixa(5+i*4,33,2,3,OURO[i%2?2:3])}laje(q,2,38,28,3)});
  t.peca(TINTA,q=>{for(let i=0;i<17;i++){const x=5+i*1.35,h=4+3.2*sin(i/16*PI)+(i%3);q.bola(x,25-h*.5,2,h*.6,OURO.slice(1))}q.ponto(10,20,'#fff');q.ponto(20,19,'#fff');q.bola(13,20,1.6,1.8,['#4a1a78','#a45be0','#f0ccff']);q.bola(22,21,1.5,1.6,['#711f35','#d8475a','#ffc3b8'])});
  t.peca(TINTA,q=>{q.linha(17,8,17,18,OURO[3],2);q.linha(13,12,22,12,OURO[2],2);q.bola(17.5,7,2,2,OURO)});
 },
 shrine(t){ // Oliveira sagrada num vaso de mármore: cura quem chega.
  t.peca(TINTA,q=>{laje(q,7,38,22,3);laje(q,10,35,16,3)});
  t.peca(TINTA,q=>{q.poli([8,26,28,26,25,35,11,35],(x,y)=>marmore(q,x,y,y<28?7:6-(x-8)*.17));q.caixa(9,30,18,1,OURO[3]);q.caixa(9,31,18,1,OURO[1])});
  t.peca(TINTA,q=>{q.tubo([[18,27,2.2],[17,22,1.8],[19,17,1.6],[18,12,1.2]],['#2b1a16','#5a3a28','#8a6242','#b98f62']);q.tubo([[18.4,19,1.2],[23,15,.9]],['#5a3a28','#8a6242']);q.tubo([[17.4,21,1.2],[12,17,.9]],['#5a3a28','#8a6242'])});
  t.peca(TINTA,q=>{for(const [x,y,r] of [[11,15,5.4],[25,14,5.4],[18,9,6.6],[14,8,4.6],[23,8,4.6]])q.bola(x,y,r,r*.8,(a,b,nx,ny)=>['#1d4a34','#2f7348','#5aa45c','#9ad87e','#dcf7b0'][clamp(F(2.7-nx*1.1-ny*1.7+(q.z.n(a*.8,b*.8)-.5)*2.6),0,4)])});
  for(const [x,y] of [[10,17],[15,12],[22,16],[26,11],[19,6],[13,7]]){t.caixa(x,y,2,2,OURO[3]);t.ponto(x,y,OURO[4])}
  t.brilho(18,12,15,12,'#d6ffb0',.22);
 },
 rune(t){ // Estela gravada: o juramento, com letras que acendem.
  t.peca(TINTA,q=>{laje(q,6,38,24,3);laje(q,8,35,20,3)});
  t.peca(TINTA,q=>{for(let y=8;y<35;y++)for(let x=10;x<27;x++){if(y<14&&hypot((x-18)/8.6,(y-14)/6.4)>1||x>22&&y<13)continue;q.ponto(x,y,marmore(q,x,y,x<12?6.4:5-(x-10)*.16))}});
  const letra=(x,y,l)=>l.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='1'){t.ponto(x+i,y+j,MAGIA[j%3===1?3:2])}}));
  letra(13,15,['00100','01010','10001','11111']);letra(19,15,['11110','10000','10000','10000']);letra(13,21,['11111','01000','01000','11111']);letra(19,21,['01110','10001','01010','11011']);letra(13,27,['10101','11111','00100','00100']);letra(19,27,['01110','11111','10001','01110']);
  t.brilho(18,22,12,14,'#c06bff',.25);
 },
 ruin_0(t){ // Coluna partida e o tambor que rolou.
  t.peca(TINTA,q=>{laje(q,3,37,19,4);laje(q,5,34,15,3);fuste(q,12,8,34,6,{topo:1.1})});
  t.peca(TINTA,q=>{q.bola(27,35,6.4,6,(x,y,nx,ny)=>{const d=hypot(nx,ny);return P[clamp(F(5.6-nx*1.6-ny*1.8-(d>.8?1:0)-(d<.22?2.4:0)),1,7)]})});
  let x=11,y=14;for(const [a,b] of [[-2,4],[4,4],[-3,4],[3,4]]){t.linha(x,y,x+a,y+b,MAGIA[2]);x+=a;y+=b}
  for(const [u,v] of [[6,12],[7,15],[6,19],[8,23],[7,27],[9,30]])t.caixa(u,v,2,2,u%2?'#2a4a48':'#47725c');
 },
 ruin_1(t){ // Guerreiro que olhou para ela: escudo erguido e a lança quebrada.
  t.peca(TINTA,q=>{laje(q,5,38,26,3)});
  const e=(q,x,y,rx,ry,l=0)=>q.bola(x,y,rx,ry,(a,b,nx,ny)=>P[clamp(F(4.9+l-nx*1.7-ny*2+(q.z.n(a*.5,b*.5)>.68?-1:0)),1,7)]);
  t.peca(TINTA,q=>{q.tubo([[15,28,3.2],[12,33,2.8],[12,38,2.4]],P.slice(2));q.tubo([[21,28,3.2],[25,32,2.8],[24,38,2.4]],P.slice(1,7));e(q,18,22,5.6,7);for(let i=-5;i<=5;i++)q.linha(18+i,27,18+i*1.25,32,P[(i+9)%2?4:2])});
  t.peca(TINTA,q=>{e(q,18,11,4,4.6,.4);q.tubo([[14,6,1.6],[18,3.6,2.2],[23,6,2],[25,11,1.4]],P.slice(3));q.linha(15,11,21,11,TINTA);q.linha(18,11,18,15,TINTA)});
  t.peca(TINTA,q=>{q.tubo([[23,18,2.4],[27,14,2],[28,9,1.8]],P.slice(2));q.linha(28,2,28,20,P[5]);q.poli([26,3,28.5,-1,31,3],P[6])});
  t.peca(TINTA,q=>{e(q,11,22,7,7.6,.5);e(q,11,22,3,3.2,1)});let x=20,y=14;for(const [a,b] of [[-3,5],[3,4],[-2,5]]){t.linha(x,y,x+a,y+b,MAGIA[2]);x+=a;y+=b}
 },
 ruin_2(t){ // Trecho de coluna tombado, com o capitel jônico encostado.
  t.peca(TINTA,q=>{for(let x=9;x<34;x++){const c=31.5+(x-9)*.1;if(x>30&&q.z.n(x*.7,3)>.45)continue;for(let j=-6;j<=6;j++){const u=j/6.4;q.ponto(x,c+j,marmore(q,x,c+j,6.2-abs(u+.45)*3.2-((j+40)%3===0?1.2:0)))}}});
  t.peca(TINTA,q=>q.bola(9,31.5,4.2,6.6,(x,y,nx,ny)=>{const d=hypot(nx,ny);return P[clamp(F(6.2-nx-ny*1.3-(d>.82?1.4:0)-(d<.3?2.6:0)),1,7)]}));
  t.peca(TINTA,q=>{q.poli([17,39,33,39,31,42,19,42],(x,y)=>marmore(q,x,y,5.6-(x-17)*.12));q.caixa(16,37,18,2,P[6]);for(const s of [0,1])q.bola(18+s*14,40,2.6,2.6,(x,y,nx,ny)=>hypot(nx,ny)<.34?P[1]:P[clamp(F(5.4-nx-ny*1.5),2,7)])});
  let x=20,y=26;for(const [a,b] of [[2,4],[-2,3],[3,4]]){t.linha(x,y,x+a,y+b,MAGIA[2]);x+=a;y+=b}
 }
};
/* ── Peças da luta ── Estátua que serve de abrigo, ídolo da onda 34 e o que a plateia joga. */
const trinca=(t,p,c=MAGIA[2])=>{for(let i=1;i<p.length;i++){t.linha(p[i-1][0],p[i-1][1]-1,p[i][0],p[i][1]-1,P[0]);t.linha(p[i-1][0],p[i-1][1],p[i][0],p[i][1],c)}};
/* Hoplita colossal ajoelhado atrás do escudo: 48×62 com a base em (24,56). Quadros: inteira, trincada, cacos. */
function abrigo(n){
 const t=new Pintor(48,62,9),e=(q,x,y,rx,ry,l=0)=>q.bola(x,y,rx,ry,(a,b,nx,ny)=>P[clamp(F(5+l-nx*1.7-ny*2+(q.z.n(a*.45,b*.45)>.68?-1:0)),1,7)]);
 t.peca(TINTA,q=>{laje(q,5,54,38,4);laje(q,8,50,32,4);for(let i=0;i<7;i++)q.caixa(11+i*4,55,2,2,OURO[i%2?1:2])});
 if(n===2){
  t.peca(TINTA,q=>{for(const [x,y,r,l] of [[13,48,5,0],[24,47,6.4,.6],[35,48,4.6,-.4],[18,43,4,.4],[29,42,4.4,.2]])e(q,x,y,r,r*.8,l)});
  t.peca(TINTA,q=>{e(q,38,52,4.4,4.6,.4);q.linha(36,51,40,51,TINTA);q.linha(38,51,38,55,TINTA);q.tubo([[36,48,1],[39,46.6,1.6],[43,49,1]],['#4a1220','#8a2f3c','#c9586a'])});
  t.peca(TINTA,q=>{q.linha(4,47,20,53,P[5],2);q.poli([20,51,25,54,20,55],P[6])});trinca(t,[[20,44],[24,48],[29,45]]);return t;
 }
 t.peca(TINTA,q=>{q.tubo([[17,38,4.4],[13,45,3.6],[14,50,3]],P.slice(2));q.tubo([[31,38,4.4],[35,45,3.4],[33,50,3]],P.slice(1,7));q.tubo([[15,22,5],[13,34,6.4],[12,48,5]],P.slice(1,6))});
 t.peca(TINTA,q=>{e(q,24,28,8.4,10);for(let i=-7;i<=7;i++)q.linha(24+i,36,24+i*1.2,43,P[(i+9)%2?4:2])});
 t.peca(TINTA,q=>{q.tubo([[31,22,3.4],[37,19,3],[38,12,2.6]],P.slice(2));q.linha(38,1,38,46,P[5],2);q.poli([35.5,3,39,-3,42,3],P[6])});
 t.peca(TINTA,q=>{e(q,24,14,5.4,6.2,.4);q.tubo([[17,9,2],[21,4.4,3],[27,3.6,3],[32,8,2.4],[33,15,1.4]],['#3a1a28','#6d3040','#a05058','#c98a80']);q.linha(20,14,28,14,TINTA);q.linha(24,14,24,20,TINTA)});
 t.peca(TINTA,q=>{q.bola(20,34,12.4,13,(x,y,nx,ny)=>{const d=hypot(nx,ny);return d>.86?BRONZE[clamp(F(3.2-nx*1.4-ny*1.6),0,4)]:d>.78?TINTA:P[clamp(F(4.4-nx*1.6-ny*1.9),1,7)]});gorgona(q,20,34,1.02,{c:P.slice(2),pele:P.slice(3),olho:MAGIA[2]})});
 if(n===1)for(const l of [[[11,26],[15,31],[13,37],[18,42],[16,47]],[[28,22],[25,27],[29,31],[26,37]],[[22,9],[26,13],[24,18]]])trinca(t,l);
 return t;
}
/* Ídolo: coluna curta com a cabeça da górgona. Quadros: olhos fechados, acordando, abertos, trincado, quebrado. */
function idolo(n){
 const t=new Pintor(56,64,12),pedra=P.slice(2),X=28,Y=6;
 t.peca(TINTA,q=>{laje(q,X-14,Y+52,28,4);laje(q,X-11,Y+48,22,4)});
 if(n===4){t.peca(TINTA,q=>{fuste(q,X,Y+41,Y+48,7,{topo:1})});t.peca(TINTA,q=>{for(const [x,y,r] of [[-11,50,4.4],[11,50,5],[5,45,3.6],[-6,45,3.4]])q.bola(X+x,Y+y,r,r*.8,pedra)});trinca(t,[[X-8,Y+46],[X,Y+50],[X+9,Y+47]]);return t}
 t.peca(TINTA,q=>{fuste(q,X,Y+34,Y+48,7);laje(q,X-10,Y+31,21,4);q.caixa(X-10,Y+33,21,1,OURO[2])});
 if(n===2)t.brilho(X,Y+18,17,16,'#c06bff',.6);
 gorgona(t,X,Y+19,1.6,{c:n===2?['#10261f','#1c443b','#2f6f5c','#589a76','#b8f0a8']:['#151028','#2f2849','#4c4366','#736989','#a197ab'],pele:P.slice(2),olho:n===0?P[2]:n===1?MAGIA[1]:'#ffffff'});
 for(const s of [-1,1]){const x=R(X+s*3.3);t.caixa(x-2,Y+18,5,3,TINTA);if(n===0||n===3&&s>0)t.caixa(x-2,Y+19,5,1,P[4]);else{t.caixa(x-2,Y+18,5,3,n===1?MAGIA[0]:MAGIA[2]);t.caixa(x-1,Y+18,3,n===2?3:2,n===1?MAGIA[1]:'#ffffff')}}
 if(n===3){trinca(t,[[X-6,Y+9],[X-3,Y+13],[X-5,Y+18],[X-1,Y+24]]);trinca(t,[[X+7,Y+11],[X+4,Y+16],[X+7,Y+21]])}
 return t;
}
/* O que voa da arquibancada: rosa, moeda, coração, louro · pedra, tomate, osso, sandália. */
function jogado(n){
 const t=new Pintor(12,12,3),V=['#1d4a34','#2f7348','#5aa45c','#9ad87e'];
 [q=>{q.linha(6,6,6,11,V[2]);q.linha(6,9,8,8,V[3]);q.bola(6,4,3,2.8,RUBRO.slice(1));q.ponto(5,3,'#ffb0a0');q.ponto(7,5,RUBRO[0])},
  q=>{q.bola(6,6,4,4,OURO);q.caixa(5,4,2,4,OURO[1]);q.caixa(5,4,1,4,OURO[4])},
  q=>{q.bola(3.8,4.4,2.3,2.3,RUBRO.slice(2));q.bola(8,4.4,2.3,2.3,RUBRO.slice(2));q.poli([1.6,5.4,10.4,5.4,6,10.6],RUBRO[3]);q.ponto(3,3,'#fff')},
  q=>{for(const s of [-1,1])for(let i=0;i<4;i++)q.bola(6+s*(3.8-i*.6),9-i*2.2,1.5,1,OURO.slice(1))},
  q=>q.bola(6,6,4,3.4,P.slice(1,7)),
  q=>{q.bola(6,6.4,3.8,3.4,['#5a1010','#a02018','#dc3c24','#ff7a50']);q.caixa(5,2,3,2,V[2])},
  q=>{q.linha(3,9,9,3,'#e6d8ad',2);for(const [x,y] of [[2,9],[4,10],[8,2],[10,3]])q.bola(x,y,1.2,1.2,['#b09868','#e6d8ad','#fffdf0'])},
  q=>{q.poli([1,8,11,7,11,9,2,10],'#8a5a2c');q.linha(3,8,6,4,'#5a3222');q.linha(9,7,6,4,'#5a3222')}][n](t);
 return t.contorno(TINTA);
}
const tira=l=>{const f=new Tela(l[0].w*l.length,l[0].h);l.forEach((t,i)=>f.colar(t,i*t.w,0));return f};
/* Gente das laterais (de frente) e da mureta de baixo (de costas): uma linha por quadro. */
const TIPOS_FRENTE=12,TIPOS_COSTAS=8;
function folhaGente(){
 const f=new Tela(12*16,3*18+3*20),r=sorteio(5150),l=[];for(let i=0;i<TIPOS_FRENTE;i++){const g=sorteiaGente(r);if(i===3)g.t='caveira';if(i===8)g.t='guarda';if(i===5)g.t='povo';l.push(g)}
 for(let q=0;q<3;q++)l.forEach((g,i)=>{const t=new Pintor(16,18,1);t.peca('#160b1e',c=>gente(c,5,16,g,q,{grande:true}));f.colar(t,i*16,q*18)});
 for(let q=0;q<3;q++)for(let i=0;i<TIPOS_COSTAS;i++){
  const t=new Pintor(24,20,1),toga=mist(TOGA[(i*4+1)%9],'#1a0c24',.62),luz=mist(TOGA[(i*4+1)%9],'#b79cff',.3),cab=mist(CABELO[i%5],'#120818',.5),pe=mist(PELE[i%4],'#2a1535',.5),s=q?2:0;
  t.peca('#0a0510',c=>{c.poli([5,20,6,13-s,9,11-s,15,11-s,18,13-s,19,20],(x,y)=>y<13-s?luz:toga);c.linha(8,14-s,14,19,luz);c.bola(12,7.6-s,3.4,3.8,(x,y,nx,ny)=>ny<-.55?mist(CABELO[i%5],'#b79cff',.4):cab);if(i%3===0){c.ponto(9,6-s,'#8fbf5a');c.ponto(11,5-s,'#a8d46a');c.ponto(14,5-s,'#8fbf5a');c.ponto(15,7-s,'#a8d46a')}
   if(i===2){c.caixa(9,3-s,7,5,mist(BRONZE[3],'#1a0c24',.3));c.caixa(11,-1+3-s,3,3,RUBRO[2])}
   if(q)for(const k of [-1,1]){if(q===2&&k===(i%2?1:-1))continue;c.tubo([[12+k*5,13-s,1.7],[12+k*7.4,8,1.4],[12+k*7,3,1.2]],()=>toga);c.bola(12+k*7,2,1.4,1.4,()=>pe)}});
  f.colar(t,i*24,54+q*20);
 }
 return f;
}
/* Estandartes de pano, rubro e roxo, em seis passos de vento. */
function estandartes(){
 const f=new Tela(18*6,46*2);
 [RUBRO,ROXO].forEach((c,n)=>{for(let q=0;q<6;q++){const t=new Pintor(18,46,4),a=q/6*PI*2,x=(i,y)=>i+sin(a-y*.16)*(y/40)*2.2;
  t.peca(TINTA,k=>{for(let y=3;y<42;y++)for(let i=-6;i<=6;i++){if(y>34&&abs(i)<(y-34)*.8)continue;const u=x(i,y),v=2.2+cos(a-y*.16)*.9-i*.08+(p1(i,y)?-.7:0);k.ponto(9+u,y,abs(i)===6||y===4?OURO[v>2?3:2]:c[clamp(F(v+trama(i+8,y)*.8),0,4)])}k.caixa(1,1,17,2,OURO[2]);k.caixa(1,1,17,1,OURO[4])});
  const u=9+x(0,18);if(n)gorgona(t,u,18,.62,{fundo:c[0]});else{for(const s of [-1,1])for(let j=0;j<6;j++){const b=-.8+j*.44;t.bola(u+s*(4.4*cos(b)+.4),18+5*sin(b),1.2,.8,OURO.slice(1),{giro:s*(b+1.2)})}t.bola(u,18,1.4,1.4,MAGIA)}
  f.colar(t,q*18,n*46)}});
 function p1(i,y){return (i*5+y*3)%17===0}
 return f;
}
/* A dona do trono, sentada: as mãos nas esferas de ouro, os dedos batendo de tédio e a cauda dobrada no
   degrau. Mesmas cores da Medusa que desce para lutar, na meia-luz do templo. Tudo cabe entre as colunas e
   acaba atrás da sacada (linha 43), sem passar por cima do tapete. */
const TRONA=[64,44];
function vulto(){
 const som=c=>{const [r,g,b]=mist(c,'#1c1238',.2);return '#'+[r,g,b].map(v=>R(v).toString(16).padStart(2,'0')).join('')};
 const [L,A]=TRONA,f=new Tela(L*8,A),pele=['#4a2636','#7d4a4c','#b57a62','#dfa982','#f6d3aa'].map(som),cobra=['#0a1f28','#12403e','#1d6b52','#3fa56e','#93dc88'].map(som),manto=['#1e0719','#4a0f30','#821c44','#ba3654','#e5686c'].map(som),marfim=['#6b5872','#a38f9f','#d6c6c4','#f5ebde'].map(som),louca=['#8d7c90','#b9a7ae','#e2d4cd','#f6ebe0','#fffaf2'].map(som);
 for(let q=0;q<8;q++){const t=new Pintor(L,A,6),a=q/8*PI*2,ar=q>1&&q<6?-1:0,pisca=q===6;
  // Ponta da cauda, que sobe e balança ao lado do trono.
  const cauda=[[32,36,4.2],[27,38.5,4.2],[23,41.5,3.6],[29,43,3.2],[38,42.6,2.9],[46,42,2.5],[52,39,2],[54.5+sin(a)*.8,34,1.5],[53.5+sin(a+.8)*1.5,29.5,1.1],[56+sin(a+1.5)*2,26,.7]];
  const losango=(x,y)=>{t.ponto(x,y-1,cobra[1]);t.caixa(x-1,y,3,1,cobra[1]);t.ponto(x,y+1,cobra[1])};
  t.peca(TINTA,k=>{k.tubo(cauda.slice(3),cobra)});
  // Cabelo de trás, em leque curto na frente do encosto.
  t.peca(TINTA,k=>{for(let i=0;i<9;i++){const b=PI*1.02+(i+.5)/9*PI*.96,l=i%2?1.5:1.85,p=[];for(let j=0;j<6;j++){const r=3+j*l,w=b+sin(a+j*.9+i*1.9)*.24*(j/5);p.push([32+cos(w)*r*1.12,18+ar+sin(w)*r*.86,1.3-j*.1])}k.tubo(p,cobra);k.bola(p[5][0],p[5][1],1.5,1.1,cobra)}});
  // Tronco: pescoço, colar, couraça de ouro, cintura e o cinto por cima do começo da cauda.
  t.peca(TINTA,k=>{
   k.tubo(cauda.slice(0,4),cobra);
   k.poli([27,27+ar,37,27+ar,35,33,36,37,28,37,29,33],(x,y)=>marfim[clamp(F(3.5-(x-27)*.2-(x%3?0:1)+trama(x,y)*.5),0,3)]);k.caixa(31,24+ar,3,4,pele[1]);
   k.linha(27,27+ar,32,30+ar,manto[3]);k.linha(37,27+ar,32,30+ar,manto[2]);k.caixa(31,30+ar,3,2,MAGIA[2]);k.ponto(31,30+ar,MAGIA[3]);
   k.caixa(27,35,11,2,OURO[2]);k.caixa(27,35,11,1,OURO[4]);k.caixa(31,35,3,2,MAGIA[2]);
  });
  losango(25,40);losango(38,42);losango(46,41);
  // Panos roxos que caem do cinto.
  for(const [x,h] of [[29,6],[35,5]]){t.caixa(x-1,37,3,h,TINTA);t.caixa(x-1,37,2,h-1,manto[3]);t.caixa(x,37,1,h-1,manto[2])}
  // Braços abertos até as esferas: ombro, cotovelo e mão, cada um com o seu contorno.
  for(const e of [-1,1]){const X0=e<0?32:32;t.peca(TINTA,k=>{k.tubo([[X0+e*5.6,28+ar,1.7],[X0+e*9.4,31.6,1.35],[X0+e*13.6,29,1.15]],pele)});t.caixa(X0+e*8-(e<0?1:0),30+(ar?0:1),2,1,OURO[3]);
   for(let d=0;d<3;d++)t.ponto(X0+e*(13+d),28+(e>0&&q%4===d+1?-1:0),pele[3+(d&1)])}
  // Rosto.
  t.peca(TINTA,k=>{k.bola(32,19+ar,3.6,4.5,louca)});
  // Diadema de ouro sobre a máscara de porcelana e a lágrima pintada.
  t.caixa(29,14+ar,7,2,OURO[2]);t.caixa(29,14+ar,7,1,OURO[4]);t.ponto(32,13+ar,OURO[3]);t.ponto(32,14+ar,MAGIA[3]);t.caixa(34,21+ar,1,2,OURO[3]);
  // Duas cobras curtas emolduram o rosto.
  t.peca(TINTA,k=>{for(const e of [-1,1]){const p=[[32+e*3,15+ar,1.3],[32+e*5.4,17.5+ar,1.2],[32+e*(6+sin(a+e)*.6),21+ar,1.1],[32+e*(5.4+sin(a+e)*1.1),24+ar,1]];k.tubo(p,cobra);k.bola(p[3][0],p[3][1]+.6,1.4,1.2,cobra)}});
  const y=19+ar;for(const e of [-1,1]){const x=e<0?29:33;t.caixa(x,y-1,3,1,'#6a3f86');t.caixa(x+(e<0?0:1),y,2,1,pisca?louca[0]:'#ffd23f');if(!pisca)t.ponto(e<0?30:34,y,'#fffbd0')}
  t.ponto(32,y+1,louca[1]);t.caixa(31,y+3,3,1,'#8a2340');
  // Nada passa da sacada.
  const n=new Tela(L,A);for(let j=0;j<A-1;j++)for(let i=0;i<L;i++){const o=(j*L+i)*4;if(t.d[o+3])n.ponto(i,j,[...t.d.slice(o,o+4)])}
  f.colar(n,q*L,0)}
 return f;
}
if(!so||so==='pecas'){
 const G=n=>path.join(A,'grecia/'+n+'.png');
 for(const [n,fn] of Object.entries(PECAS)){const t=new Pintor(36,44,5);fn(t);dobro(t).salvar(G(n));PECAS[n]=t}
 const [m,brilha]=circulo(),pe=folhaGente(),es=estandartes(),vu=vulto();m.salvar(G('mosaico'));brilha.salvar(G('selo'));pe.salvar(G('gente'));es.salvar(G('estandartes'));vu.salvar(G('vulto'));
 const ab=tira([0,1,2].map(abrigo)),id=tira([0,1,2,3,4].map(idolo)),jo=tira([0,1,2,3,4,5,6,7].map(jogado));ab.salvar(G('abrigo'));id.salvar(G('idolo'));jo.salvar(G('jogados'));mostra('gr-luta',ab,5);mostra('gr-idolo',id,5);mostra('gr-jogados',jo,8);
 mostra('gr-pecas',folha(Object.values(PECAS),7,5));mostra('gr-mosaico',m,5);mostra('gr-selo',new Pintor(m.w,m.h).colar(m).colar(brilha),5);mostra('gr-gente',pe,5);mostra('gr-estandartes',es,5);mostra('gr-vulto',vu,5);
}
module.exports={P,OURO,BRONZE,RUBRO,ROXO,MAGIA,FERRO,TINTA};
