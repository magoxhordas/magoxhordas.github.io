/* As cinco construções do Vale da Fogueira. Cada uma devolve {tela, ax, ay, porta:[x,base,w,h]}:
   (ax, ay) é o meio da soleira, o mesmo ponto que o mapa de colisão usa. */
const V=require('./vila.cjs');
const {Tela,P,T,TINTA,acaso,area,telha,agua,parede,pedra,reboco,tabuas,viga,inclinada,janela,jardineira,porta,degraus,chamine,lampiao,hera,gema,flamula,sin,cos,PI,R,F,abs,min,max,hypot,sqrt}=V;
const W=190,H=200,CX=95,BASE=184;
/* Frontão: empena de reboco com vigas e as duas abas do telhado por cima. */
function frontao(q,cx,topo,base,meia,cs,{fundo=P.reboco,luz=0,curva=1.25,vigas=true,semente=0}={}){
 const l=t=>2+(meia-2)*t**curva;
 area(q,cx-meia,topo,cx+meia,base,(x,y)=>{const t=(y-topo)/(base-topo),k=l(t)-5;if(abs(x-cx)>k)return null;return fundo[T(3.1+luz-(x-cx)/meia*.9-(k-abs(x-cx)<3?1.4:0)-(t<.3?.6:0))]});
 if(vigas){viga(q,cx-R(l(.99))+6,base-3,2*R(l(.99))-11,3);viga(q,cx-1,topo+R((base-topo)*.42),3,R((base-topo)*.55));const k=R(l(.72))-7;inclinada(q,cx-2,base-4,cx-k,base-R((base-topo)*.24));inclinada(q,cx+1,base-4,cx+k-2,base-R((base-topo)*.24))}
 for(let y=topo;y<=base+2;y++){const t=(y-topo)/(base-topo),k=l(min(1.03,t)),g=6-(t<.12?2:0);for(const s of [-1,1])for(let i=0;i<g;i++){
  const x=R(cx+s*(k-i));q.ponto(x,y,i===0?cs[s<0?5:3]:i===g-1?cs[0]:telha(cs,s*(y+i*2),y+R(k*.4),topo,{luz:s<0?.7:-.5,semente:semente+(s>0?5:0),altura:4,largura:5}))}}
 q.caixa(cx-2,topo-2,5,3,cs[4]);q.caixa(cx-1,topo-4,3,2,P.ouro[3]);q.ponto(cx,topo-5,P.ouro[4]);
}
/* ═══ Cozinha da Brina ═══ Taverna baixa e larga: forno de barro de um lado, toldo listrado do outro. */
function cozinha(){
 const t=new Tela(W,H);
 t.peca(TINTA,q=>chamine(q,34,68,17,54));
 t.peca(TINTA,q=>{ // corpo
  parede(q,CX-62,BASE-14,124,15,P.arenito,{semente:3});reboco(q,CX-62,BASE-52,124,38);
  for(const x of [-62,-22,20,59])viga(q,CX+x,BASE-52,4,38);viga(q,CX-62,BASE-17,124,3);viga(q,CX-62,BASE-54,124,4);
  inclinada(q,CX-57,BASE-20,CX-46,BASE-48);inclinada(q,CX+57,BASE-20,CX+46,BASE-48);
 });
 // forno redondo encostado na esquerda
 t.peca(TINTA,q=>{q.bola(38,BASE-14,20,21,P.arenito,{so:(x,y)=>y<=BASE});area(q,20,BASE-6,56,BASE,(x,y)=>pedra(P.arenito,x,y,{luz:.2-(x-38)/30}));
  area(q,29,BASE-22,47,BASE-6,(x,y)=>hypot((x-38)/9,(y-BASE+10)/12)<=1&&y<BASE-6?(hypot((x-38)/6.4,(y-BASE+8)/8)<=1?P.luz[y>BASE-11?3:y>BASE-15?2:1]:P.arenito[0]):null);viga(q,26,BASE-6,24,3,P.arenito)});
 // telhado grande de telha quente, com uma água que desce mais do lado do forno
 t.peca(TINTA,q=>agua(q,CX,60,BASE-46,k=>[46+26*k**1.5,46+24*k**1.5],P.brasa,{semente:2}));
 t.peca(TINTA,q=>{for(let x=-47;x<=47;x+=6){q.caixa(CX+x,57,5,4,P.brasa[x<0?4:3]);q.caixa(CX+x,57,5,1,P.brasa[5]);q.ponto(CX+x+4,60,P.brasa[1])}});
 // água-furtada com janelinha
 t.peca(TINTA,q=>{frontao(q,CX+34,74,100,16,P.brasa,{vigas:false,semente:4});janela(q,CX+30,87,9,8,{peitoril:false})});
 // entrada: frontão que avança sobre a porta
 t.peca(TINTA,q=>{reboco(q,CX-23,BASE-50,46,51,P.reboco,{luz:.4});viga(q,CX-23,BASE-50,4,51);viga(q,CX+19,BASE-50,4,51);parede(q,CX-19,BASE-9,38,10,P.arenito,{semente:8})});
 t.peca(TINTA,q=>frontao(q,CX,84,BASE-43,33,P.brasa,{semente:1,curva:1.12}));
 t.peca(TINTA,q=>{q.bola(CX,118,7,7,P.ouro,{});q.bola(CX,118,5,5,()=>P.brasa[1]);q.caixa(CX-3,117,7,4,P.ouro[4]);q.caixa(CX-4,116,9,1,P.ouro[5]);q.caixa(CX-1,113,1,2,'#fff6dc');q.caixa(CX+2,112,1,3,'#fff6dc')});
 t.peca(TINTA,q=>porta(q,CX,BASE,19,31,P.madeira,{batente:P.arenito}));
 // janelas, jardineira e toldo listrado sobre o balcão
 t.peca(TINTA,q=>{janela(q,CX+31,BASE-38,20,13);viga(q,CX+28,BASE-23,28,4,P.madeira)});
 t.peca(TINTA,q=>{for(let j=0;j<11;j++)for(let i=0;i<34+(j>>1);i++){const x=CX+25-(j>>2)+i,f=F(i/5),b=j>8&&(i%5===0||i%5===4);if(j<10||!b)q.ponto(x,BASE-49+j,(f%2?P.reboco:P.brasa)[T(4-(j>7?1.4:0)-i/40)])}});
 t.peca(TINTA,q=>{janela(q,CX-50,BASE-40,10,11);jardineira(q,CX-54,BASE-24,18)});
 // placa da panela e varal de temperos
 for(let i=0;i<6;i++){const x=CX-19+i*3;t.caixa(x,BASE-41,1,2,P.madeira[1]);t.caixa(x-1,BASE-39,2,3+(i%2),i%3===0?'#d8374a':i%3===1?P.folha[3]:P.ouro[4])}
 lampiao(t,CX-14,BASE-28);lampiao(t,CX+14,BASE-28);
 hera(t,CX-64,BASE-56,14,40,4);
 t.peca(TINTA,q=>degraus(q,CX,BASE+1,26,1,P.arenito));
 return {tela:t,ax:CX,ay:BASE,porta:[CX,BASE,19,31,P.madeira,P.arenito]};
}
/* ═══ Oficina do Bento ═══ Casa alta de pedra e um galpão aberto com a fornalha acesa. */
function oficina(){
 const t=new Tela(W,H);
 // galpão aberto à direita
 t.peca(TINTA,q=>{parede(q,CX+12,BASE-46,60,44,P.pedra,{luz:-1.1,semente:6})});
 t.peca(TINTA,q=>{ // fornalha
  area(q,CX+28,BASE-44,CX+60,BASE,(x,y)=>pedra(P.arenito,x,y,{luz:.4-(x-CX-28)/30,h:5,w:8}));
  area(q,CX+33,BASE-28,CX+55,BASE-7,(x,y)=>{const d=hypot((x-CX-44)/11.5,(y-BASE+10)/18);return d<=1&&y<BASE-7?(d>.84?P.arenito[0]:P.luz[y>BASE-13?3:y>BASE-19?2:y>BASE-23?1:0]):null});
  for(let i=0;i<6;i++)q.caixa(CX+35+i*3,BASE-10-(i%2),3,2,i%2?'#3a1622':P.brasa[2]);viga(q,CX+30,BASE-6,29,3,P.pedra);
 });
 t.peca(TINTA,q=>{chamine(q,CX+36,62,17,50,P.pedra)});
 t.peca(TINTA,q=>{for(const x of [14,68]){viga(q,CX+x,BASE-46,5,47,P.escura);viga(q,CX+x-1,BASE-3,7,4,P.pedra)}});
 t.peca(TINTA,q=>{for(let y=100;y<=BASE-42;y++){const k=(y-100)/(BASE-142);for(let x=R(CX+6);x<=CX+66+R(k*13);x++)q.ponto(x,y,y>=BASE-43?P.ardosia[y===BASE-42?0:1]:telha(P.ardosia,x-R(k*4),y,100,{luz:-.3-(x-CX-40)/60,semente:7}))}});
 // casa principal: base de pedra, andar de tábuas, telhado íngreme
 t.peca(TINTA,q=>{parede(q,CX-70,BASE-44,82,45,P.pedra,{semente:1});viga(q,CX-70,BASE-46,82,4);for(const x of [-70,8])parede(q,CX+x,BASE-44,5,45,P.arenito,{h:7,w:5})});
 t.peca(TINTA,q=>agua(q,CX-29,62,BASE-42,k=>[34+18*k**1.4,34+16*k**1.4],P.ardosia,{semente:3}));
 t.peca(TINTA,q=>{for(let x=-64;x<=6;x+=6){q.caixa(CX+x,59,5,4,P.ardosia[x<-29?4:3]);q.caixa(CX+x,59,5,1,P.ardosia[5])}});
 t.peca(TINTA,q=>{frontao(q,CX-29,76,BASE-40,30,P.ardosia,{fundo:P.madeira,semente:9,curva:1.05});janela(q,CX-35,112,12,13,{arco:true})});
 // engrenagem da oficina
 t.peca(TINTA,q=>{const gx=CX-29,gy=99;for(let i=0;i<8;i++){const a=i*PI/4;q.caixa(R(gx+cos(a)*7)-1,R(gy+sin(a)*7)-1,3,3,P.ouro[i>4?4:2])}q.bola(gx,gy,6,6,P.ouro,{});q.bola(gx,gy,2.4,2.4,()=>P.madeira[0])});
 t.peca(TINTA,q=>porta(q,CX-29,BASE,21,32,P.madeira,{batente:P.arenito}));
 t.peca(TINTA,q=>{janela(q,CX-62,BASE-31,11,12);janela(q,CX-8,BASE-31,11,12)});
 // ferramentas penduradas, escudo e o barril de têmpera
 t.peca(TINTA,q=>{viga(q,CX+17,BASE-38,13,2,P.madeira);q.caixa(CX+19,BASE-36,1,10,P.madeira[4]);q.caixa(CX+17,BASE-28,5,3,P.ferro[4]);q.caixa(CX+25,BASE-36,1,8,P.ferro[4]);q.caixa(CX+24,BASE-29,3,4,P.ferro[3])});
 t.peca(TINTA,q=>{tabuas(q,CX+18,BASE-14,11,15,P.madeira,{passo:3});for(const y of [-12,-4])q.caixa(CX+18,BASE+y,11,1,P.ferro[3]);q.caixa(CX+19,BASE-14,9,2,'#5fd0e0')});
 t.peca(TINTA,q=>{for(let i=0;i<3;i++)for(let j=0;j<=i;j++){q.bola(CX+62+j*6-i*3,BASE-3-(2-i)*5,3,3,P.madeira);q.ponto(CX+62+j*6-i*3,BASE-3-(2-i)*5,P.madeira[1])}});
 lampiao(t,CX-45,BASE-27);lampiao(t,CX-14,BASE-27);hera(t,CX-72,BASE-48,11,46,2);
 t.peca(TINTA,q=>degraus(q,CX-29,BASE+1,28,1));
 return {tela:t,ax:CX,ay:BASE,porta:[CX-29,BASE,21,32,P.madeira,P.arenito]};
}
/* ═══ Torre de Merlin ═══ Fuste de pedra torto, andar de madeira que sobra e um telhado-chapéu dobrado. */
function merlin(){
 const t=new Tela(W,H),eixo=y=>CX+R(sin((BASE-y)/60)*3.2);
 // anexo com estufa de poções
 t.peca(TINTA,q=>{parede(q,CX+20,BASE-30,32,31,P.pedra,{semente:5,luz:-.3});janela(q,CX+32,BASE-22,12,12,{arco:true,luz:['#3d1f7a','#7a45d8','#b98cff','#f0dcff']})});
 t.peca(TINTA,q=>agua(q,CX+34,BASE-48,BASE-27,k=>[10+10*k,10+13*k**1.3],P.violeta,{semente:6}));
 // fuste
 t.peca(TINTA,q=>{for(let y=94;y<=BASE;y++){const m=eixo(y),l=25+((y-94)/(BASE-94))**2*8;for(let x=-l;x<=l;x++){const n=x/l,c=pedra(P.pedra,R(x*(1+n*n*.22)),y,{luz:.7-n*1.7-(n>.72?-.5:0)-(y<104?1.2:0),semente:2});q.ponto(m+x,y,c)}}});
 // andar de madeira em balanço, com varanda
 t.peca(TINTA,q=>{const m=eixo(86);for(let y=64;y<=98;y++){const l=33-(y>92?(y-92)*1.2:0);for(let x=-l;x<=l;x++){const n=x/l,i=(R(x)+66)%6;q.ponto(m+x,y,P.madeira[i===5?0:T(3.1-n*1.5+(i===0?.9:0)-(y<68?1.3:0)-(y>93?1:0))])}}viga(q,m-34,90,69,3);viga(q,m-34,64,69,3);for(const x of [-26,-9,8,24]){inclinada(q,m+x,99,m+x*.82,106)}});
 t.peca(TINTA,q=>{const m=eixo(80);janela(q,m-7,71,15,16,{arco:true,luz:['#3d1f7a','#7a45d8','#b98cff','#f0dcff']});janela(q,m-26,74,8,10,{luz:P.luz});janela(q,m+19,74,8,10,{luz:P.luz})});
 // telhado: cone que dobra a ponta
 t.peca(TINTA,q=>{
  const px=k=>CX+3+(k<.42?(.42-k)**1.7*92:0),l=k=>2+41*k**1.28;
  for(let y=8;y<=70;y++){const k=(y-8)/62,m=px(k),w=l(k);for(let x=R(m-w);x<=R(m+w);x++){const n=(x-m)/w;q.ponto(x,y,y>68?P.violeta[1]:x===R(m-w)?P.violeta[5]:telha(P.violeta,R((x-m)*(1+n*n*.2)),y+R(n*n*3),8,{luz:.4-n*1.5,semente:3}))}}
  for(let x=-43;x<=43;x++)q.caixa(CX+3+x,69+R((1-(x/43)**2)*3),1,3,P.ouro[x<0?4:2]);
 });
 for(const [x,y,r] of [[-14,44,3],[10,54,2],[2,30,2],[-24,62,2],[22,63,2]]){const u=CX+4+x;t.caixa(u-r,y,2*r+1,1,P.ouro[4]);t.caixa(u,y-r,1,2*r+1,P.ouro[4]);t.caixa(u-1,y-1,3,3,P.ouro[5])}
 t.peca(TINTA,q=>{gema(q,CX+24,7,6,['#1a3a8c','#2f6fd8','#5fb4ff','#9fe0ff','#d8f8ff','#ffffff'])});
 t.peca(TINTA,q=>{const m=eixo(BASE);porta(q,m,BASE,18,30,P.violeta,{batente:P.arenito,ferragem:P.ouro})});
 t.peca(TINTA,q=>{janela(q,eixo(124)-5,118,10,13,{arco:true})});
 // livros na janela, runas na pedra e luneta saindo da varanda
 for(const [x,y] of [[-17,134],[15,142],[-15,160],[17,120]]){t.caixa(eixo(y)+x,y,3,1,'#b98cff');t.caixa(eixo(y)+x+1,y-1,1,4,'#e2b4ff')}
 t.peca(TINTA,q=>{q.linha(CX-34,82,CX-50,72,P.ouro[2],3);q.linha(CX-34,82,CX-50,72,P.ouro[4],2);q.linha(CX-51,73,CX-54,70,P.ouro[5],3);q.linha(CX-36,84,CX-38,94,P.escura[3],2)});
 hera(t,CX-34,112,22,70,7);lampiao(t,CX-16,BASE-25,['','','#c79bff','#ffffff']);lampiao(t,CX+15,BASE-25,['','','#c79bff','#ffffff']);
 t.peca(TINTA,q=>degraus(q,CX,BASE+1,26,2));
 return {tela:t,ax:CX,ay:BASE,porta:[CX,BASE,18,30,P.violeta,P.arenito]};
}
/* ═══ Santuário da Nara ═══ Cúpula de vidro sobre pedra clara, com a árvore velha furando o teto. */
function santuario(){
 const t=new Tela(W,H);
 // copa que sai pelo alto
 const copa=(q,l)=>{for(const [x,y,r] of l)q.bola(CX+x,y,r,r*.8,(u,v,nx,ny)=>P.folha[T(2.4-nx*1.2-ny*1.9+(acaso(F(u/2),F(v/2))>.72?.9:acaso(F(u/2),F(v/2))<.24?-.8:0))])};
 t.peca(TINTA,q=>copa(q,[[-26,50,16],[22,48,17],[-4,34,20],[-37,64,10],[37,63,11],[3,53,19]]));
 // cúpula: gomos de vidro com armação dourada
 t.peca(TINTA,q=>{
  for(let y=62;y<=118;y++){const k=(y-62)/56,l=sqrt(max(0,1-(1-k)**2.3))*50;for(let x=-l;x<=l;x++){
   const n=x/(l||1),as=Math.asin(max(-1,min(1,n)))/PI*8,g=abs(as-R(as)),arm=g<.07+.02/(1-abs(n)*.9),faixa=[80,99].includes(y);
   let c=P.vidro[T(2.6-n*1.5-(k<.2?-.9:0)+(acaso(R(as*2),F(y/11))>.7?.6:0))];
   const d=hypot(x/22,(y-100)/16);if(d<1&&acaso(F((x+99)/3),F(y/3))>.35)c=P.folha[T(3.6-d*2)]; // plantas lá dentro
   if((x+y*.8+200)%46<4&&n<.2)c=P.vidro[5];
   if(arm||faixa||abs(x)>l-1.4)c=P.ouro[faixa?3:n<0?4:2];q.ponto(CX+x,y,c)}}
 });
 // tambor de pedra clara com contrafortes
 t.peca(TINTA,q=>{parede(q,CX-49,118,98,BASE-117,P.arenito,{semente:4,luz:1.1,h:7,w:13});viga(q,CX-53,114,106,6,P.arenito);viga(q,CX-53,119,106,2,P.jade);for(const x of [-52,-24,18,46]){area(q,CX+x,121,CX+x+5,BASE,(u,v)=>P.arenito[u===CX+x?5:u===CX+x+5?2:4]);viga(q,CX+x-1,BASE-5,8,6,P.arenito);viga(q,CX+x-1,121,8,3,P.jade)}});
 t.peca(TINTA,q=>{for(const x of [-41,32])janela(q,CX+x,130,10,16,{arco:true,luz:['#0f5a4a','#26a57c','#7df0b0','#e8ffe0'],moldura:P.jade})});
 // pórtico com a pata esculpida
 t.peca(TINTA,q=>{reboco(q,CX-19,130,38,BASE-129,P.reboco,{luz:.6})});
 t.peca(TINTA,q=>{for(let y=0;y<16;y++){const l=4+y*1.35;for(let x=-l;x<=l;x++)q.ponto(CX+x,116+y,y>13||l-abs(x)<2?P.jade[x<0?4:3]:P.arenito[T(3.6-x/20)])}const px=CX,py=125;q.bola(px,py+2,3,2.4,()=>P.jade[2]);for(const [a,b] of [[-4,-1],[-1.6,-3],[1.6,-3],[4,-1]])q.bola(px+a,py+b,.9,1.1,()=>P.jade[2])});
 t.peca(TINTA,q=>porta(q,CX,BASE,20,33,P.jade,{batente:P.pedra,ferragem:P.ouro,luz:['#0f5a4a','#26a57c','#7df0b0','#f0ffe0']}));
 // guardiões de pedra dos dois lados: gato sentado
 for(const s of [-1,1])t.peca(TINTA,q=>{const x=CX+s*36;viga(q,x-8,BASE-8,17,9,P.pedra);q.tubo([[x,BASE-10,5.4],[x,BASE-20,3.6]],P.arenito);q.bola(x,BASE-25,4.6,4,P.arenito);for(const e of [-3,3])q.poli([x+e-2,BASE-27,x+e+2,BASE-27,x+e,BASE-32],P.arenito[4]);q.ponto(x-2,BASE-25,'#7df0b0');q.ponto(x+2,BASE-25,'#7df0b0')});
 hera(t,CX-54,114,17,34,3);hera(t,CX+38,114,17,26,9);
 lampiao(t,CX-15,BASE-27,['','','#7df0b0','#ffffff']);lampiao(t,CX+15,BASE-27,['','','#7df0b0','#ffffff']);
 t.peca(TINTA,q=>degraus(q,CX,BASE+1,30,2,P.arenito));
 return {tela:t,ax:CX,ay:BASE,porta:[CX,BASE,20,33,P.jade,P.pedra]};
}
/* ═══ Casa de Treino ═══ Salão comprido de beiral arrebitado, portão duplo e estandartes. */
function treino(){
 const t=new Tela(W,H);
 // telhado do fundo, mais alto e estreito
 t.peca(TINTA,q=>agua(q,CX,50,84,k=>28+16*k**2,P.rubi,{semente:8}));
 t.peca(TINTA,q=>{reboco(q,CX-34,82,68,16,P.reboco,{luz:-.5});for(const x of [-34,-12,9,31])viga(q,CX+x,82,3,16);for(const x of [-26,-4,18])janela(q,CX+x,87,8,6,{peitoril:false})});
 // corpo
 t.peca(TINTA,q=>{parede(q,CX-73,BASE-15,146,16,P.pedra,{semente:4});reboco(q,CX-73,BASE-52,146,37);for(const x of [-73,-44,-22,18,40,69])viga(q,CX+x,BASE-52,5,53,P.rubi);viga(q,CX-73,BASE-18,146,3)});
 // telhado principal com as pontas para cima
 t.peca(TINTA,q=>{
  for(let x=-80;x<=80;x++){const n=abs(x)/80,sobe=R(n**5*9),l=R(94-(1-n)*0),topo=94+(n>.62?R((n-.62)/.38*24):0),fim=BASE-44-sobe;for(let y=topo;y<=fim;y++)q.ponto(CX+x,y,y>=fim-1?P.rubi[y===fim?0:1]:y===topo?P.rubi[5]:telha(P.rubi,x,y+sobe,94,{luz:-x/80*.9,semente:1}))}
  for(const s of [-1,1]){q.tubo([[CX+s*76,BASE-54,2.4],[CX+s*83,BASE-60,1.6],[CX+s*86,BASE-66,.8]],P.ouro)}
  for(let x=-48;x<=48;x+=7){q.caixa(CX+x,90,6,5,P.rubi[x<0?4:3]);q.caixa(CX+x,90,6,1,P.rubi[5]);q.ponto(CX+x+5,94,P.rubi[0])}
 });
 t.peca(TINTA,q=>{for(let x=-28;x<=28;x+=7){q.caixa(CX+x-3,46,6,5,P.rubi[x<0?4:3]);q.caixa(CX+x-3,46,6,1,P.rubi[5])}for(const s of [-1,1])q.tubo([[CX+s*30,49,2.6],[CX+s*36,44,1.8],[CX+s*39,38,.8]],P.ouro);gema(q,CX,41,5,P.brasa)});
 // portão com frontão e escudo
 t.peca(TINTA,q=>{frontao(q,CX,102,BASE-41,31,P.rubi,{fundo:P.escura,semente:2,vigas:false,curva:1.15})});
 t.peca(TINTA,q=>{const sx=CX,sy=126;q.poli([sx-9,sy-8,sx+9,sy-8,sx+8,sy+3,sx,sy+11,sx-8,sy+3],(x,y)=>P.ferro[x<sx?5:3]);q.poli([sx-7,sy-6,sx+7,sy-6,sx+6,sy+2,sx,sy+8,sx-6,sy+2],(x,y)=>(x<sx)===(y<sy)?P.rubi[3]:P.ouro[3]);for(const s of [-1,1]){q.linha(sx-11*s,sy-12,sx+11*s,sy+11,P.ferro[5],1);q.linha(sx+9*s,sy+8,sx+12*s,sy+12,P.madeira[3],2)}q.bola(sx,sy,2.4,2.4,P.ouro)});
 t.peca(TINTA,q=>porta(q,CX,BASE,31,35,P.madeira,{batente:P.pedra,dupla:true}));
 for(const x of [-39,28])t.peca(TINTA,q=>flamula(q,CX+x,BASE-46,12,28,P.rubi,(a,b)=>{gema(q,a,b,4,P.ouro);q.caixa(a-1,b+6,2,4,P.ouro[4])}));
 t.peca(TINTA,q=>{for(const x of [-64,54])janela(q,CX+x,BASE-39,10,14)});
 // cavalete de armas de cada lado
 for(const s of [-1,1])t.peca(TINTA,q=>{const x=CX+s*56;viga(q,x-11,BASE-7,23,3,P.madeira);viga(q,x-11,BASE-16,23,2,P.madeira);for(let i=0;i<3;i++){const u=x-7+i*7;q.linha(u,BASE-1,u,BASE-20,i===1?P.madeira[4]:P.ferro[4],1);q.linha(u+1,BASE-1,u+1,BASE-20,i===1?P.madeira[2]:P.ferro[2],1);if(i===1){q.caixa(u-3,BASE-24,4,6,P.ferro[4]);q.caixa(u-4,BASE-23,1,4,P.ferro[5])}else{q.caixa(u-1,BASE-6,4,1,P.ouro[4]);q.ponto(u,BASE-21,P.ferro[5])}}});
 lampiao(t,CX-22,BASE-28);lampiao(t,CX+22,BASE-28);
 t.peca(TINTA,q=>degraus(q,CX,BASE+1,40,2));
 return {tela:t,ax:CX,ay:BASE,porta:[CX,BASE,31,35,P.madeira,P.pedra,true]};
}
module.exports={cozinha,oficina,merlin,santuario,treino,W,H};
