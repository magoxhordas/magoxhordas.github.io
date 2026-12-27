/* ══ MINIMAPA DA ARENA ══
   O chão é uma miniatura do cenário de verdade, e em cima dele tudo se mexe:
   inimigos, chefe, armadilhas armando, o túnel do Devorador, tesouros e
   objetivos piscando. A moldura muda de cor quando o perigo é grande.

   M, ou um toque no mapa, alterna entre o tamanho normal e o ampliado.
   Publica em VigilCanvas.map onde o mapa começa; o combo se apoia nisso. */
(function(g){
'use strict';
const {round:R,max,min,abs,floor:F}=Math;
const NORMAL=112,GRANDE=224,MARGEM=6,BORDA=4;
// No celular deitado o mapa mora no alto, ao lado da pausa, medido em pixels da HUD (VigilCanvas.k).
const NORMAL_BANDA=64,GRANDE_BANDA=128;
const ESCURO='#03060c';
const V=g.MXView||{w:640,h:480};
const DIRECAO={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};

/* Ícones 5×5 ou 7×7: cada letra é uma cor da paleta ao lado. */
const ICONES={
 bau:{cor:{a:'#fbe7a6',b:'#b88a33',c:'#5b3512'},px:['.aaa.','abbba','ccacc','bbabb','ccccc']},
 santuario:{cor:{a:'#d9ffd9',b:'#5fc487'},px:['..b..','..a..','baaab','..a..','..b..']},
 runa:{cor:{a:'#e8fbff',b:'#57b7e6'},px:['..b..','.bab.','baaab','.bab.','..b..']},
 objetivo:{cor:{a:'#fff3c4',b:'#ffc95c'},px:['...b...','..bab..','.ba.ab.','ba...ab','.ba.ab.','..bab..','...b...']},
 evento:{cor:{a:'#fff3c4',b:'#ffb23d'},px:['.bab.','.bab.','.bab.','..b..','.bab.']},
 chefe:{cor:{a:'#ffd9d9',b:'#e0455f',c:'#7a1730'},px:['.aaaaa.','aabbbaa','a..b..a','a..b..a','.bb.bb.','.cb.bc.','..c.c..']},
};

// Tamanho de cada pixel dos ícones: dobra no mapa ampliado.
let esc=1;
let larga=NORMAL,ampliado=false,area=null,ultimo=0;
let mini=null,miniDe=null,miniK=0;

try{ampliado=g.SaveSystem?.readText('mapa_ampliado','0')==='1';if(ampliado)larga=GRANDE}catch(_){}

/* Reduz o chão já pintado da arena. Só refaz quando muda a arena ou o tamanho. */
function chao(w,k,mw,mh){
 const origem=g.MXLandscape?.chao?.();
 if(!origem||!origem.width)return null;
 if(mini&&miniDe===origem&&miniK===mw)return mini;
 mini??=document.createElement('canvas');mini.width=mw;mini.height=mh;miniDe=origem;miniK=mw;
 const c=mini.getContext('2d');
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(origem,0,0,origem.width,origem.height*(w.h/(origem.height*2)),0,0,mw,mh);
 // Puxa o chão para o azul da HUD sem apagar o desenho dele: areia e lava eram
 // da mesma cor dos inimigos, e o ponto vermelho sumia.
 c.globalCompositeOperation='color';c.globalAlpha=.82;c.fillStyle='#3c66a8';c.fillRect(0,0,mw,mh);
 c.globalCompositeOperation='source-over';c.globalAlpha=1;
 c.fillStyle='rgba(7,15,36,.4)';c.fillRect(0,0,mw,mh);
 const b=w.bounds,l=R(b.l*k),t=R(b.t*k),r=R(b.r*k),d=R(b.b*k);
 c.fillStyle='rgba(3,6,12,.62)';
 c.fillRect(0,0,mw,t);c.fillRect(0,d,mw,mh-d);c.fillRect(0,t,l,d-t);c.fillRect(r,t,mw-r,d-t);
 return mini;
}

function icone(c,nome,x,y,brilho=1){
 const {cor,px}=ICONES[nome],n=px.length,x0=R(x)-(n*esc>>1),y0=R(y)-(n*esc>>1);
 c.save();
 c.fillStyle=ESCURO;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++)if(px[j][i]!=='.')c.fillRect(x0+i*esc-1,y0+j*esc-1,esc+2,esc+2);
 c.globalAlpha*=brilho;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=cor[px[j][i]];if(v){c.fillStyle=v;c.fillRect(x0+i*esc,y0+j*esc,esc,esc)}}
 c.restore();
}

