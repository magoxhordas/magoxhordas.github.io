/* Verme de Areia (filhote do Devorador), Cultista e Escorpião de Obsidiana. */
const {Tela,cabe}=require('./escultor.cjs'),B=require('./boneco.cjs'),{chave,L2,perna,braco}=require('./piratas.cjs');
const {TINTA,soma,norma,mist,u01,suave,tr,grampo,vista,passo,dobra,esqueleto,Fila,volume}=B;
const {sin,cos,PI,min,max,abs,round:R,floor:F,hypot}=Math;
const N=96,CX=48,PE=76;
const C={
 couro:['#22110d','#452418','#743f22','#a5662f','#d29a4c','#f3cf83'],placa:['#150d12','#2c1b1e','#4d2f28','#7a4c33','#ab7745'],
 areia:['#4a2712','#8a5a2b','#c48f4a','#ecc27a','#ffe9b0'],boca:['#1c0710','#4a0f1c','#8c2430','#d0583c','#ff9f4e','#ffe08c'],dente:['#8d7a5c','#e6d8ad','#fffdf0'],
 manto:['#1c0610','#430c1a','#771723','#ad2b2c','#d95a3c'],ouro:['#5a2f10','#a8661d','#e2a836','#ffdc72','#fff6c0'],pele:['#3a2320','#74493a','#b07b58','#dfae80'],
 fogo:['#5a1408','#b23a0c','#f07a1c','#ffc24a','#fff3b8'],vidro:['#08060e','#120e1a','#1f1a2a','#322a40','#51475f','#93869c'],lava:['#6b1408','#c43a0c','#ff7a1c','#ffc24a','#fff0b0'],
 veneno:['#2f6b12','#6fc422','#c6ff5a']
};
/* ═══ Verme de areia ═══ A mesma boca em pétalas do Devorador, ainda pequena: só o pescoço sai da duna. */
function monte(q,x,y,w,h,s=0){for(let i=-F(w/2);i<=w/2;i++){const k=1-(i/(w/2))**2,a=R(h*Math.sqrt(max(0,k))*(.8+.2*sin(i*1.7+s)));for(let j=0;j<=a;j++)q.ponto(x+i,y-j,C.areia[grampo((j>=a-1?3.4:j>a*.5?2.4:1.4)-(i>w*.2?.8:0)+tr(x+i,y-j),4)])}}
function poseVerme(est,i){
 // alt: quanto do pescoço está fora · incl: inclinação para a frente · ab: abertura da boca
 const o={alt:29,incl:.3,ab:.12,on:0,mt:1,gira:0,pó:0};
 if(est==='idle'){const a=i/8*PI*2;return {...o,alt:29+sin(a)*1.4,incl:.3+sin(a+.8)*.1,ab:.14+.1*max(0,sin(a*2)),on:a,gira:cos(a)*1.6}}
 if(est==='walk'){const a=i/8*PI*2;return {...o,alt:0,on:a,tunel:1}}
 if(est==='hit'){
  // 0-4 recua e abre as pétalas; 5-6 bote na altura do herói; 7-11 sacode a areia e volta.
  return chave([[0,o],[2,{...o,alt:26,incl:-.16,ab:.5,on:1}],[4.2,{...o,alt:31,incl:-.42,ab:1,on:2}],[5,{...o,alt:31,incl:1.02,ab:1,on:3}],[6,{...o,alt:32,incl:1.22,ab:.1,on:3.4,mt:1.3}],[8,{...o,alt:29,incl:.9,ab:0,on:4.4}],[11.6,{...o,on:6.28}]],i);
 }
 if(est==='surge'){const p=chave([[0,{...o,alt:1,ab:1,incl:0,mt:.7}],[1.6,{...o,alt:14,ab:1,incl:0,mt:1.4}],[3.6,{...o,alt:36,ab:1,incl:-.1,mt:1.7,on:1}],[5.4,{...o,alt:33,ab:.5,incl:.1,mt:1.3,on:2}],[8.6,{...o,on:6.28}]],i);p.jorro=i<6?i+1:0;return p}
 if(est==='afunda'){const p=chave([[0,o],[2,{...o,alt:32,ab:.6,incl:-.1,on:1}],[5,{...o,alt:14,ab:.2,incl:.3,mt:1.3,on:3}],[7.6,{...o,alt:0,ab:0,incl:.3,mt:.9,on:4}]],i);p.jorro=i>3?8-i:0;return p}
 // Empina com a boca escancarada, fica mole, bate a cabeça na areia, e a duna engole o corpo.
 const p=chave([[0,{...o,alt:31,incl:-.2,ab:1,cai:0,some:0}],[1.4,{...o,alt:36,incl:-.5,ab:1.15,on:2,cai:0,some:0}],[2.6,{...o,alt:35,incl:.1,ab:1,on:3,cai:.3,some:0}],[4,{...o,alt:32,incl:.4,ab:.9,on:3.4,cai:1,some:0,mt:1.1}],[4.8,{...o,alt:32,incl:.4,ab:.5,on:3.4,cai:.9,some:0,mt:1.1}],[5.8,{...o,alt:31,incl:.4,ab:.6,on:3.4,cai:1,some:.3,mt:1}],[7,{...o,alt:30,incl:.4,ab:.5,on:3.4,cai:1,some:.72,mt:.9}]],i);
 p.gira=0;p.baque=i===4?1:i===5?2:0;return p;
}
function verme(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE,.5),o=poseVerme(est,i);if(!v.lado&&!o.tunel){if(o.incl>.5){o.alt*=1-.22*min(1,o.incl-.5);o.incl=.5+(o.incl-.5)*.22}if(o.incl<-.2)o.incl=-.2}const fila=new Fila(t,v),S=v.p,[bx,by]=S([0,0,0]);
 if(o.tunel){ // Só a corcova andando por baixo da areia, com a crista de placas furando a duna.
  const a=o.on,f=k=>[k,0,0];
  fila.poe(-1,q=>{for(const [k,w,h] of v.lado?[[13,12,3],[7,20,6],[-1,26,9]]:[[9,14,4],[4,22,6],[-2,26,9]]){const [x,y]=S(f(-k));monte(q,R(x),R(y)+3,w+R(sin(a+k)*2),h+R(sin(a+k)*1.4),a+k)}},'#2a140a');
  fila.poe(1,q=>{for(let j=0;j<4;j++){const e=2.4+2.6*max(0,sin(a-j*1.3)),p=S([4-j*4.4,0,6.4-j*.9]);q.poli([p[0]-2.4,p[1]+2,p[0]+(v.lado?2:0),p[1]-e,p[0]+2.4,p[1]+2],(x,y)=>C.placa[grampo(3-(x-p[0])*.4+tr(x,y),4)])}});
  fila.poe(3,q=>{for(let j=0;j<10;j++){const k=((i/8+j*.31)%1),an=j*2.4,p=S([4+cos(an)*6-k*9,sin(an)*11,sin(k*PI)*7]);q.caixa(R(p[0]),R(p[1]),k<.5?2:1,k<.5?2:1,C.areia[2+j%3])}},null);
  return fila.pinta();
 }
 const pts=[],n=9;for(let k=0;k<=n;k++){const u=k/n,ang=o.incl*u*1.5,h=o.alt*u;pts.push([sin(ang)*h*.95+sin(o.on-u*2.6)*1.1*u,(o.gira||0)*u*u+cos(o.on-u*2.4)*.9*u,cos(ang*.86)*h-1])}
 // Caindo: o pescoço vira um arco mole deitado na areia, com a cabeça no chão e nunca abaixo dela.
 // De frente e de costas ele tomba para o lado, senão a cabeça cobriria o corpo.
 const deita=u=>v.lado?[29*u,sin(u*3.4)*2.4,0]:[1+3*u,27*u,0];if(o.cai)pts.forEach((p,k)=>{const u=k/n,q=deita(u**1.15);q[2]=(2+11*sin(PI*min(1,u*1.12))*(1-u*.25)+3.4*u-(o.some||0)*(5+9*sin(PI*u)));pts[k]=mist(p,q,suave(u01(o.cai)))});
 const ponta=pts.at(-1),d=o.cai?norma(mist(norma(B.tira(ponta,pts[n-2])),v.lado?[1,0,-.12]:[.14,1,-.12],u01(o.cai))):norma(B.tira(ponta,pts[n-2])),rr=k=>8-k*.12-(k>7?.6:0),comprido=pts.reduce((a,p,k)=>k?a+hypot(...S(p).map((c,j)=>c-S(pts[k-1])[j])):0,0);
 if(o.alt>3)fila.poe(0,q=>q.tubo(pts.map((p,k)=>L2(S(p),rr(k))),(x,y,nx,ny,s,l)=>{
  // Anéis: sulco escuro, lábio claro e placa por cima.
  if(y>by+3)return null;const fim=s>comprido-.6,a=fim?3:(s+60)%5.4,dorso=v.lado?l>.12:v.costas?abs(l)<.72:false;if(a<1.2)return C.couro[0];if(dorso)return C.placa[grampo((a<2.4?4:3)-nx*1.1-ny*.7+tr(x,y),4)];const c=volume(C.couro)(x,y,nx,ny);return a<2.3?C.couro[min(5,C.couro.indexOf(c)+1)]:c;
 }));
 // Espinhos do dorso.
 if(o.alt>8&&!v.frente)fila.poe(v.costas?2:.5,q=>{for(let k=2;k<8;k+=2){const p=pts[k],b=S(soma(p,[-6.4*(v.lado?1:.3),0,1])),e=S(soma(p,[-11,0,4]));q.tubo([L2(b,2),L2(e,.4)],volume(C.placa))}});
 // Boca: cinco pétalas em volta de uma garganta cheia de dentes.
 if(o.alt>5)fila.poe(v.costas?-2:est==='hit'&&i>4&&i<8?10:6,q=>{
  const c=S(soma(ponta,d,1)),ab=o.ab,fr=v.lado?d[0]:v.costas?0:.35+d[0]*.65,rg=5.4+ab*3.4,ax=S(soma(ponta,d,10)),dx=ax[0]-c[0],dy=ax[1]-c[1],L=hypot(dx,dy)||1,ux=dx/L,uy=dy/L,px=-uy,py=ux,ach=max(.32,min(1,L/10)); // ach: quanto a boca está de perfil
  const P=(a,r,f)=>[c[0]+px*cos(a)*r+ux*(f*ach-sin(a)*r*(1-ach)*.9),c[1]+py*cos(a)*r+uy*(f*ach-sin(a)*r*(1-ach)*.9)];
  const petala=a=>{const b0=P(a-.56,rg*.92,0),b1=P(a+.56,rg*.92,0),m=P(a,rg*(1+ab*.5),5.4),e=P(a,rg*(.34+ab*1.36),9.6-ab*3.4),lz=cos(a-2.2)*.8;q.poli([...b0,...P(a-.4,rg*(1+ab*.3),4.4),...e,...P(a+.4,rg*(1+ab*.3),4.4),...b1],(x,y)=>C.couro[grampo(2.8+lz+tr(x,y),5)]);q.linha(...P(a,rg,1),...m,C.couro[1]);q.ponto(...e,C.dente[2])};
  const l=[0,1,2,3,4].map(k=>k/5*PI*2+.3),frente=l.filter(a=>sin(a)<0),tras=l.filter(a=>sin(a)>=0);
  tras.forEach(petala);
  if(ab>.2&&!v.costas){const k=rg*(.72+ab*.16);q.bola(...P(0,0,2.4),k,k*(v.lado?.8:.86),(x,y,nx,ny)=>{const r=hypot(nx,ny),an=Math.atan2(ny,nx);if(r>.8)return (R(an*7)+40)%2?C.dente[2]:C.boca[1];if(r>.54)return (R(an*5+.6)+40)%2?C.dente[1]:C.boca[0];return C.boca[r<.2?4:r<.36?3:1]})}
  if(ab<=.2||v.lado||v.costas)frente.forEach(petala);
 });
 // A duna abraça a base.
 const w=26*o.mt;fila.poe(8,q=>{monte(q,R(bx),R(by)+5,R(w),R(6*min(1.3,o.mt)),i);for(let k=0;k<5;k++)q.ponto(bx-w*.62+k*w*.3,by+5+(k&1),C.areia[1])},'#2a140a');
 // A areia sobe pelos lados do corpo caído, e a cabeça levanta poeira quando bate.
 if(o.some)for(const u of [.45,.78,1.04])fila.poe(9,q=>{const c=S(deita(u));monte(q,R(c[0]),R(c[1])+4,R(13+u*4),R(1+o.some*(9-u*2)),i+u*9)},'#2a140a');
 if(o.baque)fila.poe(11,q=>{const c=S(deita(1.06)),k=o.baque;for(let j=0;j<16;j++){const a=PI+j/15*PI,r=(7+(j*5)%7)*(.7+k*.35);q.caixa(R(c[0]+cos(a)*r*1.3),R(c[1]+2+sin(a)*r*(k>1?.5:.8)+(k>1?1:0)),j%3?1:2,j%3?1:2,C.areia[1+j%4])}},null);
 if(o.jorro)fila.poe(9,q=>{const j=o.jorro;for(let k=0;k<22;k++){const an=k*2.4,r=(5+(k%5)*2.4)*(.7+j*.24),h=max(0,sin(min(1,j/6)*PI)*(8+(k*7)%13)),x=bx+cos(an)*r,y=by+2+sin(an)*r*.4-h;q.caixa(R(x),R(y),k%3?2:3,k%3?2:3,C.areia[1+k%4])}},null);
 return fila.pinta();
}

