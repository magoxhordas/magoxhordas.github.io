/* Reações no corpo: golpe, gelo, fogo, veneno, teia e os outros elementos.

   Tudo sai da SILHUETA do boneco. O corpo é desenhado numa camada à parte, e
   dessa camada saem a cor, o contorno e as labaredas. Por isso o efeito serve
   para inimigo, chefe, herói e ninho sem nenhum círculo ou cubo por cima.

   paint(alvo,c,t,desenhar,caixa) envolve só o desenho do corpo. Sombra, barra de
   vida e projéteis ficam de fora. front(alvo,c,t) põe as partículas na frente. */
(function(g){
'use strict';
const {round:R,floor:F,ceil:C,sin,cos,PI,min,max,abs,hypot}=Math;
const P=g.MXPixelFx,{unit,box}=P;
const agora=()=>typeof performance!=='undefined'?performance.now():Date.now();
const cfg=()=>g.MXWorld?.cfg||{};

/* Cor do clarão, do contorno e da poeira de cada elemento. */
const TOM={
 physical:['#ffffff','#ffd9a0'],fire:['#ffe27a','#ff7a1c'],ice:['#eafaff','#58b6f2'],
 electric:['#fffbd0','#ffd83d'],poison:['#d9ff9e','#4fc24a'],shadow:['#d8b8ff','#7a3cd0'],
 arcane:['#f0d4ff','#a655ff'],solar:['#fff6c4','#ffb52e'],wind:['#e8fdff','#5fd8f0'],
 blood:['#ffc2c2','#d8283a']
};
const ORDEM=['fire','ice','electric','poison','shadow','arcane','solar','wind','blood'];
const LABAREDA={
 fire:[['#8f1d16',1],['#ec4a1a',.76],['#ff9c2a',.52],['#ffe27a',.27]],
 rage:[['#8f1d16',.8],['#ff5a24',.46]],
 shadow:[['#1c0836',1],['#4b1a8c',.68],['#9255e0',.34]],
 solar:[['#d9861c',.66],['#ffd65a',.38],['#fff6c4',.18]]
};

/* ── Modo leve ──
   Com uma multidão marcada na tela, cada corpo mostra só o elemento principal e o
   fogo usa menos tiras. A folga entre os dois limites evita ficar trocando. */
let pintados=0,leve=false,relogio=0;
function quadro(){
 relogio++;usadas.fill(0);rodizio();
 if(pintados>16)leve=true;else if(pintados<11)leve=false;
 pintados=0;
}

/* ── Teia ──
   2: enredado pela aranha. 1: só pisando em teia, perto de um ninho ou mordido. */
function nivelTeia(e){
 return e.webbed||g.MXArmadilhas?.preso(e)?.tipo==='teia'?2:e._campaignSilkSlow>0||e._campaignWebSlow>0||e.campaignWebTimer>0?1:0;
}
// Guarda quando a seda pegou e onde cada fio está grudado no chão.
function teiaDe(e,nivel){
 const T=e._fxTeia??={nivel:0,em:0,pontas:[]};
 if(nivel>T.nivel)T.em=agora();
 T.nivel=nivel;return T;
}
/* Seda enrolada no corpo. L só aceita pintura por cima da silhueta, então os fios
   dobram na capa e no chapéu em vez de flutuar na frente deles. */
const sedaFecha=T=>cfg().motion?1:unit((agora()-T.em)/260);
const sedaSolta=(e,T)=>T.nivel>1?(e._laco&&!e.webbed?g.MXArmadilhas.preso(e)?.solta??1:unit((e.webbedTimer??900)/420)):1;
function seda(L,e,cx,pe,u,T,g=sedaFecha(T),solta=sedaSolta(e,T)){
 const r=max(12,min(40,e.radius||16));
 const seed=e._fxSeed??=(e.x*.7+e.y*1.3)%6.283,S=P.sorte,larg=R(r*1.28);
 const dot=(x,y,w,h,cor)=>{L.fillStyle=cor;L.fillRect(R(cx+x*u),R(pe-y*u),C(w*u),C(h*u))};
 const curva=x=>(1-(x/larg)**2)*r*.2;
 // Malha nas pernas: névoa de seda e fios cruzados, com a borda de cima rasgada.
 const alto=r*(T.nivel>1?.86:.5)*g*(.5+.5*solta);
 for(let x=-larg;x<larg;x++){
  const topo=alto*(.72+.5*S(seed,F(x/3))),w=R(curva(x));
  L.globalAlpha=.4;dot(x,topo*.62,1,topo*.62+3,'#c6d8d6');L.globalAlpha=1;
  for(let y=-3;y<topo;y++){
   const a=((x+y+w)%6+6)%6,b=((x-y-w)%6+6)%6;
   if(a&&b||S(seed,x*7+y)<.1)continue;
   dot(x,y+1,1,1,a||b?'#dfecea':'#ffffff');
  }
 }
 // Cada volta é um fio grosso: luz em cima, corpo no meio e sombra embaixo.
 const volta=(alt,inc,fecha,ate=larg)=>{
  const lado=inc>0?1:-1;
  for(let i=0;i<ate*2*fecha;i++){
   const x=lado*(i-ate),y=alt+x*inc-curva(x);
   if(S(seed,F(i/4)+alt)<.06)continue;
   dot(x,y+1,1,1,'#ffffff');dot(x,y,1,1,'#c9dad8');
   L.globalAlpha=.6;dot(x,y-1,1,1,'#3d5157');L.globalAlpha=1;
  }
 };
 volta(r*.16,.1,g);volta(r*.42,-.16,g);
 if(T.nivel<2)return;
 const faixas=[[r*.82,.3,0],[r*1.16,-.24,.15],[r*1.5,.2,.3],[r*1.86,-.16,.45]];
 const vivas=faixas.filter((q,n)=>solta>n*.22);
 // Fios finos entre uma volta e outra fecham o desenho da teia.
 for(let n=1;n<vivas.length;n++){
  const [a0,i0]=vivas[n-1],[a1,i1]=vivas[n];
  if(g<.5+n*.12)break;
  for(let x=-larg+3+n*2%5;x<larg;x+=6){
   const y0=a0+x*i0-curva(x),y1=a1+x*i1-curva(x),q=R(y1-y0),vira=S(seed,x+n*31)*3-1.5;
   for(let y=1;y<q;y++)dot(x+R(vira*sin(PI*y/q)),y0+y+1,1,1,y%3?'#dfecea':'#a9bfc0');
  }
 }
 for(const [alt,inc,atraso] of vivas)volta(alt,inc,unit((g-atraso)/(1-atraso)));
}

/* Laço dos círculos do chão (armadilhas.js): gelo, areia, corda ou serpente nas pernas. Como a seda,
   é pintado por cima da silhueta: dobra na capa e na bota e nunca passa do corpo. */
const FIO={corda:['#f3d595','#c08a48','#6b4322'],serpente:['#c6f58c','#63b04a','#24552f']};
function laco(L,e,cx,pe,u,q,t){
 const r=max(12,min(40,e.radius||16)),larg=R(r*1.5),S=P.sorte,seed=e._fxSeed??=(e.x*.7+e.y*1.3)%6.283,g=q.entra*(.35+.65*q.solta);
 const dot=(x,y,w,h,cor)=>{L.fillStyle=cor;L.fillRect(R(cx+x*u),R(pe-y*u),C(w*u),C(h*u))};
 if(q.tipo==='gelo'||q.tipo==='areia'){
  const gelo=q.tipo==='gelo',alto=r*(gelo?1.15:.9)*g;
  for(let x=-larg;x<larg;x+=2){
   const topo=R((alto*(gelo?.62+.6*S(seed,F(x/4)):.82+.12*sin(x*.4+t*.006))-abs(x)*(gelo?.1:-.06))/2)*2;if(topo<2)continue;
   L.globalAlpha=gelo?.86:1;dot(x,topo,2,topo+4,gelo?(F(x/4)%2?'#8fd4f7':'#b6ecff'):(F((x+topo)/6)%2?'#c48a45':'#dca050'));L.globalAlpha=1;
   dot(x,topo,2,2,gelo?'#ffffff':'#ffe6ac');if(gelo&&S(seed,x)>.7)dot(x,topo*.6,2,R(topo*.3),'#ffffff');if(!gelo&&S(seed,x*3)>.72)dot(x,topo*.5,2,2,'#8a5a2b');
  }
  return;
 }
 const [luz,meio,sombra]=FIO[q.tipo],cobra=q.tipo==='serpente',voltas=cobra?3:2;
 for(let n=0;n<voltas;n++){
  const fecha=unit(g*(voltas+.4)-n),inc=n%2?-.2:.2,alt=r*(.22+n*.42);
  for(let i=0;i<larg*2*fecha;i++){
   const x=(n%2?-1:1)*(i-larg),y=R(alt+x*inc-(1-(x/larg)**2)*r*.24),k=(i+F(cobra?t*.012:0))%(cobra?6:4);
   dot(x,y+2,1,1,k<2?luz:meio);dot(x,y+1,1,2,cobra?k<3?meio:sombra:k===3?sombra:meio);dot(x,y-1,1,1,sombra);
  }
 }
}

/* A horda inteira pode ser pega de uma vez, e cada corpo enrolado são mais de mil pontos por quadro.
   Para ela o mesmo desenho sai de um carimbo: um por tamanho, passo do fecho e jeito do fio. */
const carimbos=new Map();
function carimbo(L,e,cx,pe,u,modo,T,q,t){
 const r=R(max(12,min(40,e.radius||16))),jeito=F(abs(e._fxSeed??=(e.x*.7+e.y*1.3)%6.283)*8)%4;
 const fecha=q?q.entra:sedaFecha(T),solta=q?q.solta:sedaSolta(e,T),a=C(fecha*6)/6,b=C(solta*5)/5;
 const passo=modo==='serpente'?F(t*.012)%6:modo==='areia'?F(t*.006/(2*PI)*8)%8:0;
 const nome=modo+r+'|'+T?.nivel+'|'+R(a*6)+'|'+R(b*5)+'|'+(modo==='corda'||modo==='serpente'?0:jeito)+'|'+passo;
 let k=carimbos.get(nome);
 if(!k){
  const meio=R(r*1.5)+3,topo=C(r*2.5)+4,el=document.createElement('canvas');el.width=meio*2+2;el.height=topo+8;
  const c=el.getContext('2d'),corpo={radius:r,_fxSeed:jeito*1.37+.2};
  if(q)laco(c,corpo,meio,topo,1,{tipo:modo,entra:a,solta:b},modo==='serpente'?(passo+.5)/.012:passo/8*2*PI/.006);
  else seda(c,corpo,meio,topo,1,T,a,b);
  if(carimbos.size>=260)carimbos.delete(carimbos.keys().next().value);
  carimbos.set(nome,k={el,meio,topo});
 }
 const liso=L.imageSmoothingEnabled;L.imageSmoothingEnabled=false;
 L.drawImage(k.el,R(cx-k.meio*u),R(pe-k.topo*u),R(k.el.width*u),R(k.el.height*u));L.imageSmoothingEnabled=liso;
}

/* ── O que está ativo no alvo ── */
function estado(e){
 const n=agora(),fx=e.elementFx;
 if(fx)for(const k of Object.keys(fx))if(fx[k]<=n)delete fx[k];
 const on=k=>(fx?.[k]||0)>n;
 const preso=Boolean(e.frozen),teia=preso?0:nivelTeia(e);
 const ativos=preso?[]:ORDEM.filter(k=>on(k)
  ||(k==='fire'&&(e.weaponBurn?.timer>0||e._lavaAte>n))
  ||(k==='ice'&&(e._campaignFrio||e.slowed&&teia<2&&!(e._lavaAte>n)&&!(e._atordoado>n)))  // teia, lava e grito também deixam lento, mas não são gelo
  ||(k==='poison'&&(Boolean(e.weaponPoisons?.length)||e.venenoT>0)));
 // Com três ou mais marcas ao mesmo tempo, o corpo some. Ficam as duas primeiras.
 const q=!preso&&e._laco?g.MXArmadilhas?.preso(e):null;
 return {preso,teia,laco:q&&q.tipo!=='teia'?q:undefined,ativos:ativos.slice(0,leve?1:2)};
}

/* ── Golpe recebido ──
   Golpes fracos em sequência não reiniciam o tranco. Um golpe mais forte, sim. */
function golpe(e,info){
 if(!e)return;
 const n=agora(),f=Math.max(0,info.forca|0),antes=e._golpe;
 if(antes&&f<=antes.f&&n-antes.em<antes.dur*.8)return;
 e._golpe={em:n,f,dur:[150,190,270,340][min(3,f)],ang:Number.isFinite(info.ang)?info.ang:0,
  el:TOM[info.el]?info.el:'physical',crit:Boolean(info.crit),
  claro:!antes||n-antes.em>300||f>=2||info.crit};
}
/* Corte, rachadura ou garra da arma, pintado por cima da silhueta (src/rendering/acertos.js). */
function marcar(e,acerto){
 if(!e||!acerto)return;
 const a=e._corte;
 if(a&&agora()-a.nasceu<90)return;      // rajada: o primeiro corte termina de abrir
 e._corte=acerto;
}
function corteAtual(e){
 const a=e._corte;if(!a)return null;
 const k=(agora()-a.nasceu)/a.dur;
 if(k>=1){e._corte=null;return null}
 return k<0?null:{a,k};
}
function golpeAtual(e){
 const h=e._golpe;
 if(h){
  const k=(agora()-h.em)/h.dur;
  if(k<1)return {...h,k:max(0,k)};
  e._golpe=null;
 }
 // Pets, veneno e armadilhas não passam pelo sistema de impacto: só piscam de leve.
 if(e.flashTimer>0&&e.hp>0&&!(e.resurrectAnim>0)){
  const k=1-min(1,e.flashTimer/110);
  return {f:0,k:max(.42,k),ang:0,el:'physical',leve:true};
 }
 return null;
}

/* ── Camadas reaproveitadas ── */
/* Mexer numa camada que já foi carimbada na tela obriga o navegador a copiar a camada inteira
   antes. Por isso cada pedido do quadro recebe uma folha limpa, de uma pilha por tamanho, e
   ninguém volta a pintar uma folha usada. O duende também não paga pela tela enorme da Hidra. */
const pilhas=[[],[],[],[]],usadas=[0,0,0,0],LIMITE=[72,36,14,9];
const folha=()=>{const el=document.createElement('canvas');return {el,c:el.getContext('2d')}};
function crescer(a,w,h){
 if(a.el.width<w||a.el.height<h){
  a.el.width=max(a.el.width,C(w/32)*32);a.el.height=max(a.el.height,C(h/32)*32);
 }
}
function camada(w,h){
 const m=max(w,h),porte=m<=256?0:m<=512?1:m<=1024?2:3,a=pilhas[porte][usadas[porte]++%LIMITE[porte]]??=folha();
 crescer(a,w,h);
 const c=a.c;
 a.molde=false;
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 c.clearRect(0,0,a.el.width,a.el.height);c.imageSmoothingEnabled=false;
 return a;
}
/* Silhueta do corpo numa cor só, em folha própria ou aproveitando uma que não serve mais. */
function vulto(base,w,h,cor,a=null){
 base.molde=true;
 if(a)a.c.clearRect(0,0,a.el.width,a.el.height);else a=camada(w,h);
 a.c.drawImage(base.el,0,0,w,h,0,0,w,h);
 a.c.globalCompositeOperation='source-in';a.c.fillStyle=cor;a.c.fillRect(0,0,w,h);
 a.c.globalCompositeOperation='source-over';
 return a;
}
function caixaPadrao(e){
 // Medida nos 19 inimigos, em todas as poses, com folga para o tranco e as chamas.
 const r=max(10,e.radius||16);
 return r<26?{lado:r*2.1+10,cima:r*1.6+30,baixo:r+11,pe:r}:{lado:r+74,cima:r+104,baixo:r+30,pe:r*.75};
}

function precisa(e){
 if(!e||e.dead)return false;
 if(e.frozen||e.slowed||e._golpe||e._corte||e.flashTimer>0||e.weaponBurn?.timer>0||e.weaponPoisons?.length||e.venenoT>0)return true;
 if(e._laco||e._aro||e._furia||e._campaignFrio||nivelTeia(e))return true;
 const fx=e.elementFx;
 if(fx)for(const k in fx)return true;
 return false;
}

/* ── Fogueiras guardadas ──
   A labareda só muda de forma a cada 70 a 130 ms. Entre uma forma e outra, o desenho pronto
   acompanha o corpo, em vez de ser remontado tira por tira em todo quadro. Folha parada há
   meio segundo passa para outro dono.

   Num aparelho lento cada quadro dura mais que uma forma, e todas venceriam juntas, deixando
   o quadro seguinte mais lento ainda. Por isso só algumas trocam por quadro, a mais velha
   primeiro; as outras seguem com o último desenho até chegar a vez.

   O miolo da labareda, que ficaria atrás do corpo, é recortado: quando o chefe muda de pose
   entre uma forma e outra, sobra só a língua de fogo para trás, nunca uma mancha amarela. */
const fogueiras=[],MAX_FOGUEIRAS=64,COTA=3;let vagas=COTA,esperando=0;
function rodizio(){
 const n=agora(),fila=[];
 for(const f of fogueiras){f.liberada=false;if(relogio-f.uso<=1&&n-f.feita>=f.ritmo*.8)fila.push(f)}
 if(fila.length>COTA)fila.sort((a,b)=>a.feita-b.feita);
 // Quem acabou de pegar fogo e ficou sem vez no quadro passado entra na frente.
 const trocas=min(fila.length,COTA-min(COTA-1,esperando));
 for(let i=0;i<trocas;i++)fila[i].liberada=true;
 vagas=COTA-trocas;esperando=0;
}
function fogueira(e,q,w,h){
 let livre=null,velha=null;
 for(const f of fogueiras){
  // Já usada neste quadro: é outro corpo do mesmo dono, com a própria labareda.
  if(f.dono===e&&f.q===q&&f.uso!==relogio)return f;
  if(!velha||f.uso<velha.uso)velha=f;
  if(relogio-f.uso>30){
   const cabe=f.el.width>=w&&f.el.height>=h,serve=livre&&livre.el.width>=w&&livre.el.height>=h;
   if(!livre||(cabe?!serve||f.el.width<livre.el.width:!serve&&f.el.width>livre.el.width))livre=f;
  }
 }
 if(!livre){
  if(fogueiras.length<MAX_FOGUEIRAS)fogueiras.push(livre=folha());else livre=velha;
 }
 livre.dono=e;livre.q=q;livre.vez=null;
 return livre;
}
/* o: corpo na tela {x,y}, canto da silhueta {x0,y0}, tamanho {w,h} e escala k.
   A silhueta de base só é consultada quando a labareda muda. */
function chamas(main,e,q,o,base,t,seed,altura,ritmo){
 const {w,h,k}=o,topo=C(altura*1.1*k)+1,f=fogueira(e,q,w,h+topo);
 // A semente entra no relógio: cada corpo troca de forma num quadro diferente.
 const vez=F(t/ritmo+seed);
 f.uso=relogio;
 if(f.vez===null){
  // Fogo que acabou de pegar: se muitos acenderem juntos, cada um espera um ou dois quadros.
  if(relogio&&vagas<1){esperando++;return}
  vagas--;f.liberada=true;
 }
 // O tranco de zoom do golpe mexe 1% na escala: o desenho pronto estica junto, sem refazer todos.
 const dx=o.x0-o.x,dy=o.y0-topo-o.y,folga=14*k;let z=k/(f.k||k);
 const mudou=abs(z-1)>.03||abs(f.w*z-w)>folga||abs(f.h*z-h-topo)>folga||abs(f.dx*z-dx)>folga||abs(f.dy*z-dy)>folga;
 if(mudou||f.vez!==vez&&(f.liberada||!relogio)){
  crescer(f,w,h+topo);
  f.c.setTransform(1,0,0,1,0,0);f.c.clearRect(0,0,f.el.width,f.el.height);f.c.imageSmoothingEnabled=false;
  labaredas(f.c,base,w,h,0,topo,k,vez,seed,LABAREDA[q],altura);
  f.c.globalCompositeOperation='destination-out';
  f.c.drawImage(base.el,0,0,w,h,0,topo+R(3*k),w,h);
  f.c.globalCompositeOperation='source-over';
  f.liberada=false;f.feita=agora();f.ritmo=ritmo;
  f.vez=vez;f.k=k;z=1;f.w=w;f.h=h+topo;f.dx=dx;f.dy=dy;
 }
 main.drawImage(f.el,0,0,f.w,f.h,R(o.x+f.dx*z),R(o.y+f.dy*z),R(f.w*z),R(f.h*z));
}
/* Labaredas em tiras: cada tira da silhueta sobe uma altura própria, em degraus. */
function labaredas(main,base,w,h,x0,y0,k,vez,seed,cores,altura){
 const passo=max(3,R((leve?8:5)*k));let a=null;
 for(let n=0;n<cores.length;n++){
  if(leve&&n===1&&cores.length>3)continue;
  const [cor,parte]=cores[n];a=vulto(base,w,h,cor,a);
  for(let x=0,i=0;x<w;x+=passo,i++){
   const z=.5+.32*sin(vez*1.1+i*2.17+seed)+.28*sin(vez*.63+i*4.71);
   const s=R(altura*parte*max(.12,z)*k);
   if(s<1)continue;
   const l=min(passo,w-x);
   main.drawImage(a.el,x,0,l,h,x0+x,y0-s,l,h);
   // Segura o vão entre a labareda e o corpo. Nas cores de dentro ele não aparece.
   if(n<2&&s>4*k)main.drawImage(a.el,x,0,l,h,x0+x,y0-R(s*.5),l,h);
  }
 }
}
function contorno(main,base,w,h,x0,y0,cor,d,alfa=1){
 const a=vulto(base,w,h,cor);
 const antes=main.globalAlpha;main.globalAlpha=antes*alfa;
 for(const [x,y] of [[-d,0],[d,0],[0,-d],[0,d]])main.drawImage(a.el,0,0,w,h,x0+x,y0+y,w,h);
 main.globalAlpha=antes;
}
function banho(c,w,h,de,ate,cima,baixo){
 // Cor que muda de cima para baixo, em faixas, sem degradê liso.
 const n=8;
 for(let i=0;i<n;i++){
  const a=cima+(baixo-cima)*i/(n-1);
  if(a<=.01)continue;
  c.globalAlpha=a;c.fillStyle=i<n/2?de:ate;
  const y=F(h*i/n);c.fillRect(0,y,w,F(h*(i+1)/n)-y);
 }
 c.globalAlpha=1;
}

function paint(e,c,t,desenhar,caixa){
 if(!precisa(e)||typeof document==='undefined'||!c.getTransform)return desenhar(c);
 const op=cfg(),st=estado(e),h=golpeAtual(e),corte=corteAtual(e),b=caixa||g.InimigosNormais?.caixa?.(e.type,e.radius,e.scale)||caixaPadrao(e);
 const aro=e._aro,furia=e._furia;
 if(!h&&!corte&&!st.preso&&!st.teia&&!st.laco&&!st.ativos.length&&!aro&&!furia)return desenhar(c);
 pintados++;
 const m=c.getTransform(),k=abs(m.a)||1;
 const x0=F((e.x-b.lado)*m.a+m.e),y0=F((e.y-b.cima)*m.d+m.f);
 const w=C(b.lado*2*k)+2,alt=C((b.cima+b.baixo)*k)+2;
 const base=camada(w,alt);let L=base.c;
 L.setTransform(m.a,m.b,m.c,m.d,m.e-x0,m.f-y0);
 // Tranco: o corpo sai do lugar, inclina para longe do golpe, segura um instante e volta. Os pés seguram.
 if(h&&!h.leve&&!op.motion&&!st.preso){
  const ida=h.k<.1?h.k/.1:h.k<.3?1:(1-(h.k-.3)/.7)**2*cos((h.k-.3)/.7*PI*1.25);
  const grande=(e.radius||0)>=28,a=[3,5,7,10][min(3,h.f)]*(grande?.85:1)*ida;
  const px=e.x,py=e.y+b.pe,dx=cos(h.ang),dy=sin(h.ang);
  L.translate(R(dx*a),R(dy*a*.5));
  L.translate(px,py);
  L.transform(1,0,-dx*a*(grande?.011:.036),1,0,0);
  L.scale(1+abs(a)*.006,1-abs(a)*(grande?.006:.02));
  L.translate(-px,-py);
 }
 const antigo=ctx;let ok;
 ctx=L;
 try{ok=desenhar(L)}finally{ctx=antigo}
 if(ok===false)return false;
 const onde={x:e.x*m.a+m.e,y:e.y*m.d+m.f,x0,y0,w,h:alt,k};
 const seed=e._fxSeed??=(e.x*.7+e.y*1.3)%6.283,quieto=op.motion;
 c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;
 const u=max(1,R(k)),r=max(10,e.radius||16),porte=min(1.5,.62+r/50);
 if(quieto)t=0;

 /* Por baixo do corpo */
 // O herói troca de pose depressa no golpe, então o fogo dele troca de forma no mesmo passo.
 if(furia)chamas(c,e,'rage',onde,base,t,seed,10*porte,e.classId?48:95);
 for(const q of st.ativos){
  if(q==='fire')chamas(c,e,q,onde,base,t,seed,17*porte,80);
  else if(q==='shadow')chamas(c,e,q,onde,base,t,seed,14*porte,130);
  else if(q==='solar')chamas(c,e,q,onde,base,t,seed,12*porte,70);
  else if(q==='ice'){contorno(c,base,w,alt,x0,y0,'#3f9fe0',u,.9);c.drawImage(vulto(base,w,alt,'#f2fcff').el,0,0,w,alt,x0,y0-2*u,w,alt)}
  else if(q==='poison')contorno(c,base,w,alt,x0,y0,'#7be04a',u,.6+.3*sin(t*.008+seed));
  else if(q==='electric')contorno(c,base,w,alt,x0+(F(t/70)%3-1)*u,y0,F(t/70)%4?'#ffd83d':'#fffbd0',u,.9);
  else if(q==='arcane')contorno(c,base,w,alt,x0,y0,F(t/160)%2?'#d59bff':'#a655ff',u,.9);
  else if(q==='wind')contorno(c,base,w,alt,x0+R(sin(t*.02)*u),y0,'#a8f2ff',u,.7);
  else if(q==='blood')contorno(c,base,w,alt,x0,y0,'#7d1424',u,.75);
 }
 const pedra=st.preso&&e._pedra;
 if(pedra)contorno(c,base,w,alt,x0,y0,'#c78aee',2*u,.55+.35*sin(t*.012));
 else if(st.preso){
  contorno(c,base,w,alt,x0,y0,'#1f5f9c',3*u,1);
  contorno(c,base,w,alt,x0,y0,'#8fdcff',2*u,1);
  contorno(c,base,w,alt,x0,y0,'#e9fbff',u,1);
 }
 if(aro&&!h)contorno(c,base,w,alt,x0,y0,aro,u,aro==='#ffffff'?.35+.45*(F(t/90)%2):.85);
 if(h&&h.f>=2&&h.k<.42)contorno(c,base,w,alt,x0,y0,TOM[h.el][1],u,1-h.k*1.6);

 /* Cor no próprio corpo. Se a base já serviu de molde neste quadro, pinta numa cópia. */
 let pronto=base;
 if(base.molde){pronto=camada(w,alt);L=pronto.c;L.drawImage(base.el,0,0,w,alt,0,0,w,alt)}
 L.setTransform(1,0,0,1,0,0);L.globalCompositeOperation='source-atop';
 for(const q of st.ativos){
  if(q==='fire')banho(L,w,alt,'#ffb13c','#e8380f',.1,.5);
  else if(q==='ice')banho(L,w,alt,'#bfeaff','#3f9fe0',.34,.5);
  else if(q==='poison')banho(L,w,alt,'#7be04a','#1f7a2c',.2,.42);
  else if(q==='shadow')banho(L,w,alt,'#5a22a8','#1c0836',.34,.6);
  else if(q==='arcane')banho(L,w,alt,'#c98aff','#6d22c8',.24,.34);
  else if(q==='solar')banho(L,w,alt,'#fff0a0','#ff9a1e',.42,.26);
  else if(q==='wind')banho(L,w,alt,'#c4f6ff','#5fd8f0',.22,.16);
  else if(q==='blood')banho(L,w,alt,'#d8283a','#6e0c1c',.1,.46);
  else if(q==='electric'){L.globalAlpha=(op.flash!==false&&F(t/70)%5===0)?.6:.16;L.fillStyle='#fff3a0';L.fillRect(0,0,w,alt);L.globalAlpha=1}
 }
 if(pedra){
  // Virou mármore: a cor some, a luz fica, e uma trinca roxa atravessa o corpo.
  L.globalCompositeOperation='saturation';L.fillStyle='#808080';L.globalAlpha=1;L.fillRect(0,0,w,alt);L.globalCompositeOperation='destination-in';L.drawImage(base.el,0,0,w,alt,0,0,w,alt);L.globalCompositeOperation='source-atop';
  banho(L,w,alt,'#fff6e2','#a79cab',.6,.46);
  const seed=e._fxSeed??=(e.x*.7+e.y*1.3)%6.283;
  for(const [px,py,l] of [[.42,.3,9],[.6,.46,7],[.47,.62,6]]){
   let x=w*px,y=alt*py;
   for(let i=0;i<l;i++){L.fillStyle='#3a2f45';L.fillRect(R(x)-u,R(y),2*u,2*u);L.fillStyle='#d79bff';L.fillRect(R(x),R(y),u,2*u);x+=(P.sorte(seed,i+l)*2-1)*2.4*u;y+=2*u}
  }
 }else if(st.preso){
  banho(L,w,alt,'#a9e6ff','#2f86cc',.56,.74);
  // Faixas de reflexo presas ao gelo, na diagonal.
  L.fillStyle='#ffffff';
  for(const [p,g0,a] of [[.2,.07,.5],[.31,.025,.4],[.62,.05,.34]]){
   L.globalAlpha=a;
   for(let y=0;y<alt;y+=2*u)L.fillRect(R(w*p+(alt-y)*.35-w*.06),y,R(w*g0),2*u);
  }
  L.globalAlpha=1;
 }
 if(st.teia){
  if(st.teia>1)banho(L,w,alt,'#dfeeea','#9fb6b8',.04,.14);
  const T=teiaDe(e,st.teia),cx=(e.x*m.a+m.e)-x0,pe=(e.y+b.pe)*m.d+m.f-y0;
  if(e.classId)seda(L,e,cx,pe,k,T);else carimbo(L,e,cx,pe,k,'teia',T);
 }
 if(st.laco){
  const cx=(e.x*m.a+m.e)-x0,pe=(e.y+b.pe)*m.d+m.f-y0;
  if(e.classId)laco(L,e,cx,pe,k,st.laco,t);else carimbo(L,e,cx,pe,k,st.laco.tipo,null,st.laco,t);
 }
 if(h){
  const forte=op.flash===false?.3:1,tom=TOM[h.el];
  let a,cor=tom[1];
  if(h.leve)a=.3*(1-h.k);
  else if(h.k<.2&&h.claro){cor=h.crit?'#fff2b0':'#ffffff';a=h.f>=2||h.crit?.84:.6}
  else a=(h.claro?.5:.34)*(1-h.k);
  L.globalAlpha=a*forte;L.fillStyle=cor;L.fillRect(0,0,w,alt);L.globalAlpha=1;
 }
 if(corte){
  // Do lado de onde veio o golpe, um pouco para dentro do corpo.
  const raio=min(60,e.radius||16)*.62,dx=cos(corte.a.ang),dy=sin(corte.a.ang);
  const X=e.x-dx*raio+dx*9,Y=e.y-dy*raio*.7-raio*.3+dy*9;
  L.setTransform(k,0,0,k,0,0);
  g.MXAcertos.pinta(L,corte.a,'corpo',corte.k,(X*m.a+m.e-x0)/k,(Y*m.d+m.f-y0)/k);
  L.setTransform(1,0,0,1,0,0);
 }
 L.globalCompositeOperation='source-over';
 c.drawImage(pronto.el,0,0,w,alt,x0,y0,w,alt);
 c.restore();
 return true;
}

/* ── Partículas na frente do corpo ── */
function front(e,c,t){
 if(!e||e.dead)return;
 const op=cfg();
 // A quebra do gelo acontece uma vez, no quadro em que ele solta.
 if(e._fxPreso&&!e.frozen){
  e._fxPreso=false;
  if(op.particles!==false&&typeof spawnParts==='function'){
   const q=e._pedra;spawnParts(e.x,e.y-(e.radius||14)*.4,q?'#efe6d6':'#eafaff',q?11:7,q?66:52);spawnParts(e.x,e.y,q?'#8a7f8e':'#58b6f2',7,44);
  }
  e._pedra=false;
 }
 const nivel=e.frozen?0:nivelTeia(e);
 if(e._fxTeia&&!nivel){
  // A teia arrebenta: a seda cai do corpo uma vez só.
  if(e._fxTeia.nivel>1&&op.particles!==false&&typeof spawnParts==='function'){
   spawnParts(e.x,e.y-2,'#f4fffb',9,46);spawnParts(e.x,e.y+6,'#a9bfc0',6,34);
  }
  e._fxTeia=null;
 }
 if(!precisa(e)||op.particles===false)return;
 const st=estado(e);
 if(!st.preso&&!st.teia&&!st.ativos.length)return;
 if(op.motion)t=0;
 const r=max(10,min(54,e.radius||16)),seed=e._fxSeed??=(e.x*.7+e.y*1.3)%6.283;
 const x=e.x,y=e.y,g2=r>=28,chao=y+r*(g2?.72:.9),n=g2?2:1;
 const sobe=(cores,qtd,vel,alcance,tam)=>{
  for(let i=0;i<qtd;i++){
   const p=(t*vel+i/qtd+seed)%1,s=max(1,R(tam*(1-p*.7)));
   c.globalAlpha=p>.8?(1-p)*5:1;
   box(c,x+sin(seed+i*2.6)*r*.85+sin(p*7+i)*3,y+r*.3-p*r*alcance,s,s,cores[min(cores.length-1,F(p*cores.length))]);
  }
  c.globalAlpha=1;
 };
 c.save();
 if(st.preso){
  e._fxPreso=true;
  // Pedra não solta cristal: só um pó caindo.
  if(e._pedra)for(let i=0;i<4;i++){const q=(t*.0009+i*.29+seed)%1;c.globalAlpha=1-q;box(c,x+sin(seed+i*2.1)*r*.8,y-r*.5+q*r*1.6,2,3,i%2?'#efe6d6':'#8a7f8e');c.globalAlpha=1}
  // Cristais nascem colados no corpo, os altos por fora e os baixos na frente.
  const h=r*(g2?.74:1),larg=r*(g2?.8:1);
  if(!e._pedra)for(const [dx,f,l] of [[-.98,1,-.3],[.96,.84,.3],[-.72,.62,-.16],[.7,.7,.18],[-.34,.4,-.06],[.3,.46,.08]])
   P.crystal(c,x+dx*larg,chao+(abs(dx)<.5?5:abs(dx)<.9?3:0),h*f,max(2,h*f*.26),h*f*l);
  for(let i=0;i<3;i++){
   const q=(t*.0011+i*.37+seed)%1;
   if(q<.35)P.glint(c,R(x+sin(seed+i*2.3)*r*.8),R(y-r*(.1+i*.42)),q<.18?1:2);
  }
 }
 if(st.teia){
  // Fios grudados no chão. Eles esticam com o passo, arrebentam e grudam mais adiante.
  const T=teiaDe(e,st.teia),q=st.teia>1&&!leve?5:3,limite=r*2.2,S=P.sorte;
  for(let i=0;i<q;i++){
   let a=T.pontas[i];
   if(!a||hypot(a.x-x,(a.y-chao)*1.6)>limite){
    const n=(a?.n||0)+1,lado=i%2?1:-1,z=S(seed+i,n);
    if(a&&typeof spawnParts==='function')spawnParts(a.x,a.y,'#f4fffb',2,20);
    a=T.pontas[i]={n,x:x+lado*r*(1.15+z*.7),y:chao+r*(S(seed+i,n+50)-.42)*.9};
   }
   const lado=a.x<x?-1:1,X=x+lado*r*(.3+.1*(i%3)),Y=chao-r*(st.teia>1?.2+.24*i:.12+.1*i);
   const folga=max(0,r*1.9-hypot(a.x-X,a.y-Y))*.3+(op.motion?0:sin(t*.006+i*2)*1.1);
   P.fio(c,X,Y+1,a.x,a.y+1,folga,'#5f767c');P.fio(c,X,Y,a.x,a.y,folga,'#f4fffb');
   box(c,a.x-3,a.y,6,1,'#dceae7');box(c,a.x-1,a.y-1,3,3,'#f4fffb');box(c,a.x+lado*3,a.y+1,2,1,'#a9bfc0');
  }
 }
 for(const q of st.ativos){
  if(q==='fire'){
   // Brasas subindo e o fogo pegando nos pés.
   sobe(['#fff0a0','#ffb02e','#ff6a1c','#a8241a'],4+n*2,.0011,2.6,3);
   if(g.MXLandscape?.fire)for(const [d,k] of g2?[[-.5,.62],[.06,.8],[.54,.56]]:[[-.45,.42],[.45,.5]])
    g.MXLandscape.fire(c,x+d*r,chao+3,t+d*900,seed+d*5,['#d8381a','#ff8a24','#ffe27a'],k);
  }
  else if(q==='ice'){
   for(let i=0;i<3+n;i++){
    const p=(t*.0005+i*.29+seed)%1;
    c.globalAlpha=p<.1?p*10:1-p;
    const X=R(x+sin(seed+i*2.1+p*3)*r),Y=R(y-r*1.1+p*r*1.9);
    box(c,X-1,Y,3,1,'#f2fcff');box(c,X,Y-1,1,3,'#f2fcff');
   }
   c.globalAlpha=1;
   for(const s of [-1,1])for(const [d,f] of [[.74,1],[.5,.6]])P.crystal(c,x+s*r*d*(g2?.86:1),chao+(f<1?3:1),r*(g2?.34:.46)*f,max(2,r*.11*f),s*3*f);
  }
  else if(q==='poison')for(let i=0;i<3+n;i++){
   const p=(t*.00055+i*.27+seed)%1;
   c.globalAlpha=p>.85?(1-p)*6:.95;
   P.bubble(c,x+sin(seed+i*1.9)*r*.75,y+r*.3-p*r*1.8,1+F(p*(g2?4:2.6)),'#63d63f','#efffd0');
  }
  else if(q==='electric'){
   const passo=F(t/85);
   for(let i=0;i<1+n;i++){
    const a=seed+i*2.4+passo*1.7,b=a+.9+.5*sin(passo+i);
    const l=g2?.74:.95,X=x+cos(a)*r*l,Y=y-r*.25+sin(a)*r*.9;
    P.bolt(c,X,Y,x+cos(b)*r*(l+.2),y-r*.25+sin(b)*r*1.05,passo+i,'#ffcf2e','#fffef0',g2?3:2);
   }
  }
  else if(q==='shadow')sobe(['#b98aff','#7a3cd0','#2a0d4a'],3+n,.0005,2.1,3);
  else if(q==='arcane')for(let i=0;i<3;i++){
   const a=t*.0026+i*PI*2/3+seed,Y=y-r*.2+sin(a)*r*.5;
   c.globalAlpha=sin(a)<-.2?.4:1;
   P.diamond(c,x+cos(a)*r*1.2,Y,g2?4:3,'#b45cff','#fbeaff');
  }
  else if(q==='solar')sobe(['#fffbe0','#ffd65a','#ff9a1e'],3+n,.0009,2.4,2);
  else if(q==='wind')for(let i=0;i<2;i++){
   const p=(t*.0013+i*.5+seed)%1,Y=y+r*(.5-p*1.4);
   c.globalAlpha=sin(PI*p);
   for(let j=0;j<14;j++){
    const a=p*9+j*.16+i*PI;
    box(c,x+cos(a)*r*1.15,Y+sin(a)*r*.32,j<5?1:2,1,j>9?'#ffffff':'#9beefa');
   }
  }
  else if(q==='blood')for(let i=0;i<2+n;i++){
   const p=(t*.0009+i*.36+seed)%1,X=R(x+sin(seed+i*2.2)*r*.6);
   c.globalAlpha=1;
   if(p<.86)box(c,X,y+r*.1+p*p*r*.9,2,3,'#d8283a');
   else box(c,X-2,chao,6,1,'#8f1226');
  }
 }
 c.restore();
}
// Postura rompida: três estrelas tontas em volta da cabeça.
function tonto(e,c,t){
 const r=max(12,e.radius||16),y=e.y-r*(r>=28?1.75:1.9);
 for(let i=0;i<3;i++){
  const a=t*.005+i*PI*2/3;
  P.glint(c,R(e.x+cos(a)*r*.62),R(y+sin(a)*r*.2),sin(a)>0?2:1,'#ffe27a');
 }
}
g.MXBodyFx={paint,front,golpe,marcar,tonto,estado,precisa,quadro,TOM};
})(typeof window!=='undefined'?window:globalThis);
