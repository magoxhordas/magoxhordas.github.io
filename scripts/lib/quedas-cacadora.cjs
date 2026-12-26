/* Aranha Caçadora. A própria teia se volta contra ela: enrola de baixo para cima, iça o casulo e o balança.
   O fio não aguenta, o casulo despenca, a caveira de cervo salta fora e uma perna ainda se mexe. */
const Q=require('./quedas.cjs'),K=require('./cacadora.cjs'),{sin,cos,PI,round:R,max,min,abs:A,floor:F,sqrt}=Math;
const {CX,CHAO,sorte,faixa,suave,mist,nova,cada,tinge,pedaco,poe,voo,poeira,faiscas,sombra}=Q;
// O pé das lanças fica 16 pixels abaixo da origem do desenho dela.
const DX=CX-K.CX,DY=CHAO-16-K.PE,SEDA=['#4f5f7c',...K.C.seda],TINTA='#160d1f';
const corpo=Array.from({length:9},(_,i)=>K.quadro_('south','morte',i)),parada=K.quadro_('south','idle',0),CAVEIRA=[0,1,2].map(n=>pedaco(K.caveira(n)));
/* Seda enrolada: faixas cruzadas com luz de um lado. giro desloca as faixas, como quem roda no próprio eixo. */
function seda(x,y,nx,ny,giro=0){
 const a=((y+x*.55+giro)%7+7)%7,b=((y*1.2-x*.62-giro*.6)%11+11)%11,l=.62-nx*.34-ny*.3+(a<1?-.3:a<2.2?.16:0)+(b<1?-.2:0)+((x+y)&1?.05:-.05);
 return SEDA[max(0,min(4,F(l*5)))];
}
/* Fio com brilho. */
const fio=(q,x,y,u,v,f=1)=>{q.linha(x,y,u,v,SEDA[f?3:1]);q.linha(x+1,y,u+1,v,SEDA[1])};
/* O casulo pronto: a caveira fica de fora, com uma faixa na cara. */
function casulo(giro,{cara=true,olhos=2,sopro=0,rasgo=0}={}){
 const q=nova(90,110),x=45,y=66;
 q.peca(TINTA,t=>{for(const [dx,c] of [[-6,'#d6474f'],[7,'#5fb4e8']]){t.linha(x+dx,y-26,x+dx*1.5,y-42,'#c18a52');t.linha(x+dx+1,y-26,x+dx*1.5+1,y-42,'#8a5b34');for(let i=0;i<4;i++){t.ponto(x+dx*1.5-1-(i%2),y-42+i,c);t.ponto(x+dx*1.5+2+(i%2),y-42+i,c)}}});
 q.peca(TINTA,t=>{const f=(X,Y,nx,ny)=>seda(X,Y,nx,ny,giro);t.bola(x,y+4,20+sopro,25-sopro*.6,f);t.bola(x,y-14,15+sopro*.6,15,f);if(cara)t.tubo([[x,y-24,7],[x+1,y-35,3],[x,y-41,1.4]],f);t.tubo([[x-3,y+24,6],[x+2,y+31,3.4],[x-1,y+35,.6]],f)});
 // Pontas de perna que escaparam da seda.
 q.peca(TINTA,t=>{t.tubo([[x-17,y+2,2],[x-23,y+7,1.6],[x-22,y+13,.5]],K.C.quit.slice(1));t.tubo([[x+17,y+10,2],[x+24,y+13,1.7],[x+25,y+20,.5]],K.C.osso)});
 for(const [a,b,c,d] of [[-19,-4,-12,-9],[16,-6,20,2],[-15,20,-19,14]])q.linha(x+a,y+b,x+c,y+d,SEDA[4]);
 if(cara){poe(q,CAVEIRA[olhos],x,y-23,0,{contorno:null});
  for(const [a,b,c,d] of [[-7,-8,7,-12],[-6,-3,6,-5]]){for(let k=0;k<=14;k++){const X=x+mist(a,c,k/14),Y=y+mist(b,d,k/14)+sin(k/14*PI)*1.6;q.ponto(X,Y,SEDA[4]);q.ponto(X,Y+1,SEDA[2]);q.ponto(X,Y+2,SEDA[1])}}}
 else if(rasgo>0){q.peca(TINTA,t=>t.bola(x,y-25,6*rasgo+1,4*rasgo+1,(X,Y,nx,ny)=>ny<.1?'#0c0712':'#2a1626'));for(const s of [-1,1])for(let k=0;k<3;k++)q.linha(x+s*(3+k*2),y-26-k,x+s*(5+k*2),y-31+k*2,SEDA[3+(k&1)])}
 return pedaco(q);
}
const CAS={};const pega=(g,o)=>CAS[g+JSON.stringify(o||0)]??=casulo(g,o);
const PEND=30,SOLTA=1.86;
function quadro(t){
 const q=nova();
 if(t<.28){sombra(q,CX,27);const d=t<.05?0:R(sin(t*70)*1.8*(1-t/.28));q.colar(t<.09?tinge(parada,c=>c[0]+c[1]+c[2]<70?c:[255,255,255,255]):parada,DX+d,DY);return q}
 if(t<1.08){
  // A seda sobe pela silhueta dela; as pernas são puxadas para junto do corpo.
  const k=faixa(t,.3,1.02),b=corpo[min(8,F(k*8.9))],treme=R(sin(t*60)*(1.4-k)),p=pedaco(b),fx=mist(1,.7,suave(k)),nu=nova();sombra(q,CX,mist(27,18,k));
  poe(nu,p,CX+(p.x-K.CX)*fx+treme,p.y+DY-k*3,0,{contorno:null,fx});
  const m=nu.limites(),sobe=mist(m.b+6,m.t+14,k**.85),linhas=[];
  for(let y=m.t;y<=m.b;y++){let a=-1,b=-1;for(let x=m.l;x<=m.r;x++)if(nu.cheio(x,y)){if(a<0)a=x;b=x}linhas[y]=[a,b]}
  const anel=(frente)=>{for(let n=0;n<3;n++){const y=sobe+n*6-5,l=linhas[min(m.b,max(m.t,R(y)))]||[CX-9,CX+9],meio=(l[0]+l[1])/2,r=max(8,(l[1]-l[0])/2+5+n);for(let i=0;i<54;i++){const a=i/54*PI*2,s=sin(a);if(s>0!==frente)continue;if((i+R(t*90)+n*18)%54>34)continue;const X=meio+cos(a)*r,Y=y+s*3.4;q.ponto(X,Y,SEDA[4]);q.ponto(X,Y+1,SEDA[2])}}};
  anel(false);q.colar(nu,0,0);
  cada(nu,(x,y,c)=>{
   const [l,r]=linhas[y],u=((x-l)/(max(1,r-l))-.5)*2,falha=((y+x*.55+R(t*60))%7+7)%7;if(y<sobe+sin(x*.5)*1.6)return;
   if(c[0]+c[1]+c[2]<80&&!(nu.cheio(x-1,y)&&nu.cheio(x+1,y)&&nu.cheio(x,y+1)&&nu.cheio(x,y-1)))return;
   if(y<sobe+13&&falha>3.4)return;q.ponto(x,y,seda(x,y,u*.8,(y-m.t)/(m.b-m.t)*1.2-.6,t*60));
  });
  anel(true);return q;
 }
 if(t<SOLTA){
  const s=t-1.08,k=suave(faixa(t,1.12,1.46)),balanca=sin(s*8.4)*faixa(t,1.16,1.5),luta=faixa(t,1.5,1.6)*(t<SOLTA-.04?1:0),a=balanca*.17+luta*sin(t*70)*.05,X=CX+balanca*9,Y=CHAO-33-PEND*k+(s<.12?R(sin(s/.12*PI)*2):0);
  const p=pega(R(s*46/3)*3,{olhos:luta?F(t*22)%2?2:1:2,sopro:luta?R(sin(t*48)*1.6):0}),tx=X+sin(a)*38,ty=Y-38;
  sombra(q,CX+balanca*6,mist(19,12,k));
  // O fio desce, gruda e puxa. No fim ele desfia.
  const chega=faixa(t,1.02,1.14),fim=chega<1?mist(-4,ty,chega):ty;
  if(luta&&t>1.66){const m=ty*.45;fio(q,CX,0,CX+balanca*4,m-3);fio(q,CX+balanca*5,m+4,tx,ty);for(let i=-3;i<=3;i++){q.ponto(CX+balanca*4.5+sin(i*2+t*40)*2,m+i,SEDA[4]);q.ponto(CX+balanca*4.5+cos(i*2+t*40)*3,m+i,SEDA[2])}faiscas(q,CX+balanca*4.5,m,faixa(t,1.66,1.86),{n:7,raio:12,cores:['#ffffff','#e4f1f3','#b7cad6'],s:4})}
  else fio(q,CX,0,mist(CX,tx,chega),fim);
  poe(q,p,X,Y,a,{contorno:null});
  if(chega>=1)for(const d of [-4,4])q.linha(tx,ty,tx+d,ty+6,SEDA[3]);return q;
 }
 // O fio estala: a ponta de cima chicoteia, o casulo cai de bico.
 const f=t-SOLTA,v=voo(t,{t0:SOLTA,dur:.24,x0:CX-3,y0:CHAO-33-PEND,x1:CX-8,y1:CHAO-20,quica:7,a1:-PI*.47}),bate=SOLTA+.24;
 if(f<.3){const h=54*(1-f/.3);for(let y=0;y<h;y++)q.ponto(CX+sin(y*.22+f*40)*f*30*(y/54),y,SEDA[y&1?4:2])}
 sombra(q,CX-8,mist(12,27,faixa(t,SOLTA,bate)));poeira(q,CX-8,faixa(t,bate-.02,bate+.5),34,undefined,{forca:1.15,s:2});
 const solta=t>bate,g=voo(t,{t0:bate,dur:.42,x0:CX-10,y0:CHAO-38,x1:CX+44,y1:CHAO-12,alto:26,quica:4,rola:7,a0:-.4,a1:PI*2+.3});
 poe(q,pega(0,solta?{cara:false,rasgo:1}:{olhos:2}),v.x,v.y,v.ang,{contorno:null});
 // A perna que sobrou: estica, dá dois chutes e desiste.
 const l=suave(faixa(t,2.3,2.42)),chute=t<2.78?sin(faixa(t,2.42,2.76)*PI*4)*5:0,murcha=suave(faixa(t,2.78,2.96));
 if(l>0){const x=CX+3,y=CHAO-24;q.peca(TINTA,c=>{c.tubo([[x,y,2.6],[x+4*l+chute*.4,y-13*l+murcha*9,2.4],[x+12*l+chute,y-(17-murcha*20)*l,1.9]],(X,Y)=>((X+Y)%9)<3?K.C.creme[3]:K.C.pelo[(X+Y)%2?3:4]);c.tubo([[x+12*l+chute,y-(17-murcha*20)*l,1.8],[x+17*l+chute*1.6,y-(9-murcha*22)*l,2],[x+18*l+chute*2,y-(1-murcha*22)*l,.5]],K.C.osso)})}
 if(solta){const n=t<2.62?2:t<2.86?F(t*18)%2:0;if(g.bateu&&!g.assentou)poeira(q,g.x,faixa(t,bate+.42,bate+.8),12,undefined,{s:6,forca:.8});poe(q,CAVEIRA[n],g.x,g.y,g.ang,{contorno:null})}
 return q;
}
module.exports={quadro,dura:3.05};
