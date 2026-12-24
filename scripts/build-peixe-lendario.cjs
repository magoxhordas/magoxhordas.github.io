/* O Peixe Celestial em tamanho de verdade, para a mini luta do Píer: rei velho, gordo e metido,
   com bigode, monóculo e os anzóis de quem tentou antes. Olha para a esquerda, para o herói.
   Quadros: 0 boca fechada, 1 boca aberta, 2 bochecha cheia, 3 atordoado.
   Uso: node scripts/build-peixe-lendario.cjs → assets/camp/peixe-celestial.png */
const path=require('node:path'),{Tela}=require('./lib/escultor.cjs');
const {floor:F,round:R,sin,cos,PI,abs,min,max,hypot}=Math;
const W=136,H=96,TINTA='#0b0a26';
const DORSO=['#15133f','#201e5c','#2f3086','#4350b4','#6078d8','#8fb0ff'],BARRIGA=['#5b6fc8','#86a4f0','#b4ccff','#dbe8ff','#f6faff','#ffffff'];
const VEU=['#2c1f62','#46328f','#6a50bd','#8f7be8','#b9a6ff','#e2d8ff'],OURO=['#6b3f14','#9c6420','#cf9231','#f5c95a','#ffe493','#fffbe0'];
const LABIO=['#6d2a5c','#9c4379','#cf6796','#f29ab4'];
const T=v=>max(0,min(5,R(v))),entre=(v,a,b)=>max(a,min(b,v));
const acaso=(a,b=0)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-F(s)};
// Meia altura do corpo ao longo do comprimento.
const PERFIL=[[0,9],[.06,17],[.16,24],[.32,28],[.5,27],[.68,19],[.85,10],[1,6]];
function meia(u){for(let i=1;i<PERFIL.length;i++)if(u<=PERFIL[i][0]){const [a,h]=PERFIL[i-1],[b,k]=PERFIL[i],q=(u-a)/(b-a),s=q*q*(3-2*q);return h+(k-h)*s}return 6}
const X0=16,X1=104,CY=52;
// Leque raiado entre duas pontas, preso num ponto: serve de cauda, vela e nadadeira.
function leque(t,ox,oy,a0,a1,raio,rampa,raios,base=0){
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const dx=x-ox,dy=y-oy,r=hypot(dx,dy);let a=Math.atan2(dy,dx);if(a<a0-.01)a+=2*PI;
  if(a<a0||a>a1||r<base)continue;
  const k=(a-a0)/(a1-a0),fio=(k*raios)%1,lim=raio(k)-3*abs(fio-.5)*2;
  if(r>lim)continue;
  t.ponto(x,y,r>lim-5?OURO[T(4.6-(lim-r)*.35)]:rampa[T(1.4+r/lim*2.6-(fio<.16?1.6:0)+(fio>.4&&fio<.6?.5:0)-(dy>0?.5:-.3))]);
 }
}
function peixe(f){
 const t=new Tela(W,H),aberto=f===1,cheio=f===2,tonto=f===3;
 // Cauda em dois véus, com rabicho dourado.
 t.peca(TINTA,q=>{leque(q,98,CY,-1.12,-.08,k=>36-9*abs(k-.35),VEU,5);leque(q,98,CY,.08,1.12,k=>33-9*abs(k-.65),VEU,5)});
 // Vela das costas e nadadeiras de baixo.
 t.peca(TINTA,q=>leque(q,66,50,-2.5,-.62,k=>30+17*sin(PI*k)**.7+(R(k*9)%2?0:3),VEU,9,18));
 t.peca(TINTA,q=>leque(q,60,60,.75,1.65,k=>33-6*k,VEU,4,14));
 t.peca(TINTA,q=>leque(q,84,56,.55,1.5,k=>22-4*k,VEU,3,6));
 // Corpo.
 t.peca(TINTA,q=>{
  for(let x=X0;x<=X1;x++){
   const u=(x-X0)/(X1-X0),h=meia(u)+(cheio&&u<.42?3.4*sin(PI*u/.42):0),c=CY+(u>.7?-(u-.7)*4:0);
   for(let y=R(c-h);y<=R(c+h);y++){
    const v=(y-c)/h,luz=1-abs(v+.35)*1.1;
    if(abs(v-.12)<.075&&u>.3&&u<.97){q.ponto(x,y,OURO[T(3.5+luz-(x%7===0?1.4:0))]);continue}
    if(v>.2){q.ponto(x,y,BARRIGA[T(3.9-(v-.2)*4+(u<.3?.5:0))]);continue}
    let k=1.9+luz*2.2-(u>.8?.7:0);
    if(u>.31){const lin=F((y-c+40)/5),e=(x+(lin%2)*4)%8,j=(y-c+40)%5;if(j<1||e<1&&j<3)k-=1.15;else if(j<2)k+=.5} // escamas
    q.ponto(x,y,DORSO[T(k)]);
   }
  }
 });
 // Guelra.
 for(let i=-15;i<=15;i++){const x=43+7*(1-(i/16)**2);t.ponto(x,CY+i,DORSO[1]);t.ponto(x+1,CY+i,i<4?DORSO[4]:BARRIGA[1])}
 // Constelação no flanco: estrelas ligadas por um fio de luz.
 const E=[[56,38],[63,44],[71,36],[79,42],[87,40]];
 for(let i=1;i<E.length;i++)for(let k=0;k<8;k+=2)t.ponto(E[i-1][0]+(E[i][0]-E[i-1][0])*k/8,E[i-1][1]+(E[i][1]-E[i-1][1])*k/8,DORSO[5]);
 E.forEach(([x,y],i)=>{t.ponto(x,y,'#ffffff');for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])t.ponto(x+a,y+b,i%2?'#ffe493':'#dbe8ff')});
 // Boca.
 if(aberto){
  t.peca(TINTA,q=>{q.bola(17,57,10,13,LABIO);q.bola(16,57,6.5,9.5,['#1a0620','#2a0a2e','#3b1038','#4a1844']);q.bola(19,63,4.5,3.5,['#8f2f52','#c4507a','#ee86a2','#ffb7c4'])});
  for(const [x,y] of [[12,50],[16,48],[20,49]]){t.caixa(x,y,2,3,'#f6faff')}
 }else{
  const y=tonto?62:60;
  t.peca(TINTA,q=>{q.bola(14,y-2.5,6.5,3.4,LABIO);q.bola(16,y+3,6,3.2,LABIO)});t.linha(9,y,21,y+(tonto?2:0),'#3b1038');
 }
 // Anzóis velhos no beiço de baixo.
 for(const [x,y] of aberto?[[22,68],[14,71]]:[[21,65],[14,67]]){t.linha(x,y,x,y+4,'#c9d6ea');t.linha(x,y+4,x-2,y+5,'#c9d6ea');t.ponto(x-3,y+4,'#eaf6ff');t.ponto(x,y-1,'#6d7f9f')}
 // Bigode de nobre.
 const b=aberto?-10:tonto?3:0;
 t.peca(TINTA,q=>{q.tubo([[20,56+b,1.8],[26,58+b,2.1],[33,57+b,1.6],[38,53+b,1],[38,49+b,.5],[35,48+b,.4]],BARRIGA);q.tubo([[19,56+b,1.8],[13,56+b,1.9],[7,53+b,1.3],[4,48+b,.7],[6,45+b,.4]],BARRIGA)});t.ponto(19,57+b,DORSO[1]);t.ponto(20,57+b,DORSO[1]);
 // Olho com monóculo e pálpebra de quem está com preguiça de você.
 t.peca(TINTA,q=>q.bola(30,42,8.4,8.4,OURO));
 t.peca('#6b3f14',q=>q.bola(30,42,6.2,6.2,['#c8d6f4','#e6eefc','#ffffff','#ffffff']));
 if(tonto){for(const [a,b] of [[-3,-3],[-3,3]])t.linha(30+a,42+b,30-a,42-b,TINTA,2)}
 else{
  t.bola(28.5,43,2.7,3,['#14123e','#201e5c','#2f3086']);t.ponto(27,42,'#ffffff');t.ponto(28,42,'#ffffff');
  for(let y=36;y<(aberto?38:41);y++)for(let x=24;x<37;x++)if(hypot(x-30,y-42)<6)t.ponto(x,y,DORSO[y===(aberto?37:40)?1:3]);
 }
 t.traco(aberto?[[23,31],[31,29],[38,32]].flat():[[22,34],[30,31],[38,30]].flat(),TINTA,2);
 for(let i=0;i<9;i++)t.ponto(37+i*.7,46+i*2,OURO[i%2?4:2]); // corrente
 // Coroa de estrela e a isca de luz.
 t.peca(TINTA,q=>{for(const [x,h] of [[30,7],[36,10],[42,7]])q.poli([x-4,26,x,26-h,x+4,26],OURO[3]);area2(q,26,24,46,27,OURO)});
 t.ponto(36,18,'#ffffff');for(const x of [30,36,42])t.ponto(x,25,'#cf4a62');
 t.peca(TINTA,q=>q.tubo([[25,28,1.7],[17,17,1.4],[9,15,1.1],[6,22,1]],DORSO));
 t.peca('#9c6420',q=>q.poli([6,19,8,24,13,25,9,28,10,33,6,30,2,33,3,28,-1,25,4,24],OURO[4]));t.caixa(5,25,3,3,'#ffffff');
 // Nadadeira do peito, por cima de tudo.
 t.peca(TINTA,q=>leque(q,50,60,.25,1.45,k=>25-5*abs(k-.4),OURO,4,3));
 return t;
}
const area2=(q,x0,y0,x1,y1,r)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)q.ponto(x,y,r[T(4.2-(y-y0)*.8-(x-x0)*.05)])};
const tudo=new Tela(W*4,H);for(let i=0;i<4;i++)tudo.colar(peixe(i),i*W,0);
if(require.main===module){tudo.salvar(path.join(__dirname,'../assets/camp/peixe-celestial.png'));console.log('assets/camp/peixe-celestial.png',tudo.w+'×'+tudo.h)}
module.exports={peixe,W,H};
