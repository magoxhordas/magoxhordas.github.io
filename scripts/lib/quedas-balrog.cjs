/* Balrog. O fogo de dentro cresce demais: a luz vaza por cada fenda, o corpo incha, fica branco e
   estoura. Só a cabeça volta: cai do céu na cratera, solta um fio de fumaça e apaga. */
const Q=require('./quedas.cjs'),{sin,cos,PI,round:R,max,min,abs:A,floor:F,hypot}=Math;
const {CX,CHAO,sorte,faixa,suave,mist,nova,abre,cor,cada,tinge,corta,poe,voo,poeira,fumaca,faiscas,sombra}=Q;
const DX=CX-32,DY=CHAO-53,P='assets/bosses/balrog/',PARADO=abre(P+'idle_south.png'),ACESO=abre(P+'aura_south_4.png');
const FOGO=['#ffffff','#fff3a0','#ffd23a','#ff8f1f','#e0481a','#8e1f1c','#43141c'],CINZA=['#6f6470','#4a414f','#2b2430'];
const brasa=c=>c[0]>150&&c[0]>c[2]+70;
const CABECA=corta(PARADO,{cabeca:[(x,y)=>x>=25&&x<=39&&y>=15&&y<=29,[21,10,28,20],[36,10,43,20]]}).cabeca;
const inteiro=Q.pedaco(ACESO),apagado=Q.pedaco(PARADO);
/* Fendas por onde a luz escapa: de onde sai, para que lado e quando. */
const FENDAS=[[32,34,-.5,.42],[32,26,-1.9,.56],[18,24,-2.6,.66],[47,24,-.62,.74],[32,36,2.5,.84],[14,42,3.35,.9],[51,42,-.2,.96],[33,34,-1.25,1.02],[30,40,1.05,1.08],[25,16,-2.1,1.12]];
/* Facho: estreito na fenda, abre para fora e se desfaz em trama na ponta. */
function feixe(q,x,y,a,n,grosso,t){
 const c=cos(a),s=sin(a),m=R(n+grosso*4);
 for(let j=-m;j<=m;j++)for(let i=-m;i<=m;i++){
  const d=i*c+j*s;if(d<0||d>n)continue;const u=A(-i*s+j*c)/(.8+grosso*d/16),k=d/n;if(u>1)continue;
  if(k>.55&&(R(x)+i+R(y)+j&1))continue;if(k>.8&&(R(x)+i+(R(y)+j)*3)%8)continue;
  q.ponto(x+i,y+j,k<.4&&u<.5?FOGO[0]:u<.55&&k<.75?FOGO[1]:u<.8?FOGO[2]:FOGO[3]);
 }
}
/* O instante do estouro: pontas tortas de luz, nunca uma bola lisa. */
function clarao(q,x,y,r){
 for(const [k,c] of [[1,FOGO[3]],[.88,FOGO[1]],[.74,FOGO[0]]]){const p=[];for(let i=0;i<26;i++){const a=i/26*PI*2,d=r*k*(i%2?.5+.12*sorte(i):.82+.3*sorte(i,3));p.push(x+cos(a)*d*1.12,min(CHAO+4,y+sin(a)*d*.86))}q.poli(p,c)}
}
/* A labareda: uma massa só, de línguas pontudas que ondulam, lambem para cima, escurecem de fora para dentro
   e se rasgam em farrapos até virar fumaça. */
