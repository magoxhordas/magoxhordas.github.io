/* Rei Cadáver. Ele já voltou da morte uma vez e tenta de novo: a chama verde pega, engasga e apaga.
   Sem ela não sobra nada segurando os ossos. A coroa é a última a parar. */
const Q=require('./quedas.cjs'),{sin,cos,PI,round:R,max,min}=Math;
const {CX,CHAO,sorte,faixa,suave,mist,nova,abre,tinge,corta,poe,voo,poeira,fumaca,brilho,sombra}=Q;
const DX=CX-33,DY=CHAO-53,P='assets/bosses/skelking/',PARADO=abre(P+'idle_south.png'),CHAMA=abre(P+'cast_south.png');
const PARTES=corta(PARADO,{
 coroa:[[22,11,45,24]],cranio:[[25,25,42,31],[29,32,38,36]],espada:[[12,28,19,38],[15,39,21,43]],
 golaE:[[21,31,28,36]],golaD:[[39,31,47,36]],panoE:[[18,45,21,51]],panoD:[[47,37,53,52]],
 pernaE:[[25,46,30,53]],pernaD:[[37,46,42,53]],bracoE:[[18,36,27,46]],bracoD:[[42,36,47,50]],bacia:[[29,45,38,51]],torax:[[27,34,42,45]],
});
// Sem a coroa por cima, o crânio precisa do próprio cocuruto.
{const p=PARTES.cranio,t=nova(p.w,p.h+3);t.caixa(4,0,p.w-8,1,'#cfc5b0');t.caixa(2,1,p.w-4,2,'#ece5cf');t.caixa(2,1,2,2,'#a59b8c');t.caixa(p.w-4,1,2,2,'#a59b8c');t.colar(p.q,0,3);Object.assign(p,{q:t,h:t.h,y:p.y-1.5})}
const verde=c=>c[1]>c[0]+34&&c[1]>c[2]+28,OLHO=c=>c[0]>100&&c[1]<62&&c[2]<96;
/* Osso comprido, com as duas cabeças. */
const osso=n=>{const t=nova(n+4,7);t.caixa(2,2,n,2,'#ece5cf');t.caixa(2,4,n,1,'#a59b8c');for(const x of [1,n+1]){t.caixa(x,1,2,2,'#fdf8e6');t.caixa(x,3,2,2,'#cfc5b0')}return Q.pedaco(t)};
const OSSOS=[8,6,9,5,7,6].map(osso),DEITA=[.1,-.55,-.28,.62,.5,-.12];
/* A capa cai aberta, murcha e vira um monte de pano. k: 0 no alto, 1 no chão. */
function capa(t,x,y,k,onda){
 const larg=mist(17,25,k),alto=mist(24,7,k),C=['#4a0d1b','#6d1426','#98202f','#bb3038'];
 t.peca('#000000',q=>{for(let i=-R(larg);i<=R(larg);i++){
  const u=i/larg,topo=y-alto*(1-u*u*(.35+.55*k))+sin(i*.55+onda)*(1.2+k*1.4),base=min(CHAO,y+2+sin(i*.42+onda*1.3)*(1-k)*2.6);
  for(let j=R(topo);j<=R(base);j++){const d=sin(i*.62+j*.13+onda*.7)+.35*(1-(j-topo)/max(1,base-topo));q.ponto(x+i,j,C[d>.75?3:d>.1?2:d>-.55?1:0])}
 }});
}
/* Onde cada peça cai: [começa, dura, x, altura do chão, giro final, quique, sobe]. */
const CAI={
 pernaE:[1.42,.24,-15,3,-1.5,2,0],pernaD:[1.42,.26,14,3,1.52,2,0],bacia:[1.44,.24,-1,4,.25,2,0],torax:[1.47,.3,3,10,.42,4,0],
 bracoE:[1.44,.4,-24,4,-2,4,4],bracoD:[1.46,.42,23,4,1.75,4,5],golaE:[1.46,.34,-10,5,-.6,2,0],golaD:[1.46,.36,11,5,.7,2,0],
};
function quadro(t){
 const q=nova(),solto=t>=1.42;
 sombra(q,CX,solto?mist(17,33,faixa(t,1.45,1.8)):17);
 if(t<.3){
  const d=t<.05?0:R(sin(t*70)*1.6*(1-t/.3));
  q.colar(t<.09?tinge(PARADO,c=>c[0]+c[1]+c[2]<40?c:[255,255,255,255]):PARADO,DX+d,DY);return q;
 }
 if(t<1.08){
  // A chama sobe do chão, dança e engasga: some de cima para baixo.
  const pega=faixa(t,.3,.44),falha=faixa(t,.66,1),limite=mist(0,56,suave(pega))*(1-falha*falha)*(falha>0?.86+.14*Math.sign(sin(t*52)):1);
  const treme=t>.44&&t<.7?R(sin(t*60)*.8):0;
  q.colar(tinge(CHAMA,(c,x,y)=>verde(c)?(53-y+(sorte(x,R(t*12.5))-.5)*9<limite?c:null):c),DX+treme,DY);
  if(falha>.15)for(const [x,s] of [[-14,1],[12,4],[2,8]])fumaca(q,CX+x,CHAO-22,faixa(t,.72+s*.012,1.08+s*.02),{n:4,alto:26,larg:4,s,raio:2.6,cores:['#7fae86','#4d6f5a','#2f4639']});
  return q;
 }
 const olho=t<2.35?1:t<2.72?(sin(t*61)>-.1?.75:.15)*(1-faixa(t,2.5,2.72)*.6):0,apaga=c=>OLHO(c)?[max(26,c[0]*olho),c[1]*olho,c[2]*olho,255]:c;
 fumaca(q,CX-6,CHAO-34,faixa(t,1.08,1.5),{n:3,alto:22,larg:4,s:3,raio:2.4,cores:['#7fae86','#4d6f5a','#2f4639']});
 // A espada escapa primeiro e finca no chão.
 const e=voo(t,{t0:1.16,dur:.42,x0:PARTES.espada.x+DX,y0:PARTES.espada.y+DY,x1:CX-33,y1:CHAO-7,alto:7,a0:0,a1:-2.42}),treme=e.bateu?sin((t-1.58)*46)*.14*max(0,1-(t-1.58)/.4):0;
 const espada=()=>{poe(q,PARTES.espada,e.x,e.y,e.parado?0:e.ang+treme);if(e.bateu){for(let y=CHAO+1;y<CHAO+8;y++)for(let x=CX-44;x<CX-22;x++){const i=(y*q.w+x)*4;if(q.d[i]+q.d[i+1]+q.d[i+2]>60||q.d[i+3]===255)q.d[i+3]=0}for(const [x,c] of [[-5,'#5c5148'],[-3,'#8d7f70'],[-2,'#3a312c'],[2,'#3a312c'],[3,'#8d7f70'],[5,'#5c5148']])q.ponto(CX-32+x,CHAO-(x&1),c)}};
 if(!solto){
  // Cada osso bate num ritmo: ele chacoalha inteiro.
  const f=faixa(t,1.12,1.36)*1.5;espada();
  for(const n of ['panoE','panoD','golaE','golaD','bracoE','bracoD','pernaE','pernaD','bacia','torax','resto','cranio','coroa']){const p=PARTES[n];if(!p)continue;const i=n.length+n.charCodeAt(0);poe(q,p,p.x+DX+R(sin(t*63+i)*f*.8),p.y+DY+R(sin(t*71+i*2)*f*.7),0,{contorno:null,mexe:apaga})}
  return q;
 }
 espada();
 const pano=faixa(t,1.44,2.3),desce=suave(pano);
 poeira(q,CX,faixa(t,1.62,2.15),30);
 capa(q,CX-3+R(sin(pano*7)*6*(1-pano)),mist(CHAO-14,CHAO,desce),desce,t<2.35?t*9:21);
 for(const n in CAI){const [t0,dur,x,y,a1,quica,alto]=CAI[n],p=PARTES[n],v=voo(t,{t0,dur,x0:p.x+DX,y0:p.y+DY,x1:CX+x,y1:CHAO-y,alto,quica,a1});poe(q,p,v.x,v.y,v.ang)}
 OSSOS.forEach((p,i)=>{const l=i%2?1:-1,v=voo(t,{t0:1.46+i*.02,dur:.46+sorte(i)*.16,x0:CX+l*4,y0:CHAO-24,x1:CX+l*(10+sorte(i,2)*24),y1:CHAO-[2,4,3,4,4,2][i],alto:9+sorte(i,4)*13,quica:4,a0:i,a1:i+l*(3+sorte(i,6)*3)});if(!v.parado)poe(q,p,v.x,v.y,v.assentou?R(v.ang/PI)*PI+DEITA[i]:v.ang)});
 const c=PARTES.cranio,k=voo(t,{t0:1.5,dur:.36,x0:c.x+DX,y0:c.y+DY,x1:CX-2,y1:CHAO-17,quica:9,rola:-2,a1:-.24});
 poe(q,c,k.x,k.y,k.ang,{mexe:apaga});
 // A coroa salta, dá duas voltas no ar, cai de pé e fica bamboleando como moeda.
 const o=PARTES.coroa,v=voo(t,{t0:1.5,dur:.8,x0:o.x+DX,y0:o.y+DY,x1:CX+34,y1:CHAO-7,alto:20,quica:4,a1:PI*4}),b=max(0,1-(t-2.36)/.42);
 poe(q,o,v.x,v.y-(v.assentou?Math.abs(sin(t*24))*b*1.5:0),v.assentou?sin(t*24)*.3*b:v.ang);
 brilho(q,CX+34,CHAO-10,faixa(t,2.8,3.05));
 return q;
}
module.exports={quadro,dura:3.12};
