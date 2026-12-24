/* Os heróis sentados no banco da fogueira, de frente. Cabeça, tronco, braços e botas são os pixels
   do desenho parado; as pernas dobradas (coxa para a frente, joelho na beira do banco, canela para
   baixo) e o colo das túnicas são feitos aqui, nas mesmas cores.
   A origem é o chão na frente do banco; o assento fica 17 pixels acima (ASSENTO). */
const {Tela}=require('./escultor.cjs'),{LADO,CX,PE,NANQUIM,partes,arremata,braco,CORTES}=require('./herois-boneco.cjs');
const {round:R,abs,sin,cos,PI,min,max}=Math,ASSENTO=17,QUADROS=32,FALA=8;
/* b = quanto o corpo sobe para a cintura chegar no assento · cinto = última linha do tronco ·
   bota = [linhas, colunas da direita dele, colunas da esquerda dele] a partir do meio ·
   mao = quanto o braço solto fecha para pousar no colo. */
const CORPO={
 mage:{b:-8,cinto:36,bota:[41,44,[-8,-2],[3,9]],pe:[1,0],mao:[0,1],
  tunica:{c:['#230a3b','#391754','#552772','#683786','#85529f','#9968ca'],fita:['#ba7544','#fac67e'],meia:7,joelho:10,barra:-4}},
 necromancer:{b:-7,cinto:44,bota:[49,52,[-9,-4],[4,9]],pe:[1,0],mao:[3,3],
  tunica:{c:['#14141d','#1f1f2b','#2f3040','#3f404a','#4c5852','#5d766a'],fita:['#5f9a62','#93d37e'],meia:8,joelho:10.5,barra:-4}},
 archer:{b:-10,cinto:43,bota:[43,48,[-9,-2],[3,10]],pe:[0,0],mao:[1,1],
  perna:{coxa:['#2e2b36','#3a3a46','#5d5569','#797981','#8f8f97'],canela:['#391e26','#502a2c','#7b4a31','#935a3a'],r:3.1,quadril:4.2,joelho:6.4}},
 viking:{b:-7,cinto:47,bota:[51,56,[-10,-3],[2,10]],pe:[1,0],mao:[3,3],aba:[[-4,3],47,51],
  perna:{coxa:['#1c1f30','#282d45','#3a4256','#475260','#6b7984'],canela:['#331422','#4a2028','#7e422e','#a56836'],r:3.7,quadril:5,joelho:7.2}},
 warrior:{b:-4,cinto:44,bota:[49,56,[-13,-4],[4,13]],pe:[0,0],mao:[4,4],aba:[[-4,4],43,51],
  perna:{coxa:['#17171f','#20212b','#2b2d35','#3e4149','#575d65','#72787d'],canela:['#17171f','#20212b','#3e4149','#575d65'],r:3.9,quadril:5.4,joelho:8.6,chapa:1}}
};
/* Cola um pedaço do desenho: colunas x0..x1 (a partir do meio) e linhas y0..y1, deslocado. */
function cola(t,p,cls,dx,dy,so){
 const C=CORTES[cls].down,base=CORTES[cls].base;
 for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){const i=(y*p.w+x)*4;if(p.d[i+3]&&(!so||so(x-C.cx,y)))t.ponto(CX+x-C.cx+R(dx),PE+y-base+R(dy),[p.d[i],p.d[i+1],p.d[i+2],255])}
}
const escuro=(p,i)=>p.d[i]*.3+p.d[i+1]*.59+p.d[i+2]*.11<9;
/* Bota do desenho, sem o preto em volta; o contorno novo entra depois da canela. */
function bota(t,P,cls,l,x,y){
 const [y0,y1,...cols]=CORPO[cls].bota,[a,b]=cols[l],p=P.arte,C=CORTES[cls].down,fundo=PE+R(y);
 for(let j=y0;j<=y1;j++)for(let i=a;i<=b;i++){const n=(j*p.w+i+C.cx)*4;if(p.d[n+3]&&!escuro(p,n))t.ponto(CX+i+R(x),fundo-(y1-j)-1,[p.d[n],p.d[n+1],p.d[n+2],255])}
}
/* pes = [[dx,sobe] da direita, [dx,sobe] da esquerda] */
function pernas(t,P,cls,pes){
 const K=CORPO[cls],G=K.perna,h=PE-ASSENTO;
 for(const l of [0,1]){
  const s=l?1:-1,[dx,sobe]=pes[l],pe=[s*K.pe[0]+dx,K.pe[1]-sobe];
  if(!G){t.peca(NANQUIM,q=>{q.tubo([[CX+s*5,h+8,2],[CX+s*5.4+dx*.6,PE-5-sobe,1.7]],['#1a0c18','#331422','#4a2028']);bota(q,P,cls,l,...pe)});continue}
  const j=[CX+s*G.joelho,h+6.5],to=[CX+s*(G.joelho-.4)+dx,PE-(K.bota[1]-K.bota[0])-1-sobe];
  t.peca(NANQUIM,q=>{q.tubo([[...j,G.r-.8],[...to,G.r-1]],G.canela);bota(q,P,cls,l,...pe)});
 }
}
function coxas(t,cls){
 const G=CORPO[cls].perna,h=PE-ASSENTO;
 for(const s of [-1,1])t.peca(NANQUIM,q=>{
  const x0=CX+s*G.quadril,x1=CX+s*G.joelho;q.tubo([[x0,h+.5,G.r-.4],[x1,h+5.6,G.r]],G.coxa,{claro:.1});
  q.bola(x1,h+6,G.r-.7,G.r-1,G.coxa,{claro:.22});
  if(G.chapa){q.bola(x1,h+6.4,2.1,1.9,['#3e4149','#575d65','#8b9294']);q.ponto(x1-1,h+5,'#bbc0bf')}
 });
}
/* Colo e barra da túnica: claro em cima das coxas, dobra no joelho, pano caindo na frente. */
function tunica(t,cls,bal=0){
 const {c,fita,meia,joelho,barra}=CORPO[cls].tunica,h=PE-ASSENTO,dobra=h+6,fim=PE+barra;
 t.peca(NANQUIM,q=>{for(let y=h-1;y<=fim;y++){
  const k=(y-h)/(dobra-h),v=(y-dobra)/(fim-dobra),w=y<=dobra?meia+(joelho-meia)*Math.sqrt(max(0,k)):joelho-.6+v*.4;
  for(let x=-R(w);x<=R(w);x++){
   const a=abs(x),s=x<0?-1:1,vale=a<=1?1:0,jo=a>2.5&&a<w-1.2;
   if(y===fim&&vale)continue;
   let n=y<dobra?(vale?1:jo?(a>4&&y>h+2?5:4):3):y===dobra?(vale?1:jo?4:3):vale?0:3-(v>.55?1:0)-(a>w-1.6?1:0)-((a===R(w)-3)?1:0);
   if(s>0&&n>0&&!vale)n-=y<dobra?0:1;n=max(0,min(5,n));
   let cor=c[n];
   if(a===2||a===3&&y>=dobra)cor=fita[y<=dobra&&s<0?1:a===2?1:0];if(y===fim)cor=a>1?fita[(x+y)%3?1:0]:cor;
   q.ponto(CX+x+(y>dobra?R(bal*v):0),y,cor);
  }}});
}
/* A caneca do Viking: madeira, aro de ferro e espuma. */
function caneca(t,x,y){
 t.peca(NANQUIM,q=>{q.caixa(R(x)-3,R(y)-6,6,7,'#c98b4a');q.caixa(R(x)-3,R(y)-6,1,7,'#e8b56e');q.caixa(R(x)+2,R(y)-6,1,7,'#935a3a');q.caixa(R(x)-3,R(y)-4,6,1,'#b9c7cb');q.caixa(R(x)-3,R(y)-1,6,1,'#7d8f97');q.caixa(R(x)-3,R(y)-7,6,1,'#fff6da');q.caixa(R(x)-2,R(y)-8,3,1,'#fff6da')});
}
/* o: resp (respira) · cab [dx,dy] · pes · maoD/maoE [dx,dy] do ombro até a mão, redesenha o braço · caneca · flutua */
function quadro(cls,o={}){
 const P=partes(cls,'down'),K=CORPO[cls],C=CORTES[cls].down,base=CORTES[cls].base,t=new Tela(LADO,LADO),b=K.b,r=o.resp||0,[cx,cy]=o.cab||[0,0],h=PE-ASSENTO;
 const topo=b+r,naTela=([x,y])=>[CX+x-C.cx,PE+y-base+topo];
 // A capa some atrás do banco.
 if(cls==='archer')t.poli([CX-14,h-13,CX+14,h-13,CX+15,h+2,CX-15,h+2],(x,y)=>abs(x-CX)>12?'#1b3a30':'#101c1a');
 cola(t,P.capa,cls,0,topo,(x,y)=>PE+y-base+topo<=h+1);
 pernas(t,P,cls,o.pes||[[0,0],[0,0]]);
 if(K.tunica)tunica(t,cls,o.bal||0);
 cola(t,P.tronco,cls,0,topo,(x,y)=>y<=K.cinto&&!(K.aba&&y>=K.aba[1]&&x>=K.aba[0][0]&&x<=K.aba[0][1]));
 if(K.perna)coxas(t,cls);
 if(K.aba){const [[a,z],y0,y1]=K.aba;cola(t,P.tronco,cls,0,topo,(x,y)=>x>=a&&x<=z&&y>=y0&&y<=y1)}
 cola(t,P.cab,cls,cx,topo+cy);cola(t,P.pl,cls,cx,topo+cy);
 for(const l of [1,0]){
  const mao=l?o.maoE:o.maoD,om=naTela(l?C.oE:C.oD),s=l?1:-1;
  if(!mao){cola(t,l?P.bE:P.bD,cls,-s*K.mao[l],topo);continue}
  const m=[om[0]+mao[0],om[1]+mao[1]],co=[(om[0]+m[0])/2+s*2.4,(om[1]+m[1])/2+(mao[1]>4?1:3.2)];
  braco(t,cls,om,co,m);
  if(l===0&&o.caneca)caneca(t,m[0]-4,m[1]+1);
 }
 if(cls==='mage'&&!o.maoD)cola(t,P.orbe,cls,-1,topo+(o.flutua||0));
 return arremata(t);
}
const TAU=2*PI;
/* Parado: 32 quadros. Todo mundo respira; no fim da volta cada um faz a sua. */
function parado(cls,i){
 const f=i/16*TAU,o={resp:(1-cos(f))/2>.5?1:0,flutua:R(sin(f+1)),pes:[[0,0],[0,0]]},g=i-20;
 const passo=(n,...l)=>l[max(0,min(l.length-1,n))];
 if(cls==='mage'){const v=i/8*TAU;o.pes=[[0,sin(v)>.4?1:0],[0,sin(v)<-.4?1:0]];o.bal=0}           // balança os pés
 if(cls==='viking'){o.caneca=1;const k=g<0||g>10?0:passo(g,1,2,3,3,3,3,3,2,1,0);                   // um gole
  o.maoD=[[2,11],[3,8],[5,3],[7,-1]][k];if(k===3){o.cab=[0,-1];o.resp=0}}
 if(cls==='archer'){o.pes=[[0,0],[0,i%8<2&&i<16?1:0]];if(g>=0&&g<9)o.cab=[g<6?1:0,0]}              // bate o pé e olha para o lado
 if(cls==='necromancer'&&g>=0)o.cab=[0,passo(g,0,1,1,2,2,3,3,3,3,0,0,0)];                          // cochila e acorda
 if(cls==='warrior'&&g>=0)o.cab=[passo(g,0,-1,-1,-1,0,1,1,1,0,0,0,0),0];                           // confere os dois lados
 return o;
}
/* Conversando: a mão conta a história. */
function falando(cls,i){
 const f=i/FALA*TAU,v=sin(f),o={resp:v>0?0:1,cab:[0,i%4===1?1:0],pes:[[0,0],[0,i%4<2&&cls!=='warrior'?1:0]]};
 const m=[[8,-1],[9,-4],[9,-5],[8,-3],[6,1],[7,-2],[9,-4],[8,-1]][i];
 if(cls==='viking')Object.assign(o,{caneca:1,maoD:[2,11],maoE:[m[0]-2,m[1]-3]});else o.maoE=m;
 return o;
}
const sentado=(cls,i)=>quadro(cls,parado(cls,i)),conversa=(cls,i)=>quadro(cls,falando(cls,i));
module.exports={QUADROS,FALA,ASSENTO,sentado,conversa,quadro};
