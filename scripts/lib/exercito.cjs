/* O exército do Necromante sobre o boneco articulado (boneco.cjs): Guerreiro e Arqueiro
   Esqueletos, Reanimado, Espírito da lanterna, Abominação e Cavaleiro da Morte.
   Osso claro, pano roxo e fogo de alma verde: é o que separa os aliados dos inimigos. */
const {Tela,cabe}=require('./escultor.cjs'),B=require('./boneco.cjs'),{chave,L2,perna,braco}=require('./piratas.cjs');
const {TINTA,soma,tira,norma,mist,u01,suave,tr,grampo,vista,passo,esqueleto,Fila,volume,rastro}=B;
const {sin,cos,PI,min,max,abs,round:R,floor:F,hypot,sqrt}=Math;
const N=96,CX=48,PE=76;
const C={
 osso:['#33283f','#66586c','#a0928f','#d6cab0','#f5edd3','#fffef4'],
 roxo:['#150b24','#2b1647','#4a2773','#7142a2','#9d6bcf','#cfa6f2'],
 aco:['#12152a','#2a3354','#4c5d86','#8198bd','#c4d5ea','#ffffff'],
 ferrugem:['#2a141a','#55281f','#8a4a2a','#c07c40','#eab878'],
 couro:['#1e110f','#3b2015','#613820','#8c572e','#b97f45','#e0b06c'],
 ouro:['#4e2a10','#8f5a1b','#cf9330','#f8cd5c','#fff3b4'],
 madeira:['#24120f','#4a2817','#784421','#a8672f','#d29a50'],
 alma:['#0a4a42','#12876a','#2ed08e','#7dffb4','#d9ffe4','#ffffff'],
 carne:['#1b2230','#36484c','#5b7566','#8aa680','#bfd29a','#eef8cc'],
 ferida:['#3a1026','#6b1d3a','#a5384c','#d96a63'],
 pano:['#17131f','#2c2636','#473d4e','#6a5b66','#92807e'],
 ciano:['#0c2450','#174f8f','#2d8fcb','#6fd2f2','#c3f5ff','#ffffff'],
 terra:['#120d16','#2a2027','#453540','#66505a','#8d7373'],
 negro:['#0b0a18','#1d1a34','#343058','#544d86','#8379b8','#c6bdf0']
};
const vol=volume;
function osso(q,a,b,r,cs){q.tubo([L2(a,r+.5),L2(mist(a,b,.25),r-.1),L2(mist(a,b,.75),r-.1),L2(b,r+.4)],cs)}
/* Fogo de alma: branco na raiz, verde no corpo e ponta escura que se solta. */
function fogo(q,p,cs=C.alma){let l=0;for(let i=1;i<p.length;i++)l+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);q.tubo(p,(x,y,nx,ny,s,w)=>{const k=s/(l||1),v=4.4-k*4.2-abs(w)*1.3+tr(x,y)*.7;return k>.7&&(R(x)+R(y))%2&&abs(w)>.4?null:cs[grampo(v,5)]})}
/* Caveira de frente, de lado ou de costas; `boca` abre o queixo e `luz` acende os olhos. */
function caveira(fila,v,x,y,z,{boca=0,luz=.5,cs=C.osso,olho=C.alma,rachada=1}={}){
 const os=vol(cs,{grao:.1}),q0=vol(cs,{claro:-.16,grao:.1}),bx=R(boca*2);
 fila.poe(z,q=>{
  if(!v.costas){q.bola(x+(v.lado?-2:0),y+4.4+bx,v.lado?3.6:3.8,2.3,q0)}
  q.bola(x+(v.lado?.6:0),y-1.2,v.lado?6.7:6.8,6,os);
  if(v.lado)q.bola(x-3.2,y+1.8,3.6,2.8,os);else if(v.frente)for(const s of [-1,1])q.bola(x+s*3.7,y+2.4,2.4,2,os);
  if(v.costas&&rachada)q.traco([x+3,y-6,x+1,y-4,x+2,y-2,x,y],cs[1]);
 });
 if(v.costas)return;
 const br=olho[grampo(2.4+luz*2.4,5)],bg=olho[grampo(1+luz*1.6,3)],fu='#0d0a17';
 fila.poe(z+.2,q=>{
  if(v.lado){
   q.caixa(x-6,y-2,5,4,fu);q.ponto(x-7,y,fu);q.caixa(x-5,y-1,2,2,bg);q.ponto(x-5,y-1,br);q.ponto(x-7,y+3,fu);q.linha(x+1,y+1,x+3,y+3,cs[2]);q.linha(x-6,y-4,x-2,y-4,cs[4]);
   for(const a of [-6,-4,-2])q.ponto(x+a,y+4,cs[0]);if(bx)q.caixa(x-6,y+4,5,bx,fu);
  }else{
   for(const s of [-1,1]){const a=s<0?x-5:x+2;q.caixa(a,y-2,4,4,fu);q.ponto(s<0?a+3:a,y+1,cs[2]);q.caixa(a+(s<0?1:1),y-1,2,2,bg);q.ponto(a+1,y-1,br)}
   q.ponto(x-1,y+3,fu);q.ponto(x,y+3,fu);q.ponto(x,y+2,fu);
   for(const a of [-3,-1,1,3])q.ponto(x+a,y+5,cs[0]);if(bx)q.caixa(x-3,y+5,6,bx,fu);
   if(rachada){q.traco([x+4,y-6,x+3,y-4],cs[1])}
  }
 },null);
}
/* Torrão de terra na frente de quem sai do chão. */
function terra(q,x,y,w,h,s=0){for(let i=-R(w);i<=w;i++){const k=1-(i/w)**2,a=R(h*sqrt(max(0,k))*(.72+.28*sin(i*1.9+s*2.1)));for(let j=-1;j<=a;j++)q.ponto(x+i,y-j,C.terra[grampo(1+j/(a||1)*2.4-i/w*.7+tr(x+i,y-j)*1.4,4)])}}
/* Nascer: o corpo sobe do chão, a terra racha, voa e assenta. `desenha(k)` faz a pose do instante. */
function brota(corpo,i,n,{alto=46,largo=13}={}){
 const k=(i+.5)/n,sobe=suave(u01(k*1.18)),cai=R((1-sobe)*alto),t=new Tela(N,N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;if(!corpo.d[o+3]||y+cai>PE+1)continue;t.ponto(x,y+cai,[corpo.d[o],corpo.d[o+1],corpo.d[o+2],corpo.d[o+3]])}
 const m=k<.8?1:1-(k-.8)/.2*.7;
 t.peca(TINTA,q=>{terra(q,CX,PE+2,largo*m,4.4*m,i);terra(q,CX-largo*.62,PE+3,5*m,3*m,i+3);terra(q,CX+largo*.66,PE+3,4.4*m,2.6*m,i+5)});
 for(let j=0;j<11;j++){const a=(j/10-.5)*2.5,v=u01(k*1.5-(j%3)*.16);if(v<=0||v>=1)continue;const X=CX+sin(a)*(7+v*17),Y=PE-sin(v*PI)*(9+j%4*5)+v*2;t.caixa(R(X),R(Y),j%3?2:3,2,C.terra[1+j%4]);if(j%4===0)t.ponto(R(X),R(Y)-3,C.alma[3])}
 for(let j=0;j<5;j++){const u=(k*1.3+j*.2)%1,X=CX+(j-2)*5+sin(u*7+j)*2;if(k<.85)t.caixa(R(X),R(PE-2-u*22),u<.4?2:1,u<.5?3:2,C.alma[grampo(4.4-u*4,4)])}
 return t;
}
/* Cair: o corpo se parte em pedaços que assentam no chão, e a alma sobe. */
function desfaz(corpo,k,{cor=C.alma,resta=.5}={}){
 if(k<=0)return corpo;const t=new Tela(N,N),pr=[];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;if(!corpo.d[o+3])continue;
  const id=F((x+y*.4)/6)*3+F((y-x*.3)/7)*5,h=((id*37)%11+11)%11/11;if(k>.55&&h<(k-.55)*(1.6-resta))continue;if(k>.25&&((x+F(y*.4))%6===0||(y-F(x*.3)+90)%7===0))continue;
  const dx=(x-CX)*.42*k+(h-.5)*k*13,dy=k*k*(34+h*20),mt=max(0,1-((x+dx-CX)/15)**2)*8*(((id*13)%7+7)%7/7),Y=min(PE+(h*4-1.4)-mt,y+dy);pr.push([R(x+dx),R(Y),[corpo.d[o],corpo.d[o+1],corpo.d[o+2],corpo.d[o+3]]])}
 for(const [x,y,c] of pr)t.ponto(x,y,c);
 const a=R(CX+sin(k*7)*4),y=R(PE-16-k*34);if(k<.96){t.peca(null,q=>{for(let j=0;j<7;j++)q.caixa(a-(j<3?2-F(j/2):1)+R(sin(k*9+j)*j*.35),y+j*2,j<3?4:j<5?2:1,2,cor[grampo(5-j*.6-k*1.4,5)])});t.caixa(a-1,y+1,1,2,cor[0]);t.caixa(a+1,y+1,1,2,cor[0])}
 return t;
}
const passada=(i,S,alto,l)=>{const ph=i/8,a=ph*PI*2,e=passo(ph,S,alto),d=passo(ph+.5,S,alto);return {a,q:sin(a*2+.5),peE:[e.f+.4,l,e.u,e.ponta],peD:[d.f+.4,-l,d.u,d.ponta]}};
/* Lâmina reta com fio claro, dentes de velha e brilho de alma quando arma o golpe. */
function lamina(fila,v,mao,d,l,{luz=0,larga=1.8,cs=C.aco,guarda=C.ferrugem,runa=null,z=.7,dente=0}={}){
 d=norma(d);const S=v.p,at=k=>S(soma(mao,d,k));
 fila.poe(v.z(soma(mao,d,6))+z,q=>{
  const a=at(2),e=at(l+2.4),L=hypot(e[0]-a[0],e[1]-a[1])||1,nx=-(e[1]-a[1])/L,ny=(e[0]-a[0])/L;
  q.tubo([L2(a,larga),L2(at(l*.72),larga*.92),L2(e,.4)],(x,y,ax,ay,s,w)=>{if(dente&&abs(w)>.6&&F(s*1.1)%5===2)return null;if(abs(w)<.22&&L>7)return runa&&F(s)%4<2?runa[grampo(2+luz*3,5)]:cs[1];const cl=(ax*nx+ay*ny)*(ny<0?1:-1)>0;return luz>.6&&abs(w)>.7?C.alma[4]:cs[cl?4:2]});
  const g=at(1.4),gl=2.6+larga*.6;if(L>6)q.tubo([[g[0]-nx*gl,g[1]-ny*gl,1.1],[g[0]+nx*gl,g[1]+ny*gl,1.1]],vol(guarda));else q.bola(g[0],g[1],gl,1.6,vol(guarda));
  q.tubo([L2(at(0),1),L2(at(-2.6),1.1)],vol(C.couro));const p=at(-3.4);q.bola(p[0],p[1],1.2,1.2,vol(guarda));
 });
 return at(l+2.4);
}
/* Arco de corte: pontos {m: mão, d: direção} viram uma meia-lua verde. */
const corte=(fila,v,peito,l,de,ate,cs)=>{const p=l.map(g=>{const m=soma(peito,g.m),d=norma(g.d);return [v.p(soma(m,d,de)),v.p(soma(m,d,ate))]});fila.poe(v.costas?-9:14,q=>rastro(q,p,cs),null)};
const VERDE=['#0a4a42','#15966f','#5df0a6','#eafff2'];

