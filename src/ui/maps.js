// Optional full-map view. Only loaded through ?mapas=1, outside an expedition.
(function(){
 'use strict';
 const entries=[
   ['crypt','Castelo dos Mortos','Morcegos cruzam a lua. Uma faísca salta das torres e a coroa do rei volta a brilhar.'],
   ['forest','Teia Ancestral','Raios de sol atravessam a teia. Os olhos de âmbar nas árvores seguem seus passos.'],
   ['snow','Reino Congelado','Cristais flutuam sob a aurora. O gelo guarda as pegadas de quem passa.'],
   ['desert','Cemitério dos Dragões','Uma sombra atravessa as dunas. Os olhos do dragão se acendem sobre a entrada do cemitério.'],
   ['volcano','Coração da Montanha','A caldeira lança brasas sobre o lago de lava. O chão se abre em veios de fogo.'],
   ['ship','Navio dos Afogados','A lua nasce atrás do timão. A chuva lava o convés e algo grande raspa o casco por baixo.'],
   ['greece','Arena das Górgonas','O eclipse não sai do lugar. A plateia grita, joga rosas e alguém de olhos amarelos assiste do trono.'],
   ['camp','Vale da Fogueira','Siga as pedras até o píer. A lua ilumina o lago e as borboletas cruzam o prado.']
 ];
 const dlg=document.createElement('dialog');dlg.id='mx-atlas';
 const style=document.createElement('link');style.rel='stylesheet';style.href='src/ui/maps.css?v='+globalThis.MXBuild;document.head.append(style);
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
 const keys=['Cripta','Floresta','Geleira','Deserto','Vulcão','Navio','Grécia','Acampamento'];
 const buttons=entries.map((entry,i)=>{
   const btn=document.createElement('button');btn.textContent=keys[i];btn.title=entry[1];btn.onclick=()=>choose(i);
   find('nav').append(btn);return btn;
 });
 function choose(i){
   index=(i+entries.length)%entries.length;
   const [key,title,description]=entries[index],base=key==='camp';
   dlg.style.setProperty('--region',base?'#ffd484':MXGround.themes[key].sigil);
   history.replaceState(null,'','#'+key);
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));
   buttons[index].scrollIntoView({block:'nearest',inline:'nearest'});
   find('small').textContent=base?'REFÚGIO  /  SUL':'CAPÍTULO '+['I','II','III','IV','V','VI','VII'][index]+'   /   ONDAS '+(index*5+1)+' A '+(index*5+5);
   find('h1').textContent=title;find('p').textContent=description;
   canvas.setAttribute('aria-label','Vista completa de '+title);
   const play=find('#ma-enter');play.textContent=base?'Visitar acampamento  →':'Explorar bioma  →';play.href='index.html?lab=1&bioma='+key;
   if(base){
     camp=CampValleyScene.vista();
     Promise.all([CampValleyScene.folha,CampValleyScene.objetos].map(i=>i.decode?.())).then(()=>camp=CampValleyScene.vista(),()=>{});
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
   if(entries[index][0]==='camp'){
     c.drawImage(camp,0,0,camp.width*2,camp.height*2);
     MXLife.camp(c,t,0,0);
     c.save();c.scale(2,2);MXLife.fogo(c,t*.001);c.restore();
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
