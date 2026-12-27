/* Caranguejo de Casco: mora na popa de um galeão, e a pinça grande serve de escudo.
   Quadro de 104 com o pé na linha 84: a folga em volta é para os cacos do casco na queda. */
const {Tela,TRAMA}=require('./escultor.cjs'),{desaba,mist,u01,suave}=require('./boneco.cjs'),{chave}=require('./piratas.cjs');
const {sin,cos,PI,round:R,max,min,abs}=Math;
const TINTA='#130f1c',W=104,PG=84,CX=52;
const tr=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)],grampo=(v,n)=>max(0,min(n,v));
/* Curva do golpe em 6 quadros: arma, estoura e volta. */
const golpe=h=>h==null?0:[-.55,-1,.7,1,.75,.25][h];
const CG={
 casca:['#1c0610','#470d1d','#861d2a','#c53a30','#f2693b','#ffa861','#ffe3ad'],
 tabua:['#120a10','#2a1518','#4d2a20','#77462b','#a56a3a','#cf9651','#f2c981'],
 bronze:['#3d210f','#7d4b1a','#c48a2d','#f5c95b','#fff3b8'],
 osso:['#7d7668','#c9c0a4','#fff8df'],alga:['#0c2c2a','#1c5a45','#3f9560','#8fd98a'],ferro:['#171c29','#343d50','#667389','#a9b7c9']
};
/* Casca com bolinhas claras e borda quente, como a de um caranguejo cozido no convés. */
const couraca=(claro=0)=>(x,y,nx,ny)=>{const nz=Math.sqrt(max(0,1-nx*nx-ny*ny)),v=.3+(-nx*.5-ny*.72+nz*.42)*.5+claro+tr(x,y)*.1,pinta=(R(x)*7+R(y)*13)%23===0?1:0;return CG.casca[grampo(Math.floor(v*6.2)+pinta,6)]};
function pincaGrande(t,x,y,ang,esc,abre,s=1){
 const L=(u,v,r)=>[x+(u*cos(ang)-v*s*sin(ang))*esc,y+(u*sin(ang)+v*s*cos(ang))*esc,...(r==null?[]:[r*esc])];
 const ab=abre*.5,g=(u,v)=>{const a=u-7,b=v-3;return [7+a*cos(ab)-b*sin(ab),3+a*sin(ab)+b*cos(ab)]};
 t.peca(TINTA,q=>q.tubo([L(-5,1,2.6),L(1,0,3)],couraca(-.12)));
 // Dedo móvel atrás, palma e dedo fixo na frente.
 t.peca(TINTA,q=>q.tubo([L(...g(6,4),3.8),L(...g(12,6.4),3.4),L(...g(17.6,5),2.3),L(...g(21,1.6),.8)],couraca(-.06)));
 t.peca(TINTA,q=>{q.tubo([L(1,0,5),L(6,0,6.4),L(9,-2,5.6)],couraca(.02));q.tubo([L(8,-3,4.6),L(14,-5.2,3.9),L(19.6,-3.6,2.5),L(23,0,.8)],couraca(.06))});
 for(let i=0;i<4;i++){const [a,b]=L(11+i*2.7,-1.4+i*.1);t.ponto(a,b,CG.osso[2]);const [c,d]=L(...g(11+i*2.5,3.4));t.ponto(c,d,CG.osso[1])}
 for(const [u,v] of [[3,-4.6],[7,-6],[12,-7.6],[5,-1]]){const [a,b]=L(u,v);t.ponto(a,b,CG.casca[6])}
}
/* A carapaça é uma popa virada: tábuas curvas, cintas de ferro, quilha e vigia acesa. */
function popa(t,cx,cy,rx,ry,lado=0){
 t.peca(TINTA,q=>{
  q.bola(cx,cy,rx,ry,(x,y,nx,ny)=>{
   const nz=Math.sqrt(max(0,1-nx*nx-ny*ny)),lat=(ny+1.2-nx*nx*.34)*(ry/4.3),n=Math.floor(lat),fresta=lat-n<.26,junta=(R(x-cx)+n*11+60)%17===0;
   let v=.24+(-nx*.46-ny*.6+nz*.46)*.58+tr(x,y)*.1;let k=Math.floor(v*7+(n%2?.55:-.25));if(fresta)k=max(0,min(1,k-2));else if(junta)k=max(0,k-1);else if((R(x)*5+n*9)%13===0)k-=1;
   if(ny>.72)k-=1;return CG.tabua[grampo(k,6)];
  });
 });
 for(const u of [-.52,.5]){ // cintas de ferro com rebites
  for(let i=0;i<=26;i++){const v=-1+i/13,w=Math.sqrt(max(0,1-u*u)),x=cx+(u+(lado?0:u*.14*(1-v*v)))*rx,y=cy+v*w*ry;if(abs(v)>.97)continue;t.ponto(x,y,CG.ferro[v<-.3?3:v<.3?2:1]);t.ponto(x+1,y,CG.ferro[v<0?1:0]);if(i%5===2)t.ponto(x,y,CG.ferro[3])}
 }
}
function vigia(t,x,y,r=4.2){t.peca(TINTA,q=>{q.bola(x,y,r,r,CG.bronze)});t.bola(x,y,r-1.5,r-1.5,(X,Y)=>Y<y-.5?'#fff0a0':'#ffae35');t.linha(x-r+1.5,y,x+r-1.5,y,'#6d3410');t.linha(x,y-r+1.5,x,y+r-1.5,'#6d3410');for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])t.ponto(x+a*(r-1),y+b*(r-1),CG.bronze[4])}
function cracas(t,l){for(const [x,y,k] of l){t.peca(TINTA,q=>q.bola(x,y,k,k*.86,['#4b5866','#8496a0','#c3d2cf']));t.caixa(R(x-.5),R(y-k*.6),max(1,R(k*.7)),1,'#2c3844');t.ponto(x+1,y+1,'#6b7a86')}}
function alga(t,x,y,h,f){for(let j=0;j<h;j++){const u=x+R(sin(j*.7+f)*1.2);t.ponto(u,y+j,CG.alga[j<2?3:j%3?2:1]);if(j%3===1)t.ponto(u+(j%2?1:-1),y+j,CG.alga[2])}}
/* Mastro partido com vela preta rasgada; "tomba" é o quanto ele já caiu. */
function velinha(t,x,y,f,tomba=0){
 const b=f==null?0:sin(f/6*PI*2)*1.2,ca=cos(tomba),sa=sin(tomba),P=(u,v)=>[x+u*ca-v*sa,y+u*sa+v*ca],l=(...p)=>{const q=[];for(let i=0;i<p.length;i+=2)q.push(...P(p[i],p[i+1]));return q};
 t.peca(TINTA,q=>{q.tubo([[...P(0,3),1.9],[...P(1,-13),1.3]],CG.tabua.slice(2));q.linha(...l(-7,-10,9,-12),CG.tabua[5],1)});
 t.peca(TINTA,q=>q.poli(l(-6,-9,9,-11,10+b,-4,8+b,-1,5+b,-3,2+b,0,-1+b,-3,-4+b,-1,-7+b,-4),(X,Y)=>['#1d1b2c','#2e2c44','#474663','#66668a'][grampo(Math.floor(1.6+sin((X-x)*.55)*.9+(y-6-Y)*.12+tr(X,Y)*.6),3)]));
 const a=1+R(b*.6),d=-7,p=(u,v,c)=>t.ponto(...P(u,v),c);
 for(const [u,v] of [[-1,0],[0,0],[1,0],[2,0],[-1,1],[0,1],[1,1],[2,1],[0,2],[1,2]])p(a+u,d+v,'#e9ecd8');p(a-1,d+1,'#1d1b2c');p(a+2,d+1,'#1d1b2c');p(a-2,d+3,'#c9ccb8');p(a+3,d+3,'#c9ccb8');
}
function amurada(t,x,y,l){t.peca(TINTA,q=>{for(let i=-l;i<=l;i++){const v=y+(i/l)**2*3.2;q.ponto(x+i,v,CG.tabua[6]);q.ponto(x+i,v+1,CG.tabua[4])}for(let i=-l+1;i<l;i+=3){const v=y+(i/l)**2*3.2;q.caixa(R(x+i),R(v+2),1,2,CG.tabua[5])}})}
/* O corpo mole que ninguém vê: só aparece quando a popa arrebenta. */
const MOLE=['#4a1a2c','#8f3f4c','#d07a70','#f4b295','#ffe0c0'];
function rabinho(t,x,y,s,k){t.peca(TINTA,q=>q.tubo([[x,y,6.4],[x+s*7,y-1.6*k,5.4],[x+s*12,y-3.4*k,3.8],[x+s*14.4,y-7*k,2]],(X,Y,nx,ny,d)=>{const v=.36+(-nx*.4-ny*.6)*.5+tr(X,Y)*.1;return MOLE[grampo(Math.floor(v*5)-(d%4<1?1:0),4)]}))}
/* A queda em 10 quadros: leva o tranco, a popa racha e arrebenta, e o bicho sem casa se esparrama nas tábuas. */
const queda=i=>chave([
 [0,{cai:-3,quebra:0,mole:0,mastro:-.12,garra:-1,olho:-1}],
 [1,{cai:-4,quebra:.14,mole:0,mastro:.06,garra:-1.15,olho:-1}],
 [2,{cai:-3,quebra:.28,mole:.1,mastro:.2,garra:-1,olho:-.9}],
 [4,{cai:2,quebra:.52,mole:.5,mastro:.7,garra:-.1,olho:-.4}],
 [5.4,{cai:8,quebra:.68,mole:.95,mastro:1.15,garra:.8,olho:.4}],
 [6.4,{cai:6,quebra:.8,mole:.86,mastro:1.62,garra:1.1,olho:.7}],
 [7.6,{cai:8,quebra:.92,mole:1,mastro:1.4,garra:1,olho:1}],
 [9,{cai:8,quebra:1,mole:1,mastro:1.46,garra:1,olho:1}]],i);
