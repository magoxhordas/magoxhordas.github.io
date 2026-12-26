/* Brutamontes. Com a última força ele ergue a pedra para acabar com a luta, e ela escorrega:
   cai na própria cabeça. Fica vesgo, cambaleia e tomba de costas. */
const Q=require('./quedas.cjs'),{sin,cos,PI,round:R,max,min,abs:A,floor:F}=Math;
const {CX,CHAO,sorte,faixa,suave,mist,nova,abre,tinge,corta,pedaco,poe,voo,poeira,faiscas,sombra}=Q;
const P='assets/bosses/orc/',DX=CX-33,DY=CHAO-53,ler=n=>abre(P+n+'.png'),PARADO=ler('idle_south'),PEGA=[ler('rock_south_1'),ler('rock_south_7'),ler('rock_south_2')],ERGUE=ler('atk_south_2');
/* A pedra sozinha: sai do quadro em que ela está aos pés dele. */
const PEDRA=(()=>{const q=nova(24,22),C=['#23212f','#3c3a49','#575565','#7d8390','#a7b0b6'];q.peca('#04040c',t=>{t.bola(12,11,9.4,8.4,C.slice(0,4),{claro:-.02});for(const [x,y,w] of [[7,5,4],[9,4,3],[14,8,3],[6,8,2]])t.caixa(x,y,w,1,C[4]);for(const [x,y,u,v] of [[10,12,14,14],[14,14,17,12],[8,15,11,17]])t.linha(x,y,u,v,C[0])});return pedaco(q)})();
/* O corpo de braços para cima: tronco e pernas do parado, com os braços refeitos por cima da cabeça. */
const SEM=corta(PARADO,{bracoE:[[12,34,21,49]],bracoD:[[44,34,53,49]],cabeca:[[22,10,43,22],[24,23,41,32]],ombroE:[[13,22,26,33]],ombroD:[[40,22,52,33]]});
const CORPO=pedaco(PARADO),MEIO=(()=>{const t=new Q.Tela(64,64);for(const n of ['resto'])t.colar(SEM[n].q,R(SEM[n].x-(SEM[n].w-1)/2),R(SEM[n].y-(SEM[n].h-1)/2));return pedaco(t)})();
const VERDE=['#1f2413','#3a4020','#5f6427','#868a35','#aeb04c'];
/* Olhos: 'x' bate forte, 'o' vesgo girando. (x,y) é o meio do rosto. */
function olhos(q,x,y,tipo,t){
 for(const l of [-1,1]){const X=R(x+l*3.6),Y=R(y);q.caixa(X-1,Y-1,3,3,'#1a1d10');
  if(tipo==='x'){for(const [a,b] of [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]])q.ponto(X+a,Y+b,'#f3f0dc')}
  else{q.caixa(X-1,Y-1,3,3,'#f3f0dc');const a=t*13*l+(l>0?PI:0);q.ponto(X+R(cos(a)),Y+R(sin(a)),'#c0281e')}}
}
/* Estrelas da pancada: dão a volta na cabeça, por trás e pela frente. */
function estrelas(q,x,y,t,frente,k=1){for(let i=0;i<4;i++){const a=t*5.4+i*PI/2,s=sin(a);if(s>0!==frente)continue;const X=R(x+cos(a)*14*k),Y=R(y+s*3.6);for(const [u,v,c] of [[0,0,'#ffffff'],[1,0,'#ffe27a'],[-1,0,'#ffe27a'],[0,1,'#ffc23a'],[0,-1,'#ffe27a']])q.ponto(X+u,Y+v,c);if(i%2===0)for(const [u,v] of [[2,0],[-2,0],[0,2],[0,-2]])q.ponto(X+u,Y+v,'#ffb02a')}}
/* Um braço para cima, do ombro até a mão, com a manopla. */
function braco(q,x,y,u,v){q.peca('#04040c',t=>{const mx=(x+u)/2+(u<x?-3:3),my=(y+v)/2+1;t.tubo([[x,y,3],[mx,my,2.8],[u,v,2.6]],VERDE);t.tubo([[mx,my,3.4],[mist(mx,u,.6),mist(my,v,.6),3.2]],['#3b3a4c','#5d5e70','#8b949c','#c3d0d4']);t.bola(u,v,3,2.6,VERDE)})}
const BATE=1.12;
function quadro(t){
 const q=nova();
 if(t<.28){sombra(q,CX,20);const d=t<.05?0:R(sin(t*70)*1.6*(1-t/.28));q.colar(t<.09?tinge(PARADO,c=>c[0]+c[1]+c[2]<40?c:[255,255,255,255]):PARADO,DX+d,DY);return q}
 if(t<.62){sombra(q,CX,20);const p=t<.38?0:t<.52?1:2;q.colar(PEGA[p],DX+(p===2?R(sin(t*90)*.7):0),DY);return q}
 if(t<BATE+.1){
  // Pedra no alto: os joelhos tremem e ela começa a escapar para trás.
  const k=suave(faixa(t,.62,.74)),treme=R(sin(t*75)*faixa(t,.7,1)*1.3),cai=faixa(t,1,BATE),bate=t>=BATE,agacha=(t>.74?R(A(sin(t*17))*1.6):0)+(bate?4:0);
  const topo=CHAO-43+agacha,py=bate?topo-6:mist(CHAO-44,CHAO-62,k)+cai*cai*13,px=CX+treme+sin(t*9)*2*(1-cai);sombra(q,CX,20);
  poe(q,SEM.pernaE||MEIO,CX+MEIO.x-33+treme,MEIO.y+DY,0,{contorno:null});
  const mao=bate?topo+4:py+7;braco(q,CX-13+treme,CHAO-26+agacha,px-10-(bate?6:0),mao);braco(q,CX+13+treme,CHAO-26+agacha,px+10+(bate?6:0),mao);
  for(const n of ['ombroE','ombroD','cabeca'])poe(q,SEM[n],CX+SEM[n].x-33+treme,SEM[n].y+DY+agacha+(bate&&n==='cabeca'?2:0),0,{contorno:null,fy:bate&&n==='cabeca'?.8:1});
  poe(q,PEDRA,px,py,sin(t*9)*.12);
  if(bate){olhos(q,CX+treme,CHAO-28+agacha,'x',t);faiscas(q,CX,topo-2,faixa(t,BATE,BATE+.3),{n:12,raio:24,cores:['#ffffff','#ffe27a','#ffb02a','#c0541c'],s:3})}
  return q;
 }
 // A pedra quica na cabeça e rola para longe.
 const v=voo(t,{t0:BATE+.1,dur:.46,x0:CX,y0:CHAO-46,x1:CX-30,y1:CHAO-8,alto:12,quica:5,rola:-9,a1:-4.4}),pedra=()=>{poe(q,PEDRA,v.x,v.y,v.ang);if(v.bateu)poeira(q,CX-30,faixa(t,1.68,2.05),12,undefined,{s:4})};
 if(t<2.04){
  // Vesgo: pende para um lado, para o outro, e o terceiro passo não vem.
  const s=t-BATE-.1,a=sin(s*6.2)*mist(.1,.24,faixa(s,0,.7)),X=CX+sin(s*6.2)*4;sombra(q,CX,20);pedra();
  const c=cos(a),n=sin(a),cx=X,cy=CHAO-1,gira=(x,y)=>[cx+(x-33)*c-(y-53)*n,cy+(x-33)*n+(y-53)*c],[bx,by]=gira(CORPO.x,CORPO.y),[ox,oy]=gira(33,23.5),[ex,ey]=gira(33,9);
  estrelas(q,ex,ey,t,false);poe(q,CORPO,bx,by,a,{contorno:'#04040c'});olhos(q,ox,oy,'o',t);estrelas(q,ex,ey,t,true);return q;
 }
 // Tomba duro para o lado, quica na barriga e fica.
 const k=faixa(t,2.04,2.34)**2.1,bate=t>2.34,b=bate?A(sin(faixa(t,2.34,2.66)*PI*2))*5*(1-faixa(t,2.34,2.66)):0,a=mist(.05,PI/2,k),c=cos(a),n=sin(a),px=CX-6,py=CHAO-1-b-k*12,X=px+(CORPO.x-33)*c-(CORPO.y-53)*n,Y=py+(CORPO.x-33)*n+(CORPO.y-53)*c;
 sombra(q,CX+k*15,mist(20,28,k),mist(3,5,k),CHAO+mist(1,4,k));poeira(q,CX+18,faixa(t,2.32,2.86),32,undefined,{forca:1.25});pedra();
 poe(q,CORPO,X,Y,a,{contorno:'#04040c'});
 const ox=px+29.5*n,oy=py-29.5*c;
 // Deitado, os olhos ficam um em cima do outro.
 for(const l of [-1,1]){const ex=R(ox+l*3.6*c),ey=R(oy+l*3.6*n);q.caixa(ex-1,ey-1,3,3,'#1a1d10');for(const [u,w] of [[-1,-1],[1,-1],[0,0],[-1,1],[1,1]])q.ponto(ex+u,ey+w,'#f3f0dc')}
 if(bate){const lx=R(px+22*n),ly=R(py);if(t>2.42){q.caixa(lx-1,ly+2,4,4,'#04040c');q.caixa(lx,ly+2,2,3,'#d8657f');q.ponto(lx,ly+4,'#f59a93')}estrelas(q,px+36,py-9,t,true,.75);estrelas(q,px+36,py-9,t,false,.75)}
 return q;
}
module.exports={quadro,dura:3.05};