const grao=(x,y,s)=>{const X=F(x),Y=F(y),u=suave(x-X),v=suave(y-Y),g=(a,b)=>sorte(X+a+(Y+b)*57,s);return mist(mist(g(0,0),g(1,0),u),mist(g(0,1),g(1,1),u),v)};
const LINGUAS=[[-3.02,.62,.5],[-2.72,.95,.1],[-2.42,.7,.7],[-2.16,1.18,.3],[-1.9,.84,.9],[-1.62,1.42,.2],[-1.36,.9,.6],[-1.08,1.22,.4],[-.82,.76,.8],[-.5,1.02,.15],[-.22,.66,.55],[.3,.5,.35],[1.57,.3,.5],[2.8,.5,.25]];
function estouro(q,t){
 const k=t/.86;if(k<=0||k>=1)return;
 const cresce=.72+.28*(1-(1-min(1,k*3))**3),raio=50*cresce*(1-.25*faixa(k,.55,1)),cy=CHAO-16-faixa(k,.55,1)**2*26,frio=faixa(k,.1,1)*4.7,rasgo=faixa(k,.42,1);
 const borda=a=>{ // até onde a língua mais próxima chega naquele ângulo
  let m=.4+.06*max(0,sin(a));for(const [g,n,f] of LINGUAS){let d=A(a-g);if(d>PI)d=2*PI-d;const l=n*(.84+.2*sin(t*17+f*9)),w=.27;if(d<w)m=max(m,.36+(l-.36)*(1-d/w)**1.25)}return m};
 for(let y=-78;y<=CHAO+3-cy;y++)for(let x=-72;x<=72;x++){
  const X=R(CX+x),Y=R(cy+y),r=hypot(x*.82,y*(y<0?.88:.7));if(r>raio*1.6)continue;
  // Embaixo ela se arredonda na boca da cratera, em vez de acabar num corte reto.
  if(Y>CHAO-9&&A(x)>raio*.62*Math.sqrt(max(0,1-((Y-CHAO+9)/12.5)**2)))continue;
  // A ponta ondula mais do que a base.
  const a=Math.atan2(y,x)+sin(r*.17-t*15)*.13*min(1,r/22),d=r/raio/borda(a);if(d>1)continue;
  const n=grao(x*.13+7,y*.11+t*13,3)*.65+grao(x*.3,y*.24+t*21,9)*.35;
  // Rasgos: começam embaixo e na borda, e sobem comendo o fogo.
  if(rasgo>0&&n<rasgo*(.52+.42*d+.18*max(0,y/30)))continue;
  const v=frio+d**1.7*3.5+(n-.5)*1.7+((X+Y&1)?.22:-.1)-1.05,c=max(0,F(v));q.ponto(X,Y,c<6?FOGO[c]:CINZA[min(2,c-6)]);
 }
}
/* Anel de choque no chão: riscos que correm, não um círculo fechado. */
function choque(q,k){if(k<=0||k>=1)return;const r=14+58*(1-(1-k)**2);for(let i=0;i<46;i++){if(sorte(i)<k*.75)continue;const a=i/46*PI*2,x=CX+cos(a)*r,y=CHAO+sin(a)*r*.27;for(let j=0;j<3-k*2;j++)q.ponto(x+cos(a)*j,y+sin(a)*j*.4,j?FOGO[3]:FOGO[1])}}
/* Pedra da couraça, com rastro de fogo. */
const pedra=(n,s)=>{const t=nova(n+4,n+4);const m=n/2+1.5,pt=[];for(let i=0;i<7;i++){const a=i/7*PI*2+s,d=n*.56*(.72+.42*sorte(i,s));pt.push(m+cos(a)*d,m+sin(a)*d*.88)}t.poli(pt,(x,y)=>['#6e4636','#4d3029','#33201f','#1c1014'][min(3,max(0,F(((x-m)*.6+(y-m)+n*.55)/n*3.4)))]);t.ponto(n/2+1,n/2+1,FOGO[3]);t.ponto(n/2+2,n/2+1,FOGO[2]);t.ponto(n/2+1,n/2+2,FOGO[4]);return Q.pedaco(t)};
const PEDRAS=Array.from({length:11},(_,i)=>{const l=i%2?1:-1;return{p:pedra(5+[0,2,4,1][i%4],i),x1:l*(15+sorte(i)*50),alto:18+sorte(i,2)*34,dur:.55+sorte(i,3)*.32,y:-(i%3),g:l*(3+sorte(i,4)*5)}});
function cratera(q,t,k){
 for(let j=-4;j<=4;j++){const l=R(26*k*Math.sqrt(1-(j/4.8)**2)+(sorte(j+9)-.5)*4);for(let i=-l;i<=l;i++)q.ponto(CX+i,CHAO-1+j,A(i)>l-3||A(j)===4?'#2c1a1c':'#140a0e')}
 const luz=1-faixa(t,2.1,2.85);if(luz>0)for(const [a,n] of [[.2,20],[2.9,21],[3.5,17],[-.35,18],[1.2,9],[2.1,10]]){let x=CX,y=CHAO-1;for(let i=0;i<n*k;i++){x+=cos(a)+(sorte(i,n)-.5)*.7;y+=sin(a)*.3+(sorte(i,n+3)-.5)*.5;const v=luz*(1-i/n*.5)+.12*sin(t*9+i);q.ponto(x,y,v>.75?FOGO[2]:v>.5?FOGO[3]:v>.25?FOGO[4]:FOGO[5])}}
}
const BOOM=1.32;
function quadro(t){
 const q=nova();
 if(t<BOOM){
  sombra(q,CX,24);
  if(t<.3){const d=t<.05?0:R(sin(t*70)*1.6*(1-t/.3));q.colar(t<.09?tinge(PARADO,c=>c[0]+c[1]+c[2]<40?c:[255,255,255,255]):PARADO,DX+d,DY);return q}
  // Pisca cada vez mais depressa entre brasa e branco.
  const k=faixa(t,.3,1.2),aceso=t>1.16||sin(k*k*62)>.35-k*.9,incha=1+.1*k*k+(aceso?.03:0),treme=R(sin(t*83)*k*1.5),p=aceso?inteiro:apagado;
  if(t>1.22){
   // Um instante de silêncio: encolhe, todo branco.
   const e=mist(1.08,.94,faixa(t,1.22,BOOM));poe(q,inteiro,CX+inteiro.x-32,CHAO-(53-inteiro.y)*e,0,{fx:e,fy:e,contorno:'#ffb02a',mexe:()=>[255,255,255,255]});return q;
  }
  for(const [x,y,a,t0] of FENDAS)if(t>t0&&a<0)feixe(q,DX+x,DY+y,a+sin(t*3+x)*.05,mist(6,64,faixa(t,t0,t0+.16)),mist(1.6,3.4,k),t);
  poe(q,p,CX+p.x-32+treme,CHAO-(53-p.y)*incha,0,{fx:incha,fy:incha,mexe:c=>brasa(c)&&k>.35?(c[1]>150?[255,255,255,255]:[255,226,90,255]):c});
  for(const [x,y,a,t0] of FENDAS)if(t>t0&&a>=0)feixe(q,DX+x,DY+y,a+sin(t*3+x)*.05,mist(6,46,faixa(t,t0,t0+.16)),mist(1.6,3,k),t);
  if(k>.4)faiscas(q,CX,CHAO-26,(t*2.3)%1,{n:16,raio:42,cores:FOGO.slice(0,5),s:F(t*2.3)});
  return q;
 }
 const s=t-BOOM;
 cratera(q,t,suave(faixa(s,.02,.3)));choque(q,faixa(s,.02,.46));
 if(s<.07)clarao(q,CX,CHAO-24,62);else estouro(q,s-.05);
 for(const [i,o] of PEDRAS.entries()){const f=t=>voo(t,{t0:.03,dur:o.dur,x0:CX+o.x1*.18,y0:CHAO-24,x1:CX+o.x1,y1:CHAO-1+o.y,alto:o.alto,quica:4,a1:o.g}),v=f(s);if(v.parado||s<.1)continue;
  if(!v.bateu)for(let j=7;j>0;j--){const u=f(s-j*.018);if(!u.parado&&(j<4||(i+j)&1)){const c=FOGO[min(5,1+F(j*.7))];q.caixa(R(u.x)-(j<4?1:0),R(u.y)-(j<4?1:0),j<4?3:2,j<4?3:2,c)}}
  poe(q,o.p,v.x,v.y,v.ang,{mexe:c=>brasa(c)&&t>2.5?[90,40,34,255]:c})}
 fumaca(q,CX-10,CHAO-6,faixa(s,.5,1.5),{n:7,alto:58,larg:9,raio:5.5,cores:CINZA,s:2});fumaca(q,CX+12,CHAO-4,faixa(s,.6,1.6),{n:6,alto:46,larg:8,raio:4.6,cores:CINZA,s:7});
 // A cabeça volta do céu, bate, rola um pouco e fica torta.
 const h=voo(t,{t0:BOOM+.04,dur:.84,x0:CX,y0:CHAO-34,x1:CX-3,y1:CHAO-8,alto:62,quica:9,rola:7,a0:0,a1:PI*2+.3}),olho=t<2.6?1:(sin(t*57)>0?.9:.2)*(1-faixa(t,2.66,2.86));
 if(s>.12)poe(q,CABECA,h.x,h.y,h.ang,{mexe:c=>brasa(c)?[max(44,c[0]*olho),max(18,c[1]*olho*.9),max(20,c[2]*olho),255]:c});
 if(h.bateu)poeira(q,CX,faixa(t,2.2,2.6),18,['#8a7a78','#5a4a4c','#352a2e']);
 fumaca(q,CX+3,CHAO-18,faixa(t,2.5,3.3),{n:5,alto:28,larg:3,raio:2.2,cores:['#9a90a0','#6f6674','#4a4350'],s:5});
 return q;
}
module.exports={quadro,dura:3.15};
