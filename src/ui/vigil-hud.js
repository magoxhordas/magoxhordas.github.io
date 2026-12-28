/* Vigília · HUD da partida em pixel art.
   Substitui o placar, o cartão do herói e a barra de armas antigos (que
   continuam no DOM, escondidos, porque o jogo ainda escreve neles).

   PC e tablet (body.vg-frame), dentro da moldura da arena:
     - alto à esquerda: onda/duelo, relógio, trilha das 5 fases, zona;
     - alto à direita: ouro e abates;
     - embaixo à esquerda: retrato, vida, XP, as 3 armas e a esquiva; ao lado, os amuletos.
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
let root,parts={},cards=[],stamp='',dashBtn=null,ultBtn=null,amuletos=null;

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
 const ab=ELEMENT[def.abilityKey]||'star',ult=g.MXUlt?.DADOS[p.classId];
 el.innerHTML=
  '<div class="vh-portrait vk-slot"><img alt="">'+(coop?'<em class="vh-tag">P'+(i+1)+'</em>':'')+'</div>'+
  '<div class="vh-body">'+
   '<div class="vh-head"><b class="vh-name"></b><span class="vh-lv"></span></div>'+
   '<div class="vh-hp"><i class="vh-hp-lag"></i><i class="vh-hp-fill"></i><span class="vh-hp-text"></span></div>'+
   '<div class="vh-xp"><i></i></div>'+
   '<div class="vh-slots">'+
    [0,1,2].map(k=>'<div class="vh-slot vh-weapon vk-slot" data-k="'+k+'"></div>').join('')+
    '<div class="vh-slot vh-ability vk-slot" title="'+(ult?'Ult: '+ult.nome:def.ability||'')+'">'+(ult?'<i class="vh-ult"></i>':'')+icon(ult?ult.icone:ab)+'<em class="vh-key"></em></div>'+
    '<div class="vh-slot vh-dash vk-slot">'+icon('feather')+'<i class="vh-cd"></i><em class="vh-key">'+(i===1?'0':'SHIFT')+'</em></div>'+
   '</div>'+
  '</div>';
 el.querySelector('.vh-name').textContent=(def.name||'').toUpperCase();
 if(ult)el.style.setProperty('--ultc',ult.cor);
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

/* Cada herói tem um tamanho, e a roupa da loja muda o contorno. O retrato é recortado para o vão da
   moldura (48 por 48, no pixel da arte): pés no chão do quadro e corpo no meio. Nada passa da borda. */
const VAO=48,recortes=new Map();
function retrato(img,src){
 img._quer=src;if(recortes.has(src)){img.src=recortes.get(src);return}
 const im=new Image();
 im.onload=()=>{
  let feito=src;
  try{
   const n=im.naturalWidth,h=im.naturalHeight,t=d.createElement('canvas');t.width=n;t.height=h;
   const c=t.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0);
   const a=c.getImageData(0,0,n,h).data;let x0=n,x1=-1,y1=-1;
   for(let y=0,i=3;y<h;y++)for(let x=0;x<n;x++,i+=4)if(a[i]>20){if(x<x0)x0=x;if(x>x1)x1=x;y1=y}
   if(x1>=x0){
    const q=d.createElement('canvas');q.width=q.height=VAO;
    const x=Math.max(-x0,Math.min(VAO-1-x1,(VAO-n)>>1));q.getContext('2d').drawImage(im,x,VAO-2-y1);feito=q.toDataURL();
   }
  }catch(_){}                                        // sem leitura da imagem, vai o ícone inteiro
  recortes.set(src,feito);if(img._quer===src)img.src=feito;
 };
 im.src=src;
}
/* Os amuletos valem para os dois heróis, então há uma prateleira só. Sem amuleto, ela não ocupa espaço. */
function prateleira(){
 const A=g.MXAmuletos,uso=A?A.ativos:[],quais=uso.join();
 if(!amuletos){amuletos=d.createElement('section');amuletos.className='vh-amuletos vk-panel';amuletos.hidden=true;amuletos._quais='';parts.party.append(amuletos)}
 if(amuletos._quais===quais)return;
 amuletos._quais=quais;amuletos.hidden=!uso.length;
 amuletos.innerHTML='<b>AMULETOS</b><div>'+uso.map(id=>'<span class="vh-slot vk-slot">'+A.joia(id,true)+'</span>').join('')+'</div>';
}

/* A ult enche de baixo para cima no próprio espaço dela; pronta, acende e mostra a tecla.
   Enquanto está em uso, o mesmo espaço conta quanto falta. No celular o medidor é o botão. */
