// Falas da campanha e do Modo Chefão. O ensaio não toca no progresso.
(function(g){
'use strict';
const {book,classes,names,scene:write,taunt,retort}=g.MXBossVoices,ids=Object.keys(book);
const icons={boss_skel_king:'skelking',boss_aracne:'aracne',boss_frost:'icegolem',boss_sandworm:'sandworm',
 boss_balrog:'balrog',boss_brute:'orc',boss_white_wolf:'whitewolf',boss_dune_breaker:'dunebreaker',boss_borralho:'borralho',boss_kraken:'kraken',boss_hydra:'hydra',boss_chimera:'chimera',boss_medusa:'medusa',boss_orc:'orc',boss_skel:'skelking',spider:'aracne'};
const record=a=>a&&typeof a==='object'&&!Array.isArray(a);
const slot='boss-encounters-v1',history=SaveSystem.readJSON(slot,{},{validate:record});
// Conversas já tidas, para nenhuma voltar antes das outras. O ensaio da galeria tem o próprio baralho.
const deckSlot='boss-scenes-v1',deck=SaveSystem.readJSON(deckSlot,{},{validate:record}),rehearsal={};
const stage=document.createElement('dialog');
stage.id='mx-meeting';
stage.setAttribute('aria-labelledby','meet-name');
stage.setAttribute('aria-describedby','meet-line');
stage.innerHTML=`
 <div class="meet-frame">
  <div class="meet-place"><i></i><span></span><i></i></div>
  <canvas width="512" height="240" aria-hidden="true"></canvas>
  <div class="meet-script">
   <div class="meet-arrival" aria-hidden="true"><strong></strong><span></span></div>
   <div class="meet-portrait"><img alt=""></div>
   <div class="meet-speech">
    <header><strong id="meet-name"></strong><span></span></header>
    <p id="meet-line" aria-live="polite" aria-atomic="true"></p>
   </div>
  </div>
  <footer>
   <button class="meet-skip">Pular <kbd>Esc</kbd></button>
   <div class="meet-progress" aria-hidden="true"></div>
   <button class="meet-next">Avançar</button>
  </footer>
  <nav aria-label="Galeria dos chefes">
   <button class="meet-prev" aria-label="Chefe anterior">‹</button>
   <span class="meet-count"></span>
   <button class="meet-more" aria-label="Próximo chefe">›</button>
   <button class="meet-hero"></button>
   <button class="meet-again">Revanche</button>
   <button class="meet-exit">Sair</button>
  </nav>
 </div>`;
const aside=document.createElement('div');
aside.id='meet-aside';aside.setAttribute('role','status');
aside.innerHTML='<b></b> <span></span>';aside.hidden=true;
document.body.append(stage,aside);
const $=sel=>stage.querySelector(sel),cv=$('canvas');
const brief=()=>MXWorld.cfg.motion||matchMedia('(prefers-reduced-motion: reduce)').matches;
// Solta teclado e toque sem trocar o objeto `keys`, que o InputManager segue usando.
function freeHands(){InputManager.releaseAll('boss-talk');g.MobileTouchSensor?.release?.()}
let scene=null,animation=0,combat=null,seen=new WeakSet(),heroIndex=0;
const key=b=>b.petId||b.type||(b.constructor.name==='BossSpider'?'spider':'');
function speak(){
 stage.classList.remove('entering');
 const s=scene,{who,text}=s.lines[s.step],h=who==='hero'?s.hero:who==='other'?s.other:null;
 s.fala=h?0:1;s.voz=h;
 const icon=icons[s.id],name=h?names[classes.indexOf(h)]:s.b.name;
 $('.meet-portrait img').src=h&&!s.gallery&&globalThis.MXRoupa?.icone({classId:h,shopEffects:MXRoupa.viva(h)})||'assets/'+(h?'heroes/'+h:icon?'bosses/'+icon:'pets/'+s.id)+'/icon.png';
 $('#meet-name').textContent=name;
 $('.meet-speech span').textContent=h?(s.party.length>1?'Companheiro de jornada':'Do Vale da Fogueira'):s.b.title;
 stage.style.setProperty('--voice',h?MXAnimation.colors[h]:s.b.color);
 s.text=text;s.spoken=performance.now();s.full=s.still;
 $('#meet-line').setAttribute('aria-label',s.text);
 $('#meet-line').textContent=s.full?s.text:'';
 const next=s.step<s.lines.length-1?'Avançar':s.gallery?'Próximo chefe':'Lutar';
 $('.meet-next').textContent=next+'  ›';
 stage.querySelectorAll('.meet-progress i').forEach((el,j)=>el.classList.toggle('lit',j<=s.step));
}
function paint(now){
 const s=scene;
 if(!s)return;
 animation=requestAnimationFrame(paint);
 if(now-s.last<32)return;
 s.last=now;
 const age=(now-s.start)*.001;
 if(!s.still||!s.ready||age<.7)s.ready=g.MXAudienceArt.paint(cv,s,age);
 if(!s.spoken&&(s.still||age>=1.48))speak();
 if(!s.sound&&age>.93&&!s.still){
  s.sound=true;Audio.reforged('entry',s.id);
 }
 if(!s.full&&s.spoken){
  const n=Math.floor((now-s.spoken)/23);
  $('#meet-line').textContent=s.text.slice(0,n);
  if(n>=s.text.length)s.full=true;
 }
}
function open(id,party,memory,pet,region,gallery=false,pet2=null){
 const b=book[id];
 // Na dupla, o chefe escolhe com quem fala, e é esse herói que responde.
 const hero=party[Math.floor(Math.random()*party.length)],other=party.length>1?party[1-party.indexOf(hero)]:'';
 cancelAnimationFrame(animation);aside.hidden=true;
 const start=performance.now();
 scene={id,b,party,hero,other,pet,pet2,region,step:0,visits:memory.visits||0,gallery,still:brief(),
  ready:false,spoken:0,full:false,last:-Infinity,start,lines:write(id,hero,{other,memory,deck:gallery?rehearsal:deck})};
 stage.dataset.boss=id;stage.dataset.gallery=String(gallery);
 stage.classList.add('entering');stage.style.setProperty('--hue',b.color);
 stage.style.setProperty('--voice',b.color);
 $('.meet-arrival strong').textContent=b.name;
 $('.meet-arrival span').textContent=b.title;
 $('.meet-progress').replaceChildren(...scene.lines.map(()=>document.createElement('i')));
 $('.meet-place span').textContent=MXWorld.names[region]+'   ·   '+(scene.visits?'Reencontro '+scene.visits:'Primeiro encontro');
 $('.meet-count').textContent=String(ids.indexOf(id)+1).padStart(2,'0')+' / '+ids.length;
 $('.meet-hero').textContent=names[heroIndex];
 $('#meet-name').textContent=b.name;$('#meet-line').textContent='';$('#meet-line').removeAttribute('aria-label');
 $('.meet-next').textContent='Avançar  ›';
 if(!stage.open)stage.showModal();
 $('.meet-next').focus({preventScroll:true});
 paint(start);
}
function shut(){
 cancelAnimationFrame(animation);scene=null;
 if(stage.open)stage.close();
}
function close(){
 if(!scene)return;
 const gallery=scene.gallery;
 shut();
 if(gallery){
  const url=new URL(location.href);url.searchParams.delete('encontros');
  g.history.replaceState(null,'',url);
 }else if(state==='boss-talk'){
  freeHands();bossWarning=0;waveAnnounce=0;
  state='playing';lastTs=null;campaignClock.reset();
 }
}
function advance(){
 const s=scene;
 if(!s)return;
 if(!s.spoken){
  s.start=performance.now()-1700;speak();s.full=true;
  $('#meet-line').textContent=s.text;return;
 }
 if(!s.full){s.full=true;$('#meet-line').textContent=s.text;return}
 Audio.reforged('hover');
 if(s.step<s.lines.length-1){s.step++;speak()}
 else if(s.gallery)browse(1);
 else close();
}
function gallery(index,visits=0){
 const id=ids[(index+ids.length)%ids.length];
 const memory={visits,hero:classes[heroIndex],outcome:['','won','lost',''][visits%4]};
 open(id,[classes[heroIndex]],memory,null,book[id].region,true);
}
function browse(delta){
 gallery(ids.indexOf(scene.id)+delta);
}
$('.meet-prev').onclick=()=>browse(-1);
$('.meet-more').onclick=()=>browse(1);
$('.meet-hero').onclick=()=>{heroIndex=(heroIndex+1)%classes.length;gallery(ids.indexOf(scene.id))};
$('.meet-again').onclick=()=>gallery(ids.indexOf(scene.id),scene.visits+1);
$('.meet-next').onclick=advance;
$('.meet-script').onclick=advance;
cv.onclick=advance;
$('.meet-skip').onclick=$('.meet-exit').onclick=close;
stage.addEventListener('cancel',e=>{e.preventDefault();close()});
g.addEventListener('keydown',e=>{
 if(!scene||e.key==='Tab'||e.ctrlKey||e.metaKey||e.altKey)return;
 e.stopImmediatePropagation();
 if(e.key==='Enter'&&e.target instanceof HTMLButtonElement&&e.target!==$('.meet-next')){
  if(e.repeat)e.preventDefault();
  return;
 }
 e.preventDefault();
 if(e.repeat)return;
 if(e.key==='Escape')close();
 else if(scene.gallery&&e.key==='ArrowLeft')browse(-1);
 else if(scene.gallery&&e.key==='ArrowRight')browse(1);
 else if([' ','Enter','ArrowRight'].includes(e.key))advance();
},true);
function finish(reason){
 if(!combat)return;
 const {boss,id}=combat,m=history[id];
 if(boss.dead||boss.tamed)m.outcome='won';
 else if(reason==='death')m.outcome='lost';
 SaveSystem.writeJSON(slot,history);SaveSystem.writeJSON(deckSlot,deck);combat=null;aside.hidden=true;
}
function reset(reason){
 finish(reason);
 if(scene&&!scene.gallery)shut();
 seen=new WeakSet();aside.hidden=true;
}
function check(){
 if(state!=='playing'||g.MXLab)return false;
 const roster=[bossMajor,petBoss,bossOrc,bossSkel,bossSpider];
 if(combat&&(combat.boss.dead||combat.boss.tamed||!roster.includes(combat.boss)))finish();
 const boss=roster.find(v=>v&&!v.dead&&!v.tamed&&!seen.has(v)&&book[key(v)]);
 if(!boss)return false;
 const party=campaignSharedPlayers().map(a=>a.classId);
 if(!party.length)return false;
 seen.add(boss);
 const id=key(boss),memory=record(history[id])?history[id]:{};
 if(!Number.isSafeInteger(memory.visits)||memory.visits<0)memory.visits=0;
 state='boss-talk';freeHands();campaignClock.reset();
 open(id,party,memory,currentPet?.petId,MXWorld.arena||book[id].region,false,currentPet2?.petId);
 history[id]={visits:memory.visits+1,hero:party[0],party,outcome:''};
 SaveSystem.writeJSON(slot,history);SaveSystem.writeJSON(deckSlot,deck);
 combat={boss,id,hero:scene.hero,phase:0,since:MXWorld.elapsed,until:0};
 return true;
}
function tick(){
 if(!combat)return;
 const {boss,id}=combat;
 if(boss.dead||boss.tamed){finish();return}
 const now=MXWorld.elapsed,voice=book[id];
 if(now>=combat.until){
  // Depois da provocação, o herói devolve.
  if(combat.reply){
   const {hero,kind}=combat.reply;combat.reply=null;
   shout(names[classes.indexOf(hero)],MXAnimation.colors[hero],retort(hero,kind,deck),now);
   return;
  }
  aside.hidden=true;
 }
 if(now<combat.until+.75)return;
 const hp=boss.hp/boss.maxHp;
 const phase=hp<=.3?2:hp<=.68?1:0;
 let kind='';
 if(phase>combat.phase){
  combat.phase=phase;
  kind=phase===1?'high':'low';
 }else if(now-combat.since>=6&&now>combat.until+3){
  if(!combat.wounded&&campaignSharedPlayers().some(hero=>hero.hp>0&&hero.hp<hero.maxHp*.3)){
   combat.wounded=true;kind='hurt';
  }else if(!combat.long&&now-combat.since>=24&&phase<2){
   combat.long=true;kind='long';
  }
 }
 if(!kind)return;
 const party=campaignSharedPlayers().filter(hero=>hero.hp>0).map(hero=>hero.classId);
 if(party.length)combat.reply={kind,hero:party.includes(combat.hero)?combat.hero:party[0]};
 shout(voice.name,voice.color,taunt(id,kind,deck),now);
}
function shout(name,color,words,now){
 combat.until=now+2.65;
 aside.style.setProperty('--voice',color);
 aside.firstChild.textContent=name;
 aside.lastChild.textContent=words;
 aside.hidden=false;
 // A fala não pode ficar atrás do painel de objetivo: estreita até ele ou desce para baixo.
 aside.style.maxWidth=aside.style.top='';
 const panel=document.getElementById('campaign-objective-panel')?.getBoundingClientRect();
 const box=aside.getBoundingClientRect();
 if(!panel?.width||box.right<=panel.left||box.top>=panel.bottom)return;
 const room=2*(panel.left-10-innerWidth/2);
 if(room>=300)aside.style.maxWidth=room+'px';
 else aside.style.top=panel.bottom+8+'px';
}
g.MXEncounters={check,tick,reset,show:()=>gallery(0)};
const preview=Number(new URLSearchParams(location.search).get('encontros'));
if(Number.isInteger(preview)&&preview>0&&preview<=ids.length){
 g.addEventListener('load',()=>gallery(preview-1),{once:true});
}
})(globalThis);
