/* Santuário e runa de cada região, no mesmo material da vila (vila.cjs).
   O santuário é um templo pequeno: três degraus, quatro colunas, a pia que cura e uma cobertura
   que só existe naquele lugar. A runa é uma pedra em pé, para ninguém confundir as duas.
   Um pixel daqui vale dois na arena. Quadros do santuário: 0 apagado, 1 a 4 aceso. */
const {Tela,TRAMA,P,T,TINTA,acaso,area,pedra}=require('./vila.cjs');
const {sin,cos,PI,round:R,floor:F,abs,min,max,hypot,sqrt}=Math;
const W=68,H=82,CX=34,CHAO=77,RW=36,RH=52;
const trama=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)];
const CURA=['#0a3f45','#12806f','#2fcf9f','#7dffd2','#e2fff4'],OSSO=['#3a2a30','#7a6260','#b59c86','#e2cfae','#fff4d6','#ffffff'];
const GELO=['#0f2350','#1d4b8f','#3b86cf','#7cc6f2','#c4f0ff','#ffffff'],NEVE=['#5d7fb4','#8fb0d9','#c3dcf2','#e9f6ff','#ffffff','#ffffff'];
const BASALTO=['#0d0a18','#1c1628','#2f2538','#49394b','#6b5562','#9c7f80'],LAVA=['#5c1420','#b8301c','#f26a1e','#ffb43a','#fff0a8'];
const GRANITO=['#141230','#2a2850','#474674','#6b6b9b','#9a9cc4','#cfd3ea'],MUSGO=P.folha,CHAPEU=['#3d0d26','#7a1a35','#b82c40','#e0524c','#ff8a68','#ffc79a'];
const LOTE={
 crypt:{pedra:GRANITO,coluna:GRANITO,friso:P.violeta,runa:['#3c1a78','#7a3fd6','#b993ff','#f0e4ff']},
 forest:{pedra:['#12202c','#223c46','#3c5a5a','#5f7f70','#8ba98a','#c4d6ab'],coluna:P.madeira,friso:MUSGO,runa:['#8a3a14','#e07a2c','#ffd071','#fff8d0']},
 snow:{pedra:['#141f48','#25407a','#3d64a3','#6590c4','#97bfe2','#d5eefb'],coluna:GELO,friso:GELO,runa:['#1c4fa8','#38a0f0','#9eeaff','#ffffff']},
 desert:{pedra:['#3a1a2e','#6b3340','#9c5444','#c98050','#ecb26c','#ffe0a0'],coluna:['#4a2436','#7f4448','#b46e54','#dc9d68','#f7cb8c','#fff0c8'],friso:P.ouro,runa:['#8a4212','#e08a22','#ffd45c','#fffbd0']},
 volcano:{pedra:BASALTO,coluna:BASALTO,friso:P.ouro,runa:LAVA}
};
/* Degrau visto de frente e um pouco de cima: o piso recebe a luz, o espelho fica em pedra talhada. */
function degrau(t,cs,y,meia,fundo,alto,enfeite){
 t.peca(TINTA,q=>area(q,CX-meia,y,CX+meia,y+fundo+alto-1,(x,v)=>{
  const k=v-y,l=k<fundo?meia-2.5+2.5*k/fundo:meia,u=(x-CX)/meia;if(abs(x-CX)>l)return null;
  if(k<fundo)return cs[T(4.5-u*.75-(k===0?.6:0)+trama(x,v)*.5-(acaso(F(x/7),y)>.8&&k?.6:0))];
  if(k===fundo)return cs[T(4.9-u*.7)];
  return enfeite?.(x,v,k-fundo)||pedra(cs,x,v+3,{h:alto+1,w:9,luz:.25-u*.9,semente:y});
 }));
}
function coluna(t,reg,x,pe,alto,m,luz=0){
 const cs=LOTE[reg].coluna,base=LOTE[reg].pedra,topo=pe-alto;
 t.peca(TINTA,q=>{
  if(reg==='forest')q.tubo([[x-1,pe-2,m+1],[x+1.6*(x<CX?1:-1),pe-alto*.36,m-.6],[x-1*(x<CX?1:-1),pe-alto*.7,m-.4],[x,topo+1,m+.6]],(a,b,nx,ny,s,l)=>cs[T(2.7+luz-nx*1.7+(sin((a-x)*2.1+b*.34)>.72?-1.3:0)+trama(a,b)*.5)]);
  else area(q,x-m,topo,x+m,pe,(a,b)=>{const u=(a-x)/m;
   if(reg==='snow')return cs[T(3+luz-u*1.5+((a+b*2)%11===0?1.5:0)+(b-topo<alto*.25?.5:0)+trama(a,b)*.5)];
   if(reg==='volcano')return b%9===0?cs[1]:cs[T(2.6+luz-u*1.4+(R(a-x)===-1?.7:0)+trama(a,b)*.35)];
   if(reg==='desert'){const f=F((b-topo)/7);return (b-topo)%7===6?cs[1]:cs[T(3.2+luz-u*1.5+(acaso(f,x)-.5)*.9+(R(a-x)===1?-.7:0))]}
   return cs[T(3+luz-u*1.5+(R(a-x)%2===0?.5:-.5)+trama(a,b)*.3)]});
 });
 // base e capitel
 for(const [y,h,k] of [[pe-2,3,1.6],[topo-1,3,1.8]])t.peca(TINTA,q=>area(q,x-m-k,y,x+m+k,y+h-1,(a,b)=>(reg==='volcano'||reg==='desert'?P.ouro:base)[T(4+luz-(a-x)/(m+2)*1.1-(b-y)*.9)]));
}
/* Frontão: duas águas grossas com o miolo de pedra. */
function frontao(t,cs,borda,topo,base,meia){
 t.peca(TINTA,q=>area(q,CX-meia,topo,CX+meia,base,(x,y)=>{const k=(y-topo)/(base-topo),l=meia*k+1.2;if(abs(x-CX)>l)return null;
  const d=(l-abs(x-CX))*.8;if(d<3.1)return borda[T(4.3-(x-CX)/meia*1.3-d*.7)];return cs[T(2.1-(x-CX)/meia*1.2+(y>base-2?-1:0)+trama(x,y)*.4)]}));
}
function arquitrave(t,cs,y,meia,h,friso){
 t.peca(TINTA,q=>area(q,CX-meia,y,CX+meia,y+h-1,(x,v)=>{const u=(x-CX)/meia,k=v-y;return friso&&k>0&&k<h-1&&friso(x,v,k)||cs[T(4.2-u*1.1-(k===0?-.5:k===h-1?1.7:.5)+trama(x,v)*.3)]}));
}
const caveira=(q,x,y,cs=OSSO)=>{q.caixa(x-3,y,7,5,cs[3]);q.caixa(x-2,y-1,5,1,cs[4]);q.caixa(x-3,y,2,3,cs[4]);q.caixa(x-2,y+5,5,2,cs[2]);for(const k of [-2,1]){q.caixa(x+k,y+2,2,2,TINTA)}q.ponto(x,y+4,TINTA);for(const k of [-1,1])q.ponto(x+k,y+6,TINTA)};
const musgo=(t,x0,x1,y,s=1)=>{for(let x=x0;x<=x1;x++){const n=F(acaso(x,s)*4);if(!t.cheio(x,y))continue;for(let k=0;k<n;k++)if(t.cheio(x,y+k))t.ponto(x,y+k,MUSGO[T(4-k-acaso(x,s+k))])}};
const pontas=(t,x0,x1,y,s=2)=>{for(let x=x0;x<=x1;x+=3){const n=2+F(acaso(x,s)*5);for(let k=0;k<n;k++){t.ponto(x,y+k,NEVE[k<n-1?3:4]);if(k<n*.5)t.ponto(x+1,y+k,GELO[3])}t.ponto(x,y+n,TINTA)}};