/* Losango de um pixel que se abre a partir do ponto, como um sonar. */
function onda(c,x,y,r,cor,alfa){
 if(alfa<=0||r<1)return;
 c.save();c.globalAlpha*=alfa;c.fillStyle=cor;x=R(x);y=R(y);r=R(r);
 for(let i=0;i<=r;i++){const j=r-i;c.fillRect(x+i,y-j,1,1);c.fillRect(x-i,y-j,1,1);c.fillRect(x+i,y+j,1,1);c.fillRect(x-i,y+j,1,1)}
 c.restore();
}

function ponto(c,x,y,lado,cor){
 lado+=esc-1;const a=R(x-lado/2),b=R(y-lado/2);
 c.fillStyle=ESCURO;c.fillRect(a-1,b-1,lado+2,lado+2);
 c.fillStyle=cor;c.fillRect(a,b,lado,lado);
}

/* O herói é uma seta de pixel que aponta para onde ele olha. */
function heroi(c,x,y,dir,cor){
 const [dx,dy]=DIRECAO[dir]||DIRECAO.down;x=R(x);y=R(y);
 const partes=[[0,0,1],[dx,dy,1],[dx*2,dy*2,1],[-dy,dx,0],[dy,-dx,0],[-dy-dx,dx-dy,0],[dy-dx,-dx-dy,0]];
 c.fillStyle=ESCURO;for(const [a,b] of partes)c.fillRect(x+a*esc-1,y+b*esc-1,esc+2,esc+2);
 for(const [a,b,claro] of partes){c.fillStyle=claro?'#ffffff':cor;c.fillRect(x+a*esc,y+b*esc,esc,esc)}
}

/* Só os quatro cantos do que a câmera mostra: informa sem riscar o mapa. */
function cantos(c,x,y,w,h){
 const n=max(3,R(w*.12));c.fillStyle='#b9d2f2';
 for(const [a,b,sx,sy] of [[x,y,1,1],[x+w-1,y,-1,1],[x,y+h-1,1,-1],[x+w-1,y+h-1,-1,-1]]){
  c.fillRect(sx>0?a:a-n+1,b,n,1);c.fillRect(a,sy>0?b:b-n+1,1,n);
 }
}

/* O painel dos heróis é DOM e ocupa mais da arena em tela pequena ou a dois:
   o mapa ampliado vai só até onde ele termina. Medido poucas vezes por segundo. */
