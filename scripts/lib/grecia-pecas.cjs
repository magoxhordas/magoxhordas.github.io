/* Peças soltas dos golpes da Quimera e da Medusa: fogo, argola, bola, chifre e letra que saem do
   chão, poça e gota de veneno, flecha e coluna de pedra. Um pixel vale duas unidades de jogo. */
const {Tela}=require('./escultor.cjs'),{Pintor}=require('./pintor.cjs'),{TRAMA}=require('./escultor.cjs');
const {sin,cos,PI,min,max,abs,hypot,sqrt,round:R,floor:F}=Math,TINTA='#130f1c';
const FOGO=['#5a1016','#a82218','#e04a1a','#ff8a24','#ffc247','#fff0a8'],PEDRA=['#0e0a1c','#231c3e','#3d345a','#5f5580','#8a80a4','#b4abc0','#e8dede'],OURO=['#5a3018','#94581f','#cf8c34','#f4c566'];
const VENENO=['#12301c','#2a6a2c','#58b03a','#a6e650','#eaffb0'];
const tr=(x,y)=>TRAMA[(y&3)*4+(x&3)],sorte=(x,y=0)=>{const n=sin(x*127.1+y*311.7)*43758.5453;return n-F(n)};
/* Fogo rasteiro: cinco línguas que se revezam, presas a uma base de brasa. */
function fogo(i){
 const t=new Tela(40,52),a=i/8*PI*2,pe=47;
 for(let y=2;y<pe+3;y++)for(let x=1;x<39;x++){
  let v=-9;for(let n=0;n<5;n++){const cx=20+(n-2)*6.4,h=[15,25,34,27,17][n]*(1+.2*sin(a+n*2.1)),u=(pe-y)/h;if(u<-.1||u>1)continue;const w=(6.2-abs(n-2)*.5)*(1-u)**.7*(1+.25*sin(u*3)),bal=sin(a*1+u*4.4+n*1.9)*3.4*u,d=abs(x-cx-bal)/max(.6,w);v=max(v,1-d*d-u*.35)}
  const base=1-((x-20)/18)**2-((y-pe)/3.4)**2;v=max(v,base*.7);if(v<=0)continue;t.ponto(x,y,FOGO[max(0,min(5,F(v*6.4+tr(x,y)*.7)))]);
 }
 t.contorno('#2a060c');return t;
}
/* Labareda pequena, da argola do circo. */
function chispa(i){
 const t=new Tela(14,20),a=i/6*PI*2;for(let y=1;y<19;y++)for(let x=1;x<13;x++){const u=(17-y)/(14+sin(a)*1.6);if(u<-.08||u>1)continue;const w=5*(1-max(0,u))**.62*(u<.12?.8:1),d=abs(x-6.5-sin(a+u*4)*2.2*u)/max(.6,w),v=1-d*d-u*.3;if(v>0)t.ponto(x,y,FOGO[max(1,min(5,F(v*6+tr(x,y)*.7)))])}
 t.contorno('#4a0c14');return t;
}
/* Bola de fogo da tabelinha: miolo claro, casca que gira e três línguas atrás. */
function bola(i){
 const t=new Tela(34,34),a=i/6*PI*2;for(let y=0;y<34;y++)for(let x=0;x<34;x++){
  const u=x-16.5,v=y-16.5,d=hypot(u,v),g=Math.atan2(v,u),r=11+2.4*abs(sin(g*2.5+a))+1.4*sin(g*5-a*2);if(d>r)continue;const k=5.6-d/r*4.6+(sin(g*3+a+d*.5)>.55?-1.1:.2)+tr(x,y)*.6;t.ponto(x,y,FOGO[max(0,min(5,F(k)))]);
 }
 t.contorno('#4a0c14');t.caixa(12,11,4,3,'#ffffff');return t;
}
/* Chifre que fura o piso: 0-2 sobe, 3-5 parado, 6-7 afunda. Curvo, com anéis. */
const CHIFRE=['#2b1c1c','#5a4236','#927659','#cbb088','#efe0b8','#fffbe8'];
function chifre(i){
 const t=new Tela(38,54),k=[.34,.8,1.1,1,1,1,.62,.24][i],pe=48,H=42*k,n=60;
 for(let q=0;q<=n;q++){const u=q/n,y=pe-H*sin(u*1.36)/sin(1.36),x=13+u*u*17*k,r=8*(1-u)**.8+.5,anel=F(u*11*k)%1===0&&(u*8.6)%1<.24;for(let e=-r;e<=r;e+=.5){const v=e/r,b=3.5-v*1.7+(anel?-1.5:0)+tr(F(x+e),F(y))*.6;t.ponto(R(x+e),R(y),CHIFRE[max(0,min(5,F(b+(u>.82?.8:0))))])}}
 t.contorno(TINTA);
 for(let q=0;q<11;q++)t.caixa(R(14+(sorte(q)-.5)*28),pe-F(sorte(q,2)*4)+1,2+q%3,2,PEDRA[2+q%4]);
 if(i<3||i>5)for(let q=0;q<9;q++)t.caixa(R(16+(sorte(q,i)-.5)*30),R(pe-4-sorte(i,q)*24),1+q%2,1+q%2,PEDRA[3+q%4]);return t;
}
/* O berro em pedra: 0 é o B, 1 é o É. */
function letra(i){
 const t=new Tela(26,42),V='......',m=i?['..####','.####.',V,'######','######','##....','##....','#####.','#####.','##....','##....','######','######']:[V,V,V,'#####.','######','##..##','##..##','#####.','#####.','##..##','##..##','######','#####.'];
 m.forEach((l,y)=>[...l].forEach((q,x)=>{if(q==='#')for(let v=0;v<3;v++)for(let u=0;u<4;u++){const X=1+x*4+u,Y=1+y*3+v,cima=v===0&&m[y-1]?.[x]!=='#',lado=u===3&&l[x+1]!=='#',baixo=v===2&&m[y+1]?.[x]!=='#';t.ponto(X,Y,cima?PEDRA[6]:baixo||lado?PEDRA[2]:PEDRA[max(3,min(5,F(4.4+tr(X,Y)*.9-(sorte(F(X/2),F(Y/2)+i*9)>.86?1.6:0))))])}}));
 t.contorno(TINTA);return t;
}
/* Poça rasa da serpente. 0-5 é só a beira escura e 6-11 o miolo: desenhando todas as beiras antes,
   as poças vizinhas se juntam num rastro só. */
