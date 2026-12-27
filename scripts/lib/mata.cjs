/* Ent Corrompido e Lobo Faminto: um tronco que anda e um quadrúpede com quatro patas de verdade. */
const {Tela}=require('./escultor.cjs'),B=require('./boneco.cjs'),{chave,L2}=require('./piratas.cjs');
const {TINTA,soma,norma,mist,u01,suave,tr,grampo,vista,passo,dobra,esqueleto,Fila,volume}=B;
const {sin,cos,PI,min,max,abs,round:R,floor:F}=Math;
const N=112,CX=56,PE=90;
const C={
 casca:['#160c12','#2c1719','#4a2820','#6d3f29','#94603a','#bd8a55'],escura:['#110a10','#201216','#371d1c','#543022','#74482e'],
 seiva:['#1c5a12','#3f9a1a','#7ede2a','#c9ff5a','#f6ffd0'],folha:['#0f2a14','#1d4d1e','#357a28','#5fa832','#a3d84c'],
 pelo:['#0c0b13','#191823','#292936','#3f3f4e','#5b5a68','#83808a'],claro:['#2a2a36','#45454f','#6a6870','#97928f','#c9c0b0'],
 brasa:['#8a2c0c','#e07a1c','#ffc24a','#fff3b0'],osso:['#8a7d68','#d8cdab','#fffdf0'],boca:['#2a0710','#6a1622','#b0303a']
};
/* ═══ Ent ═══ Tronco com cara, seiva verde nas rachaduras e braços que arrastam no chão. */
const EN={quadril:15.6,tronco:17,pescoco:5,ombro:11.4,abre:5.2,coxa:8.6,canela:8.4,braco:12,ante:13,joelho:.3};
const guardaEn={b:-1,inc:.14,gira:0,peD:[-1.6,-7.4,0,0],peE:[2,7.4,0,0],maoD:[5.4,-15,-17.6],maoE:[5.4,15,-17.6],cab:[0,0,0],luz:.35,ga:0,boca:0};
function poseEnt(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaEn,b:-1+sin(a)*.7,ql:cos(a)*.5,maoD:[5.4,-15,-17.6+sin(a+1)*1],maoE:[5.4,15,-17.6+sin(a+.5)*1],luz:.4+.35*sin(a),ga:sin(a+.6)*.8}}
 if(est==='walk'){
  // Arranca uma raiz de cada vez; o corpo todo balança e os galhos chegam depois.
  const ph=i/8,a=ph*PI*2,e=passo(ph,6.4,5),d=passo(ph+.5,6.4,5),q=sin(a*2+.4);
  return {...guardaEn,b:-1.6+q*1.7,inc:.2,gira:-.26*cos(a),ql:sin(a)*2.2,l:sin(a)*1.2,peE:[e.f,6.6,e.u,e.ponta*.5],peD:[d.f,-6.6,d.u,d.ponta*.5],maoD:[5+cos(a)*5.4,-14.6,-16.4+abs(cos(a))*2.4],maoE:[5-cos(a)*5.4,14.6,-16.4+abs(cos(a))*2.4],cab:[.6,-sin(a)*.8,0],luz:.4+.2*q,ga:-sin(a-.7)*2.2};
 }
 if(est==='hit'){
  // 0-5 ergue os dois braços e acende; 6 crava no chão; 7-9 a seiva corre pelas raízes; 10-13 arranca as mãos.
  return chave([[0,guardaEn],[2,{...guardaEn,b:-3,inc:.3,maoD:[2,-16,-12],maoE:[2,16,-12],luz:.6,ga:-1.6}],[5,{...guardaEn,b:1.4,inc:-.26,maoD:[-3,-10,20],maoE:[-3,10,20],cotD:[.2,-1,.2],cotE:[.2,1,.2],luz:1,ga:2.4,boca:1}],[5.6,{...guardaEn,b:1.6,inc:-.3,maoD:[-3.6,-9.6,20.4],maoE:[-3.6,9.6,20.4],cotD:[.2,-1,.2],cotE:[.2,1,.2],luz:1,ga:2.8,boca:1}],
   [6.4,{...guardaEn,b:-6.4,inc:.8,peD:[-4,-8,0,0],peE:[-3,8,0,0],maoD:[11,-9,-17],maoE:[11,9,-17],luz:1,ga:-4,boca:1,crava:1}],[9,{...guardaEn,b:-6,inc:.76,peD:[-4,-8,0,0],peE:[-3,8,0,0],maoD:[11,-9.4,-17],maoE:[11,9.4,-17],luz:.9,ga:-1,boca:1,crava:1}],[10.4,{...guardaEn,b:-3.4,inc:.4,maoD:[8,-13,-14],maoE:[8,13,-14],luz:.6,ga:1.6}],[13.6,guardaEn]],i);
 }
 return {...chave([[0,{...guardaEn,luz:1,boca:1}],[1.8,{...guardaEn,b:1,inc:-.24,maoD:[-2,-18,0],maoE:[-2,18,0],luz:1,ga:3,boca:1}],[4,{...guardaEn,b:-7,inc:.2,peD:[-3,-8,0,.4],peE:[-3,8,0,.4],maoD:[4,-15,-14],maoE:[4,15,-14],luz:.4,ga:-3,boca:1}],[6,{...guardaEn,b:-12,inc:.7,peD:[-5,-9,0,.6],peE:[-5,9,0,.6],maoD:[8,-13,-11],maoE:[8,13,-11],luz:.1,ga:-2,boca:0}],[7,{...guardaEn,b:-13,inc:.86,peD:[-5,-9,0,.6],peE:[-5,9,0,.6],maoD:[9,-13,-9],maoE:[9,13,-9],luz:0,ga:-2,boca:0}]],i),cai:i,morto:i>=4};
}
const casca=(base,luz=0)=>(x,y,nx,ny,s=0,l=0)=>{const sulco=((R(l*7+sin(s*.42)*1.3)+60)%3===0)?-.17:.04;return volume(base,{claro:sulco+luz,grao:.12})(x,y,nx,ny)};
function galho(q,p,cs){q.tubo(p,cs)}
function ent(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE,.42),o=poseEnt(est,i),J=esqueleto(EN,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,pele=casca(C.casca),lon=casca(C.casca,-.13),ga=o.ga||0,brilho=k=>C.seiva[grampo(.6+(o.luz||0)*3.6*k,4)];
 const seiva=(q,pts,k=1)=>{if(o.luz<=.02)return;for(let j=1;j<pts.length;j++)q.linha(pts[j-1][0],pts[j-1][1],pts[j][0],pts[j][1],brilho(k-(j-1)*.12))};
 // Pernas de raiz: três dedos agarrando o chão.
 for(const l of [D,E])fila.poe(v.z(l.joelho)*.4-3,q=>{
  const cs=v.lado&&l===E?lon:pele,a=S(l.quadril),j=S(l.joelho),z=S(l.tornozelo);
  for(const [f,w] of [[5.4,-2.4],[6.4,1],[-3.6,1.6*l.s]]){const b=S(soma(l.tornozelo,[f*cos(l.ponta),w+l.s*1,-2+(f>0?-f*sin(l.ponta)*.5:0)]));q.tubo([L2(z,2.6),L2([mist(z[0],b[0],.6),mist(z[1],b[1],.45)],1.9),L2(b,.7)],cs)}
  q.tubo([L2(a,5.2),L2(j,4.1),L2(z,3.3)],cs);
  if(l===D||!v.lado)seiva(q,[[a[0],a[1]+2],[j[0]+.6,j[1]-1],[j[0]-.4,j[1]+3]].map(p=>p.map(R)),.8);
 });
 // Tronco grosso: a cara fica no alto dele.
 fila.poe(0,q=>{
  const a=S(soma(J.quadril,[0,0,-3])),m=S(mist(J.quadril,J.peito,.42)),b=S(J.peito),h=S(soma(J.cabeca,[0,0,1])),k=v.lado?.86:1;
  q.tubo([L2(a,7*k),L2(m,8.2*k),L2(b,11.4*k),L2(h,8*k)],pele);
 });
 // Placas de casca no peito e nos ombros, com cogumelos e musgo.
 fila.poe(v.lado?1.2:v.costas?1:-.5,q=>{for(const l of v.lado?[D]:[D,E]){const [x,y]=S(soma(l.ombro,[0,v.costas?l.s*.6:-l.s*1.6,v.costas?4.4:3])),s=v.lado?0:v.costas?-l.s:l.s;q.bola(x,y,v.costas?5:6.2,v.costas?3.8:5,pele);q.tubo([[x+s*2,y-3,2],[x+s*4,y-8+ga*.2,1.2],[x+s*3,y-11,.4]],pele);q.linha(x-3,y-3,x+2,y-4,C.folha[3]);q.linha(x-2,y-2,x+3,y-3,C.folha[2])}});
 for(const l of [D,E])fila.poe(v.z(mist(l.cotovelo,l.mao,.5))+(l===D?.5:0),q=>{
  const cs=v.lado&&l===E?lon:pele,a=S(l.ombro),c=S(l.cotovelo),m=S(l.mao),dm=norma(B.tira(l.mao,l.cotovelo));
  for(const [w,k] of [[-.6,5.4],[0,6.4],[.62,5]]){const g=S(soma(soma(l.mao,dm,k*.8),[w*2+1,w*4.4,-k*.42]));q.tubo([L2(m,2.2),L2(g,.6)],cs)}
  q.tubo([L2(a,4.8),L2(c,3.5),L2([mist(c[0],m[0],.6),mist(c[1],m[1],.6)],4.2),L2(m,3.2)],cs);
  const n=[c[0]+(v.lado?2:0),c[1]];q.tubo([[n[0],n[1],1.6],[n[0]+(v.lado?4:(v.costas?-l.s:l.s)*3.4),n[1]-4,.4]],cs);
  if(l===D||!v.lado){const k=o.crava?1.15:.9;seiva(q,[[c[0]-.6,c[1]+1],[mist(c[0],m[0],.5)+.8,mist(c[1],m[1],.5)],[m[0]-.4,m[1]-1]].map(p=>p.map(R)),k)}
 });
 // Rachadura do peito, por onde a seiva brilha.
 const [px,py]=S(soma(mist(J.quadril,J.peito,.66),[v.lado?6:5,0,0])).map(R);
 if(!v.costas)fila.poe(6,q=>{const w=v.lado?.6:1,b=k=>brilho(k);for(const [a,c,k] of [[0,-4,.7],[-1,-3,.9],[0,-3,1],[1,-2,.9],[-1,-2,1.1],[0,-2,1.2],[-2,-1,.8],[-1,-1,1.2],[0,-1,1.3],[1,-1,1.1],[-1,0,1.2],[0,0,1.3],[1,0,1],[2,1,.7],[0,1,1.2],[-1,1,.9],[0,2,1],[1,3,.7],[-1,3,.6],[0,4,.6]])q.ponto(R(px+a*w),py+c,b(k));q.linha(px-4*w,py-4,px-2*w,py-2,b(.5));q.linha(px+3*w,py+3,px+5*w,py+5,b(.5))},null);
 else fila.poe(6,q=>{const [a,b]=S(soma(mist(J.quadril,J.peito,.7),[-5,0,0])).map(R);q.linha(a,b-6,a-1,b-1,C.casca[0]);q.linha(a-1,b-1,a+1,b+5,C.casca[0]);q.linha(a+4,b-3,a+3,b+3,C.casca[1]);q.caixa(a-5,b+1,3,2,C.folha[2]);q.ponto(a-4,b,C.folha[3])},null);
 // Coroa de galhos com folhas; balança atrasada.
 const cb=soma(J.cabeca,[0,0,5]),[hx,hy]=S(cb);
 const ramos=v.lado?[[-3,-5,-9,-13,1.5],[0,-7,-1,-19,1.9],[4,-6,9,-15,1.7],[6,-3,14,-8,1.3]]:[[-6,-4,-16,-10,1.7],[-4,-6,-9,-17,1.9],[1,-7,2,-20,1.9],[5,-6,10,-16,1.8],[6,-3,17,-8,1.6]];
 fila.poe(v.costas?5:-1.5,q=>{
  for(const [a,b,c,d,r] of ramos){const X=hx+c+ga*(-d/12),Y=hy+d+abs(ga)*.2,m=[hx+(a+c)/2+ga*.4+(c>0?1:-1),hy+(b+d)/2+1];q.tubo([[hx+a*.7,hy+b*.5,r+.9],[...m,r],[X,Y,.6]],pele);q.tubo([[...m,r-.5],[m[0]+(c>0?-3:3)+ga*.4,m[1]-6,.4]],pele)}
 });
 const some=o.cai?u01((o.cai-1)/4):0;
 fila.poe(v.costas?5.2:-1,q=>{
  ramos.forEach(([a,b,c,d],n)=>{const X=hx+c+ga*(-d/12),Y=hy+d;for(const [e,f,g] of [[0,0,0],[-3,2,1],[2,3,2],[1,-2,3]]){if(((n*3+g*5)%7)/7<some)continue;const u=R(X+e),w=R(Y+f);q.caixa(u,w,2,2,C.folha[(n+g)%3+1]);q.ponto(u,w,C.folha[4])}});
 });
 // Cara entalhada na madeira: olhos fundos acesos e boca de lasca.
 if(!v.costas)fila.poe(7,q=>{
  const [x,y]=S(soma(J.cabeca,[v.lado?5:4,0,1])).map(R),ol=o.morto?C.casca[0]:C.seiva[3],ol2=o.morto?C.casca[0]:C.seiva[4],raiva=o.boca;
  const olho=(a,s)=>{q.poli([a-3,y-2-s,a+3,y-2+s,a+3,y+2,a-2,y+2],()=>C.casca[0]);q.caixa(a-1,y-1,3,2,ol);q.ponto(a,y-1,ol2);q.ponto(a+s,y+1,o.morto?C.casca[0]:C.seiva[1]);q.linha(a-3,y-3-s,a+3,y-3+s,C.casca[4])};
  if(v.lado){olho(x-2,-1);q.poli([x-6,y+4,x+2,y+4,x+1,y+6+raiva*3,x-5,y+6+raiva*3],()=>C.casca[0]);if(raiva)q.caixa(x-4,y+6,4,2,C.seiva[1]);q.ponto(x-5,y+4,C.osso[1]);q.ponto(x-3,y+5,C.osso[1]);q.ponto(x-1,y+4,C.osso[1]);q.tubo([[x-5,y+1,1.6],[x-8,y+2.4,.8]],pele)}
  else{olho(x-4,1);olho(x+4,-1);q.linha(x,y,x,y+2,C.casca[1]);q.poli([x-5,y+4,x+5,y+4,x+4,y+6+raiva*4,x-4,y+6+raiva*4],()=>C.casca[0]);if(raiva)q.caixa(x-3,y+6,7,3,C.seiva[1]);for(const a of [-4,-2,1,3]){q.ponto(x+a,y+4,C.osso[1]);q.ponto(x+a,y+5,C.osso[0])}if(raiva)for(const a of [-3,0,3])q.ponto(x+a,y+9,C.osso[1])}
 },null);
 // Estouro da seiva onde as mãos entraram no chão, colado nas mãos.
 if(o.crava&&i>=6&&i<=9)for(const l of [D,E])fila.poe(v.costas?-9:12,q=>{const [x,y]=S([l.mao[0]+3,l.mao[1],0]).map(R),k=i-6;for(const [a,b,h] of [[-6,1,5],[-3,2,8],[0,2,10],[3,2,7],[6,1,4]]){const e=max(1,R(h*[1,.8,.5,.25][k]));q.linha(x+a,y+b,x+a+R(a*.3),y+b-e,C.seiva[k<2?2:1]);q.ponto(x+a+R(a*.3),y+b-e,C.seiva[4-(k>1?1:0)])}q.linha(x-8,y+3,x+8,y+3,C.seiva[1]);q.linha(x-5,y+2,x+5,y+2,C.seiva[3])},null);
 if(o.cai)fila.poe(12,q=>{for(let k=0;k<14;k++){const a=k*2.4,m=o.cai*(1.2+(k%4)*.35),x=hx+cos(a)*(6+m*1.8),y=hy-12+(k%5)*2+m*4;if(o.cai<7||k%2){if(y<PE+4){q.caixa(R(x),R(y),2,k%3?1:2,C.folha[1+k%4])}}}},null);
 return fila.pinta();
}