let livre=GRANDE,medidoEm=-1e6,reserva=0,banda=null;
function espaco(agora){
 if(agora-medidoEm<350)return livre;
 medidoEm=agora;reserva=0;banda=null;
 const tela=document.getElementById('canvas')?.getBoundingClientRect();
 if(!tela?.width)return livre=GRANDE;
 // Celular deitado: embaixo à direita mora o polegar da esquiva. O mapa sobe para o canto
 // de cima, à esquerda da pausa; o combo fica logo acima da coluna de botões.
 if(document.body.classList.contains('vg-band')){
  const hk=g.VigilCanvas?.k||1,sx=V.w/hk/tela.width,sy=V.h/hk/tela.height;
  const pausa=document.querySelector('#mobile-controls [data-mobile-action="pause"]')?.getBoundingClientRect();
  const tem=pausa&&pausa.width>0;
  let apoio=R(V.h/hk)-MARGEM;
  for(const el of document.querySelectorAll('#mobile-controls :is([data-mobile-action="dash"],[data-mobile-action="ult"]),#mobile-context-btn.ativo,#campaign-action-button.visible,#blessings-hud')){
   const r=el.getBoundingClientRect();if(r.width&&r.height)apoio=min(apoio,R((r.top-tela.top)*sy)-3);
  }
  banda={dir:tem?R((tela.right-pausa.left)*sx)+3:MARGEM,topo:tem?max(MARGEM,R((pausa.top-tela.top)*sy)):MARGEM,apoio};
  return livre=GRANDE_BANDA;
 }
 // No celular os botões e o objetivo ficam por cima da arena: o mapa e o combo param antes deles.
 if(document.body.classList.contains('mobile-gameplay-active')){
  for(const el of document.querySelectorAll('#mobile-controls .mobile-action-btn,#campaign-objective-panel')){
   const r=el.getBoundingClientRect();
   if(r.width&&r.left>tela.left+tela.width*.5&&r.bottom>tela.top+tela.height*.55)reserva=max(reserva,R((tela.right-r.left)*V.w/tela.width));
  }
 }
 let direita=0;
 for(const el of document.querySelectorAll('#vg-hud .vh-card')){
  const r=el.getBoundingClientRect();
  if(r.width&&r.bottom>tela.top+tela.height*.5)direita=max(direita,(r.right-tela.left)*V.w/tela.width);
 }
 return livre=min(GRANDE,max(NORMAL+24,F((V.w-reserva-MARGEM-BORDA*2-direita-6)/2)*2));
}

function soterrado(e){return e.isBurrower&&e.burrowState==='burrowing'||e._campaignEmergingMs>0}

