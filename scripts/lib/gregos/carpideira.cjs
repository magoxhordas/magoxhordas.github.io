/* Carpideira: pranteadora que ficou só com o pranto. Flutua num sudário claro em farrapos, com o
   cabelo solto como se estivesse debaixo d'água; no grito o queixo despenca e tudo voa para trás. */
const {Tela,Talhe,cruz,chave,TINTA,soma,norma,mist,u01,suave,vista,dobra,N,CX,PE,C,mat,sorte,carimbo,rui,rastro,sin,cos,PI,min,max,abs,hypot,R,F}=require('./base.cjs');
const SUD=['#2a2142','#51446f','#80739c','#b0a6c3','#dcd6e2','#fbf8f6'],TUN=['#150a1f','#2d1539','#4e2559','#7a3f7d'],CAB=['#071620','#0f2f3a','#1b4e55','#328078','#66b59d','#c2ecd2'],PEL=['#2c3546','#566878','#889f9f','#b9ccbd','#e2ecd4','#fdfff0'],GOE=['#12020b','#33061a','#701028','#b52538','#ee6a5c'],UNHA=['#1c1628','#4a3f5e','#8d80a4'];
const G={b:0,f:0,l:0,inc:.16,maoD:[8,-3,-5.6],maoE:[8,3,-5],garra:.35,cab:[1.4,0,7],tomba:.2,boca:.06,vem:0,estoura:0,arr:0,luz:.2,cai:0,olho:0};
function pose(est,i){
 if(est==='idle'){ // soluça de cabeça baixa com as mãos juntas; no fim ergue os olhos
  const a=i/8*PI*2,sol=i%2?.9:0,vê=i===5?.6:i===6?1:i===7?.5:0;
  return {...G,b:sin(a)*1.6,l:sin(a)*.4,maoD:[8,-3-vê*1.6,-5.6+sol*.7],maoE:[8,3+vê*1.6,-5+sol*.7],cab:[1.8-vê*.8,0,6.4+vê*.9+sol*.3],tomba:.42-vê*.46,vem:a,boca:.05+.1*vê,luz:.15+vê*.7,estoura:.04+.05*sin(a)};
 }
 if(est==='walk'){ // desliza de braços estendidos, tateando
  const a=i/8*PI*2;return {...G,b:1+sin(a*2)*1,inc:.42,l:sin(a)*1.2,maoD:[12.6+sin(a)*1.6,-5,-1+cos(a)*1.4],maoE:[12.6-sin(a)*1.6,5,-1-cos(a)*1.4],garra:.9,cab:[2.6,sin(a)*.7,6.6],tomba:.04+.06*sin(a*2),vem:a,arr:1,boca:.26+.06*sin(a),luz:.6};
 }
 if(est==='hit'){ // 0-3 recolhe e puxa o ar · 4-8 grita · 9-11 murcha
  if(i<4)return chave([[0,G],[1.4,{...G,b:-2,inc:.3,maoD:[6,-5,-3],maoE:[6,5,-3],garra:.2,tomba:.5,boca:.04,vem:1.2,estoura:-.1}],[3,{...G,b:4,inc:-.34,maoD:[-3,-13,4],maoE:[-3,13,4],garra:1.1,cab:[-.6,0,7.6],tomba:-.34,boca:.3,vem:3,luz:1,estoura:.2}]],i);
  const s=i&1?1:-1,grita={...G,b:-1,f:2,inc:.5,maoD:[-2,-17,7],maoE:[-2,17,7],garra:1.5,cab:[3.6,s*.6,7],tomba:-.1,boca:1,vem:4+i*1.9,arr:.9,luz:1,estoura:1};
  if(i<=8)return {...grita,b:-1+s*.5,maoD:[-2+s*.6,-17,7+s],maoE:[-2-s*.6,17,7-s],boca:i===4?.86:1+(s>0?.05:0)};
  return chave([[9,{...grita,b:-3,boca:.56,estoura:.5,arr:.4,luz:.5,maoD:[4,-10,-5],maoE:[4,10,-5]}],[10,{...G,b:-3.6,inc:.5,maoD:[7,-5,-9],maoE:[7,5,-9],tomba:.6,boca:.2,vem:21,estoura:.1}],[11.7,{...G,vem:23}]],i);
 }
 if(est==='surge'){ // arranhão: 0-3 ergue as duas garras · 4-5 rasga cruzado · 6-7 volta
  const ergue={...G,b:3,inc:-.2,maoD:[2,-10,12],maoE:[3,10,7],garra:1.2,cab:[.8,0,7.6],tomba:-.2,boca:.5,luz:1,vem:1,estoura:.35},rasga={...G,b:-2,f:4,inc:.66,maoD:[12,5,-9],maoE:[-4,12,-2],garra:1.2,cab:[3.4,0,6],tomba:.1,boca:.62,luz:1,vem:2.2,arr:1.5,estoura:.3};
  return {...chave([[0,G],[2.6,ergue],[3.4,{...ergue,b:3.6}],[4,rasga],[5.2,{...rasga,maoD:[10,7,-12],b:-3}],[7.8,G]],i),risco:i===4||i===5?i-3:0};
 }
 // Morte: um último grito para o alto, e o sudário cai vazio enquanto o pranto sobe.
 return {...chave([[0,{...G,b:3,inc:-.4,maoD:[-2,-14,8],maoE:[-2,14,8],garra:1.3,boca:1,cab:[-1,0,7.6],tomba:-.5,luz:1,estoura:.9}],[1.6,{...G,b:5,inc:-.5,maoD:[-3,-13,10],maoE:[-3,13,10],garra:1.4,boca:1.1,cab:[-1.4,0,7.6],tomba:-.7,luz:1,vem:2,estoura:1.1}],[3.4,{...G,b:-3,inc:.2,maoD:[6,-4,2],maoE:[6,4,2],boca:.7,luz:.6,vem:3,cab:[3,0,6],tomba:.4,estoura:.3}],[5.6,{...G,b:-13,inc:.8,maoD:[9,-7,-4],maoE:[9,7,-4],boca:.2,vem:4,cab:[4,0,3.6],tomba:.8,cai:.6}],[7.4,{...G,b:-18,inc:1.05,maoD:[9,-9,-1],maoE:[9,9,-1],boca:.1,vem:5,cab:[4,0,.6],tomba:1,cai:1}],[9,{...G,b:-19,inc:1.1,maoD:[9,-9,-1],maoE:[9,9,-1],boca:.1,vem:5.4,cab:[4,0,0],tomba:1,cai:1.1}]],i),des:u01((i-4.6)/4.6),alma:i>2?i-2:0};
}
const ROSTO=['.dddddddd.','ddNNddNNdd','dNNNddNNNd','dNENddNENd','NNNdppdNNN','pTTdppdTTp','.pTpNNpTp.','..TppppT..','..t....t..'],LADO=['.dddddd','dNNdddp','dNNNddp','dENNddp','dNNNNdp','.pTTdpp','.NpTpp.','..pt.p.'];
function carpideira(dir,est,i){
 const o=pose(est,i),v=vista(dir,CX,PE,.4),t=new Talhe(N,N,v),q=max(0,o.boca),w=o.vem,ar=o.arr,e=o.estoura,Q=[o.f,o.l,23+o.b],P=[o.f+sin(o.inc)*14,o.l,23+o.b+cos(o.inc)*14],H=soma(P,o.cab),frt=v.lado?.6:v.costas?-1:1;
 const ct=cos(o.tomba),st=sin(o.tomba),K=(a,l,u)=>[H[0]+a*ct+u*st,H[1]+l,H[2]-a*st+u*ct];
 const PANO=(cs,f=5,g=.17)=>mat(cs,{chao:.14,det:({v,a,b})=>v+sin(b*f+a*.16+w*.4)*g-.02}),SUDA=PANO(SUD),TUNI=PANO(TUN,6,.14),CABE=mat(CAB,{chao:.02,sombra:.14,det:({v,a,b})=>v+sin(b*7+a*.2)*.15+(a>16?.08:0)}),MORTA=mat(PEL,{chao:0}),BOCA=mat(GOE,{chao:0,sombra:.04,det:({v,a,b})=>v-.1+(a%3<1?.12:0)});
 // Cabelo: mechas presas no alto da cabeça que ondulam; `estoura` joga todas para fora.
 const mechas=[[-1,-2.2,33,0],[-1,2.2,33,1],[-.6,-4.4,31,2],[-.6,4.4,31,3],[-.2,0,34,4],[.5,-5.2,25,5],[.5,5.2,25,6]];
 for(const [bf,bl,comp,n] of mechas){
  const s=bl<0?-1:bl>0?1:0,A=K(bf*4-1,bl,4.4),pts=[[A,2.6]],eD=e*(.75+.25*sorte(n,2));let p=A;
  for(let k=1;k<=6;k++){const h=k/6,onda=sin(w+n*1.7-k*.95)*(1+h*2.4)*(.7+abs(e)*.9),d=norma([(-.34-ar*.9*h-eD*1.5)*(bf>0&&eD<.5?.2:1),s*(.22+eD*1.7*(.5+abs(bl)*.16))+(s?0:sin(w*.7)*.1*k),-1.05+eD*(1.5+(n%3)*.5)-ar*h*.1]);p=soma(p,d,comp/6);const b=[p[0],p[1]+onda,p[2]+(eD>.4?onda*.5:0)];b[2]=max(b[2],2.5);pts.push([b,mist(3,.5,h**1.4)])}
  t.membro('mecha'+n,pts,CABE,{dz:bf>0?.5:v.costas?1.5:-1});
 }
 // Sudário: saia rodada em farrapos que ondula para trás, aberta na frente sobre a túnica escura.
 const barra=o.cai?1.4:5.4,h=k=>[Q[0]-ar*k*k*9+sin(w-k*2.2)*k*1.3,Q[1]+sin(w-k*2.4)*k*1.5,mist(Q[2],barra,k)];
 t.pano('tunica',34,44,(a,k)=>{const c=h(k),r=mist(4.4,8.6+o.cai*4,k**.75);return [[c[0]+r*(.9-a*a*.4),c[1]+a*r*.8,c[2]-(k>.8?(sin(a*11+1)*.5+.5)*2.4*(k-.8)*5*(1-o.cai):0)],.52+sin(a*8+k*2+w*.6)*.2-k*.2]},TUNI);
 t.pano('saia',70,44,(a,k)=>{const ang=a*PI*(.985-.13*k),c=h(k),r=mist(5.4,10.4+o.cai*5,k**.75),f=-cos(ang),l=sin(ang);const y=c[2]-(k>.7?(sin(a*23+2)*.5+.5)*3*(k-.7)/.3*(1-o.cai):0);return [[c[0]+f*r*.86,c[1]+l*r,y],.62+sin(a*17+k*3+w*.6)*.2+f*.1*(v.costas?-1:1)-k*.16+(l*frt<0?.08:-.06)]},mat(SUD,{pinta:({a,b,tom})=>b>.6&&sorte(F(a*16),F(b*9))<.1?TUN[1]:null}),{dz:.6});
 t.membro('corpo',[[Q,4.7],[mist(Q,P,.6),4.9],[P,5.4]],TUNI,{k:3});t.massa('cinto',soma(Q,[0,0,.8]),[[5.6,0,0],[0,5.6,0],[0,0,1.4]],mat(C.ouro,{chao:0}),{dz:.7});
 // Xale: cai dos ombros em ponta, preso por um camafeu.
 t.massa('xale',soma(P,[-.6,0,.2]),[[6.2,0,0],[0,8.6,0],[0,0,4]],SUDA,{dz:.5,k:3});t.membro('xale',[[soma(P,[4,-3.6,-1]),2.6],[soma(P,[5.2,0,-4.6]),2.2]],SUDA,{k:2,dz:.5});t.membro('xale',[[soma(P,[4,3.6,-1]),2.6],[soma(P,[5.2,0,-4.6]),2.2]],SUDA,{k:2,dz:.5,parte:2});
 if(q<.5)t.fim(soma(P,[6.4,0,-4.8]),(c,x,y)=>{c.caixa(x-1,y-1,3,3,C.ouro[2]);c.ponto(x-1,y-1,C.ouro[4]);c.ponto(x,y,o.luz>.5?C.roxo[5]:C.roxo[3])},5);
 for(const [n,s,m] of [['D',-1,o.maoD],['E',1,o.maoE]]){
  const om=soma(P,[0,s*6.8,0]),[co,ma]=dobra(om,soma(P,m),9.4,10.4,[-.6,s*.9,-.7]),d=norma(soma(ma,co,-1));
  t.membro('braco'+n,[[om,3.4],[mist(om,co,.6),3.2],[co,3.4]],SUDA,{k:2});t.membro('braco'+n,[[co,2],[mist(co,ma,.5),1.7],[ma,1.4]],MORTA,{parte:2,k:1});
  // Manga pendente, que atrasa em relação ao braço.
  t.membro('manga'+n,[[co,3.5],[soma(co,[-1.2-ar*2.4,s*e*2,-4]),2.8],[soma(co,[-2-ar*5+sin(w+s)*.8,s*e*5+sin(w)*1,-8.6+e*4]),1.5],[soma(co,[-2.4-ar*7+sin(w+s)*1.6,s*e*7,-11.6+e*7]),.4]],SUDA,{dz:-.3});
  const u=norma(cruz(d,abs(d[2])>.9?[1,0,0]:[0,0,1])),cu=norma(cruz(u,d)),ab=o.garra;
  t.massa('mao'+n,ma,[[1.8,0,0],[0,1.8,0],[0,0,1.8]],MORTA,{dz:.5});
  for(const f of [-1.5,-.5,.5,1.5]){const a=soma(ma,u,f*1.3*(.5+ab*.6)),b=soma(soma(a,d,3.8),u,f*1*ab),c=soma(soma(b,d,2.4),cu,-1.4+ab*.4);t.membro('dedo'+n+f,[[ma,1],[b,.9]],MORTA,{dz:.6});t.membro('dedo'+n+f,[[b,.9],[c,.3]],mat(UNHA,{chao:0}),{parte:2,dz:.8})}
 }
 // Cabeça: o crânio fica, o queixo despenca até o peito.
 const fundo=3.4+q*12.6,lq=2.8+q*2;
 t.massa('cara',K(.4,0,1.2),[[5,0,0],[0,5.2,0],[0,0,5.2]],MORTA,{k:2});t.membro('cara',[[K(1.4,0,-1.4),4],[K(1.8,0,-3.2),3]],MORTA,{k:2});
 if(q>.16){
  t.massa('goela',K(2.4+q*.8,0,-2-fundo*.44),[[3,0,0],[0,lq,0],[0,0,fundo*.56]],BOCA,{dz:.8});t.membro('lingua',[[K(3,0,-fundo*.6),1.2],[K(5.4,sin(w)*q,-fundo*.82),1]],mat(['#701028','#c23a4a','#f58a7c']),{dz:1});
  for(const s of v.lado?[1]:[-1,1])t.membro('cara',[[K(1.8,s*3.6,-1),1.5],[K(2.4,s*(lq+.9),-2-fundo*.4),1.05],[K(2.4,s*(lq*.86),-1.6-fundo*.84),1.3]],MORTA,{k:1,dz:.8});
 }
 t.massa('cara',K(2.2,0,-1.4-fundo),[[2.6,0,0],[0,lq*.86,0],[0,0,1.8]],MORTA,{k:2,dz:.8});
 // Risca do cabelo e franja dividida, com um diadema.
 t.massa('topo',K(-1.6,0,2.8),[[5.6,0,0],[0,6.2,0],[0,0,5.4]],CABE,{k:3});for(const s of [-1,1])t.membro('topo',[[K(3.6,s*.6,6),1.6],[K(3.4,s*3.6,4.8),2.1],[K(1.6,s*5.4,1.4),1.9]],CABE,{k:2,parte:2+s,dz:.4});
 t.fim(K(5.6,0,6.4),(c,x,y)=>{if(v.lado){c.caixa(x+1,y+1,3,1,C.ouro[3]);c.ponto(x+1,y+2,C.roxo[4])}else{c.caixa(x-3,y,7,1,C.ouro[3]);c.caixa(x-1,y+1,3,1,C.ouro[4]);c.ponto(x,y+1,C.roxo[4])}},6);
 const lu=o.luz,rosto={d:PEL[4],p:PEL[3],N:'#140c1f',E:lu>.8?'#e08cff':lu>.35?C.roxo[4]:C.roxo[2],T:'#2a1c38',t:'#4a3a58'};
 if(v.lado)t.fim(K(4,-3.4,.6),(c,x,y)=>carimbo(c,x+1,y,LADO,rosto),8);else t.fim(K(5.6,0,.4),(c,x,y)=>carimbo(c,x,y,ROSTO,rosto),8);
 if(q>.3&&!v.costas){const dente=v.lado?[[4,-1.6],[5.4,-.6]]:[[5,-3],[5,-1.5],[5,0],[5,1.5],[5,3]];
  for(const [f,l] of dente)t.fim(K(f,l,-2.6),(c,x,y)=>{c.ponto(x,y,C.osso[4]);if(q>.6&&(abs(l)>1||v.lado)){c.ponto(x,y+1,C.osso[4]);if(abs(l)>2||v.lado)c.ponto(x,y+2,C.osso[2])}},11);
  for(const l of v.lado?[-1.6]:[-2.4,-.8,.8,2.4])t.fim(K(5,l,.8-fundo),(c,x,y)=>{c.ponto(x,y,C.osso[3]);if(q>.6)c.ponto(x,y-1,C.osso[4])},11)}
 let s=t.talha();
 if(o.risco){ // quatro unhas, quatro sulcos
  const u=new Tela(N,N);for(let g=0;g<3;g++){const l=[];for(let k=0;k<=10;k++){const a=1.7-k/10*2.9,m=[P[0]+cos(a*.62)*(13+g*.6),P[1]-11+k*1.7+g*.7,P[2]+sin(a)*14-g*3.8+5];l.push([v.p(m),v.p(soma(m,[1,.3,2.4]))])}rastro(u,l,['#4a2468','#9a5fd0','#e6c2ff','#ffffff'],o.risco>1?.7:1.5)}if(v.costas){u.colar(s);s=u}else s.colar(u);
 }
 if(o.des)s=rui(s,o.des*.9,.35);
 if(o.alma)for(let g=0;g<9;g++){const h=o.alma*5.4-sorte(g,4)*10;if(h<0)continue;const x=CX+(sorte(g,1)-.5)*22+sin(h*.2+g)*3,y=PE-12-h-sorte(g,2)*14,c=g%3?'#c2ecd2':C.roxo[4];s.caixa(R(x),R(y),1,3,c);s.ponto(x+(g&1?1:-1),y+1,g%3?CAB[3]:C.roxo[3])}
 return s;
}
module.exports={desenha:carpideira,quadros:{idle:8,walk:8,hit:12,surge:8,morte:10}};
