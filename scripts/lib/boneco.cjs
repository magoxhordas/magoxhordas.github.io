/* Boneco articulado para os inimigos: a pose é pensada em três eixos e projetada nas três
   vistas do jogo, então o passo e o golpe são os mesmos de frente, de lado e de costas.
   De lado ele olha para a esquerda e a mão da arma (direita) fica do lado de quem vê.
   f = para a frente dele · l = para a esquerda dele · u = para cima, a partir do chão. */
const {TRAMA}=require('./escultor.cjs');
const {sin,cos,PI,min,max,sqrt,hypot,floor:F,round:R,abs}=Math;
const TINTA='#130f1c';
const soma=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],tira=(a,b)=>soma(a,b,-1);
const tam=a=>hypot(...a),norma=a=>{const n=tam(a)||1;return a.map(v=>v/n)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const mist=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*k):a+(b-a)*k,u01=k=>max(0,min(1,k)),suave=k=>k*k*(3-2*k);
const tr=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)],grampo=(v,n)=>max(0,min(n,F(v)));
/* Vista: leva um ponto do corpo para o quadro e diz o que está mais perto de quem olha. */
function vista(dir,cx,pe,cai=.4){
 const lado=dir==='side',s=dir==='north'?-1:1;
 return {dir,lado,costas:dir==='north',frente:dir==='south',
  p:([f,l,u])=>lado?[cx-f-l*.2,pe-u-l*.26]:[cx+l*s,pe-u+f*cai*s],
  z:([f,l])=>lado?-l:f*s};
}
/* Joelho e cotovelo: dado o começo, o fim e o tamanho dos dois ossos, acha a dobra. */
function dobra(a,b,l1,l2,para){
 const d=tira(b,a),L=tam(d)||.01,D=min(L,l1+l2-.05),n=norma(d),fim=soma(a,n,D),t=(l1*l1-l2*l2+D*D)/(2*D),h=sqrt(max(0,l1*l1-t*t));
 const q=norma(soma(para,n,-dot(para,n)));
 return [soma(soma(a,n,t),q,h),fim];
}
/* Passo: 60% do ciclo com o pé plantado indo para trás, 40% no ar voltando. */
function passo(ph,S,alto){
 ph=((ph%1)+1)%1;if(ph<.6){const k=ph/.6;return {f:S*(1-2*k),u:0,ponta:k>.72?(k-.72)*2.6:0}}
 const k=(ph-.6)/.4;return {f:S*(-1+2*suave(k)),u:sin(k*PI)*alto,ponta:k<.4?.7-k*1.5:-.25*sin((k-.4)/.6*PI)};
}
/* Monta as juntas a partir das medidas e da pose. */
function esqueleto(m,o){
 const inc=o.inc||0,gira=o.gira||0,b=o.b||0,c=[o.f||0,o.l||0,m.quadril+b],peito=[c[0]+sin(inc)*m.tronco,c[1]+(o.ql||0),c[2]+cos(inc)*m.tronco],J={quadril:c,peito};
 J.cabeca=soma(peito,o.cab?[sin(inc)*3+o.cab[0],o.cab[1],m.pescoco+o.cab[2]]:[sin(inc)*3,0,m.pescoco]);
 J.lados={};
 for(const [nome,s] of [['dir',-1],['esq',1]]){
  const q=soma(c,[0,s*m.abre,-1]),pe=o[nome==='dir'?'peD':'peE']||[0,s*(m.abre+.6),0,0],[jo,tz]=dobra(q,[pe[0],pe[1],pe[2]+2.2],m.coxa,m.canela,[1,s*(m.joelho??.18),.15]);
  const om=[peito[0]+s*sin(gira)*m.ombro,peito[1]+s*cos(gira)*m.ombro,peito[2]-1],mao=o[nome==='dir'?'maoD':'maoE']||[2,s*(m.ombro+2.6),-9],alvo=soma(peito,mao);
  const [co,ma]=dobra(om,alvo,m.braco,m.ante,o[nome==='dir'?'cotD':'cotE']||[-.7,s*.8,-.4]);
  J.lados[nome]={s,quadril:q,joelho:jo,tornozelo:tz,ponta:pe[3]||0,ombro:om,cotovelo:co,mao:ma};
 }
 return J;
}
/* Fila de peças: cada uma tem profundidade, e o que está mais perto é pintado por último. */
class Fila{
 constructor(t,v){this.t=t;this.v=v;this.l=[]}
 poe(z,fn,tinta=TINTA){this.l.push({z,fn,tinta,n:this.l.length});return this}
 pinta(){this.l.sort((a,b)=>a.z-b.z||a.n-b.n);for(const q of this.l)q.tinta?this.t.peca(q.tinta,q.fn):q.fn(this.t);return this.t}
}
/* Volume com luz de cima à esquerda, trama leve e contraluz na borda de baixo. */
const LZ=(()=>{const v=[-.5,-.7,.5],n=hypot(...v);return v.map(k=>k/n)})();
function volume(cs,{grao=.16,claro=0,borda=0}={}){return (x,y,nx,ny)=>{const nz=sqrt(max(0,1-nx*nx-ny*ny));let v=(nx*LZ[0]+ny*LZ[1]+nz*LZ[2])*.6+.38+claro+tr(x,y)*grao;if(borda&&nx>.55&&ny>.1)v+=borda;return cs[grampo(v*cs.length,cs.length-1)]}}
/* Meia-lua do corte: do rastro velho (escuro e furado) ao fio novo (claro e cheio). */
function rastro(t,pts,cs){
 for(let i=1;i<pts.length;i++){const k=i/(pts.length-1),[a,b]=pts[i-1],[c,d]=pts[i];t.poli([a[0],a[1],b[0],b[1],d[0],d[1],c[0],c[1]],(x,y)=>tr(x,y)+.5<k*1.15?cs[grampo(k*cs.length,cs.length-1)]:null)}
}
module.exports={TINTA,soma,tira,tam,norma,dot,mist,u01,suave,tr,grampo,vista,dobra,passo,esqueleto,Fila,volume,rastro};
