/* O que os golpes do bestiário deixam no chão: raízes, espinhos de cristal,
   labaredas, rachaduras e a runa do cultista. Uma linha por efeito, sete quadros.
   A ordem das linhas está em LINHAS e é a mesma de src/enemies/bestiario.js. */
const {Tela}=require('./escultor.cjs'),{tr,grampo,volume}=require('./boneco.cjs'),{cristal}=require('./neve.cjs');
const {sin,cos,PI,min,max,abs,round:R,floor:F}=Math,W=56,H=64,X=28,Y=52,NQ=7;
const CASCA=['#160c0f','#33201c','#573829','#825a38','#b48a52'],TERRA=['#2a1a14','#4a3022','#74502f','#a07844'],SEIVA=['#2f6b1c','#74c22e','#d2ff6a'];
const BRASA=['#5a1408','#b23a0c','#f07a1c','#ffc24a','#fff3b8'],GELO=['#12365e','#1f5f96','#3a95cc','#76cdef','#c2f2ff','#ffffff'];
const sobe=[.34,.82,1,.97,.92,.62,.26];
const torrao=(q,i,cs,n=9)=>{for(let k=0;k<n;k++){const a=k*2.4,u=(i+.6)/6,r=6+k%4*3+u*9,h=sin(min(1,u*1.3)*PI)*(9+k*5%13);if(u>.85&&k%2)continue;q.caixa(R(X+cos(a)*r),R(Y+sin(a)*r*.4-h),k%3?2:3,2,cs[1+k%3])}};
function raiz(q,i){
 const g=sobe[i],pontas=[[-9,5,20,2.6],[8,6,24,2.8],[0,0,42,4.6]];
 q.bola(X,Y+1,11+min(i,2),3.4,()=>TERRA[0]);
 for(const [dx,raio,h,w] of pontas)q.peca('#120a12',p=>{const a=h*g,s=dx<0?-1:1,pts=[0,.3,.6,.82,1].map(u=>[X+dx*.7+s*sin(u*3)*(dx?5:3.4)+dx*u*.7,Y+raio*.3-a*u,w*(1-u)**.75+.5]);p.tubo(pts,(x,y,nx,ny,d,l)=>{if(i<5&&R(d+l*3)%9===0)return SEIVA[1+(i&1)];return CASCA[grampo(2.6-nx*1.5-ny*.6+(R(d*.7+l*2)%4===0?-1:0)+tr(x,y)*.7,4)]});const e=pts[3];p.linha(e[0],e[1],e[0]+s*4,e[1]-3,CASCA[2])});
 for(let k=-9;k<=9;k+=3)q.caixa(X+k,Y+1+(k&1),3,2,TERRA[1+(abs(k)%3)]);
 if(i<5)torrao(q,i,TERRA);
}
function espinho(q,i){
 const g=sobe[i];q.bola(X,Y+1,12,3.4,()=>GELO[0]);
 for(const [a,b,h,w] of [[-7,-13,17,2.6],[7,13,19,2.8],[-3,-5,27,3.2],[4,5,24,3],[0,1,40,4]])q.peca('#120a12',p=>{const e=[X+b*(.6+g*.4),Y-h*g];cristal(p,[X+a,Y+2],e,w*(.5+g*.5),undefined,i>4?-1:0)});
 for(let k=0;k<9;k++){const a=k*2.3,r=9+i*2.4;if(i<5||k%2)q.caixa(R(X+cos(a)*r),R(Y+sin(a)*r*.4-max(0,sin((i+1)/7*PI))*(k*4%15)),k%3?1:2,2,GELO[3+k%3])}
}
function labareda(q,i){
 const h=[16,34,44,42,34,20,9][i],w=[9,11,10,9,7,5,3][i];
 q.bola(X,Y+1,13-i*.8,4,(x,y)=>BRASA[tr(x,y)>0?1:0]);
 for(let j=0;j<=h;j++){const u=j/h,l=w*(1-u)**.6*(.72+.28*sin(u*9+i*1.7)),s=sin(u*5+i*1.9)*u*5;for(let a=-R(l);a<=R(l);a++){const c=u*2.1+abs(a)/(l+.4)*1.9+tr(X+a,j)*.6;if(i>4&&tr(X+a,j)>.1&&j%2)continue;q.ponto(R(X+a+s),Y-j,BRASA[grampo(4.7-c-(i>3?(i-3)*.6:0),4)])}}
 for(let k=0;k<10;k++){const u=((k*.37+i*.17)%1);q.caixa(R(X+sin(k*3+u*4)*(8+u*7)),R(Y-u*(h+12)),u<.5?2:1,2,BRASA[grampo(4-u*3,4)])}
}
/* Rachadura no chão, em perspectiva. Cresce até o quadro 5; o 6 é ela aberta e acesa. */
const racha=(luz,fundo)=>(q,i)=>{
 const g=min(1,(i+1)/6);
 for(let b=0;b<7;b++){let x=X,y=Y-6,a=b/7*PI*2+.3;const n=R((7+b*3%4)*g);for(let k=0;k<n;k++){const p=2.7,bx=x+cos(a)*p,by=y+sin(a)*p*.52;q.linha(x,y+1,bx,by+1,luz[i>4?1:0]);q.linha(x,y,bx,by,k<n*.6?fundo[0]:fundo[1]);if(k<n*.45)q.linha(x+1,y,bx+1,by,i>3?luz[i>5?2:1]:fundo[0]);x=bx;y=by;a+=sin(b*7+k*2.1)*.62;if(k===3&&b%2){const e=a+.9;q.linha(x,y,x+cos(e)*5*g,y+sin(e)*3*g,fundo[1])}}}
 q.bola(X,Y-6,2.4+g*1.6,1.4+g,()=>i>3?luz[2]:fundo[0]);
};
function runa(q,i){
 const k=(i+1)/7,cs=[BRASA[1],BRASA[2],BRASA[3]],cy=Y-8,P=(a,r)=>[X+cos(a)*r,cy+sin(a)*r*.56],liga=(a,b,c)=>q.linha(...a,...b,c);
 const n=16;for(let j=0;j<n;j++)if(j/n<k*1.3){const a=j/n*PI*2-PI/2;liga(P(a,25),P(a+PI*2/n,25),cs[i>4?2:1]);if(j%2===0)liga(P(a,25),P(a,21.4),cs[1])}
 if(i>0)for(let j=0;j<4;j++){const a=j/4*PI*2-PI/2;liga(P(a,18),P(a+PI/2,18),cs[i>3?2:0])}
 if(i>1)for(let j=0;j<3;j++){const a=j/3*PI*2-PI/2;liga(P(a,14),P(a+PI*2/3,14),cs[i>4?2:1])}
 if(i>2){q.bola(X,cy,4,2.4,()=>cs[2]);q.caixa(X-1,cy-1,2,3,BRASA[0])}
}
const LINHAS={raiz,espinho,labareda,racha_seiva:racha(SEIVA,['#140d0a','#2c1c12']),racha_gelo:racha([GELO[2],GELO[4],GELO[5]],['#08203c','#16406c']),racha_areia:racha(['#a5742f','#e6b45c','#fff0b8'],['#2b170b','#5e3a1a']),racha_brasa:racha([BRASA[1],BRASA[2],BRASA[4]],['#160507','#3a0d08']),runa};
function folha(){const t=new Tela(W*NQ,H*Object.keys(LINHAS).length);Object.values(LINHAS).forEach((f,l)=>{for(let i=0;i<NQ;i++){const q=new Tela(W,H);f(q,i);t.colar(q,i*W,l*H)}});return t}
module.exports={W,H,Y,NQ,LINHAS,folha};
