// Optional full-map view. Only loaded through ?mapas=1, outside an expedition.
(function(){
 'use strict';
 const entries=[
   ['crypt','Cripta','Catacumbas de pedra, velas e um portão de ametista.'],
   ['forest','Floresta Assombrada','Siga a trilha por entre raízes, cogumelos luminosos e olhos na mata.'],
   ['snow','Castelo Congelado','Um castelo entre montanhas, cercado por neve, cristais e placas de gelo.'],
   ['desert','Deserto Fóssil','Costelas de uma criatura antiga despontam entre os obeliscos.'],
   ['volcano','Abismo Vulcânico','Brasas cruzam o pátio de basalto, diante das cascatas de lava.'],
   ['camp','Acampamento','Visite o píer e a horta ou descanse junto à fogueira antes de partir.']
 ];
 const dlg=document.createElement('dialog');dlg.id='mx-atlas';
 const style=document.createElement('link');style.rel='stylesheet';style.href='src/ui/maps.css';document.head.append(style);
 dlg.innerHTML=`<div class="ma-page">
   <header><span>MAGO X HORDAS <i>✦</i> REFORGED</span><a href="./index.html">Voltar ao jogo</a></header>
   <nav aria-label="Cenários"></nav>
   <div class="ma-heading"><div><small></small><h1></h1></div><div class="ma-tools">
   <button data-index="-1" aria-label="Mapa anterior">←</button><button data-index="1" aria-label="Próximo mapa">→</button></div></div>
   <div class="ma-frame"><canvas role="img"></canvas></div>
   <footer><div><p></p><span>Exploração em modo de teste · Progresso separado</span></div><a id="ma-enter"></a></footer>
 </div>`;
 document.body.append(dlg);dlg.showModal();
 const find=s=>dlg.querySelector(s),canvas=find('canvas'),c=canvas.getContext('2d');
 let index=0,camp=null,last=-1e6;
 const buttons=entries.map((entry,i)=>{
   const btn=document.createElement('button');btn.textContent=entry[1];btn.onclick=()=>choose(i);
   find('nav').append(btn);return btn;
 });
 function choose(i){
   index=(i+entries.length)%entries.length;
   const [key,title,description]=entries[index],base=key==='camp';
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));
   buttons[index].scrollIntoView({block:'nearest',inline:'nearest'});
   find('small').textContent=base?'REFÚGIO  /  SUL':'CAPÍTULO '+['I','II','III','IV','V'][index]+'   /   ONDAS '+(index*5+1)+' A '+(index*5+5);
   find('h1').textContent=title;find('p').textContent=description;
   canvas.setAttribute('aria-label','Vista completa de '+title);
   const play=find('#ma-enter');play.textContent=base?'Visitar acampamento  →':'Explorar bioma  →';play.href='?lab=1&bioma='+key;
   if(base){
     camp??=MXCampArt.build();
     canvas.width=CampValley.width;canvas.height=CampValley.height;
   }else{
     MXWorld.configure(key,CAMPAIGN_ARENA_BOUNDS[key],4,761);
     canvas.width=MXWorld.w;canvas.height=MXWorld.h+56;
   }
   canvas.style.setProperty('--ratio',canvas.width/canvas.height);
   last=-1e6;paint(performance.now());
 }
 function paint(t){
   if(t-last<1000/24||document.hidden)return;
   MXWorld.cfg.motion=GameSettings.getCombatFx().reduzirMovimento;
   c.imageSmoothingEnabled=false;
   if(index===5){
     c.drawImage(camp,0,0,camp.width*2,camp.height*2);
     MXLife.camp(c,t,0,0);
   }else MXScene.panorama(c,t);
   last=t;
 }
 function frame(t){if(dlg.open){paint(t);requestAnimationFrame(frame)}}
 dlg.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>choose(index+Number(b.dataset.index)));
 dlg.oncancel=e=>{e.preventDefault();location.href='./index.html'};
 window.addEventListener('keydown',e=>{
   if(!dlg.open)return;
   e.stopImmediatePropagation();
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();choose(index+(e.key==='ArrowLeft'?-1:1));
   }else if(e.key==='Escape'){e.preventDefault();location.href='./index.html'}
 },true);
 const at=entries.findIndex(([key])=>key===location.hash.slice(1));
 choose(Math.max(0,at));requestAnimationFrame(frame);
})();