/* ═══ Cultista ═══ Manto pesado, capuz sem rosto e uma chama viva na palma da mão. */
const CU={quadril:12.4,tronco:11.4,pescoco:7.4,ombro:5,abre:2.3,coxa:6.6,canela:6,braco:6.2,ante:6.2,joelho:.1};
const guardaCu={b:-.4,inc:.08,gira:.1,peD:[-1.8,-2.6,0,0],peE:[2.2,2.6,0,0],maoD:[6.4,-7,-5.6],maoE:[4.8,4,-8],cab:[.4,0,0],ch:1,vem:0,abre:0};
function poseCultista(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaCu,b:-.4+sin(a)*.6,ql:cos(a)*.35,maoD:[6.4,-7,-5.6+sin(a+.8)*.9],maoE:[4.8,4,-8+sin(a+.3)*.5],cab:[.4,0,sin(a+.6)*.5],vem:a,tr:i}}
 if(est==='walk'){const ph=i/8,a=ph*PI*2,e=passo(ph,5.6,2.8),d=passo(ph+.5,5.6,2.8),q=sin(a*2+.5);return {...guardaCu,b:-.8+q*1,inc:.2,gira:-.16*cos(a),ql:sin(a)*.5,peE:[e.f,2.3,e.u,e.ponta],peD:[d.f,-2.3,d.u,d.ponta],maoD:[7,-6.4,-4.8+q*.6],maoE:[3-cos(a)*2,4.6,-8.2],cab:[1,0,-q*.5],vem:a,tr:i,corre:1}}
 if(est==='hit'){
  // 0-5 junta a chama com as duas mãos e ela cresce; 6-7 empurra; 8-11 apaga a mão.
  const p=chave([[0,guardaCu],[2,{...guardaCu,b:-2,inc:-.02,gira:.3,maoD:[3,-3.4,-2],maoE:[3,3.4,-2],ch:1.6,vem:1.4}],[5,{...guardaCu,b:.6,inc:-.2,gira:.5,maoD:[-1,-4.4,8],maoE:[1,4,7],cab:[-.4,0,.6],ch:3,vem:3}],[5.6,{...guardaCu,b:.8,inc:-.22,gira:.5,maoD:[-1.4,-4.4,8.4],maoE:[.6,4,7.4],cab:[-.4,0,.6],ch:3.1,vem:3.2}],[5.95,{...guardaCu,b:-1.4,inc:.4,gira:-.3,peD:[-4.6,-2.6,0,.4],peE:[4.6,2.6,0,0],maoD:[12,-3,0],maoE:[11,3,-.6],ch:0,vem:4.6}],[8,{...guardaCu,b:-1.2,inc:.32,gira:-.2,peD:[-4.6,-2.6,0,.4],peE:[4.6,2.6,0,0],maoD:[10.4,-4.4,-1],maoE:[9.4,4.4,-1.6],ch:0,vem:5.6}],[11.6,{...guardaCu,vem:6.28}]],i);p.tr=i;p.sopro=i===6||i===7?i-5:0;return p;
 }
 if(est==='surge'){
  // Ritual: abre os braços e o símbolo do peito acende; no fim fecha os punhos.
  const p=chave([[0,guardaCu],[2.4,{...guardaCu,b:.4,inc:-.1,maoD:[0,-12,1],maoE:[0,12,1],ch:1.6,abre:.6,vem:1.6}],[6.4,{...guardaCu,b:1.6,inc:-.24,maoD:[-1,-11,9],maoE:[-1,11,9],cab:[-.6,0,.6],ch:2.2,abre:1,vem:4}],[7.4,{...guardaCu,b:-2.4,inc:.24,maoD:[7,-5,-1],maoE:[7,5,-1],ch:.6,abre:1,vem:5}],[9.6,{...guardaCu,vem:6.28}]],i);p.tr=i;p.duas=1;return p;
 }
 return {...chave([[0,{...guardaCu,ch:2}],[2,{...guardaCu,b:.6,inc:-.26,maoD:[-2,-11,3],maoE:[-2,11,3],cab:[-1,0,.8],ch:1.4,vem:2}],[4.4,{...guardaCu,b:-8,inc:.4,peD:[-4,-3,0,.8],peE:[-4,3,0,.8],maoD:[3,-9,-6],maoE:[3,9,-6],cab:[1,0,-2],ch:.6,vem:3}],[7,{...guardaCu,b:-12.4,inc:1,peD:[-6,-3,0,1],peE:[-6,3,0,1],maoD:[4,-10,-4],maoE:[4,10,-4],cab:[2,0,-5],ch:0,vem:4}]],i),queima:i,tr:i};
}
function chama(q,x,y,k,f){const h=3+k*3.4,w=1.4+k*1.5;for(let j=0;j<=h;j++){const u=j/h,l=w*Math.sqrt(max(0,1-(u*1.05-.18)**2))*(1-u*.55),s=sin(f*2.1+u*3.4)*u*1.7;for(let a=-R(l);a<=R(l);a++){const c=u*2.2+abs(a)/(l+.3)*1.6;q.ponto(R(x+a+s),R(y-j),C.fogo[grampo(4.6-c,4)])}}}
function cultista(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseCultista(est,i),J=esqueleto(CU,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,ph=o.vem||0,vai=o.corre?-3.4:0;
 perna(fila,v,D,C.manto,C.vidro,{r:[2.6,2.2,1.9],cano:.6,sola:3.6});perna(fila,v,E,C.manto,C.vidro,{r:[2.6,2.2,1.9],cano:.6,sola:3.6});
 const pano=(k=0)=>(x,y,nx,ny,s=0,l=0)=>{const d=sin(l*5.4+s*.16+ph*.5);return C.manto[grampo(2.6-nx*1.1-ny*.6+d*.75+k+tr(x,y)*.7,4)]};
 // Saia do manto até o tornozelo, com barra dourada que ondula.
 const chao=max(2.6,3.4+J.quadril[2]*.02),barra=[J.quadril[0]*.4+vai,sin(ph)*1,chao];
 fila.poe(v.costas?1.4:-.4,q=>{const a=S(soma(J.quadril,[0,0,3])),m=S(mist(J.quadril,barra,.5)),b=S(barra),k=v.lado?.8:1;
  q.tubo([L2(a,5.2*k),L2(m,6.6*k),L2([b[0],b[1]-4],7.6*k)],(x,y,nx,ny,s,l)=>{const lim=b[1]+sin(x*.9+ph*1.4)*1.1;if(y>lim)return null;const fenda=!v.costas&&(v.lado?l<-.52&&s>7:abs(l+.05)<.13&&s>4);if(fenda)return C.manto[0];if(y>lim-1.6)return C.ouro[(x+R(ph))%3===0?1:2];return pano()(x,y,nx,ny,s,l)})});
 // Tronco com estola dourada e o símbolo.
 fila.poe(0,q=>{const a=S(soma(J.quadril,[0,0,.6])),b=S(soma(J.peito,[0,0,-.6])),k=v.lado?.82:1;q.tubo([L2(a,5.2*k),L2(b,6.2*k)],(x,y,nx,ny,s,l)=>{if(!v.costas&&(v.lado?abs(l+.45)<.14:abs(abs(l)-.36)<.1))return C.ouro[1+((F(s)%4)===0?1:0)];return pano()(x,y,nx,ny,s,l)})});
 if(!v.costas)fila.poe(.6,q=>{const [x,y]=S(soma(mist(J.quadril,J.peito,.6),[v.lado?5:4,0,0])).map(R),c=o.abre>.4?C.fogo[o.abre>.8?4:3]:C.ouro[3];for(const [a,b] of [[0,-2],[-1,-1],[1,-1],[-2,0],[0,0],[2,0],[-1,1],[1,1],[0,2]])if(!v.lado||a<1)q.ponto(x+a,y+b,c);q.ponto(x,y,o.abre>.4?C.fogo[4]:C.fogo[1])},null);
 fila.poe(2.2,q=>{const a=S(soma(J.quadril,[0,0,1])),w=v.lado?4.2:5.4;q.tubo([[a[0]-w,a[1],1],[a[0]+w,a[1],1]],volume(C.ouro,{claro:-.24}));if(!v.costas){const s=sin(ph)*.8;q.linha(a[0]+(v.lado?-3:2),a[1]+1,a[0]+(v.lado?-3:2)+s,a[1]+7,C.ouro[2]);q.ponto(a[0]+(v.lado?-3:2)+s,a[1]+7,C.ouro[3])}});
 // Mangas largas: abrem na boca e caem com o peso.
 for(const l of [E,D])fila.poe(v.z(mist(l.cotovelo,l.mao,.5))+(l===D?.5:0)+(v.costas?0:1.6),q=>{
  const a=S(l.ombro),c=S(l.cotovelo),m=S(l.mao),p=S(mist(l.cotovelo,l.mao,.8)),cai=S(soma(mist(l.cotovelo,l.mao,.62),[-.4,0,-4.6]));
  q.bola(m[0],m[1],1.8,1.7,volume(C.pele));q.tubo([L2(a,3),L2(c,2.9),L2(p,2.9)],pano(v.lado&&l===E?-.8:0));q.poli([c[0]-1.6,c[1]+1,p[0]+1.8,p[1],cai[0]+1.4,cai[1],cai[0]-1.6,cai[1]-.6],(x,y)=>C.manto[grampo(1.6+tr(x,y),2)]);q.linha(p[0]-1.4,p[1]+2,p[0]+1.4,p[1]-2,C.ouro[2]);
 });
 const [hx,hy]=S(J.cabeca),x=R(hx),y=R(hy),zc=v.z(J.cabeca)*.8+(v.costas?6:5);
 // Capuz pontudo; dentro só há dois olhos.
 fila.poe(zc,q=>{
  const pt=v.lado?[x+5.4+(o.corre?1.6:0),y-7]:[x+sin(ph)*.6,y-10.6];q.tubo([[x+(v.lado?1:0),y-2.4,6],[...pt,1]],pano(.2));q.bola(x,y,v.lado?6.4:7,6.8,pano(.1));q.tubo(v.lado?[[x-3,y+6,2.4],[x+4,y+6.4,3]]:[[x-5,y+6,2.6],[x+5,y+6,2.6]],pano(-.3));
  if(!v.costas){if(v.lado)q.bola(x-3.4,y+.8,3.3,4.8,()=>C.manto[0]);else{q.bola(x,y+.8,4.8,5,()=>C.manto[0])}}
 });
 if(!v.costas)fila.poe(zc+.2,q=>{
  const ac=o.ch>1.3||o.abre>.4,c1=C.fogo[ac?3:2],c2=C.fogo[ac?4:3];
  if(v.lado){for(let k=-5;k<=5;k++)q.ponto(x-1-R(sqrtBorda(k)),y+k,C.ouro[k<0?3:2]);q.caixa(x-5,y,2,ac?2:1,c1);q.ponto(x-5,y,c2)}
  else{for(let k=-4;k<=4;k++){const w=R(4.9*Math.sqrt(1-(k/5.4)**2));q.ponto(x-w,y+k+1,C.ouro[k<0?3:2]);q.ponto(x+w,y+k+1,C.ouro[k<0?2:1])}q.linha(x-3,y-4,x+3,y-4,C.ouro[3]);for(const s of [-1,1]){q.caixa(x+(s<0?-3:2),y,2,ac?2:1,c1);q.ponto(x+(s<0?-2:2),y,c2)}}
 },null);
 // A chama na palma (nas duas, no ritual).
 if(o.ch>.15)for(const l of o.duas?[D,E]:[D])fila.poe(v.costas?v.z(l.mao)-2:12,q=>{const p=S(soma(o.duas||o.ch<1.5?l.mao:mist(D.mao,E.mao,.5),[1.4,0,2.4]));chama(q,p[0],p[1],o.ch*.62+sin(o.tr*2.2)*.12,o.tr);if(o.ch>2)for(let k=0;k<5;k++){const a=k*1.3+i,r=4+o.ch*1.6;q.ponto(p[0]+cos(a)*r,p[1]-3+sin(a)*r*.8,C.fogo[3])}},'#3a0d06');
 if(o.sopro)fila.poe(v.costas?-9:12,q=>{const k=o.sopro;for(const w of [-.5,-.2,.1,.4]){const a=S(soma(J.peito,[14+k*2,sin(w)*9*k,-.6+w*4])),b=S(soma(J.peito,[17+k*5,sin(w)*16*k,-.6+w*7]));q.linha(a[0],a[1],b[0],b[1],C.fogo[k===1?4:2])}},null);
 if(o.queima>=3)fila.poe(9,q=>{for(let k=0;k<8;k++){const u=((i-3)/5+k*.13)%1,a=k*2.4;q.caixa(R(CX+cos(a)*9+sin(u*6+k)*2),R(PE-4-u*20+(k%3)),u<.5?2:1,u<.5?2:1,C.fogo[grampo(4-u*4,4)])}},null);
 return fila.pinta();
}
function sqrtBorda(k){return 1.6*(1-(k/6)**2)}

/* ═══ Escorpião de obsidiana ═══ Vidro negro com lava nas juntas; a cauda arma e desce por cima da cabeça. */
const PAT=[[4,3.6,9.6,9.4],[1.2,4,3.4,12],[-1.8,4,-3,12.2],[-4.6,3.6,-8.6,10.4]];
function poseEscorpiao(est,i){
 // ca: cauda (0 em guarda, -1 recolhida, 1 no bote) · pi: pinças abertas · pf: pinças para a frente
 const o={b:0,f:0,inc:0,ca:0,ba:0,pi:.3,pf:0,pes:[],luz:.4},pe=(k,s,f,u)=>o.pes.push([k,s,f,u]);
 if(est==='idle'){const a=i/6*PI*2;Object.assign(o,{b:sin(a)*.5,ca:sin(a+.6)*.09,ba:cos(a)*1.6,pi:i===1||i===2?.8:.25,luz:.45+.35*sin(a)});for(const s of [-1,1])for(let k=0;k<4;k++)pe(k,s,0,0);return o}
 if(est==='walk'){const a=i/8*PI*2;Object.assign(o,{b:.2+sin(a*2)*.6,ca:-.06+sin(a*2+1)*.06,ba:sin(a)*2.4,pi:.2+.3*max(0,sin(a*2)),pf:cos(a)*.8,luz:.5});for(const s of [-1,1])for(let k=0;k<4;k++){const p=passo(i/8+((k+(s>0?1:0))%2)*.5+k*.07,4,3.4);pe(k,s,p.f,p.u)}return o}
 if(est==='hit'){
  // 0-4 abre as pinças e recolhe a cauda, que acende; 5-6 ferroa por cima da cabeça; 7-11 solta e recolhe.
  Object.assign(o,chave([[0,o],[2,{...o,b:-1.6,f:-2,ca:-.6,pi:1,pf:-1,luz:.8}],[4.2,{...o,b:-2,f:-3.4,inc:-.1,ca:-1,pi:1,pf:-1.6,luz:1.2}],[5,{...o,b:1.6,f:3,inc:.12,ca:.92,pi:.6,pf:1,luz:1.2}],[6.4,{...o,b:1,f:4,inc:.14,ca:1,pi:.2,pf:1.4,luz:1}],[8,{...o,b:.4,f:2,ca:.6,pi:.2,pf:.4,luz:.5}],[11.6,o]],i));o.pes=[];o.pica=i===5||i===6?i-4:0;for(const s of [-1,1])for(let k=0;k<4;k++)pe(k,s,-(o.f)*.5,0);return o;
 }
 // A cauda chicoteia, perde a força e desaba no chão; as patas se abrem, as placas racham e a lava esfria.
 Object.assign(o,chave([[0,{b:2,f:-2,inc:.2,ca:-.8,tomba:0,pi:1,pf:-1,luz:1.4,deita:0,racha:0}],[1,{b:3,f:-1,inc:.1,ca:.25,tomba:.06,pi:1,pf:0,luz:1.5,deita:0,racha:.1}],[2,{b:.6,f:0,inc:-.04,ca:-.5,tomba:.34,pi:.8,pf:0,luz:1.3,deita:.4,racha:.4}],[3.2,{b:-4.4,f:0,inc:0,ca:-.4,tomba:.8,pi:.9,pf:.6,luz:1.1,deita:1,racha:1}],[4.2,{b:-3.2,f:0,inc:0,ca:-.4,tomba:1.02,pi:1,pf:.6,luz:.8,deita:.92,racha:1.2}],[5.2,{b:-4.2,f:0,inc:0,ca:-.4,tomba:.95,pi:.8,pf:.6,luz:.45,deita:1,racha:1.2}],[7,{b:-4.2,f:0,inc:0,ca:-.4,tomba:1,pi:.7,pf:.6,luz:0,deita:1,racha:1.3}]],i));
 o.pes=[];o.ba=0;o.morta=i>3;for(const s of [-1,1])for(let j=0;j<4;j++)pe(j,s,i<3?sin(i*2.6+j*2+s)*1.6:0,i<3?max(0,sin(i*3.1+j*1.7+s))*3:0);return o;
}
function escorpiao(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE,.6),o=poseEscorpiao(est,i),fila=new Fila(t,v),S=v.p,k=o.deita||0,vid=volume(C.vidro,{grao:.1}),lon=volume(C.vidro,{claro:-.12}),lava=q=>C.lava[grampo(.6+o.luz*3.2*q,4)];
 const G=p=>[p[0]*cos(o.inc)+o.f,p[1]*(v.lado?1:1.32),p[2]+o.b+p[0]*sin(o.inc)];
 for(const [n,s,df,du] of o.pes){const [hf,hl,pf,pl]=PAT[n],q=G([hf,s*hl,6.4]);let p=[pf+df,s*pl*(v.lado?1:1.36),.8+du];if(k)p=mist(p,[pf*1.22,s*pl*(v.lado?1.12:1.42),.5],k);const [j,fim]=dobra(q,p,7.2,8.4,[0,s*(.7+k*.6),1-k*.8]);
  fila.poe(v.lado?-s*(8-n*.4):-3+n*(v.costas?.3:-.3),c=>{const cs=s>0&&v.lado?lon:vid;c.tubo([L2(S(q),1.7),L2(S(j),1.3)],cs);c.tubo([L2(S(j),1.2),L2(S(fim),.5)],cs);const e=S(j).map(R);c.ponto(e[0],e[1],lava(.8));const z=S(fim);c.ponto(z[0],z[1],lava(.5))})}
 // Cauda: seis gomos num arco que se fecha no bote.
 const seg=[],b0=G([-7.6,0,7]);let ang=PI*.86-o.ca*.1,p=b0;const curva=[-.36,-.4,-.44,-.46,-.42,-.36].map((c,n)=>c*(1+o.ca*[.05,.12,.2,.3,.3,.2][n])-(o.ca>0?o.ca*.09:o.ca*.03));
 const comp=[4.2,4.4,4.6,4.8,4.6,4].map(c=>c*(1+max(0,o.ca)*.34));
 for(let n=0;n<6;n++){p=soma(p,[cos(ang)*comp[n],o.ba*.16*(n+1)*.4,sin(ang)*comp[n]]);seg.push(p);ang+=curva[n]}
 let fer=soma(seg[5],[cos(ang)*6,0,sin(ang)*6-(o.ca>0?1:0)]);
 if(o.tomba){ // caída, a cauda se estica no chão atrás dele, numa curva mole
  let q=[b0[0],b0[1],2.6],h=PI-(v.lado?.1:.3);const w=o.tomba,cai=(a,n)=>{q=soma(q,[cos(h)*n,-sin(h)*n*-1,0]);q[2]=1.8;h+=v.lado?.17:.36;const m=mist(a,q,w);m[2]=max(1.6,m[2]+sin(min(1,w)*PI)*3);return m};
  for(let n=0;n<6;n++)seg[n]=cai(seg[n],4.5);fer=cai(fer,5.6);
 }
 [b0,...seg].forEach((a,n,l)=>{if(!n)return;const z=v.lado?1+n*.4:(v.costas?1:-1)*(8-n*.2)+(o.ca>.3&&!v.costas?n*3.4:0)-(o.ca>.3&&v.costas?n*3:0);fila.poe(z,c=>{const r=3.3-n*.26;c.tubo([L2(S(mist(l[n-1],a,.14)),r*.8),L2(S(mist(l[n-1],a,.62)),r),L2(S(a),r*.76)],vid);const q=S(mist(l[n-1],a,.1)).map(R);c.ponto(q[0],q[1],lava(1));c.ponto(q[0]+1,q[1],lava(.7));c.ponto(q[0],q[1]+1,lava(.8))})});
 fila.poe(v.lado?6:(v.costas?1:-1)*5+(o.ca>.3?(v.costas?-24:24):0),c=>{const a=S(seg[5]),b=S(mist(seg[5],fer,.5)),e=S(fer);c.bola(a[0],a[1],3.2,3.1,(x,y,nx,ny)=>nx*nx+ny*ny<.24+o.luz*.12?lava(1.2):vid(x,y,nx,ny));c.tubo([L2(b,1.7),L2(e,.4)],(x,y,nx,ny,s)=>lava(1.2-s*.05));c.ponto(e[0],e[1],C.veneno[2])});
 // Corpo em placas, com lava entre elas.
 const pl=[[-7.4,3.6],[-4,4.8],[-.4,5.4],[3.4,5]];pl.forEach(([f,r],n)=>fila.poe(v.lado?.2+n*.1:(v.costas?-n:n)*.4,c=>{const w=o.racha||0,[x,y]=S(G([f+(f+2)*.17*w,w*(n&1?1.5:-1.2),7+(n&1?-.5:.7)*w]));c.bola(x,y,v.lado?4:r*1.26,v.lado?r*.82:4.2,vid);if(v.lado)c.linha(x+2,y-r*.5,x+2.6,y+r*.4,lava(.9));else{const d=v.costas?2:-2;c.linha(x-r*.8,y+d,x-1,y+d+1,lava(.8));c.linha(x+1,y+d+1,x+r*.8,y+d,lava(.8));c.ponto(x,y+d+1,lava(1.2))}c.ponto(x-1,y-2,C.vidro[5])}));
 // Pinças: braço dobrado e tesoura que abre.
 for(const s of [-1,1]){const q=G([4.6,s*4,6.6]),c1=G([8.4+o.pf,s*9.4,8]),m=G([13.4+o.pf*1.4,s*(6.4+o.pi*1.4+(v.lado?0:1.6)),7]);
  fila.poe(v.lado?(s<0?7:-7):v.costas?-6:6,c=>{const cs=s>0&&v.lado?lon:vid;c.tubo([L2(S(q),1.8),L2(S(c1),1.9),L2(S(m),2.2)],cs);const e=S(c1).map(R);c.ponto(e[0],e[1],lava(.9));
   const mm=S(m);c.bola(mm[0],mm[1],3.7,3.2,cs);for(const w of [-1,1]){const jl=v.lado?0:s*1.8,a=G([15+o.pf*1.4,jl+s*6.4+w*(1.2+o.pi*1.4),7+w*(v.lado?1+o.pi*1.6:.3)]),b=G([21+o.pf*1.4-o.pi*.6,jl+s*6+w*(.4+o.pi*2.8),7+w*(v.lado?.3+o.pi*2.8:.3)]);c.tubo([L2(S(m),2.2),L2(S(a),1.8),L2(S(b),.5)],cs);const z=S(b);c.ponto(z[0],z[1],lava(1))}});
 }
 if(!v.costas)fila.poe(v.lado?5:5.4,c=>{const [x,y]=S(G([7,0,7.4])).map(R);c.bola(x,y,v.lado?3.4:4.2,3.2,vid)});
 if(!v.costas)fila.poe(v.lado?5.1:5.5,c=>{const [x,y]=S(G([7,0,7.4])).map(R),l=o.morta?C.vidro[0]:C.lava[3];if(v.lado){c.caixa(x-2,y-1,2,1,l);c.ponto(x,y-2,l);c.ponto(x-3,y+2,C.lava[1])}else{for(const s of [-3,-1,1,3])c.ponto(x+s-(s>0?1:0),y-1-(abs(s)<2?1:0),l);c.ponto(x-2,y+2,C.lava[1]);c.ponto(x+1,y+2,C.lava[1])}},null);
 if(o.pica)fila.poe(v.costas?-30:30,c=>{const [x,y]=S(fer);for(const [a,b] of o.pica===1?[[0,0],[-1,0],[1,0],[0,-1],[0,1]]:[[-4,1],[4,1],[-3,-3],[3,-3],[0,-5],[-6,3],[6,3]])c.caixa(R(x+a),R(y+b),o.pica===1?1:2,o.pica===1?1:2,C.veneno[o.pica===1?2:1])},null);
 return fila.pinta();
}
const Q={idle:6,walk:8,hit:12,morte:8};
module.exports={N,CX,PE,C,monte,seres:{sandworm2:{desenha:cabe(verme),quadros:{idle:8,walk:8,hit:12,surge:9,afunda:8,morte:8},zoom:[12,18,72,68]},cultist:{desenha:B.caiDeLado(cultista),quadros:{idle:6,walk:8,hit:12,surge:10,morte:8},zoom:[14,22,68,64]},scorpion:{desenha:escorpiao,quadros:Q,zoom:[8,20,80,72]}}};
