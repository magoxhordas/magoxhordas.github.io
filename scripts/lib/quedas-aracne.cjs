/* Aracne Ancestral. As patas cedem, ela vira de barriga para cima, esperneia e as patas se fecham.
   Quando a última para, o abdome se abre e a ninhada foge para todo lado. */
const Q=require('./quedas.cjs'),{sin,cos,PI,round:R,max,min,abs:A,floor:F}=Math;
const {CX,CHAO,sorte,faixa,suave,mist,nova,abre,tinge,corta,poe,voo,poeira,sombra}=Q;
const DX=CX-32,DY=CHAO-53,PARADA=abre('assets/bosses/aracne/idle_south.png');
const PARTES=corta(PARADA,{
 cabeca:[(x,y)=>((x-32.3)/7.4)**2+((y-40.6)/7)**2<=1,[29,45,31,48],[34,45,36,48]],abdome:[(x,y)=>((x-33)/10.8)**2+((y-28.5)/8.4)**2<=1],
});
const ROXO=['#150a1c','#22102e','#331a48','#472566','#5f3a8c'],JUNTA='#8a4a8c',TINTA='#000000';
/* Pata em três trechos. p: [x,y] da raiz, do joelho, do tornozelo e da ponta. */
function pata(t,p,fundo=false){
 t.peca(TINTA,q=>{const [a,b,c,d]=p;q.linha(...a,...b,ROXO[fundo?1:2],2);q.linha(...b,...c,ROXO[fundo?1:3]);q.linha(b[0]+1,b[1],c[0]+1,c[1],ROXO[fundo?0:2]);q.linha(...c,...d,ROXO[fundo?0:1]);
  q.caixa(R(b[0]),R(b[1]),2,2,fundo?ROXO[2]:JUNTA);if(!fundo)q.ponto(c[0],c[1],ROXO[4])});
}
/* De pé: quatro patas de cada lado, com o joelho alto. baixa: 0 firme, 1 no chão. */
const PES=[[-23,-13,-7],[-20,-4,-3],[-14,-2,0],[-9,3,0]];
function dePe(q,x,y,baixa,t){
 for(let l=-1;l<=1;l+=2)PES.forEach(([px,,oy],i)=>{
  const cede=suave(faixa(baixa,i*.13+(l>0?.1:0),i*.13+.45)),abre_=mist(0,7,cede),bamba=(1-cede)*sin(t*26+i*2+l)*.8;
  const raiz=[x+l*(5+i*.6),y-13+i*1.6],pe=[x-l*px*-1*-1+l*0,CHAO+oy],X=x+l*(-px+abre_);
  pata(q,[raiz,[x+l*(-px*.62+abre_*.5)+bamba,mist(y-25+i*3,y-9,cede)],[mist(x+l*(-px*.9),X,.4),mist(CHAO-14+oy,CHAO-5,cede)],[X,CHAO+oy*(1-cede)-1]],i<2);void pe;
 });
}
/* De costas no chão: as patas apontam para cima. fecha: 0 esticadas, 1 encolhidas sobre a barriga. */
function deCostas(q,x,y,fecha,chute,t,frente){
 for(let l=-1;l<=1;l+=2)for(let i=0;i<4;i++){
  if((i>1)!==frente)continue;
  const f=suave(faixa(fecha,i*.12+(l>0?.09:0),i*.12+.55)),c=chute*(1-f)*sin(t*(21+i*3)+i*1.9+l),tremor=f>0&&f<1?sin(t*70+i)*.8:0;
  const raiz=[x+l*(4+i),y-7-(3-i)*1.4],jx=mist(12+i*2.4,10+i*1.6,f),jy=mist(18-i*2.8,15-i*1.6,f);
  const joelho=[x+l*(jx+c*2)+tremor,y-7-jy+c*2],torn=[x+l*(mist(jx+4+i,jx-6,f)+c*4)+tremor,y-7-mist(jy+7-i,jy+1.5-i*.6,f)+c*3],ponta=[x+l*(mist(jx+6+i,jx-9+i*.6,f)+c*6),y-7-mist(jy+11-i*2,jy-5,f)+c*4];
  pata(q,[raiz,joelho,torn,ponta],i<2);
 }
}
/* Barriga: bola escura, sem a caveira, com a marca clara das fiandeiras. murcha: 0 cheia, 1 vazia. */
function barriga(q,x,y,murcha,abre_){
 const rx=mist(11.5,12.5,murcha),ry=mist(9,5,murcha);
 q.peca(TINTA,t=>{t.bola(x,y-ry-2,rx,ry,ROXO.slice(0,4),{claro:-.08});for(const [a,b] of [[-3,0],[-2,1],[2,1],[3,0],[-1,2],[0,2],[1,2]])t.ponto(x+a,y-ry-3+b,'#a03a86');for(let i=-5;i<=5;i++)t.ponto(x+i,y-4-(A(i)<3?1:0),ROXO[1])});
 if(abre_>0){const l=R(6*abre_);for(let i=-l;i<=l;i++){const h=R((1-(i/(l+1))**2)*3*abre_);for(let j=-h;j<=h;j++)q.ponto(x+i,y-ry-3+j+(i&1&&A(j)===h?1:0),A(j)===h?'#c65fa8':j<0?'#2a0a22':'#0c030c')}}
}
/* Filhote: corpo de três pixels e patas que trocam de passo. */
function filhote(q,x,y,f,olha=0){
 x=R(x);y=R(y);const p=F(f)%2;for(const l of [-1,1]){q.ponto(x+l*2,y-(p?1:0),TINTA);q.ponto(x+l*3,y+(p?0:1),TINTA);q.ponto(x+l*2,y-2+(p?1:0),TINTA);q.ponto(x+l*3,y-2+(p?0:1)-1,TINTA)}
 q.caixa(x-1,y-2,3,3,'#1c0d26');q.caixa(x-1,y-3,3,1,TINTA);q.ponto(x,y-2,'#6b3f96');q.ponto(x-1+(olha>0?1:0),y,'#ff4a4a');q.ponto(x+(olha<0?0:1),y,'#ff4a4a');
}
const FUGA=[[-1,.15,2.14,46],[.95,.3,2.16,44],[-.7,.62,2.2,40],[.55,.75,2.24,40],[-.95,-.24,2.27,44],[1,-.2,2.3,44],[.1,.95,2.33,20],[-.35,.9,2.38,30]];
function quadro(t){
 const q=nova();
 if(t<.32){sombra(q,CX,23);const d=t<.05?0:R(sin(t*68)*1.8*(1-t/.32));q.colar(t<.09?tinge(PARADA,c=>c[0]+c[1]+c[2]<40?c:[255,255,255,255]):PARADA,DX+d,DY-(t<.2?2:0));return q}
 const c=PARTES.cabeca,a=PARTES.abdome;
 if(t<.98){
  // As patas falham uma por uma e o corpo desce torto.
  const b=faixa(t,.36,.96),queda=mist(0,12,suave(b)),x=CX+sin(t*11)*3*(1-b)+R(sin(t*50)*.6),y=CHAO+queda;sombra(q,CX,mist(22,28,b));
  dePe(q,x,y,b,t);poe(q,a,x-1+sin(t*9)*2,a.y+DY+queda*.9,sin(t*9)*.1,{contorno:null});poe(q,c,x,c.y+DY+min(queda,8),-sin(t*9)*.12,{contorno:null});return q;
 }
 // O tranco vira ela no ar.
 const v=voo(t,{t0:.98,dur:.42,x0:CX,y0:CHAO-2,x1:CX,y1:CHAO,alto:19,quica:5}),g=faixa(t,1,1.32),no=!v.bateu;
 sombra(q,CX,mist(14,20,faixa(t,1.2,1.42)));poeira(q,CX,faixa(t,1.38,1.86),27,['#a493ad','#6d5d78','#433850']);
 if(no&&g<.5){
  const e=1-g*1.5;for(let l=-1;l<=1;l+=2)for(let i=0;i<4;i++)pata(q,[[CX+l*5,v.y-12],[CX+l*(14+i*2),v.y-18+i*4],[CX+l*(18+i*2),v.y-10+i*4],[CX+l*(20+i),v.y-4+i*3]],i<2);
  poe(q,a,CX,v.y-21,0,{fy:max(.3,e)});poe(q,c,CX,v.y-9,0,{fy:max(.3,e)});return q;
 }
 const fecha=faixa(t,1.62,2.12),chute=t<1.45?.5:1-faixa(t,1.7,2.05)*.4,abre_=faixa(t,2.1,2.26),murcha=suave(faixa(t,2.2,2.75)),y=v.y;
 // Um espasmo depois de tudo parado: a última pata ainda dá um chute.
 deCostas(q,CX,y,fecha,chute,t,false);barriga(q,CX+(abre_>0&&abre_<1?R(sin(t*80)):0),y-6,murcha,abre_);
 poe(q,c,CX,y-6+murcha,PI,{fy:.86,mexe:k=>k[0]>120&&k[1]<k[0]-60?(t<2.06?k:[52,18,32,255]):k});
 deCostas(q,CX,y,fecha,chute,t,true);
 FUGA.forEach(([dx,dy,t0,ate],i)=>{
  const s=t-t0;if(s<=0)return;let d=s*58;const pula=min(1,s/.16),oy=-15*(1-pula)-sin(pula*PI)*6;
  // Uma para no meio, olha para trás e corre mais.
  if(i===7){const p=s-.24;d=p<0?s*58:p<.26?14:14+(p-.26)*84}
  if(d>ate)return;filhote(q,CX+dx*(5+d),CHAO+1+dy*min(9,d*.4)+oy*(pula<1?1:0),t*24+i,i===7&&s>.24&&s<.5?(F(s*12)%2?1:-1):dx);
 });
 return q;
}
module.exports={quadro,dura:3.05};