/* ═══ Guerreiro Esqueleto ═══ Elmo com pluma de alma, broquel de tábua e espada cheia de dentes. */
const GE={quadril:12.6,tronco:10.8,pescoco:8.4,ombro:6.2,abre:2.9,coxa:6.6,canela:6.4,braco:6,ante:6,joelho:.14};
const guardaGe={b:-.8,inc:.1,gira:.2,peD:[-2.8,-3.8,0,0],peE:[3,3.8,0,0],maoD:[4.6,-8.4,-6],maoE:[6.8,6,-5],esp:[.5,-.34,.86],cab:[0,0,0],vem:0,luz:.3,boca:0};
function poseGuerreiro(est,i,lado){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaGe,b:-.8+sin(a)*.6,maoD:[4.6,-8.4,-6+sin(a+.8)*.7],maoE:[6.8,6,-5+sin(a+.3)*.6],esp:[.5,-.34,.86+.06*sin(a)],cab:[0,cos(a)*.2,sin(a+.5)*.4],vem:a,boca:i===4?.6:0}}
 if(est==='walk'){const {a,q,peE,peD}=passada(i,6.6,3.8,2.9);return {...guardaGe,b:-1.2+q*1.2,inc:.22,gira:.2-.2*cos(a),ql:sin(a)*.6,peE,peD,maoD:[1.8+cos(a)*3,-8.6,-6+abs(cos(a))*1.4],maoE:[7.6,5.4,-4-q*.7],esp:[-.1,-.5,.86],cab:[.7,0,-q*.7],vem:a,corre:1,boca:q>.6?.5:0}}
 if(est==='hit'){
  // 0-4 recolhe a espada atrás do ombro; 5-6 corta na diagonal; 7-11 volta à guarda.
  const p=chave([[0,guardaGe],[2.4,{...guardaGe,b:-2.2,inc:-.06,gira:.95,peD:[-4.6,-4,0,0],maoD:[-6,-7.6,5],maoE:[9,4.6,-2],esp:[-.7,-.4,.6],cab:[.4,-.4,0],vem:1,luz:.7}],[4.4,{...guardaGe,b:-2.8,inc:-.12,gira:1.1,peD:[-5,-4,0,0],peE:[4,3.8,0,0],maoD:[-7,-7,7],maoE:[9.4,4.4,-1.6],esp:[-.74,-.3,.62],cab:[.2,-.5,.2],vem:1.6,luz:1,boca:.7}],[5,{...guardaGe,b:-2.8,inc:.4,gira:-.7,peD:[-5.4,-3.8,0,.5],peE:[7.4,3.8,0,0],maoE:[-2,9,-5],cab:[1.2,0,0],vem:3,luz:1,boca:1}],[6.6,{...guardaGe,b:-3.2,inc:.5,gira:-.9,peD:[-5.4,-3.8,0,.6],peE:[8,3.8,0,0],maoD:[5,4,-8],maoE:[-2.4,9,-5],esp:[.3,.8,-.5],cab:[1.4,0,-.4],vem:4,luz:.6,boca:1}],[9,{...guardaGe,b:-1.8,inc:.24,gira:-.2,maoD:[6,-4,-8],esp:[.7,.1,.2],vem:5.4,luz:.4,boca:.3}],[11.6,{...guardaGe,vem:6.6}]],i);
  // De lado o corte desce de cima; de frente e de costas ele cruza o corpo.
  if(i===5||i===6){const g=lado?a=>({m:[sin(a+.35)*9+2,-3,cos(a+.35)*9+1],d:[sin(a),-.08,cos(a)]}):a=>({m:[cos(a)*10+1,sin(a)*8,3-6*(a+1.9)/3],d:[cos(a),sin(a),.5-.7*(a+1.9)/3]}),at=lado?(i===5?1.1:2.05):i===5?-.1:1.2,de=max(lado?-.9:-1.8,at-1.8),q=g(at);p.maoD=q.m;p.esp=q.d;p.rastro=[];for(let k=0;k<=11;k++)p.rastro.push(g(de+(at-de)*k/11))}
  return p;
 }
 return {...chave([[0,{...guardaGe,luz:1,boca:1}],[1.6,{...guardaGe,b:.6,inc:-.26,maoD:[-2,-10,2],maoE:[-1,10,1],esp:[-.3,-.7,.5],cab:[-1.4,0,1],boca:1,luz:1}],[4,{...guardaGe,b:-5,inc:.3,peD:[-4,-4,0,.8],peE:[-2,4,0,.8],maoD:[4,-9,-7],maoE:[3,9,-7],esp:[.6,-.6,-.3],cab:[1,-1,-1],boca:1,luz:.5}],[7,{...guardaGe,b:-9,inc:.8,peD:[-6,-4.6,0,1],peE:[-5,4.6,0,1],maoD:[4,-10,-6],maoE:[4,10,-6],esp:[.6,-.8,0],cab:[2,-2,-3],luz:.1}]],i),fim:i};
}
function broquel(fila,v,m,z){fila.poe(z,q=>{const [x,y]=v.p(m),w=v.lado?3.8:7,h=7.4;
 q.bola(x,y,w,h,(X,Y,nx,ny)=>{const r=hypot(nx,ny);if(r>.78)return C.ferrugem[grampo(2.7-ny*1.5-nx*1+tr(X,Y)*.5,4)];const t=(R(X-x)+30)%3;return C.roxo[grampo(3-ny*.9-nx*.8-(t===0?1.6:0)+tr(X,Y)*.4,4)]});
 if(!v.costas){const X=R(x),Y=R(y);if(v.lado){q.caixa(X-1,Y-2,2,4,C.osso[3]);q.ponto(X-1,Y-2,C.osso[5]);q.ponto(X-1,Y,C.alma[3])}
  else{for(const [a,b,c] of [[-2,-3,5],[-3,-2,7],[-3,-1,7],[-3,0,7],[-2,1,5],[-1,2,3]])for(let k=0;k<c;k++)q.ponto(X+a+k,Y+b,C.osso[b<-1?5:k>c-3?3:4]);for(const s of [-2,1])q.caixa(X+s,Y-1,2,2,'#0d0a17');q.ponto(X-2,Y-1,C.alma[3]);q.ponto(X+1,Y-1,C.alma[3]);q.ponto(X,Y+1,C.osso[0]);q.ponto(X-1,Y+3,C.osso[2]);q.ponto(X+1,Y+3,C.osso[2])}}
 })}
