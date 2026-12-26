/* Lobo Branco. Um último uivo, os joelhos dobram e a fera desaba. O vento leva o corpo em flocos e do
   monte de neve sai o lobo que ele era: sacode o pelo, olha para trás e corre para o céu. */
const Q=require('./quedas.cjs'),K=require('./lobo.cjs'),{sin,cos,PI,round:R,max,min,abs:A,floor:F,hypot}=Math;
const {CX,CHAO,sorte,faixa,suave,mist,nova,cada,tinge,pedaco,poe,poeira,sombra,hexa}=Q;
const DX=CX-K.CX,DY=CHAO-4-K.PE,NEVE=['#5b7fb0','#93b6da','#c8def2','#f0f8ff','#ffffff'];
const lista=(f,e,n)=>Array.from({length:n},(_,i)=>f('south',e,i)),uivo=lista(K.fera,'uivo',12),morte=lista(K.fera,'morte',12),ressurge=lista(K.lobo,'uivo',10),sacode=lista(K.lobo,'sacode',10),corre=Array.from({length:8},(_,i)=>K.lobo('side','corre',i));
/* A alma: o mesmo desenho em luz fria, com a barriga se desfazendo em trama. */
const ALMA=['#2d7fc4','#58aee6','#8fd4fa','#c9f0ff','#ffffff'].map(hexa);
const alma=(q,alfa=1)=>tinge(q,(c,x,y)=>{const l=(c[0]*.3+c[1]*.59+c[2]*.11)/255;if(c[0]>170&&c[1]<110)return [255,255,255,255*alfa];return [...ALMA[max(0,min(4,F(l*4.9)))],R((l<.2?235:205)*alfa)]});
function poeAlma(q,t,x,y,alfa,rasga=0){
 const p=alma(t,alfa);for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++){const k=(j*p.w+i)*4;if(!p.d[k+3])continue;if(rasga&&sorte(i>>1,j>>1)<rasga)continue;const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<q.w&&Y<q.h)q.ponto(X,Y,[p.d[k],p.d[k+1],p.d[k+2],p.d[k+3]])}
}
/* Flocos no vento, da esquerda para a direita. */
function vento(q,t,forca){for(let i=0;i<26;i++){if(sorte(i,9)>forca)continue;const v=90+sorte(i)*120,x=((sorte(i,1)*176+t*v)%196)-10,y=18+sorte(i,2)*98+sin(t*5+i)*4,l=2+F(sorte(i,3)*5);for(let k=0;k<l;k++)q.ponto(x-k,y+sin((x-k)*.08)*1.5,NEVE[k===0?4:k<2?2:1])}}
/* Monte de neve com luz de cima. k: tamanho. */
function monte(q,k){
 if(k<=0)return;const w=R(34*k),h=13*k;
 q.peca('#33507c',t=>{for(let x=-w;x<=w;x++){const u=x/w,a=h*(1-u*u)**.7*(1+.16*sin(x*.33)+.1*sin(x*.71+1));for(let y=0;y<=a;y++){const l=y/(a+.1)*.8+.22-u*.18+((x+y)&1?.06:-.06)+(sin(x*.21+y*.5)>.75?-.18:0);t.ponto(CX+x,CHAO+1-y,NEVE[max(0,min(4,F(l*4.6)))])}}});
}
const CAI=.98,VAI=1.5;
function quadro(t){
 const q=nova();
 if(t<.26){sombra(q,CX,25);const d=t<.05?0:R(sin(t*70)*1.8*(1-t/.26));q.colar(t<.09?tinge(morte[0],c=>c[0]+c[1]+c[2]<150?c:[255,255,255,255]):morte[0],DX+d,DY);return q}
 if(t<CAI){
  // O último uivo: o ar em volta responde.
  const i=min(9,F(faixa(t,.26,.86)*9.9)),b=uivo[i],treme=i>4?R(sin(t*80)*.8):0;sombra(q,CX,25);vento(q,t,faixa(t,.5,.9)*.7);q.colar(b,DX+treme,DY);
  if(i>4){const y=CHAO-80,k=(t*3.2)%1;for(let n=0;n<2;n++){const r=8+((k+n*.5)%1)*20;for(let a=-.7;a<=.7;a+=.09){if(R(a*22+n)%3===0)continue;q.ponto(CX+sin(a)*r*1.2,y-cos(a)*r*.7+4,NEVE[r<18?4:2])}}}
  return q;
 }
 vento(q,t,mist(.7,1,faixa(t,CAI,VAI))*(1-faixa(t,2.35,2.7)*.65));
 if(t<VAI+.02){const i=min(11,1+F(faixa(t,CAI,1.42)*10.6));sombra(q,CX,mist(25,29,faixa(t,1.1,1.4)));poeira(q,CX,faixa(t,1.3,1.85),33,['#ffffff','#c8def2','#93b6da']);q.colar(morte[i],DX,DY);return q}
 // O corpo vira neve de cima para baixo e o vento leva; o que cai junta no monte.
 const k=max(0,(t-VAI)/.56),b=morte[11],m=b.limites(),alt=m.b-m.t;poeira(q,CX,faixa(t,1.3,1.85),33,['#ffffff','#c8def2','#93b6da']);sombra(q,CX,mist(29,31,min(1,k)));
 const sai=t>1.92;
 // A alma nasce atrás da crista do monte e sobe por dentro dele.
 if(sai&&t<2.5){
  const s=suave(faixa(t,1.92,2.12)),e=t<2.14?ressurge[0]:sacode[min(9,F(faixa(t,2.14,2.46)*8.9)+1)];const y=DY-6+R((1-s)*34),x=DX;const l=nova();poeAlma(l,e,x,y,.5+.5*s);
  for(let j=0;j<l.h;j++)for(let i=0;i<l.w;i++){const n=(j*l.w+i)*4;if(l.d[n+3]&&j<CHAO-8)q.ponto(i,j,[l.d[n],l.d[n+1],l.d[n+2],l.d[n+3]])}
 }
 monte(q,suave(faixa(t,VAI+.05,1.98)));
 cada(b,(x,y,c)=>{
  const h=(y-m.t)/alt,s=k*1.5-h*.62-sorte(x>>1,y>>1)*.32,X=x+DX,Y=y+DY;
  if(s<=0){q.ponto(X,Y,c);return}if(s<.13){q.ponto(X,Y,c[0]+c[1]+c[2]<200?NEVE[1]:NEVE[4]);return}
  if((x+y*3)%4)return;const u=(s-.13)/.75;if(u>1)return;q.ponto(X+u*u*86+u*14,Y-u*26*sorte(x,y)+sin(u*7+x*.3)*4+u*u*8,NEVE[u<.4?4:u<.75?3:2]);
 });
 if(t>=2.5){
  // Corre para o lado, salta e o ar segura as patas. As pegadas de luz ficam para trás.
  const s=t-2.5,u=faixa(t,2.5,3.2),x=CX+8-s*104,sobe=max(0,s-.12)**1.3*128,e=corre[F(s*17)%8],p=pedaco(e),y=CHAO-20-sobe;
  for(let i=0;i<7;i++){const n=.1+i*.085,g=s-n;if(g<=0||g>.42)continue;const px=CX+8-n*104+(i%2?7:-5),py=CHAO-2-max(0,n-.12)**1.3*128,a=230*(1-g/.42);for(const [dx,dy] of [[0,0],[1,0],[0,1],[1,1],[-2,-1],[0,-2],[2,-2],[3,-1]])q.ponto(px+dx,py+dy,[...ALMA[dy<0?3:2],a])}
  // Rastro: a mesma pose um instante antes, mais rala.
  for(const [d,a,r] of [[.075,.4,.5],[.04,.65,.25]])if(s>d){const s2=s-d;poeAlma(q,p.q,R(CX+8-s2*104-(p.w-1)/2),R(CHAO-20-max(0,s2-.12)**1.3*128-(p.h-1)/2),a*(1-faixa(u,.5,.9)),r)}
  poeAlma(q,p.q,R(x-(p.w-1)/2),R(y-(p.h-1)/2),1-faixa(u,.55,.92),faixa(u,.5,.9)*.7);
 }
 return q;
}
module.exports={quadro,dura:3.24};
