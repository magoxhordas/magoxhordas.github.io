/* Os três do Castelo sobre o boneco articulado: Goblin Corredor, Esqueleto Arqueiro e Orc Escudeiro. */
const {Tela}=require('./escultor.cjs'),B=require('./boneco.cjs'),{chave,L2,perna,braco}=require('./piratas.cjs');
const {TINTA,soma,norma,mist,u01,suave,tr,grampo,vista,passo,esqueleto,Fila,volume,rastro}=B;
const {sin,cos,PI,min,max,abs,round:R,floor:F}=Math;
const N=88,CX=44,PE=70;
const C={
 verde:['#10230f','#1d4419','#327026','#4f9f33','#80cc48','#c6f07e'],orc:['#142012','#28401b','#456628','#6b9236','#9bbf4e','#d2e586'],
 couro:['#1e110f','#3b2015','#613820','#8c572e','#b97f45','#e0b06c'],trapo:['#2a0d12','#561a1c','#8a2f28','#bb5038','#e08a5a'],
 ferro:['#171b28','#343c52','#5c6880','#92a0b6','#cfdae8','#ffffff'],osso:['#3a322b','#6e624f','#a89a7c','#d8cdab','#f3ecd2','#fffdf0'],
 sombra:['#07060c','#15121f','#282238','#40365a','#62527f'],madeira:['#24120f','#4a2817','#784421','#a8672f','#d29a50'],ouro:['#4e2a10','#8f5a1b','#cf9330','#f8cd5c','#fff3b4'],
 brasa:['#8f1420','#e23a2a','#ff8a3a','#ffe08c']
};
const risco=(q,x,y,l,c)=>l.forEach(([a,b])=>q.ponto(x+a,y+b,c));