function medidor(el,p,i,flash){
 const u=g.MXUlt?.estado(p);if(!u)return;
 const vao=el.querySelector('.vh-ability'),v=u.usando&&u.resta?u.resta:u.carga,cheio=(Math.floor(v*20)/20).toFixed(2),negou=Date.now()-u.negou<420;
 const pinta=q=>{
  if(!q)return;
  if(q.style.getPropertyValue('--ult')!==cheio)q.style.setProperty('--ult',cheio);
  for(const [c,on] of [['pronta',u.pronta],['usando',u.usando],['negou',negou],['pulsa',u.pronta&&flash]])q.classList.toggle(c,!!on);
 };
 pinta(vao);
 text(vao.querySelector('.vh-key'),u.pronta?(g.GameSettings?.teclaDe?.(i?'ult2':'ult')||'R').replace(' DIREITO',''):'');
 if(i===0){
  const b=ultBtn||(ultBtn=$('#mobile-controls [data-mobile-action="ult"]'));if(!b)return;
  if(b._classe!==p.classId){b._classe=p.classId;const D=g.MXUlt.DADOS[p.classId];b.style.setProperty('--ultc',D.cor);b.setAttribute('aria-label','Ult: '+D.nome);b.querySelector('i').innerHTML=icon(D.icone)}
  pinta(b);
 }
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
  stamp=id;parts.party.textContent='';amuletos=null;
  cards=group.map((p,i)=>{const c=card(p,i,group.length>1);parts.party.append(c);return c});
  root.classList.toggle('coop',group.length>1);
 }
 prateleira();
 const flash=!(w&&w.cfg&&w.cfg.flash===false);
 group.forEach((p,i)=>{
  const el=cards[i];if(!el)return;
  const hp=p.dead?0:Math.max(0,p.hp/p.maxHp);
  // O retrato veste o que foi comprado na loja.
  const rosto=g.MXRoupa?.icone(p)||'assets/heroes/'+p.classId+'/icon.png';if(el._rosto!==rosto){el._rosto=rosto;retrato(el.querySelector('.vh-portrait img'),rosto)}
  text(el.querySelector('.vh-lv'),'NV '+p.level);
  text(el.querySelector('.vh-hp-text'),p.dead?'CAÍDO':Math.ceil(Math.max(0,p.hp))+(p.maxHp<1000?' / ':'/')+Math.ceil(p.maxHp));
  const fill=el.querySelector('.vh-hp-fill'),lag=el.querySelector('.vh-hp-lag');
  if(el._hp!==hp){lag.style.transitionDuration=hp<el._hp?'.55s':'0s';width(fill,hp);width(lag,hp);el._hp=hp}
  width(el.querySelector('.vh-xp i'),p.xpToNext?p.xp/p.xpToNext:0);
  const cd=p._dashMaxCd?Math.max(0,p._dashCd)/p._dashMaxCd:0;
  el.querySelector('.vh-cd').style.height=Math.round(cd*100)+'%';
  el.querySelector('.vh-dash').classList.toggle('ready',cd<=0);
  // No celular os espaços somem; a recarga aparece no próprio botão de esquiva.
  if(i===0){const b=dashBtn||(dashBtn=$('#mobile-controls [data-mobile-action="dash"]')),v=cd>0?cd.toFixed(2):'0';if(b&&b.style.getPropertyValue('--cd')!==v)b.style.setProperty('--cd',v)}
  medidor(el,p,i,flash);
  el.classList.toggle('low',hp<.25&&!p.dead&&flash);
  el.classList.toggle('fallen',!!p.dead);
  weapons(el,i===0?(typeof weaponSlots!=='undefined'?weaponSlots:null):(typeof weaponSlots2!=='undefined'?weaponSlots2:null));
 });
}

/* Estatísticas da pausa: tudo o que o herói leva nesta partida, atrás de um botão. No celular a HUD
   não mostra armas nem amuletos; é aqui que o jogador confere. */
