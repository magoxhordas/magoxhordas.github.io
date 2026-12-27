(function(g){
 'use strict';
 const w=g.MXWorld,cam=g.MXCamera,fx=g.MXCombat,lab=document.createElement('details');
 const catalog=document.createElement('script');catalog.src='src/debug/catalog.js?v='+g.MXBuild;catalog.onload=boot;document.head.append(catalog);
 const ui=k=>lab.querySelector('#lab-'+k),value=k=>ui(k).value;
 let paused=false,frame=0,elapsed=0,damageStart=0,clock=0,last=0;
 function populate(id,choices){
   const el=ui(id);el.replaceChildren();
   for(const item of choices)el.add(new Option(Array.isArray(item)?item[1]:item,Array.isArray(item)?item[0]:item));
 }
 function boot(){
   lab.id='mx-lab';lab.open=true;document.body.append(lab);
   lab.innerHTML='<summary>Reforged · Laboratório</summary><output></output>';
   const line=html=>lab.insertAdjacentHTML('beforeend',html);
   function group(text){line('<h4>'+text+'</h4>')}
   function list(id,title,arr){
     line('<label>'+title+'<select id="lab-'+id+'"></select></label>');populate(id,arr);
   }
   function btn(id,title,f){line('<button id="lab-'+id+'">'+title+'</button>');ui(id).onclick=f}
   function check(id,title){line('<label>'+title+'<input id="lab-'+id+'" type="checkbox"></label>')}
   group('Expedição');
   list('class','Herói',Object.values(CLASS_DEFS).map(d=>[d.id,d.name]));
   list('world','Bioma',Object.entries(w.names));list('wave','Onda',Array.from({length:g.MagoCampaignChapterData.CAMPAIGN_LAST_WAVE},(_,i)=>i+1));
   ui('world').onchange=()=>ui('wave').value=1+5*Object.keys(w.names).indexOf(value('world'));
   ui('wave').onchange=()=>ui('world').value=campaignArenaForWave(+value('wave'));
   list('area','Área',[2,4,6,9]);ui('area').value=w.cfg.area;
   line('<label>Semente<input id="lab-seed" type="number" value="761"></label><label>Zoom<input id="lab-zoom" type="range" min=".8" max="1.35" step=".05" value="1"></label>');
   ui('zoom').oninput=()=>w.cfg.zoom=+value('zoom');
   check('god','Invulnerável');check('duo','Cooperativo');
   function go(n){
     w.cfg.seed=+value('seed')||1;w.cfg.area=+value('area');
     bossRushMode=false;_selMode=ui('duo').checked?2:1;_selDiff='medium';selectedClass.p1=value('class');selectedClass.p2='archer';
     beginGame();clearTimeout(campaignChapterTimer);finishCampaignChapter(CAMPAIGN_CHAPTERS[1],campaignChapterToken);
     resetCampaignMapObjects();wave=n;campaignChaptersShown.add(n);buildBG(campaignArenaForWave(n));campaignObjectives.startWave(n);bossSpawnedThisWave=false;
     waveTimer=DIFF[difficulty].waveLen;spawnTimer=1250;state='playing';damageStart=clock=0;
   }
   btn('start','Iniciar',()=>go(+value('wave')));btn('boss','Chefe',()=>go(Math.ceil(+value('wave')/5)*5));
   group('Duelo solo');
   list('familiar','Companheiro',[['','Sem pet'],...Object.values(PET_DEFS).map(d=>[d.id,d.name])]);
   list('duel','Chefe',[...BOSS_RUSH_LIST,...PET_BOSS_RUSH_LIST].map(b=>[b.id,b.name]));
   btn('practice','Treinar',()=>{
     bossRushSelected=[value('duel')];
     startBossRush();selectedClass.p1=value('class');confirmCharSelect();
     if(value('familiar')){currentPet=new PetCompanion(value('familiar'),player);currentPet2=duplaDePets=null;}
     lab.open=false;
   });
   group('Mapa');check('grid','Grade de 128 px');check('collision','Corpos e colisões');
   list('drop','Clique no chão',['Desligado','Herói','Tocha','Ruína','Inimigo']);
   canvas.addEventListener('click',e=>{
     if(state!=='playing'||value('drop')==='Desligado')return;
     const q=w.confine(cam.fromClient(e,canvas.getBoundingClientRect()),24);
     if(value('drop')==='Herói')Object.assign(player,q);
     else if(value('drop')==='Inimigo')enemies.push(new Enemy(q.x,q.y,wave,value('enemy')));
     else w.props.push({...q,type:value('drop')==='Ruína'?'ruin':'torch',radius:15,hp:2,phase:0});
   });
   group('Combate');
   list('enemy','Criatura',Object.keys(InimigosNormais.DEFS));
   btn('spawn','Invocar',()=>{if(state==='playing'){const pos=MXDirector.position(campaignSharedPlayers(),corposDeCenario(),enemies);enemies.push(new Enemy(pos.x,pos.y,wave,value('enemy')))}});
   btn('crowd','+50',()=>{if(state==='playing')for(let i=0;i<50;i++)spawnEnemy()});
   list('weapon','Arma',[]);
   function weapons(){populate('weapon',Object.entries(WEAPON_DEFS).filter(([,item])=>item.classId===value('class')).map(([id,item])=>[id,item.name]))}
   ui('class').onchange=weapons;weapons();
   btn('equip','Equipar',()=>{if(state==='playing')addWeapon(value('weapon'),'common',0)});
   btn('boon','Bênção',()=>{if(state==='playing')applyCampaignEventBlessing(rollCardOffer(1)[0])});
   btn('dash','Esquiva',()=>{if(state==='playing')triggerDash(player)});
   list('reaction','Reação',Object.entries(fx.reactions).map(([k,v])=>[k,v[0]]));
   btn('hit','Aplicar',()=>{const e=enemies?.find(m=>!m.dead);if(state==='playing'&&e)for(const el of value('reaction').split('+'))fx.mark(player,e,el,20)});
   btn('reset','Zerar DPS',()=>{damageStart=fx.summary.damage;clock=MXRun.time});
   group('Animação');list('dir','Entidade',Object.keys(MXClips));list('clip','Ação e direção',[]);
   function clips(){
     const key=value('dir'),names=Object.keys(MXClips[key]);
     if(MXAtlas[key.split('/').pop()])for(const action of Object.keys(MXPoses.durations)){
       for(const dir of ['side','north','south'])names.push(action+'_'+dir);
     }
     populate('clip',names);frame=0;
   }
   ui('dir').onchange=clips;ui('dir').value='assets/heroes/mage';clips();ui('clip').onchange=()=>frame=0;
   list('speed','Velocidade',[.25,.5,1,2,4]);ui('speed').value=1;
   line('<canvas id="lab-preview" width="232" height="160"></canvas><small id="lab-caption"></small>');
   btn('prev','−1',()=>{paused=true;frame--});btn('play','Pausa / ciclo',()=>paused=!paused);btn('next','+1',()=>{paused=true;frame++});
   lab.onkeydown=e=>e.stopPropagation();
   g.MXLab={overlay,invincible:()=>ui('god').checked};
   // Dedicated map tours start in the lab namespace. They never unlock the campaign.
   const arena=new URLSearchParams(location.search).get('bioma');
   const pet=new URLSearchParams(location.search).get('pet');
   if(Object.hasOwn(PET_DEFS,pet))ui('familiar').value=pet;
   const duel=new URLSearchParams(location.search).get('duelo');
   if(duel&&[...ui('duel').options].some(o=>o.value===duel)){
     ui('duel').value=duel;ui('practice').click();
   }else if(new URLSearchParams(location.search).get('veu')==='1'){
     lab.open=false;go(1);g.VeilStage.practice();
   }else if(arena==='camp'){
     lab.open=false;w.cfg.classicCamp=false;CampV2.abrir();
   }else if(Object.hasOwn(w.names,arena)){
     ui('world').value=arena;ui('world').onchange();ui('god').checked=true;
     go(+value('wave'));lab.open=false;
   }
   requestAnimationFrame(update);
 }
 const cache=new Map();
 function update(t){
   requestAnimationFrame(update);
   const delta=t-last;last=t;if(!lab.open)return;
   elapsed+=delta*Number(value('speed'));
   if(!paused&&elapsed>120){frame++;elapsed=0}
   const dir=value('dir'),clip=value('clip'),poseKey=clip.split('_')[0],duration=MXPoses.durations[poseKey];
   if(duration&&MXAtlas[dir.split('/').pop()]){
     frame=(frame+12)%12;
     const c=ui('preview').getContext('2d'),dirKey=clip.endsWith('side')?'side':clip.endsWith('north')?'up':'down';
     c.clearRect(0,0,232,160);c.save();c.translate(116,136);c.scale(2.7,2.7);
     MXAnimation.draw(c,{classId:dir.split('/').pop(),x:0,_dashVx:-1},0,{state:poseKey,age:duration*frame/12},frame*33,false,dirKey,0);
     c.restore();ui('caption').textContent=clip+' · '+(frame+1)+'/12';return;
   }
   const arr=MXClips[dir][clip];
   frame=(frame+arr.length)%arr.length;const src=dir+'/'+arr[frame];
   if(!cache.has(src)){const im=new Image();im.src=src;cache.set(src,im)}
   const im=cache.get(src),c=ui('preview').getContext('2d');c.clearRect(0,0,232,160);c.imageSmoothingEnabled=false;
   if(im.naturalWidth){
     const scale=Math.min(3,140/Math.max(im.naturalWidth,im.naturalHeight));
     const base=HERO_IMG_SETS[dir.split('/').pop()],x=116,y=136;
     const hero=dir.split('/').pop(),direction=clip.includes('side')?'side':clip.includes('north')?'up':'down';
     const state=clip.startsWith('walk')?'walk':clip.startsWith('atk')?'attack':'idle';
     const p={classId:hero,x:0,isCasting:state==='attack'},pose={state,frame};
     c.save();c.translate(x,y);c.scale(scale,scale);
     if(!base||!MXAnimation.draw(c,p,0,pose,frame*165,false,direction,frame/arr.length))
       c.drawImage(im,-im.width/2,-(base?.feet||im.height*.88),im.width,im.height);
     c.restore();
     c.fillStyle='#56ffb6';c.fillRect(x-5,y,11,1);c.fillRect(x,y-5,1,11);
     if(ui('collision').checked){c.strokeStyle='#ff7c55';c.beginPath();c.arc(x,y-14*scale,16*scale,0,2*Math.PI);c.stroke()}
   }
   ui('caption').textContent=arr[frame]+' · '+(frame+1)+'/'+arr.length+(/walk/.test(clip)&&frame%3===0?' · passo':'');
   const weapon=WEAPON_DEFS[value('weapon')];
   lab.querySelector('output').textContent=Math.round(1000/MXScene.ms)+' FPS · '+Math.round(MXScene.ms)+' ms · '+(enemies?.length||0)+' vivos · '+(parts?.length||0)+' partículas · '+(projs?.length||0)+' projéteis · '+w.w+' × '+w.h+' · DPS '+Math.round((fx.summary.damage-damageStart)/Math.max(1,MXRun.time-clock))+' · CD '+(weapon?.cd||weapon?.cooldown||'–')+' ms · alcance '+(weapon?.range||0);
 }
 function overlay(c){
   c.save();if(ui('grid').checked){c.strokeStyle='#69efbe55';for(let x=0;x<w.w;x+=128)for(let y=0;y<w.h;y+=128)c.strokeRect(x,y,128,128)}
   if(ui('collision').checked){
     c.strokeStyle='#e8876e';for(const o of [...campaignSharedPlayers(),...enemies,...corposDeCenario(),bossMajor].filter(Boolean)){c.beginPath();c.arc(o.x,o.y,o.radius||16,0,Math.PI*2);c.stroke()}
     // Em verde, até onde o centro do herói chega em volta de cada objeto (o pé achatado de arena-collision.js).
     c.strokeStyle='#8ef0a8';for(const o of corposDeCenario())if(!o.dead&&o!==bossMajor){const {x,y,ax,ay,n}=espacoDoCorpo(player,o,true);c.beginPath();for(let a=0;a<=48;a++){const u=Math.cos(a*Math.PI/24),v=Math.sin(a*Math.PI/24),k=1/ladoDoEspaco(u,v,n);c[a?'lineTo':'moveTo'](x+u*k*ax,y+v*k*ay)}c.stroke()}
   }
   c.restore();
 }
})(globalThis);