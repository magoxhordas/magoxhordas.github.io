/* Diabrete, Cavaleiro Demoníaco e Morcego de Lava. */
const {Tela,cabe}=require('./escultor.cjs'),B=require('./boneco.cjs'),{chave,L2,perna,braco}=require('./piratas.cjs');
const {TINTA,soma,norma,mist,u01,suave,tr,grampo,vista,passo,esqueleto,Fila,volume,rastro}=B;
const {sin,cos,PI,min,max,abs,round:R,floor:F,hypot}=Math;
const N=96,CX=48,PE=76;
const C={
 rubro:['#2a0912','#5a121b','#96221f','#cf4128','#f27a44','#ffc08a'],asa:['#22070f','#4a0f18','#7c1c1d','#b03a24','#d9652f'],brasa:['#6b1408','#c43a0c','#ff7a1c','#ffc24a','#fff3b8','#ffffff'],
 aco:['#0b0b14','#181924','#2a2c3c','#444859','#6f7488','#b6bccb'],capa:['#24060e','#560d18','#8f1822','#c42c2c','#e8644a'],chifre:['#4a0d14','#96201f','#d8402c','#ff8f5a'],
 pelo:['#0b0810','#17111c','#261c2a','#3a2c3c','#57434f'],membrana:['#3c0f10','#7a1f14','#b8401a','#e8722a','#ffb050'],osso:['#8d7a5c','#e6d8ad','#fffdf0'],lamina:['#2a2f42','#6d7890','#c3cfde','#ffffff'],ouro:['#5a2f10','#a8661d','#e2a836','#ffdc72']
};
/* Asa de couro: três dedos e a pele entre eles. bat vai de -1 (embaixo) a 1 (em cima); fecha encolhe. */
function asa(q,raiz,s,bat,k,cs,osso,fecha=0,lado=false){
 const al=18*k*(1-fecha*.55),so=bat*.92+.16,cot=[raiz[0]+s*al*.42*cos(so*.7),raiz[1]-al*.34*sin(so)-al*.2],pul=[cot[0]+s*al*.4*cos(so),cot[1]-al*.46*sin(so)+(bat<0?al*.1:0)];
 const dedos=[[.62,-.12],[.4,.42],[.04,.66],[-.3,.62]].map(([a,b],n)=>[pul[0]+s*al*a*(1-fecha*.6),pul[1]+al*b*(1-.3*max(0,bat))-al*.24*bat*(n<2?1:.4)]);
 const base=[raiz[0]+s*1,raiz[1]+al*.34],p=[raiz,cot,pul,dedos[0]];
 for(let n=0;n<dedos.length;n++){const a=dedos[n],b=dedos[n+1]||base,m=[(a[0]+b[0])/2*.72+pul[0]*.28,(a[1]+b[1])/2*.72+pul[1]*.28];p.push(m,b)}
 const pl=p.flat(),mx=max(...p.map(e=>abs(e[0]-raiz[0])))||1;
 q.poli(pl,(x,y)=>cs[grampo(1.1+(1-abs(x-raiz[0])/mx)*1.1+(y-raiz[1])/al*1.5+(bat>0?.5:0)+tr(x,y)*.9,4)]);
 for(const d of dedos)q.linha(pul[0],pul[1],d[0],d[1],osso[1]);q.tubo([[...raiz,1.7],[...cot,1.4],[...pul,1.1]],osso.length>3?volume(osso):()=>osso[1]);q.linha(pul[0],pul[1],pul[0]+s*1,pul[1]-3,C.osso[1]);
}
/* ═══ Diabrete ═══ Barrigudo, asas curtas e um pavio de fogo no lugar do cabelo. */
function poseDiabrete(est,i){
 const o={alt:9,inc:.08,bat:0,inch:1,luz:.25,riso:0,br:[0,0],per:0,cabo:0,f:0};
 if(est==='idle'){const a=i/6*PI*2;return {...o,alt:9+sin(a)*1.5,bat:cos(a),luz:.25+.15*sin(a),br:[sin(a+.6)*1.2,sin(a+1.4)*1.2],per:sin(a)*.8,cabo:a,riso:i>3?1:0}}
 if(est==='walk'){const a=i/8*PI*4;return {...o,alt:9.6+sin(a)*1.6,inc:.5,bat:cos(a),luz:.35,br:[-3+sin(a),-3-sin(a)],per:-3+sin(a)*.8,cabo:a,riso:1,corre:1}}
 if(est==='hit'){
  // Pavio aceso: incha a cada batida e racha de luz.
  const k=i/9;return {...o,alt:9+k*3+(i&1?.8:0),bat:i&1?.9:-.3,inch:1+k*.34+(i&1?.05:0),luz:.5+k*.9,br:[4+k*3,4+k*3],per:-k*2,cabo:i*1.4,riso:2,treme:(i&1?1:-1)*k*1,inc:.02};
 }
 const p=chave([[0,{...o,inch:1.1,luz:.8,riso:3}],[2,{...o,alt:14,inc:-.6,inch:.94,luz:.4,bat:.9,br:[4,4],per:3,cabo:2,riso:3}],[5,{...o,alt:3,inc:-1.2,inch:.9,luz:.15,bat:-.6,br:[3,3],per:3,cabo:4,riso:3}],[7,{...o,alt:1,inc:-1.3,inch:.86,luz:0,bat:-.9,br:[2,2],per:3,cabo:5,riso:3}]],i);return {...p,fumo:i};
}
function diabrete(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseDiabrete(est,i),fila=new Fila(t,v),S=v.p,tx=o.treme||0,r=o.inch,cor=volume(C.rubro);
 const pc=[o.f,0,o.alt+7],cb=[o.f+sin(o.inc)*10,0,o.alt+7+cos(o.inc)*10.4*r**.5],P=p=>{const [x,y]=S(p);return [x+tx,y]};
 // Rabo com ponta de seta.
 fila.poe(v.costas?2:-2,q=>{const p=[0,1,2,3,4].map(k=>P(soma(pc,[-4-k*(o.corre?3.4:2),sin(o.cabo-k*.8)*k*.9,-4-k*.6+k*k*.5+(o.corre?k:0)])));q.tubo(p.map((a,k)=>L2(a,1.5-.22*k)),cor);const e=p[4];q.poli([e[0]-2.4,e[1]+.6,e[0],e[1]-4,e[0]+2.8,e[1]+.6],()=>C.rubro[3])});
 for(const s of v.lado?[1,-1]:[-1,1])fila.poe(v.lado?(s>0?-3:-1):v.costas?3:-3,q=>asa(q,v.lado?P(soma(pc,[-3,s,5])):P(soma(pc,[-2,s*3.4*(v.costas?-1:1)*(v.costas?-1:1),5])),v.lado?1:(v.costas?-s:s),o.bat*(v.lado&&s>0?.8:1),v.lado?.78:.86,s>0&&v.lado?C.asa.map((c,n)=>C.asa[max(0,n-1)]):C.asa,C.rubro));
 for(const s of [-1,1])fila.poe(v.lado?-s*2-1:-1,q=>{const a=P(soma(pc,[-.4,s*2.6,-4])),b=P(soma(pc,[1+o.per,s*3,-8])),c=P(soma(pc,[3.4+o.per,s*3.2,-9.4]));q.tubo([L2(a,2.3),L2(b,1.6),L2(c,1.3)],v.lado&&s>0?volume(C.rubro,{claro:-.16}):cor);q.ponto(c[0],c[1],C.osso[1])});
 // Barriga de fornalha.
 fila.poe(0,q=>{const [x,y]=P(pc);q.bola(x,y,(v.lado?5.6:6)*r,6.2*r,cor);if(!v.costas){const bx=x-(v.lado?2.2:0),k=o.luz;q.bola(bx,y+.8,(v.lado?3.4:4.2)*r,4.4*r,(a,b,nx,ny)=>{const d=nx*nx+ny*ny;if(((R(a*1.3+b*.7)+90)%5===0)&&k>.5)return C.brasa[5];return C.brasa[grampo(1.2+k*2.6+(1-d)*1.7+tr(a,b)*.7,k>1?5:4)]})}else if(o.luz>.6)for(const [a,b] of [[-2,-2],[-1,-1],[0,0],[0,1],[1,2],[2,1]])q.ponto(x+a,y+b,C.brasa[3])});
 for(const [n,s] of [[0,-1],[1,1]])fila.poe(v.lado?-s*4:v.costas?-1:3,q=>{const a=P(soma(pc,[1,s*5*r,3])),h=o.br[n],b=P(soma(pc,[3.4+(o.corre?-6:0),s*(7.4*r+max(0,h)*.3),-.4+h*.8])),c=P(soma(pc,[5+(o.corre?-9:0),s*(7+max(0,h)*.5),1+h*1.6]));q.tubo([L2(a,1.7),L2(b,1.5),L2(c,1.6)],v.lado&&s>0?volume(C.rubro,{claro:-.16}):cor);for(const w of [-1,0,1])q.ponto(c[0]+w,c[1]-(o.corre?0:2),C.osso[1])});
 const [hx,hy]=P(cb),x=R(hx),y=R(hy),zc=v.costas?5:6;
 for(const s of v.lado?[1,-1]:[-1,1])fila.poe(zc-.4,q=>{const a=v.lado?[x+1+(s>0?-3:0),y-4]:[x+s*4.4,y-3.6];q.tubo([[...a,1.9],[a[0]+(v.lado?2:s*2.6),a[1]-4,1.2],[a[0]+(v.lado?1:s*1.8),a[1]-7.4,.4]],volume(C.chifre));if(!v.lado)q.tubo([[x+s*6,y+.4,1.7],[x+s*10.4,y-2,.4]],cor)});
 // Cabelo de fogo: o pavio.
 fila.poe(zc-.2,q=>{const h=4+o.luz*5;for(let j=0;j<h;j++){const u=j/h,w=2.6*(1-u)+.6,g=sin(o.cabo*1.7+j*.7)*u*2+(o.corre&&v.lado?u*5:0);for(let a=-R(w);a<=R(w);a++)q.ponto(R(x+a+g),R(y-5-j),C.brasa[grampo(4.4-u*2.6-abs(a)*.7,4)])}},'#4a0d08');
 fila.poe(zc,q=>{q.bola(x,y,v.lado?6.2:6.8,5.8,cor);if(!v.costas)q.bola(x-(v.lado?1.8:0),y+2.6,v.lado?4.4:5.2,3.2,volume(C.rubro,{claro:.05}))});
 if(!v.costas)fila.poe(zc+.2,q=>{const m=o.riso,olho=(a,s)=>{if(m===3){q.linha(a,y-2,a+2,y,TINTA);q.linha(a+2,y-2,a,y,TINTA)}else{q.poli([a-1,y-2-(s<0?1:0),a+3,y-2-(s>0?1:0)+(s<0?1:0),a+3,y+1,a,y+1],()=>C.rubro[0]);q.caixa(a,y-1,2,2,C.brasa[m===2?5:3]);q.ponto(a+(s<0?1:0),y,m===2?C.brasa[3]:C.rubro[0])}};
  if(v.lado){olho(x-5,1);q.caixa(x-6,y+3,5,m===2?3:1,C.rubro[0]);q.ponto(x-5,y+3,C.osso[2]);q.ponto(x-3,y+3,C.osso[2]);if(m===2)q.ponto(x-4,y+5,C.brasa[3])}
  else{olho(x-4,-1);olho(x+2,1);q.linha(x-4,y+2,x-3,y+3,C.rubro[0]);q.linha(x+4,y+2,x+3,y+3,C.rubro[0]);q.caixa(x-3,y+3,7,m===2?3:1,C.rubro[0]);for(const a of [-2,0,2])q.ponto(x+a,y+3,C.osso[2]);if(m===2){q.caixa(x-1,y+5,3,1,C.brasa[3])}}
 },null);
 if(o.fumo>3)fila.poe(9,q=>{for(let k=0;k<5;k++){const u=((o.fumo-3)/5+k*.2)%1;q.caixa(R(CX+sin(u*7+k)*3+k*2-4),R(PE-8-u*18),2,2,['#6b6470','#4b4550','#2e2a33'][F(u*3)])}},null);
 return fila.pinta();
}

