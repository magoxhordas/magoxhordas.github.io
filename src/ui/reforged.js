(function(g){
  const w=g.MXWorld,cfg=w.cfg,$=s=>document.querySelector(s);
  const logo=$('.mp-logo'),brand=document.createElement('div');
  brand.className='rv-brand';logo.before(brand);brand.append(logo);
  $('.mp-versao').textContent='0.1.13';
  $('.mp-arte').insertAdjacentHTML('afterend','<div class="rv-eclipse"></div>');
  const top=$('#ui-top'),bottom=$('#hud-bottom');
  const ribbon='<div class="l-frame"></div>';
  top.insertAdjacentHTML('afterbegin',ribbon+'<div id="rv-zone"><strong></strong><div id="rv-track">'+'<i></i>'.repeat(5)+'</div></div>');
  top.insertAdjacentHTML('beforeend','<div id="rv-clock"><i></i></div>');
  bottom.insertAdjacentHTML('beforeend','<div id="rv-party"></div>');
  const zone=$('#rv-zone strong'),track=$('#rv-track'),bar=$('#rv-clock i'),party=$('#rv-party');
  for(const [id,sign] of Object.entries({wav:'wave',kiv:'cranio',tiv:'time'})){
    const el=$('#'+id).parentElement;
    el.classList.add('rv-'+id);
    el.insertAdjacentHTML('afterbegin',LunarArt.icon(sign,18));
  }
  $('#kiv').previousElementSibling.textContent='Abates';
  $('#coin-display').title='Ouro';
  const crest='<div class="l-portrait"></div>';
  const feather=LunarArt.icon('wind',18);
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
    txtSeMudou($('#wav').previousElementSibling,bossRushMode?'Duelo':'Onda');
    txtSeMudou($('#tiv').previousElementSibling,bossRushMode||wave%5===0?'Fase':'Tempo');
    txtSeMudou(zone,w.names[w.arena]||'Arena');
    zone.classList.toggle('long',zone.textContent.length>15);
    const stage=(wave-1)%5;
    for(let i=0;i<5;i++){const c=i===stage?'here':i<stage?'done':'';if(track.children[i].className!==c)track.children[i].className=c}
    bar.style.width=(bossRushMode||wave%5===0?1:w.clamp(waveTimer/DIFF[difficulty].waveLen,0,1))*100+'%';
    const group=[player,gameMode===2?player2:null].filter(Boolean);
    const id=group.map(p=>p.classId).join();
    if(stamp!==id){stamp=id;party.innerHTML=group.map(card).join('')}
    group.forEach((p,i)=>{
      const node=party.children[i],def=CLASS_DEFS[p.classId],dash=p._dashCd>0?(p._dashCd/1000).toFixed(1)+'s':'Pronta';
      const dica=def.ability+' · '+Math.floor(p.xp)+' / '+p.xpToNext+' XP · Esquiva '+dash;
      if(node.title!==dica)node.title=dica;
      node.classList.toggle('low',p.hp<.25*p.maxHp&&cfg.flash&&!p.dead);
      node.classList.toggle('fallen',!!p.dead);
      txtSeMudou(node.querySelector('b'),(group.length>1?'P'+(i+1)+' · ':'')+def.name);
      txtSeMudou(node.querySelector('strong'),'NV. '+p.level);
      txtSeMudou(node.querySelector('.rv-hp span'),p.dead?'Caído':Math.ceil(p.hp)+' / '+Math.ceil(p.maxHp));
      const meters=node.querySelectorAll('i');
      const pct=v=>Math.round(w.clamp(v,0,1)*10000)/100+'%';
      const hp=pct(p.dead?0:p.hp/p.maxHp),lag=node.querySelector('em');
      if(lag.style.width!==hp){
        lag.style.transitionDuration=parseFloat(lag.style.width)>parseFloat(hp)?'.48s':'0s';
        lag.style.width=meters[0].style.width=hp;
      }
      meters[1].style.width=pct(p.xp/p.xpToNext);
      meters[2].style.width=pct(1-p._dashCd/p._dashMaxCd);
      txtSeMudou(node.querySelector('.rv-dash span'),dash);
      const active=p.berserkActive,seconds=(active?p.berserkTimer:p.abilityTimer)/1000;
      txtSeMudou(node.querySelector('.rv-skill'),seconds>0?(active?'Fúria ':def.ability+' ')+seconds.toFixed(1)+'s':'');

    });
  }
  const panel=$('[data-settings-panel="video"]'),controls=document.createElement('div');
  controls.className='rv-options';
  $('[data-settings-tab="video"]').textContent='Vídeo';
  const fields={profile:['Qualidade',Object.keys(w.profiles)],fps:['Limite de FPS',[0,30,60,90,120]],zoom:['Zoom',[.85,1,1.15,1.3]],lights:['Iluminação'],shadows:['Sombras'],bloom:['Brilho mágico'],particles:['Partículas'],pixel:['Pixels nítidos'],classicCamp:['Vila com menos efeitos']};
  for(const [key,[label,values]] of Object.entries(fields)){
    // O nome vai num span: no painel estreito ele corta com reticências em vez de quebrar em três linhas.
    const row=document.createElement('label'),nome=document.createElement('span');nome.textContent=label;row.append(nome);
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
      const script=document.createElement('script');script.src='src/ui/maps.js?v='+g.MXBuild;document.head.append(script);
    };
    if(document.readyState==='complete')browse();else addEventListener('load',browse,{once:true});
  }else if(new URLSearchParams(location.search).get('lab')==='1'){
    const css=document.createElement('link');css.rel='stylesheet';css.href='src/debug/lab.css?v='+g.MXBuild;document.head.append(css);
    const script=document.createElement('script');script.src='src/debug/lab.js?v='+g.MXBuild;document.head.append(script);
  }
})(globalThis);
