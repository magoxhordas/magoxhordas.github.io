/* Despedida das cinco criaturas do Modo Chefão. Nenhuma morre: cada uma volta para o próprio elemento. */
const Q=require('./quedas.cjs'),{sin,cos,PI,round:R,max,min,abs:A,floor:F,hypot}=Math;
const {CX,CHAO,sorte,faixa,suave,mist,nova,abre,cada,tinge,pedaco,corta,poe,voo,poeira,fumaca,faiscas,brilho,sombra,hexa}=Q;
const DX=CX-56,DY=CHAO-94,branco=q=>tinge(q,c=>c[0]+c[1]+c[2]<90?c:[255,255,255,255]);
const folha=id=>{const a=abre('assets/pets/reforged/'+id+'-wild.png');return {dor:l(a,5),tonta:l(a,6)}},l=(a,j)=>Array.from({length:8},(_,i)=>a.recorte(i*112,j*112,112,112));
const F_=Object.fromEntries(['ignis','zefiro','aurora','umbra','aegis'].map(n=>[n,folha(n)]));
/* O começo é igual para todas: o clarão do golpe e o tranco. */
function susto(q,f,t,larg=22,dy=0){sombra(q,CX,larg);const d=t<.05?0:R(sin(t*68)*1.6*(1-t/.26));q.colar(t<.08?branco(f.dor[0]):f.dor[min(7,F(t*26))],DX+d,DY+dy)}

