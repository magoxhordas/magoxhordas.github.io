/* Cria de Argos: um olho que saiu andando. Casca de osso, concha roxa, patas finas penduradas e o
   leque de pavão herdado do gigante de cem olhos: cada pena tem um olho, e eles abrem um a um na mira. */
const {Tela,Talhe,chave,TINTA,soma,norma,mist,u01,suave,vista,N,CX,PE,C,girada,mat,sorte,caco,carimbo,rui,desaba,sin,cos,PI,min,max,abs,hypot,R,F,sqrt,atan2}=require('./base.cjs');
const CASCA=['#2b1e2e','#5a434c','#8d6f66','#bf9f82','#e3cda6','#fdf3d6'],CONCHA=['#250b36','#4b1c60','#7e3a92','#b563b8','#e29ad6','#ffdcf2'],PLUMA=['#0a2733','#0f4a55','#1a7a78','#45b795','#a6ecb4'],BRANCO=['#6f5f78','#b9aebf','#ebe4ea','#ffffff'],IRIS=['#36041f','#8a0d4b','#e4226c','#ff78a8','#ffe3ee'];
const G={alt:28,inc:0,f:0,l:0,palp:.16,luz:0,leque:.42,abre:.3,per:0,vem:0,olha:[0,0],cone:0};
function pose(est,i){
 if(est==='idle'){ // flutua, pisca e espia para os dois lados
  const a=i/8*PI*2,ol=[0,.34,.34,0,0,-.34,-.34,0][i];return {...G,alt:28+sin(a)*1.8,per:sin(a-.9),vem:a,palp:i===4?1:i===3?.62:i===0?.1:.18,olha:[ol,i===2?-.1:.02],leque:.42+.09*sin(a),abre:.35+.2*sin(a+1)};
 }
 if(est==='walk'){ // nada no ar como água-viva: as patas fecham e empurram
  const a=i/8*PI*2,emp=max(0,sin(a));return {...G,alt:28.4+sin(a-.7)*2.2,inc:.2+emp*.12,per:-1.4+cos(a)*2.4,cone:emp*.5,vem:a,leque:.2-.08*emp,palp:.22,olha:[0,.05]};
 }
 if(est==='hit'){ // 0-5 mira: o leque abre, os olhos acordam e a pupila fecha · 6-9 raio · 10-13 pálpebra cansada
  if(i>=6&&i<=9){const s=i&1?1:-1;return {...G,alt:28.4+s*.7,f:-3+s*.5,inc:-.12,luz:1.5+(i&1?.3:0),leque:1.08+s*.04,abre:1.2,palp:-.04,per:2.8+s*.6,vem:i*2.1,raio:1,cone:-.4}}
  return chave(i<6?[[0,G],[1.6,{...G,alt:26.4,inc:.1,palp:.5,leque:.2,abre:.1,per:-1,vem:1,cone:.4}],[3.4,{...G,alt:30,f:-1,luz:.7,leque:1,abre:.75,palp:.02,per:1.6,vem:2}],[5.4,{...G,alt:30.6,f:-2.4,inc:-.08,luz:1.2,leque:1.1,abre:1.15,palp:-.02,per:2.4,vem:3.2,cone:-.3}]]:[[10,{...G,alt:25,f:1,inc:.16,luz:.6,leque:.7,abre:.5,palp:.66,per:-1.6,vem:4}],[11.4,{...G,alt:23.6,inc:.2,luz:.15,leque:.16,abre:0,palp:1,per:-2.2,vem:5,fumo:1,cone:.5}],[13.8,{...G,vem:6.3}]],i);
 }
 // Morte: o olho arregala, a luz vaza pela casca, ele cai fechado e racha.
 return {...chave([[0,{...G,alt:31,luz:1.8,leque:1.15,abre:1.2,palp:-.06,per:4,cone:-.6}],[1.5,{...G,alt:32,inc:-.2,luz:2,leque:1.2,abre:1.2,palp:-.06,per:5,vem:1,cone:-.8}],[3.4,{...G,alt:22,inc:.4,luz:.5,leque:.6,abre:.4,palp:.5,per:3,vem:2}],[4.6,{...G,alt:12.6,inc:.62,leque:.16,abre:0,palp:.9,per:0,vem:2.6,cone:-1}],[5.4,{...G,alt:14,inc:.66,leque:.1,abre:0,palp:1,vem:3,cone:-1}],[6.4,{...G,alt:12,inc:.7,leque:.04,abre:0,palp:1,vem:3.3,cone:-1}],[9,{...G,alt:11.6,inc:.72,leque:0,abre:0,palp:1,vem:3.6,cone:-1}]],i),des:u01((i-5.4)/4)};
}
function argos(dir,est,i){
 const o=pose(est,i),v=girada(vista(dir,CX,PE,.3),dir==='side'?-.5:0),t=new Talhe(N,N,v),lado=dir==='side',costas=dir==='north',ci=cos(o.inc),si=sin(o.inc),O=[o.f,o.l,o.alt],X=(a,l,u)=>[O[0]+a*ci+u*si,O[1]+l,O[2]-a*si+u*ci],e=(a,l,u)=>[a*ci+u*si,l,-a*si+u*ci],w=o.vem,L=o.luz;
 const brasa=L>1.4?'#ffffff':L>.9?IRIS[3]:L>.45?IRIS[2]:null,LISA=mat(CASCA,{chao:.06}),UNHA=mat(['#170d20','#3a2848','#71597f'],{chao:0});
 const OSSO=mat(CASCA,{chao:.1,pinta:({a,b,tom})=>{const d=caco(a*2.1+20,b*2.1+20);return d<.07?brasa||CASCA[max(0,tom-2)]:d<.15&&brasa?IRIS[1]:null}}),NERVURA=mat(CONCHA,{chao:0,det:({v,b})=>v+(abs((b*3.2+40)%1-.5)<.2?-.2:.05)}),PENA=mat(PLUMA,{chao:0,sombra:.08,det:({v,a})=>v+(a%2.6<1?-.16:.05)});
 // Leque: sete penas atrás de tudo; as do meio são as mais altas.
 for(let k=-3;k<=3;k++){
  const a=k*(.13+.25*o.leque)+sin(w-abs(k)*.6)*.05,l=13+11*o.leque-abs(k)*1.7,d=[-.36,sin(a),cos(a)],p=(n,q=0)=>X(-6+d[0]*n*.6,d[1]*n+cos(a)*q,5+d[2]*n-sin(a)*q),z=-3-abs(k)*.4;
  t.membro('pena'+k,[[p(3),1],[p(l*.62),1.4],[p(l*.86),3],[p(l),3.9],[p(l+3.4),2.4],[p(l+5.6),.6]],PENA,{dz:z});
  const ab=u01(o.abre*2.2-(3-abs(k))*.34);
  t.fim(p(l+.6),(c,x,y)=>carimbo(c,x,y,ab>.7?['.ggg.','gwwwg','gwpwg','gwwwg','.ggg.']:ab>.3?['.ggg.','ggggg','gwpwg','ggggg','.ggg.']:['.ggg.','gGGGg','gkkkg','gGGGg','.ggg.'],{g:C.ouro[3],G:C.ouro[2],w:L>.9?'#ffd6ea':'#fff6e6',p:L>.4?IRIS[2]:C.roxo[1],k:C.roxo[0]}),10);
 }
 // Seis patas finas de três juntas: abrem no susto e fecham para empurrar o ar.
 for(const [f,l,n] of [[5,-5.4,0],[5,5.4,1],[0,-8.4,2],[0,8.4,3],[-5.4,-5,4],[-5.4,5,5]]){
  const s=l<0?-1:1,q=sin(w+n*1.15),ab=1-o.cone,a=X(f,l,-6.4),b=[a[0]+(f*.55+q*.5)*ab-o.per*.4,a[1]+s*(4.4*ab+.6),a[2]-3.4+q*.7],c=[b[0]+(f>0?1:-1)*1.2*ab-o.per*.8,b[1]+s*(1.6*ab)+q*.8,b[2]-6.4],d=[c[0]+(f>0?1.4:-1.4)-o.per*.6,c[1]-s*(3.4-o.cone),c[2]-5.4];
  if(o.alt<20)for(const p of [b,c,d])p[2]=max(p[2],1.4+(p===b?3:p===c?1.4:0));
  t.membro('pata'+n,[[a,2.7],[b,2.3]],LISA,{k:1.4});t.membro('pata'+n,[[b,2.2],[mist(b,c,.5),1.4],[c,1.7]],LISA,{k:.6,parte:2});t.membro('pata'+n,[[c,1.6],[mist(c,d,.5),1.3],[d,.35]],UNHA,{parte:3,k:.4});
 }
 t.massa('corpo',X(-1.4,0,0),[e(10.6,0,0),[0,12.2,0],e(0,0,10.6)],OSSO,{k:4});
 // Concha em gomos subindo pela nuca e um caracol de cada lado.
 for(const [a,u,r] of [[-8.4,3.4,5],[-5.4,7.4,5.6],[-.6,9.6,5.4],[4.2,8.8,3.8]])t.massa('concha',X(a,0,u),[e(r,0,0),[0,r*1.5,0],e(0,0,r*.86)],NERVURA,{k:1,parte:F(a+12),dz:.3});
 for(const s of [-1,1])t.massa('caracol'+s,X(.4,s*11.6,1.4),[e(5.6,0,0),[0,3.6,0],e(0,0,5.8)],mat(CONCHA,{chao:0,pinta:({a,b,tom})=>{const d=hypot(a,b),g=atan2(b*s,a);return d<.2?CONCHA[5]:abs(((d*2.6-g/(PI*2)+4)%1)-.5)<.17?CONCHA[max(0,tom-3)]:null}}),{dz:.5,ab:[0,2]});
 // Coroa de espinhos em volta do olho.
 for(let k=0;k<7;k++){const g=PI*(.06+k/6*.88),r=10.4,a=X(6.4,cos(g)*r,sin(g)*r-.4),b=X(8.4+(L>1?.6:0),cos(g)*(r+4.6),sin(g)*(r+4.4)-.4);t.membro('espinho',[[a,1.9],[mist(a,b,.6),1.3],[b,.3]],LISA,{parte:k&1?2:3,k:.4,dz:.4})}
 // Olho: a íris segue o alvo; carregando, a pupila vira um risco e tudo clareia.
 const pu=.21-.1*u01(L),OLHO=mat(BRANCO,{chao:0,sombra:.1,pinta:({a,b,tom})=>{const x=a-o.olha[0],y=b-o.olha[1]+.02,d=hypot(x,y),g=atan2(y,x),q=hypot(x/(pu*(1-.5*u01(L))),y/(pu*(1+.7*u01(L))));if(q<1)return L>1.3?'#ffffff':IRIS[0];if(hypot(x+.2,y-.22)<.1)return '#ffffff';if(d<pu+.1)return L>.5?IRIS[4]:IRIS[1];if(d<.5)return (sin(g*11+w)>.1?(L>.6?IRIS[4]:IRIS[3]):(L>.6?IRIS[3]:IRIS[2]));if(d<.6)return IRIS[0];if(d>.74&&abs(sin(g*4.5+sin(d*14)*.5))<.13)return L>1?'#ff9ac6':'#e06a94';return null}});
 t.massa('olho',X(5.4,0,-.4),[e(7.4,0,0),[0,9.4,0],e(0,0,9)],OLHO,{dz:.3});
 // Pálpebras de casca grossa: sobem e descem de verdade.
 const pa=o.palp;for(const s of [1,-1]){const u=mist(10,.7,pa);t.membro('palpebra'+s,[-10.4,-8.4,-4.4,0,4.4,8.4,10.4].map(l=>{const k=sqrt(max(0,1-(l/10.9)**2));return [X(5+7.6*k*(1-(u/13.4)**2*.5),l,-.4+s*u*k),1.7+max(0,pa)*2.1*k]}),LISA,{dz:.9})}
 if(pa>.45)for(const s of [1,-1])t.membro('palpebra'+s,[-6.6,0,6.6].map(l=>[X(10.8-abs(l)*.34,l,s*mist(6.4,3.8,pa)-.4),mist(1.6,3.7,pa)]),LISA,{k:2,dz:.4});
 let s=t.talha();
 if(o.raio&&!costas){const [x,y]=v.p(X(12.8,0,-.4));for(const [a,b,c] of [[-2,0,IRIS[3]],[2,0,IRIS[3]],[0,-2,IRIS[3]],[0,2,IRIS[3]],[0,0,'#ffffff'],[-1,0,'#ffffff'],[1,0,'#ffffff'],[0,-1,'#ffffff'],[0,1,'#ffffff']])s.caixa(R(x+a*2)-1,R(y+b*2)-1,3,3,c)}
 if(L>.4&&L<1.4&&!costas&&est==='hit'){const [x,y]=v.p(X(12.8,0,-.4));for(let k=0;k<8;k++){const g=k*.785+i*.5,r=20-((i*3.6+k*5)%16);s.caixa(R(x+cos(g)*r),R(y+sin(g)*r*.9),r>10?1:2,r>10?1:2,k&1?'#ffffff':IRIS[3])}}
 if(o.fumo)for(let k=0;k<7;k++){const [x,y]=v.p(X(9,0,7));s.caixa(R(x+sin(k*2+i)*4),R(y-3-k*3.4),k<3?3:2,2,k&1?'#6e6478':'#b0a3b8')}
 if(o.des)s=desaba(s,o.des,{lado:9,abre:1.3});
 return s;
}
module.exports={desenha:argos,quadros:{idle:8,walk:8,hit:14,morte:10}};
