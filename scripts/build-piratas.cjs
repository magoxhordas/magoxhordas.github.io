/* Gera o Caranguejo de Casco em assets/enemies/caranguejo (72×72, pé na linha 62).
   Os outros piratas são articulados: veja build-bonecos.cjs e lib/piratas.cjs.
   Uso: node scripts/build-piratas.cjs [folha-de-conferencia.png] */
const path=require('node:path'),{Tela,folha}=require('./lib/escultor.cjs');
const {sin,cos,PI,round:R,max,min,abs}=Math;
const TINTA='#130f1c';
/* Curva do golpe em 6 quadros: arma, estoura e volta. */
const golpe=h=>h==null?0:[-.55,-1,.7,1,.75,.25][h];
/* ── Caranguejo de casco: mora na popa de um galeão, e a pinça grande serve de escudo.
   É maior que os outros: quadro de 72 e pé na linha 62. ── */
const CG={
 casca:['#1c0610','#470d1d','#861d2a','#c53a30','#f2693b','#ffa861','#ffe3ad'],
 tabua:['#120a10','#2a1518','#4d2a20','#77462b','#a56a3a','#cf9651','#f2c981'],
 bronze:['#3d210f','#7d4b1a','#c48a2d','#f5c95b','#fff3b8'],
 osso:['#7d7668','#c9c0a4','#fff8df'],alga:['#0c2c2a','#1c5a45','#3f9560','#8fd98a'],ferro:['#171c29','#343d50','#667389','#a9b7c9']
};
const TR=require('./lib/escultor.cjs').TRAMA,tr=(x,y)=>TR[(R(y)&3)*4+(R(x)&3)],grampo=(v,n)=>max(0,min(n,v));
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
/* Mastro partido com vela preta rasgada. */
function velinha(t,x,y,f){
 const b=f==null?0:sin(f/6*PI*2)*1.2;
 t.peca(TINTA,q=>{q.tubo([[x,y+3,1.9],[x+1,y-13,1.3]],CG.tabua.slice(2));q.linha(x-7,y-10,x+9,y-12,CG.tabua[5],1)});
 t.peca(TINTA,q=>q.poli([x-6,y-9,x+9,y-11,x+10+b,y-4,x+8+b,y-1,x+5+b,y-3,x+2+b,y,x-1+b,y-3,x-4+b,y-1,x-7+b,y-4],(X,Y)=>['#1d1b2c','#2e2c44','#474663','#66668a'][grampo(Math.floor(1.6+sin((X-x)*.55)*.9+(y-6-Y)*.12+tr(X,Y)*.6),3)]));
 const a=x+1+R(b*.6),d=y-7;t.caixa(a-1,d,4,2,'#e9ecd8');t.caixa(a,d+2,2,1,'#e9ecd8');t.ponto(a-1,d+1,'#1d1b2c');t.ponto(a+2,d+1,'#1d1b2c');t.ponto(a-2,d+3,'#c9ccb8');t.ponto(a+3,d+3,'#c9ccb8');
}
/* Amurada no alto do casco: é o que faz a bola virar convés. */
function amurada(t,x,y,l){t.peca(TINTA,q=>{for(let i=-l;i<=l;i++){const v=y+(i/l)**2*3.2;q.ponto(x+i,v,CG.tabua[6]);q.ponto(x+i,v+1,CG.tabua[4])}for(let i=-l+1;i<l;i+=3){const v=y+(i/l)**2*3.2;q.caixa(R(x+i),R(v+2),1,2,CG.tabua[5])}})}
function caranguejo(dir,f,h){
 const t=new Tela(72,72),PG=62,X=4,Y0=7,ph=f==null?0:f/6*PI*2,b=f==null?0:abs(R(sin(ph)*1.4)),g=golpe(h),costas=dir==='north',bate=h==null?0:g,Y=Y0-b;
 // Perna em três partes: coxa, canela e ponta escura fincada no chão.
 const perna=(x,y,s,al,fase,frente=0)=>{const k=f==null?0:sin(ph+fase),up=max(0,k)*3,jx=x+s*al*.62,jy=y-5-up*.6,px=x+s*(al+k*2),py=PG-up-frente;
  t.peca(TINTA,q=>{q.tubo([[x,y,2.7],[jx,jy,2.3]],couraca(-.06));q.tubo([[jx,jy,2.2],[(jx+px)/2+s*1.6,(jy+py)/2,1.9],[px,py-2,1]],couraca(.02));q.ponto(px,py,CG.casca[1]);q.ponto(px,py-1,CG.casca[1])});t.ponto(jx,jy-1,CG.casca[6])};
 const olho=(x,y,s,al=7)=>{const bal=f==null?0:R(sin(ph+s)*.7);t.peca(TINTA,q=>{q.tubo([[x,y,1.6],[x+s*1.5,y-al+3+bal,1.3]],couraca(.05))});
  const u=x+s*1.7,v=y-al+bal;t.peca(TINTA,q=>q.bola(u,v,2.7,2.6,(X,Y,nx,ny)=>ny<-.35?'#fffbe0':'#ffd23e'));t.caixa(R(u-.4),R(v-1),1,3,'#2b0713');t.linha(u-3*s*.9,v-2.6+(s*0),u+3*s*.9,v-2.6-0,CG.casca[1]);t.ponto(u-s*2,v-1.6,CG.casca[1])};
 const cara=(x,y,rx,ry)=>{ // casco da frente, com serrilha e boca de placas
  t.peca(TINTA,q=>{q.bola(x,y,rx,ry,couraca(.05));for(let i=-3;i<=3;i++)q.poli([x+i*rx*.27-1.8,y-ry*.62+abs(i)*.7,x+i*rx*.3,y-ry-2.4+abs(i)*.9,x+i*rx*.27+1.8,y-ry*.62+abs(i)*.7],CG.casca[abs(i)%2?4:5])});
  t.peca(CG.casca[0],q=>{q.bola(x,y+ry*.44,rx*.46,ry*.42,['#5a1a1c','#a8543a','#e09a62','#ffd9a0'])});
  for(const s of [-1,1]){t.linha(x+s*1.4,y+ry*.2,x+s*2.6,y+ry*.86,CG.casca[0]);t.ponto(x+s*4,y+ry*.62,CG.osso[2])}t.linha(x,y+ry*.24,x,y+ry*.8,CG.casca[0]);
  for(const s of [-1,1])t.linha(x+s*rx*.5,y-ry*.28,x+s*rx*.82,y-ry*.06,CG.casca[6]);
 };
 if(dir==='side'){
  for(const [i,x] of [24,30,37,43].entries())perna(X+x,Y+41,i<2?-1:1,[9,5,6,11][i],i*1.7+PI,1);
  velinha(t,X+42,Y+13,f);popa(t,X+40,Y+30,17,14.5,1);amurada(t,X+42,Y+17.5,9);
  vigia(t,X+43,Y+30);cracas(t,[[X+30,Y+23,2.2],[X+33.6,Y+20.4,1.7],[X+52,Y+37,2]]);alga(t,X+49,Y+38,7,ph);alga(t,X+35,Y+41,6,ph+2);
  // Beirada da popa, dourada, que prende o bicho no casco.
  t.peca(TINTA,q=>q.tubo([[X+25.4,Y+23,1.6],[X+23.6,Y+33,1.9],[X+27,Y+42,1.6]],CG.bronze));
  for(const [i,x] of [22,28,35,42].entries())perna(X+x,Y+44,i<2?-1:1,[8,4,5,9][i],i*1.7);
  cara(X+20,Y+39,10,7.4);olho(X+17,Y+33,-1,8);olho(X+22.5,Y+32,.6,7);
  pincaGrande(t,X+18,Y+46,PI-.1,.5,h==null?.5:bate<0?1:0,-1);
  pincaGrande(t,X+15-(h==null?0:max(0,bate)*3),Y+41+(h==null?0:bate<0?-6:1),PI+(h==null?.34:bate<0?.95:-.16),.84,h==null?.45:bate<0?1.5:0,1);
 }else if(costas){
  for(const s of [-1,1])for(let i=0;i<3;i++)perna(X+32+s*(12+i),Y+42-i*2,s,12+i*1.6,i*1.9+(s>0?PI:0),[0,3,7][i]);
  for(const s of [-1,1])pincaGrande(t,X+32+s*17,Y+33,-PI/2+s*(.62+(h==null?0:-bate*.3)),s<0?.66:.46,.6,s);
  velinha(t,X+33,Y+12,f);popa(t,X+32,Y+30,19,16);amurada(t,X+32,Y+16.5,10);
  // Janelas do camarote, varanda e leme.
  t.peca(TINTA,q=>{q.caixa(X+24,Y+33,17,8,CG.tabua[4]);q.caixa(X+24,Y+33,17,1,CG.tabua[6]);for(let i=0;i<4;i++){q.caixa(X+25+i*4,Y+35,3,4,'#ffb43c');q.caixa(X+25+i*4,Y+35,3,1,'#fff0a0');q.ponto(X+26+i*4,Y+37,'#a8571a')}});
  t.peca(TINTA,q=>{q.caixa(X+22,Y+41,21,2,CG.bronze[2]);q.caixa(X+22,Y+41,21,1,CG.bronze[3])});
  t.peca(TINTA,q=>{q.caixa(X+31,Y+43,3,6,CG.tabua[3]);q.caixa(X+31,Y+43,1,6,CG.tabua[5])});
  cracas(t,[[X+19,Y+25,2.2],[X+22.4,Y+21.6,1.7],[X+46,Y+36,2]]);alga(t,X+18,Y+38,7,ph);alga(t,X+46,Y+40,6,ph+2);
 }else{
  for(const s of [-1,1])for(let i=0;i<3;i++)perna(X+32+s*(10+i*1.4),Y+41-i*1.5,s,13+i*2,i*1.9+(s>0?PI:0),[0,2,6][i]);
  velinha(t,X+36,Y+11,f);popa(t,X+33,Y+27,18.5,15);amurada(t,X+34,Y+14,10);
  vigia(t,X+43,Y+24,3.9);cracas(t,[[X+20,Y+23,2.2],[X+23.4,Y+19.6,1.7],[X+19,Y+27.4,1.6]]);alga(t,X+50,Y+29,8,ph);
  t.peca(TINTA,q=>q.tubo([[X+17,Y+32,1.6],[X+24,Y+36,1.8],[X+32,Y+37.4,1.8],[X+41,Y+36,1.8],[X+49,Y+31,1.6]],CG.bronze));
  cara(X+32,Y+43,14,7.6);olho(X+26.5,Y+37,-1,8);olho(X+37.5,Y+37,1,8);
  pincaGrande(t,X+45,Y+46,-.32+(h==null?0:-bate*.35),.56,h==null?.7:bate<0?1.2:.1,1);
  // A grande fecha a frente inteira: é ela que barra os golpes.
  pincaGrande(t,X+20+(h==null?0:max(0,bate)*3),Y+46+(h==null?0:bate<0?-5:3),PI+(h==null?.5:bate<0?1.15:-.35),.98,h==null?.5:bate<0?1.6:0,1);
 }
 return t;
}
const amostra=[],raiz=path.join(__dirname,'../assets/enemies/caranguejo');
let n=0;
const grava=(arq,t)=>{t.salvar(path.join(raiz,arq+'.png'));n++};
for(const dir of ['south','north','side']){
 const parado=caranguejo(dir,null,null);grava('idle_'+dir,parado);amostra.push(parado);
 for(let i=0;i<6;i++){const q=caranguejo(dir,i,null);grava('walk_'+dir+'_'+i,q);if(i===1||i===4)amostra.push(q)}
 for(let i=0;i<6;i++){const q=caranguejo(dir,null,i);grava('hit_'+dir+'_'+i,q);if(i===1||i===3)amostra.push(q)}
}
// Retrato do Códex: o bicho de frente, sem a margem vazia.
const p=caranguejo('south',null,null),l=p.limites(),lado=max(l.r-l.l,l.b-l.t)+3;grava('codex',p.recorte(R((l.l+l.r)/2-lado/2),R((l.t+l.b)/2-lado/2),lado,lado));
if(process.argv[2])folha(amostra,5,3).salvar(path.resolve(process.argv[2]));
console.log(n+' imagens do caranguejo gravadas em assets/enemies/caranguejo');
