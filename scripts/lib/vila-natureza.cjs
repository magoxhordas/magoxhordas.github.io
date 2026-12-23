/* Árvores, pedras, plantas e recursos do Vale da Fogueira, com a mesma luz das casas.
   Mesmo formato de vila-objetos.cjs: {q:[quadros], ax, ay}. */
const V=require('./vila.cjs'),O=require('./vila-objetos.cjs');
const {Tela,P,T,TINTA,acaso,area,R,F,abs,min,max,hypot}=V,{uma,cristal,AZUL,LENHA}=O;
const VERDE=['#0b2230','#123c43','#1d5e4d','#35875a','#66b161','#b4dc78'];
const AMBAR=['#2c1226','#5e1f2f','#9c3a2e','#d56a32','#f5a545','#ffe08c'];
const TRONCO=['#140c18','#2c1a25','#4a2a2b','#6b4030','#8f5b3b','#b78350'];
const PINHO=['#081826','#0e2b35','#164543','#23634f','#3f8a5d','#7fbb74'];
/* Quadros de vento: as linhas de cima escorregam um pixel, o pé fica preso. */
function vento(p,forca=1,firme=3){
 const t=p.q[0],faz=k=>{const o=new Tela(t.w,t.h);for(let y=0;y<t.h;y++){const d=R(k*forca*max(0,(p.ay-firme-y)/(p.ay||1))*1.4);for(let x=0;x<t.w;x++){const i=(y*t.w+x)*4;if(t.d[i+3])o.ponto(x+d,y,[t.d[i],t.d[i+1],t.d[i+2],t.d[i+3]])}}return o};
 return {...p,q:[t,faz(1),t,faz(-1)]};
}
/* Copa feita de tufos: cada um tem volume próprio, folhas em blocos miúdos e uma sombra no de trás. */
function copa(q,tufos,cs,semente=1){
 for(const [k,[cx,cy,rx,ry]] of tufos.entries()){
  for(let y=F(cy-ry)-1;y<=cy+ry+1;y++)for(let x=F(cx-rx)-1;x<=cx+rx+1;x++){
   const n=F((x+(F(y/2)%2)*2)/3),m=F(y/2),a=acaso(n+semente*17,m+k*3),u=(x-cx)/rx,v=(y-cy)/ry,d=hypot(u,v);
   if(d>.9+a*.16)continue;
   const luz=-u*.62-v*.95+.12;
   q.ponto(x,y,cs[T(2.35+luz*1.75+(a>.82?1:a<.2?-.8:0)-(d>.86&&luz<.2?1:0))]);
  }
 }
}
function arvore(cs,semente,forma){
 return uma(92,104,46,92,t=>{
  t.peca(TINTA,q=>{const LENHA=TRONCO;q.tubo([[46,90,6],[45,72,4.6],[46,54,4]],LENHA);for(const [x,y] of [[34,92],[58,93],[41,95],[51,95]])q.tubo([[46,86,3.4],[x,y,1.4]],LENHA);q.tubo([[45,68,2.8],[31,52,1.8]],LENHA);q.tubo([[46,66,2.8],[61,50,1.8]],LENHA);for(let i=0;i<9;i++)q.caixa(42+acaso(i,semente)*7,60+i*3.4,1,3,LENHA[1])});
  t.peca(cs[0],q=>copa(q,forma,cs,semente));
  t.contorno(TINTA);
 });
}
const FORMAS=[
 [[46,30,20,17],[28,46,17,13],[64,46,17,13],[46,50,20,14],[33,31,15,12],[60,30,15,13],[46,20,15,12]],
 [[50,28,19,16],[27,42,18,14],[66,48,16,12],[44,51,19,13],[36,28,16,13],[62,33,15,12],[53,17,13,10]],
 [[42,28,20,16],[25,49,16,12],[65,42,18,14],[47,51,20,13],[30,34,15,13],[57,27,16,13],[40,18,14,11]]];