/* ═══ Cavaleiro demoníaco ═══ Armadura negra, chifres em brasa, escudo com caveira e espada comprida. */
const KV={quadril:14.4,tronco:13.4,pescoco:7.6,ombro:8.4,abre:3.4,coxa:7.8,canela:7.4,braco:7.2,ante:7.2,joelho:.16};
const guardaKv={b:-.8,inc:.06,gira:.2,peD:[-3,-4.8,0,0],peE:[3,4.8,0,0],maoD:[6.4,-10,-8],maoE:[7,8,-6],esp:[.52,-.36,.78],cab:[0,0,0],vem:0,luz:0};
function poseCavaleiro(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaKv,b:-.8+sin(a)*.7,maoD:[6.4,-10,-8+sin(a+.9)*.7],maoE:[7,8,-6+sin(a+.4)*.6],esp:[.52,-.36,.78+.05*sin(a)],cab:[0,0,sin(a+.6)*.4],vem:a}}
 if(est==='walk'){const ph=i/8,a=ph*PI*2,e=passo(ph,7,3.8),d=passo(ph+.5,7,3.8),q=sin(a*2+.5);return {...guardaKv,b:-1.4+q*1.4,inc:.18,gira:.1-.2*cos(a),ql:sin(a)*.9,l:sin(a)*.6,peE:[e.f+.4,3.9,e.u,e.ponta],peD:[d.f+.4,-3.9,d.u,d.ponta],maoD:[2+cos(a)*2.6,-10.4,-9+abs(cos(a))],maoE:[8.4,6,-4.4-q*.6],esp:[-.2,-.42,-.8],cab:[.8,0,-q*.6],vem:a*1,corre:1}}
 if(est==='hit'){
  // Dois golpes: 0-3 arma, 4-5 varre de um lado ao outro, 6-8 gira o pulso e ergue, 9-10 desce rachando, 11-13 volta.
  const p=chave([[0,guardaKv],[2.6,{...guardaKv,b:-3,inc:-.04,gira:1,peD:[-5,-5,0,0],peE:[4,4.8,0,0],maoD:[-7,-8.4,1],maoE:[9,5,-3],esp:[-.8,-.5,.3],cab:[.6,-.6,0],vem:1,luz:.6}],[3.4,{...guardaKv,b:-3.4,inc:-.06,gira:1.1,peD:[-5,-5,0,0],peE:[4,4.8,0,0],maoD:[-7.6,-8,1.4],maoE:[9,5,-3],esp:[-.84,-.46,.28],vem:1.4,luz:1}],
   [5,{...guardaKv,b:-3,inc:.34,gira:-.8,peD:[-5,-4.8,0,.4],peE:[8,4.8,0,0],maoE:[-3,10,-6],cab:[1,0,0],vem:3,luz:1}],[6.4,{...guardaKv,b:-2.4,inc:.24,gira:-.7,peD:[-4,-4.8,0,.3],peE:[7.4,4.8,0,0],maoD:[2,3,-1],maoE:[-2,10,-6],esp:[-.2,.7,.6],cab:[.6,0,0],vem:4,luz:.8}],[8.2,{...guardaKv,b:1,inc:-.2,gira:.3,peD:[-4,-4.8,0,0],peE:[7.4,4.8,1.6,-.2],maoD:[-2,-4,14],maoE:[5,8,1],esp:[-.7,.05,.7],cab:[-.6,0,.4],vem:5,luz:1}],
   [9,{...guardaKv,b:-3.4,inc:.6,gira:-.3,peD:[-6,-4.8,0,.6],peE:[9.4,4.8,0,0],maoD:[12,-2.4,-3],maoE:[-2,10,-5],esp:[.94,0,-.34],cab:[1,0,0],vem:6,luz:1}],[10.4,{...guardaKv,b:-4.6,inc:.7,gira:-.36,peD:[-6,-4.8,0,.7],peE:[10,4.8,0,0],maoD:[11.4,-2,-8.6],maoE:[-2,10,-5],esp:[.9,0,-.44],cab:[1.4,0,-.4],vem:7,luz:.5}],[13.6,{...guardaKv,vem:9}]],i);
  if(i===4||i===5){const g=a=>({m:[cos(a)*10+1,sin(a)*9-1,.4-1.6*(a+2.3)/3.2],d:[cos(a),sin(a),.1-.1*(a+2.3)]}),at=i===4?-.7:.95,q=g(at);p.maoD=q.m;p.esp=q.d;p.rastro=[];const de=max(-2.4,at-1.5);for(let k=0;k<=10;k++)p.rastro.push(g(de+(at-de)*k/10))}
  if(i===9){p.rastro=[];for(let k=0;k<=9;k++){const a=2.1-k/9*2.45;p.rastro.push({m:[cos(a)*11+1,-2.4,sin(a)*11+1],d:[cos(a),0,sin(a)]})}}
  p.faisca=i===10||i===9?i-8:0;return p;
 }
 return {...chave([[0,{...guardaKv,luz:1}],[1.8,{...guardaKv,b:0,inc:-.24,maoD:[-2,-12,1],maoE:[-2,12,1],esp:[-.3,-.6,.7],cab:[-1,0,.6],vem:1,luz:1}],[4,{...guardaKv,b:-9,inc:.24,peD:[-5,-5,0,.9],peE:[-3.6,5,0,.9],maoD:[8,-4,-7],maoE:[2,10,-9],esp:[.1,.05,-1],cab:[1,0,-1.4],vem:2,luz:.6}],[6,{...guardaKv,b:-11,inc:.8,peD:[-7,-5.4,0,1],peE:[-6,5.4,0,1],maoD:[6,-10,-6],maoE:[4,10.6,-6],esp:[.5,-.8,0],cab:[1.4,0,-2.6],vem:3,luz:.2}],[7,{...guardaKv,b:-12,inc:1.2,peD:[-8,-5.6,0,1],peE:[-8,5.6,0,1],maoD:[5,-10.4,-3],maoE:[5,10.6,-3],esp:[.5,-.8,0],cab:[1.4,0,-3],vem:3,luz:0}]],i),fim:i>=5,cai:i};
}
function espada(fila,v,mao,d,l,luz,z=.7){
 d=norma(d);const S=v.p;fila.poe(v.z(soma(mao,d,6))+z,q=>{
  const at=k=>S(soma(mao,d,k)),a=at(2),e=at(l+2.4),L=hypot(e[0]-a[0],e[1]-a[1])||1,nx=-(e[1]-a[1])/L,ny=(e[0]-a[0])/L;
  q.tubo([L2(a,1.9),L2(at(l*.7),1.7),L2(e,.4)],(x,y,ax,ay,s,w)=>abs(w)<.2?(luz>.5&&F(s)%4<2?C.brasa[3]:C.lamina[1]):(ax*nx+ay*ny)*(ny<0?1:-1)>0?C.lamina[3]:C.lamina[2]);
  const g=at(1.4),gx=nx*3.6,gy=ny*3.6;if(L>6)q.tubo([[g[0]-gx,g[1]-gy,1.1],[g[0]+gx,g[1]+gy,1.1]],volume(C.chifre));else q.bola(g[0],g[1],3.4,1.6,volume(C.chifre));const p=at(-3);q.tubo([L2(at(0),1.1),L2(p,1.4)],volume(C.aco));q.ponto(p[0],p[1],C.brasa[2]);
 });
 return S(soma(mao,d,l+2.4));
}
function cavaleiro(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseCavaleiro(est,i);if(!v.lado&&est==='hit'&&(i===9||i===10))o.maoD=soma(o.maoD,[0,-(v.costas?7:3),0]);
 const J=esqueleto(KV,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,ac=volume(C.aco,{claro:.02}),br=C.brasa[grampo(1.6+o.luz*2.4,4)],ph=o.vem||0;
 perna(fila,v,D,C.aco,C.aco,{r:[3.4,3,2.6],cano:.4,sola:4.4,barra:C.chifre[1]});perna(fila,v,E,C.aco,C.aco,{r:[3.4,3,2.6],cano:.4,sola:4.4,barra:C.chifre[1]});
 // Capa rasgada que segue o corpo com atraso.
 const cp=[0,1,2,3,4].map(k=>soma(mist(soma(J.peito,[-3.4,0,2.4]),[J.quadril[0]-6,J.quadril[1],5],k/4),[-(o.corre?2.6:.5)*k*.9+sin(ph-k*.7)*.5*k,sin(ph-k*.8+1)*.5*k,(o.corre?1:0)*k*.6]));
 fila.poe(v.costas?5:-5,q=>{const f=S(cp[4])[1],k=v.lado?.6:1;q.tubo(cp.map((p,n)=>L2(S(p),(5.6+n*.62)*k)),(x,y,nx,ny,s,l)=>{if(y>f+4-((x*5+7)%6)*.8)return null;const d=sin(l*6+s*.12+ph*.6);return C.capa[grampo(2.4-nx*.8-ny*.3+d*.9+tr(x,y)*.6,4)]})});
 fila.poe(0,q=>{const a=S(soma(J.quadril,[0,0,-.6])),m=S(mist(J.quadril,J.peito,.46)),b=S(soma(J.peito,[0,0,.4])),k=v.lado?.82:1;q.tubo([L2(a,5.8*k),L2(m,5.8*k),L2(b,8*k)],(x,y,nx,ny,s,l)=>{if(s>4.4&&s<5.4||s>8&&s<8.9)return C.aco[0];if(!v.costas&&!v.lado&&abs(l)<.08&&s>8)return C.aco[4];return ac(x,y,nx,ny)});const c=S(soma(J.quadril,[0,0,1]));if(!v.costas){const w=v.lado?4.6:5.8;q.tubo([[c[0]-w,c[1],1.2],[c[0]+w,c[1],1.2]],volume(C.capa));q.caixa(R(c[0]-(v.lado?5:1)),R(c[1])-1,2,3,C.ouro[3])}});
 if(!v.costas)fila.poe(.8,q=>{const [x,y]=S(soma(mist(J.quadril,J.peito,.74),[v.lado?6:5,0,0])).map(R);for(const [a,b] of [[0,-2],[-1,-1],[0,-1],[1,-1],[0,0],[0,1],[0,2],[-2,-2],[2,-2]])if(!v.lado||a<1)q.ponto(x+a,y+b,br)},null);
 // Saiote de placas.
 for(const [f,w] of [[1,0],[0,-1],[0,1]])fila.poe(v.lado?(w?-w*1.6:.4):v.costas?-f:f*2+.4,q=>{const a=S(soma(J.quadril,[f*3,w*4,0])),b=S(soma(J.quadril,[f*3.6,w*5.4,-5.4])),k=f?2.8:2.4;q.poli([a[0]-k,a[1],a[0]+k,a[1],b[0]+k,b[1],b[0],b[1]+1.8,b[0]-k,b[1]],(x,y)=>C.aco[grampo(2.8-(x-a[0])*.24-(y-a[1])*.14+tr(x,y),5)]);q.ponto(b[0],b[1]+1,C.chifre[2])});
 for(const l of [E,D]){
  braco(fila,v,l,ac,C.aco,{r:[2.9,2.6,2.3],corte:.45,punho:C.aco,z:l===D?.4:0});
  fila.poe(v.z(l.ombro)*.6+(l===D?1.7:.9)+(v.costas?2:1),q=>{const [x,y]=S(soma(l.ombro,[0,l.s*.8,1.4])),s=v.lado?0:(v.costas?-l.s:l.s);for(const [a,b,h] of [[1,-1,6],[4,1,4.4]])q.tubo([[x+s*a,y+b-1,1.5],[x+s*(a+2)+(v.lado?a-2:0),y+b-h,.4]],volume(C.chifre));q.bola(x,y,4.7,4,ac);q.linha(x-3,y+2,x+3,y+2,C.chifre[2])});
 }
 // Escudo em gota, com a caveira em brasa.
 if(!o.fim){const m=soma(E.mao,[1.6,1,0]);fila.poe(v.lado?-7:v.costas?-7:9+v.z(m)*.2,q=>{const [x,y]=S(m),w=v.lado?5.6:7,h=10;q.poli([x-w,y-h+2,x-w*.4,y-h,x+w*.4,y-h,x+w,y-h+2,x+w*.92,y+1,x+w*.46,y+h*.62,x,y+h,x-w*.46,y+h*.62,x-w*.92,y+1],(X,Y)=>{const nx=(X-x)/w,ny=(Y-y)/h,b=max(abs(nx)+max(0,ny)*.7,abs(ny));if(b>.84)return C.chifre[grampo(2-ny*1.4-nx*.6+tr(X,Y),3)];return C.aco[grampo(2.2-nx*1.2-ny*.8+tr(X,Y)*.8,4)]});if(!v.costas){const X=R(x),Y=R(y);for(const [a,b,c] of [[-2,-4,5],[-3,-3,7],[-3,-2,7],[-3,-1,7],[-2,0,5],[-1,1,3],[-1,3,1],[1,3,1]])for(let k=0;k<c;k++)q.ponto(X+a+k,Y+b,C.chifre[2]);for(const s of [-2,1])q.caixa(X+s,Y-2,2,2,C.aco[0]);q.ponto(X-2,Y-2,br);q.ponto(X+2,Y-2,br)}})}
 let ponta=null;if(!o.fim)ponta=espada(fila,v,D.mao,o.esp,20,o.luz);
 const [hx,hy]=S(J.cabeca),x=R(hx),y=R(hy),zc=v.z(J.cabeca)*.6+(v.costas?6:5.4);
 for(const s of v.lado?[1,-1]:[-1,1])fila.poe(zc+(v.lado?(s<0?.3:-.4):-.1),q=>{const a=v.lado?[x+1-(s>0?2:0),y-4]:[x+s*5,y-3];q.tubo(v.lado?[[...a,2.2],[a[0]+4,a[1]-3.6,1.7],[a[0]+4.4,a[1]-8.6,1],[a[0]+1.6,a[1]-11.6,.4]]:[[...a,2.2],[a[0]+s*4.4,a[1]-2,1.7],[a[0]+s*5.6,a[1]-7,1.1],[a[0]+s*3,a[1]-11,.4]],(X,Y,nx,ny,d)=>C.chifre[grampo(.8+d*.22-nx*.6+tr(X,Y)*.8,3)])});
 fila.poe(zc,q=>{q.bola(x,y-.6,v.lado?6:6.4,6.2,ac);if(!v.costas)q.tubo(v.lado?[[x-3.4,y+1,3.4],[x-4,y+5,2]]:[[x,y+1,5],[x,y+5.4,2.6]],ac);else q.linha(x,y-6,x,y+4,C.aco[0]);q.tubo([[x-(v.lado?1:0),y-6,1],[x+(v.lado?3:0),y-8.4,.9]],volume(C.chifre))});
 if(!v.costas)fila.poe(zc+.4,q=>{const ap=o.cai>5,c1=ap?C.aco[0]:C.brasa[2],c2=ap?C.aco[0]:o.luz>.5?C.brasa[4]:C.brasa[3];if(v.lado){q.caixa(x-6,y-1,5,2,C.aco[0]);q.caixa(x-6,y-1,3,1,c1);q.ponto(x-6,y-1,c2);for(const b of [3,5])q.linha(x-6,y+b,x-3,y+b,C.aco[0]);q.linha(x-6,y-2,x,y-4,C.aco[5])}else{q.linha(x,y-6,x,y+6,C.aco[4]);q.poli([x-5,y-2,x-1,y,x-1,y+1,x-4,y+1],()=>C.aco[0]);q.poli([x+5,y-2,x+1,y,x+1,y+1,x+4,y+1],()=>C.aco[0]);for(const s of [-1,1]){q.ponto(x+s*2,y,c1);q.ponto(x+s*3,y,c2);q.ponto(x+s*4,y-1,c1)}for(const s of [-2,2])q.linha(x+s,y+3,x+s,y+5,C.aco[0])}},null);
 if(o.rastro){const lam=o.rastro.map(g=>{const m=soma(J.peito,g.m),d=norma(g.d);return [S(soma(m,d,8)),S(soma(m,d,20.6))]});fila.poe(v.costas?-9:14,q=>rastro(q,lam,['#5a0d12','#b3261c','#ff6a2a','#ffd27a']),null)}
 if(o.faisca&&ponta)fila.poe(v.costas?-9:15,q=>{const [a,b]=ponta,k=o.faisca;for(const [c,d] of [[0,0],[-4,-3],[4,-3],[-6,1],[6,1],[-2,-6],[2,-6]])q.caixa(R(a+c*(.6+k*.4)),R(b+d*(.6+k*.4)),k>1?1:2,k>1?1:2,C.brasa[c?3:5])},null);
 return fila.pinta();
}

/* ═══ Morcego de lava ═══ Peludo, orelhudo, com a pele das asas em brasa. */
function poseMorcego(est,i){
 const o={alt:22,inc:.12,bat:0,boca:0,luz:.3,f:0,fecha:0,gira:0,per:0,or:0};
 if(est==='idle'||est==='walk'){const n=est==='idle'?6:8,a=i/n*PI*2;return {...o,alt:22-cos(a+.5)*1.8,bat:sin(a),inc:est==='walk'?.5:.12,per:est==='walk'?-2.4:sin(a)*.6,or:-cos(a)*.6,luz:.3+.1*sin(a)}}
 if(est==='hit'){
  // 0-4 puxa o ar de asas abertas e a garganta acende; 5-6 cospe; 7-9 volta a bater.
  const p=chave([[0,o],[2,{...o,alt:24,inc:-.2,bat:.7,luz:.7,boca:.3,f:-1}],[4.2,{...o,alt:26,inc:-.42,bat:1,luz:1.2,boca:.6,f:-2.4}],[5,{...o,alt:22,inc:.5,bat:-.7,luz:1.2,boca:1,f:3}],[6.4,{...o,alt:21,inc:.44,bat:-.9,luz:.9,boca:1,f:2.4}],[9.6,o]],i);p.sopro=i===5||i===6?i-4:0;return p;
 }
 if(est==='surge'){ // Rasante: asas coladas e o corpo girando como um dardo de fogo.
  const p=chave([[0,o],[1.4,{...o,alt:27,inc:-.3,bat:1,luz:.8}],[2.4,{...o,alt:17,inc:1.2,bat:-.2,fecha:.8,luz:1.2,boca:.8,per:-4}],[5.6,{...o,alt:13,inc:1.34,bat:-.2,fecha:1,luz:1.3,boca:1,per:-5}],[7.6,{...o,alt:20,inc:.1,bat:.8}]],i);p.fogo=i>=2&&i<=6?1:0;return p;
 }
 return {...chave([[0,{...o,boca:1,luz:1}],[2,{...o,alt:23,inc:-.7,bat:.9,boca:1,luz:.5,per:2}],[5,{...o,alt:6,inc:-1.4,bat:-.7,fecha:.4,boca:.6,luz:.1,per:3}],[7,{...o,alt:3,inc:-1.5,bat:-1,fecha:.5,boca:.4,luz:0,per:3}]],i),morto:i>1,cai:i};
}
function morcego(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseMorcego(est,i),fila=new Fila(t,v),S=v.p,pel=(k=0)=>(x,y,nx,ny)=>volume(C.pelo,{claro:k+((R(x*.7+y*1.3)+90)%4===0?.13:0),grao:.18})(x,y,nx,ny);
 const pc=[o.f,0,o.alt],eixo=[sin(o.inc),0,cos(o.inc)],cb=soma(pc,eixo,7.4),bx=soma(pc,eixo,-5.4);
 if(o.fogo)fila.poe(-8,q=>{for(let k=0;k<16;k++){const u=(k*.37+i*.21)%1,p=S(soma(pc,[-8-u*20,sin(k*2.4)*4,sin(k*1.7)*4+u*5])),r=u<.3?3:u<.65?2:1;q.caixa(R(p[0]),R(p[1]),r,r,C.brasa[grampo(4-u*4,4)])}},null);
 for(const s of v.lado?[1,-1]:[-1,1])fila.poe(v.lado?(s>0?-4:3):v.costas?2:-2,q=>asa(q,v.lado?S(soma(pc,[-1,s,3])):S(soma(pc,[-1,s*3,3])),v.lado?1:(v.costas?-s:s),o.bat*(v.lado&&s>0?.8:1),v.lado?1.02:1.12,C.membrana,C.pelo,o.fecha));
 for(const s of [-1,1])fila.poe(v.lado?-s:1,q=>{const a=S(soma(bx,[0,s*2,0])),b=S(soma(bx,[1+o.per,s*2.6,-3.4]));q.tubo([L2(a,1.5),L2(b,1)],pel());for(const w of [-1,1])q.ponto(b[0]+w,b[1]+1,C.osso[1])});
 fila.poe(0,q=>{q.tubo([L2(S(bx),3),L2(S(pc),5),L2(S(soma(pc,eixo,3.6)),4.6)],pel());if(!v.costas){const [x,y]=S(soma(pc,[4,0,-.4]));const k=o.luz;for(const [a,b,c] of [[0,-3,.7],[-1,-2,1],[0,-2,1],[1,-1,.8],[0,-1,1.2],[-1,0,1],[0,0,1.2],[0,1,1],[1,2,.8],[0,3,.6]])if(!v.lado||a<1)q.ponto(x+a,y+b,C.brasa[grampo(k*3.4*c,4)])}});
 const [hx,hy]=S(cb),x=R(hx),y=R(hy),zc=v.costas?-1:6;
 for(const s of v.lado?[1,-1]:[-1,1])fila.poe(zc-.3+(v.lado&&s<0?.5:0),q=>{const a=v.lado?[x+1.4+(s>0?-2.4:0),y-3]:[x+s*3.6,y-2.6],d=o.or;q.tubo([[...a,2.4],[a[0]+(v.lado?2:s*2),a[1]-5-d,1.7],[a[0]+(v.lado?2.4+o.inc*2:s*2.6),a[1]-9.4-d,.4]],(X,Y,nx,ny,k,l)=>!v.costas&&abs(l)<.36&&k>1.4&&k<7?C.membrana[2]:pel(.04)(X,Y,nx,ny))});
 fila.poe(zc,q=>{q.bola(x,y,v.lado?5.2:5.8,5,pel(.06));if(!v.costas){q.bola(x-(v.lado?3.4:0),y+1.4,2.8,2.4,pel(.12));if(o.boca>.15){const m=R(o.boca*3);q.caixa(x-(v.lado?6:2),y+3,v.lado?4:5,m+1,'#2a0608');q.caixa(x-(v.lado?5:1),y+3+(m>1?1:0),v.lado?2:3,max(1,m-1),C.brasa[grampo(o.luz*3.4,4)])}}});
 if(!v.costas)fila.poe(zc+.2,q=>{const m=o.morto;if(v.lado){if(m){q.linha(x-4,y-2,x-2,y,C.brasa[1]);q.linha(x-2,y-2,x-4,y,C.brasa[1])}else{q.caixa(x-4,y-1,2,2,C.brasa[3]);q.ponto(x-4,y-1,C.brasa[4])}q.ponto(x-7,y+1,C.pelo[0]);q.ponto(x-5,y+3,C.osso[2]);q.ponto(x-3,y+3,C.osso[2])}else{for(const s of [-1,1]){const a=x+(s<0?-4:3);if(m){q.linha(a,y-2,a+1,y,C.brasa[1]);q.ponto(a+1,y-2,C.brasa[1])}else{q.caixa(a,y-1,2,2,C.brasa[3]);q.ponto(a+(s<0?1:0),y-1,C.brasa[4]);q.linha(a-(s<0?1:0),y-(s<0?3:2),a+2-(s<0?0:0),y-(s<0?2:3),C.pelo[0])}}q.ponto(x-1,y+1,C.pelo[0]);q.ponto(x+1,y+1,C.pelo[0]);q.ponto(x-2,y+3,C.osso[2]);q.ponto(x+2,y+3,C.osso[2])}},null);
 if(o.sopro)fila.poe(v.costas?-9:10,q=>{const [a,b]=S(soma(cb,[7,0,-3]));const k=o.sopro;q.bola(a,b,k===1?3.4:2,k===1?3:2,(X,Y,nx,ny)=>C.brasa[grampo(5-(nx*nx+ny*ny)*3,5)]);for(let j=0;j<6;j++){const c=S(soma(cb,[9+k*4+j%3*2,(j-2.5)*2.4*k*.7,-3+(j&1)]));q.caixa(R(c[0]),R(c[1]),2,1,C.brasa[3])}},null);
 return fila.pinta();
}
module.exports={N,CX,PE,seres:{fireimp:{desenha:B.caiDeLado(diabrete),quadros:{idle:6,walk:8,hit:10,morte:8},zoom:[16,22,64,64]},demonknight:{desenha:B.caiDeLado(cabe(cavaleiro)),quadros:{idle:6,walk:8,hit:14,morte:8},zoom:[8,12,80,76]},lavabat:{desenha:morcego,quadros:{idle:6,walk:8,hit:10,surge:8,morte:8},zoom:[10,16,76,70]}}};
