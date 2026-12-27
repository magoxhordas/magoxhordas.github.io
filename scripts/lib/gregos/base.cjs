/* O que os quatro da Arena das Górgonas têm em comum: medidas do quadro, cores, carimbos de pixel
   para rosto e emblema, rastro de golpe e o jeito de cair aos pedaços. */
const {Tela}=require('../escultor.cjs'),B=require('../boneco.cjs'),{chave}=require('../piratas.cjs'),{Talhe,cruz}=require('../talhe.cjs');
const {TINTA,soma,norma,mist,u01,suave,grampo,vista,passo,esqueleto,sorte}=B;
const {sin,cos,PI,min,max,abs,hypot,round:R,floor:F,sqrt,atan2}=Math;
const N=120,CX=60,PE=97;
const C={
 roxo:['#1a0d30','#33195a','#5b2c8e','#8f4cc6','#c78aee','#f1d2ff'],
 osso:['#4a3a38','#94795f','#cdb68c','#efe2bd','#fffbe8'],
 ouro:['#3a1d12','#7a4516','#b97d25','#e8b948','#fff0a0'],
 aco:['#141829','#2c3654','#4f6285','#8499b8','#c2d2e0','#fbffff']
};
/* A mesma vista, com o corpo girado: serve para o rodopio do machado. */
function girada(v,a){
 if(!a)return v;const c=cos(a),s=sin(a),g=q=>[q[0]*c-q[1]*s,q[0]*s+q[1]*c,q[2]],q=v.frente?c:v.costas?-c:-s;
 return {...v,p:e=>v.p(g(e)),z:e=>v.z(g(e)),lado:abs(q)<.5,costas:q<-.5,frente:q>.5};
}
const mat=(cs,o={})=>({cs,linha:cs[0],dobra:cs[1],...o});
/* Distância até a divisa mais próxima entre cacos: perto de zero é rachadura. */
function caco(a,b){let p=9,q=9;const X=F(a),Y=F(b);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const u=X+i,w=Y+j,d=hypot(u+.15+sorte(u,w)*.7-a,w+.15+sorte(u,w,1)*.7-b);if(d<p){q=p;p=d}else if(d<q)q=d}return q-p}
/* Carimbo: linhas de letras viram pixels centrados no ponto. Espaço e ponto ficam vazios. */
function carimbo(c,x,y,linhas,cores,{vira=false}={}){
 linhas.forEach((l,j)=>{const w=l.length;for(let i=0;i<w;i++){const q=cores[l[vira?w-1-i:i]];if(q)c.ponto(x-F(w/2)+i,y-F(linhas.length/2)+j,q)}});
}
/* Desfaz a figura em pixels que caem. */
function rui(t,k,f=1){
 if(k<=0)return t;const s=new Tela(N,N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;if(!t.d[i+3])continue;const h=(PE+4-y)/60,q=u01((k-(1-h)*.35+sorte(F(x/3),F(y/3))*.3-.2)*1.5);if(sorte(x,y,3)<q*.75)continue;const Y=min(PE+3-F(sorte(x,y,5)*4),y+q*q*(PE-y)*1.05*f),X=x+(sorte(F(x/3),F(y/3),7)-.5)*q*16;s.ponto(X,Y,[t.d[i],t.d[i+1],t.d[i+2],255])}
 return s;
}
const desaba=(t,k,o)=>B.desaba(t,k,{cx:CX,pe:PE,...o});
/* Rastro de lâmina: do velho (escuro e furado) ao novo (claro e cheio). `l` = pares de pontos da tela. */
function rastro(t,l,cs=['#4b2a6b','#8f6fb8','#cfd9f2','#ffffff'],forca=1){
 for(let n=1;n<l.length;n++){const k=n/(l.length-1)*forca,[a,b]=l[n-1],[c,d]=l[n];t.poli([a[0],a[1],b[0],b[1],d[0],d[1],c[0],c[1]],(x,y)=>B.tr(x,y)+.5<k*1.1?cs[grampo(k*cs.length,cs.length-1)]:null)}
}
module.exports={Tela,Talhe,cruz,chave,TINTA,soma,norma,mist,u01,suave,grampo,vista,passo,esqueleto,dobra:B.dobra,tr:B.tr,N,CX,PE,C,girada,mat,sorte,caco,carimbo,rui,desaba,rastro,sin,cos,PI,min,max,abs,hypot,R,F,sqrt,atan2};