/* Ignis: o fogo toma o corpo de baixo para cima e sobe em brasa. A chama do rabo fica por último, pula duas vezes e some. */
const BRASA=['#fff3b0','#ffc23a','#ff7a1e','#d8361a','#6e1a1c'];
function ignis(t){
 const q=nova(),f=F_.ignis;if(t<.26){susto(q,f,t);return q}
 const k=max(0,(t-.72)/.86),b=f.tonta[min(7,F(faixa(t,.26,.8)*7.9))],m=b.limites();sombra(q,CX,mist(22,0,min(1,k*.9)));
 cada(b,(x,y,c)=>{
  const s=k*1.45-(m.b-y)/(m.b-m.t)*.72-sorte(x>>1,y>>1)*.28-A(x-50)/400,X=x+DX,Y=y+DY;
  if(s<=0){q.ponto(X,Y,c);return}if(s<.09){q.ponto(X,Y,BRASA[s<.03?2:s<.06?1:0]);return}
  if((x*3+y)%5||s>.8)return;const u=(s-.09)/.71,g=u*5+x*.12;q.ponto(X+sin(g)*(4+u*16),Y-u*u*58-u*10,BRASA[min(4,F(u*5))]);
 });
 // A chama do rabo.
 if(t>1.2){const v=voo(t,{t0:1.34,dur:.3,x0:DX+17,y0:DY+54,x1:CX-20,y1:CHAO+1,alto:12,quica:9,rola:6}),fim=faixa(t,2.28,2.42),h=R(13*(1-fim)*(v.bateu&&!v.assentou?1.15:1));
  if(v.k>.5)sombra(q,v.x,R(6*(1-fim)),1);if(fim<1)q.peca('#4a0f14',c=>{for(let j=0;j<h;j++){const u=j/h,w=(u<.35?3.4+u*3:4.6*(1-(u-.35)/.65))*(1-fim*.4),dx=sin(t*18+u*4)*u*2.4;for(let i=-w;i<=w;i++)c.ponto(v.x+dx+i,v.y-j,BRASA[A(i)<w*.35&&u<.6?0:A(i)<w*.7?1:2])}});
  if(t>2.34)fumaca(q,v.x,CHAO-4,faixa(t,2.34,2.9),{n:5,alto:28,larg:5,raio:3,s:3})}
 return q;
}
/* Zéfiro: perde o vento, rodopia para baixo e vira um redemoinho de penas. A última desce balançando. */
const VENTO=['#eafcff','#9fe4ff','#4fb0ee','#2a66b8','#173a78'];
function pena(q,x,y,a,n=6,c=1){const u=cos(a),v=sin(a);for(let i=-n;i<=n;i++){const w=(1-(i/(n+1))**2)*2.1;for(let j=-w;j<=w;j++)q.ponto(x+u*i-v*j,y+v*i+u*j,VENTO[A(j)<.6?0:j<0?c:c+1])}q.linha(x+u*n,y+v*n,x+u*(n+3),y+v*(n+3),VENTO[3])}
function zefiro(t){
 const q=nova(),f=F_.zefiro,alto=-9;if(t<.26){susto(q,f,t,18,alto);return q}
 const k=faixa(t,.3,1.12),y=CHAO-56+alto+(k<.35?-sin(k/.35*PI)*13:0)+suave(faixa(k,.35,1))*46,a=(k**1.5)*PI*4,s=faixa(t,1.02,1.2),p=pedaco(f.tonta[F(t*14)%4+4]);
 sombra(q,CX,mist(16,20,k));
 if(s<1)poe(q,p,CX+sin(k*9)*7,y,a,{contorno:null,fx:mist(1,.45,s),fy:mist(1,.45,s)});
 if(t>.3&&t<1.12)for(let i=0;i<14;i++){const u=(t*2.2+i*.31)%1,r=20+u*20,g=t*9+i*2.1;q.linha(CX+cos(g)*r,y+sin(g)*r*.7,CX+cos(g+.28)*r,y+sin(g+.28)*r*.7,VENTO[1+i%2])}
 const g=faixa(t,1.08,2.1);
 if(g>0&&g<1){poeira(q,CX,faixa(t,1.08,1.5),30,VENTO.slice(0,3));
  for(const frente of [false,true])for(let i=0;i<20;i++){const an=t*(11-i%3)+i*1.7,z=(g*1.25+sorte(i)*.5)%1.2,r=(7+z*30)*(1-suave(faixa(g,.62,1))*.2)+g*g*24;if(sin(an)>0!==frente||g>.55+sorte(i,4)*.45)continue;pena(q,CX+cos(an)*r,CHAO-6-z*72+sin(an)*r*.24,an+PI/2+.4,3+i%3,1+i%2)}
  if(g<.75)for(let j=0;j<62;j+=3){const r=6+j*.42,h=t*16+j*.16;for(let i=0;i<5;i++)q.ponto(CX+cos(h+i*.2)*r,CHAO-2-j+sin(h+i*.2)*r*.2,VENTO[i<2?0:2])}}
 // A última pena cai em ziguezague.
 if(t>1.5){const u=faixa(t,1.5,2.5),b=sin(u*13)*(1-u);pena(q,CX+6+b*17,mist(CHAO-78,CHAO-2,u**.9),b*.9+(1-u)*.2,8,1)}
 return q;
}
/* Aurora: deita, o corpo se acende e sobe ao céu em fitas de luz. */
const LUZ=[['#eafff6','#8ff5cf','#3cc9a4'],['#eef6ff','#9fd0ff','#5a8ef0'],['#fdeeff','#e2a6ff','#a863e8']];
function aurora(t){
 const q=nova(),f=F_.aurora;if(t<.26){susto(q,f,t);return q}
 const b=f.tonta[min(7,F(faixa(t,.26,.66)*7.9))],m=b.limites(),k=max(0,(t-.82)/.95),acende=faixa(t,.55,.95);sombra(q,CX,mist(22,6,min(1,k)));
 // Fitas: cada uma ondula em seu passo e se abre para cima.
 const sobe=faixa(t,.9,1.6),some=faixa(t,1.9,2.4);
 if(sobe>0)for(let n=0;n<3;n++){const cs=LUZ[n].map(hexa);for(let x=-46;x<=46;x++){
  const X=CX+x,base=CHAO-34-n*17-sin(x*.07+t*2.6+n*2)*7-sobe*18,h=(20+9*sin(x*.13+n*1.7+t*3))*sobe,borda=1-(A(x)/47)**2;if(sobe*47<A(x))continue;
  for(let j=0;j<h;j++){const u=j/h,al=(1-u)*borda*(1-some)*sobe;if(al<.12||(u>.45&&(X+R(base-j)&1)))continue;q.ponto(X,base-j,[...cs[u<.12?0:u<.4?1:2],R(235*min(1,al*1.25))])}}}
 cada(b,(x,y,c)=>{
  const s=k*1.5-(y-m.t)/(m.b-m.t)*.6-sorte(x>>1,(y>>1)+5)*.36,X=x+DX,Y=y+DY,L=LUZ[(x>>3)%3];
  if(s<=0){const v=acende*(.35+.35*sin(t*22+y*.3));q.ponto(X,Y,[...c.slice(0,3).map(n=>R(mist(n,255,v))),255]);return}
  if(s<.08){q.ponto(X,Y,L[0]);return}if((x+y*2)%4||s>.85)return;const u=(s-.08)/.77;q.ponto(X+sin(u*4+x*.1)*6*u,Y-u*62,L[min(2,F(u*3))]);
 });
 for(let i=0;i<7;i++)brilho(q,CX-42+sorte(i,2)*84,CHAO-104+sorte(i,3)*66,faixa(t,1.35+i*.1,1.85+i*.1),['#ffffff',LUZ[i%3][1]]);
 return q;
}
/* Umbra: a sombra abre debaixo dela e ela afunda. As três luzes do rabo apagam uma a uma; os olhos piscam lá do fundo. */
const TREVA=['#07030f','#170a2c','#33155a','#6a2fb0','#c56bff'];
function umbra(t){
 const q=nova(),f=F_.umbra;if(t<.26){susto(q,f,t);return q}
 const abre_=suave(faixa(t,.3,.62)),fecha=suave(faixa(t,2.12,2.38)),r=44*abre_*(1-fecha),k=faixa(t,.66,1.5),desce=R(suave(k)*92),Y0=CHAO+1;
 const rj=R(11*Math.sqrt(1-fecha)*abre_);if(r>1)for(let j=-rj;j<=rj;j++){const w=r*Math.sqrt(max(0,1-(j/(rj+.5))**2))+(r>4?sin(j*1.9+t*9)*2.4:0);for(let i=-w;i<=w;i++)q.ponto(CX+i,Y0+j,A(i)>w-2.5?TREVA[3]:A(i)>w-6?TREVA[2]:((R(i)+j)&3)===0?TREVA[1]:TREVA[0])}
 if(k<1){const b=f.tonta[min(7,F(faixa(t,.3,.7)*7.9))],dx=R(sin(t*24)*1.2*k);cada(b,(x,y,c)=>{const Y=y+DY+desce;if(Y>Y0+2)return;const perto=Y>Y0-7;q.ponto(x+DX+dx+(perto?sin(Y+t*20)*1.4:0),Y,perto&&sorte(x,y)<.5?TREVA[2]:c)})}
 // Anéis correndo na poça enquanto ela afunda.
 if(k>0&&fecha<1)for(let n=0;n<2;n++){const u=(t*1.5+n*.5)%1,w=r*u*.9;for(let i=0;i<40;i++){const a=i/40*PI*2;if((i+n)%3)q.ponto(CX+cos(a)*w,Y0+cos(0)*sin(a)*w*.24,TREVA[u<.6?3:2])}}
 // As três luzes: flutuam onde estavam as pontas dos rabos.
 [[10,73],[23,44],[44,28]].forEach(([x,y],i)=>{const n=faixa(t,.95+i*.05,1.2),fim=1.55+i*.17;if(n<=0||t>fim+.14)return;const X=DX+x+n*(CX-DX-x+(i-1)*20)*.7,Y=mist(DY+y+min(desce,20),CHAO-24-i*5,n)+sin(t*7+i*2)*2;if(t<fim){q.bola(X,Y,3.6,3.6,(a,b,nx,ny)=>['#ffffff','#f3b8ff','#c56bff','#7a2fc4'][min(3,F(hypot(nx+.3,ny+.3)*2.6))])}else faiscas(q,X,Y,(t-fim)/.14,{n:6,raio:9,cores:['#ffffff','#f3b8ff','#c56bff'],s:i})});
 // Os olhos, já dentro da poça.
 const pisca=t>1.66&&t<2.14&&!(t>1.86&&t<1.93);if(pisca)for(const l of [-1,1]){const h=t<1.72||t>2.08?1:3;q.caixa(CX+l*7-2,Y0-R(h/2),5,h,'#7fe6ff');q.caixa(CX+l*7-1,Y0-R(h/2),3,1,'#ffffff')}
 return q;
}
/* Égide: ergue o peito e vira estátua de ouro, das patas ao halo. Só a ponta do rabo não aguenta e cai. */
const OURO=['#2a1608','#7a4312','#c27d1c','#f0b93a','#ffe58a','#fffbe0'].map(c=>[...hexa(c),255]);
const RABO=corta(F_.aegis.dor[1],{ponta:[[8,0,34,41]]});
function aegis(t){
 const q=nova(),f=F_.aegis;if(t<.26){susto(q,f,t);return q}
 sombra(q,CX,23);const k=faixa(t,.42,1.2),b=f.dor[1],m=b.limites(),treme=t<1.2?R(sin(t*60)*.8*(1-k)):0,y0=mist(m.b+2,m.t-6,k),onda=faixa(t,1.42,1.78);
 const pinta=(p,dx,dy,ang=0,x,y)=>{const o=tinge(p.q||p,(c,X,Y)=>{
   const yy=(p.q?p.y-(p.h-1)/2:0)+Y,xx=(p.q?p.x-(p.w-1)/2:0)+X;if(yy<y0)return c;if(yy<y0+2.5)return [255,255,255,255];
   const l=(c[0]*.35+c[1]*.5+c[2]*.15)/255;let n=l<.09?0:min(5,1+F(l*5.4+(((xx+yy)&1)?.18:-.18)));const w=(xx+yy*.7)-mist(m.l-20,m.r+70,onda);if(onda>0&&onda<1&&w>-9&&w<0&&l>=.09)n=5;return OURO[n]});
  if(p.q)poe(q,{...p,q:o},x,y,ang,{contorno:null});else q.colar(o,dx,dy)};
 const caiu=t>1.86;
 if(!caiu)pinta(b,DX+treme,DY);
 else{const r=RABO.resto;pinta(r,0,0,0,r.x+DX,r.y+DY);const p=RABO.ponta,v=voo(t,{t0:1.86,dur:.3,x0:p.x+DX,y0:p.y+DY,x1:p.x+DX-10,y1:CHAO-4,alto:2,quica:8,rola:-9,a1:-PI*.55});poeira(q,p.x+DX-10,faixa(t,2.14,2.4),9,undefined,{forca:.7});pinta(p,0,0,v.ang,v.x,v.y)}
 if(t>1.78&&t<1.9)faiscas(q,RABO.ponta.x+DX+4,RABO.ponta.y+DY+8,(t-1.78)/.12,{n:6,raio:9,cores:['#ffffff','#ffe58a','#c27d1c'],s:2});
 for(const [x,y,a] of [[74,28,1.3],[60,62,1.5],[92,58,1.62]])brilho(q,DX+x,DY+y,faixa(t,a,a+.34));
 brilho(q,DX+80,DY+34,faixa(t,2.3,2.62));return q;
}
const cena=(quadro,dura)=>({quadro,dura});
module.exports={ignis:cena(ignis,2.8),zefiro:cena(zefiro,2.6),aurora:cena(aurora,2.5),umbra:cena(umbra,2.46),aegis:cena(aegis,2.7)};