function caranguejo(dir,est,i){
 const t=new Tela(W,W),m=est==='morte'?queda(i):null,X=20-(est==='hit'&&dir==='side'?R(golpe(i)*(golpe(i)<0?2:3)):0),f=est==='walk'?i:null,h=est==='hit'?i:null,res=est==='idle'?i/6*PI*2:0;
 const ph=f==null?res*.5:f/6*PI*2,b=f==null?est==='idle'?R(.5+sin(res)*.5):0:abs(R(sin(ph)*1.4)),g=golpe(h),costas=dir==='north',bate=h==null?0:g,cai=m?m.cai*(dir==='south'?.5:1):0,Y=29-b+R(cai),mo=m?m.mole:0;
 const gd=m?u01(m.garra):0,gs=m?max(0,-m.garra):0,quebra=m?m.quebra:0; // gd: pinça largada no chão · gs: pinça jogada para o alto
 // Perna em três partes: coxa, canela e ponta escura fincada no chão. Mole, ela se abre rente ao convés.
 const perna=(x,y,s,al,fase,frente=0)=>{const k=f==null?0:sin(ph+fase),up=max(0,k)*3+(m&&i<3?[1,3,2][i]*(1+sin(fase*3)):0),jx=x+s*al*(.62+mo*.2),jy=mist(y-5-up*.6,PG-6-frente,mo),px=x+s*(al*(1+mo*.55)+k*2),py=PG-up-frente;
  t.peca(TINTA,q=>{q.tubo([[x,y,2.7],[jx,jy,2.3]],couraca(-.06));q.tubo([[jx,jy,2.2],[(jx+px)/2+s*1.6,(jy+py)/2,1.9],[px,py-2,1]],couraca(.02));q.ponto(px,py,CG.casca[1]);q.ponto(px,py-1,CG.casca[1])});t.ponto(jx,jy-1,CG.casca[6])};
 const olho=(x,y,s,al=7)=>{
  const bal=f==null?0:R(sin(ph+s)*.7),c=m?m.olho:0,mc=u01(c),alt=al-bal+(c<0?-c*2:0),u=mist(x+s*1.7,x+s*7,mc),v=mist(y-alt,y+1.4,mc),r=c<0?3.3:2.7;
  t.peca(TINTA,q=>{q.tubo(mc>.3?[[x,y,1.6],[x+s*3.4,y-4*(1-mc*.5),1.4],[u,v,1.2]]:[[x,y,1.6],[x+s*1.5,y-alt+3,1.3]],couraca(.05))});
  t.peca(TINTA,q=>q.bola(u,v,r,r-.1,(X,Y,nx,ny)=>mc>.6?(ny<-.2?'#a8432f':'#7d2a28'):ny<-.35?'#fffbe0':'#ffd23e'));
  if(mc>.6){t.linha(u-2,v+.6,u+2,v+.6,'#2b0713');return} // pálpebra fechada
  t.caixa(R(u-.4),R(v-1),1,c<0?2:3,'#2b0713');if(c<0)return;
  t.linha(u-3*s*.9,v-2.6,u+3*s*.9,v-2.6,CG.casca[1]);t.ponto(u-s*2,v-1.6,CG.casca[1])};
 const cara=(x,y,rx,ry,atras=false)=>{ // casco da frente, com serrilha e boca de placas
  t.peca(TINTA,q=>{q.bola(x,y,rx,ry,couraca(atras?-.04:.05));for(let i=-3;i<=3;i++)q.poli([x+i*rx*.27-1.8,y-ry*.62+abs(i)*.7,x+i*rx*.3,y-ry-2.4+abs(i)*.9,x+i*rx*.27+1.8,y-ry*.62+abs(i)*.7],CG.casca[abs(i)%2?4:5])});
  if(atras)return;
  t.peca(CG.casca[0],q=>{q.bola(x,y+ry*.44,rx*.46,ry*.42,['#5a1a1c','#a8543a','#e09a62','#ffd9a0'])});
  for(const s of [-1,1]){t.linha(x+s*1.4,y+ry*.2,x+s*2.6,y+ry*.86,CG.casca[0]);t.ponto(x+s*4,y+ry*.62,CG.osso[2])}t.linha(x,y+ry*.24,x,y+ry*.8,CG.casca[0]);
  for(const s of [-1,1])t.linha(x+s*rx*.5,y-ry*.28,x+s*rx*.82,y-ry*.06,CG.casca[6]);
 };
 // Pinça: sobe com o susto e despenca aberta. "chao" é onde ela fica: x, y e ângulo.
 const garra=(x,y,a,esc,abre,s,chao,alto)=>{const k=suave(gd);pincaGrande(t,mist(x+(alto[0]||0)*gs,chao[0],k),mist(y+cai-8*gs,chao[1],k),mist(a+alto[1]*gs,chao[2],k),esc,m?mist(abre+gs*.9,.85,k):abre,s)};
 // O casco sai inteiro ou em cacos: metade cai atrás do bicho, metade na frente.
 const casco=(cx,fn,abre=1.75,corte=.55)=>{
  if(!m||!quebra){fn(t);return ()=>{}}
  const c=new Tela(W,W);fn(c);const o={cx,pe:PG-1,lado:8,abre,salto:15,menor:14},fundo=desaba(c,quebra,{...o,so:q=>q<corte}),frente=desaba(c,quebra,{...o,so:q=>q>=corte});t.colar(fundo);return ()=>t.colar(frente);
 };
 const vela=(x,y,chao,s)=>velinha(t,m&&chao?mist(x,chao[0],u01(quebra*1.2-.2)):x,m&&chao?mist(y,chao[1],suave(u01(quebra*1.5-.4))):y,f??(est==='idle'?i*.5:null),m?m.mastro*s:0);
 if(dir==='side'){
  for(const [i,x] of [24,30,37,43].entries())perna(X+x-mo*5,Y+41,i<2?-1:1,[9,5,6,11][i],i*1.7+PI,1);
  if(!quebra)vela(X+42,Y+13,null,1);
  if(quebra>.2)rabinho(t,X+27,Y+41,1,1-mo*.75);
  const solta=casco(X+40,c=>{popa(c,X+40,Y+30-cai,17,14.5,1);amurada(c,X+42,Y+17.5-cai,9);vigia(c,X+43,Y+30-cai);cracas(c,[[X+30,Y+23-cai,2.2],[X+33.6,Y+20.4-cai,1.7],[X+52,Y+37-cai,2]]);alga(c,X+49,Y+38-cai,7,ph);alga(c,X+35,Y+41-cai,6,ph+2);
   // Beirada da popa, dourada, que prende o bicho no casco.
   c.peca(TINTA,q=>q.tubo([[X+25.4,Y+23-cai,1.6],[X+23.6,Y+33-cai,1.9],[X+27,Y+42-cai,1.6]],CG.bronze))},1.3,.6);
  for(const [i,x] of [22,28,35,42].entries())perna(X+x-mo*6,Y+44,i<2?-1:1,[8,4,5,9][i],i*1.7);
  cara(X+20,Y+39,10,7.4);olho(X+17,Y+33,-1,8);olho(X+22.5,Y+32,.6,7);
  garra(X+18,Y+46-cai,PI-.1,.5,h==null?.5+sin(res)*.12:bate<0?1:0,-1,[X+21,PG-3,PI-.05],[-3,.5]);
  garra(X+15-(h==null?0:max(0,bate)*3),Y+41-cai+(h==null?0:bate<0?bate*6:1),PI+(h==null?.34+sin(res)*.05:bate<0?.34-bate*.61:-.16),.84,h==null?.45+sin(res+1)*.14:bate<0?.45-bate*1.05:0,1,[X+10,PG-5,PI-.06],[-4,.34]);
  solta();if(quebra)vela(X+42,Y+13,[X+44,PG-8],1);
 }else if(costas){
  for(const s of [-1,1])for(let i=0;i<3;i++)perna(X+32+s*(12+i-mo*4),Y+42-i*2,s,12+i*1.6,i*1.9+(s>0?PI:0),[0,3,7][i]);
  for(const s of [-1,1])garra(X+32+s*17,Y+33-cai,-PI/2+s*(.62+sin(res+s)*.05+(h==null?0:-bate*.3)),s<0?.66:.46,.6,s,[X+32+s*17,PG-13,s<0?-PI-.12:.12],[s*2,-s*.3]);
  if(!quebra)vela(X+33,Y+12,null,1);
  if(quebra>.2){cara(X+32,Y+36,13,7.2,true);rabinho(t,X+32,Y+41,1,.9-mo*.7)}
  const solta=casco(X+32,c=>{popa(c,X+32,Y+30-cai,19,16);amurada(c,X+32,Y+16.5-cai,10);
   // Janelas do camarote, varanda e leme.
   const y=R(Y-cai);c.peca(TINTA,q=>{q.caixa(X+24,y+33,17,8,CG.tabua[4]);q.caixa(X+24,y+33,17,1,CG.tabua[6]);for(let i=0;i<4;i++){q.caixa(X+25+i*4,y+35,3,4,'#ffb43c');q.caixa(X+25+i*4,y+35,3,1,'#fff0a0');q.ponto(X+26+i*4,y+37,'#a8571a')}});
   c.peca(TINTA,q=>{q.caixa(X+22,y+41,21,2,CG.bronze[2]);q.caixa(X+22,y+41,21,1,CG.bronze[3])});
   c.peca(TINTA,q=>{q.caixa(X+31,y+43,3,6,CG.tabua[3]);q.caixa(X+31,y+43,1,6,CG.tabua[5])});
   cracas(c,[[X+19,y+25,2.2],[X+22.4,y+21.6,1.7],[X+46,y+36,2]]);alga(c,X+18,y+38,7,ph);alga(c,X+46,y+40,6,ph+2)});
  solta();if(quebra)vela(X+33,Y+12,[X+31,PG-6],1);
 }else{
  for(const s of [-1,1])for(let i=0;i<3;i++)perna(X+32+s*(10+i*1.4-mo*3),Y+41-i*1.5,s,13+i*2-mo*2,i*1.9+(s>0?PI:0),[0,2,6][i]);
  if(!quebra)vela(X+36,Y+11,null,1);
  if(quebra>.2)rabinho(t,X+33,Y+33,1,1-mo*.6);
  const solta=casco(X+33,c=>{popa(c,X+33,Y+27-cai,18.5,15);amurada(c,X+34,Y+14-cai,10);
   vigia(c,X+43,Y+24-cai,3.9);cracas(c,[[X+20,Y+23-cai,2.2],[X+23.4,Y+19.6-cai,1.7],[X+19,Y+27.4-cai,1.6]]);alga(c,X+50,Y+29-cai,8,ph);
   c.peca(TINTA,q=>q.tubo([[X+17,Y+32-cai,1.6],[X+24,Y+36-cai,1.8],[X+32,Y+37.4-cai,1.8],[X+41,Y+36-cai,1.8],[X+49,Y+31-cai,1.6]],CG.bronze))},1.75,.78);
  cara(X+32,Y+43,14,7.6);olho(X+26.5,Y+37,-1,8);olho(X+37.5,Y+37,1,8);
  garra(X+45,Y+46-cai,-.32+sin(res)*.05+(h==null?0:-bate*.35),.56,h==null?.7:bate<0?1.2:.1,1,[X+45,PG-3,.08],[4,-.5]);
  // A grande fecha a frente inteira: é ela que barra os golpes.
  garra(X+20+(h==null?0:max(0,bate)*3),Y+46-cai+(h==null?0:bate<0?-5:3),PI+(h==null?.5+sin(res)*.05:bate<0?1.15:-.35),.98,h==null?.5+sin(res+1)*.12:bate<0?1.6:0,1,[X+17,PG-4,PI-.1],[-5,.55]);
  solta();if(quebra)vela(X+36,Y+11,[X+30,PG-20],1);
 }
 return t;
}
module.exports={N:W,CX,PE:PG,seres:{caranguejo:{desenha:caranguejo,quadros:{idle:6,walk:6,hit:6,morte:10}}}};