function desenhar(c,t){
 const w=g.MXWorld,cam=g.MXCamera,VC=g.VigilCanvas;
 if(!w?.bounds)return;
 const parado=w.cfg.motion,agora=performance.now();
 // Abre e fecha em passos curtos em vez de trocar de tamanho num estalo.
 const hk=VC?.k||1,VW=V.w/hk,VH=V.h/hk;
 const cabe=espaco(agora),normal=banda?NORMAL_BANDA:NORMAL,maior=ampliado?cabe:banda?GRANDE_BANDA:GRANDE,alvo=ampliado?maior:normal,dt=min(64,agora-ultimo);ultimo=agora;
 larga=parado||abs(alvo-larga)<2?alvo:larga+(alvo-larga)*(1-Math.exp(-dt/55));
 esc=larga>(banda?100:170)?2:1;
 const mw=R(larga/2)*2,k=mw/w.w,mh=R(w.h*k);
 const aw=mw+BORDA*2,ah=mh+BORDA*2;
 const fx=banda?R(VW)-banda.dir-aw:VW-reserva-MARGEM-aw,fy=banda?banda.topo:VH-MARGEM-ah,x=fx+BORDA,y=fy+BORDA;
 // area fica em pixels lógicos do jogo: é com ela que o toque no mapa é conferido.
 area={x:fx*hk,y:fy*hk,w:aw*hk,h:ah*hk};
 // Celular estreito: a barra do chefe e o mapa não cabem lado a lado no alto. Durante a luta o mapa sai.
 const bb=VC?.boss;
 // O combo continua acima do dash, como se o mapa estivesse lá.
 if(banda&&bb&&agora-bb.at<300&&area.x<bb.x1&&area.x+area.w>bb.x0&&area.y<bb.y1){area=null;if(VC){VC.map.top=banda.apoio;VC.map.right=0;VC.map.at=agora}return}

 const vivos=campaignSharedPlayers().filter(p=>p&&!p.dead);
 const atras=vivos.map(p=>cam.screen(p)).some(p=>p.x>area.x-10&&(banda?p.y<area.y+area.h+14:p.y>area.y-14));
 const pisca=parado||F(t/180)%2===0,pulso=parado?1:.5+.5*Math.sin(t*.006);
 const chefe=[bossMajor,petBoss].find(b=>b&&!b.dead&&!b.tamed);
 const tremor=campaignObjectives.getTremor?.();
 const perigo=w.zones.some(z=>(z.hot||z.warning)&&vivos.some(p=>w.dist(p,z)<z.radius+26));
 const alerta=tremor&&tremor.phase!=='rastro'||perigo;

 c.save();
 if(hk!==1)c.scale(hk,hk);
 if(atras)c.globalAlpha=.38;
 if(VC){VC.frame(c,fx,fy,aw,ah,alerta&&pisca?'gold':chefe?'fury':'plate');VC.map.top=banda?banda.apoio:fy;VC.map.right=banda?0:reserva;VC.map.at=agora}
 else{c.fillStyle='#051328d2';c.fillRect(fx,fy,aw,ah)}
 c.save();c.beginPath();c.rect(x,y,mw,mh);c.clip();
 const px=v=>x+v*k,py=v=>y+v*k;

 const fundo=chao(w,k,mw,mh);
 if(fundo)c.drawImage(fundo,x,y);
 else{const b=w.bounds;c.fillStyle='#1a2843';c.fillRect(R(px(b.l)),R(py(b.t)),R((b.r-b.l)*k),R((b.b-b.t)*k))}

 // Armadilhas do chão: só aparecem quando começam a armar.
 if(!campaignEvents.isActive()&&!bossRushMode)for(const z of w.zones){
  if(!z.hot&&!z.warning)continue;
  const r=max(3,R(z.radius*k)),a=R(px(z.x)),b=R(py(z.y));
  c.save();c.globalAlpha*=z.hot?.95:pisca?.75:.35;c.fillStyle=z.hot?'#ff5a3c':'#ffb35a';
  for(let j=-r;j<=r;j++){const n=r-abs(j);if(z.hot)c.fillRect(a-n,b+j,n*2+1,1);else{c.fillRect(a-n,b+j,1,1);c.fillRect(a+n,b+j,1,1)}}
  c.restore();
 }

 // O túnel do Devorador: a faixa pisca no aviso e o verme corre por ela.
 if(tremor){
  const b=w.bounds,h=max(3,R(tremor.alcance*2*k)),a=R(py(tremor.y)-h/2);
  c.save();
  c.globalAlpha*=tremor.phase==='rastro'?.35*max(0,tremor.timer/tremor.total):pisca?.8:.45;
  c.fillStyle=tremor.phase==='telegraph'?'#ffb23d':'#e0653a';
  c.fillRect(R(px(b.l)),a,R((b.r-b.l)*k),1);c.fillRect(R(px(b.l)),a+h-1,R((b.r-b.l)*k),1);
  for(let i=R(px(b.l));i<px(b.r);i+=3)c.fillRect(i+(tremor.sentido>0?1:0),a+(F(i/3)%2?1:2),1,h-3);
  c.restore();
  if(tremor.phase==='action'){ponto(c,px(tremor.x),py(tremor.y),4,'#ffd27a');ponto(c,px(tremor.x-tremor.sentido*46),py(tremor.y),3,'#b7702c')}
 }

 cantos(c,R(px(cam.x)),R(py(cam.y)),R(V.w*k/cam.z),R(V.h*k/cam.z));

 // Na tempestade de areia o mapa também perde quem está longe do herói.
 const tempestade=campaignObjectives.getCurrentDefinition?.()?.id==='sandstorm';
 const visto=o=>!tempestade||vivos.some(p=>w.dist(p,o)<150);

 for(const o of w.props){
  if(o.dead)continue;
  if(o.type==='vault')icone(c,'bau',px(o.x),py(o.y));
  else if(o.type==='shrine'&&!o.gasto)icone(c,'santuario',px(o.x),py(o.y),.65+.35*pulso);
  else if(o.type==='rune'&&!o.gasto)icone(c,'runa',px(o.x),py(o.y),.65+.35*pulso);
 }
 for(const m of coins)if(!m.dead&&visto(m)){c.fillStyle='#ffd866';c.fillRect(R(px(m.x)),R(py(m.y)),1,1)}

 for(const e of enemies){
  if(e.dead||soterrado(e)||!visto(e))continue;
  if(e.isElite)ponto(c,px(e.x),py(e.y),4,pisca?'#ffd27a':'#ff8d3c');
  else ponto(c,px(e.x),py(e.y),3,'#ff5266');
 }

 const salto=parado?0:R(pulso);
 for(const o of campaignObjectives.getTodosAlvos()){
  if(!parado)onda(c,px(o.x),py(o.y),3+(t*.006+o.x)%6,'#ffc95c',.7*(1-((t*.006+o.x)%6)/6));
  icone(c,'objetivo',px(o.x),py(o.y)-salto);
 }
 const no=campaignEvents.getNode();
 if(no&&!no.dead)icone(c,'evento',px(no.x),py(no.y)-salto);

 for(const p of vivos){
  const cor=g.MXAnimation?.colors[p.classId]||'#77c4ea',f=(t%1700)/1700;
  if(!parado)onda(c,px(p.x),py(p.y),2+f*15,cor,.8*(1-f));
 }
 for(const p of [currentPet,currentPet2])if(p&&!p.dead)ponto(c,px(p.x),py(p.y),2,'#9df0d0');
 for(const b of [bossOrc,bossSkel,bossSpider,bossMajor,petBoss]){
  if(!b||b.dead||b.tamed||g.MXFeras?.oculta(b))continue; // no escuro o mapa também não entrega a pantera
  if(!parado)onda(c,px(b.x),py(b.y),4+(t%900)/900*9,'#ff5d6c',1-(t%900)/900);
  icone(c,'chefe',px(b.x),py(b.y)-salto);
 }
 for(const p of vivos)heroi(c,px(p.x),py(p.y),p.dir,g.MXAnimation?.colors[p.classId]||'#77c4ea');

 if(tempestade){
  // Grãos de areia correndo por cima do mapa.
  c.fillStyle='#d8a860';
  for(let i=0;i<46;i++){const a=(i*37+(parado?0:t*.05*(1+i%3)))%mw,b=(i*23+(i%5)*11)%mh;c.globalAlpha=(atras?.38:1)*(.35+.1*(i%4));c.fillRect(x+R(a),y+R(b),2+i%3,1)}
 }
 c.restore();

 if(VC?.ready&&ampliado&&mw>maior-8){
  c.fillStyle='rgba(3,6,12,.82)';c.fillRect(x,y,mw,15);c.fillStyle='#223351';c.fillRect(x,y+15,mw,1);
  VC.text(c,String(w.names[w.arena]||'').toUpperCase(),x+4,y+11,'#dbe5f0');
 }
 // Etiqueta da tecla, só onde existe teclado.
 if(VC&&!document.body.classList.contains('mobile-gameplay-active')){
  const a=fx+aw-13,b=fy-3;
  c.fillStyle=ESCURO;c.fillRect(a,b,11,11);c.fillStyle='#5a79a8';c.fillRect(a+1,b+1,9,9);c.fillStyle='#17233a';c.fillRect(a+2,b+2,8,8);
  VC.text(c,'M',a+3,b+9,'#dbe5f0');
 }
 c.restore();
}

function alternar(){
 ampliado=!ampliado;
 try{g.SaveSystem?.writeText('mapa_ampliado',ampliado?'1':'0');Audio.reforged('hover')}catch(_){}
 return ampliado;
}
/* O evento caiu em cima do mapa que está na tela agora? */
function dentro(e){
 if(!area||performance.now()-ultimo>400||e.target?.id!=='canvas')return false;
 const r=e.target.getBoundingClientRect();
 const x=(e.clientX-r.left)*V.w/r.width,y=(e.clientY-r.top)*V.h/r.height;
 return x>=area.x&&x<=area.x+area.w&&y>=area.y-4&&y<=area.y+area.h;
}

const jogando=()=>typeof state!=='undefined'&&state==='playing'&&performance.now()-ultimo<400;
g.addEventListener('click',e=>{if(e.detail&&jogando()&&dentro(e))alternar()});
g.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.key?.toLowerCase()!=='m'||!jogando())return;
 if(e.target.closest?.('input,textarea,select,[contenteditable="true"],dialog'))return;
 alternar();
});

g.MXMiniMapa=Object.freeze({desenhar,alternar,dentro,get ampliado(){return ampliado},get area(){return area}});
})(window);
