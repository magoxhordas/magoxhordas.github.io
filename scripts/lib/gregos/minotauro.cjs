/* Minotauro: gladiador que quebrou as correntes. Machado de duas lâminas no ombro, ombreira de
   bronze de um lado só, grilhões partidos nos pulsos e chifres com anéis de ouro. */
const {Tela,Talhe,cruz,chave,TINTA,soma,norma,mist,u01,vista,passo,esqueleto,dobra,N,CX,PE,C,girada,mat,sorte,carimbo,rui,rastro,sin,cos,PI,min,max,abs,hypot,R,F}=require('./base.cjs');
const COURO=['#270d17','#551c21','#8a352a','#bb5a35','#e2894b','#fbbe7d'],FOCO=['#4a1f22','#8d4a39','#c98358','#efb483','#ffdcae'],CRINA=['#10070f','#26111d','#46202c','#6e3539','#985245'],CHIF=['#3d2a30','#87705f','#cbb48f','#f1e6c4','#fffdf0'],CASCO=['#120c14','#2b2029','#4b3a43','#74616a'],BRON=['#28161f','#573327','#8a5a2f','#bd8a3f','#e6bf66','#fff0b0'],CABO=['#1f0f14','#43251f','#6f4329','#a06f3c'],ACO=['#151a2b','#2f3c59','#566c8d','#8ca1bd','#c8d7e4','#ffffff'],FERRO=['#1b1a26','#41414f','#74757f','#b1b2b4'],PANO=['#180a2b','#33175a','#5a2b8c','#8b4cc0','#bd80e6'];
const HO={quadril:23,tronco:18,pescoco:0,ombro:14,abre:6,coxa:12,canela:11.6,braco:11.6,ante:11.6,joelho:.44};
const G={b:-2,f:-3,l:0,inc:.2,gira:.1,ql:0,peD:[-4.4,-9,0,0],peE:[5,9,0,0],maoD:[3,-15,-4],md:[-.56,-.34,.76],duas:0,maoE:[6,14.4,-13.6],cab:[6.4,0,5.6],th:.04,boca:0,raiva:0,rabo:0,giro:0,pano:0,orelha:0,corrente:0};
function pose(est,i){
 if(est==='idle'){ // peito enche, orelha espanta mosca, bufada no fim
  const a=i/8*PI*2,puf=i===5||i===6?i-4:0;return {...G,b:-2+sin(a)*.9,inc:.2-sin(a)*.03,maoD:[3,-15,-4+sin(a-.4)*.9],md:[-.56,-.34,.76+sin(a-.5)*.05],maoE:[6+sin(a)*.4,14.4,-13.6+sin(a-.3)*1],cab:[6.4,sin(a)*.4,5.6+sin(a-.8)*.8-(puf?1.2:0)],th:.04-(puf?.2:0),rabo:sin(a*1),pano:sin(a-1)*.6,corrente:sin(a-1.2),orelha:i===2||i===3?1:0,boca:puf?.25:0,sopro:puf};
 }
 if(est==='walk'){ // passada pesada: o corpo cai no pé da frente e o machado quica no ombro
  const ph=i/8,a=ph*PI*2,e=passo(ph,8.6,5.4),d=passo(ph+.5,8.6,5.4),q=sin(a*2+.5);
  return {...G,b:-3+q*1.9,inc:.36,gira:-.26*cos(a),ql:sin(a)*2.2,l:sin(a)*.6,peE:[e.f+1,7.6,e.u,e.ponta],peD:[d.f+1,-7.6,d.u,d.ponta],maoD:[3,-15,-4+q*.8],md:[-.56,-.34,.76-q*.06],maoE:[4-cos(a)*8,14,-12+abs(cos(a))*2],cab:[6.6,-sin(a)*1.4,4.8-q*.8],th:0-q*.05,rabo:cos(a)*1.6,pano:cos(a)*1.7,corrente:cos(a)*1.6,orelha:q>.5?.6:0};
 }
 if(est==='hit'){ // 0-4 torce o corpo · 5-9 rodopia · 10-13 crava e respira
  const arma={...G,b:-6,inc:.42,gira:1.15,ql:-2,maoD:[-7,-14,1],md:[-.84,-.42,.34],duas:1,peD:[-8,-9.6,0,0],peE:[7.4,9,0,0],cab:[7,3.4,2],raiva:1,boca:.5,rabo:-1.4,pano:-1};
  if(i>=5&&i<=9){const k=(i-4)/5;return {...G,b:-4+(i&1?.8:0),inc:.2,gira:-.15,maoD:[10,-9,-4],md:[.62,-.78,.06],duas:1,peD:[-5,-8.4,i&1?2.2:0,0],peE:[5,8.4,i&1?0:2.2,0],cab:[7,-1.8,2.4],raiva:1,boca:1,giro:-k*PI*2+.5,corte:1,rabo:2.6,pano:2.6,corrente:2.4}}
  return chave(i<5?[[0,G],[1.2,{...G,b:-1,inc:.1,maoD:[4,-13,0],md:[-.2,-.5,.84],raiva:1}],[2.8,arma],[4,{...arma,gira:1.3,b:-7}]]:[[10,{...G,b:-9,inc:.72,gira:-.4,maoD:[11,-3,-12],md:[.56,.36,-.74],duas:1,peD:[-9,-9.6,0,.5],peE:[8,9.4,0,0],cab:[8.6,0,.4],th:-.24,boca:.6,raiva:1,lasca:2,pano:-2,corrente:-2}],[11,{...G,b:-8,inc:.66,gira:-.34,maoD:[11,-3,-11.4],md:[.54,.34,-.77],duas:1,peD:[-8,-9.4,0,.3],peE:[8,9.4,0,0],cab:[8.2,0,.6],th:-.16,boca:.3,lasca:1,sopro:1}],[12.2,{...G,b:-5,inc:.44,gira:-.1,maoD:[10,-9,-9],md:[.3,-.2,.6],duas:0,sopro:2,cab:[7.6,0,1.6]}],[13.8,G]],i);
 }
 if(est==='surge'){ // 0-2 raspa o casco · 3-8 investida em ciclo · 9-11 tonto
  if(i<3)return {...G,b:-6-i*1.2,inc:.92,f:-4,maoD:[-7,-14,-7],md:[-.84,-.34,-.34],maoE:[11,11,-14],peD:[i===1?-11:i===2?3:-5,-8.6,i===1?1.8:0,i===1?.7:0],peE:[7,8.6,0,0],cab:[9,0,-.4],th:-.56,raiva:1,sopro:i===2?2:i,rabo:i&1?3.4:-2.4,orelha:1,boca:i===2?.4:0,pano:i-1,corrente:i-1};
  if(i<9){const ph=(i-3)/6,a=ph*PI*2,e=passo(ph,12.4,8),d=passo(ph+.5,12.4,8);return {...G,b:-6+sin(a*2)*2.2,f:-5,inc:1.08+sin(a*2)*.05,gira:-.24*cos(a),peE:[e.f-1,6.6,e.u,e.ponta],peD:[d.f-1,-6.6,d.u,d.ponta],maoD:[-11,-13,-4+sin(a)*1],md:[-.94,-.18,-.24],maoE:[2-cos(a)*10,13.4,-12+abs(cos(a))*3],cab:[9.4,0,-1+sin(a*2)*.6],th:-.7,raiva:1,boca:.4,rabo:2.6+sin(a),pano:-3.4,vento:1,orelha:1,corrente:-3+sin(a)}}
  const a=(i-9)/3*PI*2;return {...G,b:-5+sin(a)*.8,inc:.46,ql:sin(a)*3.2,maoD:[11,-13,-15],md:[.5,-.3,-.8],maoE:[11,8,1+sin(a)],peD:[-6,-10,0,0],peE:[6,10,0,0],cab:[7,sin(a)*3.4,1.2+cos(a)*1.2],th:-.16,tonto:i-8,boca:.5,pano:sin(a)*1.4,corrente:sin(a)*1.4};
 }
 // Morte: urra, cai de joelhos, crava as mãos e tomba de lado.
 return {...chave([[0,{...G,b:0,inc:-.16,maoD:[3,-17,-1],maoE:[1,17,1],md:[-.4,-.5,.76],cab:[5.4,0,5.4],th:.56,boca:1.2,raiva:1,corrente:2}],[1.6,{...G,b:.6,inc:-.24,maoD:[2,-18,1],maoE:[0,18,3],md:[-.5,-.6,.6],cab:[5,0,5.6],th:.66,boca:1.3,raiva:1,corrente:3}],[3.4,{...G,b:-11,inc:.42,maoD:[11,-12,-13],md:[.4,-.3,-.86],peD:[-10,-8.4,0,1],peE:[-6,8.4,0,.9],maoE:[10,12,-10],cab:[7.6,2,2],th:-.12,boca:.8}],[5,{...G,b:-14,inc:.86,peD:[-11,-8.4,0,1],peE:[-9,8.4,0,1],maoD:[14,-11,-10],md:[.7,-.6,-.3],maoE:[15,9,-12],cab:[8.6,0,.6],th:-.5,boca:.4}],[6.4,{...G,b:-16.4,inc:1.46,f:-9,peD:[-18,-8.4,0,1.2],peE:[-17,8.4,0,1.2],maoD:[7,-16,-1],md:[.8,-.6,0],maoE:[8,15,-1],cab:[9,1,1.4],th:-.86,boca:.2}],[9,{...G,b:-17,inc:1.52,f:-9,peD:[-18,-8.4,0,1.2],peE:[-17,8.4,0,1.2],maoD:[7,-16,0],md:[.8,-.6,0],maoE:[8,15,0],cab:[9,1.8,1.8],th:-.95}]],i),morto:i>4,des:u01((i-6.4)/3.4)};
}
const PELE=mat(COURO,{chao:.08}),TESTA=mat(COURO,{chao:0}),FUCA=mat(FOCO,{chao:0}),CRI=mat(CRINA,{chao:0,det:({v,a,b})=>v+sin(b*9+a*1.1)*.13}),CHI=mat(CHIF,{chao:0,sombra:.1,pinta:({a,tom})=>a>3.2&&a<5.4?BRON[min(5,tom+1)]:a>7.4&&a<8.6?BRON[min(5,tom+1)]:a>16?CHIF[max(0,tom-2)]:null}),UNH=mat(CASCO,{chao:0}),BRO=mat(BRON,{chao:0}),TIRA=mat(CABO,{chao:0}),HASTE=mat(CABO,{chao:0,pinta:({a,tom})=>F(a/2)%4===0&&a>5&&a<24?PANO[min(4,tom+1)]:null}),FER=mat(FERRO,{chao:0});
const TANGA=mat(PANO,{chao:0,pinta:({b,tom})=>b>.82&&b<.92?BRON[min(5,tom+2)]:null});
// Lâmina: fio claro, sulco gravado e corpo escuro.
const LAM=mat(ACO,{chao:0,sombra:.1,pinta:({a,b,tom})=>b>.56&&b<.64?ACO[1]:b>.38&&b<.56&&abs(((a+1)*5.5)%1-.5)<.16?ACO[max(0,tom-1)]:null});
function machado(t,v,m,d,dz=0){
 // O que passa do chão some: a lâmina fica cravada na pedra.
 d=norma(d);const chao=p=>[p[0],p[1],max(.4,p[2])],topo=soma(m,d,16),pe=chao(soma(m,d,-17)),w=norma(cruz(d,v.olho)),W=hypot(...cruz(d,v.olho))<.05?[0,1,0]:w;
 t.membro('cabo',[[pe,1.3],[chao(soma(topo,d,4)),1.3]],HASTE,{dz});t.membro('cabo',[[pe,2],[soma(pe,d,1.8),1.7]],BRO,{parte:2,dz});t.membro('cabo',[[chao(soma(topo,d,4)),1.6],[chao(soma(topo,d,8.6)),.4]],BRO,{parte:4,dz});
 for(const s of [-1,1])t.pano('lamina',40,26,(a,h)=>{const q=2.2+h*h*9,x=1+h*9+(1-a*a)*2.8*h;const p=soma(soma(topo,d,a*q),W,s*x);return p[2]<-.6?null:[p,h>.87?.97:h>.74?.72:.28+(a*s*-.5+.5)*.26+(h<.2?-.14:0)]},LAM,{dz:dz+.4});
 t.membro('lamina',[[soma(topo,d,-2.6),2],[soma(topo,d,2.6),2]],BRO,{parte:3,dz:dz+1.2});return topo;
}
function minotauro(dir,est,i){
 const o=pose(est,i),base=vista(dir,CX,PE,.4),gira3=dir==='side'?-.38:0,g=(o.giro||0)+gira3,v=girada(base,g),J=esqueleto(HO,o),t=new Talhe(N,N,v),{dir:D,esq:E}=J.lados,Q=J.quadril,P=J.peito;
 const ol=base.lado?[0,-1,0]:base.costas?[-1,0,0]:[1,0,0];v.olho=[ol[0]*cos(g)+ol[1]*sin(g),-ol[0]*sin(g)+ol[1]*cos(g),.35];
 const ei=sin(o.inc),ec=cos(o.inc),X=(f,l,u)=>[P[0]+f*ec+u*ei,P[1]+l,P[2]-f*ei+u*ec];
 for(const l of [D,E]){
  const n='perna'+l.s,m=mist(l.quadril,l.joelho,.5),c=cos(l.ponta),s=sin(l.ponta),z=l.tornozelo;
  t.membro(n,[[l.quadril,5.6],[m,6],[l.joelho,4]],PELE,{k:3});t.membro(n,[[l.joelho,4],[mist(l.joelho,z,.4),4.3],[mist(l.joelho,z,.8),3.6],[z,3.8]],CRI,{k:2,parte:2});
  t.membro(n,[[mist(l.joelho,z,.1),4.5],[mist(l.joelho,z,.3),4.4]],TIRA,{k:.4,parte:4,dz:.2});
  t.membro(n,[[soma(z,[.2,0,-.6]),3.1],[soma(z,[2.6*c,0,-1.2-2.6*s]),3.2]],UNH,{parte:3,k:1});
 }
 t.membro('rabo',[0,1,2,3,4,5].map(k=>[soma(Q,[-5-k*1.9,o.rabo*k*.8,3-k*k*.62]),k>3?mist(1.6,2.9,k-4):1.3]),CRI,{dz:-1});
 // Tronco: costelas, abdome em gomos, peitoral e trapézio.
 t.membro('tronco',[[soma(Q,[0,0,-.4]),6.4],[mist(Q,P,.4),7],[mist(Q,P,.8),9]],PELE,{k:5});
 for(const s of [-1,1]){t.massa('tronco',X(4,s*4.8,-2.6),[[4.6,0,-1],[0,5.4,0],[1,0,4.4]],PELE,{k:1.6,parte:2+s});t.massa('tronco',X(-2.6,s*5,.6),[[5,0,0],[0,5.8,0],[0,0,6]],PELE,{k:3});for(const [u,r] of [[-8.6,2.7],[-12.4,2.5]])t.massa('tronco',X(5+u*.06,s*2.3,u),[[2.6,0,0],[0,r,0],[0,0,2.1]],PELE,{k:.9,parte:6+s+F(-u)})}
 t.massa('crina',X(-3,0,3.4),[[5.8,0,0],[0,6.4,0],[0,0,5.4]],CRI,{dz:.4});t.membro('crina',[[X(-4.2,0,5.6),4.8],[X(-6.4,0,-3),3.8],[X(-6.2,0,-10),1.2]],CRI,{k:3,dz:.4});
 // Correia no peito, cinturão com caveira e saiote.
 t.membro('correia',[[X(1,11,5),1.4],[X(7.6,4.4,-1.6),1.4],[X(8.4,-1.6,-6.6),1.4],[X(5,-7.4,-12),1.4],[X(-4,-7.4,-11),1.4]],TIRA,{dz:.9});t.massa('correia',X(8.6,1.4,-4.2),[[1.4,0,0],[0,2.3,0],[0,0,2.3]],BRO,{dz:1.2,parte:2});
 t.massa('cinto',soma(Q,[0,0,2.8]),[[7.6,0,0],[0,8.2,0],[0,0,2.4]],BRO,{dz:.7});
 for(const s of [1,-1])t.pano('tanga'+s,28,30,(a,h)=>[soma(Q,[s*(7.2+h*1.2)+o.pano*h*.6,a*(5.6-h*.8)+o.pano*h*.9,1.8-h*(14-abs(a)*2.4)-(h>.95&&abs(sin(a*7))>.7?1.4:0)]),.56-a*.16-h*.14+sin(a*6+o.pano)*.14],TANGA,{dz:1});
 for(const s of [-1,1])for(const f of [3,-3])t.membro('aba'+s+f,[[soma(Q,[f,s*7,1.6]),2.2],[soma(Q,[f*1.3+o.pano*.6,s*8.4,-6.6]),2.2]],TIRA,{dz:.5});
 if(!v.costas)t.fim(soma(Q,[8.4,0,2.8]),(c,x,y)=>carimbo(c,x,y,['ooooo','okoko','ooooo','.o.o.'],{o:CHIF[3],k:'#1a0d18'}),5);
 if(o.duas)E.mao=soma(D.mao,norma(o.md),-11.4);
 for(const l of [E,D]){
  const n='braco'+l.s,k=l===E&&o.duas?dobra(l.ombro,E.mao,HO.braco,HO.ante,[-.6,.9,-.5])[0]:l.cotovelo,b=l.mao,pu=mist(k,b,.86);
  t.massa(n,soma(l.ombro,[0,l.s*.8,.4]),[[6,0,0],[0,6,0],[0,0,6]],PELE,{k:3});t.membro(n,[[l.ombro,4.8],[mist(l.ombro,k,.55),5.2],[k,3.5]],PELE,{k:2.4});
  t.membro(n,[[k,3.7],[mist(k,b,.32),4.5],[mist(k,b,.62),3.7]],PELE,{k:1.6,parte:5});t.membro(n,[[mist(k,b,.46),4.3],[mist(k,b,.84),3.5]],BRO,{parte:2,k:.6,dz:.3});t.membro(n,[[mist(k,b,.6),4.5],[mist(k,b,.66),4.4]],TIRA,{parte:4,k:.3,dz:.5});
  t.massa(n,b,[[3.3,0,0],[0,3.3,0],[0,0,3.1]],PELE,{parte:3,k:1,dz:.9});
  // Grilhão partido: os elos balançam atrasados.
  let p=pu;for(let q=0;q<4;q++){p=soma(p,[-o.corrente*(.3+q*.22),l.s*(.5+(o.giro?1.6:0)),-2.1+(o.giro?1.3:0)]);p[2]=max(p[2],1);t.membro('elo'+l.s+q,[[soma(p,[0,0,.8]),1],[soma(p,[0,0,-.4]),1]],FER,{dz:1.6,parte:q&1?1:2})}
 }
 // Ombreira só do lado do escudo que ele não usa: três placas e dois cravos.
 const om=E.ombro;for(const [a,b,r] of [[2.4,2.6,6.4],[4,-.8,5.8],[5,-3.8,5]])t.massa('placa',soma(om,[0,a,b]),[[r,0,0],[0,r*.86,0],[0,0,r*.6]],BRO,{k:.6,parte:F(b+9),dz:1});
 for(const f of [2.6,-2.4])t.membro('cravo'+f,[[soma(om,[f,4.4,5]),1.7],[soma(om,[f*1.2,7,10]),.3]],mat(CHIF,{chao:0}),{dz:1.2});
 const topo=machado(t,v,D.mao,o.md,o.morto?-1:.2);
 // Cabeça de touro: topete, testa larga, focinho claro com argola e chifres anelados.
 const H=J.cabeca,ca=cos(o.th),sa=sin(o.th),K=(a,l,b)=>[H[0]+a*ca-b*sa,H[1]+l,H[2]+a*sa+b*ca],e=(a,b)=>[a*ca-b*sa,0,a*sa+b*ca],ab=o.boca,or=o.orelha;
 t.membro('nuca',[[X(1,0,1.4),6.6],[K(-1.4,0,-.4),6]],CRI,{k:3});
 t.massa('cabeca',K(0,0,1),[e(6,0),[0,6,0],e(0,5.6)],TESTA,{k:3,parte:2});
 t.membro('queixo',[[K(2,0,-3.4-ab),3],[K(7.4,0,-4.8-ab*3.4),2.5]],FUCA,{dz:-.6});t.membro('barba',[[K(5.4,0,-6.4-ab*3),2],[K(5,0,-10.4-ab*3),.6]],CRI,{dz:-.7});
 if(ab>.15)t.membro('goela',[[K(3,0,-3.2),2.5],[K(7,0,-3.4-ab*1.6),2.2]],mat(['#0a0207','#2a0612','#6d1224','#b0303a'],{chao:0}),{dz:-.8});
 t.membro('cabeca',[[K(2.4,0,.2),5],[K(5.4,0,-1),4.3]],TESTA,{k:3,parte:2});t.membro('cabeca',[[K(6.4,0,-1.6),4.1],[K(9.4,0,-2.4),3.9]],FUCA,{k:1.4,parte:3,dz:.2});
 for(const s of [-1,1])t.membro('sobr',[[K(4.6,s*1,4),1.3],[K(3.8,s*5,5),1.4]],CRI,{parte:3+s,dz:.6});
 t.massa('topete',K(.6,0,6),[e(3.8,0),[0,4.2,0],e(0,2.8)],CRI,{k:1,dz:.4});t.membro('topete',[[K(2.6,0,6.4),2.2],[K(5,.4,4),1]],CRI,{k:1,dz:.7});
 for(const s of [-1,1]){
  t.membro('orelha'+s,[[K(-1,s*5.4,2),2],[K(-1.8,s*9.4,.8+or*2.4),2.2],[K(-2.2,s*12.2,-.4+or*3.6),.5]],TESTA,{dz:-.6});
  t.membro('chifre'+s,[[K(-.2,s*4.2,5),2.9],[K(0,s*9,6.4),2.7],[K(1,s*13,9.6),2.1],[K(2,s*13.8,14.4),1.5],[K(2.6,s*12.2,18.4),.9],[K(2.8,s*10.6,20.4),.3]],CHI,{dz:.6});
 }
 const olhos={b:CRINA[0],B:CRINA[2],k:'#16080f',Y:o.raiva?'#fffbd0':'#ffd75e',y:o.raiva?'#ff9a3c':'#d0701e',p:COURO[1]};
 if(v.frente)t.fim(K(6.4,0,2.4),(c,x,y)=>carimbo(c,x,y,o.morto?['bbb.....bbb','kkkb...bkkk']:['bBb.....bBb','kkbb...bbkk','kYYk...kYYk','.yk.....ky.'],olhos),24);
 else if(!v.costas)for(const s of [-1,1])t.fim(K(5.4,s*4.4,2.2),(c,x,y)=>carimbo(c,x,y,o.morto?['bbb','kkk']:['.bBB','kkkb','YYk.','yk..'],olhos),8);
 if(!v.costas)t.fim(K(13.6,0,-2.2),(c,x,y)=>carimbo(c,x,y,v.frente?['n...n','nn.nn','.....']:['n.','nn','..'],{n:'#3a1218'}),12);
 if(!v.costas)t.fim(K(13.2,0,-4.6),(c,x,y)=>carimbo(c,x,y+1,['g...g','g...g','.hhg.'],{g:BRON[3],h:BRON[5]}),8);
 let s=t.talha();
 if(o.corte){ // a lâmina deixa um anel: metade por trás, metade por cima
  const fundo=new Tela(N,N),frente=new Tela(N,N),d2=norma(o.md),l=[];
  for(let k=0;k<=18;k++){const q=girada(base,g+(1-k/18)*2.9),pt=e=>[...q.p(e),q.z(e)];l.push([pt(soma(D.mao,d2,9)),pt(soma(D.mao,d2,27))])}
  for(let k=1;k<l.length;k++){const [a,b]=l[k-1],[c,d]=l[k];rastro(b[2]+d[2]<0?fundo:frente,[[a,b],[c,d]],['#4b2a6b','#8f6fb8','#cfd9f2','#ffffff'],k/18)}
  const u=new Tela(N,N);u.colar(fundo);u.colar(s);u.colar(frente);s=u;
 }
 if(o.lasca>.4){const [x,y]=v.p(topo),Y=min(PE+3,y+5);for(let q=0;q<11;q++){const a=(q-5)*.3,r=8+sorte(q,3)*13*o.lasca,z=q%3?2:3,X2=R(x+sin(a)*r),Y2=R(Y-cos(a)*r*.7*(.4+o.lasca*.3));s.caixa(X2,Y2,z,z,'#3a3248');s.caixa(X2,Y2,z-1,z-1,q&1?'#cfc6d8':'#8f84a4')}}
 if(o.sopro&&!v.costas){const n=o.sopro;for(const q of [-1,1]){const [x,y]=v.p(K(14+n*2.4,q*(2+n*1.6),-4-n));for(let k=0;k<3;k++)s.caixa(R(x-(base.lado?k*2:0)+q*k),R(y+k),n>1?2:3,2,k&1?'#cdbfd4':'#f2e9f2')}}
 if(o.tonto){const [x,y]=v.p(K(0,0,15));for(let k=0;k<4;k++){const a=k*1.57+o.tonto*1.1,X2=R(x+cos(a)*11),Y2=R(y+sin(a)*3.4),q=['#fff2a0','#ffcf5c','#ffffff','#ffcf5c'][k];s.ponto(X2,Y2-1,q);s.caixa(X2-1,Y2,3,1,q);s.ponto(X2,Y2+1,q)}}
 return rui(s,o.des||0,.4);
}
module.exports={desenha:minotauro,quadros:{idle:8,walk:8,hit:14,surge:12,morte:10}};