function poca(i){
 const t=new Tela(40,24),beira=i<6,a=i%6/6*PI*2;for(let y=0;y<24;y++)for(let x=0;x<40;x++){
  const u=(x-19.5)/17,v=(y-11.5)/9,g=Math.atan2(v,u),d=hypot(u,v)/(1+.08*sin(g*3+1)+.05*sin(g*5+a));if(d>(beira?1.08:.97))continue;
  if(beira){t.ponto(x,y,'#0c2416');continue}
  const onda=sin(u*7+v*4+a)+sin(v*9-a+u*3);t.ponto(x,y,['#2a6a2c','#3d8a32','#58b03a','#a6e650'][onda>1.45&&d<.6?3:onda>.7?2:tr(x,y)*.7+onda*.3<-.42?0:1]);
 }
 if(!beira){const n=(i%6);if(n<4){t.linha(24-n,9,28+n,9,VENENO[4]);t.linha(23-n,10,23-n,11,VENENO[3]);t.linha(29+n,10,29+n,11,VENENO[3])}t.linha(10,13,14,13,VENENO[3])}
 return t;
}
/* Jorro: coroa de líquido que abre para os lados, de ponta gorda, e despenca. */
function jorro(i){
 const t=new Tela(48,46),pe=40,k=[.34,.74,1,1.04,.92,.68,.4,.16][i],abre=[.2,.5,.8,1,1.15,1.3,1.4,1.45][i];
 for(let y=0;y<pe+3;y++)for(let x=0;x<48;x++){
  let v=-9;for(const [dx,h0,w0] of [[0,31,4.6],[-7.5,25,3.9],[7.5,27,3.9],[-14,15,3.2],[14,14,3.2]]){
   const h=h0*k,u=(pe-y)/h;if(u<-.1||u>1)continue;const q=max(0,u),cx=24+dx*(.62+abre*.42*q*q)+sin(q*5+i+dx)*.6,w=w0*(1-.42*sin(min(1,q*1.25)*PI))*(q>.82?sqrt(max(0,1-((q-.82)/.18)**2)):1)*(i>4?1-q*.3:1),d=(x-cx)/max(.5,w);if(abs(d)<=1)v=max(v,1-d*d*.7-max(0,d)*.5-q*.12+(q>.7?.22:0));
  }
  const b=1-((x-24)/(19*min(1,.5+k)))**2-((y-pe)/3.2)**2;v=max(v,b*.62);if(v>0)t.ponto(x,y,VENENO[max(1,min(4,F(v*3.5+.7+tr(x,y)*.7)))]);
 }
 for(let n=0;n<7;n++)if(i>1&&i<7){const l=(n-3)*6.2*(.5+abre*.42),alto=(30-abs(n-3)*4)*k+(i<5?5+n%2*3:-2),x=R(24+l),y=R(pe-alto);if(y>1&&x>1&&x<45){t.caixa(x,y,2,3,VENENO[3]);t.ponto(x,y,VENENO[4])}}
 t.contorno('#0c2416');return t;
}
/* Pingo comprido, com a ponta para cima. */
function gota(i){const t=new Tela(16,16),e=[0,.5,1,1,.5,0][i];for(let y=1;y<15;y++){const u=(y-1)/13,w=u<.62?3.4*(u/.62)**1.4:3.4*sqrt(max(0,1-((u-.62)/.38)**2)),b=sin(u*5+i)*e*.6;for(let x=-F(w);x<=F(w);x++)t.ponto(R(8+x+b),y,VENENO[x<-w*.3?3:x>w*.4?1:2])}t.contorno('#0a1a14');t.caixa(6,8,1,3,VENENO[4]);return t}
/* Coluna de pedra com ponta de presa, que rompe o chão: 0-2 sobe · 3-5 parada · 6-7 racha. */
function presa(i){
 const t=new Tela(36,64),k=[.3,.75,1.08,1,1,1,.7,.3][i],h=44*k,pe=57;
 for(const [cx,l,e] of [[18,9,1],[8,5,.55],[28,5.5,.62]])for(let y=0;y<h*e;y++){const u=y/(h*e),w=l*(1-u**1.6),bal=sin(u*2.4+cx)*2.4*u;for(let x=-F(w);x<=w;x++){const q=x/max(1,w),v=4.4-q*1.7-(y%7===0?1:0)+tr(x+20,y)*.6;t.ponto(R(cx+x+bal),pe-y,PEDRA[max(0,min(6,F(v+(u>.8?1:0))))])}}
 t.contorno(TINTA);for(let n=0;n<12;n++)t.caixa(R(18+(sorte(n)-.5)*30),pe-F(sorte(n,2)*3)+1,1+n%3,2,PEDRA[2+n%4]);
 if(i<3||i>5)for(let n=0;n<12;n++)t.caixa(R(18+(sorte(n,i)-.5)*34),R(pe-4-sorte(i,n)*30),1+n%2,1+n%2,PEDRA[3+n%4]);
 if(i>5)t.linha(18,pe,15,R(pe-h*.8),'#c06bff');return t;
}
/* Flecha de olho de cobra, apontada para a direita. */
function flecha(i){const t=new Tela(40,12),c=['#5a1a86','#a83bd0','#e07bff','#fff0ff'];t.caixa(6,5,24,2,c[1]);t.linha(6,5,29,5,c[2]);t.poli([28,1,38,6,28,11],c[2]);t.poli([29,3,36,6,29,6],c[3]);for(let n=0;n<4;n++){t.linha(4+n*3,5,1+n*3,2+(i&1),c[1+n%2]);t.linha(4+n*3,6,1+n*3,9-(i&1),c[n%2])}t.contorno('#1c0a2e');return t}
/* Cabeça de estátua rolando: a cara gira, a luz fica parada. */
function cabecao(i){
 const t=new Tela(48,48),a=i/8*PI*2,ca=cos(a),sa=sin(a),r=20;
 for(let y=-22;y<=22;y++)for(let x=-22;x<=22;x++){
  const u=x*ca+y*sa,v=-x*sa+y*ca,alto=v<0?r:r+1.5*(1-abs(u)/r),d=hypot(u,v*(r/alto));if(d>r+(v>4||v<-8?sin(atan2_(v,u)*14)*1.1:0))continue;
  const nx=x/r,ny=y/r,nz=sqrt(max(0,1-nx*nx-ny*ny));let k=2.4+(-nx*.5-ny*.7+nz*.55)*3.2+tr(x+30,y+30)*.6;
  const ax=abs(u);k=k*.72+1.1;let c=null;
  if(v<-8-ax*.18)k+=(hypot((u+40)%6-3,(v+40)%5-2.5)<1.6?1.2:-1.3);        // cachos em bolinha
  else if(v>8+(ax>9?-7:0)&&!(ax<5&&v<13))k+=((F(u+40)%4)<1?-1.4:.3);      // barba em mechas
  if(ax>2.6&&ax<9.4&&v>-6&&v<1.4){const e=hypot((ax-6)/3.4,(v+2.2)/3.4);c=e<.62?(hypot(ax-5.2,v+1.6)<1.1?0:6):e<1?0:null} // olhos arregalados
  if(ax>2.6&&ax<9&&abs(v+7.4-(ax-6)*.25)<.8)c=0;                         // sobrancelha
  if(ax<2&&v>-3&&v<5)k+=u<0?1.4:-1.2;if(ax<3&&abs(v-5)<.6)c=1;            // nariz
  if(hypot(u/5,(v-10)/3.6)<1)c=v<8.4?6:0;                                // boca aberta de susto
  if(c!==null)k=c+.1;
  t.ponto(24+x,24+y,PEDRA[max(0,min(6,F(k)))]);
 }
 t.contorno(TINTA);return t;
}
const atan2_=Math.atan2;
module.exports={flecha,cabecao,fogo,chispa,bola,chifre,letra,poca,jorro,gota,presa,FOGO,PEDRA,VENENO};
