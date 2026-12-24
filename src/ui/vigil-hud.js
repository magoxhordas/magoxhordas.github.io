/* Vigília · HUD da partida em pixel art.
   Substitui o placar, o cartão do herói e a barra de armas antigos (que
   continuam no DOM, escondidos, porque o jogo ainda escreve neles).

   PC e tablet (body.vg-frame), dentro da moldura da arena:
     - alto à esquerda: onda/duelo, relógio, trilha das 5 fases, zona;
     - alto à direita: ouro e abates;
     - embaixo à esquerda: retrato, vida, XP, as 3 armas e a esquiva.
   Celular deitado (body.vg-band): as mesmas peças empilhadas na faixa
   esquerda, fora da área de jogo.

   Tudo é medido em --u (1 pixel da arte, inteiro na tela), que vigil.js
   calcula. Números e textos usam a fonte Vigil Pixel. */
(function(g){
'use strict';
const d=document,$=s=>d.querySelector(s);
const icon=(n,cls='')=>g.VigilIcons?g.VigilIcons.svg(n,24,cls):'';
// Habilidade de cada classe (CLASS_DEFS[...].abilityKey) -> ícone de vigil-icons.js.
const ELEMENT={frost:'snow',fire:'chama',plasma:'bolt',berserk:'horn',necromancy:'skulls',lightning:'bolt',poison:'drop',arcane:'orb',shadow:'moon',holy:'star',wind:'wind',blood:'drop',soul:'ghost'};
let root,parts={},cards=[],stamp='',dashBtn=null;

function build(){
 root=d.createElement('div');root.id='vg-hud';root.setAttribute('aria-hidden','true');
 root.innerHTML=
  '<section class="vh-wave vk-panel">'+
   '<div class="vh-wave-top"><span class="vh-wave-label">ONDA</span><strong class="vh-wave-num">1</strong>'+
   '<span class="vh-clock"><span class="vh-clock-label">TEMPO</span><b class="vh-clock-num">0:30</b></span></div>'+
   '<div class="vh-wave-mid"><span class="vh-track">'+'<i></i>'.repeat(5)+'</span><span class="vh-timer"><i></i></span></div>'+
   '<div class="vh-zone">ARENA</div>'+
  '</section>'+
  '<section class="vh-purse">'+
   '<div class="vh-chip vh-gold vk-plate">'+icon('coin')+'<b>0</b></div>'+
   '<div class="vh-chip vh-kills vk-plate">'+icon('cranio')+'<b>0</b></div>'+
   '<div class="vh-chip vh-praga vk-plate"></div>'+
  '</section>'+
  '<section class="vh-party"></section>';
 const host=$('#hud-bottom');
 (host?host.parentNode:d.body).insertBefore(root,host?host.nextSibling:null);
 parts={
  waveLabel:root.querySelector('.vh-wave-label'),waveNum:root.querySelector('.vh-wave-num'),
  clockLabel:root.querySelector('.vh-clock-label'),clockNum:root.querySelector('.vh-clock-num'),
  track:root.querySelector('.vh-track'),timer:root.querySelector('.vh-timer i'),zone:root.querySelector('.vh-zone'),
  gold:root.querySelector('.vh-gold b'),kills:root.querySelector('.vh-kills b'),praga:root.querySelector('.vh-praga'),party:root.querySelector('.vh-party'),
 };
 // Ficha do Necromante: os ícones de pixel entram onde o HTML marca.
 for(const i of d.querySelectorAll('#necromancer-resource-hud [data-icone]'))i.innerHTML=icon(i.dataset.icone);
 d.body.classList.add('vg-hud');
}

function card(p,i,coop){
 const def=(typeof CLASS_DEFS!=='undefined'&&CLASS_DEFS[p.classId])||{name:p.classId||'Herói'};
 const el=d.createElement('article');
 el.className='vh-card vk-panel';
 el.style.setProperty('--class',def.color||'#77c4ea');
 const ab=ELEMENT[def.abilityKey]||'star';
 el.innerHTML=
  '<div class="vh-portrait vk-slot"><img src="assets/heroes/'+p.classId+'/icon.png" alt="">'+(coop?'<em class="vh-tag">P'+(i+1)+'</em>':'')+'</div>'+
  '<div class="vh-body">'+
   '<div class="vh-head"><b class="vh-name"></b><span class="vh-lv"></span></div>'+
   '<div class="vh-hp"><i class="vh-hp-lag"></i><i class="vh-hp-fill"></i><span class="vh-hp-text"></span></div>'+
   '<div class="vh-xp"><i></i></div>'+
   '<div class="vh-slots">'+
    [0,1,2].map(k=>'<div class="vh-slot vh-weapon vk-slot" data-k="'+k+'"></div>').join('')+
    '<div class="vh-slot vh-ability vk-slot" title="'+(def.ability||'')+'">'+icon(ab)+'</div>'+
    '<div class="vh-slot vh-dash vk-slot">'+icon('feather')+'<i class="vh-cd"></i><em class="vh-key">'+(i===1?'0':'SHIFT')+'</em></div>'+
   '</div>'+
  '</div>';
 el.querySelector('.vh-name').textContent=(def.name||'').toUpperCase();
 el._w=['','',''];el._hp=-1;
 return el;
}

const num=s=>String(s||'').replace(/[^\d/:]/g,'');
const text=(el,v)=>txtSeMudou(el,v);
function width(el,v){const s=(Math.round(Math.max(0,Math.min(1,v))*1000)/10)+'%';if(el.style.width!==s)el.style.width=s}

function weapons(el,slots){
 el.querySelectorAll('.vh-weapon').forEach((s,k)=>{
  const w=slots&&slots[k],key=w?w.type+'|'+w.rarity:'';
  if(el._w[k]===key)return;el._w[k]=key;
  const def=w&&typeof WEAPON_DEFS!=='undefined'&&WEAPON_DEFS[w.type];
  s.classList.toggle('empty',!def);
  s.style.setProperty('--rc',def&&typeof RARITY_COLORS!=='undefined'?RARITY_COLORS[w.rarity]||'#9fb0c6':'transparent');
  s.title=def?(def.name||w.type)+(typeof RARITY_NAMES!=='undefined'&&RARITY_NAMES[w.rarity]?' · '+RARITY_NAMES[w.rarity]:''):'Espaço vazio';
  s.innerHTML=def?(g.VigilIcons?.has(w.type)?icon(w.type):'<img src="assets/weapons/'+w.type+'.png" alt="">'):'';
 });
}

function update(){
 if(!root)return;
 const active=d.body.classList.contains('campaign-hud-active')&&typeof player!=='undefined'&&player;
 root.classList.toggle('on',!!active);
 if(!active)return;
 const br=typeof bossRushMode!=='undefined'&&bossRushMode,wv=typeof wave!=='undefined'?wave:1;
 const boss=br||wv%5===0;
 text(parts.waveLabel,br?'DUELO':'ONDA');
 text(parts.waveNum,num($('#wav')?.textContent)||String(wv));
 text(parts.clockLabel,boss?'FASE':'TEMPO');
 text(parts.clockNum,($('#tiv')?.textContent||'').trim().toUpperCase());
 const stage=(wv-1)%5;
 [...parts.track.children].forEach((n,i)=>{const c=br?'':i===stage?'here':i<stage?'done':'';if(n.className!==c)n.className=c});
 parts.track.classList.toggle('off',br);
 const len=typeof DIFF!=='undefined'&&typeof difficulty!=='undefined'&&DIFF[difficulty]?DIFF[difficulty].waveLen:1;
 width(parts.timer,boss?1:(typeof waveTimer!=='undefined'?waveTimer/len:1));
 parts.timer.parentNode.classList.toggle('boss',boss);
 const w=g.MXWorld;
 let zone=(w&&w.names&&w.names[w.arena])||'Arena';
 if(br&&typeof bossRushQueue!=='undefined'){const b=bossRushQueue[Math.max(0,(bossRushCurrent||1)-1)];if(b&&b.name)zone=b.name}
 text(parts.zone,zone.toUpperCase());
 parts.zone.classList.toggle('long',zone.length>17);
 text(parts.gold,num($('#coin-display')?.textContent)||'0');
 text(parts.kills,num($('#kiv')?.textContent)||'0');
 // Maldição do Merlin: o ícone de cada uma que está valendo.
 const pragas=g.MXMaldicao?.ativas||[],quais=pragas.map(m=>m.id).join();
 if(parts.praga._quais!==quais){parts.praga._quais=quais;parts.praga.innerHTML=pragas.map(m=>icon(m.kind)).join('');parts.praga.classList.toggle('on',!!quais)}

 const coop=typeof gameMode!=='undefined'&&gameMode===2&&typeof player2!=='undefined'&&player2;
 const group=[player,coop?player2:null].filter(Boolean);
 const id=group.map(p=>p.classId).join();
 if(stamp!==id){
  stamp=id;parts.party.textContent='';
  cards=group.map((p,i)=>{const c=card(p,i,group.length>1);parts.party.append(c);return c});
  root.classList.toggle('coop',group.length>1);
 }
 const flash=!(w&&w.cfg&&w.cfg.flash===false);
 group.forEach((p,i)=>{
  const el=cards[i];if(!el)return;
  const hp=p.dead?0:Math.max(0,p.hp/p.maxHp);
  // O retrato veste o que foi comprado na loja.
  const rosto=g.MXRoupa?.icone(p);if(rosto&&el._rosto!==rosto){el._rosto=rosto;el.querySelector('.vh-portrait img').src=rosto}
  text(el.querySelector('.vh-lv'),'NV '+p.level);
  text(el.querySelector('.vh-hp-text'),p.dead?'CAÍDO':Math.ceil(Math.max(0,p.hp))+' / '+Math.ceil(p.maxHp));
  const fill=el.querySelector('.vh-hp-fill'),lag=el.querySelector('.vh-hp-lag');
  if(el._hp!==hp){lag.style.transitionDuration=hp<el._hp?'.55s':'0s';width(fill,hp);width(lag,hp);el._hp=hp}
  width(el.querySelector('.vh-xp i'),p.xpToNext?p.xp/p.xpToNext:0);
  const cd=p._dashMaxCd?Math.max(0,p._dashCd)/p._dashMaxCd:0;
  el.querySelector('.vh-cd').style.height=Math.round(cd*100)+'%';
  el.querySelector('.vh-dash').classList.toggle('ready',cd<=0);
  // No celular os espaços somem; a recarga aparece no próprio botão de esquiva.
  if(i===0){const b=dashBtn||(dashBtn=$('#mobile-controls [data-mobile-action="dash"]')),v=cd>0?cd.toFixed(2):'0';if(b&&b.style.getPropertyValue('--cd')!==v)b.style.setProperty('--cd',v)}
  el.classList.toggle('low',hp<.25&&!p.dead&&flash);
  el.classList.toggle('fallen',!!p.dead);
  weapons(el,i===0?(typeof weaponSlots!=='undefined'?weaponSlots:null):(typeof weaponSlots2!=='undefined'?weaponSlots2:null));
 });
}

/* Pausa: as armas de cada herói, com a cor da raridade. No celular a HUD não mostra os
   espaços de arma; é aqui que o jogador confere o que leva. */
function pausa(){
 const box=$('#pause-armas');if(!box)return;
 box.textContent='';
 const coop=typeof gameMode!=='undefined'&&gameMode===2&&typeof player2!=='undefined'&&player2;
 const grupos=[typeof weaponSlots!=='undefined'?weaponSlots:null,coop&&typeof weaponSlots2!=='undefined'?weaponSlots2:null];
 grupos.forEach((slots,i)=>{
  for(const w of slots||[]){
   const def=w&&typeof WEAPON_DEFS!=='undefined'&&WEAPON_DEFS[w.type];if(!def)continue;
   const it=d.createElement('span');it.className='pause-arma';
   it.style.setProperty('--rc',typeof RARITY_COLORS!=='undefined'?RARITY_COLORS[w.rarity]||'#9fb0c6':'#9fb0c6');
   it.innerHTML=(coop?'<em>P'+(i+1)+'</em>':'')+(g.VigilIcons?.has(w.type)?icon(w.type):'<img src="assets/weapons/'+w.type+'.png" alt="">')+'<b></b>';
   it.querySelector('b').textContent=def.name||w.type;
   box.append(it);
  }
 });
 for(const m of g.MXMaldicao?.ativas||[]){
  const it=d.createElement('span');it.className='pause-arma pause-praga';it.style.setProperty('--rc','#cf4a62');
  it.innerHTML=icon(m.kind)+'<b></b>';it.querySelector('b').textContent=m.name+': '+g.MXMaldicao.riscos(m).join(', ');box.append(it);
 }
 box.hidden=!box.children.length;
}

function start(){
 build();
 // 12 quadros por segundo bastam para números; as barras deslizam com transição.
 setInterval(update,80);
 update();
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
g.VigilHUD={update,pausa};
})(globalThis);