/* ═══ Lobo ═══ Magro, costelas à mostra, crina arrepiada. Anda de cabeça baixa e ataca num salto comprido. */
const PATAS=[['f',-1],['f',1],['t',-1],['t',1]];
function poseLobo(est,i){
 // b altura do corpo · arq curva das costas · cab posição da cabeça · cauda · pes [f,u,ponta] na ordem PATAS
 const o={b:0,f:0,arq:0,inc:0,cab:[0,0,0],boca:0,rabo:0,ore:0,pes:[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],crina:0};
 if(est==='idle'){const a=i/6*PI*2;return {...o,b:sin(a)*.6,cab:[0,cos(a)*.7,-2+sin(a+.6)*.8],rabo:sin(a)*1.6,ore:i===2?1:0,boca:i===4||i===5?.3:0,arq:.3+sin(a)*.3}}
 if(est==='walk'){
  // Trote: as patas em diagonal vão juntas.
  const ph=i/8,a=ph*PI*2,q=sin(a*2+.7),p=k=>{const r=passo(ph+k,6.4,4.4);return [r.f,r.u,r.ponta]};
  return {...o,b:-.4+q*1.1,inc:sin(a*2)*.03,cab:[.6,sin(a)*.5,-3.4-q*.7],rabo:sin(a)*2.4,arq:.6+q*.4,pes:[p(0),p(.5),p(.55),p(.05)]};
 }
 if(est==='hit'){
  // 0-3 encolhe e rosna; 4-7 salta esticado de boca aberta; 8-11 derrapa e se firma.
  const K=chave([[0,{b:0,f:0,arq:.3,inc:0,cab:[0,0,-2],boca:0,rabo:0,cr:0,pa:[0,0],pt:[0,0]}],[2,{b:-4,f:-3,arq:1.6,inc:-.12,cab:[-1,0,-3],boca:.4,rabo:2.6,cr:1,pa:[2,0],pt:[3,0]}],[3.4,{b:-4.8,f:-4,arq:2,inc:-.16,cab:[-2,0,-3.4],boca:.5,rabo:3,cr:1,pa:[2.6,0],pt:[4,0]}],
   [4.6,{b:4,f:3,arq:-.6,inc:.18,cab:[3,0,1],boca:1,rabo:-1,cr:1,pa:[9,7],pt:[-8,3]}],[6,{b:5,f:5,arq:-1,inc:.02,cab:[3.6,0,0],boca:1,rabo:-1.6,cr:1,pa:[10,5],pt:[-9,6]}],[7.4,{b:1.4,f:4,arq:.4,inc:-.16,cab:[3,0,-3],boca:.2,rabo:-2,cr:.8,pa:[8,.6],pt:[1,5]}],[8.6,{b:-3.4,f:3,arq:1.8,inc:-.1,cab:[1,0,-3.6],boca:.1,rabo:2,cr:.5,pa:[7,0],pt:[6,0]}],[11.6,{b:0,f:0,arq:.3,inc:0,cab:[0,0,-2],boca:0,rabo:0,cr:0,pa:[0,0],pt:[0,0]}]],i);
  return {...o,...K,crina:K.cr,ore:K.boca>.3?1.6:0,raiva:K.boca>.05||K.cr>.4?1:0,treme:i===2?-.6:i===3?.6:0,pes:[[K.pa[0]+(K.pa[1]>1?1.4:0),K.pa[1],K.pa[1]>1?-.4:0],[K.pa[0]-(K.pa[1]>1?1.4:0),K.pa[1]*.8,K.pa[1]>1?-.4:0],[K.pt[0],K.pt[1],K.pt[1]>1?.9:0],[K.pt[0]-1,K.pt[1]*.8,K.pt[1]>1?.9:0]]};
 }
 const K=chave([[0,{b:1,rola:0,cab:[0,0,2]}],[2,{b:3.4,rola:.3,cab:[-2,0,4]}],[4.4,{b:-6,rola:.9,cab:[0,0,-4]}],[7,{b:-8.4,rola:1,cab:[1,0,-6]}]],i);
 return {...o,...K,boca:i<4?.8:.3,morto:i>=2,rabo:-2,ore:1.6,pes:PATAS.map(([a,s])=>[(a==='f'?5:-4)*K.rola,(s>0?6:3)*K.rola,.4])};
}
function lobo(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE,.46),o=poseLobo(est,i),fila=new Fila(t,v),S=v.p,tx=o.treme||0,rola=o.rola||0;
 const corpo=(f,l,u)=>[f*cos(o.inc)+o.f+tx,l,u+o.b+sin(o.inc)*f],ombro=corpo(8.4,0,15.6),meio=corpo(-1,0,15+o.arq),anca=corpo(-9.4,0,14.4+o.arq*.3);
 const pel=(luz=0)=>(x,y,nx,ny,s=0,l=0)=>volume(C.pelo,{claro:luz+(((F(x*.8+y*.5)+90)%5)===0?.12:0),grao:.2})(x,y,nx,ny);
 PATAS.forEach(([a,s],n)=>{
  const fr=a==='f',[df,du,dp]=o.pes[n],L=v.lado?3.2:4.6,q=corpo(fr?8:-9.4,s*L*.92,fr?13.4:13.6),p=[(fr?8.6:-10)+df,s*(L+(fr?0:.8)),1.4+du],lon=v.lado&&s>0;
  fila.poe(v.lado?-s*6:(fr?8:-9)*(v.costas?-1:1)*.9-1,c=>{
   const cs=pel(lon?-.16:0),z=soma(p,[fr?-.4:-1.6,0,fr?3.6:5]),[j,zz]=dobra(q,z,fr?6:6.2,fr?5.6:5.8,fr?[-1,0,.1]:[1,0,.1]);
   c.tubo([L2(S(z),1.4),L2(S(p),1.5),L2(S(soma(p,[2.8*cos(dp||0),0,-.3-2*sin(dp||0)])),1.4)],cs);
   c.tubo([L2(S(q),fr?3.2:4.2),L2(S(j),fr?2.1:2.4),L2(S(z),1.35)],cs);
   const e=S(soma(p,[4*cos(dp||0),0,-.8-2*sin(dp||0)]));c.ponto(e[0],e[1],C.claro[4]);if(!v.lado){c.ponto(e[0]-1,e[1],C.claro[3]);c.ponto(e[0]+1,e[1],C.claro[3])}
  });
 });
 // Rabo peludo.
 const rb=corpo(-12.4,0,16),r1=soma(rb,[-5,o.rabo*.8,-1+(o.b>2?2:0)-(rola?3:0)]),r2=soma(rb,[-10,o.rabo*1.5,-4.6+(o.b>2?5:0)-(rola?5:0)]);
 fila.poe(v.lado?.4:v.costas?12:-12,c=>{c.tubo([L2(S(rb),2),L2(S(r1),3),L2(S(r2),1)],pel(-.02));const e=S(r2);c.ponto(e[0],e[1],C.claro[2])});
 // Corpo: peito fundo, barriga chupada e costelas marcadas.
 fila.poe(0,c=>{
  const k=v.lado?1:1.16;c.tubo([L2(S(soma(anca,[0,0,-.4])),5.2*k),L2(S(meio),4.7*k),L2(S(soma(ombro,[-1.6,0,-1])),6.6*k),L2(S(soma(ombro,[3,0,.4])),5*k)],(x,y,nx,ny,s,l)=>{if(v.lado&&s>9&&s<17&&ny>-.2&&ny<.75&&R(x*1+y*.4+60)%3===0)return C.pelo[1];return pel(0)(x,y,nx,ny)});
 });
 // Crina em pé, de mechas soltas.
 fila.poe(v.lado?.6:v.costas?3:4,c=>{for(let n=0;n<6;n++){const k=n/5,p=mist(mist(meio,ombro,.15),corpo(11,0,17.6),k),alto=(2+sin(k*2.6)*2.2)*(1+o.crina*.9);for(const s of v.lado?[0]:[-1,0,1]){const b=S(soma(p,[0,s*2.6,3.4+k*.6-abs(s)])),e=S(soma(p,[-4.4+o.crina*2.4,s*(3.6+o.crina),3.6+k*.6+alto-abs(s)*1.4]));c.tubo([L2(b,2.3),L2(e,.4)],(X,Y,nx,ny,d)=>C.pelo[grampo((d<1.6?2.2:3.4)+(v.costas?.7:0)-ny*.6-nx*.5+tr(X,Y)*.9,5)])}}});
 // Cabeça: focinho comprido, orelhas que deitam na raiva.
 const cb=soma(corpo(16.4,0,20),o.cab),nuca=corpo(9.6,0,17.4),ab=o.boca,zc=v.lado?3:v.costas?-10:12;
 fila.poe(zc-.6,c=>c.tubo([L2(S(nuca),5),L2(S(mist(nuca,cb,.6)),4.6),L2(S(cb),4)],pel(.02)));
 const [x,y]=S(cb).map(R);
 for(const s of v.lado?[1,-1]:[-1,1])fila.poe(zc+(v.lado?(s>0?-.2:.2):-.1),c=>{const d=o.ore*1.3,a=v.lado?[x+1+(s>0?-2:0),y-3]:[x+s*4.2,y-3.4],b=v.lado?[a[0]+1.6+d*1.6,a[1]-5.4+d*1.5]:[a[0]+s*(1+d),a[1]-5.4+d*1.2];c.tubo([[...a,2.2],[...b,.4]],(X,Y,nx,ny,q,l)=>!v.costas&&abs(l)<.4&&q>1&&q<4?C.boca[1]:pel(s>0&&v.lado?-.14:.04)(X,Y,nx,ny))});
 if(v.lado)fila.poe(zc,c=>{
  if(ab>.08){c.tubo([[x-1,y+2.4,2],[x-5.6,y+3+ab*3.4,1.6],[x-9.4,y+2.6+ab*4.4,.9]],pel(-.05));c.poli([x-1,y+1,x-10,y+1,x-9,y+1.6+ab*4,x-2,y+3],()=>C.boca[1])}
  c.bola(x,y,4.7,4.3,pel(.04));c.tubo([[x-2,y+.4,3.2],[x-7,y+.8-ab*.6,2.4],[x-10.6,y+.6-ab*1,1.7]],pel(.08));
 });
 else if(!v.costas)fila.poe(zc,c=>{c.bola(x,y,6,5,pel(.04));c.bola(x-4.4,y+2,2.4,2.6,pel(-.02));c.bola(x+4.4,y+2,2.4,2.6,pel(-.02));if(ab>.08){c.bola(x,y+5+ab*2.6,2.8,2+ab*1.4,pel(-.04));c.bola(x,y+4.4+ab*1.6,2.1,1.2+ab*1.6,()=>C.boca[1])}c.tubo([[x,y+1,3.2],[x,y+4.2,2.5]],pel(.09))});
 else fila.poe(zc,c=>c.bola(x,y,6,5,pel(.02)));
 if(!v.costas)fila.poe(zc+.4,c=>{
  const m=o.morto,br=o.raiva?C.brasa[3]:C.brasa[2];
  if(v.lado){if(m){c.linha(x-4,y-2,x-2,y,TINTA);c.linha(x-2,y-2,x-4,y,TINTA)}else{c.caixa(x-4,y-1,3,2,TINTA);c.caixa(x-4,y-1,2,1,br);c.ponto(x-4,y-1,C.brasa[3])}const n=[x-12,R(y-ab)];c.caixa(n[0],n[1]-1,2,2,TINTA);
   if(ab>.08||o.raiva){for(const a of [-10,-8,-6])c.ponto(x+a,y+3-R(ab*.6),C.osso[2]);c.ponto(x-10,y+4-R(ab*.6),C.osso[2]);if(ab>.3)for(const a of [-8,-6])c.ponto(x+a,R(y+2+ab*4),C.osso[1])}else c.linha(x-10,y+3,x-4,y+3,TINTA)}
  else{for(const s of [-1,1]){const a=x+(s<0?-4:2);if(m){c.linha(a,y-1,a+2,y+1,TINTA);c.linha(a+2,y-1,a,y+1,TINTA)}else{c.caixa(a,y-1,3,2,TINTA);c.caixa(a+(s<0?0:1),y-1,2,1,br);c.ponto(a+(s<0?1:1),y,br)}}c.caixa(x-1,y+5,2,2,TINTA);if(ab>.08||o.raiva){c.ponto(x-2,y+7,C.osso[2]);c.ponto(x+2,y+7,C.osso[2]);c.ponto(x-2,y+8,C.osso[2]);c.ponto(x+2,y+8,C.osso[2])}}
 },null);
 // Vento do salto: riscos presos ao lombo.
 if(est==='hit'&&i>=4&&i<=6)fila.poe(-20,c=>{for(const [l,u,k] of [[-3,18,9],[3,13,12],[0,22,7],[-4,9,8]]){const a=S(corpo(-14,l,u)),b=S(corpo(-14-k,l,u));c.linha(a[0],a[1],b[0],b[1],u>15?'#8b8a9c':'#5b5a68')}},null);
 return fila.pinta();
}
module.exports={N,CX,PE,seres:{ent:{desenha:B.caiDeLado(ent),quadros:{idle:6,walk:8,hit:14,morte:8},zoom:[8,20,96,86],busto:56},wolf:{desenha:B.caiDeLado(lobo),quadros:{idle:6,walk:8,hit:12,morte:8},zoom:[12,40,88,66]}}};
