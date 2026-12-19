/* ══ TREMORES DO DEVORADOR · desenho ══
   A regra (quando, onde, quem apanha) vive em campaign-objectives.js. Aqui só se
   desenha, em blocos inteiros como o resto da arena:

     aviso    o chão racha, pedrinhas saltam, as setas dizem de que lado ele vem
              e a faixa se enche até a hora da passagem;
     passagem o próprio Devorador mergulha pela areia, com montes e detritos;
     rastro   o sulco fica aberto um instante e se fecha. */
(function(g){
'use strict';
const {round:R,floor:F,max,min,abs,sin,PI}=Math;
const AREIA={fundo:'#1d0d07',escuro:'#44240f',meio:'#8a5a2b',claro:'#d8a860',luz:'#ffe9b0',aviso:'#ffc04d',perigo:'#ff5a2a'};
const box=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(R(x),R(y),R(w),R(h))};
// Sorteio estável: o mesmo tremor desenha sempre as mesmas rachaduras.
const acaso=(s,n)=>{const v=sin(s*12.9898+n*78.233)*43758.5453;return v-F(v)};

function vista(){
 const w=g.MXWorld,cam=g.MXCamera,b=w?.bounds||{l:30,r:610};
 return cam&&w?{l:max(b.l,cam.x-24),r:min(b.r,cam.x+(g.MXView?.w||640)/cam.z+24)}:{l:b.l,r:b.r};
}

/* Uma fenda: linha quebrada escura com um fio de luz na borda de cima. */
function fenda(c,s,n,x,y,comp,abre){
 const passos=max(1,R(comp/9*abre));
 let px=x,py=y;
 for(let i=0;i<passos;i++){
  const nx=px+8,ny=y+(acaso(s,n*31+i)-.5)*comp*.42;
  const q=max(1,R(abs(ny-py)/3));
  for(let j=0;j<q;j++){const a=px+8*j/q,b=py+(ny-py)*j/q;box(c,a,b-1,R(8/q)+1,1,AREIA.claro);box(c,a,b,R(8/q)+1,i===0||i===passos-1?2:3,AREIA.fundo)}
  px=nx;py=ny;
 }
}

/* Seta em degraus apontando para onde o verme vai. */
function seta(c,x,y,d,col){
 for(let i=0;i<7;i++){const j=3-abs(i-3);box(c,x+d*j*4-3,y-14+i*4,8,4,col)}
}

/* Placa de perigo na beirada da tela por onde ele vai entrar. */
const PLACA=['......a......','.....aba.....','.....aba.....','....abbba....','....abcba....','...abbcbba...','...abbcbba...','..abbbcbbba..','..abbbbbbba..','.abbbbcbbbba.','.abbbbbbbbba.','aaaaaaaaaaaaa'];
function placa(c,x,y){
 const cor={a:AREIA.fundo,b:AREIA.aviso,c:AREIA.fundo};
 PLACA.forEach((linha,j)=>{for(let i=0;i<linha.length;i++)if(cor[linha[i]])box(c,x-13+i*2,y-12+j*2,2,2,cor[linha[i]])});
}

/* Monte de areia revolvida: colunas finas com altura irregular, luz só na crista. */
function monte(c,x,y,w,h,s=0){
 const n=R(w/4);
 for(let i=0;i<=n;i++){
  const q=i/n*2-1,alto=R(h*Math.sqrt(max(0,1-q*q))*(.72+.4*acaso(s,i)));
  if(alto<2)continue;
  const a=R(x-w/2)+i*4;
  box(c,a,y-alto,4,alto,AREIA.meio);
  box(c,a,y-R(alto*.45),4,R(alto*.45),AREIA.escuro);
  box(c,a,y-alto,4,2,AREIA.claro);
  if(acaso(s,i+40)>.6)box(c,a,y-alto,2,1,AREIA.luz);
  if(acaso(s,i+80)>.55)box(c,a+1,y-R(alto*.62),2,2,AREIA.escuro);
 }
}

function chao(c,tr,t){
 const {l,r}=vista(),h=tr.alcance,y=tr.y,s=tr.semente,k=1-tr.timer/tr.total,parado=g.MXWorld?.cfg.motion;
 const tempo=parado?0:t;
 c.save();
 if(tr.phase==='telegraph'){
  // Pisca cada vez mais depressa conforme a passagem chega.
  const aceso=parado||F(k*k*16+k*4)%2===0;
  c.globalAlpha=.5+.16*k;
  for(let x=F(l/8)*8;x<r;x+=8){const a=R(acaso(s,x)*5),b=R(acaso(s,x+3)*5);box(c,x,y-h+a,8,h*2-a-b,AREIA.escuro)}
  // Enchimento: anda do lado de onde ele vem até o outro.
  const ate=(r-l)*k,de=tr.sentido>0?l:r-ate;
  c.globalAlpha=aceso?.42:.26;box(c,de,y-h+5,ate,h*2-10,AREIA.perigo);
  c.globalAlpha=.9;box(c,tr.sentido>0?de+ate-3:de,y-h+5,3,h*2-10,AREIA.aviso);

  c.globalAlpha=min(1,k*3);
  for(let i=F(l/62);i<r/62;i++)for(let j=0;j<2;j++){
   const n=i*2+j,nasce=acaso(s,n+.5)*.6;
   if(k>nasce)fenda(c,s,n,i*62+acaso(s,n)*26,y+(j?1:-1)*h*.45,30+acaso(s,n+9)*26,min(1,(k-nasce)*3));
  }

  // Bordas tracejadas correndo no sentido da passagem.
  c.globalAlpha=aceso?1:.72;
  const anda=((tempo*.09*tr.sentido)%22+22)%22;
  for(let x=F(l/22)*22-22;x<r;x+=22){
   const a=max(l,x+anda),w=min(r,x+anda+14)-a;if(w<=0)continue;
   for(const b of [y-h-2,y+h-2]){box(c,a-1,b-1,w+2,7,AREIA.fundo);box(c,a,b,w,4,AREIA.aviso);box(c,a,b,w,1,AREIA.luz)}
  }
  c.globalAlpha=aceso?1:.7;
  const vai=((tempo*.07*tr.sentido)%84+84)%84;
  for(let x=F(l/84)*84-84;x<r+84;x+=84){const a=x+vai;if(a>l+(tr.sentido>0?84:20)&&a<r-(tr.sentido>0?20:84)){seta(c,a+2,y+3,tr.sentido,AREIA.fundo);seta(c,a,y,tr.sentido,AREIA.aviso)}}

  // Pedrinhas e grãos pulando com o tremor.
  c.globalAlpha=1;
  for(let i=F(l/17);i<r/17;i++){
   const f=parado?0:abs(sin(t*.017+i*2.4)),pulo=f*(3+9*k),a=i*17+acaso(s,i+70)*12,b=y+(acaso(s,i+140)-.5)*h*1.7,q=2+F(acaso(s,i+210)*3);
   box(c,a,b+q,q,1,AREIA.fundo);box(c,a,b-pulo,q,q,i%3?AREIA.meio:AREIA.claro);box(c,a,b-pulo,q,1,AREIA.luz);
  }
  if(aceso)placa(c,tr.sentido>0?l+48:r-48,y);
 }else{
  // O sulco aberto atrás dele.
  const some=tr.phase==='rastro'?max(0,tr.timer/tr.total):1;
  const a=max(l,min(tr.de,tr.x)),b=min(r,max(tr.de,tr.x));
  c.globalAlpha=.9*some;
  for(let x=F(a/8)*8;x<b;x+=8){
   const u=15+acaso(s,x)*7,v=15+acaso(s,x+5)*7;
   box(c,x,y-u-2,8,3,AREIA.claro);box(c,x,y-u,8,u+v,AREIA.escuro);box(c,x,y-u+5,8,u+v-12,AREIA.fundo);box(c,x,y+v-1,8,3,AREIA.meio);
  }
  c.globalAlpha=some;
  for(let i=F(a/44);i<b/44;i++)fenda(c,s,i+400,i*44,y+(i%2?1:-1)*(h*.72),26,1);
 }
 c.restore();
}

/* Entra na fila de profundidade da arena: quem está na frente cobre o verme. */
function verme(c,tr,t){
 const d=tr.sentido,{x,y}=tr,parado=g.MXWorld?.cfg.motion;
 const onda=parado?0:sin(t*.016)*5;
 c.save();
 // Corpo ainda debaixo da areia, empurrando montes cada vez menores.
 const passo=parado?0:F(t/80);
 for(const [longe,w,h] of [[170,36,9],[128,52,14],[88,60,20]])monte(c,x-d*longe,y+17,w,h+(parado?0:sin(t*.02+longe)*3),longe+F(passo/2));
 const S=g.SandwormSprites;
 const ok=S?.desenhar(c,x,y+30+onda,'side','run',F(t/S.RUN_MS),2.3,d>0);
 if(!ok)monte(c,x,y+20,92,44);
 // A areia fecha em volta da cauda e se amontoa onde a cabeça mergulha.
 monte(c,x-d*46,y+24,52,17,passo+3);
 monte(c,x+d*30,y+36,78,20,passo);
 for(let i=0;i<16;i++){
  const f=((parado?300:t)*.0021+i*.137)%1,lado=i%3?1:-1;
  const a=x+d*(i%5?40:-46)+lado*d*f*(30+i%4*9),b=y+26-sin(f*PI)*(24+(i%4)*13),q=2+i%3;
  c.globalAlpha=1-f*.6;box(c,a,b,q,q,i%2?AREIA.claro:AREIA.meio);box(c,a,b,q,1,AREIA.luz);
 }
 c.restore();
}

g.MXTremorFx=Object.freeze({chao,verme});
})(typeof window!=='undefined'?window:globalThis);
