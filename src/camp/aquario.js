/* Aquário do Píer: cada espécie que você já pescou nada aqui, do tamanho do seu recorde.
   A lista ao lado mostra os centímetros; tocar num nome aponta o peixe, tocar no vidro assusta todo mundo. */
(function(g){
'use strict';
const {round:R,floor:F,sin,cos,PI,min,max,abs,random}=Math;
const TINTA='#03060c',parado=()=>!!g.MXWorld?.cfg?.motion;
const BRONCA=['Iara: não bate no vidro. Eles acham que é a cobrança.','Iara: mais uma batida e eu te ponho aí dentro. Tem castelo.','Iara: o bagre estava quase dormindo. Oito anos tentando.','Iara: você gosta quando batem na SUA casa? Ah, é. Mora numa barraca.'];
let peixes=[],fundo=null,chave='',foco='',batidas=0,antes=0,ondas=[],tanque=null;

const vistos=()=>FISH_DEFS.filter(f=>_fishSeen(f.id));
const cm=id=>CampBonds.data.records[id]||0;
function abre(){
 if(fishingState?.phase!=='idle')return;
 fishingState={phase:'aquario'};_fishSceneState.phase='idle';foco='';batidas=0;peixes=[];ondas=[];
 _setFishPhase('aquario');
 const v=vistos(),maior=v.slice().sort((a,b)=>cm(b.id)-cm(a.id))[0];
 _setFishStatus(v.length?v.length+' de '+FISH_DEFS.length+' espécies.'+(cm(maior.id)?' Maior: '+maior.name+', '+cm(maior.id)+' cm.':''):'Vazio. Só o castelo e a sua esperança.');
 const w=document.getElementById('fish-mg-wrap');
 w.innerHTML='<div class="fp-lista">'+FISH_DEFS.map(f=>{
  const ok=_fishSeen(f.id);
  return '<button type="button" class="fp-linha'+(ok?'':' falta')+'" '+(ok?'data-peixe="'+f.id+'"':'disabled')+' style="--cor:'+FISH_RARITY_COL[f.rarity]+'">'+CampFishArt.html(f.id,{sombra:ok?'':'#22314f'})+
   '<span>'+(ok?f.name:'???')+'</span><b>'+(ok?(cm(f.id)?cm(f.id)+' cm':'sem medida'):f.loc==='qualquer'?'Toda água':FISH_LOC_INFO[f.loc].label)+'</b></button>'}).join('')+
  '</div><div class="fp-acoes"><button type="button" class="fp-btn ouro" data-volta>Voltar a pescar</button></div>';
 for(const b of w.querySelectorAll('[data-peixe]'))b.onclick=()=>{foco=foco===b.dataset.peixe?'':b.dataset.peixe;for(const o of w.querySelectorAll('[data-peixe]'))o.classList.toggle('agora',o.dataset.peixe===foco);Audio.reforged('select')};
 w.querySelector('[data-volta]').onclick=()=>fecha();
 const cena=document.getElementById('fish-scene-canvas');
 cena.onpointerdown=e=>bate(e.clientX,e.clientY);
 fishingState.off=()=>{cena.onpointerdown=null;peixes=[]};
}
function fecha(){fishingState?.off?.();_fishIdle()}
function bate(x,y){
 if(!tanque||x<tanque.x||x>tanque.x+tanque.w||y<tanque.y||y>tanque.y+tanque.h)return;
 ondas.push({x,y,t:0});batidas++;Audio.reforged('back');
 for(const p of peixes){const d=Math.hypot(p.x-x,p.y-y)||1;if(d<340){p.susto=1.2;p.dir=p.x<x?-1:1;p.vy=(p.y-y)/d*90}}
 if(batidas%3===0)_setFishStatus(BRONCA[(batidas/3-1)%BRONCA.length]);
}
/* O tanque é pintado uma vez por tamanho de tela, em pixels de 2. */
function pinta(w,h,t){
 const k=w+'x'+h+'x'+t.w;if(k===chave)return fundo;chave=k;
 const V=g.FishingView,W=R(w/2),H=R(h/2),X=R(t.x/2),Y=R(t.y/2),L=R(t.w/2),A=R(t.h/2);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),cx=(x,y,l,a,cor)=>{c.fillStyle=cor;c.fillRect(x,y,l,a)};
 // Parede de tábua e móvel.
 cx(0,0,W,H,'#121a30');
 for(let y=0,n=0;y<H;y+=18,n++){cx(0,y,W,1,'#0a1020');cx(0,y+1,W,1,'#1c2743');for(let x=(n%2)*46+F(V.acaso(n)*30);x<W;x+=92)cx(x,y,1,18,'#0a1020')}
 const pe=Y+A;cx(X-10,pe+2,L+20,H-pe,'#2a1a24');cx(X-14,pe,L+28,7,TINTA);cx(X-13,pe+1,L+26,5,'#8a5530');cx(X-13,pe+1,L+26,1,'#c98a4c');
 for(let x=X-4;x<X+L;x+=54){cx(x,pe+12,46,H,'#3c2430');cx(x,pe+12,46,1,'#5c3a3c');cx(x+20,pe+20,6,3,'#d9ad52')}
 // Água, luz, areia, pedra.
 V.mergulho(c,X,Y,L,A,['#4fa8d8','#3a8ac2','#2a6ba6','#1d4f86','#153a68']);
 c.save();c.beginPath();c.rect(X,Y,L,A);c.clip();
 c.globalAlpha=.1;for(let i=0;i<5;i++){c.fillStyle='#eaf6ff';const x=X+L*(.08+i*.2);c.beginPath();c.moveTo(x,Y);c.lineTo(x+14,Y);c.lineTo(x+44,Y+A);c.lineTo(x-4,Y+A);c.fill()}c.globalAlpha=1;
 for(let x=0;x<L;x++){const a=9+R(3*sin(x*.05)+2*sin(x*.13));cx(X+x,Y+A-a,1,a,'#c9a56a');cx(X+x,Y+A-a,1,2,'#ecd49a');if(V.acaso(x)>.8)cx(X+x,Y+A-F(V.acaso(x+9)*a),1,1,'#8f6c3e')}
 V.pedras(c,X+R(L*.62),Y+A-4,R(L*.17),['#2c3a55','#4d6188','#7f97bd'],7);V.pedras(c,X+R(L*.02),Y+A-4,R(L*.1),['#2c3a55','#4d6188','#7f97bd'],3);
 // Castelinho.
 const u=X+R(L*.2),v=Y+A-9,torre=(x,l,a)=>{cx(x-1,v-a-1,l+2,a+4,'#1a2340');for(let j=0;j<a+3;j+=4)for(let i=0;i<l;i+=6)cx(x+i,v-a+j,min(5,l-i),3,(i+j)%5?'#7f97bd':'#a9bfe0');cx(x,v-a,1,a+3,'#c6d8f2');for(let i=0;i<l;i+=4)cx(x+i,v-a-3,2,3,'#8fa7cc')};
 torre(u,13,34);torre(u+32,13,27);torre(u+11,23,18);cx(u+17,v-10,11,13,'#0b1426');cx(u+18,v-12,9,2,'#0b1426');cx(u+4,v-26,5,6,'#0b1426');cx(u+36,v-20,5,6,'#0b1426');cx(u+6,v-46,1,12,'#d9ad52');cx(u+7,v-46,9,3,'#cf4a62');cx(u+7,v-43,6,2,'#8e2c42');
 // Baú.
 const b=X+R(L*.52);cx(b-1,v-13,27,16,TINTA);cx(b,v-12,25,6,'#8a5530');cx(b,v-12,25,1,'#c98a4c');cx(b,v-5,25,7,'#6b3f26');cx(b+2,v-7,21,2,'#ffe493');for(const x of [3,20])cx(b+x,v-12,2,14,'#d9ad52');cx(b+11,v-5,4,4,'#d9ad52');
 // Placa.
 const p=X+R(L*.86);cx(p+9,v-14,3,17,'#6b3f26');cx(p-1,v-27,25,15,TINTA);cx(p,v-26,23,13,'#b9824a');cx(p,v-26,23,1,'#e8bb7c');for(const [y,l] of [[-23,17],[-20,13],[-17,16]])cx(p+3,v+y,l,1,'#4a2a18');
 c.restore();
 return fundo=cv;
}
function moldura(c,t){
 const f=(x,y,l,a,cor)=>{c.fillStyle=cor;c.fillRect(R(x),R(y),R(l),R(a))};
 f(t.x,t.y,t.w,4,'#d6f5ff');
 for(const [x,l] of [[t.x-8,8],[t.x+t.w,8]]){f(x-2,t.y-10,l+4,t.h+12,TINTA);f(x,t.y-8,l,t.h+8,'#9c6420');f(x,t.y-8,2,t.h+8,'#f5c95a')}
 f(t.x-18,t.y-32,t.w+36,28,TINTA);f(t.x-16,t.y-30,t.w+32,24,'#6b3f26');f(t.x-16,t.y-30,t.w+32,2,'#c98a4c');f(t.x-16,t.y-10,t.w+32,4,'#f5c95a');
 c.globalAlpha=.16;for(const [x,l] of [[.05,14],[.075,6]]){for(let i=0;i<t.h*.6;i+=4)f(t.x+t.w*x+(t.h*.6-i)*.3,t.y+20+i,l,4,'#ffffff')}c.globalAlpha=1;
}
function povoa(t,e){
 peixes=vistos().map((f,i)=>{
  const rei=f.id==='celestial'&&g.MXLendario,q=rei?e:max(1,min(e+1,R(1+(cm(f.id)-22)/38)))+e-1;
  return {f,rei,q,x:t.x+t.w*(.1+.8*FishingView.acaso(i*3+2)),y:t.y+t.h*(.14+.6*((i*.37)%1)),alt:.14+.6*((i*.37)%1),dir:i%2?1:-1,v:(rei?16:22+f.spd*12)*(e+.4),vy:0,susto:0,fase:i*1.7};
 }).sort((a,b)=>a.q-b.q);
}
function desenha(c,w,h,agora){
 const caixa=document.getElementById('fish-panel-wrap').getBoundingClientRect(),pe=h>w,e=w>=900?2:1,t={x:pe?22:R(w*.025)+14,y:e>1?64:44};
 t.w=(pe?w-22:caixa.left-R(w*.02)-14)-t.x;t.h=(pe?caixa.top-26:h*(e>1?.84:.86))-t.y;tanque=t;
 const novo=performance.now(),dt=min(.05,max(0,(novo-antes)/1000));antes=novo;
 if(!peixes.length&&vistos().length)povoa(t,e);
 c.imageSmoothingEnabled=false;c.drawImage(pinta(w,h,t),0,0,w,h);
 c.save();c.beginPath();c.rect(t.x,t.y,t.w,t.h);c.clip();
 const T=parado()?0:agora;
 c.save();c.translate(t.x,t.y+t.h-16);c.scale(2,2);
 for(let i=0;i<9;i++)g.FishingView.algas(c,{planta:i%3?['#1d6a57','#3fa577']:['#7a2f5c','#cf6796']},R(t.w/2*[.05,.09,.15,.38,.42,.48,.68,.78,.95][i]),0,14+(i*7)%19,T,i*2);
 c.restore();
 // Bolhas do baú.
 for(let i=0;i<9;i++){const k=((T*.00016)+i/9)%1,x=t.x+t.w*.52+26+sin(k*14+i)*7,y=t.y+t.h-46-k*(t.h-60),r=i%3?4:6;c.fillStyle='#bfe6ff';c.globalAlpha=.75;c.fillRect(R(x),R(y),r,r);c.fillStyle='#ffffff';c.fillRect(R(x),R(y),2,2)}
 c.globalAlpha=1;
 for(const p of peixes){
  const larg=(p.rei?136:40)*p.q,m=larg/2+8;p.susto=max(0,p.susto-dt);
  if(!parado()){p.x+=p.dir*p.v*(1+p.susto*3.4)*dt;p.vy*=Math.pow(.2,dt);const casa=t.y+t.h*p.alt+sin(agora*.0006+p.fase)*t.h*.06;p.y+=p.vy*dt+(casa-p.y)*min(1,dt*.7)}
  if(p.x<t.x+m)p.dir=1,p.x=max(p.x,t.x+m-larg*.4);else if(p.x>t.x+t.w-m)p.dir=-1,p.x=min(p.x,t.x+t.w-m+larg*.4);
  p.y=max(t.y+(p.rei?50*p.q:16*p.q),min(t.y+t.h-(p.rei?30+44*p.q:44),p.y));
  const apagado=foco&&foco!==p.f.id;c.globalAlpha=apagado?.3:1;
  if(p.rei)MXLendario.corpo(c,p.x,p.y,p.q,0,0,null,T,p.dir>0);
  else CampFishArt.desenhar(c,p.f.id,p.x,p.y,{escala:p.q,vira:p.dir<0,quadro:F(T/(p.susto?60:150))+R(p.fase)});
  c.globalAlpha=1;
 }
 // Etiquetas com o recorde, por cima de todo mundo.
 for(const p of peixes){
  c.globalAlpha=foco&&foco!==p.f.id?.35:1;
  const txt=(foco===p.f.id?p.f.name+' · ':'')+(cm(p.f.id)?cm(p.f.id)+' cm':'?');
  c.font=(e>1?16:8)+'px "Vigil Pixel",monospace';const l=R(c.measureText(txt).width),y=R(p.y+(p.rei?46*p.q:13*p.q)+4),x=max(t.x+4,min(t.x+t.w-l-12,R(p.x-l/2)));
  c.fillStyle='#060d1cc8';c.fillRect(x-4,y,l+8,e>1?20:11);c.fillStyle=foco===p.f.id?'#fbe7a6':'#dbe5f0';c.textBaseline='top';c.fillText(txt,x,y+(e>1?2:1));c.globalAlpha=1;
 }
 for(const o of ondas){o.t+=dt;g.FishingView.ondas(c,o.x,o.y,o.t*1500,2,1)}ondas=ondas.filter(o=>o.t<.9);
 c.restore();moldura(c,t);
}
g.CampAquario={abre,fecha,desenha,get peixes(){return peixes}};
})(globalThis);