function guerreiro(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseGuerreiro(est,i,v.lado),J=esqueleto(GE,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,os=vol(C.osso,{grao:.1}),osE=vol(C.osso,{claro:v.lado?-.2:0,grao:.1}),ph=o.vem||0;
 // Pernas de osso com caneleira de ferro e bota velha.
 for(const l of [D,E])fila.poe(v.z(l.joelho)*.5-3,q=>{
  const cs=l===E?osE:os,a=S(l.quadril),j=S(l.joelho),z=S(l.tornozelo),b=S(soma(l.tornozelo,[4.6*cos(l.ponta),l.s*.6,-1.4-4.6*sin(l.ponta)*.8]));
  osso(q,a,j,1.3,cs);q.tubo([L2([z[0],z[1]],1.8),L2(b,1.5)],vol(C.couro));
  q.tubo([L2(mist(j,z,.12),1.5),L2(mist(j,z,.4),2.2),L2(z,1.9)],vol(C.aco,{claro:l===E&&v.lado?-.2:0}));q.bola(j[0],j[1],2,1.9,vol(C.ferrugem));
 });
 // Costelas com a alma acesa dentro.
 fila.poe(0,q=>{
  const a=S(soma(J.quadril,[0,0,.4])),m=S(mist(J.quadril,J.peito,.4)),b=S(soma(J.peito,[0,0,.4])),k=v.lado?.78:1;
  q.tubo([L2(a,1.6),L2(m,1.5)],os);q.bola(a[0],a[1],4.6*k,2.6,os);
  q.tubo([L2(m,3.8*k),L2(mist(m,b,.5),5.8*k),L2(b,5.8*k)],(x,y,nx,ny,s,l)=>{if(v.costas)return abs(l)<.16?C.osso[4]:R(y+abs(l)*1.6)%3?C.osso[grampo(4.2-abs(nx)*2,4)]:C.osso[0];if(abs(l)<.12)return C.osso[5];return R(y+abs(l)*1.6)%3?C.osso[grampo(5-abs(nx)*2-(nx>0?1:0),5)]:C.alma[grampo(1.4+(o.luz||0)*2-abs(l)*1.6,3)]});
 });
 // Tabardo roxo rasgado, preso no cinto.
 const on=sin(ph),pu=o.corre?-3:0;
 for(const s of v.lado?[1]:[1])fila.poe(v.costas?3.4:3.4,q=>{const f=v.costas?-1:1,a=S(soma(J.quadril,[f*2.6,0,1])),b=S(soma(J.quadril,[f*3.6+pu,on*.8,-4])),c=S(soma(J.quadril,[f*3.6+pu*1.7,on*1.6,-9])),k=v.lado?.8:1;
  q.tubo([L2(a,3.5*k),L2(b,3.8*k),L2(c,3.6*k)],(x,y,nx,ny,d,l)=>{if(y>c[1]+((R(x)*3+9)%5)*.9-1.6)return null;return abs(l)>.74?C.ouro[2]:C.roxo[grampo(2.8-nx*.9-ny*.5-(R(x)%3===0?.9:0)+tr(x,y)*.5,4)]});
  const w=v.lado?3.6:4.8;q.tubo([[a[0]-w,a[1],1.2],[a[0]+w,a[1],1.2]],vol(C.couro));q.caixa(R(a[0])-1,R(a[1])-1,3,3,C.ouro[3]);q.ponto(R(a[0]),R(a[1]),C.alma[3])});
 const membro=(l,z,cs)=>fila.poe(v.z(mist(l.cotovelo,l.mao,.5))+z,q=>{const a=S(l.ombro),c=S(l.cotovelo),m=S(l.mao);osso(q,a,c,1.2,cs);osso(q,c,m,1.1,cs);q.bola(c[0],c[1],1.6,1.6,cs);q.tubo([L2(mist(c,m,.35),1.8),L2(mist(c,m,.8),1.7)],vol(C.couro));q.bola(m[0],m[1],1.9,1.8,cs)});
 membro(E,0,osE);membro(D,.4,os);
 // Ombreira de ferro com espinhos, só do lado da espada; do outro, uma tira de couro.
 for(const l of [E,D])fila.poe(v.z(l.ombro)*.6+(l===D?1.7:.9)+(v.costas?2:1),q=>{const [x,y]=S(soma(l.ombro,[0,l.s*.7,1.2])),s=v.lado?0:(v.costas?-l.s:l.s);if(l===D){for(const [a,h] of [[0,6],[3,4.4]])q.tubo([[x+s*a,y-2,1.3],[x+s*(a+1.6),y-h-1,.4]],vol(C.osso));q.bola(x,y,4,3.4,vol(C.aco));q.linha(x-3,y+2,x+3,y+2,C.ferrugem[3])}else q.bola(x,y,2.6,2.3,vol(C.couro))});
 broquel(fila,v,soma(E.mao,[v.lado?1.6:1.4,.6,.4]),v.lado?-6:v.costas?-8:9+v.z(E.mao)*.2);
 lamina(fila,v,D.mao,o.esp,15,{luz:o.luz,larga:2.1,dente:1});
 const [hx,hy]=S(J.cabeca),x=R(hx),y=R(hy),zc=v.z(J.cabeca)*.6+(v.costas?6:5.4);
 caveira(fila,v,x,y,zc,{boca:o.boca,luz:o.luz,rachada:0});
 // Elmo aberto: cúpula, aba, nasal e faces.
 fila.poe(zc+.4,q=>{
  const fe=vol(C.aco,{claro:.04,grao:.1});
  if(v.costas){q.bola(x,y-2,7.4,6.6,fe);q.tubo([[x-7,y+2,1.5],[x+7,y+2,1.5]],vol(C.ferrugem))}
  else{q.bola(x+(v.lado?.8:0),y-3.4,v.lado?7.2:7.4,5.6,(a,b,nx,ny)=>b>y-3?null:fe(a,b,nx,ny));
   if(v.lado){q.tubo([[x-7,y-4,1.3],[x+7,y-3.4,1.3]],vol(C.ferrugem));q.poli([x+1,y-3,x+7,y-3,x+6,y+4,x+3,y+5],(a,b)=>C.aco[grampo(3-(a-x)*.3+tr(a,b),4)]);q.caixa(x-7,y-3,1,4,C.aco[4])}
   else{q.tubo([[x-7,y-3.4,1.3],[x+7,y-3.4,1.3]],vol(C.ferrugem));for(const s of [-1,1])q.poli([x+s*7.4,y-3,x+s*5.4,y-3,x+s*5,y+3,x+s*6.6,y+4],(a,b)=>C.aco[s<0?3:2]);q.caixa(x-1,y-3,2,3,C.aco[4]);q.ponto(x,y-1,C.aco[2])}}
 });
 // Pluma de alma: nasce no alto do elmo e corre para trás.
 fila.poe(zc+(v.frente?-.2:.9),q=>{const f=k=>sin(ph-k*1.3)*(.6+k*.5),b=o.corre?1.5:1;fogo(q,v.lado?[[x+1,y-8,1.7],[x+4*b,y-11+f(1)*.5,2.4],[x+8*b,y-10+f(2),1.9],[x+12*b,y-8+f(3),.7]]:[[x,y-8,1.8],[x+f(1),y-12,2.5],[x+f(2)*1.6,y-15.6,1.7],[x+f(3)*2,y-19,.6]])},'#0a2c30');
 if(o.rastro)corte(fila,v,J.peito,o.rastro,11,17.8,VERDE);
 return fila.pinta();
}

/* ═══ Reanimado ═══ Camponês tirado da cova: pele esverdeada, um braço só osso, algema e corrente. */
const RE={quadril:12.8,tronco:11,pescoco:7.2,ombro:6.2,abre:3,coxa:6.8,canela:6.2,braco:6.6,ante:6.8,joelho:.12};
const guardaRe={b:-1.2,inc:.34,gira:.1,peD:[-3,-3.8,0,0],peE:[2,4,0,0],maoD:[7.4,-6.6,-6.6],maoE:[5,7,-9.6],cab:[.8,.8,-.8],boca:.3,vem:0,luz:.4};
function poseReanimado(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaRe,b:-1.2+sin(a)*.5,ql:cos(a)*1.1,l:cos(a)*.3,maoD:[7.4,-6.6,-6.6+sin(a+1)*1.1],maoE:[5+sin(a)*.8,7,-9.6],cab:[.8,.8+cos(a+.5)*1,-.8+sin(a+.6)*.5],boca:i===2||i===3?.9:.3,vem:a}}
 if(est==='walk'){const {a,q,peE}=passada(i,6,3.4,3.2),d=passo(i/8+.5,4.8,.8);return {...guardaRe,b:-1.8+q*1,inc:.42+.06*sin(a),gira:-.22*cos(a),ql:-1+sin(a)*1.9,l:sin(a)*.8,peE,peD:[d.f-1,-3.4,d.u,.5-d.ponta*.2],maoD:[11.4+cos(a)*1.2,-5.4,-1.6+q],maoE:[10-cos(a)*1.4,5.6,-3.6-q],cab:[1.2,1+sin(a+.6)*1.7,-q*.6],boca:i%4<2?.8:.3,vem:a,corre:1}}
 if(est==='hit'){
  // 0-4 ergue os dois braços; 5-6 despenca com as garras; 7-11 cambaleia.
  const p=chave([[0,guardaRe],[2.4,{...guardaRe,b:-2.6,inc:.04,gira:.5,maoD:[-2,-8.4,8],maoE:[2,7.4,6],cab:[-.4,0,.2],boca:.8,vem:1,luz:.7}],[4.4,{...guardaRe,b:-.4,inc:-.22,gira:.4,peD:[-4.6,-3.8,0,0],peE:[3,4,0,0],maoD:[-3,-6.4,13],maoE:[-2,6.4,12],cab:[-1.2,0,.8],boca:1.3,vem:1.6,luz:1}],[5,{...guardaRe,b:-2.6,inc:.6,gira:0,peD:[-6,-3.6,0,.5],peE:[7,3.8,0,0],maoD:[13,-4,3],maoE:[12.4,4.4,2],cab:[1.6,0,.2],boca:1.4,vem:3,luz:1}],[6.4,{...guardaRe,b:-4.4,inc:.86,gira:-.1,peD:[-6.4,-3.6,0,.6],peE:[8,3.8,0,0],maoD:[11,-1.6,-8.6],maoE:[10.6,2.4,-9],cab:[2,0,-1],boca:1,vem:4,luz:.8}],[8.4,{...guardaRe,b:-2.8,inc:.6,maoD:[7,-4,-11],maoE:[6.4,5,-11],cab:[1.4,1.6,-1],boca:.6,vem:5}],[11.6,{...guardaRe,vem:6.6}]],i);
  p.rasga=i===5||i===6?i-4:0;return p;
 }
 return chave([[0,{...guardaRe,boca:1.3,luz:1}],[1.8,{...guardaRe,b:.2,inc:-.26,maoD:[2,-10,3],maoE:[2,10,2],cab:[-1.4,0,1],boca:1.4,luz:1}],[4,{...guardaRe,b:-6,inc:.4,peD:[-4.6,-4,0,.8],peE:[-3,4,0,.8],maoD:[6,-8,-8],maoE:[6,8,-8],cab:[1.4,2,-2],boca:1,luz:.4}],[7,{...guardaRe,b:-9.6,inc:.96,peD:[-6,-4.6,0,1],peE:[-5,4.6,0,1],maoD:[7,-9,-6],maoE:[7,9,-6],cab:[2,3,-4],luz:.1}]],i);
}
function reanimado(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseReanimado(est,i);if(est==='hit'&&v.costas)o.maoD=soma(o.maoD,[0,-3*u01(i/3),0]);
 const J=esqueleto(RE,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,pele=vol(C.carne),lon=vol(C.carne,{claro:v.lado?-.16:0}),os=vol(C.osso,{grao:.1}),pn=vol(C.pano),ph=o.vem||0;
 // Uma perna de calça e bota; na outra a calça acabou e o pé está nu.
 perna(fila,v,E,C.pano,C.carne,{r:[3.1,2.6,2],cano:.12,sola:4.4});perna(fila,v,D,C.pano,C.couro,{r:[3.1,2.8,2.4],cano:.55,sola:4.2,barra:C.pano[3]});
 // Camisa podre aberta: costelas de um lado, com a alma por trás.
 fila.poe(0,q=>{
  const a=S(soma(J.quadril,[0,0,-.8])),m=S(mist(J.quadril,J.peito,.5)),b=S(J.peito),k=v.lado?.84:1;
  q.tubo([L2(a,5*k),L2(m,5.4*k),L2(b,6.8*k)],(x,y,nx,ny,s,l)=>{const w=v.costas?-l:l,buraco=!v.costas?(v.lado?l<-.1&&s>3.4:w>-.5&&w<.52&&s>3+((R(x)*3+60)%3)):w>.1&&w<.8&&s>5&&s<10;
   if(buraco){if(R(y)%3===0)return C.alma[grampo(1+o.luz*2.4-abs(l)*.9,4)];return C.osso[grampo(4.6-abs(nx)*1.6-(nx>0?1:0),5)]}
   if((R(x)*7+R(y)*3+90)%19===0)return C.pano[0];return C.roxo[grampo(2.6-nx*1.1-ny*.6-(R(x+s)%5===0?.8:0)+tr(x,y)*.6,4)]});
  const c=S(soma(J.quadril,[0,0,.6])),w=(v.lado?4.4:5.2);q.linha(c[0]-w,c[1],c[0]+w,c[1]+1,C.couro[4],2);q.linha(c[0]+2,c[1]+1,c[0]+3+sin(ph)*.8,c[1]+6,C.couro[3]);
 });
 // Fralda da camisa em tiras.
 for(const f of v.lado?[1]:[1])fila.poe(v.costas?2.6:2.6,q=>{const a=S(soma(J.quadril,[v.costas?-2:2,0,0])),k=v.lado?.8:1,pu=o.corre?-1.6:0;for(let n=-2;n<=2;n++){const h=4+((n*7+20)%4),x=a[0]+n*2.3*k;q.poli([x-1.4,a[1],x+1.4,a[1],x+1+(v.lado?-pu:0)+sin(ph+n)*.7,a[1]+h,x-.4+(v.lado?-pu:0),a[1]+h-1],(X,Y)=>C.roxo[grampo(2.2-n*.3+tr(X,Y)*.6,4)])}});
 for(const l of [D,E]){const so=l===E,cs=so?os:pele;
  fila.poe(v.z(mist(l.cotovelo,l.mao,.5))+(l===D?.4:0),q=>{const a=S(l.ombro),c=S(l.cotovelo),m=S(l.mao);
   if(so){osso(q,c,m,1.2,os);q.bola(c[0],c[1],1.7,1.6,os)}else q.tubo([L2(c,2.1),L2(m,1.9)],cs);q.bola(m[0],m[1],so?1.8:2.2,so?1.7:2.1,cs);
   q.tubo([L2(a,2.9),L2(mist(a,c,.6),2.6),L2(c,2)],(x,y,nx,ny,s)=>s<4.6+((R(x)*3+R(y)+60)%3)?C.roxo[grampo(2.6-nx-ny*.6+tr(x,y)*.6,4)]:(so?os:cs)(x,y,nx,ny))});
  const dm=norma(tira(l.mao,l.cotovelo));
  fila.poe(v.z(l.mao)+(l===D?1:.6),q=>{for(const w of [-1,0,1]){const g=soma(soma(l.mao,dm,4.4-abs(w)*.8),[-.4,w*2,-w*w*.8]);q.linha(...S(soma(l.mao,dm,1)),...S(g),so?C.osso[4]:C.carne[4]);q.ponto(...S(g),so?C.osso[5]:C.osso[3])}});
  // Algema com o resto da corrente balançando.
  if(!so)fila.poe(v.z(l.mao)+.9,q=>{const p=S(mist(l.cotovelo,l.mao,.72));q.bola(p[0],p[1],2.5,1.8,vol(C.aco));for(let n=1;n<5;n++){const X=p[0]+sin(ph+n*.6)*n*.5+(v.lado&&o.corre?n*.7:0),Y=p[1]+n*2;q.caixa(R(X),R(Y),n%2?2:1,2,C.aco[n%2?3:2])}});
 }
 // Flecha antiga ainda cravada nas costas.
 fila.poe(v.costas?4:-4,q=>{const a=S(soma(J.peito,[-3,2.4,0])),b=S(soma(J.peito,[-9,5,6.4]));q.linha(a[0],a[1],b[0],b[1],C.madeira[3]);for(const [x,y] of [[0,0],[1,0],[0,1],[1,-1]])q.ponto(b[0]+x,b[1]+y,C.ferida[3])});
 const [hx,hy]=S(J.cabeca),x=R(hx),y=R(hy),zc=v.z(J.cabeca)*.7+(v.costas?6:5),bx=R((o.boca||0)*2);
 fila.poe(zc,q=>{
  if(!v.costas)q.bola(x+(v.lado?-1.8:0),y+3.8+bx,v.lado?4.4:4.8,2.7,vol(C.carne,{claro:-.06}));
  q.bola(x,y-1,v.lado?6.8:7,6.4,pele);if(v.lado)q.bola(x+2,y+1,1.4,2,vol(C.carne,{claro:-.14}));else for(const s of [-1,1])q.bola(x+s*6.8,y+1,1.4,1.9,pele);
 });
 // Cabelo ralo e o tampo do crânio aparecendo.
 fila.poe(zc+.15,q=>{const cb=C.pano;if(v.costas){q.bola(x,y-2.4,6.6,5.2,(X,Y,nx,ny)=>ny>.7?null:cb[grampo(2.4-ny-nx*.6-(R(X)%3===0?1:0),3)]);for(let n=-3;n<=3;n++)q.linha(x+n*2,y+1,x+n*2+sin(ph+n)*.6,y+4+(n&1)*2,cb[1])}
  else{if(v.lado)for(let n=0;n<5;n++)q.linha(x+1+n*1.4,y-6+n*.5,x+3+n*1.2,y+n%2*2,cb[n%2?2:1]);else for(const [a,b,c,d] of [[-6,-3,-7,3],[-5,-5,-7,0],[-3,-6,-6,-3],[-1,-7,-4,-4],[6,-3,7,2]])q.linha(x+a,y+b,x+c,y+d,cb[abs(a)%2?2:1]);q.bola(x+(v.lado?-1.4:3),y-5.4,3,2,(X,Y,nx,ny)=>C.osso[grampo(4.6-nx-ny,5)]);q.traco(v.lado?[x-4,y-5,x-2,y-4,x+1,y-4]:[x,y-4,x+2,y-3,x+5,y-3],C.ferida[2])}},null);
 if(!v.costas)fila.poe(zc+.4,q=>{
  const br=C.alma[grampo(2.6+o.luz*2.4,5)],fu='#120d18';
  if(v.lado){q.caixa(x-6,y-1,4,3,fu);q.caixa(x-5,y,2,1,C.alma[2]);q.ponto(x-5,y,br);q.ponto(x-7,y+3,C.carne[1]);q.caixa(x-6,y+4,5,1+bx,fu);q.ponto(x-5,y+4,C.osso[4]);q.ponto(x-3,y+4,C.osso[3]);if(bx)q.ponto(x-4,y+4+bx,C.osso[3])}
  else{q.caixa(x-5,y-2,4,4,fu);q.caixa(x-4,y-1,2,2,C.alma[2]);q.ponto(x-4,y-1,br);q.caixa(x+2,y-1,3,2,fu);q.ponto(x+3,y-1,br);q.caixa(x-1,y+2,2,1,C.carne[1]);q.caixa(x-3,y+4,6,1+bx,fu);q.ponto(x-3,y+4,C.osso[4]);q.ponto(x-1,y+4,C.osso[3]);q.ponto(x+2,y+4,C.osso[4]);if(bx)q.ponto(x+1,y+4+bx,C.osso[3]);q.linha(x-6,y+3,x-5,y+4,C.ferida[2]);q.linha(x+2,y-3,x+5,y-3,C.carne[1])}
 },null);
 if(o.rasga)fila.poe(v.costas?-9:14,q=>{for(const w of [-4,0,4]){let ant=null;for(let k=0;k<=9;k++){const u=k/9*(o.rasga===1?.6:1),a=1.3-u*2.4,p=v.lado?S(soma(J.peito,[cos(a)*16,w*.9,sin(a)*15-1])):[CX+(v.costas?-1:1)*(-13+u*26)+w*.4,PE-26+(v.costas?-12:0)+w*1.1+sin(u*PI)*5+u*9];if(ant&&k>(o.rasga===2?3:0))q.linha(ant[0],ant[1],p[0],p[1],k>6?C.alma[5]:k>3?C.alma[3]:C.alma[1],k>4?2:1);ant=p}}},null);
 return fila.pinta();
}

/* ═══ Espírito da lanterna ═══ Mortalha azul sem pernas; a lanterna que carrega é o que o prende aqui. */
function poseEspirito(est,i){
 const o={b:0,f:0,inc:.12,vem:0,maoD:[5,-8.4,1],maoE:[3,8,-4],boca:0,luz:.5,sorve:0};
 if(est==='idle'){const a=i/8*PI*2;return {...o,b:sin(a)*1.6,vem:a,maoD:[5+sin(a+.6)*.6,-8.4,1+sin(a+1.2)*1.2],maoE:[3+sin(a+2),8,-4+sin(a+2.4)*1.6],luz:.5+.2*sin(a*2)}}
 if(est==='walk'){const a=i/8*PI*2;return {...o,b:1+sin(a)*1.4,inc:.54,vem:a,corre:1,maoD:[8+sin(a)*.8,-7,2+cos(a)*.8],maoE:[-4-sin(a)*1.2,8,-3-cos(a)*1.2],luz:.6}}
 if(est==='hit'){
  // 0-4 traz a lanterna ao peito e sorve a luz; 5-6 estende e solta a alma; 7-11 apaga aos poucos.
  const p=chave([[0,o],[2.4,{...o,b:-1.6,inc:-.1,vem:1.6,maoD:[4,-3.4,0],maoE:[4,3.4,-1],luz:.9,boca:.4}],[4.4,{...o,b:1.4,inc:-.28,vem:3,maoD:[2.4,-3,4],maoE:[2.4,3.4,2.4],luz:1.2,boca:.7}],[5,{...o,b:-.6,f:3,inc:.5,vem:4,maoD:[13,-5,4],maoE:[2,10,2],luz:1.4,boca:1.4}],[6.6,{...o,b:-1,f:3,inc:.52,vem:5,maoD:[13.4,-5,3],maoE:[0,10,1],luz:1,boca:1.4}],[11.6,{...o,vem:9}]],i);
  p.sorve=i>=1&&i<=4?i:0;p.solta=i===5||i===6?i-4:0;return p;
 }
 return {...chave([[0,{...o,boca:1.4,luz:1.3}],[2,{...o,b:3,inc:-.32,vem:2,maoD:[-1,-11,7],maoE:[-1,11,7],boca:1.6,luz:1.2}],[7,{...o,b:11,inc:-.1,vem:8,maoD:[-2,-13,10],maoE:[-2,13,10],boca:1.4,luz:.2}]],i)};
}
function lanterna(fila,v,m,z,luz,bal){
 const S=v.p,[a,b]=S(m),x=R(a+bal),y=R(b)+7;
 fila.poe(z,q=>{q.linha(a,b,x,y-4,C.aco[2]);q.linha(x-2,y-4,x+2,y-4,C.aco[3]);q.poli([x-3,y-3,x,y-6,x+3,y-3],()=>C.ouro[1]);q.caixa(x-3,y-3,7,1,C.ouro[3]);
  q.caixa(x-2,y-2,5,6,C.ciano[grampo(2+luz*1.6,4)]);q.caixa(x-1,y-1,3,4,luz>.9?C.ciano[5]:C.ciano[4]);q.caixa(x-3,y-2,1,6,C.ouro[2]);q.caixa(x+3,y-2,1,6,C.ouro[1]);q.caixa(x-3,y+4,7,1,C.ouro[2]);q.ponto(x,y+5,C.ouro[1]);q.linha(x,y-2,x,y+3,luz>.9?C.ciano[4]:C.ciano[2])});
 return [x,y];
}
function espirito(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseEspirito(est,i),fila=new Fila(t,v),S=v.p,ph=o.vem,AZ='#081a3c';
 const cab=[o.f+sin(o.inc)*13,0,35+o.b],pei=[o.f+sin(o.inc)*4,0,25+o.b],veu=vol(C.ciano,{grao:.12,claro:-.12}),lon=vol(C.ciano,{claro:-.28});
 // Mortalha: ombros largos, dobras que descem e barra que se desfaz em fiapos transparentes.
 const c=[];for(let k=0;k<=9;k++){const q=k/9,at=o.corre?q*q*16:q*2.6;c.push([pei[0]-at+sin(ph-q*3.2)*q*3*(v.lado?1:.4),sin(ph-q*3.2+.6)*q*4.4*(v.lado?.3:1),pei[2]+4-q*(o.corre?20:25)])}
 fila.poe(-.5,q=>q.tubo(c.map((p,k)=>L2(S(p),(v.lado?5.6:6.8)*(k<3?.84+k*.1:1.06-(k-2)/8.6)+.3)),(x,y,nx,ny,s,l)=>{
  const d=sin(l*5.2+s*.16-ph*.9),k=s/27;if(k>.62&&(tr(x,y)+.5)<(k-.62)*2.1)return null;let n=3.1-nx*1.1-ny*.4+d*.9-k*1.4+tr(x,y)*.5;const cor=C.ciano[grampo(n,4)];return k>.5?cor+(k>.8?'8c':'c8'):cor}),AZ);
 // Fiapos soltos da barra.
 for(const [s,w] of [[-1,0],[1,1.6]]){const p=[];for(let k=0;k<=5;k++){const q=k/5;p.push([pei[0]-2-(o.corre?q*15:q*4)+sin(ph-q*3+w)*q*2.4,s*(5+q*3+sin(ph-q*2.6+w)*q*2),pei[2]-3-q*(o.corre?10:17)])}fila.poe(v.lado?-s*3:-2,q=>q.tubo(p.map((a,k)=>L2(S(a),2.2-.38*k)),(x,y,nx,ny)=>C.ciano[grampo(1.8-ny+tr(x,y),3)]+'c0'),AZ)}
 for(const [n,s] of [['maoD',-1],['maoE',1]]){const om=soma(pei,[0,s*5.4,4]),m=soma(pei,o[n]),mm=soma(mist(om,m,.5),[-1.4,s*1.4,-2.4]),z=v.lado?-s*5:v.z(m)+(v.costas?-1:3);
  // Manga larga, punho escuro e mão de osso.
  fila.poe(z,q=>{q.tubo([L2(S(m),1.4),L2(S(mist(mm,m,.7)),1.2)],vol(C.osso));q.tubo([L2(S(om),2.6),L2(S(mm),2.4),L2(S(mist(mm,m,.72)),3)],v.lado&&s>0?lon:veu);const d=norma(tira(m,mm));for(const w of [-1,0,1]){const e=S(soma(soma(m,d,2.6),[0,w*1.6,-w*w*.6])),a=S(m);q.linha(a[0],a[1],e[0],e[1],C.osso[4])}},AZ);
  if(s<0)o.lant=lanterna(fila,v,m,z+.6,o.luz,v.lado&&o.corre?2:sin(ph)*.9)}
 const [hx,hy]=S(cab),x=R(hx),y=R(hy),zc=v.costas?4:5;
 // Fundo escuro do capuz: é nele que os olhos acendem.
 if(!v.costas)fila.poe(zc-.6,q=>q.bola(x+(v.lado?1:0),y+1,v.lado?6.6:7.4,7.6,()=>C.ciano[0]),AZ);
 caveira(fila,v,x,y+1,zc,{boca:o.boca,luz:o.luz,cs:['#123058','#2c659a','#6fb4d8','#b5e8f6','#e6fcff','#ffffff'],olho:['#0c2450','#2d8fcb','#6fd2f2','#c3f5ff','#ffffff','#ffffff'],rachada:0});
 // Capuz: contorna o rosto e cai nos ombros.
 fila.poe(zc+(v.costas?.5:.35),q=>{
  const p=sin(ph-1.4)*1.4,b=o.corre?1.5:1,tom=(X,Y,k=0)=>C.ciano[grampo(2.5-(X-x)*.13-(Y-y+3)*.07+k+tr(X,Y)*.5,4)];
  if(v.lado){ // a ponta do capuz cai para trás
   q.poli([x-6,y-5,x-3,y-8,x+3,y-10,x+8*b,y-13+p,x+13*b,y-12+p*1.5,x+9,y-6,x+9,y+2,x+8,y+9,x+1,y+10,x+2,y+6,x+1,y-2,x-2,y-5],(X,Y)=>tom(X,Y,(R(X*.7+Y*.5)+60)%5===0?-.8:0));
   q.traco([x-6,y-5,x-2,y-5,x+1,y-2,x+2,y+6,x+1,y+9],C.ciano[4]);
  }else if(v.costas){
   q.poli([x-8,y+9,x-8.6,y,x-6,y-6,x-1+p,y-14,x+2+p,y-14,x+6,y-6,x+8.6,y,x+8,y+9],(X,Y)=>tom(X,Y,abs(X-x-p*.4)<1?-1:(R(X)+60)%5===0?-.6:0));
  }else{
   q.poli([x-8,y+9,x-9,y,x-6.4,y-6,x-1+p,y-14,x+2+p,y-14,x+6.4,y-6,x+9,y,x+8,y+9],(X,Y)=>{const e=hypot((X-x)/6.2,(Y-y-1.6)/7.6);if(e<1)return null;return e<1.18?C.ciano[4]:tom(X,Y,Y<y-7&&abs(X-x-p*.6)<1?-1:0)});
  }
 },AZ);
 // Gola: uma volta de pano preso por um broche de caveira.
 if(!v.costas)fila.poe(zc+.5,q=>{const X=v.lado?x-1:x,Y=y+10;q.tubo(v.lado?[[X-2,Y,1.8],[X+4,Y-.6,2.2],[X+8,Y-2,1.8]]:[[X-7,Y-1.6,1.9],[X,Y+.6,2.3],[X+7,Y-1.6,1.9]],veu);q.caixa(X-1,Y-1,3,3,C.osso[4]);q.ponto(X-1,Y,C.ciano[0]);q.ponto(X+1,Y,C.ciano[0])},AZ);
 const b=v.lado?0:0;
 if(o.sorve)fila.poe(16,q=>{const [a,d]=o.lant;for(let j=0;j<8;j++){const an=j*.8+i*1.1,r=11-o.sorve*1.6-(j%3);q.caixa(R(a+b+cos(an)*r),R(d+sin(an)*r*.8),j%3?1:2,j%3?1:2,C.ciano[j%2?4:3])}},null);
 if(o.solta)fila.poe(v.costas?-9:16,q=>{const [a,d]=o.lant,k=o.solta;for(let j=0;j<10;j++){const an=j*.63+.3,r=k*4.6+(j%2)*2;q.linha(a+cos(an)*r*.6,d+sin(an)*r*.6,a+cos(an)*r,d+sin(an)*r,j%2?C.ciano[4]:C.ciano[5])}},null);
 return fila.pinta();
}

/* ═══ Arqueiro Esqueleto ═══ Capa de coveiro, arco de costelas e corda de alma. */
const AE={quadril:13,tronco:10.4,pescoco:8,ombro:5.4,abre:2.5,coxa:6.8,canela:6.6,braco:6.2,ante:6.2,joelho:.1};
const guardaAe={b:-.4,inc:.08,gira:-.2,peD:[-2.4,-3.2,0,0],peE:[2.6,3.2,0,0],maoD:[1.6,-7,-9.4],maoE:[5,6.6,-5.4],arco:[.92,.3,-.1],eixo:[-.1,.12,1],puxa:0,fl:0,cab:[0,0,0],vem:0,luz:.4,boca:0};
const miraAe={b:-1.2,inc:.02,gira:-1.05,peD:[-4.6,-3,0,0],peE:[4.6,3,0,0],maoE:[12,2.2,.4],maoD:[3.6,-3.4,1],cotD:[-.8,-.6,.3],cotE:[0,.4,-1],arco:[1,0,.02],eixo:[0,-.14,1],puxa:0,fl:1,cab:[.4,0,0],vem:1,luz:.8,boca:0};
function poseArq(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaAe,b:-.4+sin(a)*.6,ql:cos(a)*.4,maoD:[1.6,-7,-9.4+sin(a+.6)*.7],maoE:[5,6.6,-5.4+sin(a+1)*.8],cab:[.3*cos(a),cos(a)*.3,sin(a+.5)*.4],vem:a}}
 if(est==='walk'){const {a,q,peE,peD}=passada(i,6,3.8,2.5);return {...guardaAe,b:-.8+q*1.1,inc:.18,gira:-.3*cos(a),ql:sin(a)*.5,peE,peD,maoD:[cos(a)*4.6,-6.8,-9+abs(cos(a))*1.2],maoE:[4.8-cos(a)*1.2,6.4,-5-q*.8],cab:[.6,sin(a)*.4,-q*.8],vem:a,corre:1}}
 if(est==='hit'){
  // 0-1 puxa a flecha; 2-4 estica; 5 solta; 6-11 a corda vibra e ele baixa o arco.
  const p=chave([[0,guardaAe],[1.2,{...guardaAe,gira:-.7,maoD:[-4.4,-4.4,4.6],cotD:[-.4,-1,.6],maoE:[9,4,-1.6],arco:[1,.1,0],luz:.7}],[2.2,{...miraAe,maoD:[8.4,-.2,.8]}],[4.4,{...miraAe,b:-1.6,inc:-.05,maoD:[0,-3.6,1.6],luz:1}],[5,{...miraAe,b:-1.1,inc:.08,maoD:[-4.4,-5.6,2.6],vem:2.4,luz:1,boca:.8}],[7.4,{...miraAe,b:-.8,inc:.06,maoD:[-3,-6.4,-2],vem:3.6,luz:.6}],[11.6,{...guardaAe,vem:6.6}]],i);
  p.puxa=i<2?0:i<=4?(i-1)/2.8:0;p.fl=i>=2&&i<=4?1:0;p.vibra=i===5?1.8:i===6?-1.1:i===7?.6:0;return p;
 }
 return {...chave([[0,{...guardaAe,luz:1,boca:1}],[1.6,{...guardaAe,b:1,inc:-.24,maoD:[-2,-9,1],maoE:[-1,9,2],cab:[-1.4,0,1.6],vem:1,boca:1}],[4,{...guardaAe,b:-6,inc:.3,peD:[-4,-4,0,.8],peE:[-2,4,0,.8],maoD:[2,-8,-7],maoE:[2,8,-7],cab:[1,-2,0],vem:2,boca:1}],[7,{...guardaAe,b:-10,inc:.9,peD:[-6,-5,0,1],peE:[-5,5,0,1],maoD:[2,-9,-5],maoE:[3,9,-5],cab:[3,-3,-3],vem:3,luz:.1}]],i),fim:i>=3};
}
function arqueiro(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseArq(est,i);
 if(!v.lado&&est==='hit'){const k=u01(i<3?i/2:(11-i)/4);o.maoE=soma(o.maoE,[0,(v.costas?6:4.4)*k,(v.costas?2:-1.4)*k]);o.maoD=soma(o.maoD,[0,-1.4*k,(v.costas?1.4:-1)*k])}
 const J=esqueleto(AE,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,os=vol(C.osso,{grao:.1}),osE=vol(C.osso,{claro:v.lado?-.2:0,grao:.1}),ph=o.vem||0;
 for(const l of [D,E])fila.poe(v.z(l.joelho)*.5-3,q=>{const cs=l===E?osE:os,a=S(l.quadril),j=S(l.joelho),z=S(l.tornozelo),b=S(soma(l.tornozelo,[4.4*cos(l.ponta),l.s*.6,-1.4-4*sin(l.ponta)*.8]));
  osso(q,a,j,1.3,cs);osso(q,j,z,1.1,cs);q.bola(j[0],j[1],1.8,1.7,cs);q.tubo([L2(mist(j,z,.5),1.7),L2(z,1.6)],vol(C.pano));q.tubo([L2([z[0],z[1]+.4],1.4),L2(b,1.1)],cs)});
 fila.poe(0,q=>{const a=S(soma(J.quadril,[0,0,.4])),m=S(mist(J.quadril,J.peito,.42)),b=S(soma(J.peito,[0,0,.4])),k=v.lado?.74:1;
  q.tubo([L2(a,1.5),L2(m,1.4)],os);q.bola(a[0],a[1],4.2*k,2.5,os);q.tubo([L2(m,3.5*k),L2(mist(m,b,.5),5.1*k),L2(b,5*k)],(x,y,nx,ny,s,l)=>abs(l)<.14?C.osso[4]:R(y+abs(l)*1.6)%3?C.osso[grampo(4.8-abs(nx)*2-(nx>0?.8:0),5)]:C.alma[grampo(1.2+o.luz*1.8-abs(l)*1.4,3)]);
  const w=v.lado?3.6:4.6;q.tubo([[a[0]-w,a[1]-.6,1.1],[a[0]+w,a[1]-.6,1.1]],vol(C.couro));q.caixa(R(a[0])-1,R(a[1])-2,2,3,C.ouro[3])});
 // Capa comprida, com a barra comida de terra.
 const cp=[0,1,2,3,4].map(k=>soma(mist(soma(J.peito,[-2.6,0,2.6]),[J.quadril[0]-4.4,J.quadril[1],3],k/4),[-(o.corre?2.8:.5)*k*.9+sin(ph-k*.7)*.5*k,sin(ph-k*.8+1)*.5*k,(o.corre?1.1:0)*k*.6]));
 fila.poe(v.costas?3.4:-4.6,q=>{const f=S(cp[4])[1],k=v.lado?.64:1;q.tubo(cp.map((p,n)=>L2(S(p),(4.9+n*.62)*k)),(x,y,nx,ny,s,l)=>{if(y>f+4-((R(x)*5+7)%6)*.8)return null;const d=sin(l*5.4+s*.12+ph*.6);if(y>f&&tr(x,y)>0)return C.pano[2];return C.roxo[grampo(2.1-nx*.8-ny*.3+d*.9+tr(x,y)*.6,4)]})});
 // Aljava com três flechas acesas.
 fila.poe(v.costas?4.4:-5,q=>{const a=S(soma(J.peito,[-3.6,1.4,2.4])),b=S(soma(J.quadril,[-3.8,-2.6,3]));q.tubo([L2(b,2),L2(a,2.4)],vol(C.couro));for(const k of [-1.6,.2,1.9]){const p=S(soma(J.peito,[-3.8+k*.3,1.8+k,8]));q.linha(a[0]+k*.7,a[1]-1,p[0],p[1],C.osso[3]);q.ponto(p[0],p[1],C.alma[4]);q.ponto(p[0]+1,p[1]+1,C.alma[3]);q.ponto(p[0]-1,p[1]+1,C.alma[2])}});
 const membro=(l,z,cs)=>fila.poe(v.z(mist(l.cotovelo,l.mao,.5))+z,q=>{const a=S(l.ombro),c=S(l.cotovelo),m=S(l.mao);osso(q,a,c,1.15,cs);osso(q,c,m,1.05,cs);q.bola(c[0],c[1],1.5,1.5,cs);q.tubo([L2(mist(c,m,.3),1.7),L2(mist(c,m,.8),1.6)],vol(C.couro));q.bola(m[0],m[1],1.8,1.7,cs)});
 membro(E,0,osE);membro(D,.4,os);
 for(const l of [E,D])fila.poe(v.z(l.ombro)*.6+(l===D?1.4:.8)+(v.costas?2:.6),q=>{const [x,y]=S(soma(l.ombro,[0,l.s*.4,1]));q.bola(x,y,3,2.8,vol(C.roxo))});
 if(!o.fim){
  const d=norma(o.arco),w=norma(o.eixo),m=E.mao,pux=o.puxa||0,P=k=>soma(soma(m,w,k*12.4),d,1.6-(4.8+pux*2.8)*k*k+(abs(k)>.9?1.6:0)),corda=pux||o.fl?soma(D.mao,d,1):soma(m,d,-3.4+(o.vibra||0));
  fila.poe(v.z(m)+(v.costas?-1:1.6),q=>{const a=S(P(-.94)),b=S(P(.94)),c=S(corda),cr=pux>.6||o.vibra?C.alma[4]:C.alma[3];q.linha(a[0],a[1],c[0],c[1],cr);q.linha(b[0],b[1],c[0],c[1],cr);
   q.tubo([-1,-.76,-.42,0,.42,.76,1].map(k=>L2(S(P(k)),1.25-abs(k)*.6)),(x,y,nx,ny,s)=>F(s)%5===2?C.alma[pux>.4?4:2]:nx<.2?C.ferrugem[3]:C.ferrugem[1]);for(const e of [a,b])q.bola(e[0],e[1],1.1,1.1,vol(C.osso));const h=S(m);q.bola(h[0],h[1],1.6,1.8,vol(C.couro))});
  if(o.fl)fila.poe(v.z(m)+(v.costas?-1.2:2),q=>{const a=S(corda),b=S(soma(m,d,5.4)),e=S(soma(m,d,9));q.linha(a[0],a[1],b[0],b[1],C.osso[4]);q.tubo([L2(b,1.6),L2(e,.4)],()=>pux>.8?C.alma[5]:C.alma[3]);if(pux>.6)for(const [x,y] of [[-1,-2],[1,2],[2,-1]])q.ponto(b[0]+x,b[1]+y,C.alma[3])});
 }
 const [hx,hy]=S(J.cabeca),x=R(hx),y=R(hy),zc=(o.fim?6:v.z(J.cabeca))+(v.costas?6:5);
 caveira(fila,v,x,y,zc,{boca:o.boca,luz:o.luz+.3,rachada:0});
 // Capuz de aba funda, com a ponta caída.
 fila.poe(zc+.4,q=>{const p=sin(ph-1)*1,b=o.corre?1.4:1,tom=(X,Y,k=0)=>C.roxo[grampo(2.6-(X-x)*.13-(Y-y+3)*.1+k+tr(X,Y)*.5,4)];
  if(v.lado){q.poli([x-6,y-4,x-3,y-7,x+3,y-9,x+8*b,y-9+p,x+12*b,y-6+p*1.4,x+8,y-3,x+8,y+4,x+6,y+8,x+1,y+8,x+3,y+4,x+2,y-1,x-1,y-3],(X,Y)=>tom(X,Y,(R(X*.7+Y*.5)+60)%5===0?-.8:0));q.traco([x-6,y-4,x-1,y-3,x+2,y-1,x+3,y+4,x+1,y+7],C.roxo[4])}
  else if(v.costas)q.poli([x-7.4,y+7,x-8,y,x-6,y-6,x,y-9.4,x+3+p,y-10,x+6,y-6,x+8,y,x+7.4,y+7],(X,Y)=>tom(X,Y,abs(X-x)<1?-1:(R(X)+60)%5===0?-.6:0));
  else q.poli([x-7.4,y+8,x-8.4,y,x-6.4,y-6,x,y-9.4,x+6.4,y-6,x+8.4,y,x+7.4,y+8],(X,Y)=>{const e=hypot((X-x)/6.1,(Y-y-1.6)/6.6);if(e<1)return null;return e<1.2?C.roxo[4]:tom(X,Y)})});
 return fila.pinta();
}

/* ═══ Abominação ═══ Três mortos costurados num só: cutelo, gancho e uma vela acesa na cabeça que sobrou. */
const AB={quadril:12.6,tronco:14.4,pescoco:5,ombro:10.4,abre:4.8,coxa:6.6,canela:6,braco:8.8,ante:8.6,joelho:.24};
const guardaAb={b:-1,inc:.18,gira:.05,peD:[-2.4,-6.2,0,0],peE:[2.4,6.2,0,0],maoD:[6,-14.4,-11],maoE:[5,14,-12],cut:[.6,-.2,.7],cab:[.6,0,0],boca:.2,vem:0,luz:.4};
function poseAbo(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaAb,b:-1+sin(a)*.8,maoD:[6,-14.4,-11+sin(a+.8)*.9],maoE:[5,14,-12+sin(a+.4)*.9],cab:[.6,cos(a)*.4,sin(a+.5)*.6],boca:.2+.2*sin(a),vem:a,infla:sin(a)*.5}}
 if(est==='walk'){const {a,q,peE,peD}=passada(i,5.4,3,5.6);return {...guardaAb,b:-1.8+q*1.4,inc:.26,gira:.2-.2*cos(a),ql:sin(a)*2,l:sin(a)*1.2,peE,peD,maoD:[4+cos(a)*3.4,-14.2,-10],maoE:[5-cos(a)*3.4,13.8,-11],cab:[1,-sin(a)*.8,-q*.6],vem:a,corre:1,infla:q*.5}}
 if(est==='hit'){
  const p=chave([[0,guardaAb],[2.4,{...guardaAb,b:-2,inc:-.06,gira:.7,peD:[-5,-6.2,0,0],maoD:[-5,-12,9],maoE:[9,11,-6],cut:[-.6,-.2,.8],cab:[-.4,-.6,.3],boca:.8,luz:.8,vem:1}],[4.4,{...guardaAb,b:.6,inc:-.24,gira:.8,peD:[-5.4,-6.2,0,0],peE:[4,6.2,0,0],maoD:[-6,-9,14],maoE:[10,11,-5],cut:[-.8,0,.5],cab:[-1,-.6,.8],boca:1.4,luz:1.1,vem:1.6}],[5,{...guardaAb,b:-3,inc:.5,gira:-.4,peD:[-6,-6,0,.5],peE:[8,6.2,0,0],maoD:[14,-5,0],maoE:[-2,14,-8],cut:[.96,0,-.2],cab:[1.4,0,0],boca:1.4,luz:1.1,vem:3}],[6.6,{...guardaAb,b:-4.4,inc:.66,gira:-.5,peD:[-6,-6,0,.6],peE:[9,6.2,0,0],maoD:[13,-4,-9],maoE:[-3,14,-8],cut:[.8,0,-.6],cab:[2,0,-.6],boca:1,luz:.8,vem:4}],[9,{...guardaAb,b:-2.6,inc:.34,maoD:[8,-11,-13],cut:[.8,-.2,.1],vem:5.4}],[11.6,{...guardaAb,vem:6.6}]],i);
  if(i===5||i===6){p.rastro=[];const de=-1.1,ate=i===5?1.45:2.1;for(let k=0;k<=11;k++){const a=de+(ate-de)*max(i===6?.3:0,k/11);p.rastro.push({m:[sin(a)*13+1,-5+k*.1,cos(a)*13],d:[sin(a),0,cos(a)]})}}
  p.bate=i===6||i===7?i-5:0;return p;
 }
 return {...chave([[0,{...guardaAb,boca:1.4,luz:1.2}],[2,{...guardaAb,b:.4,inc:-.2,maoD:[0,-16,2],maoE:[0,16,2],cab:[-1,0,1],boca:1.6,luz:1,vem:1}],[4.4,{...guardaAb,b:-6,inc:.4,peD:[-4,-6.4,0,.8],peE:[-3,6.4,0,.8],maoD:[8,-12,-12],maoE:[8,12,-12],cab:[2,0,-1],boca:1,luz:.5,vem:2}],[7,{...guardaAb,b:-9,inc:.9,peD:[-6,-7,0,1],peE:[-6,7,0,1],maoD:[9,-12,-10],maoE:[9,12,-10],cab:[3,0,-3],luz:.1,vem:3}]],i),fim:i};
}
function abominacao(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseAbo(est,i),J=esqueleto(AB,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,ph=o.vem||0,inf=o.infla||0;
 const pa=vol(C.carne),pb=vol(['#24122c','#4a2348','#7d4166','#ab6a80','#d49a9c','#f6cfc0']),pr=vol(['#1a1636','#352d5e','#574c86','#8176ac','#aca4cd','#dcd6ee']),lon=vol(C.carne,{claro:v.lado?-.18:0});
 // Pernas grossas, uma de cada morto.
 const pern=(l,cs)=>fila.poe(v.z(l.joelho)*.5-3,q=>{const a=S(l.quadril),j=S(l.joelho),z=S(l.tornozelo),b=S(soma(l.tornozelo,[4.6*cos(l.ponta),l.s*.6,-1-4*sin(l.ponta)*.8]));q.tubo([L2(z,2.8),L2(b,2)],cs);q.tubo([L2(a,4.6),L2(j,3.8),L2(z,2.9)],(x,y,nx,ny,s)=>s<6+((R(x)*3+60)%3)?vol(C.pano)(x,y,nx,ny):cs(x,y,nx,ny));for(const w of [-1,0,1])q.ponto(b[0]+w*1.4,b[1]+.8,C.osso[4])});
 pern(D,pa);pern(E,v.lado?vol(['#24122c','#4a2348','#7d4166','#ab6a80'],{claro:-.1}):pb);
 // Barriga e peito: pele remendada, com a barriga aberta em costelas-dentes.
 fila.poe(0,q=>{
  const a=S(soma(J.quadril,[1.4,0,2])),m=S(soma(mist(J.quadril,J.peito,.5),[1.6,0,0])),b=S(soma(J.peito,[-.6,0,0])),k=v.lado?.86:1;
  q.tubo([L2(a,8.4*k+inf),L2(m,9.6*k+inf),L2(b,10.6*k)],(x,y,nx,ny,s,l)=>{
   const w=v.costas?-l:l,ret=s>9+w*3?(w>.12?pr:pa):(w<-.2?pb:pa),e1=abs(s-9-w*3)<.6,e2=s>9+w*3?abs(w-.12)<.05:abs(w+.2)<.05;
   if(!v.costas){const u=v.lado?(l+.62)/.36:l/.5,g=(s-6)/6.4;if(abs(g)<1&&u*u+g*g<1){const d=abs(u);return (R(y)+60)%3===0&&d>.24?C.osso[grampo(5-d*1.6,5)]:C.alma[grampo(1+o.luz*2.6-d*2.2-abs(g),4)]}if(abs(g)<1.25&&u*u+g*g<1.5)return C.ferida[grampo(2-ny,3)]}
   if(e1||e2)return (R(x*1.2+y*1.2)+90)%3===0?C.osso[4]:'#1a1020';return ret(x,y,nx,ny)});
  const c=S(soma(J.quadril,[0,0,.6])),w=v.lado?6.6:7.8;q.tubo([[c[0]-w,c[1],1.5],[c[0]+w,c[1],1.5]],vol(C.couro));for(let n=-2;n<=2;n++)q.caixa(R(c[0]+n*3),R(c[1])-1,2,2,C.aco[3]);
 });
 // Avental de couro de açougueiro, manchado.
 fila.poe(v.costas?-3.4:3.6,q=>{const a=S(soma(J.quadril,[4,0,0])),k=v.lado?4:5.6,h=9;q.poli([a[0]-k,a[1],a[0]+k,a[1],a[0]+k-.6,a[1]+h-2,a[0]+k*.4,a[1]+h,a[0]-k*.3,a[1]+h-1,a[0]-k+.4,a[1]+h],(X,Y)=>(R(X)*5+R(Y)*3+90)%17<3?C.ferida[1]:C.couro[grampo(3-(X-a[0])*.14-(Y-a[1])*.1+tr(X,Y)*.7,5)])});
 for(const l of [D,E]){const cs=l===D?pb:v.lado?lon:pa;
  fila.poe(v.z(mist(l.cotovelo,l.mao,.5))+(l===D?.6:0),q=>{const a=S(l.ombro),c=S(l.cotovelo),m=S(l.mao);q.tubo([L2(c,3.7),L2(mist(c,m,.5),4),L2(m,3)],cs);q.bola(m[0],m[1],3.2,3,cs);q.tubo([L2(a,4.8),L2(c,3.8)],l===D?pa:pr);const k=mist(a,c,.96);for(let n=-2;n<=2;n++)q.ponto(k[0]+n*1.5,k[1]+(n&1),n&1?C.osso[4]:'#1a1020')});
 }
 // Espinhos de osso furando as costas.
 for(const [f,l,u,h] of [[-5,-6,1,8],[-6,-1,2,10],[-5,4.6,1,7]])fila.poe(v.costas?4:-4,q=>q.tubo([L2(S(soma(J.peito,[f+2,l,u])),2.1),L2(S(soma(J.peito,[f-1.4,l*1.1,u+h*.6])),1.5),L2(S(soma(J.peito,[f-4,l*1.2,u+h])),.4)],vol(C.osso)));
 // Cutelo de um lado, gancho e corrente do outro.
 if(!o.fim||o.fim<4){const d=norma(o.cut),m=D.mao;fila.poe(v.z(soma(m,d,6))+1.4,q=>{const at=(k,u=0)=>{const p=S(soma(m,d,k)),e=S(soma(m,d,k+1)),L=hypot(e[0]-p[0],e[1]-p[1])||1;return [p[0]-(e[1]-p[1])/L*u,p[1]+(e[0]-p[0])/L*u]},s=v.costas?-1:1;q.tubo([L2(at(-3),1.4),L2(at(4),1.4)],vol(C.madeira));const P=[at(4,-2.4*s),at(15,-2.8*s),at(15.4,5*s),at(6,5*s),at(4.4,2*s)].flat();q.poli(P,(x,y)=>(R(x)*7+R(y)*5+90)%23===0?C.ferrugem[2]:C.aco[grampo(2.6+tr(x,y)*.8+(o.luz>.9?.6:0),4)]);q.linha(...at(6,5*s),...at(15.4,5*s),C.aco[5]);const h=at(13,-.4*s);q.caixa(R(h[0]),R(h[1]),2,2,C.aco[0])})}
 fila.poe(v.z(E.mao)+1.2,q=>{const [a,b]=S(E.mao),x=a+(v.lado?-1:0);for(let n=0;n<3;n++)q.caixa(R(x+sin(ph+n)*.6),R(b+2+n*2),n%2?1:2,2,C.aco[n%2?2:4]);const Y=b+9,X=x+sin(ph+3)*.8;q.tubo([[X,Y,1],[X+.4,Y+3,1.1],[X-2.4,Y+5,1],[X-4,Y+2.4,.5]],vol(C.aco))});
 // Cabeça afundada nos ombros, com focinheira, e a segunda caveira no ombro.
 const [hx,hy]=S(J.cabeca),x=R(hx),y=R(hy),zc=v.z(J.cabeca)*.6+(v.costas?4:7),bx=R((o.boca||0)*1.6);
 fila.poe(zc,q=>{if(!v.costas)q.bola(x+(v.lado?-1.4:0),y+3.4+bx,v.lado?4:4.4,2.8,pa);q.bola(x,y-1,v.lado?5.8:6.2,5.6,pa);if(!v.lado)for(const s of [-1,1])q.bola(x+s*6,y,1.3,1.8,pb)});
 if(!v.costas)fila.poe(zc+.3,q=>{const br=C.alma[grampo(2.6+o.luz*2,5)],fu='#120d18';
  if(v.lado){q.caixa(x-5,y-2,4,3,fu);q.ponto(x-4,y-1,br);q.ponto(x-5,y-1,C.alma[2]);q.caixa(x-5,y+3,5,1+bx,fu);q.ponto(x-4,y+3,C.osso[4]);q.ponto(x-2,y+3+bx,C.osso[4]);q.linha(x,y-6,x+1,y+4,C.osso[3]);}
  else{q.caixa(x-5,y-2,3,3,fu);q.ponto(x-4,y-1,br);q.caixa(x+1,y-3,4,4,fu);q.caixa(x+2,y-2,2,2,C.alma[2]);q.ponto(x+2,y-2,br);q.caixa(x-3,y+3,7,1+bx,fu);for(const a of [-3,0,3])q.ponto(x+a,y+3,C.osso[4]);if(bx)for(const a of [-1,2])q.ponto(x+a,y+3+bx,C.osso[4]);for(let n=0;n<5;n++)q.ponto(x-1+(n&1),y-6+n,n&1?'#1a1020':C.osso[4])}},null);
 // Vela derretida no cocuruto.
 fila.poe(zc+(v.costas?-.4:.6),q=>{const a=x+(v.lado?1:0),b=y-6;q.caixa(a-2,b-3,4,4,C.osso[4]);q.caixa(a-2,b-3,1,4,C.osso[5]);q.ponto(a-3,b,C.osso[3]);q.ponto(a+2,b+1,C.osso[3]);const f=sin(ph*2)*.8;fogo(q,[[a,b-4,1.6],[a+f*.4,b-7,1.6],[a+f,b-10,.5]])},'#0a2c30');
 const om=S(soma(J.peito,v.lado?[-8,2,5]:[1,9,3.4]));caveira(fila,v,R(om[0]),R(om[1])-1,v.lado?zc-1.6:v.costas?3:6.4,{boca:.3+.4*sin(ph*2),luz:o.luz,rachada:1});
 if(o.rastro)corte(fila,v,J.peito,o.rastro,9,16.4,VERDE);
 if(o.bate)fila.poe(16,q=>{const [a]=S(soma(J.peito,[24,-4,0])),X=v.lado?a:CX-6,Y=PE+(v.lado?0:6);for(let n=0;n<9;n++){const an=n/8*PI,r=5+o.bate*5;q.caixa(R(X+cos(an)*r*1.3),R(Y-sin(an)*r*.6),2,2,n%2?C.terra[3]:C.alma[3])}},null);
 return fila.pinta();
}

/* ═══ Cavaleiro da Morte ═══ Armadura negra, coroa de osso, manto comprido e montante de runas. */
const CM={quadril:14.4,tronco:13.4,pescoco:7.8,ombro:8,abre:3.3,coxa:7.8,canela:7.4,braco:7.2,ante:7.2,joelho:.14};
const guardaCm={b:-.8,inc:.05,gira:.3,peD:[-3.4,-4.8,0,0],peE:[3.4,4.8,0,0],maoD:[6.4,-5.4,-7],esp:[.34,.1,-.94],cab:[0,0,0],vem:0,luz:.4};
function poseCav(est,i,lado){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaCm,b:-.8+sin(a)*.6,maoD:[7.4,-3.4,-5+sin(a+.6)*.4],esp:[.1,.06,-1],cab:[0,0,sin(a+.6)*.4],vem:a,luz:.4+.2*sin(a),apoia:1}}
 if(est==='walk'){const {a,q,peE,peD}=passada(i,7,3.8,3.8);return {...guardaCm,b:-1.4+q*1.4,inc:.18,gira:.5-.12*cos(a),ql:sin(a)*.8,l:sin(a)*.5,peE,peD,maoD:[2+cos(a)*.8,-8,-8+q*.5],esp:[-.82,-.3,-.3],cab:[.8,0,-q*.6],vem:a,corre:1}}
 if(est==='hit'){
  const p=chave([[0,{...guardaCm,maoD:[7,-4,-5],esp:[.5,-.2,.8]}],[2.4,{...guardaCm,b:-2.8,inc:-.08,gira:1,peD:[-5,-5,0,0],peE:[4,4.8,0,0],maoD:[-5,-6,7],esp:[-.7,-.4,.6],cab:[.4,-.6,0],vem:1,luz:.9}],[4.4,{...guardaCm,b:-3.2,inc:-.14,gira:1.1,peD:[-5.4,-5,0,0],peE:[4,4.8,0,0],maoD:[-6,-4,11],esp:[-.84,-.1,.5],cab:[.2,-.6,.2],vem:1.6,luz:1.2}],[5,{...guardaCm,b:-3,inc:.42,gira:-.8,peD:[-5.4,-4.8,0,.5],peE:[8.4,4.8,0,0],cab:[1,0,0],vem:3,luz:1.2}],[6.6,{...guardaCm,b:-3.8,inc:.52,gira:-.9,peD:[-5.4,-4.8,0,.6],peE:[9,4.8,0,0],maoD:[8,5,-9],esp:[.4,.8,-.4],cab:[1.4,0,-.3],vem:4,luz:1}],[9,{...guardaCm,b:-2,inc:.24,gira:0,maoD:[8,0,-8],esp:[.8,.2,-.3],vem:5.4,luz:.7}],[11.6,{...guardaCm,maoD:[7,-4,-5],esp:[.5,-.2,.8],vem:6.6}]],i);
  if(i===5||i===6){const g=lado?a=>({m:[sin(a+.3)*11+1,-2,cos(a+.3)*11],d:[sin(a),-.06,cos(a)]}):a=>({m:[cos(a)*11+1,sin(a)*8,2-5*(a+2.1)/3.4],d:[cos(a),sin(a),.35-.6*(a+2.1)/3.4]}),at=lado?(i===5?1.2:2.1):i===5?0:1.35,de=max(lado?-1.1:-2.1,at-2.1),q=g(at);p.maoD=q.m;p.esp=q.d;p.rastro=[];for(let k=0;k<=13;k++)p.rastro.push(g(de+(at-de)*k/13))}
  return p;
 }
 return {...chave([[0,{...guardaCm,luz:1.2}],[1.8,{...guardaCm,b:0,inc:-.22,maoD:[2,-8,4],esp:[-.3,-.6,.7],cab:[-1,0,.6],vem:1,luz:1}],[4,{...guardaCm,b:-9,inc:.24,peD:[-5,-5,0,.9],peE:[-3.6,5,0,.9],maoD:[8,-2,-5],esp:[.1,.05,-1],cab:[1,0,-1.4],vem:2,luz:.5}],[7,{...guardaCm,b:-11,inc:.7,peD:[-7,-5.4,0,1],peE:[-6,5.4,0,1],maoD:[7,-5,-7],esp:[.4,-.4,-.7],cab:[1.4,0,-2.6],vem:3,luz:.1}]],i),fim:i};
}
function cavaleiro(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseCav(est,i,v.lado);
 // Montante de duas mãos: a esquerda segura logo abaixo da direita.
 {const d=norma(o.esp);if(!o.maoE)o.maoE=o.corre?[4,8.4,-9]:soma(o.maoD,d,est==='idle'?-3:-4)}
 const J=esqueleto(CM,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,ng=vol(C.negro,{claro:.02}),ph=o.vem||0,br=C.alma[grampo(2+o.luz*2.2,5)];
 perna(fila,v,D,C.negro,C.negro,{r:[3.3,3,2.7],cano:.4,sola:4.6,barra:C.ouro[3]});perna(fila,v,E,C.negro,C.negro,{r:[3.3,3,2.7],cano:.4,sola:4.6,barra:C.ouro[3]});
 for(const l of [D,E])fila.poe(v.z(l.joelho)*.5-1.6,q=>{const [a,b]=S(soma(l.joelho,[.8,0,0]));q.bola(a,b,2.3,2.2,vol(C.osso))});
 // Manto roxo com forro verde que aparece quando voa.
 const cp=[0,1,2,3,4,5].map(k=>soma(mist(soma(J.peito,[-3.6,0,2.8]),[J.quadril[0]-6.4,J.quadril[1],4],k/4),[-(o.corre?2.8:.6)*k*.9+sin(ph-k*.7)*.5*k,sin(ph-k*.8+1)*.6*k,(o.corre?1.1:.1)*k*.6]));
 fila.poe(v.costas?5:-5,q=>{const f=S(cp[5])[1],k=v.lado?.6:1;q.tubo(cp.map((p,n)=>L2(S(p),(6+n*.66)*k)),(x,y,nx,ny,s,l)=>{if(y>min(f+4,PE+2)-((R(x)*5+7)%6)*.8)return null;const d=sin(l*6+s*.12+ph*.6);if(!v.costas&&abs(l)>.82)return C.alma[grampo(1.2+d,2)];return C.roxo[grampo(2-nx*.8-ny*.3+d*.9+tr(x,y)*.6,4)]})});
 fila.poe(0,q=>{const a=S(soma(J.quadril,[0,0,-.6])),m=S(mist(J.quadril,J.peito,.46)),b=S(soma(J.peito,[0,0,.4])),k=v.lado?.82:1;q.tubo([L2(a,5.4*k),L2(m,5.4*k),L2(b,7.8*k)],(x,y,nx,ny,s,l)=>{if(s>4.4&&s<5.4||s>8&&s<8.9)return C.negro[0];if(s>12.4&&s<13.4&&!v.costas)return C.ouro[3];return ng(x,y,nx,ny)});
  const c=S(soma(J.quadril,[0,0,1]));if(!v.costas){const w=v.lado?4.4:5.4;q.tubo([[c[0]-w,c[1],1.2],[c[0]+w,c[1],1.2]],vol(C.ouro))}});
 // Peito: a caveira do exército, em osso, com os olhos acesos.
 if(!v.costas)fila.poe(1,q=>{const [a,b]=S(soma(mist(J.quadril,J.peito,.72),[v.lado?6:5,0,0])).map(R);if(v.lado){q.caixa(a-1,b-2,3,4,C.osso[4]);q.ponto(a-1,b,'#0d0a17');q.ponto(a,b+2,C.osso[2])}else{for(const [dx,dy,w] of [[-2,-3,5],[-3,-2,7],[-3,-1,7],[-3,0,7],[-2,1,5],[-1,2,3]])q.caixa(a+dx,b+dy,w,1,C.osso[dy<-1?5:4]);q.caixa(a-2,b-1,2,2,'#0d0a17');q.caixa(a+1,b-1,2,2,'#0d0a17');q.ponto(a-2,b-1,br);q.ponto(a+2,b-1,br)}},null);
 for(const [f,w] of [[1,0],[0,-1],[0,1]])fila.poe(v.lado?(w?-w*1.6:.4):v.costas?-f:f*2+.4,q=>{const a=S(soma(J.quadril,[f*3,w*4,0])),b=S(soma(J.quadril,[f*3.6,w*5.4,-6])),k=f?2.8:2.4;q.poli([a[0]-k,a[1],a[0]+k,a[1],b[0]+k,b[1],b[0],b[1]+2,b[0]-k,b[1]],(x,y)=>f?C.roxo[grampo(3-(x-a[0])*.3-(y-a[1])*.12+tr(x,y)*.6,4)]:C.negro[grampo(3-(x-a[0])*.24-(y-a[1])*.14+tr(x,y),5)]);q.ponto(b[0],b[1]+1,C.ouro[3])});
 for(const l of [E,D]){
  braco(fila,v,l,ng,C.negro,{r:[2.8,2.5,2.3],corte:.45,punho:C.ouro,z:l===D?.4:0});
  // Ombreiras em três lâminas, com bico de osso.
  fila.poe(v.z(l.ombro)*.6+(l===D?1.7:.9)+(v.costas?2:1),q=>{const [x,y]=S(soma(l.ombro,[0,l.s*.8,1.4])),s=v.lado?0:(v.costas?-l.s:l.s);q.tubo([[x+s*2,y-2,1.7],[x+s*5,y-5,1.1],[x+s*5.4,y-8.4,.4]],vol(C.osso));q.bola(x+s*.8,y+1.6,4.6,3,ng);q.bola(x,y,4.7,3.8,ng);q.linha(x-3,y+1.6,x+3,y+1.6,C.ouro[3])});
 }
 if(!o.fim||o.fim<6)lamina(fila,v,D.mao,o.esp,est==='idle'?17.4:23,{luz:o.luz,larga:2.5,runa:C.alma,guarda:C.osso,z:v.costas&&o.apoia?-6:.9});
 const [hx,hy]=S(J.cabeca),x=R(hx),y=R(hy),zc=v.z(J.cabeca)*.6+(v.costas?6:5.4);
 // Elmo fechado de bico e a coroa de costelas.
 fila.poe(zc,q=>{q.bola(x,y-.6,v.lado?6:6.4,6.4,ng);if(!v.costas)q.tubo(v.lado?[[x-3.4,y+1,3.6],[x-5,y+4.4,2.2],[x-3,y+6.4,1.6]]:[[x,y+1,5],[x,y+6,2]],ng);else q.linha(x,y-6,x,y+4,C.negro[0])});
 fila.poe(zc+(v.costas?.5:.3),q=>{const l=v.lado?[[-5,-4,-7,-10],[-1,-5,-1,-12.6],[3,-5,5,-11.4],[6,-3,9.4,-8]]:[[-6,-3,-9.4,-8],[-3.4,-5,-4.6,-11.4],[0,-6,0,-13.4],[3.4,-5,4.6,-11.4],[6,-3,9.4,-8]];for(const [a,b,c,d] of l)q.tubo([[x+a,y+b,1.7],[x+(a+c)/2+(c>a?.6:c<a?-.6:0),y+(b+d)/2,1.3],[x+c,y+d,.4]],vol(C.osso));q.tubo(v.lado?[[x-6,y-3,1.3],[x,y-4.4,1.3],[x+6,y-2.6,1.3]]:[[x-6.6,y-2.6,1.3],[x,y-4,1.4],[x+6.6,y-2.6,1.3]],vol(C.ouro));if(!v.costas){const X=v.lado?x-4:x;q.caixa(X-1,y-5,2,2,br)}});
 if(!v.costas)fila.poe(zc+.5,q=>{const ap=o.fim>5,c1=ap?C.negro[0]:C.alma[2],c2=ap?C.negro[0]:C.alma[o.luz>.9?5:4];if(v.lado){q.caixa(x-7,y-2,6,3,'#07060f');q.caixa(x-6,y-1,4,1,c1);q.caixa(x-6,y-1,2,1,c2);for(const b of [3,5])q.linha(x-6,y+b,x-3,y+b,C.negro[0])}else{q.poli([x-5,y-2,x-1,y,x-1,y+1,x-4,y+1],()=>'#07060f');q.poli([x+5,y-2,x+1,y,x+1,y+1,x+4,y+1],()=>'#07060f');for(const s of [-1,1]){q.ponto(x+s*2,y,c1);q.ponto(x+s*3,y,c2);q.ponto(x+s*3,y-1,c2);q.ponto(x+s*4,y-1,c1);q.ponto(x+s*5,y-2,c1)}q.linha(x,y+1,x,y+6,C.negro[4]);for(const s of [-2,2])q.linha(x+s,y+3,x+s,y+5,C.negro[0])}
  // Fumaça de alma escapando da viseira.
  if(!ap&&o.luz>.5)for(let n=0;n<3;n++){const a=v.lado?[x-3+n*2.4,y-2-n*1.4]:[x+5+n*1.4,y-2-n*2];q.ponto(a[0]+sin(ph+n),a[1],C.alma[3-n])}},null);
 if(o.rastro)corte(fila,v,J.peito,o.rastro,16.6,25.6,VERDE);
 return fila.pinta();
}
/* Cada bicho com seus quadros: nascer e cair usam as poses de cima, dentro da terra. */
const nasce=(f,erg)=>(dir,i)=>brota(f(dir,'hit',i<3?4:i<5?3:i<6?1:0),i,8,erg);
const cai=(f,cor)=>(dir,i)=>desfaz(f(dir,'morte',min(7,i+1)),u01((i-1.4)/5.8),{cor});
function some(dir,i){const t=espirito(dir,'morte',i),g=new Tela(N,N),k=(i+1)/8;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;if(!t.d[o+3]||tr(x,y)+.5<k*1.12-.12)continue;g.ponto(x+R(sin(y*.36+k*9)*k*6),y-R(k*5),[t.d[o],t.d[o+1],t.d[o+2],t.d[o+3]])}return g}
/* O Espírito não sai da terra: o fogo da lanterna acende e a mortalha se forma em volta. */
function acende(dir,i){
 const t=espirito(dir,'idle',i%8),g=new Tela(N,N),k=(i+1)/8;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;if(!t.d[o+3])continue;const d=hypot(x-CX,(y-(PE-24))*.8)/34;if(d>k*1.15+tr(x,y)*.3)continue;const q=[t.d[o],t.d[o+1],t.d[o+2],t.d[o+3]];g.ponto(x+R(sin(y*.5+k*8)*(1-k)*4),y,d>k*1.15-.16&&k<.95?C.ciano[4]:q)}
 for(let j=0;j<10;j++){const a=j*.63+i*.5,r=(1-k)*26+2;if(k<.9)g.caixa(R(CX+cos(a)*r),R(PE-24+sin(a)*r*.9),j%3?1:2,j%3?2:3,C.ciano[j%2?4:3])}
 return g;
}
const Q={idle:6,walk:8,hit:12,surge:8,morte:8};
const ser=(f,surge,morte,quadros=Q)=>({quadros,desenha:cabe((dir,est,i)=>est==='surge'?surge(dir,i):est==='morte'?morte(dir,i):f(dir,est,i))});
const seres={
 guerreiro:ser(guerreiro,nasce(guerreiro),cai(guerreiro)),reanimado:ser(reanimado,nasce(reanimado),cai(reanimado)),
 espirito:ser(espirito,acende,some,{...Q,idle:8}),arqueiro:ser(arqueiro,nasce(arqueiro),cai(arqueiro)),
 abominacao:ser(abominacao,nasce(abominacao,{alto:52,largo:19}),cai(abominacao)),cavaleiro:ser(cavaleiro,nasce(cavaleiro,{alto:58,largo:15}),cai(cavaleiro))
};
module.exports={N,CX,PE,C,terra,seres};
