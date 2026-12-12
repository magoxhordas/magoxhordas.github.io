(function(g){
  const w=g.MXWorld,cfg=w.cfg,$=s=>document.querySelector(s);
  const logo=$('.mp-logo'),brand=document.createElement('div');
  brand.className='rv-brand';logo.before(brand);brand.append(logo);
  brand.insertAdjacentHTML('beforeend','<div class="rv-subtitle">REFORGED</div>');
  $('.mp-versao').textContent='REFORGED   /   0.1.3   ·     EDIÇÃO LOCAL';
  $('.mp-arte').insertAdjacentHTML('afterend','<div class="rv-eclipse"></div>');
  const top=$('#ui-top'),bottom=$('#hud-bottom');
  // The ribbon and its inlaid stones follow the five waves of a biome.
  const wing='<path fill="#9e6141" d="M0 4 45 13 67 12 57 25 32 29 14 20 37 22 9 15Z"/><path fill="#ffdf96" d="M1 4 44 11 59 9 48 16 30 14ZM14 19 45 24 33 26Z"/><path fill="#291824" d="m23 13 29 5 7-5-4 8-13 1Z"/>';
  const ribbon='<svg class="rv-ribbon" viewBox="0 0 650 68" aria-hidden="true">'+
    '<path stroke="#301c20" stroke-width="4" fill="#100d18" d="M36 6H614L605 21 615 30 584 48H461L442 54H349L325 65 301 54H208L189 48H66L35 30 45 21Z"/>'+
    '<path stroke="#ae734b" fill="#1d1421" d="M36 6H614L605 21 615 30 584 48H461L442 54H349L325 65 301 54H208L189 48H66L35 30 45 21Z"/>'+
    '<path fill="#0d0b14" stroke="#674438" d="M49 10H601L583 44H453L440 50H346L325 59 304 50H210L197 44H67Z"/>'+
    '<path fill="#ffd88b" d="M34 5H616L572 8H78ZM64 45H198L209 52 185 47H70ZM586 45H452L441 52 465 47H580Z"/>'+
    wing+'<g transform="translate(650 0) scale(-1 1)">'+wing+'</g>'+
    '<path fill="#ebb469" d="m45 19 8 11-8 10-8-10zm560 0 8 11-8 10-8-10zM325 51l8 7-8 10-8-10z"/>'+
    '<path fill="#c081ff" d="m45 24 4 6-4 5-4-5zm560 0 4 6-4 5-4-5zM325 54l5 4-5 6-5-6z"/></svg>';
  top.insertAdjacentHTML('afterbegin',ribbon+'<div id="rv-zone"><strong></strong><div id="rv-track">'+'<i></i>'.repeat(5)+'</div></div>');
  top.insertAdjacentHTML('beforeend','<div id="rv-clock"><i></i></div>');
  bottom.insertAdjacentHTML('beforeend','<div id="rv-party"></div>');
  const zone=$('#rv-zone strong'),track=$('#rv-track'),bar=$('#rv-clock i'),party=$('#rv-party');
  const paths={
    wav:'M3 3l6 2 3 6 3-6 6-2-2 9-7 9-7-9zm4 5 1 4 4 5 4-5 1-4-5 6z',
    kiv:'M3 6l5-4h8l5 4v9l-4 2v4h-3v-4h-1v4h-2v-4h-1v4H7v-4l-4-2zm2 3v4l5 1v-3zm14 0-5 2v3l5-1z',
    tiv:'M4 2h16v3h-2v4l-4 3 4 3v4h2v3H4v-3h2v-4l4-3-4-3V5H4zm4 3v3l4 3 4-3V5zm4 8-4 3v3l4-2 4 2v-3z'
  };
  for(const [id,d] of Object.entries(paths)){
    const el=$('#'+id).parentElement;
    el.classList.add('rv-'+id);
    el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+d+'"/></svg>');
  }
  $('#kiv').previousElementSibling.textContent='Abates';
  $('#coin-display').title='Ouro';
  // The portrait, red glass, XP inlay and feather are independent of inventory slots.
  const crest='<svg class="rv-crest" viewBox="0 0 348 94" aria-hidden="true">'+
    '<path fill="#100c17" stroke="#301720" stroke-width="4" d="m3 45 27-18L46 4l23 14h106l15 10h151l-19 18 7 6-24 8h-87l-12 12H71L46 90 26 68Z"/>'+
    '<path fill="#251622" stroke="#c68a4c" d="M47 15H187L200 28H341L332 41 315 54H83L55 68Z"/>'+
    '<path fill="#ffe3a2" d="M66 14H187l7 7-11-5H78ZM71 27H348L313 33H87ZM75 51H320L313 54H78Z"/>'+
    '<path fill="#966242" d="M72 55H310L278 61H87ZM215 70H74L44 92 65 70Z"/>'+
    '<path fill="#e8ae5f" d="M314 47l25-8-8 9-24 5zm-4 9 19-6-9 8-30 3zM43 0l15 17 27 8-15 18 7 27-25 7-9 16-11-16-21-10 5-19L0 25l27-7Z"/>'+
    '<path fill="#703f38" d="M44 5 69 28l8 1-8 13 5 26-20 4-11 17L31 73 14 65l6-20L5 29l19-4Z"/>'+
    '<path fill="#100d1a" stroke="#ffdf9f" stroke-width="2" d="M43 10 77 44 43 80 9 44Z"/>'+
    '<path fill="currentColor" opacity=".4" d="M43 16 71 44 43 73 15 44Z"/>'+
    '<path fill="#ffdc8c" d="M43 0l6 10-6 8-6-8ZM2 44l7-4 5 4-5 5Zm70 0 5-4 6 4-6 5zM43 72l7 8-7 13-7-13Z"/>'+
    '<path fill="currentColor" d="m43 75 4 5-4 8-4-8zm0-71 3 6-3 5-3-5z"/></svg>';
  const feather='<svg viewBox="0 0 26 20" aria-hidden="true"><path fill="currentColor" d="M2 1l23 5-7 5-9-2-3-4 13 2L5 4zm6 9 9 2-5 6-1-4zM0 7l7 2 1 3z"/></svg>';
  function card(p){
    return '<aside style="--class:'+MXAnimation.colors[p.classId]+'">'+crest+
      '<img src="assets/heroes/'+p.classId+'/icon.png" alt=""><b></b><strong></strong>'+
      '<div title="Vida" class="rv-hp"><em></em><i></i><span></span></div>'+
      '<div title="Experiência" class="rv-xp"><i></i></div><small>XP</small>'+
      '<div class="rv-dash">'+feather+'<div><i></i></div><span></span></div><div class="rv-skill"></div></aside>';
  }
  let last=-Infinity,stamp='';
  function update(t){
    if(t>=last&&t-last<75)return;last=t;
    const settings=GameSettings.getCombatFx();
    cfg.motion=settings.reduzirMovimento;cfg.flash=!settings.reduzirFlashes;cfg.shake=settings.shake>0;
    document.body.classList.toggle('rv-still',!!cfg.motion);
    $('#wav').previousElementSibling.textContent=bossRushMode?'Duelo':'Onda';
    $('#tiv').previousElementSibling.textContent=bossRushMode||wave%5===0?'Fase':'Tempo';
    zone.textContent=w.names[w.arena]||'Arena';
    zone.classList.toggle('long',zone.textContent.length>15);
    const stage=(wave-1)%5;
    for(let i=0;i<5;i++)track.children[i].className=i===stage?'here':i<stage?'done':'';
    bar.style.width=(bossRushMode||wave%5===0?1:w.clamp(waveTimer/DIFF[difficulty].waveLen,0,1))*100+'%';
    const group=[player,gameMode===2?player2:null].filter(Boolean);
    const id=group.map(p=>p.classId).join();
    if(stamp!==id){stamp=id;party.innerHTML=group.map(card).join('')}
    group.forEach((p,i)=>{
      const node=party.children[i],def=CLASS_DEFS[p.classId],dash=p._dashCd>0?(p._dashCd/1000).toFixed(1)+'s':'Pronta';
      node.title=def.ability+' · '+Math.floor(p.xp)+' / '+p.xpToNext+' XP · Esquiva '+dash;
      node.classList.toggle('low',p.hp<.25*p.maxHp&&cfg.flash&&!p.dead);
      node.classList.toggle('fallen',!!p.dead);
      node.querySelector('b').textContent=(group.length>1?'P'+(i+1)+' · ':'')+def.name;
      node.querySelector('strong').textContent='NV. '+p.level;
      node.querySelector('.rv-hp span').textContent=p.dead?'Caído':Math.ceil(p.hp)+' / '+Math.ceil(p.maxHp);
      const meters=node.querySelectorAll('i');
      const pct=v=>Math.round(w.clamp(v,0,1)*10000)/100+'%';
      const hp=pct(p.dead?0:p.hp/p.maxHp),lag=node.querySelector('em');
      if(lag.style.width!==hp){
        lag.style.transitionDuration=parseFloat(lag.style.width)>parseFloat(hp)?'.48s':'0s';
        lag.style.width=meters[0].style.width=hp;
      }
      meters[1].style.width=pct(p.xp/p.xpToNext);
      meters[2].style.width=pct(1-p._dashCd/p._dashMaxCd);
      node.querySelector('.rv-dash span').textContent=dash;
      const active=p.berserkActive,seconds=(active?p.berserkTimer:p.abilityTimer)/1000;
      node.querySelector('.rv-skill').textContent=seconds>0?(active?'Fúria ':def.ability+' ')+seconds.toFixed(1)+'s':'';

    });
  }
  const panel=$('[data-settings-panel="video"]'),controls=document.createElement('div');
  controls.className='rv-options';
  $('[data-settings-tab="video"]').textContent='Vídeo';
  const fields={profile:['Qualidade',Object.keys(w.profiles)],fps:['Limite de FPS',[0,30,60,90,120]],zoom:['Zoom',[.85,1,1.15,1.3]],lights:['Iluminação'],shadows:['Sombras'],bloom:['Brilho mágico'],particles:['Partículas'],pixel:['Pixels nítidos'],classicCamp:['Acampamento clássico']};
  for(const [key,[label,values]] of Object.entries(fields)){
    const row=document.createElement('label');row.textContent=label;
    const input=document.createElement(values?'select':'input');input.id='rv-'+key;
    if(values){
      for(const v of values)input.add(new Option(v===0?'Livre':key==='zoom'?Math.round(v*100)+'%':v,v));input.value=cfg[key];
    }else{input.type='checkbox';input.checked=cfg[key]}
    input.onchange=()=>{
      cfg[key]=values?key==='profile'?input.value:Number(input.value):input.checked;
      SaveSystem.writeJSON('video',cfg);
    };
    row.append(input);controls.append(row);
  }
  panel.prepend(controls);
  const codex=$('#coll-tab-items'),btn=document.createElement('button');
  btn.className='coll-tab';btn.textContent='Reações';codex.after(btn);
  const dialog=document.createElement('dialog');dialog.className='rv-guide';document.body.append(dialog);
  const names={fire:'Fogo',wind:'Vento',ice:'Gelo',physical:'Físico',poison:'Veneno',shadow:'Sombra',arcane:'Arcano',electric:'Raio'};
  dialog.innerHTML='<h2>Ressonância elemental</h2><p>Acerte o mesmo alvo com dois elementos em 2,3 s. A reação consome as marcas e exige 1,25 s para recarregar. Até quatro criaturas sofrem dano.</p>'+
   Object.entries(MXCombat.reactions).map(([pair,[label,col,r,m]])=>'<div><b style="color:'+col+'">'+label+'</b> · '+pair.split('+').map(el=>names[el]).join(' + ')+'<small>'+Math.round(m*100)+'% do golpe · '+(r?'raio de '+r:'alvo único')+'</small></div>').join('')+
   '<p>O Mago acumula cinco conjurações para liberar Sobrecarga. Atravesse ruínas duas vezes com a esquiva para quebrá-las. No mapa, o verde indica cura, o dourado indica tesouro ou juramento e o lilás indica um objetivo.</p><button class="menu-btn">Voltar ao códex</button>';
  btn.onclick=()=>dialog.showModal();dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  g.MXUI={update};
  if(new URLSearchParams(location.search).get('mapas')==='1'){
    const browse=()=>{
      const script=document.createElement('script');script.src='src/ui/maps.js';document.head.append(script);
    };
    if(document.readyState==='complete')browse();else addEventListener('load',browse,{once:true});
  }else if(new URLSearchParams(location.search).get('lab')==='1'){
    const css=document.createElement('link');css.rel='stylesheet';css.href='src/debug/lab.css';document.head.append(css);
    const script=document.createElement('script');script.src='src/debug/lab.js';document.head.append(script);
  }
})(globalThis);
