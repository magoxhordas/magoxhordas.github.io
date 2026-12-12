(function(g){
  const w=g.MXWorld,cfg=w.cfg,$=s=>document.querySelector(s);
  const logo=$('.mp-logo'),brand=document.createElement('div');
  brand.className='rv-brand';logo.before(brand);brand.append(logo);
  brand.insertAdjacentHTML('beforeend','<div class="rv-subtitle">REFORGED</div>');
  $('.mp-versao').textContent='REFORGED   /   0.1.1   ·     EDIÇÃO LOCAL';
  $('.mp-arte').insertAdjacentHTML('afterend','<div class="rv-eclipse"></div>');
  const top=$('#ui-top'),bottom=$('#hud-bottom');
  top.insertAdjacentHTML('afterbegin','<div id="rv-zone" title="Bioma atual e progresso da onda"></div>');
  top.insertAdjacentHTML('beforeend','<div id="rv-clock"><i></i></div>');
  bottom.insertAdjacentHTML('beforeend','<div id="rv-party"></div>');
  for(const [i,v] of ['Vida','Onda','Abates','Nível','Tempo'].entries()){
    const node=top.querySelectorAll('.stat-box')[i];if(i&&node)node.querySelector('.stat-label').textContent=v;
  }
  const zone=$('#rv-zone'),bar=$('#rv-clock i'),party=$('#rv-party');
  let last=0,stamp='';
  function update(t){
    if(t-last<90)return;last=t;
    const settings=GameSettings.getCombatFx();
    cfg.motion=settings.reduzirMovimento;cfg.flash=!settings.reduzirFlashes;cfg.shake=settings.shake>0;
    $('#wav').previousElementSibling.textContent=bossRushMode?'Duelo':'Onda';
    $('#tiv').previousElementSibling.textContent=bossRushMode||wave%5===0?'Fase':'Tempo';
    zone.textContent=w.names[w.arena]||'Arena';
    bar.style.width=(bossMajor?Math.max(0,bossMajor.hp/bossMajor.maxHp):w.clamp(waveTimer/DIFF[difficulty].waveLen,0,1))*100+'%';
    const group=[player,gameMode===2?player2:null].filter(Boolean);
    const id=group.map(p=>p.classId).join();
    if(stamp!==id){
      stamp=id;party.innerHTML=group.map(p=>'<aside><img src="assets/heroes/'+p.classId+'/icon.png" alt=""><div><div class="rv-line"><b></b><span></span></div><div title="Vida" class="rv-hp"><i></i></div><div title="Experiência até o próximo nível" class="rv-xp"><i></i></div><div title="Recarga da esquiva" class="rv-dash"><i></i></div></div></aside>').join('');
    }
    group.forEach((p,i)=>{
      const node=party.children[i],def=CLASS_DEFS[p.classId];
      node.title=def.ability+' · '+Math.floor(p.xp)+' / '+p.xpToNext+' XP · Esquiva '+(p._dashCd>0?(p._dashCd/1000).toFixed(1)+' s':'pronta');
      node.querySelector('b').textContent=def.name+'  ·  '+p.level;
      node.querySelector('span').textContent=p.dead?'Caído':Math.ceil(p.hp)+' / '+Math.ceil(p.maxHp);
      const meters=node.querySelectorAll('i');
      [p.hp/p.maxHp,p.xp/p.xpToNext,1-p._dashCd/p._dashMaxCd].forEach((v,n)=>meters[n].style.width=w.clamp(v,0,1)*100+'%');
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
