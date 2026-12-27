/* Hoplita de Pedra: guerreiro que olhou para ela. Mármore rachado vestido de bronze velho; a luz
   roxa corre nas rachaduras enquanto o feitiço dura, e a capa é o que sobrou dele em vida. */
const {Tela,Talhe,cruz,chave,TINTA,soma,norma,mist,u01,vista,passo,esqueleto,N,CX,PE,C,mat,sorte,caco,carimbo,desaba,rastro,sin,cos,PI,min,max,abs,hypot,R,F,atan2}=require('./base.cjs');
const MARM=['#262536','#4a4a5c','#777788','#a5a6b0','#d0d0d2','#f0ede4','#ffffff'],BRON=['#251520','#4f2e27','#7d5030','#ab7a3a','#d6ab56','#fbe6a2'],RUBRO=['#2a0a1c','#5a1227','#96233a','#cf4147','#f27a5a'],CAPA=['#1d0a26','#3a123b','#651f4c','#93345a','#c25a68'],CABO=['#24121a','#4d2b27','#7f4d31','#b57d46'],ZINA=['#17333a','#2b6360','#4d9d86'];
const HO={quadril:21,tronco:15.6,pescoco:7.8,ombro:8.8,abre:3.8,coxa:10.6,canela:10.4,braco:9,ante:9,joelho:.2};
const G={b:-1.4,f:0,l:0,inc:.08,gira:.24,ql:0,peD:[-4.6,-5.2,0,0],peE:[4.4,5,0,0],maoD:[-8,-13.4,-3],lan:[-.04,-.05,1],lk:.52,maoE:[8.6,6.4,-6],esc:[1,.3,.06],cab:[1,0,0],luz:.6,pedra:0,vento:0,capa:0,pluma:0};
function pose(est,i){
 if(est==='idle'){ // respira atrás do escudo, olha para os lados e bate o cabo no chão
  const a=i/8*PI*2,bate=i===6?1.6:i===7?.5:0;
  return {...G,b:-1.4+sin(a)*.6,maoD:[-8,-13.4,-3+sin(a+.6)*.4+bate],maoE:[8.6,6.4,-6+sin(a+.3)*.7],cab:[1,sin(a)*.7,-bate*.2],luz:.55+.35*sin(a),capa:sin(a)*.7,pluma:sin(a-.6)*.6};
 }
 if(est==='walk'){ // escudo na frente, lança em diagonal, passo pesado
  const ph=i/8,a=ph*PI*2,e=passo(ph,7.6,3.8),d=passo(ph+.5,7.6,3.8),q=sin(a*2+.5);
  return {...G,b:-2.4+q*1.1,inc:.2,gira:.3-.16*cos(a),ql:sin(a)*.9,peE:[e.f+1,4.4,e.u,e.ponta],peD:[d.f+1,-4.4,d.u,d.ponta],maoD:[-1+cos(a)*1.6,-11.4,-6-q*.5],lan:[.8,-.02,.6],lk:.42,maoE:[10.4,5,-4.4-q*.6],esc:[1,.2,.1],cab:[1.8,0,-q*.4],capa:cos(a)*1.3,vento:.9,pluma:cos(a)*1.2,luz:.7};
 }
 if(est==='hit'){ // 0-4 fecha o escudo e puxa a lança · 5-6 estoca com o corpo todo · 7-11 volta
  const arma={...G,b:-5,f:-3,inc:-.04,gira:1.1,peD:[-9,-6,0,0],peE:[5,5.4,0,0],maoD:[-10,-10,2.4],lan:[.995,.08,.04],lk:.5,maoE:[11,4.4,-3.4],esc:[1,.1,.12],cab:[1.6,0,-.6],luz:1,capa:-.6};
  const bate={...G,b:-6,f:1,inc:.5,gira:-.95,peD:[-16,-5.4,0,.8],peE:[8,5.4,0,0],maoD:[13,-4,-2.4],lan:[.995,.03,-.09],lk:.42,maoE:[-2,13,-6],esc:[.5,1,.2],cab:[2.6,0,-.6],luz:1.3,capa:-1.4,vento:2.4,pluma:-1.6};
  return {...chave([[0,G],[2.6,arma],[4.2,{...arma,f:-4,b:-5.6,maoD:[-11.4,-10,2.8]}],[5,bate],[6.4,{...bate,maoD:[13.4,-4,-2.8],vento:1.4,pluma:1}],[8.6,{...G,b:-3.4,f:2,inc:.2,gira:-.3,maoD:[5,-10,-4],lan:[.7,-.1,.7],maoE:[5,9,-6],vento:.5}],[11.6,G]],i),vai:i===5||i===6?i-4:0};
 }
 if(est==='surge'){ // desperta: a rachadura acende, a casca cai e ele se arma
  const st={...G,b:0,inc:0,gira:.1,peD:[-2,-4.6,0,0],peE:[2,4.6,0,0],maoD:[-5,-13,0],lan:[0,0,1],maoE:[7.4,7,-6],cab:[.2,0,0],luz:0,pedra:1,capa:0};
  return {...chave([[0,st],[1,{...st,luz:.5,pedra:1}],[3,{...st,luz:1.4,cab:[.6,0,-1.4],b:-1,pedra:.92}],[5,{...st,b:-3.6,luz:1.8,inc:.26,cab:[2,0,-1.6],pedra:.42,maoE:[8,8,-8]}],[6.6,{...G,b:.6,inc:-.12,gira:-.3,maoD:[-6,-14,5],maoE:[2,13,-3],esc:[.7,.9,.2],luz:1.8,vento:1.6,cab:[.4,0,1]}],[8,{...G,b:-2.8,maoD:[-7,-13.4,-4.6],luz:1.2,vento:.6}],[9.6,G]],i),casca:i>1&&i<9?i:0,treme:i>0&&i<5?(i&1?1:-1):0};
 }
 return {...chave([[0,{...G,b:0,inc:-.24,maoD:[-3,-15,3],lan:[.3,-.34,.9],maoE:[0,14,1],esc:[.6,.9,.3],luz:1.9,vento:1.4,cab:[-1,0,1]}],[2,{...G,b:-6,inc:.24,maoD:[6,-11,-7],lan:[.3,-.2,.9],maoE:[8,9,-10],peD:[-8,-5.4,0,.9],luz:1.2,cab:[2,0,-1.4]}],[3.6,{...G,b:-10.4,inc:.34,maoD:[8,-10,-4],lan:[.24,-.16,.95],maoE:[8,9,-9],peD:[-9,-5.4,0,1],peE:[-1,5.4,0,.4],cab:[2.6,.6,-2],luz:.5}],[9,{...G,b:-11.4,inc:.4,maoD:[8,-10,-5],lan:[.3,-.2,.93],maoE:[8,9,-9],peD:[-9,-5.4,0,1],peE:[-1,5.4,0,.4],cab:[2.8,.8,-2.4],luz:0}]],i),pedra:u01((i-1)/2),des:u01((i-3.4)/5.2)};
}
const VISOR={frente:['mmLLLmm','kkkBkkk','keEBkEe','kkkBkkk','mkkBkkm','mmkkkmm','BmkkkmB','.BmkmB.'],lado:['....hLLhgg...','..hLLLhhggm..','.hLLLhhgggmm.','.hLLhhggggmm.','hhLhhggggggmm','bbbbbbbggggmm','hkkkkkkbgggmm','hkEEekkbgggmm','hhkkkkbgggmmb','.hkkkbhggggmb','.kkkbhhgggmm.','.kkbhhggggmm.','.kkbhhgggmmb.','..kbhhggmmb..','...bhhgb.....']};
const ROSTO=['.s..s..s.','s.sssss.s','.sgggggs.','ssgegegss','.sgggggs.','s.grrrg.s','..sgggs..','.s..s..s.'];
function hoplita(dir,est,i){
 const o=pose(est,i),v=vista(dir,CX+(o.treme||0),PE,.4),J=esqueleto(HO,o),t=new Talhe(N,N,v),{dir:D,esq:E}=J.lados,Q=J.quadril,P=J.peito,k=o.pedra,L=o.luz,frio=k>.5;
 const luz=L>1.5?'#ffffff':L>1?C.roxo[5]:L>.6?C.roxo[4]:L>.25?C.roxo[3]:MARM[0],cor=(cs,q=.5)=>k>q?MARM.slice(MARM.length-cs.length-(cs.length<6?1:0),MARM.length-(cs.length<6?1:0)):cs;
 const RACHA=(e=.16,s=0,w=.07)=>mat(MARM,{chao:.08,pinta:({a,b,tom})=>{const d=caco(a*e+s*3.7+20,b*1.1+s*1.9+20);return d<w?luz:d<w*2.1&&L>.5?MARM[max(1,tom-2)]:null}});
 // Bronze com zinabre nas beiradas de baixo.
 const VELHO=(s=0)=>mat(cor(BRON),{chao:.04,pinta:({a,b,tom,x,y})=>!frio&&tom>0&&tom<4&&sorte(F(x/3),F(y/3),s+dir.length)<.035?ZINA[min(2,tom)]:null});
 // A cor volta de cima para baixo: penacho, elmo e corpo primeiro, escudo e capa por último.
 const LISO=mat(MARM),BRO=VELHO(),FIO=mat(cor(BRON),{chao:0}),PEN=mat(cor(RUBRO,.85),{chao:0,det:({v,a})=>a%2.2<.9?v-.18:v+.05}),frt=v.lado?.8:v.costas?-1:1;
 // Capa: cai dos ombros e enche com o movimento.
 t.pano('capa',40,40,(a,h)=>{const w=o.vento,f=-4.4-h*2.6-w*h*h*8,x=a*(8.2+h*1.4+(1-abs(a))*0)+sin(h*3+o.capa)*h*1.2*o.capa,z=mist(P[2]+1,5.4+w*3.4*h,h)+(abs(sin(a*5.4+1))*1.6*h);if(h>.94&&sin(a*9+2)>.2)return null;return [[P[0]*(1-h)+Q[0]*h+f,P[1]+x,z],.56-a*.12*frt-h*.2+sin(a*7+h*2.4+o.capa)*.2]},mat(cor(CAPA,.4),{pinta:({b,tom})=>b>.86&&b<.92?cor(BRON,.4)[min(4,tom+1)]:null}),{dz:v.costas?6:-.6});
 for(const l of [D,E]){const n='perna'+l.s,z=l.tornozelo,c=cos(l.ponta),s=sin(l.ponta);
  t.membro(n,[[l.quadril,4.2],[mist(l.quadril,l.joelho,.5),4.1],[l.joelho,3.2]],RACHA(.17,l.s+2),{k:2});
  t.membro(n,[[l.joelho,3.4],[mist(l.joelho,z,.4),3.5],[z,2.4]],BRO,{parte:2,k:1,dz:.2});t.massa(n,soma(l.joelho,[1.4,0,.4]),[[2.2,0,0],[0,2.6,0],[0,0,2.8]],FIO,{parte:4,k:.6,dz:.4});
  t.membro(n,[[soma(z,[-.6,0,-.4]),2.5],[soma(z,[4*c,0,-.6-4*s]),2.1]],LISO,{parte:3,k:1})}
 // Couraça musculosa, faixa roxa e saiote de tiras com ponteira.
 const ei=sin(o.inc),ec=cos(o.inc),X=(f,l,u)=>[P[0]+f*ec+u*ei,P[1]+l,P[2]-f*ei+u*ec];
 t.membro('tronco',[[soma(Q,[0,0,1.4]),5.2],[mist(Q,P,.5),5.4],[soma(P,[0,0,-.6]),6.8]],BRO,{k:3});
 for(const s of [-1,1]){t.massa('tronco',X(3.2,s*3.3,-3),[[3,0,0],[0,3.7,0],[0,0,3]],FIO,{k:1.4,parte:3+s});t.massa('tronco',X(3.6,s*2,-8.4),[[2.4,0,0],[0,2.2,0],[0,0,2.2]],FIO,{k:1.2,parte:6+s})}
 t.massa('cinto',soma(Q,[0,0,1.6]),[[5.8,0,0],[0,6.2,0],[0,0,1.5]],mat(cor(C.roxo)),{dz:.6});
 for(const s of [1,-1])for(let n=-2;n<=2;n++){const a=soma(Q,[s*(5-abs(n)*.8),n*2.7,.6]),b=soma(Q,[s*(6.4-abs(n)*.8)+sin(o.capa+n)*.5+o.vento*-.6,n*3.2,-7]);t.membro('saio'+s+n,[[a,1.7],[b,1.9]],mat(cor(RUBRO),{chao:0}),{dz:s*v.z([1,0,0])>0||v.lado?.8:0});t.membro('saio'+s+n,[[mist(a,b,.86),1.9],[soma(b,[0,0,-.6]),1.7]],FIO,{parte:2,k:.2,dz:(s*v.z([1,0,0])>0||v.lado?.8:0)+.3})}
 // Lança: a mão corre no cabo; folha larga com nervura e contrapeso.
 const d=norma(o.lan),CP=42,ponta=soma(D.mao,d,CP*(1-o.lk)),pe=soma(D.mao,d,-CP*o.lk),zl=v.costas?-.4:1.2;
 t.membro('lanca',[[pe,1],[ponta,1]],mat(cor(CABO),{chao:0,sombra:.08}),{dz:zl});
 t.membro('folha',[[ponta,1],[soma(ponta,d,1.6),1.8],[soma(ponta,d,3.4),2.7],[soma(ponta,d,7),1.5],[soma(ponta,d,10.4),.3]],mat(cor(C.aco),{chao:0,sombra:.05,det:({v,b})=>b<-.05?v+.14:v-.16}),{dz:zl+.3});
 t.membro('folha',[[soma(ponta,d,-1.4),1.7],[soma(ponta,d,.6),1.7]],FIO,{parte:2,dz:zl+.5});t.membro('lanca',[[pe,1.5],[soma(pe,d,-3),.5]],FIO,{parte:3,dz:zl});
 for(const l of [E,D]){const n='braco'+l.s;
  t.membro(n,[[l.ombro,3.3],[l.cotovelo,2.8]],RACHA(.2,l.s+5),{k:2});t.membro(n,[[l.cotovelo,2.8],[mist(l.cotovelo,l.mao,.9),2.3]],LISO,{k:1});t.membro(n,[[mist(l.cotovelo,l.mao,.42),2.9],[mist(l.cotovelo,l.mao,.84),2.6]],BRO,{parte:3,k:.6,dz:.3});
  t.massa(n,l.mao,[[2.5,0,0],[0,2.5,0],[0,0,2.5]],LISO,{k:1,parte:4,dz:1.6});
  t.massa('omb'+l.s,soma(l.ombro,[0,l.s*.8,.8]),[[4.2,0,0],[0,4.2,0],[0,0,3.6]],BRO,{k:1,dz:.6});t.massa('omb'+l.s,soma(l.ombro,[0,l.s*1.8,-1.4]),[[3.8,0,0],[0,3.6,0],[0,0,2.4]],FIO,{k:.4,parte:2,dz:.5})}
 // Áspis: aro largo de bronze, campo escuro com raios e o rosto da górgona no meio.
 const m=E.mao,ab=v.lado?[o.esc[0]*.62,min(-.5,-.9+abs(o.esc[1])*.3),.12]:o.esc,n=norma(ab),a1=norma(cruz([0,0,1],n)),a2=cruz(n,a1),r=11.4,gelo=k>.45,cb=cor(BRON,.45),cz=soma(m,n,1.6);
 const ESC=mat(cb,{chao:0,sombra:.08,pinta:({a,b,tom})=>{const d=hypot(a,b),g=atan2(b,a);if(d>.98)return null;if(d>.78)return d<.83?cb[0]:abs(sin(g*7))<.24?cb[max(1,tom-1)]:null;const x=sorte(1,2);if(d<.44)return gelo?MARM[1]:'#20102e';return sin(g*10)>.05?(gelo?MARM[3]:'#8e2140'):(gelo?MARM[2]:'#5a1537')}});
 t.massa('escudo',cz,[n.map(q=>q*3.2),a1.map(q=>q*r),a2.map(q=>q*r)],ESC,{dz:1.6,ab:[1,2]});
 if(v.z(n)>.3)t.fim(soma(cz,n,3),(c,x,y)=>carimbo(c,x,y,ROSTO,{s:gelo?MARM[4]:'#3f8f74',g:cb[4],e:L>.3?luz:cb[0],r:gelo?MARM[1]:'#b2303a'}),6);
 // Elmo coríntio: visor em T, faces compridas, crista alta de crina.
 const H=J.cabeca,K=(a,l,u)=>soma(H,[a,l,u]);
 t.membro('pescoco',[[P,3.4],[K(0,0,-4),3]],LISO,{dz:-1});
 t.massa('elmo',K(-.4,0,1.6),[[5.8,0,0],[0,5.3,0],[0,0,5.6]],FIO,{k:2});t.membro('elmo',[[K(.4,0,-1),5],[K(1.6,0,-5),3.8]],BRO,{k:2.4});t.membro('elmo',[[K(-3,0,-2.6),4],[K(-4.6,0,-5),2.6]],BRO,{k:2});
 t.membro('base',[[K(4,0,6.4),1],[K(0,0,8.2),1.3],[K(-4.6,0,6.4),1]],FIO,{dz:.4});
 const w=o.pluma,vv=o.vento;t.membro('penacho',[[K(5.4-vv*.6,0,9.4),1.7],[K(2.4-vv,0,12),2.7],[K(-2.2-vv*1.6,0,12.4),3.1],[K(-6.6-w*.6-vv*2,0,9.6),3],[K(-9-w-vv*3,0,4.4),2.6],[K(-9.6-w*2-vv*4.4,0,-1),2],[K(-9.4-w*2.6-vv*5.4,0,-5.4),.8]],PEN,{dz:.5});
 t.fim(v.lado?K(.6,-3,-.4):K(5.4,0,-1.2),(c,x,y)=>{const cr={k:'#0b0814',e:L>.25?luz:'#0b0814',E:L>.9?'#ffffff':luz,B:cb[4],L:cb[5],m:cb[2]};if(v.lado)carimbo(c,x,y,VISOR.lado,{...cr,h:cb[5],L:'#fffdf0',g:cb[4],m:cb[3],b:cb[1]});else carimbo(c,x,y+1,VISOR.frente,cr)},9);
 let s=t.talha();
 if(o.vai){ // risco da estocada: três fios que afinam para trás
  const [x,y]=v.p(soma(ponta,d,9)),[X2,Y2]=v.p(soma(ponta,d,o.vai>1?2:-20)),u=new Tela(N,N),q=v.lado?[0,1]:[1,0];
  for(const [e,c,z] of [[-3,'#6f4aa0',.5],[3,'#6f4aa0',.5],[-2,'#c9a6f0',.75],[2,'#c9a6f0',.75],[0,'#ffffff',1]])if(o.vai<2||!e)u.linha(mist(x,X2,z)+q[0]*e,mist(y,Y2,z)+q[1]*e,x+q[0]*e*.2,y+q[1]*e*.2,c);
  if(v.costas){u.colar(s);s=u}else s.colar(u);
 }
 if(o.casca)for(let q=0;q<12;q++){const h=o.casca-1-sorte(q,9)*2.4;if(h<0)continue;const x=CX+(sorte(q,1)-.5)*30*(1+h*.12),y=min(PE+1,PE-14-sorte(q,2)*46+h*h*1.9),z=q%3?2:3;s.caixa(R(x),R(y),z,z,MARM[1]);s.caixa(R(x),R(y),z-1,z-1,MARM[4+(q&1)])}
 if(o.des){s=desaba(s,o.des,{lado:8,abre:1.25});if(o.des>.1&&o.des<.8)for(let q=0;q<9;q++){const x=CX+(sorte(q,11)-.5)*56,y=PE-2-sorte(q,12)*10*o.des*2;s.caixa(R(x),R(y),3,2,q&1?'#8f8d9c':'#c4c2c8')}}
 return s;
}
module.exports={desenha:hoplita,quadros:{idle:8,walk:8,hit:12,surge:10,morte:10}};