/* ── Coberturas ── */
const TETO={
 crypt(t){
  for(const s of [-1,1])t.peca(TINTA,q=>{q.poli([CX+s*22-3,22,CX+s*22,8,CX+s*22+3,22],(x,y)=>P.violeta[T(3.2-(x-CX-s*22)*.7+(y%4===0?-.8:0))]);q.caixa(CX+s*22-1,6,2,3,P.ouro[4])});
  frontao(t,GRANITO,P.violeta,3,21,20);arquitrave(t,GRANITO,21,23,5,(x,y,k)=>(x-CX+60)%6<2&&k===2?P.ouro[3]:null);
  t.peca(TINTA,q=>caveira(q,CX,13));t.peca(TINTA,q=>{q.caixa(CX-1,-1+1,2,5,P.ouro[4]);q.caixa(CX-3,2,6,1,P.ouro[3])});
 },
 forest(t){
  // Um chapéu de cogumelo gigante serve de cúpula; as lâminas aparecem por baixo.
  t.peca(TINTA,q=>{for(let y=19;y<=25;y++){const l=26*sqrt(max(0,1-((y-19)/7)**2));for(let x=R(CX-l);x<=CX+l;x++)q.ponto(x,y,(x-CX+60)%3===0?OSSO[1]:OSSO[T(3-(y-19)*.45-(x-CX)/30)])}});
  t.peca(TINTA,q=>area(q,CX-30,1,CX+30,21,(x,y)=>{const u=(x-CX)/30,v=(21-y)/19.5;if(u*u+v*v>1)return null;return CHAPEU[T(1.8-u*1.8+v*1.9+trama(x,y)*.6-(y>19?1.2:0))]}));
  t.peca(null,q=>{for(const [x,y,a,b] of [[22,9,3.6,2.6],[36,5,4.4,2.4],[48,12,3.4,2.6],[31,15,3,2],[14,16,2.6,2],[56,18,2,1.6],[42,17,2.2,1.6]])q.bola(x,y,a,b,(X,Y,nx,ny)=>OSSO[T(4.2-nx*.8-ny*.9)])});
 },
 snow(t){
  frontao(t,LOTE.snow.pedra,GELO,6,21,24);arquitrave(t,LOTE.snow.pedra,21,24,5);
  t.peca(TINTA,q=>area(q,CX-26,1,CX+26,20,(x,y)=>{const a=abs(x-CX),linha=5+a*.62,c=linha-4.4-sin(x*.45)*.9,b=linha+1.6+sin(x*.8+1)*1.2;return y>=c&&y<=b?NEVE[T(4.2-(y-c)*.5-(x-CX)/30+trama(x,y)*.5)]:null}));
  t.peca(TINTA,q=>{for(const [a,b] of [[0,-4],[0,4],[-4,0],[4,0],[-3,-3],[3,3],[-3,3],[3,-3]])q.linha(CX,15,CX+a,15+b,GELO[4]);q.caixa(CX-1,14,2,2,GELO[5])});
  pontas(t,CX-23,CX+22,26);
 },
 desert(t){
  t.peca(TINTA,q=>area(q,CX-19,3,CX+19,20,(x,y)=>{const u=(x-CX)/19,v=(20-y)/16.5;if(u*u+v*v>1)return null;const g=abs(u)/sqrt(max(.02,1-v*v)),fio=[.33,.72].some(k=>abs(g-k)<.045);return P.ouro[T(3-u*1.9+v*1.1+(fio?-1.6:0)+trama(x,y)*.4)]}));
  t.peca(TINTA,q=>{q.bola(CX,3,2,2,P.ouro);q.caixa(CX,-0,1,2,P.ouro[5])});
  arquitrave(t,LOTE.desert.pedra,20,24,6,(x,y,k)=>{const n=(x-CX+60)%8;return k>0&&k<5?(n<4?['#1d6d78','#2fa5a0'][k<3?1:0]:n===4?P.ouro[4]:null):null});
  t.peca(TINTA,q=>{q.bola(CX,14,4,4,(x,y,nx,ny)=>LAVA[hypot(nx,ny)>.72?2:4]);});
 },
 volcano(t){
  for(const [y,m,h] of [[1,8,6],[7,15,7],[14,22,7]])t.peca(TINTA,q=>area(q,CX-m,y,CX+m,y+h-1,(x,v)=>{const u=(x-CX)/m,k=v-y;return k===0?P.ouro[T(4.4-u*1.2)]:k===1?P.ouro[T(2.6-u)]:BASALTO[T(2.8-u*1.5+trama(x,v)*.4+((x-CX+60)%7===0?-1.1:0))]}));
  arquitrave(t,BASALTO,21,24,5,(x,y,k)=>(x-CX+60)%7<3&&k===2?LAVA[3]:null);
  t.peca(TINTA,q=>{q.poli([CX,8,CX+5,13,CX,18,CX-5,13],(x,y)=>P.ouro[T(4-(x-CX)*.4-(y-12)*.3)]);q.poli([CX,10,CX+2.6,13,CX,16,CX-2.6,13],()=>LAVA[3])});
 }
};
/* O que cresce ou encosta no templo, sem cobrir a entrada. */
const LADOS={
 crypt(t){for(const s of [-1,1]){const x=CX+s*24;t.peca(TINTA,q=>{q.caixa(x-1,58,3,8,OSSO[3]);q.caixa(x-1,58,1,8,OSSO[4]);q.ponto(x+1,61,OSSO[4]);q.caixa(x-2,65,5,2,P.ouro[3])});t.poli([x-1.4,57,x+.5,51,x+2.2,57],P.luz[1]);t.caixa(x,55,1,3,P.luz[3])}},
 forest(t){musgo(t,8,26,58,3);musgo(t,40,60,66,5);musgo(t,6,60,72,8);
  for(const [x,y,r] of [[7,70,4],[12,74,3],[61,72,4]])t.peca(TINTA,q=>{q.caixa(x-1,y,2,5,OSSO[3]);area(q,x-r,y-r,x+r,y,(a,b)=>hypot((a-x)/r,(b-y)/r)<=1?CHAPEU[T(3.4-(a-x)/r*1.4-(b-y+r)*.2)]:null);q.ponto(x-1,y-2,OSSO[5])})},
 snow(t){for(const [y,m] of [[55,20],[63,26],[70,31]])t.peca(null,q=>{for(let x=-m;x<=m;x++){const n=acaso(F(x/3),y);if(abs(x)>m*.42&&n>.25)q.caixa(CX+x,y-(n>.7?1:0),1,2+(n>.6?1:0),NEVE[T(4.4-x/m)])}});
  for(const s of [-1,1])t.peca(TINTA,q=>{for(const [a,h,k] of [[0,15,3],[s*4,9,2.4],[-s*3,8,2]])q.poli([CX+s*29+a-k,76,CX+s*29+a-k*.6,76-h*.7,CX+s*29+a,76-h,CX+s*29+a+k*.8,76-h*.6,CX+s*29+a+k,76],(x,y)=>GELO[T(x<CX+s*29+a?4.4:2.4)])})},
 desert(t){for(const s of [-1,1])t.peca(TINTA,q=>q.tubo([[CX+s*30,76,3],[CX+s*32.5,64,2.7],[CX+s*32,52,2.1],[CX+s*28,42,.8]],(x,y,nx,ny)=>OSSO[T(3.6-nx*1.4-ny*.6+(y%7===0?-1:0))]))},
 volcano(t){for(const s of [-1,1])t.peca(TINTA,q=>{const x=CX+s*28;q.poli([x-3.5,76,x-2.6,61,x,57,x+2.6,61,x+3.5,76],(a,b)=>BASALTO[T(a<x?4:2)]);q.linha(x,60,x-s,66,LAVA[3]);q.linha(x-s,66,x+s,72,LAVA[2])})}
};
/* A pia: a água acende e uma gota de luz flutua por cima. */
function pia(t,reg,aceso,q0){
 const cs=LOTE[reg].pedra,ouro=P.ouro;
 t.peca(TINTA,q=>{area(q,CX-3,51,CX+3,59,(x,y)=>cs[T(3.6-(x-CX)*.5-(y>57?-.8:0))]);area(q,CX-6,58,CX+6,60,(x,y)=>cs[T(4.2-(x-CX)*.18-(y-58)*.9)]);
  area(q,CX-9,45,CX+9,53,(x,y)=>{const l=9.4*sqrt(max(0,1-((y-45)/8.6)**2));return abs(x-CX)>l?null:y<47?ouro[T(4.3-(x-CX)*.13-(y-45))]:cs[T(3.8-(x-CX)*.22-(y-47)*.35)]})});
 area(t,CX-7,45,CX+7,47,(x,y)=>hypot((x-CX)/7.4,(y-46)/1.5)<=1?aceso?CURA[max(1,min(4,R(3+sin(x*1.1+q0*PI/2)*1.1-abs(y-46)*.5)))]:cs[0]:null);
 if(!aceso)return;
 const y=36+[0,-1,-2,-1][q0];
 t.peca(CURA[0],q=>{q.poli([CX,y-7,CX+3,y-1.6,CX+4,y+1.6,CX+2.4,y+4.4,CX-2.4,y+4.4,CX-4,y+1.6,CX-3,y-1.6],(a,b)=>CURA[max(1,min(4,R(3.1-(a-CX)*.42-(b-y)*.18)))])});
 t.caixa(CX-1,y-2,2,5,CURA[4]);t.caixa(CX-2,y-0,5,1,CURA[4]);
 for(let k=0;k<4;k++){const f=((q0+k*1.37)%4)/4,x=CX+[-7,6,-4,8][k];t.ponto(x,R(44-f*15),CURA[f>.6?2:3])}
}
function santuario(reg,q0=0){
 const t=new Tela(W,H),cs=LOTE[reg].pedra,aceso=q0>0,f=(q0+3)%4;
 degrau(t,cs,70,32,3,5);degrau(t,cs,63,27,3,5);degrau(t,cs,54,22,5,5);
 // parede do fundo, com o nicho que recebe a luz da pia
 t.peca(TINTA,q=>area(q,CX-16,26,CX+16,55,(x,y)=>{
  const u=(x-CX)/16,nicho=y>=36?abs(x-CX)<10.5:hypot(x-CX,(y-36)*1.15)<10.5,d=hypot((x-CX)/13,(y-41)/15),brilho=aceso?max(0,1.25-d+[0,.05,.1,.05][f]):0;
  if(nicho){const v=brilho*2.2+trama(x,y)*.55;return v>.55?CURA[max(0,min(2,F(v-.55)))]:'#0a0b1c'}
  if(brilho>.62)return CURA[trama(x,y)>.1?1:0];
  return pedra(cs,x,y,{h:6,w:8,luz:-1.5-u*.5,semente:4})}));
 for(const s of [-1,1])coluna(t,reg,CX+s*12.5,56,29,1.8,-.9);
 pia(t,reg,aceso,f);
 for(const s of [-1,1])coluna(t,reg,CX+s*19,61,35,2.7,.25);
 if(aceso)for(const s of [-1,1])for(let y=34;y<57;y++)if(t.cheio(CX+s*16.4,y)&&trama(CX,y)>-.25)t.ponto(CX+s*17,y,CURA[2]);
 TETO[reg](t);LADOS[reg](t);
 return t;
}
/* ── Runa ── Pedra em pé com o juramento entalhado; o brilho corre de cima para baixo. */
const GLIFOS=[[[1,6,1,0,5,2,1,4]],[[5,0,1,3,5,6]],[[3,0,3,6],[0,2,3,0,6,2]],[[1,6,1,0,5,6,5,0]],[[0,6,3,0,6,6],[1,4,5,4]],[[1,0,1,6],[1,3,5,0],[1,3,5,6]]];
function runa(reg,q0){
 const t=new Tela(RW,RH),cs=LOTE[reg].pedra,luz=LOTE[reg].runa,x0=18;
 t.peca(TINTA,q=>area(q,4,44,32,49,(x,y)=>{const m=y<46?12+(y-44):14;return abs(x-x0)>m?null:y<46?cs[T(4.6-(x-x0)/16)]:pedra(cs,x,y,{h:5,w:7,luz:-(x-x0)/16})}));
 const perfil={crypt:[8,44,7,14,12,7,18,4,24,7,28,14,28,44],forest:[9,44,6,30,8,14,14,6,23,4,29,13,30,31,27,44],snow:[10,44,7,24,11,10,17,2,21,9,28,17,28,44],desert:[9,44,11,10,18,3,25,10,27,44],volcano:[7,44,7,16,11,16,11,9,15,9,15,4,21,4,21,9,25,9,25,16,29,16,29,44]}[reg];
 t.peca(TINTA,q=>q.poli(perfil,(x,y)=>{const u=(x-x0)/11,lado=x>24;if(reg==='snow')return GELO[T(3-u*1.5+((x*2+y)%13===0?1.3:0)+trama(x,y)*.5)];return cs[T(3.4-u*1.3-(lado?1.1:0)-(y-24)/34+trama(x,y)*.5+(acaso(F(x/4),F(y/5))>.86?-.8:0))]}));
 if(reg==='desert'){t.peca(TINTA,q=>q.poli([14,9,18,3,22,9],(x,y)=>P.ouro[T(4.4-(x-18)*.5)]))}
 if(reg==='forest'){musgo(t,6,18,8,4);musgo(t,14,30,5,6);musgo(t,4,32,44,9)}
 if(reg==='snow')t.peca(null,q=>{for(let x=9;x<=27;x++)q.caixa(x,43-(acaso(x,3)>.5?1:0),1,3,NEVE[T(4.6-(x-18)/12)])});
 if(reg==='volcano')for(const y of [16,34])t.peca(TINTA,q=>area(q,7,y,29,y+2,(x,v)=>P.ouro[T(4.2-(x-18)/9-(v-y)*.8)]));
 const [y0,passo,n]=reg==='volcano'?[22,9,1]:[15,9,3];
 // Entalhe: sombra em cima, luz dentro. O brilho desce de letra em letra.
 for(let k=0;k<n;k++){const f=n===1?[1,2,3,2][q0]:[1,3,2,1][(q0+4-k)%4];
  for(const g of GLIFOS[(k*2+reg.length)%6]){const p=g.map((v,i)=>i%2?y0+k*passo+v:15+v);t.traco(p.map((v,i)=>i%2?v-1:v),cs[0]);t.traco(p.map((v,i)=>i%2?v:v-1),cs[1]);t.traco(p,luz[f])}}
 return t;
}
module.exports={santuario,runa,LOTE,W,H,RW,RH,AX:CX,AY:CHAO,RAX:18,RAY:49};