const ambar=i=>()=>arvore(AMBAR,i+3,FORMAS[i]),verde=i=>()=>arvore(VERDE,i+8,FORMAS[(i+1)%3]);
/* Pinheiro: saias de galhos, cada uma com a ponta clara e a sombra da de cima. */
function pinheiro(i){
 const [h,m,n]=[[70,22,6],[60,19,5],[80,24,7]][i];
 return ()=>uma(m*2+8,h+10,m+4,h+4,t=>{
  const cx=m+4,base=h+4;
  t.peca(TINTA,q=>{area(q,cx-3,base-12,cx+3,base,(u,v)=>LENHA[T(3.2-(u-cx)*.45)]);for(const s of [-1,1])q.linha(cx+s*3,base-2,cx+s*6,base,LENHA[2],2)});
  t.peca(PINHO[0],q=>{
   for(let k=0;k<n;k++){
    const y0=base-9-(k+1)*(h-14)/n-6,y1=base-8-k*(h-14)/n*.98,l=(m-1)*(1-k/n*.86);
    for(let y=F(y0);y<=y1+3;y++){const f=(y-y0)/(y1-y0),w=1+l*min(1,f)**.85;for(let x=-F(w);x<=F(w);x++){
     const dente=((x+100+k*2)%5),fim=y1-abs(x)/l*3+(dente<2?2:dente===2?1:-1);if(y>fim)continue;
     const g=x/w,ponta=fim-y<1.6;q.ponto(cx+x,y,PINHO[T(2.5-g*1.4+(ponta?1.3:0)-(f<.35?1.3:0)+(acaso(F((x+60)/2)+k*9,F(y/2)+i)>.8?.9:0)-(f>.5&&!ponta?.35:0))])}}
   }
   q.caixa(cx,base-h+1,1,4,PINHO[4]);
  });
  t.contorno(TINTA);
 });
}
function rocha(m,semente){                                   // m = meia largura
 return ()=>uma(m*2+8,R(m*1.5)+10,m+4,R(m*1.5)+4,t=>{
  const cx=m+4,b=R(m*1.5)+3;
  t.peca(TINTA,q=>{
   const partes=semente%2?[[-m*.42,m*.5,.62],[m*.45,m*.42,.55],[0,m*.72,.72]]:[[m*.4,m*.55,.6],[-m*.45,m*.4,.52],[-m*.02,m*.7,.75]];
   for(const [dx,alt,l] of partes){const rx=m*l,ry=alt*.78;for(let y=F(b-alt*1.5);y<=b;y++)for(let x=F(cx+dx-rx);x<=cx+dx+rx;x++){
    const u=(x-cx-dx)/rx,v=(y-(b-alt*.62))/ry;if(v<0?hypot(u,v)>1:abs(u)>1-(v*v*.12))continue;
    const plano=v<-.38-u*.2?4.2:u<-.25-v*.2?3.1:u<.42?2.2:1.2;                 // facetas em vez de bolha
    q.ponto(x,y,P.pedra[T(plano+(acaso(F(x/3)+semente,F(y/3))>.8?.7:0)-(y>b-2?1:0))])}}
   for(let i=0;i<m*.8;i++){const x=cx-m*.6+acaso(i,semente)*m*.9;for(let y=0;y<b;y++)if(q.cheio(x,y)){q.caixa(R(x),y,2,1+(i%2),VERDE[2+i%3]);break}}
  });
 });
}
const cristais=i=>()=>uma(64,56,32,48,t=>{
 const f=[[[0,34,6,0],[-11,22,5,-.32],[11,24,5,.34],[-19,13,3.6,-.6],[19,12,3.4,.62]],[[-4,30,6,-.1],[9,25,5,.28],[-14,18,4.4,-.45],[18,13,3.6,.6]],[[4,33,6,.12],[-9,26,5,-.26],[15,17,4.2,.5],[-18,13,3.6,-.6]]][i];
 t.peca(TINTA,q=>{for(const [x,r] of [[-15,6],[14,6.5],[-5,7],[6,7]])q.bola(32+x,46,r,4.6,P.pedra)});
 for(const [x,h,m,g] of [...f].reverse())t.peca(TINTA,q=>cristal(q,32+x,45,m,h,AZUL,g));
 t.peca(TINTA,q=>{for(const [x,r] of [[-9,4],[1,4.4],[11,4]])q.bola(32+x,48,r,2.8,P.pedra)});
});
const toco=()=>uma(40,32,20,24,t=>{
 t.peca(TINTA,q=>{for(const [x,y] of [[5,25],[35,25],[13,28],[27,28]])q.tubo([[20,19,5],[x,y,1.6]],LENHA);area(q,8,11,32,24,(u,v)=>hypot((u-20)/12.6,(v-17)/20)<1?LENHA[T(3.4-(u-20)/12*1.3-((u*3+F(v/4))%5===0?1.2:0))]:null)});
 t.peca(TINTA,q=>{q.bola(20,11,12.4,5.6,()=>LENHA[2]);q.bola(20,10.6,11,4.6,(x,y,nx,ny)=>{const d=hypot(nx,ny);return LENHA[F(d*5)%2?4:5]});q.linha(20,10,27,12,LENHA[2])});
 t.peca(TINTA,q=>{q.bola(8,20,3.4,2,P.rubi);q.ponto(7,19,P.reboco[5]);q.caixa(8,22,1,3,P.reboco[4])});
});
/* ═══ Plantas ═══ Moitas inteiras e soltas: cada uma já é o arranjo completo. */
const FLOR={rosa:['#8a2f5c','#e0608c','#ffa9bd','#fff0d0'],lilas:['#4a2f80','#8f62d0','#c9a6ff','#fff0ff'],ouro:['#8a5320','#e09a2c','#ffd75a','#fff6cf']};
const moita=(semente,flor)=>()=>vento(uma(38,28,19,23,t=>{
 const f=[[[19,15,10,8],[10,18,8,6],[28,18,8,6]],[[16,14,9,8],[26,17,9,6.5],[9,19,7,5]],[[22,14,9,8],[11,17,9,6.5],[30,19,6,5]]][semente%3];
 t.peca(TINTA,q=>{copa(q,f,VERDE,semente);const c=FLOR[flor];if(c)for(let i=0;i<7;i++){const [cx,cy,rx,ry]=f[i%3],x=R(cx+(acaso(i,semente)-.5)*rx*1.4),y=R(cy+(acaso(i+5,semente)-.75)*ry*1.2);q.caixa(x-1,y,3,1,c[1]);q.caixa(x,y-1,1,3,c[1]);q.ponto(x-1,y,c[2]);q.ponto(x,y-1,c[2]);q.ponto(x,y,c[3])}});
}));
const touceira=(semente,flor)=>()=>vento(uma(30,30,15,26,t=>{
 t.peca(TINTA,q=>{const c=FLOR[flor],n=9;
  for(let i=0;i<n;i++){const s=(i-(n-1)/2)/n*2,x=15+s*5,h=9+acaso(i,semente)*7;q.traco([x,26,x+s*3,26-h*.6,x+s*8,26-h],VERDE[i%2?3:2]);q.linha(x,26,x+s*2,26-h*.5,VERDE[4])}
  for(let i=0;i<5;i++){const s=(i-2)/2,x=R(15+s*8),y=R(8+abs(s)*4+acaso(i,semente+2)*4);q.linha(15+s*3,24,x,y+2,VERDE[3]);if(c){q.caixa(x-1,y-1,3,4,c[1]);q.caixa(x-2,y,5,2,c[1]);q.caixa(x-1,y-1,1,3,c[2]);q.ponto(x-2,y,c[2]);q.ponto(x,y,c[3])}else{q.caixa(x,y-2,1,5,'#d8b45e');q.ponto(x,y-3,'#fff0b0')}}});
}),1.3);
/* ═══ Recursos ═══ [pronto, colhido] */
const dupla=(w,h,ax,ay,cheio,vazio)=>{const a=new Tela(w,h),b=new Tela(w,h);cheio(a);vazio(b);return {q:[a,b],ax,ay}};
const broto=t=>t.peca(TINTA,q=>{for(const s of [-1,0,1])q.traco([15+s*5,24,15+s*6,21,15+s*7+1,20],VERDE[3+(s&1)])});
const tora=(q,x,y,l=17)=>q.peca(TINTA,z=>{area(z,x,y-3,x+l,y+3,(u,v)=>LENHA[T(3.6-(v-y+3)*.5+(acaso(F(u/4),v)>.75?-1:0))]);z.bola(x+l,y,2.6,3.4,()=>LENHA[2]);z.bola(x+l,y,1.8,2.5,()=>LENHA[5]);z.ponto(x+l,y,LENHA[3])});
const madeira=()=>dupla(34,28,16,23,t=>{tora(t,3,20);tora(t,12,20);tora(t,7,13)},t=>t.peca(TINTA,q=>{q.bola(16,21,8,3.6,LENHA);q.bola(16,19.6,6.4,2.4,(x,y,nx,ny)=>LENHA[F(hypot(nx,ny)*4)%2?4:5])}));
const pedraNo=()=>dupla(34,32,16,26,t=>{t.peca(TINTA,q=>{q.bola(8,23,6,4.6,P.pedra);q.bola(24,23,6.4,4.6,P.pedra);q.bola(16,19,8,7,P.pedra)});for(const [x,y,h,g] of [[10,19,10,-.35],[21,19,11,.35],[16,17,15,0]])t.peca(TINTA,q=>cristal(q,x,y,2.8,h,AZUL,g))},t=>t.peca(TINTA,q=>{for(const [x,y] of [[8,24],[16,22],[24,24]])q.bola(x,y,4.6,3,P.pedra)}));
const planta=(cor)=>()=>dupla(32,32,15,26,t=>t.peca(TINTA,cor),broto);
const erva=planta(q=>{for(const [x,h] of [[7,11],[23,11],[15,16]]){q.linha(x,25,x,25-h,VERDE[2],2);for(let j=0;j<4;j++){const y=24-h+j*3,l=4-abs(j-1.5);for(const s of [-1,1])q.traco([x,y+2,x+s*l,y,x+s*(l+1),y-1],['#7ff0a0','#3fc77a'][s>0?1:0],2)}q.caixa(x,22-h,2,3,'#dcffb0')}});
const lua=planta(q=>{for(const [x,y,r] of [[7,17,4],[23,18,3.8],[15,10,6]]){area(q,x-1,y,x+1,25,(u)=>['#fff0dc','#ffdcc8','#c99fae'][u-x+1]);q.bola(x,y,r,r*.8,P.violeta,{so:(u,v)=>v<=y+1,claro:.12});q.ponto(x-1,y-2,'#fff4ff');q.caixa(x+1,y-1,2,1,'#f0dcff')}});
const raiz=planta(q=>{for(const x of [8,22,15]){const y=x===15?18:20;for(const s of [-1,0,1])q.traco([x,y-3,x+s*2,y-7,x+s*4,y-9],VERDE[4-(s===1?1:0)]);q.bola(x,y,3.8,4.2,['#4a0f38','#8a1a58','#c8306f','#f05a96','#ff9cc0','#ffe0ea']);q.caixa(x,y+4,1,3,'#c8306f')}});
const trigo=planta(q=>{for(const [x,h,d] of [[5,14,-2],[10,18,-1],[15,20,0],[20,18,1],[25,14,2]]){q.linha(x-d,25,x,25-h+6,'#a8762c');for(let j=0;j<4;j++){q.caixa(x-1,25-h+j*2,3,1,P.ouro[j<2?4:3]);q.ponto(x,25-h+j*2+1,P.ouro[2])}q.ponto(x,23-h,P.ouro[5])}});
const tomate=planta(q=>{copa(q,[[15,15,11,9],[8,19,7,5],[22,19,7,5]],VERDE,5);for(const [x,y] of [[9,17],[20,14],[14,21],[23,20],[13,11]]){q.bola(x,y,2.6,2.4,P.rubi,{claro:.15});q.ponto(x-1,y-1,'#ffe0c8');q.ponto(x,y-3,VERDE[5])}});
const pecas={
 ...Object.fromEntries([0,1,2].flatMap(i=>[['ambar'+i,ambar(i)],['verde'+i,verde(i)],['pinheiro'+i,pinheiro(i)],['cristal'+i,cristais(i)]])),
 rocha0:rocha(10,1),rocha1:rocha(13,2),rocha2:rocha(15,3),toco,
 moita0:moita(0),moita1:moita(1,'rosa'),moita2:moita(2,'lilas'),moita3:moita(4,'ouro'),
 touceira0:touceira(1,'lilas'),touceira1:touceira(2,'rosa'),touceira2:touceira(3,'ouro'),touceira3:touceira(4),
 no_madeira:madeira,no_pedra:pedraNo,no_erva:erva,no_cogumelo_lua:lua,no_raiz_sangue:raiz,no_trigo:trigo,no_tomate:tomate
};
module.exports={pecas,vento,copa};