/* ═══ Goblin corredor ═══ Baixinho, curvado, orelhas que balançam atrasadas e uma faca serrilhada. */
const GB={quadril:9,tronco:7.6,pescoco:6.4,ombro:4.7,abre:2.5,coxa:5,canela:4.8,braco:5.2,ante:5.2};
const guardaGb={b:-1.4,inc:.42,gira:.3,peD:[-2.6,-3.4,0,0],peE:[2.8,3.6,0,0],maoD:[5,-6.2,-3.4],maoE:[5.4,4,-4.4],arma:[.72,-.28,.62],cab:[0,0,0],or:0,riso:0};
function poseGoblin(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaGb,b:-1.4+sin(a)*.8,l:cos(a)*.6,maoD:[5,-6.2,-3.4+sin(a+1)*.8],maoE:[5.4,4+cos(a)*.6,-4.4+sin(a+.4)*.7],arma:[.72,-.28,.62+sin(a)*.12],cab:[0,cos(a)*.7,sin(a+.7)*.5],or:i===3?1.6:sin(a+.4)*.5,riso:i>3?1:0}}
 if(est==='walk'){
  const ph=i/8,a=ph*PI*2,e=passo(ph,7,5.6),d=passo(ph+.5,7,5.6),q=sin(a*2+.6);
  return {b:-1.6+q*1.8,inc:.72,gira:-.5*cos(a),ql:sin(a)*.5,peE:[e.f+1,2.9,e.u,e.ponta],peD:[d.f+1,-2.9,d.u,d.ponta],maoE:[-cos(a)*6.4+1.6,3.8,-4+abs(cos(a))*2],maoD:[cos(a)*3-4,-5.4,-2.2-q*.6],arma:[-.8,-.3,.5+q*.14],cab:[1.4,0,1.6-q*.6],or:-1.6-q*1.6,corre:1,riso:1};
 }
 if(est==='hit'){
  // 0-3 agacha e recolhe a faca; 4-6 pula cravando; 7 aterrissa; 8-11 pula para trás rindo.
  return chave([[0,guardaGb],[2,{b:-4,inc:.62,gira:.8,peD:[-3.6,-3.8,0,0],peE:[3,3.8,0,0],maoD:[-4.6,-5.6,3.4],maoE:[6.4,3,-1],arma:[.5,-.3,.8],cab:[1,0,.4],or:1.6,riso:1}],[3.6,{b:-4.8,inc:.7,gira:1,peD:[-4,-3.8,0,0],peE:[3.2,3.8,0,0],maoD:[-5.4,-5.6,4.6],maoE:[7,3,-1],arma:[.5,-.2,.84],cab:[1.2,0,.4],or:2.2,riso:2}],
   [4.6,{b:3.4,inc:.86,gira:0,peD:[-6,-3,5,.8],peE:[-2,3,6,.6],maoD:[4,-4,6],maoE:[5,4,2],arma:[.8,0,.6],cab:[1,0,1],or:-2.4,riso:2}],[6,{b:3,inc:1,gira:-.6,peD:[-5,-3,3,.9],peE:[-3,3,4.4,.7],maoD:[9.4,-1.4,.6],maoE:[-2,5,1],arma:[1,.06,-.24],cab:[1,0,1.6],or:-3,riso:2,risca:1}],
   [7,{b:-3.4,inc:.86,gira:-.8,peD:[5.4,-3.2,0,0],peE:[-4,3.4,0,.5],maoD:[8.6,0,-4],maoE:[-3,5.4,0],arma:[.86,.2,-.5],cab:[1,0,.6],or:2.4,riso:2,risca:2}],[8.6,{b:-1,inc:.4,gira:-.2,peD:[1,-3.4,1.8,-.2],peE:[-3.6,3.4,0,0],maoD:[5,-4,-2],maoE:[1,6,-1],arma:[.6,-.1,.7],cab:[0,0,.4],or:-1,riso:1}],[11.6,{...guardaGb,riso:1}]],i);
 }
 return {...chave([[0,{...guardaGb,riso:3}],[1.5,{b:2.6,inc:-.5,gira:.3,peD:[2,-3.6,3,-.4],peE:[5,3.8,4,-.5],maoD:[-1,-8,3],maoE:[-1,8,4],arma:[-.3,-.5,.8],cab:[-1,0,.6],or:-2.6,riso:3}],[4,{b:-4.6,inc:-1.1,gira:0,peD:[7,-3.6,2,-.6],peE:[8,3.8,3.4,-.8],maoD:[0,-8,1],maoE:[0,8,1],arma:[-.2,-.9,.2],cab:[-1.4,0,-.4],or:2,riso:3}],[7,{b:-6.4,inc:-1.44,gira:0,peD:[7.6,-4,0,-.7],peE:[8,4.2,0,-.8],maoD:[1,-8.4,-1],maoE:[1,8.4,-1],arma:[.1,-1,0],cab:[-1,0,-1.4],or:1,riso:3}]],i),fim:i>=3};
}
/* Faca curta, com dentes no fio. */
function faca(fila,v,mao,d,l=9.4,z=.6){
 d=norma(d);fila.poe(v.z(soma(mao,d,4))+z,q=>{
  const S=v.p,p=[0,.35,.7,1].map(k=>L2(S(soma(mao,d,1+l*k)),[1.5,1.6,1.2,.4][R(k*3)]));q.tubo(p,(x,y,nx,ny,s)=>ny>.2&&F(s)%3===0?C.ferro[1]:ny<-.1?C.ferro[5]:C.ferro[3]);
  const g=S(soma(mao,d,.8)),c=S(soma(mao,d,-2));q.bola(g[0],g[1],1.7,1.5,volume(C.ouro));q.bola(c[0],c[1],1.1,1.1,volume(C.couro));
 });
 return v.p(soma(mao,d,1+l));
}
function goblin(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseGoblin(est,i),fora=!v.lado&&est==='hit'?(o.maoD=soma(o.maoD,[0,-(v.costas?5:2)*u01(i<5?i/3:(10-i)/3),0])):0,J=esqueleto(GB,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p;
 perna(fila,v,D,C.verde,C.couro,{r:[2.7,2.1,1.7],cano:.62,sola:4});perna(fila,v,E,C.verde,C.couro,{r:[2.7,2.1,1.7],cano:.62,sola:4});
 // Barriga e colete de couro com a alça cruzada.
 fila.poe(0,q=>{
  const a=S(soma(J.quadril,[0,0,-.4])),m=S(mist(J.quadril,J.peito,.5)),b=S(J.peito),k=v.lado?.9:1,pele=volume(C.verde),col=volume(C.couro);
  q.tubo([L2(a,4.4*k),L2(m,5*k),L2(b,4.6*k)],(x,y,nx,ny,s,l)=>{const dentro=v.costas?false:v.lado?l<-.1:abs(l)<.42;if(abs(l+.55-s*.16)<.17&&!v.costas)return C.ouro[1];return dentro?pele(x,y,nx,ny):col(x,y,nx,ny)});
 });
 // Tanga rasgada, com a ponta indo atrás do movimento.
 const vai=o.corre?-3:-(o.or||0)*.3;
 for(const [f,z] of [[1,3],[-1,-2]])fila.poe((v.lado?.5:v.costas?-f*2:f*2)+(f>0?.2:0),q=>{
  const a=S(soma(J.quadril,[f*2.6,0,.6])),b=S(soma(J.quadril,[f*2.6+vai,0,-5.4+(o.corre?1.2:0)])),w=v.lado?2:3.4;
  q.poli([a[0]-w,a[1],a[0]+w,a[1],b[0]+w*.8,b[1],b[0]+w*.2,b[1]-1.6,b[0]-w*.3,b[1]+.6,b[0]-w,b[1]-.8],(x,y)=>C.trapo[grampo(2.6-(y-a[1])*.18-(x-a[0])*.12+tr(x,y),3)]);
 });
 fila.poe(2.4,q=>{const a=S(soma(J.quadril,[0,0,.8])),w=v.lado?4:4.8;q.tubo([[a[0]-w,a[1],1.1],[a[0]+w,a[1],1.1]],volume(C.couro,{claro:-.1}));if(!v.costas)q.caixa(R(a[0]-(v.lado?4:1)),R(a[1])-1,2,2,C.ouro[3])});
 const pele=volume(C.verde);braco(fila,v,E,pele,C.verde,{r:[2.1,1.8,1.6],corte:.55,punho:C.couro});braco(fila,v,D,pele,C.verde,{r:[2.1,1.8,1.6],corte:.55,punho:C.couro,z:.3});
 let ponta=null;if(!o.fim)ponta=faca(fila,v,D.mao,o.arma);
 // Cabeça larga, orelhas compridas e nariz de gancho.
 const [hx,hy]=S(J.cabeca),x=R(hx),y=R(hy),zc=(o.riso===3?1:v.z(J.cabeca))+(v.costas?6:5),or=o.or||0;
 for(const s of v.lado?[1,-1]:[-1,1])fila.poe(v.lado?zc+(s>0?.4:-1.4):zc-.6,q=>{
  const L=v.lado&&s<0,a=v.lado?[x+2.4-(L?3:0),y-1.6-(L?2:0)]:[x+s*5.6,y-.6],m=v.lado?[a[0]+(L?3.4:4.6),a[1]-3-or*.5]:[a[0]+s*5.4,a[1]-1.6-or*.5],b=v.lado?[a[0]+(L?6.4:9.4),a[1]-(L?5:5.6)-or*1.3]:[a[0]+s*10.6,a[1]-3.4-or*1.3];
  q.tubo([[...a,L?2:3.2],[...m,L?1.6:2.4],[...b,.5]],(X,Y,nx,ny,d,l)=>!v.costas&&abs(l+.05)<.34&&d>1.4&&d<10?C.trapo[2]:volume(C.verde,{claro:s<0&&v.lado?-.16:0})(X,Y,nx,ny));
 });
 fila.poe(zc,q=>{q.bola(x,y,v.lado?7.2:7.9,6.3,pele);if(!v.costas)q.bola(x+(v.lado?-1.6:0),y+3,v.lado?5:5.6,3.6,volume(C.verde,{claro:.03}))});
 if(v.costas)fila.poe(zc+.1,q=>{q.linha(x-4,y-3,x+3,y-4,C.verde[4]);q.linha(x-3,y+3,x+3,y+3,C.verde[1])},null);
 else fila.poe(zc+.6,q=>{
  const k=o.riso,morto=k===3,olho=(a,s)=>{if(morto){q.linha(a,y-1,a+2,y+1,TINTA);q.linha(a+2,y-1,a,y+1,TINTA);return}q.caixa(a,y-1,3,2,C.brasa[3]);q.ponto(a+(s<0?1:s?1:0),y,C.brasa[0]);q.ponto(a+(s<0?1:s?1:0),y-1,C.brasa[1]);q.linha(a-(s<0?1:0),y-2-(s<0?1:0),a+3-(s<0?0:0),y-2-(s>0?1:0)+(s<0?1:0),C.verde[0])};
  if(v.lado){
   olho(x-6,0);q.tubo([[x-6,y+1,1.8],[x-8.8,y+2.2,1.5],[x-9.8,y+4,.7]],volume(C.verde,{claro:.12}));
   if(k>1&&!morto){q.caixa(x-7,y+4,6,3,'#3b0f14');q.ponto(x-6,y+4,C.osso[5]);q.ponto(x-4,y+4,C.osso[5]);q.ponto(x-2,y+4,C.osso[5]);q.ponto(x-5,y+6,C.osso[4])}else{q.linha(x-7,y+5,x-1,y+4,C.verde[0]);if(k){q.ponto(x-5,y+4,C.osso[5]);q.ponto(x-3,y+4,C.osso[5])}q.ponto(x,y+3,C.verde[0])}
  }else{
   olho(x-6,-1);olho(x+3,1);q.tubo([[x,y+.6,1.7],[x,y+3.4,1.5],[x-.4,y+5,.7]],volume(C.verde,{claro:.14}));
   if(k>1&&!morto){q.caixa(x-4,y+5,9,2,'#3b0f14');for(const a of [-4,-2,2,4])q.ponto(x+a,y+5,C.osso[5]);q.ponto(x-3,y+6,C.osso[4]);q.ponto(x+3,y+6,C.osso[4])}else{q.linha(x-5,y+4,x-3,y+5,C.verde[0]);q.linha(x+3,y+5,x+5,y+4,C.verde[0]);q.linha(x-2,y+6,x+2,y+6,C.verde[0]);if(k){q.ponto(x-3,y+6,C.osso[5]);q.ponto(x+3,y+6,C.osso[5])}}
  }
 },null);
 // Rastro da estocada.
 if(o.risca&&ponta&&i>=5&&i<=7)fila.poe(v.costas?-9:8,q=>{const d=norma(o.arma),p=[0,1,2,3].map(k=>S(soma(D.mao,d,10-k*6.4)));for(const j of [-1.6,0,1.8])q.linha(p[1][0],p[1][1]+j,p[i===7?2:3][0],p[i===7?2:3][1]+j*1.6,j?'#b9e6a0':'#f6ffe4')},null);
 return fila.pinta();
}

/* ═══ Esqueleto arqueiro ═══ Só osso, capuz esfarrapado e um arco maior que ele. */
const EA={quadril:13,tronco:10.4,pescoco:7.8,ombro:5.2,abre:2.4,coxa:6.8,canela:6.6,braco:6.2,ante:6.2,joelho:.1};
const guardaEa={b:-.4,inc:.08,gira:-.2,peD:[-2.4,-3.2,0,0],peE:[2.6,3.2,0,0],maoD:[1.6,-6.8,-9.6],maoE:[4.6,6.4,-6],arco:[.92,.3,-.1],eixo:[-.1,.12,1],puxa:0,fl:0,cab:[0,0,0],pano:0};
const miraEa={b:-1.2,inc:.02,gira:-1.05,peD:[-4.6,-3,0,0],peE:[4.6,3,0,0],maoE:[12,2.2,.4],maoD:[3.6,-3.4,1],cotD:[-.8,-.6,.3],cotE:[0,.4,-1],arco:[1,0,.02],eixo:[0,-.14,1],puxa:0,fl:1,cab:[.4,0,0],pano:1};
function poseArqueiro(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaEa,b:-.4+sin(a)*.6,ql:cos(a)*.4,maoD:[1.6,-6.8,-9.8+sin(a+.6)*.7],maoE:[4.6,6.4,-6+sin(a+1)*.8],cab:[.3*cos(a),cos(a)*.3,sin(a+.5)*.4],pano:sin(a)*.6,queixo:i===4?1:0}}
 if(est==='walk'){
  const ph=i/8,a=ph*PI*2,e=passo(ph,6,3.8),d=passo(ph+.5,6,3.8),q=sin(a*2+.6);
  return {...guardaEa,b:-.8+q*1.1,inc:.16,gira:-.3*cos(a),ql:sin(a)*.5,peE:[e.f+.4,2.5,e.u,e.ponta],peD:[d.f+.4,-2.5,d.u,d.ponta],maoD:[cos(a)*4.6,-6.6,-9.4+abs(cos(a))*1.2],maoE:[4.4-cos(a)*1.2,6.2,-5.4-q*.8],cab:[.6,sin(a)*.4,-q*.8],pano:a,queixo:q>.5?1:0,corre:1};
 }
 if(est==='hit'){
  // 0-2 pega a flecha e ergue o arco; 3-7 estica a corda; 8 solta; 9-11 vibra e busca outra.
  const p=chave([[0,guardaEa],[1.2,{...guardaEa,inc:0,gira:-.6,maoD:[-4.4,-4.4,4.6],cotD:[-.4,-1,.6],maoE:[8,4.4,-2],arco:[1,.1,0],pano:.4}],[2.6,{...miraEa,maoD:[9.6,.4,.6]}],[6,{...miraEa,b:-1.6,inc:-.04,puxa:1,maoD:[.4,-3.6,1.6]}],[7.4,{...miraEa,b:-1.7,inc:-.06,puxa:1.06,maoD:[-.2,-3.8,1.7]}],[8,{...miraEa,b:-1.2,inc:.06,puxa:0,fl:0,maoD:[-4.4,-5.6,2.4],pano:2}],[9.4,{...miraEa,b:-.8,inc:.08,puxa:0,fl:0,maoD:[-3,-6.4,-2],pano:2.4}],[11.6,guardaEa]],i);
  p.puxa=i<3?0:i<=7?min(1.06,(i-2)/3.6):0;p.fl=i>=2&&i<=7?1:0;p.treme=i===7?.5:i===6?-.5:0;p.vibra=i===8?1.6:i===9?-1:i===10?.5:0;p.queixo=i>=7&&i<=9?1:0;p.olho=i>=3&&i<=8?1:0;return p;
 }
 if(est==='surge'){
  // Acuado, larga a corda e crava uma flecha com a mão: 0-3 ergue, 4-5 desce, 6-7 volta.
  const p=chave([[0,guardaEa],[2.6,{...guardaEa,b:.4,inc:-.16,gira:.7,maoD:[-2,-7,10],maoE:[3,7,-8],cab:[-.4,0,.4],pano:.8}],[3.3,{...guardaEa,b:.5,inc:-.18,gira:.75,maoD:[-2.6,-7,10.4],maoE:[3,7,-8],cab:[-.4,0,.4],pano:1}],[4,{...guardaEa,b:-2.4,inc:.5,gira:-.5,peD:[-5,-3.4,0,.4],peE:[6,3.4,0,0],maoD:[11.4,-1.6,-2],maoE:[-1,8,-5],cab:[1.2,0,0],pano:2}],[5.2,{...guardaEa,b:-2.8,inc:.56,gira:-.56,peD:[-5,-3.4,0,.4],peE:[6,3.4,0,0],maoD:[11,-1,-4.4],maoE:[-1,8,-5],cab:[1.4,0,0],pano:2.4}],[7.4,{...guardaEa,maoD:[4,-6.8,-8]}]],i);
  p.faca=i<4?[.5,.1,-.86]:[.8,.1,-.6];p.queixo=i>=2&&i<=5?1:0;p.olho=i>=1&&i<=5?1:0;p.golpe=i===4||i===5?i-3:0;return p;
 }
 return {...chave([[0,guardaEa],[1.6,{...guardaEa,b:1,inc:-.24,maoD:[-2,-9,1],maoE:[-1,9,2],cab:[-1.4,0,1.6],pano:1}],[3.4,{...guardaEa,b:-6,inc:.2,peD:[-3,-4,0,.6],peE:[3,4,0,-.4],maoD:[1,-8,-6],maoE:[1,8,-6],cab:[1,-2,2.4],pano:2}],[5,{...guardaEa,b:-10.4,inc:.6,peD:[-5,-5,0,.8],peE:[6,5,0,-.6],maoD:[2,-8,-8],maoE:[3,8,-8],cab:[4,-4,-1],pano:3}],[7,{...guardaEa,b:-11.6,inc:1,peD:[-6,-6,0,.9],peE:[7,6,0,-.7],maoD:[2,-9,-5],maoE:[3,9,-5],cab:[5,-6,-4.6],pano:3}]],i),monte:i/7,queixo:1,fim:i>=3};
}
function ossoLongo(q,a,b,r,cs){q.tubo([L2(a,r+.5),L2([mist(a[0],b[0],.25),mist(a[1],b[1],.25)],r-.1),L2([mist(a[0],b[0],.75),mist(a[1],b[1],.75)],r-.1),L2(b,r+.4)],cs)}
function arqueiro(dir,est,i,so=null){
 if(est==='morte'&&i>1&&!so)return desmonta(dir,i);
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseArqueiro(est,i);if(so)o.fim=0;
 if(!v.lado&&est==='hit'){const k=u01(i<6?i/2:(11-i)/3);o.maoE=soma(o.maoE,[0,(v.costas?6:4.4)*k,(v.costas?2:-1.4)*k]);o.maoD=soma(o.maoD,[0,-1.4*k,(v.costas?1.4:-1)*k])}
 const J=esqueleto(EA,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,os=volume(C.osso),osE=volume(C.osso,{claro:v.lado?-.18:0});
 for(const l of [D,E])fila.poe(v.z(l.joelho)*.5-3,q=>{
  const cs=l===E?osE:os,a=S(l.quadril),j=S(l.joelho),z=S(l.tornozelo),b=S(soma(l.tornozelo,[4.4*cos(l.ponta),l.s*.6,-1.4-4*sin(l.ponta)*.8]));
  ossoLongo(q,a,j,1.15,cs);ossoLongo(q,j,z,1.05,cs);q.bola(j[0],j[1],1.7,1.6,cs);q.tubo([L2([z[0],z[1]+.4],1.3),L2(b,1)],cs);
 });
 // Costelas abertas: dá para ver o escuro entre elas.
 fila.poe(0,q=>{
  const a=S(soma(J.quadril,[0,0,.4])),m=S(mist(J.quadril,J.peito,.42)),b=S(soma(J.peito,[0,0,.4])),k=v.lado?.74:1;
  q.tubo([L2(a,1.5),L2(m,1.4),L2(b,1.4)],os);q.bola(a[0],a[1],4*k,2.4,os);q.bola(a[0],a[1]+.6,1.4*k,1,()=>C.sombra[1]);
  q.tubo([L2(m,3.4*k),L2([mist(m[0],b[0],.5),mist(m[1],b[1],.5)],4.9*k),L2(b,4.8*k)],(x,y,nx,ny,s,l)=>{if(abs(l)<.14)return C.osso[4];if(v.costas)return C.sombra[2];return R(y+abs(l)*1.6)%3?C.osso[grampo(4.8-abs(nx)*2-(nx>0?.8:0),5)]:C.sombra[0]});
 });
 // Capa curta e esfarrapada, com aljava nas costas.
 const sopro=o.corre?-3.6:0,ondas=sin(o.pano||0);
 fila.poe(v.costas?3:-4,q=>{
  const a=S(soma(J.peito,[-2.4,0,2])),b=S(soma(J.quadril,[-3.4+sopro*.5,0,1])),c=S(soma(J.quadril,[-4+sopro,ondas*1.2,-7])),k=v.lado?.66:1;
  q.tubo([L2(a,4.6*k),L2(b,5.4*k),L2(c,5.6*k)],(x,y,nx,ny,s,l)=>{if(y>c[1]+((x*3+7)%5)*.7-1)return null;return C.sombra[grampo(2.4-ny*.7-nx*.9+((F(x+s*.2)%4)===0?-.8:0)+tr(x,y)*.8,4)]});
 });
 fila.poe(v.costas?4:-5,q=>{
  const a=S(soma(J.peito,[-3.4,1.4,2.4])),b=S(soma(J.quadril,[-3.6,-2.6,3]));q.tubo([L2(b,2),L2(a,2.3)],volume(C.couro));
  for(const k of [-1.4,.2,1.7]){const p=S(soma(J.peito,[-3.6+k*.3,1.8+k,7.2]));q.linha(a[0]+k*.7,a[1]-1,p[0],p[1],C.madeira[3]);q.ponto(p[0],p[1],C.trapo[3]);q.ponto(p[0]+1,p[1]+1,C.osso[4]);q.ponto(p[0]-1,p[1]+1,C.osso[3])}
 });
 const membro=(l,z,cs)=>fila.poe(v.z(mist(l.cotovelo,l.mao,.5))+z,q=>{const a=S(l.ombro),c=S(l.cotovelo),m=S(l.mao);ossoLongo(q,a,c,1.05,cs);ossoLongo(q,c,m,1,cs);q.bola(c[0],c[1],1.4,1.4,cs);q.bola(a[0],a[1],1.9,1.7,cs);q.bola(m[0],m[1],1.7,1.6,cs)});
 membro(E,0,osE);membro(D,.4,os);
 // Arco: dois braços curvos, corda que segue a mão e flecha encaixada.
 if(!(o.fim)){
  const d=norma(o.arco),w=norma(o.eixo),m=soma(E.mao,[0,0,0]),pux=o.puxa||0,tre=o.vibra||0;
  const P=k=>soma(soma(m,w,k*11.4),d,1.6-(4.6+pux*2.6)*k*k),corda=pux||o.fl?soma(D.mao,d,1):soma(soma(m,d,-3.2),d,tre);
  fila.poe(v.z(m)+(v.costas?-1:1.6),q=>{
   const a=S(P(-1)),b=S(P(1)),c=S(corda);q.linha(a[0],a[1],c[0],c[1],'#d8e2ea');q.linha(b[0],b[1],c[0],c[1],'#d8e2ea');
   q.tubo([-1,-.72,-.4,0,.4,.72,1].map(k=>L2(S(P(k)),1-abs(k)*.45)),(x,y,nx)=>nx<.2?C.madeira[4]:C.madeira[2]);const h=S(m);q.bola(h[0],h[1],1.5,1.7,volume(C.couro));q.ponto(a[0],a[1],C.osso[4]);q.ponto(b[0],b[1],C.osso[4]);
  });
  if(o.fl)fila.poe(v.z(m)+(v.costas?-1.2:2),q=>{const a=S(corda),b=S(soma(m,d,5.4)),e=S(soma(m,d,8.4));q.linha(a[0],a[1],b[0],b[1],C.madeira[4]);q.tubo([L2(b,1.4),L2(e,.4)],()=>o.puxa>1?C.brasa[3]:C.ferro[5]);q.ponto(a[0],a[1]-1,C.trapo[3]);q.ponto(a[0],a[1]+1,C.trapo[3])});
 }
 if(o.faca)fila.poe(v.z(D.mao)+(v.costas?-1:2.4),q=>{const d=norma(o.faca),a=S(soma(D.mao,d,-5)),b=S(soma(D.mao,d,8)),e=S(soma(D.mao,d,11.4));q.linha(a[0],a[1],b[0],b[1],C.madeira[4]);q.tubo([L2(b,1.7),L2(e,.4)],()=>C.ferro[5]);q.ponto(a[0]-1,a[1],C.trapo[3]);q.ponto(a[0]+1,a[1],C.trapo[3])});
 if(o.golpe)fila.poe(v.costas?-9:12,q=>{let ant=null;for(let k=0;k<=8;k++){const a=1.5-k/8*(o.golpe===1?1.7:2.1),p=S(soma(J.peito,[cos(a)*17,-2,sin(a)*14-1]));if(ant&&k>(o.golpe===1?1:5))q.linha(ant[0],ant[1],p[0],p[1],k>5?'#ffffff':'#c9d6ea',k>4?2:1);ant=p}},null);
 // Caveira grande sob o capuz.
 const [hx,hy]=S(J.cabeca),x=R(hx),y=R(hy),zc=(o.fim?6:v.z(J.cabeca))+(v.costas?6:5),bx=o.queixo?1.4:0;
 fila.poe(zc,q=>{
  if(!v.costas)q.bola(x+(v.lado?-1.6:0),y+4.2+bx,v.lado?4:4.2,2.6,osE);
  q.bola(x,y-1,v.lado?6.6:6.6,5.8,os);if(v.lado)q.bola(x-3,y+1.6,3.8,2.8,os);else if(v.frente){q.bola(x-3.6,y+2.6,2.4,1.9,os);q.bola(x+3.6,y+2.6,2.4,1.9,os)}
  if(v.costas){q.linha(x+2,y-6,x,y-3,C.osso[1]);q.linha(x,y-3,x+1,y-1,C.osso[1]);q.linha(x-3,y+3,x+3,y+3,C.osso[2])}
 });
 if(!v.costas)fila.poe(zc+.2,q=>{
  const luz=o.olho?C.brasa[3]:C.brasa[2],fundo=C.sombra[0];
  if(v.lado){q.caixa(x-5,y-1,4,4,fundo);q.ponto(x-6,y,fundo);q.caixa(x-5,y,2,2,C.brasa[1]);q.ponto(x-5,y,luz);q.ponto(x-7,y+3,fundo);q.linha(x+1,y+1,x+3,y+3,C.osso[2]);q.linha(x-5,y-3,x-2,y-3,C.osso[2]);for(const a of [-6,-4,-2])q.ponto(x+a,y+5,C.osso[0]);if(bx)q.linha(x-6,y+5,x-1,y+5,fundo)}
  else{q.linha(x-5,y-3,x-2,y-2,C.osso[2]);q.linha(x+5,y-3,x+2,y-2,C.osso[2]);for(const s of [-5,2]){q.caixa(x+s,y-1,4,4,fundo);q.caixa(x+s+1,y,2,2,C.brasa[1]);q.ponto(x+s+1,y,luz)}q.ponto(x-1,y+3,fundo);q.ponto(x,y+3,fundo);q.ponto(x,y+2,fundo);for(const a of [-3,-1,1,3])q.ponto(x+a,y+5,C.osso[0]);if(bx)q.linha(x-3,y+5,x+3,y+5,fundo);q.linha(x+4,y-6,x+2,y-3,C.osso[1])}
 },null);
 // Capuz caído nos ombros e subindo pela nuca.
 fila.poe(zc-.5+(v.costas?.7:0),q=>q.tubo(v.lado?[[x-3,y+7.6,1.8],[x+2,y+6.6,2.6],[x+6,y+4.4,2.2]]:[[x-6.4,y+(v.costas?5.4:6.4),2.1],[x,y+(v.costas?7:8),2.6],[x+6.4,y+(v.costas?5.4:6.4),2.1]],(X,Y,nx,ny)=>C.sombra[grampo(3-ny*1.3-nx*.8+tr(X,Y)*.8,4)]));
 // Na queda, a caveira e o resto do corpo são desenhados à parte.
 if(so)fila.l=fila.l.filter(q=>so==='caveira'?q.z===zc||q.z===zc+.2:q.z!==zc&&q.z!==zc+.2);
 return fila.pinta();
}
function desmonta(dir,i){
 const k=(i-1)/6,corpo=B.desaba(arqueiro(dir,'morte',1,'corpo'),min(1,.12+k*1.05),{cx:CX,pe:PE,lado:5.4,abre:1.7,salto:9,menor:4}),c=arqueiro(dir,'morte',1,'caveira'),l=c.limites(),w=l.r-l.l+1,h=l.b-l.t+1,m=c.recorte(l.l,l.t,w,h);
 // A caveira quica uma vez e rola: cada passo é um quarto de volta exato, sem borrar os pixels.
 const [dx,alto,volta]=[[0,0,0],[0,0,0],[1,30,0],[4,20,0],[8,6,3],[11,3,2],[14,0,0],[15,0,0]][i],g=new Tela(volta&1?h:w,volta&1?w:h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4;if(!m.d[o+3])continue;const cor=[m.d[o],m.d[o+1],m.d[o+2],255],[X,Y]=volta===3?[y,w-1-x]:volta===2?[w-1-x,h-1-y]:[x,y];g.ponto(X,Y,i>5&&cor[0]>cor[1]*1.7&&cor[0]>90?C.sombra[0]:cor)}
 return corpo.colar(g,R(CX-dx-g.w/2-2),R(PE+2-alto-g.h));
}

/* ═══ Orc escudeiro ═══ Pesado, armadura de placas, escudo redondo na mão de cá e lança comprida na de lá. */
const OE={quadril:12.6,tronco:12.4,pescoco:7.4,ombro:8.4,abre:3.8,coxa:6.8,canela:6.4,braco:6.8,ante:6.8,joelho:.24};
const guardaOe={b:-.8,inc:.1,gira:-.1,peD:[-2.4,-5.4,0,0],peE:[2.8,5.4,0,0],maoD:[6.6,-7.4,-5],maoE:[2.6,10.4,-3],lan:[.1,.04,1],pega:0,cab:[0,0,0],bravo:0};
function poseOrc(est,i){
 if(est==='idle'){const a=i/6*PI*2;return {...guardaOe,b:-.8+sin(a)*.8,maoD:[6.6,-7.4,-5+sin(a+.9)*.7],maoE:[2.6,10.4,-3-sin(a)*.5],lan:[.1+.02*sin(a),.04,1],cab:[0,0,sin(a+.6)*.5],bufa:i===2||i===3?1:0}}
 if(est==='walk'){
  // Pisada pesada: o corpo passa de um pé para o outro e o escudo vai na frente.
  const ph=i/8,a=ph*PI*2,e=passo(ph,5.8,3.6),d=passo(ph+.5,5.8,3.6),q=sin(a*2+.5);
  return {...guardaOe,b:-1.4+q*1.3,inc:.2,gira:-.18*cos(a),ql:sin(a)*1.3,l:sin(a)*.8,peE:[e.f,4.2,e.u,e.ponta],peD:[d.f,-4.2,d.u,d.ponta],maoD:[8.4,-5.4,-3.4+q*.7],maoE:[2+cos(a)*1.2,10,-2.6-q*.8],lan:[.34,.06,.94],cab:[1,-sin(a)*.6,-q*.6]};
 }
 if(est==='hit'){
  // 0-4 recua atrás do escudo com a lança deitada; 5-6 estoca com o corpo todo; 7-8 segura; 9-11 volta.
  return chave([[0,guardaOe],[2,{...guardaOe,b:-2.6,inc:-.02,gira:.5,peD:[-1,-5.6,0,0],peE:[-1.6,5.4,0,0],maoD:[9,-5.6,-2],maoE:[-4,9.6,.4],lan:[1,-.06,.06],pega:0,bravo:1}],[4.2,{...guardaOe,b:-3.4,inc:-.1,gira:.75,peD:[0,-5.6,0,0],peE:[-4,5.4,0,.3],maoD:[9.4,-5.4,-1.4],maoE:[-7.6,8.6,1],lan:[1,-.05,.04],bravo:1}],
   [5,{...guardaOe,b:-2.4,inc:.42,gira:-.7,peD:[-7.4,-5.2,0,.6],peE:[9,5,0,0],maoD:[1,-9.4,-3],maoE:[14.6,4,-1],lan:[1,-.04,-.02],bravo:2,risca:1}],[6,{...guardaOe,b:-3,inc:.5,gira:-.85,peD:[-8,-5.2,0,.7],peE:[9.6,5,0,0],maoD:[0,-9.6,-3],maoE:[16,3.6,-1.4],lan:[1,-.04,-.05],bravo:2,risca:2}],[8,{...guardaOe,b:-2.8,inc:.44,gira:-.7,peD:[-7.4,-5.2,0,.6],peE:[9.2,5,0,0],maoD:[1.4,-9.4,-3.4],maoE:[14.4,4,-2],lan:[1,-.04,-.08],bravo:1}],[11.6,guardaOe]],i);
 }
 return {...chave([[0,{...guardaOe,bravo:3}],[1.8,{...guardaOe,b:.6,inc:-.26,maoD:[-2,-11,1],maoE:[-2,11,2],lan:[-.2,.5,.8],cab:[-1,0,.6],bravo:3}],[3.8,{...guardaOe,b:-8.4,inc:.1,peD:[-4.6,-5,0,.9],peE:[-4,5,0,.9],maoD:[2,-10,-8],maoE:[2,10,-8],lan:[.4,.8,.2],cab:[.6,0,-1],bravo:3}],[5.6,{...guardaOe,b:-9.6,inc:1,peD:[-7,-5.4,0,1],peE:[-7,5.4,0,1],maoD:[4,-10,-3],maoE:[4,10,-3],lan:[.4,.9,0],cab:[1,0,-2],bravo:3}],[7,{...guardaOe,b:-9.6,inc:1.44,peD:[-8,-5.6,0,1],peE:[-8,5.6,0,1],maoD:[3,-10.6,-1],maoE:[3,10.6,-1],lan:[.4,.9,0],cab:[1,0,-3],bravo:3}]],i),fim:i>=3};
}
function lanca(fila,v,mao,d,pega,z=.8){
 d=norma(d);const S=v.p,at=k=>soma(mao,d,k-pega);
 fila.poe(v.z(at(5))*.6+z,q=>{
  const a=S(at(-15)),b=S(at(15)),e=S(at(23)),lx=b[0]-e[0],ly=b[1]-e[1],L=Math.hypot(lx,ly)||1,nx=-ly/L,ny=lx/L;
  q.tubo([L2(a,1.1),L2(b,1.1)],volume(C.madeira));q.tubo([L2(S(at(13.4)),1.6),L2(b,1.6)],volume(C.ouro));
  const m=S(at(17.6));q.poli([b[0],b[1],m[0]+nx*3,m[1]+ny*3,e[0],e[1],m[0]-nx*3,m[1]-ny*3],(x,y)=>(x-m[0])*nx+(y-m[1])*ny>0?C.ferro[3]:C.ferro[5]);if(L<5)q.bola(b[0],b[1],2.6,2.6,volume(C.ferro));
  const f=S(at(12));q.ponto(f[0]+1,f[1]+1,C.trapo[3]);q.ponto(f[0]+1,f[1]+2,C.trapo[2]);q.ponto(f[0],f[1]+3,C.trapo[2]);
 });
 return S(at(23));
}
function escudo(fila,v,mao,z,virado=1){
 fila.poe(z,q=>{
  const [x,y]=v.p(mao),rx=v.lado?7.4*virado:8.4,ry=8.8;
  q.bola(x,y,rx,ry,(X,Y,nx,ny)=>{const k=nx*nx+ny*ny;if(k>.74)return C.ferro[grampo(3.4-ny*1.6-nx*1.2+tr(X,Y)*.6,5)];if(k>.64)return C.madeira[0];if(v.costas)return C.madeira[grampo(1.4-ny*.4+tr(X,Y)*.6,2)];const p=(R(X-x)+40)%5;return C.madeira[p===0?1:grampo(2.9-ny*.9-nx*.7+(p===2?.4:0)+tr(X,Y)*.7,4)]});
  if(v.costas){q.linha(x-3,y,x+3,y,C.couro[4]);return}
  q.bola(x,y,2.9*(v.lado?virado:1),3,volume(C.ferro,{claro:.06}));q.ponto(x-1,y-1,C.ferro[5]);
  for(const a of [.6,2.2,3.8,5.4]){q.ponto(x+cos(a)*rx*.88,y+sin(a)*ry*.88,C.ouro[3])}q.linha(x+3,y-6,x+1,y-3,C.madeira[0]);q.linha(x-5,y+3,x-3,y+5,C.madeira[0]);
 });
}
function orc(dir,est,i){
 const t=new Tela(N,N),v=vista(dir,CX,PE),o=poseOrc(est,i),fora=!v.lado&&est==='hit'?(o.maoE=soma(o.maoE,[0,(v.costas?6:2)*u01(i<5?i/3:(11-i)/3),0])):0,J=esqueleto(OE,o),fila=new Fila(t,v),{dir:D,esq:E}=J.lados,S=v.p,fe=volume(C.ferro,{claro:-.13}),pele=volume(C.orc);
 perna(fila,v,D,C.couro,C.ferro,{r:[3.7,3.2,2.8],cano:.45,sola:4.2});perna(fila,v,E,C.couro,C.ferro,{r:[3.7,3.2,2.8],cano:.45,sola:4.2});
 // Peitoral de placas, com cinto e saiote de couro.
 fila.poe(0,q=>{
  const a=S(soma(J.quadril,[0,0,-.6])),m=S(mist(J.quadril,J.peito,.5)),b=S(soma(J.peito,[0,0,.4])),k=v.lado?.84:1;
  q.tubo([L2(a,6.4*k),L2(m,7.4*k),L2(b,8*k)],(x,y,nx,ny,s,l)=>{if(s<4)return C.couro[grampo(3-nx*1.4-(F(x+60)%4===0?1.4:0)+tr(x,y),4)];if(!v.lado&&abs(l)<.07)return C.ferro[0];if((s>9.4&&s<10.2))return C.ferro[1];return fe(x,y,nx,ny)});
  const c=S(soma(J.quadril,[0,0,1.4])),w=v.lado?5.4:6.6;q.tubo([[c[0]-w,c[1],1.5],[c[0]+w,c[1],1.5]],volume(C.couro,{claro:-.1}));if(!v.costas)q.caixa(R(c[0]-(v.lado?6:1.5)),R(c[1]-1.5),3,3,C.ouro[3]);
 });
 for(const [f,z] of [[1,1.4],[-1,-2]])fila.poe(v.lado?.3:v.costas?-f*2.4:f*2.4,q=>{const a=S(soma(J.quadril,[f*3.4,0,.4])),b=S(soma(J.quadril,[f*3.4,0,-6])),w=v.lado?2.4:3.6;q.poli([a[0]-w,a[1],a[0]+w,a[1],b[0]+w*.9,b[1],b[0],b[1]+1.6,b[0]-w*.9,b[1]],(x,y)=>C.trapo[grampo(2.7-(y-a[1])*.14-(x-a[0])*.16+tr(x,y),3)])});
 for(const [l,z] of [[E,0],[D,.3]]){
  braco(fila,v,l,pele,C.orc,{r:[3.4,3,2.6],corte:.4,punho:C.ferro,z});
  // Ombreira com ponta.
  fila.poe(v.z(l.ombro)*.6+(l===D?1.6:.8)+(v.costas?2:1),q=>{const [x,y]=S(soma(l.ombro,[0,l.s*.8,1.2])),s=v.lado?0:(v.costas?-l.s:l.s);q.tubo([[x+s*2,y-2,1.8],[x+s*5,y-6.4,.4]],volume(C.osso));q.bola(x,y,4.6,3.8,fe);q.linha(x-3,y+2,x+3,y+2,C.ferro[1]);q.ponto(x,y,C.ouro[3])});
 }
 let ponta=null;if(!o.fim)ponta=lanca(fila,v,E.mao,o.lan,o.pega||0,v.lado?-.6:.8);
 if(!o.fim)escudo(fila,v,soma(D.mao,[1,v.lado?-1.4:0,0]),v.lado?14:v.costas?-7:9,1);
 // Cabeça encaixada nos ombros, com presas de baixo.
 const [hx,hy]=S(J.cabeca),x=R(hx),y=R(hy),zc=v.z(J.cabeca)*.6+(v.costas?4.4:5);
 fila.poe(zc,q=>{
  if(!v.lado)for(const s of [-1,1])q.tubo([[x+s*5.6,y,2],[x+s*10,y-2.4,.6]],pele);else q.tubo([[x+3,y,2],[x+7.6,y-2.4,.6]],pele);
  q.bola(x,y-.6,v.lado?6.4:6.8,6,pele);if(!v.costas)q.bola(x-(v.lado?2:0),y+3.4,v.lado?5:5.8,3.4,volume(C.orc,{claro:.02}));
 });
 fila.poe(zc+.2,q=>{ // Elmo aberto com chifres.
  for(const s of v.lado?[1]:[-1,1])q.tubo(v.lado?[[x+1,y-5,2],[x+3,y-9.4,1.4],[x+1,y-13,.4]]:[[x+s*5,y-4.4,2],[x+s*9.4,y-7.6,1.5],[x+s*9.6,y-12.4,.4]],volume(C.osso));
  q.bola(x,y-3.4,v.lado?6.8:7.3,4.6,(X,Y,nx,ny)=>Y>y-(v.costas?-1:2)?null:fe(X,Y,nx,ny));q.linha(x-(v.lado?6:6),y-2,x+6,y-2,C.ouro[2]);
 });
 if(!v.costas)fila.poe(zc+.6,q=>{
  const k=o.bravo,morto=k===3,olho=(a,s)=>{if(morto){q.linha(a,y-1,a+2,y+1,TINTA);q.linha(a+2,y-1,a,y+1,TINTA)}else{q.caixa(a,y,3,2,TINTA);q.caixa(a+(s>0?0:1),y,2,k?2:1,k>1?C.brasa[3]:C.brasa[2]);q.ponto(a+1,y,C.brasa[3])}};
  if(v.lado){olho(x-6,1);q.ponto(x-6,y+3,C.orc[0]);q.linha(x-7,y+5,x-2,y+5,C.orc[0]);if(k===1||k===2){q.caixa(x-7,y+4,5,3,'#38100f')}q.caixa(x-6,y+3,1,3,C.osso[5]);q.ponto(x-3,y+4,C.osso[4])}
  else{olho(x-5,-1);olho(x+3,1);q.linha(x-1,y+2,x+1,y+2,C.orc[1]);if(k===1||k===2)q.caixa(x-3,y+4,7,3,'#38100f');else q.linha(x-4,y+5,x+4,y+5,C.orc[0]);for(const s of [-4,4]){q.caixa(x+s,y+3,1,3,C.osso[5]);q.ponto(x+s-(s>0?1:-1),y+5,C.osso[3])}}
  if(o.bufa){const a=v.lado?x-9:x;risco(q,a,y+4,v.lado?[[-1,0],[-3,-1],[-4,1]]:[[-2,4],[2,4],[-4,5],[4,5]],'#dfe8f0')}
 },null);
 if(o.risca&&ponta)fila.poe(v.costas?-9:12,q=>{const d=norma(o.lan);for(const [j,a,b] of [[-3,14,2],[-1.4,18,-2],[1.6,18,0],[3.2,13,3]]){const p=S(soma(E.mao,d,a)),u=S(soma(E.mao,d,b));const h=v.lado?[0,j]:[j,0];if(v.lado||o.risca===1)q.linha(p[0]+h[0],p[1]+h[1],u[0]+h[0],u[1]+h[1],abs(j)<2?'#ffffff':'#a9c4dc')}for(const [a,b] of o.risca===2?[[-3,0],[3,0],[0,-3],[0,3],[-2,-2],[2,2],[2,-2],[-2,2]]:[[0,0],[1,0],[0,1]])q.ponto(ponta[0]+a,ponta[1]+b,'#fff6c8')},null);
 return fila.pinta();
}
const Q={idle:6,walk:8,hit:12,morte:8};
module.exports={N,CX,PE,C,seres:{goblin:{desenha:B.caiDeLado(goblin),quadros:Q},skelarcher:{desenha:B.caiDeLado(arqueiro),quadros:{idle:6,walk:8,hit:12,surge:8,morte:8}},shieldorc:{desenha:B.caiDeLado(orc),quadros:Q}},ossoLongo};
