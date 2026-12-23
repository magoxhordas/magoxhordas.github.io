/* Material de construção da vila: telha, pedra, tábua, reboco, janela e porta, sempre com a luz
   do alto à esquerda. As construções prontas ficam em vila-casas.cjs e o resto em vila-pecas.cjs.
   Um pixel daqui vale dois no mundo. */
const {Tela,rgb,TRAMA}=require('./escultor.cjs');
const {sin,cos,PI,round:R,floor:F,abs,min,max,hypot,sqrt}=Math;
const TINTA='#0d0a1a';
const P={
 pedra:['#1b1730','#322d4d','#4f4b70','#726f92','#9b9bb5','#c8cbd6'],
 arenito:['#241a2b','#433244','#6a5260','#937783','#bb9f9e','#dfc9b8'],
 madeira:['#1f1220','#42242c','#6e3f36','#9c6240','#c88b50','#ebbd78'],
 escura:['#150d1b','#2b1a28','#472c36','#684341','#8d6049','#b58761'],
 reboco:['#5a4250','#947064','#c4a07c','#e4c89a','#f6e5bf','#fff6dc'],
 brasa:['#2b0f22','#5c1d2c','#93302f','#c85338','#ec8446','#ffbd6a'],
 ardosia:['#10142c','#1f2a4e','#33477a','#4f6ca3','#7b9cc6','#b4cfe4'],
 violeta:['#1c0f38','#35195f','#552a8c','#7a45b8','#a673dc','#d6b0f5'],
 jade:['#0b2430','#124247','#1d6b5f','#349a78','#6cca94','#b9f0b9'],
 rubi:['#260b1f','#4f142e','#861f3a','#bd3a48','#e0685c','#ffa983'],
 ouro:['#4d2712','#8a5320','#c98a30','#f0b648','#ffe08a','#fff6cf'],
 luz:['#a8461c','#f08a2c','#ffc95a','#fff0b0'],
 vidro:['#0d3040','#165a66','#2a938c','#5fcfae','#b2f5cf','#f0fff0'],
 folha:['#0c2229','#15403a','#246348','#3f8c52','#6fb95f','#b0e07a'],
 ferro:['#12111f','#272a3f','#454b66','#6d7691','#a0abc0','#dbe5ee']
};
const acaso=(a,b=0)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-F(s)};
const T=v=>max(0,min(5,R(v)));
/* Preenche uma região ponto a ponto. `cor(x,y)` devolve a cor ou nada. */
function area(q,x0,y0,x1,y1,cor){for(let y=F(y0);y<=y1;y++)for(let x=F(x0);x<=x1;x++){const c=cor(x,y);if(c)q.ponto(x,y,c)}}
/* Telha em escama: fiada de 5, peça de 7, meia peça de deslocamento por fiada. */
function telha(cs,x,y,topo,{luz=0,semente=0,altura=5,largura=7}={}){
 const f=F((y-topo)/altura),j=y-topo-f*altura,o=f%2?F(largura/2):0,n=F((x+o+700)/largura),i=(x+o+700)-n*largura,a=acaso(n+semente,f);
 if(j===altura-1)return cs[i===0||i===largura-1?0:1];
 if(i===0)return cs[j===0?2:1];
 return cs[T(2.55+luz+(a>.82?1:a<.16?-1:0)+(j===0?.7:0)-(i===largura-1?.8:0)+(i===1&&j<3?.5:0))];
}
/* Água de telhado vista de frente: `meia(t)` é a meia largura na altura t (0 cumeeira, 1 beiral). */
function agua(q,cx,topo,base,meia,cs,o={}){
 for(let y=topo;y<=base;y++){
  const t=(y-topo)/(base-topo||1),[e,d]=[].concat(meia(t)),l=e,r=d??e;
  for(let x=R(cx-l);x<=R(cx+r);x++){
   const lado=(x-cx)/((x<cx?l:r)||1);let c=telha(cs,x,y,topo,{luz:-lado*.8+(o.luz||0),semente:o.semente||0});
   if(y===topo)c=cs[4];if(y===topo+1)c=cs[3];if(y>=base-1)c=cs[y===base?0:1];
   if(x===R(cx-l)&&t>.05)c=cs[4];if(x===R(cx+r)&&t>.05)c=cs[1];q.ponto(x,y,c);
  }
 }
}
/* Pedra talhada em fiadas de 6, com reboco escuro entre as peças. */
function pedra(cs,x,y,{luz=0,semente=0,h=6,w=11}={}){
 const f=F(y/h),j=y-f*h,o=F(acaso(f,semente)*w),n=F((x+o+700)/w),i=x+o+700-n*w,a=acaso(n*3+semente,f);
 if(j===h-1||i===0)return cs[1];
 return cs[T(2.3+luz+(a>.7?1:a<.24?-.8:0)+(j===0?.9:0)+(i===1?.5:0)-(i===w-1||j===h-2?.7:0))];
}
function parede(q,x,y,w,h,cs,o={}){area(q,x,y,x+w-1,y+h-1,(u,v)=>pedra(cs,u,v,{...o,luz:(o.luz||0)+.5-(u-x)/w*1.1-(v-y<3?1.5:0)}))}
/* Reboco com a sombra do beiral em cima e a umidade embaixo. */
function reboco(q,x,y,w,h,cs=P.reboco,o={}){
 area(q,x,y,x+w-1,y+h-1,(u,v)=>{const a=acaso(F(u/3)+x,F(v/2));return cs[T(3.4+(o.luz||0)-(u-x)/w*1.2-(v-y<2?2:v-y<4?1:0)-(y+h-v<5&&a>.45?1:0)+(a>.93?.8:a<.07?-.8:0))]});
}
function tabuas(q,x,y,w,h,cs,{passo=5,deitada=false,luz=0,semente=0}={}){
 area(q,x,y,x+w-1,y+h-1,(u,v)=>{
  const k=deitada?v-y:u-x,l=deitada?u-x:v-y,n=F(k/passo),i=k-n*passo,a=acaso(n+semente,F(l/9));
  if(i===passo-1)return cs[0];return cs[T(2.5+luz+(i===0?1.1:0)+(a>.75?.7:a<.2?-.7:0)-(deitada?0:(u-x)/w*.8)-(acaso(l*3+n,semente)>.94?1.2:0))];
 });
}
/* Viga com luz em cima e à esquerda. */
function viga(q,x,y,w,h,cs=P.escura){area(q,x,y,x+w-1,y+h-1,(u,v)=>cs[w>=h?(v===y?4:v===y+h-1?1:3):(u===x?4:u===x+w-1?1:3)])}
function inclinada(q,x,y,u,v,cs=P.escura){q.linha(x,y,u,v,cs[1],3);q.linha(x,y,u,v,cs[3],2);q.linha(x,y,u,v,cs[4],1)}
/* Janela acesa: caixilho, cruz e brilho que esquenta para o centro. */
function janela(q,x,y,w,h,{moldura=P.escura,luz=P.luz,arco=false,cruz=true,peitoril=true}={}){
 const corte=(u,v)=>arco&&hypot((u-x-w/2+.5)/(w/2),(v-y-w/2+.5)/(w/2))>1.02&&v<y+w/2;
 area(q,x-2,y-2,x+w+1,y+h+1,(u,v)=>arco&&hypot((u-x-w/2+.5)/(w/2+2),(v-y-w/2+.5)/(w/2+2))>1.02&&v<y+w/2?null:moldura[u<x||v<y?4:2]);
 area(q,x-1,y-1,x+w,y+h,(u,v)=>corte(u,v)&&hypot((u-x-w/2+.5)/(w/2+1),(v-y-w/2+.5)/(w/2+1))>1.02&&v<y+w/2?null:moldura[0]);
 area(q,x,y,x+w-1,y+h-1,(u,v)=>{if(corte(u,v))return null;const d=hypot((u-x-w*.42)/w,(v-y-h*.6)/h);return luz[d<.26?3:d<.48?2:d<.68?1:0]});
 if(cruz){for(let v=0;v<h;v++)if(q.cheio(x+(w>>1),y+v))q.ponto(x+(w>>1),y+v,moldura[1]);for(let u=0;u<w;u++)q.ponto(x+u,y+(h>>1),moldura[1])}
 if(peitoril){viga(q,x-3,y+h+2,w+6,2,moldura)}
}
function jardineira(q,x,y,w,cs=['#ff8f9e','#ffd27a','#c9a6ff']){
 viga(q,x,y,w,4,P.madeira);for(let i=0;i<w;i++){const h=1+F(acaso(i,x)*3);for(let j=0;j<h;j++)q.ponto(x+i,y-1-j,P.folha[2+((i+j)%3)])}
 for(let i=1;i<w;i+=3)q.caixa(x+i,y-3-F(acaso(i,y)*2),2,2,cs[i%cs.length]);
}
/* Porta em arco. `aberta` vai de 0 a 1: a folha encolhe para a dobradiça e a luz de dentro aparece. */
function porta(q,cx,base,w,h,cs,{aberta=0,luz=P.luz,arco=true,batente=P.pedra,ferragem=P.ferro,dupla=false}={}){
 const x=cx-F(w/2),y=base-h,r=w/2,dentro=(u,v,f=0)=>!arco||v>=y+r||hypot(u-cx+(w%2?0:.5),(v-y-r)*1.05)<=r+f;
 area(q,x-3,y-3,x+w+2,base,(u,v)=>dentro(u,v,3)?(batente[(F((v-y+40)/5)+(u<cx?0:1))%2?3:4]):null);
 area(q,x-1,y-1,x+w,base,(u,v)=>dentro(u,v,1)?batente[0]:null);
 area(q,x,y,x+w-1,base,(u,v)=>{
  if(!dentro(u,v))return null;const k=(v-y)/h;
  if(aberta){const d=abs(u-cx)/(w/2);let c=luz[k>.55&&d<.6?3:k>.3?2:1];if(v>base-2)c=luz[2];
   const folha=dupla?(u<x+w/2*(1-aberta*.62)||u>x+w-1-w/2*(1-aberta*.62)):u<x+w*(1-aberta*.72);if(!folha)return c}
  const i=(u-x)%4;return cs[i===3?0:T(2.6+(i===0?1:0)-(u-x)/w*.9-(aberta?1:0)+(acaso(u,F(v/6))>.9?-1:0))];
 });
 if(!aberta){
  for(const k of [.32,.74]){const v=R(y+h*k);for(let u=x;u<x+w;u++)if(dentro(u,v)&&!(dupla&&abs(u-cx)<2)){q.ponto(u,v,ferragem[3]);q.ponto(u,v+1,ferragem[1])}}
  if(dupla){for(let v=y;v<=base;v++)if(dentro(cx,v))q.ponto(cx,v,TINTA);q.caixa(cx-3,y+R(h*.56),2,3,P.ouro[4]);q.caixa(cx+2,y+R(h*.56),2,3,P.ouro[3])}
  else{q.caixa(x+w-4,y+R(h*.56),2,3,P.ouro[4]);q.ponto(x+w-3,y+R(h*.56)+2,P.ouro[2])}
 }
}
function degraus(q,cx,base,w,n=2,cs=P.pedra){for(let i=0;i<n;i++)area(q,cx-w/2-i*3,base+i*3,cx+w/2+i*3,base+i*3+2,(u,v)=>cs[v===base+i*3?5:v===base+i*3+2?2:4-(acaso(F(u/8),i)>.7?1:0)])}
function chamine(q,x,y,w,h,cs=P.arenito){
 parede(q,x,y,w,h,cs,{h:5,w:7});viga(q,x-2,y-3,w+4,4,cs);area(q,x+2,y-5,x+w-3,y-4,()=>TINTA);
}
function lampiao(q,x,y,cs=P.luz){q.caixa(x-1,y-3,3,2,P.ferro[2]);q.caixa(x-2,y-1,5,1,P.ferro[1]);q.caixa(x-1,y,3,4,cs[2]);q.caixa(x,y+1,1,2,cs[3]);q.caixa(x-2,y+4,5,1,P.ferro[1])}
/* Hera: folhas que escorrem de um ponto, mais densas no alto. */
function hera(q,x,y,w,h,semente=1){
 for(let i=0;i<w*h*.55;i++){const u=acaso(i,semente),v=acaso(i+9,semente)**1.6,X=x+u*w,Y=y+v*h*(.5+.5*sin(u*7+semente)**2);if(q.cheio(X,Y)){const c=T(1+acaso(i,3)*3-v);q.caixa(R(X),R(Y),2,1,P.folha[c]);if(i%5===0)q.ponto(R(X),R(Y)-1,P.folha[T(c+2)])}}
}
function gema(q,x,y,r,cs){for(let j=-r;j<=r;j++){const w=R((r-abs(j))*.62);for(let i=-w;i<=w;i++)q.ponto(x+i,y+j,cs[T(3+(i<0?1:-1)*(w>1?1:0)+(j<0?.6:-.6))])}q.ponto(x-1,y-R(r*.4),cs[5])}
/* Bandeira estreita com barra dourada. */
function flamula(q,x,y,w,h,cs,sinal){
 viga(q,x-2,y-2,w+4,2,P.ouro);
 area(q,x,y,x+w-1,y+h-1,(u,v)=>{const p=v>y+h-1-w/2?abs(u-x-w/2+.5)<=(y+h-1-v)+.5:true;if(!p)return null;const e=u===x||u===x+w-1||v>y+h-1-w/2&&abs(u-x-w/2+.5)>(y+h-2-v);return e?P.ouro[3]:cs[T(3-(u-x)/w*1.4+(sin((u+v)*.5)>.7?.4:0))]});
 sinal?.(x+(w>>1),y+(h>>1)-2);
}
module.exports={Tela,rgb,TRAMA,P,T,TINTA,acaso,area,telha,agua,pedra,parede,reboco,tabuas,viga,inclinada,janela,jardineira,porta,degraus,chamine,lampiao,hera,gema,flamula,sin,cos,PI,R,F,abs,min,max,hypot,sqrt};