function pausa(){
 const box=$('#pause-armas');if(!box)return;
 const coop=typeof gameMode!=='undefined'&&gameMode===2&&typeof player2!=='undefined'&&player2,A=g.MXAmuletos;
 const linha=(cls,desenho,nome,sub,cor)=>'<div class="pause-linha '+cls+'"'+(cor?' style="--rc:'+cor+'"':'')+'><span class="pause-nicho">'+desenho+'</span><span><b>'+nome+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span></div>';
 const grupo=(nome,conta,corpo)=>'<div class="pause-grupo"><h3>'+nome+(conta?'<small>'+conta+'</small>':'')+'</h3>'+corpo+'</div>';
 const arma=w=>{
  const def=w&&typeof WEAPON_DEFS!=='undefined'&&WEAPON_DEFS[w.type];if(!def)return '';
  return linha('pause-arma',g.VigilIcons?.has(w.type)?icon(w.type):'<img src="assets/weapons/'+w.type+'.png" alt="">',def.name||w.type,
   typeof RARITY_NAMES!=='undefined'&&RARITY_NAMES[w.rarity]||'',typeof RARITY_COLORS!=='undefined'?RARITY_COLORS[w.rarity]||'#9fb0c6':'#9fb0c6');
 };
 const lista=slots=>(slots||[]).map(arma).join('');
 const um=lista(typeof weaponSlots!=='undefined'?weaponSlots:null),dois=coop?lista(typeof weaponSlots2!=='undefined'?weaponSlots2:null):'';
 let html='',armas='';
 const U=g.MXUlt,ult=p=>{
  const D=p&&U?.DADOS[p.classId];if(!D)return '';
  const guardado=p.classId==='necromancer'?' Alma guardada: '+U.CHEFES[U.ultimoChefe()].nome+'.':'';
  return linha('pause-arma pause-ult',icon(D.icone),D.nome+(coop?' · P'+(p.idx+1):''),(coop?'':D.resumo+guardado+' ')+'Carga: '+Math.floor(U.estado(p).carga*100)+'%'+(coop?'':'.'),D.cor);
 };
 if(um||dois)armas=grupo('Armas','',coop?'<div class="pause-lista dupla"><div class="pause-lista"><em>P1</em>'+um+'</div><div class="pause-lista"><em>P2</em>'+dois+'</div></div>':'<div class="pause-lista">'+um+'</div>');
 if(U&&!g.MXTreino?.ativo)armas+=grupo('Ult','','<div class="pause-lista'+(coop?' dupla':'')+'">'+ult(player)+(coop?ult(player2):'')+'</div>');
 if(A&&!g.MXTreino?.ativo){
  const uso=A.ativos.map(id=>A.POR.get(id));
  html+=grupo('Amuletos',uso.length+' de '+A.ESPACOS,uso.length?'<div class="pause-lista">'+uso.map(a=>linha('pause-amuleto',A.joia(a.id,true),a.nome,a.bom)).join('')+'</div>'
   :'<p>Nenhum nesta partida. Eles ficam atrás das portas antigas, entre uma onda e outra.</p>');
 }
 const pragas=g.MXMaldicao?.ativas||[];
 if(pragas.length)html+=grupo('Maldição','','<div class="pause-lista">'+pragas.map(m=>linha('pause-arma pause-praga',icon(m.kind),m.name,g.MXMaldicao.riscos(m).join(', '),'#ff9aa9')).join('')+'</div>');
 // Duas colunas: armas e ult de um lado, amuletos e maldição do outro.
 box.innerHTML=[armas,html].filter(Boolean).map(c=>'<div class="pause-coluna">'+c+'</div>').join('');box.hidden=!(html||armas);
 placar();
 $('#pause-ver-stats').hidden=box.hidden&&$('#pause-placar').hidden;
 estatisticas(false);
}
/* Troca entre os botões da pausa e as estatísticas. Devolve se havia algo a trocar: o ESC usa isso
   para voltar um passo antes de retomar a luta. */
function estatisticas(abrir){
 const pagina=$('#pause-stats'),botoes=$('#pause-menu .pause-corpo');
 if(!pagina||pagina.hidden===!abrir)return false;
 pagina.hidden=!abrir;botoes.hidden=abrir;
 $('#pause-titulo').textContent=abrir?'ESTATÍSTICAS':'PAUSADO';
 $('#pause-menu .pause-sub').textContent=abrir?'Esta partida':'A batalha aguarda';
 $('#pause-menu').scrollTop=0;
 $(abrir?'#pause-voltar':'#pause-ver-stats').focus({preventScroll:true});
 return true;
}
/* Como vai a partida, no mesmo lugar em que se decide continuar ou largar. */
function placar(){
 const p=$('#pause-placar');if(!p)return;
 p.hidden=!!g.MXTreino?.ativo;if(p.hidden)return;
 const s=g.RunStats?.olhar?.(),t=s?Math.max(0,Math.floor((s.elapsedMs||0)/1000)):0,ouro=num($('#coin-display')?.textContent)||'0';
 const linha=(a,b)=>'<p><span>'+a+'</span><b>'+b+'</b></p>';
 p.innerHTML=linha('Onda',wave)+(t?linha('Tempo',Math.floor(t/60)+':'+String(t%60).padStart(2,'0')):'')+linha('Inimigos',kills||0)+linha('Moedas',ouro);
}

function start(){
 build();
 // 12 quadros por segundo bastam para números; as barras deslizam com transição.
 setInterval(update,80);
 update();
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
g.VigilHUD={update,pausa,estatisticas};
})(globalThis);
