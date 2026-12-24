(function(global){
'use strict';
const data=global.MagoBlessingData;
if(!data)throw new Error('MagoBlessingData deve ser carregado antes do sistema de bênçãos.');
const {DEITIES,ASCENSIONS,RARITY_ORDER,RARITY_META}=data;
const DEITY_MAP=Object.fromEntries(DEITIES.map(d=>[d.id,d]));
let selectedCardOffer=null;
let selectedCardElement=null;
let pendingAscensionDeity=null;
let currentOfferIsAscension=false;
const legacyBlessingWaveRegen=typeof applyCardWaveRegen==='function'?applyCardWaveRegen:()=>{};
const legacyBlessingsHud=typeof updateBlessingsHUD==='function'?updateBlessingsHUD:()=>{};
const legacySkipCardOffer=typeof skipCardOffer==='function'?skipCardOffer:()=>{};
let committing=false;
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const distance=(a,b)=>Math.hypot((a?.x||0)-(b?.x||0),(a?.y||0)-(b?.y||0));
const hpRatio=entity=>entity&&entity.maxHp?clamp((entity.hp||0)/entity.maxHp,0,1):1;
const randomItem=items=>items[Math.floor(Math.random()*items.length)];
const activeCards=()=>{try{return activeCardBlessings;}catch(_){global.activeCardBlessings=global.activeCardBlessings||[];return global.activeCardBlessings;}};
const replaceActiveCards=value=>{try{activeCardBlessings=value;}catch(_){global.activeCardBlessings=value;}};
const waveNumber=()=>{try{return Number(wave)||1;}catch(_){return Number(global.wave)||1;}};
const allGamePlayers=()=>{
const list=[];
try{if(typeof player!=='undefined'&&player)list.push(player);}catch(_){}
try{if(typeof gameMode!=='undefined'&&gameMode===2&&typeof player2!=='undefined'&&player2)list.push(player2);}catch(_){}
return list.filter(Boolean);
};
const gamePlayers=()=>allGamePlayers().filter(pl=>!pl.dead);
const particles=(x,y,color,count=8,spread=48)=>{try{if(typeof spawnParts==='function')spawnParts(x,y,color,count,spread);}catch(_){} };
const notice=(pl,text)=>{try{if(typeof spawnLevelUpNotice==='function')spawnLevelUpNotice(pl?.x||320,(pl?.y||220)-30,text,pl?.idx||0);}catch(_){} };
const effect=pl=>pl.cardEffects||(pl.cardEffects={});
function isBossTarget(target){
if(!target)return false;
try{if(typeof bossOrc!=='undefined'&&target===bossOrc)return true;}catch(_){}
try{if(typeof bossSkel!=='undefined'&&target===bossSkel)return true;}catch(_){}
try{if(typeof bossSpider!=='undefined'&&target===bossSpider)return true;}catch(_){}
try{if(typeof bossMajor!=='undefined'&&target===bossMajor)return true;}catch(_){}
try{if(typeof petBoss!=='undefined'&&target===petBoss)return true;}catch(_){}
return !!(target.isBoss||target.boss||target.type?.startsWith?.('boss')||target.constructor?.name?.includes?.('Boss'));
}
function livingTargets(){
let list=[];
try{if(typeof allTargets==='function'&&typeof enemies!=='undefined')list=allTargets(enemies)||[];else if(typeof enemies!=='undefined')list=enemies||[];}catch(_){}
return list.filter(target=>target&&!target.dead&&!(target.hp<=0));
}
function nearestTargets(x,y,radius,exclude=null,limit=Infinity){
return livingTargets().filter(target=>target!==exclude&&Math.hypot((target.x||0)-x,(target.y||0)-y)<=radius)
.sort((a,b)=>Math.hypot((a.x||0)-x,(a.y||0)-y)-Math.hypot((b.x||0)-x,(b.y||0)-y)).slice(0,limit);
}
function secondaryDamage(pl,target,amount,color='#b9d7ff',label='secondary'){
if(!target||target.dead||!(amount>0))return 0;
target._lastDamageOwner=pl;target._blessingSecondary=label;
target._lastDamageSource='blessing';target._lastRunBlessing=label;target._runStatsAttackEventId=pl?._runAttackEventId||null;
const before=Number(target.hp)||0;
if(typeof target.takeDmg==='function')target.takeDmg(amount);else target.hp=Math.max(0,before-amount);
if(global.MXWorld?.cfg?.particles!==false)particles(target.x??pl.x,target.y??pl.y,color,2,30);
if(global.RunStats)global.RunStats.recordDamage({playerIndex:pl?.idx||0,hpBefore:before,hpAfter:Number(target.hp)||0,amount,sourceType:'blessing',sourceId:label,sourceName:(pl.cardEffects.boons?.[label]||pl.cardEffects.ascensions?.[label])?.name||'Bênçãos',targetType:isBossTarget(target)?'boss':target.type||'enemy',attackEventId:pl?._runAttackEventId||null});
// Quem tem takeDmg morre pelas próprias mãos. Marcar aqui tirava o prêmio dos chefes, a segunda
// vida do Rei Cadáver e o pet que a pessoa tinha acabado de domar.
if(typeof target.takeDmg!=='function'&&(target.hp||0)<=0)target.dead=true;
if((before>0&&(target.hp||0)<=0||target.dead)&&global.notifyBlessingKill)global.notifyBlessingKill(pl,target,null);
return Math.max(0,before-(Number(target.hp)||0));
}
function heal(pl,amount){
 if(!pl||pl.dead||pl.hp<=0||!(amount>0))return;
 if(typeof healCampaignPlayer==='function')healCampaignPlayer(pl,amount,pl.x,pl.y);
 else pl.hp=Math.min(pl.maxHp,pl.hp+amount);
}
function cardValueText(card){
 const n=card.isAscension?card.values[0]:card.value;
 return String(n).replace('.',',')+card.unit;
}
function materialize(deity,boon,rarity){
const rarityIndex=RARITY_ORDER.indexOf(rarity),value=boon.values[rarityIndex];
const card={...boon,deityId:deity.id,god:`${deity.icon} ${deity.name}`,rarity,rarityIndex,value,uniqueGroup:boon.id};
card.valueText=cardValueText(card);return card;
}
function materializeAscension(deity,raw){
const card={...raw,deityId:deity.id,god:`${deity.icon} ${deity.name}`,rarity:'lendaria',rarityIndex:4,value:raw.values[0],uniqueGroup:raw.id,isAscension:true};
card.valueText=cardValueText(card);return card;
}
function ownedIds(){return new Set(activeCards().map(card=>card.id));}
function deityOwnedCount(deityId){return activeCards().filter(card=>!card.isAscension&&card.deityId===deityId).length;}
function deityHasAscension(deityId){return activeCards().some(card=>card.isAscension&&card.deityId===deityId);}
function ascensionReadyDeity(){return DEITIES.find(deity=>deityOwnedCount(deity.id)>=3&&!deityHasAscension(deity.id))?.id||null;}
function ownedAscensionCount(){return activeCards().filter(card=>card.isAscension).length;}
function eligibleDeities(){
const owned=ownedIds();return DEITIES.filter(deity=>deityOwnedCount(deity.id)<3&&deity.boons.filter(boon=>!owned.has(boon.id)).length>=3);
}
function affinityFocusPool(deities){
const normalCount=activeCards().filter(card=>!card.isAscension).length;if(ownedAscensionCount()||normalCount<8)return [];
return deities.filter(deity=>deityOwnedCount(deity.id)===2);
}
function weightedDeityPick(deities){
const focus=affinityFocusPool(deities),pool=focus.length?focus:deities;
const weighted=pool.map(deity=>({deity,weight:[1,1.6,2.8][Math.min(2,deityOwnedCount(deity.id))]*(global.MXBonus?.peso(deity.id)||1)}));
let roll=Math.random()*weighted.reduce((sum,item)=>sum+item.weight,0);
for(const item of weighted){roll-=item.weight;if(roll<=0)return item.deity;}return weighted[weighted.length-1]?.deity||null;
}
global.rollCardRarity=function(){
const omen=Math.max(0,...gamePlayers().map(p=>p.cardEffects?.rarityBoost||0),0),w=waveNumber();
const late=w>20?3:w>10?1.5:0,weights={comum:48,incomum:25,rara:18+late*1.2,epica:7+late*.6,lendaria:2+(w>15?1:0)};
const shift=Math.min(18,omen*100);weights.comum=Math.max(24,weights.comum-shift);weights.incomum+=shift*.20;weights.rara+=shift*.42;weights.epica+=shift*.25;weights.lendaria+=shift*.13;
let roll=Math.random()*Object.values(weights).reduce((a,b)=>a+b,0);for(const rarity of RARITY_ORDER){roll-=weights[rarity];if(roll<=0)return rarity;}return 'comum';
};
global.rollCardOffer=function(count=3,menos=null){
const deities=eligibleDeities().filter(deity=>deity.id!==menos);if(!deities.length)return [];
const focused=affinityFocusPool(deities),deity=weightedDeityPick(deities),owned=ownedIds();let pool=deity.boons.filter(boon=>!owned.has(boon.id)),offers=[];
const limit=Math.min(3,count,pool.length);while(offers.length<limit){const index=Math.floor(Math.random()*pool.length),raw=pool.splice(index,1)[0];offers.push(materialize(deity,raw,rollCardRarity()));}
const guarantees=gamePlayers().filter(pl=>(pl.cardEffects?.omenGuarantee||0)>0);
if(guarantees.length&&offers.length&&!offers.some(card=>card.rarityIndex>=2)){offers[0]=materialize(deity,deity.boons.find(boon=>boon.id===offers[0].id),randomItem(['rara','epica','lendaria']));for(const pl of guarantees)pl.cardEffects.omenGuarantee=Math.max(0,pl.cardEffects.omenGuarantee-1);}
offers.deityId=deity.id;offers.isAscension=false;offers.affinityFocus=focused.includes(deity);return offers;
};
global.rollAscensionOffer=function(deityId){
const deity=DEITY_MAP[deityId],defs=ASCENSIONS[deityId]||[];if(!deity||defs.length!==2||deityHasAscension(deityId))return [];
const offers=defs.map(raw=>materializeAscension(deity,raw));offers.deityId=deityId;offers.isAscension=true;return offers;
};
global.openDeityIntro=function(deityId,offers){
const screen=typeof document!=='undefined'?document.getElementById('deity-intro-screen'):null,deity=DEITY_MAP[deityId];
if(!screen||!deity){revealCardOffers(offers);return;}
try{pendingCardOffers=offers;}catch(_){global.pendingCardOffers=offers;}
try{activeDeityPresentation=deityId;}catch(_){global.activeDeityPresentation=deityId;}
try{deityIntroTransitioning=false;}catch(_){global.deityIntroTransitioning=false;}
try{clearTimeout(deityIntroTimer);}catch(_){}
const art=document.getElementById('deity-intro-art');if(art){art.src=deity.image;art.alt=`${deity.name} — ${deity.title}`;}
const n=document.getElementById('deity-intro-name'),t=document.getElementById('deity-intro-title'),d=document.getElementById('deity-intro-dialogue');
if(n)n.textContent=deity.name;
if(t)t.textContent=deity.title;
const affinity=deityOwnedCount(deity.id);
if(d)d.textContent='“'+deity.dialogues[offers?.isAscension?3:affinity]+'”';
global.VeilStage?.show(screen,deity,offers,affinity);
screen.dataset.deity=deityId;screen.setAttribute('aria-hidden','false');screen.classList.remove('open','leaving');void screen.offsetWidth;screen.classList.add('open');
try{if(typeof Audio!=='undefined'&&Audio.playDeityArrival)Audio.playDeityArrival(deityId);}catch(_){}
const button=screen.querySelector('.deity-dialogue-continue');if(button){button.disabled=false;setTimeout(()=>button.focus({preventScroll:true}),250);}
};
global.revealCardOffers=function(offers){
if(!offers||![2,3].includes(offers.length)){try{closeCardOffer();}catch(_){}return;}
currentOfferIsAscension=!!offers.isAscension;
const deity=DEITY_MAP[offers.deityId||offers[0].deityId];
const label=document?.getElementById?.('card-deity-label');if(label&&deity)label.textContent=offers.isAscension?`ASCENSÃO DE ${deity.name}`:`${offers.affinityFocus?'CHAMADO · ':''}${deity.name} — AFINIDADE ${deityOwnedCount(deity.id)}/3`;
selectedCardOffer=null;selectedCardElement=null;
const confirm=document?.getElementById?.('card-confirm-btn');if(confirm){confirm.disabled=true;confirm.textContent='CONFIRMAR ›';}
const skip=document?.querySelector?.('#card-screen .card-skip-btn');if(skip){skip.textContent=offers.isAscension?'ASCENSÃO OBRIGATÓRIA':'Recusar';skip.disabled=!!offers.isAscension;}
const troca=document?.getElementById?.('card-reread-btn'),leituras=global.MXBonus?.leituras||0;if(troca){troca.hidden=!leituras||!!offers.isAscension||eligibleDeities().length<2;troca.textContent='Outra divindade · '+leituras;}
const waveLabel=document?.getElementById?.('card-wave-label');if(waveLabel)waveLabel.textContent=offers.isAscension?'3 bênçãos reunidas · escolha 1 Ascensão':`Onda ${waveNumber()} concluída`;
const frame=document?.getElementById?.('card-screen');global.VeilStage?.show(frame,deity,offers,deityOwnedCount(deity.id));if(frame?.dataset)frame.dataset.deity=deity?.id||'';
renderCardOffers(offers);document?.getElementById?.('card-screen')?.classList.add('open');
};
global.openCardOffer=function(){
try{cardOfferOpen=true;state='shop';}catch(_){}try{if(typeof hideAllScreens==='function')hideAllScreens();}catch(_){}
const ready=ascensionReadyDeity();if(ready){const offers=global.rollAscensionOffer(ready);if(offers.length){openDeityIntro(ready,offers);return;}}
const offers=rollCardOffer(3);if(offers.length!==3){try{closeCardOffer();}catch(_){}return;}openDeityIntro(offers.deityId,offers);
};
global.renderCardOffers=function(offers){
const row=document?.getElementById?.('cards-row');if(!row)return;row.innerHTML='';row.classList.toggle('ascension-offer',!!offers.isAscension);
const preview=document.getElementById('card-active-preview');if(preview)preview.innerHTML=activeCards().map(b=>`<span class="card-active-pip r-${b.rarity}" title="${b.name}">${global.LunarArt?.blessing(b,18)||b.icon}</span>`).join('');
offers.forEach((card,index)=>{
const rarity=card.isAscension?{label:'ASCENSÃO'}:RARITY_META[card.rarity],el=document.createElement('button');el.type='button';el.className=`bless-card r-${card.rarity}${card.isAscension?' ascension-card':''}`;el.style.animationDelay=`${index*.11}s`;
el.setAttribute('aria-label',`${rarity.label}. ${card.name}. ${card.desc} ${card.valueText}`);
el.style.setProperty('--rare',RARITY_META[card.rarity].color);
el.innerHTML=`<span class="v-seal" aria-hidden="true">${global.LunarArt?.blessing(card,33)||card.icon}</span>
<span class="v-copy"><span class="v-meta">${rarity.label} <i>◆</i> ${card.role}</span>
<strong>${card.name}</strong><span class="v-detail">${card.desc}</span>
<b class="v-value">${card.valueText}</b></span><span class="v-index">${index+1}</span>`;
el.onclick=()=>pickCard(card,el);row.appendChild(el);
});
};
global.pickCard=function(card,el){
if(committing||!card||activeCards().some(owned=>owned.id===card.id))return;selectedCardOffer=card;selectedCardElement=el;
document?.querySelectorAll?.('#cards-row .bless-card')?.forEach(node=>{node.classList.toggle('selected',node===el);node.setAttribute?.('aria-pressed',String(node===el))});
global.VeilStage?.pick(card);
const confirm=document?.getElementById?.('card-confirm-btn');if(confirm){confirm.disabled=false;confirm.textContent=card.isAscension?'Ascender  ›':'Aceitar bênção  ›';confirm.focus({preventScroll:true});}
};
global.skipCardOffer=function(){if(committing||currentOfferIsAscension)return false;selectedCardOffer=null;legacySkipCardOffer();return true;};
// Segunda Leitura (Merlin): dispensa a divindade da vez e chama outra. Ascensão não se troca.
global.rereadCardOffer=function(){
if(committing||currentOfferIsAscension||!global.MXBonus?.leituras)return false;
const offers=global.rollCardOffer(3,document.getElementById('card-screen')?.dataset.deity);if(offers.length!==3)return false;
global.MXBonus.gastaLeitura();selectedCardOffer=null;selectedCardElement=null;
const tela=document.getElementById('card-screen'),cartas=[...document.querySelectorAll('#cards-row .bless-card')];
const chama=()=>{committing=false;tela.classList.remove('open','trocando');openDeityIntro(offers.deityId,offers);};
if(document.body.classList.contains('rv-still')||global.matchMedia?.('(prefers-reduced-motion: reduce)').matches){chama();return true;}
// As cartas viram uma a uma, a figura se fecha e só então a outra divindade chega.
committing=true;try{Audio?.reforged?.('select');}catch(_){}
cartas.forEach((carta,i)=>{carta.style.animationDelay='';carta.style.setProperty('--vez',i);carta.classList.remove('selected');const verso=document.createElement('span');verso.className='v-verso';verso.setAttribute('aria-hidden','true');verso.innerHTML=global.LunarArt?.icon?.('leitura',30)||'';carta.appendChild(verso);});
tela.classList.add('trocando');setTimeout(chama,900);return true;
};
global.confirmCardOffer=function(){
const card=selectedCardOffer;if(committing||!card||activeCards().some(owned=>owned.id===card.id))return;
committing=true;global.VeilStage?.confirm(card);
for(const pl of allGamePlayers())applyDeityBoon(pl,card);activeCards().push(card);try{if(typeof updateBlessingsHUD==='function')updateBlessingsHUD();}catch(_){}
if(global.RunStats)global.RunStats.recordBlessing({id:card.id,name:card.name,description:card.desc+' · '+card.valueText,deity:card.deityId||card.god,rarity:card.rarity,ascension:!!card.isAscension,playerIndex:0});
const x=typeof W!=='undefined'?W/2:320,y=typeof H!=='undefined'?H/2-50:190;try{if(typeof spawnLevelUpNotice==='function')spawnLevelUpNotice(x,y,card.isAscension?`${card.icon} ASCENSÃO: ${card.name}!`:`${card.icon} ${card.name}!`,0);}catch(_){}
particles(x,y,card.isAscension?'#fff1a8':RARITY_META[card.rarity]?.color||'#ffd35a',card.isAscension?42:24,card.isAscension?130:95);
if(selectedCardElement)selectedCardElement.classList.add('confirmed');selectedCardOffer=null;selectedCardElement=null;
if(!card.isAscension&&deityOwnedCount(card.deityId)>=3&&!deityHasAscension(card.deityId))pendingAscensionDeity=card.deityId;
setTimeout(()=>{
committing=false;
if(pendingAscensionDeity){const deityId=pendingAscensionDeity;pendingAscensionDeity=null;document?.getElementById?.('card-screen')?.classList.remove('open');const offers=global.rollAscensionOffer(deityId);if(offers.length){openDeityIntro(deityId,offers);return;}}
try{closeCardOffer(true);}catch(_){}
},320);
};
// Um relógio por jogador, em segundos de simulação. A pausa também congela os ecos.
function court(pl){
 const e=effect(pl);
 return e.veil||(e.veil={t:0,calm:0,cycle:0,x:pl.x,y:pl.y,walk:0,hit:0,near:0,far:0,boss:0,hunt:0,
  focus:0,previous:null,byEvent:{},buffs:[],pending:[],fx:[],marks:[],ready:{},kills:new WeakSet()});
}
function applyDeityBoon(pl,card){
 if(!pl||!card||!DEITY_MAP[card.deityId])return false;
 const e=effect(pl),s=court(pl),key=card.isAscension?'ascensions':'boons';
 const owned=e[key]||(e[key]={});
 if(owned[card.id])return false;
 owned[card.id]=card;
 (s.byEvent[card.trigger]||=[]).push(card);
 if(!pl.dead)visual(pl,card,'gift',pl,45);
 return true;
}
global.applyDeityBoon=applyDeityBoon;
global.syncDeityBlessings=function(pl){
 if(!pl)return false;
 for(const card of activeCards())applyDeityBoon(pl,card);
 return true;
};
function visual(pl,card,kind,origin,r=35,end=null){
 const s=court(pl),d=DEITY_MAP[card.deityId];
 if(s.fx.length>=36)s.fx.shift();
 s.fx.push({kind,t:s.t,x:origin.x,y:origin.y,r,x2:end?.x,y2:end?.y,color:d.color,seed:DEITIES.indexOf(d),asc:card.isAscension});
}
function buff(pl,card,key,v){
 const s=court(pl),old=s.buffs.find(b=>b.key===key&&b.card===card);
 const until=s.t+(key==='ward'?4:3);
 if(old)old.until=until;else s.buffs.push({card,key,v,until,color:DEITY_MAP[card.deityId].color});
 visual(pl,card,key,pl);
}
function bonus(pl,key){
 let sum=0;
 for(const b of pl?.cardEffects?.veil?.buffs||[])if(b.key===key)sum+=b.v;
 return sum/100;
}
function applyArcana(pl,card,key,v,enemy){
 const s=court(pl),color=DEITY_MAP[card.deityId].color;
 const o=enemy||pl,damage=(pl.dmg||10)*v/100;
 function strike(target,base=damage){
  if(!target||target.dead||target.hp<=0)return 0;
  s.secondary=true;
  try{return secondaryDamage(pl,target,base,color,card.id);}
  finally{s.secondary=false;}
 }
 const around=(r=104,n=14)=>nearestTargets(o.x,o.y,r,null,n);
 const nearest=()=>enemy&&!enemy.dead&&enemy.hp>0?enemy:around(360,1)[0];
 switch(key){
  case 'power':case 'guard':case 'luck':case 'rhythm':case 'spur':case 'ward':
   buff(pl,card,key,v);break;
  case 'heart':
   heal(pl,pl.maxHp*v/100);visual(pl,card,key,pl);break;
  case 'life':
   pl.hp=Math.max(1,pl.maxHp*v/100);pl.inv=true;pl.invT=1800;
   pl._voltaCor=DEITY_MAP[card.deityId].color;pl._voltaDe=card.deityId;
   visual(pl,card,'heart',pl,62);notice(pl,card.name);break;
  case 'spring':
   pl._dashCd=Math.max(0,(pl._dashCd||0)-v);visual(pl,card,key,pl);break;
  case 'nova':case 'thorn':case 'seal':case 'well':{
   const r=key==='well'?115:key==='seal'?145:104;
   visual(pl,card,key,o,r);
   for(const target of around(r)){
    if(key==='seal'){
     const old=s.marks.find(m=>m.target===target&&m.card===card);
     if(old)old.until=s.t+4;
     else s.marks.push({target,until:s.t+4,v,card,color});
     continue;
    }
    if(!isBossTarget(target)&&!target.slowImmune&&!target.phased){
     if(key==='thorn'&&!target.freezeImmune)target._veilRoot=1.2;
     if(key==='well'){
      const a=Math.min(.28,23/Math.max(1,distance(o,target)));
      target.x+=(o.x-target.x)*a;target.y+=(o.y-target.y)*a;
     }
    }
    strike(target);
   }
   break;
  }
  case 'echo':case 'drain':case 'fang':{
   const target=key==='fang'?around(330,80).sort((a,b)=>hpRatio(a)-hpRatio(b))[0]:nearest();
   if(!target)break;
   visual(pl,card,key,pl,26,target);
   if(strike(target)>0&&key==='drain')heal(pl,pl.maxHp*.02);
   break;
  }
  case 'arc':{
   let from=pl;
   for(const target of around(205,4)){
    visual(pl,card,key,from,24,target);strike(target);from=target;
   }
   break;
  }
  case 'ray':{
   const target=nearest()||o,a=Math.atan2(target.y-pl.y,target.x-pl.x),dx=Math.cos(a),dy=Math.sin(a);
   visual(pl,card,key,pl,24,{x:pl.x+380*dx,y:pl.y+380*dy});
   for(const t of livingTargets()){
    const x=t.x-pl.x,y=t.y-pl.y,d=x*dx+y*dy;
    if(d>=0&&d<=380&&Math.abs(x*dy-y*dx)<=15+(t.radius||8))strike(t);
   }
   break;
  }
  default:throw new Error('Poder desconhecido '+key);
 }
}
function cast(pl,card,key,v,target){
 const s=court(pl);
 if(key==='echo'||key==='well'){
  const anchor=key==='well'?{x:(target||pl).x,y:(target||pl).y}:target;
  for(const delay of [.19,.39])s.pending.push({at:s.t+delay,card,key,v,target:anchor});
  s.pending.sort((a,b)=>a.at-b.at);
  if(key==='echo')return;
 }
 applyArcana(pl,card,key,v,target);
}
function trigger(pl,event,target){
 const s=pl?.cardEffects?.veil,entries=s?.byEvent[event];
 if(!entries||pl.dead||s.secondary)return false;
 let done=false;
 for(const card of entries){
  if(s.ready[card.id]>s.t)continue;
  const value=card.isAscension?card.values[0]:card.value;
  s.ready[card.id]=event==='death'?Infinity:s.t+card.cd;
  cast(pl,card,card.action,value,target);
  if(card.extra)cast(pl,card,card.extra,card.add,target);
  if(typeof Audio!=='undefined')Audio.reforged?.('veil',card.deityId);
  done=true;
  if(event==='death')break;
 }
 return done;
}
function dynamicDamageBonusV4(pl,target){
 const s=pl?.cardEffects?.veil;
 if(!s)return 0;
 let mark=0;
 for(const m of s.marks)if(m.target===target)mark=Math.max(mark,m.v);
 return mark/100+bonus(pl,'power');
}
const attackSpeedBonus=pl=>bonus(pl,'rhythm');
global.getBlessingMoveBonus=pl=>Math.min(.65,bonus(pl,'spur'));
global.getBlessingAttackSpeedBonus=attackSpeedBonus;
global.notifyBlessingAttack=pl=>1/(1+attackSpeedBonus(pl));
global.getBlessingCritChance=pl=>clamp((pl?.cardEffects?.critChance||0)+bonus(pl,'luck'),0,.95);
global.getBlessingIncomingDamageMultiplier=pl=>1-Math.min(.70,bonus(pl,'guard'));
global.notifyBlessingDash=pl=>trigger(pl,'dash');
global.notifyBlessingDashAvoid=pl=>trigger(pl,'veil');
global.notifyBlessingDamageTaken=(pl,amount)=>{
 if(!(amount>0)||!pl?.cardEffects?.veil)return;
 court(pl).calm=0;trigger(pl,'wound');
};
global.shouldBlessingDodge=pl=>{
 const s=pl?.cardEffects?.veil;
 if(!s)return false;
 const i=s.buffs.findIndex(b=>b.key==='ward');
 if(i<0)return false;
 const [b]=s.buffs.splice(i,1);
 applyArcana(pl,b.card,'nova',b.v);
 return true;
};
global.shouldBlessingPreventDeath=pl=>trigger(pl,'death');
global.notifyBlessingKill=(pl,target)=>{
 const s=pl?.cardEffects?.veil;
 if(!s||!target||s.secondary||s.kills.has(target))return;
 s.kills.add(target);
 if(++s.hunt%3===0)trigger(pl,'hunt',target);
};
global.notifyBlessingHit=(pl,target,damage,weapon)=>{
 const s=pl?.cardEffects?.veil;
 if(!s||!target||!(damage>0)||s.secondary||pl.dead||target.phased)return;
 const same=s.previous===target,boss=isBossTarget(target);
 const crit=target._lastHitCrit??pl._lastAttackWasCrit;
 const ratio=hpRatio(target),d=distance(pl,target);
 s.focus=same?s.focus+1:1;
 const changed=s.previous&&!same;
 s.previous=target;
 if(boss)++s.boss;
 if(changed||(boss&&s.boss%4===0))trigger(pl,'turn',target);
 if(boss&&s.boss%6===0)trigger(pl,'hunt',target);
 if(++s.hit%5===0)trigger(pl,'hit',target);
 if(s.focus%3===0)trigger(pl,'focus',target);
 if(d>130){if(++s.far%3===0)trigger(pl,'far',target);}
 else if(++s.near%3===0)trigger(pl,'close',target);
 if(crit)trigger(pl,'crit',target);
 if(ratio<=.4)trigger(pl,'low',target);
 if((target._veilBefore??ratio)>=.8)trigger(pl,'high',target);
 if(hpRatio(pl)<=.5)trigger(pl,'risk',target);
};
global.applyBlessingSummonDamage=(pl,target,damage,meta={})=>{
 if(target){target._lastDamageOwner=pl;target._lastHitCrit=!!meta.didCrit;target._veilBefore=hpRatio(target);}
 return damage*(1+dynamicDamageBonusV4(pl,target));
};
global.notifyBlessingSummonDamageResolved=(pl,target,damage)=>{
 if(damage>0&&target&&(target.dead||target.hp<=0))global.notifyBlessingKill(pl,target);
};
global.updateBlessingEffects=(pl,dt)=>{
 const s=pl?.cardEffects?.veil;
 if(!s||pl.dead||!(dt>0))return;
 s.t+=dt;s.cycle+=dt;s.calm+=dt;
 for(const list of [s.buffs,s.marks,s.fx]){
  for(let i=list.length-1;i>=0;i--){
   const b=list[i];
   if((b.until??b.t+.56)<=s.t||b.target?.dead)list.splice(i,1);
  }
 }
 while(s.pending.length&&s.pending[0].at<=s.t){
  const q=s.pending.shift();applyArcana(pl,q.card,q.key,q.v,q.target);
 }
 const step=distance(s,pl);
 if(step<200)s.walk+=step;
 s.x=pl.x;s.y=pl.y;
 if(s.walk>=320){s.walk-=320;trigger(pl,'step');}
 if(s.cycle>=6){s.cycle%=6;trigger(pl,'cycle');}
 if(s.calm>=5){s.calm%=5;trigger(pl,'calm');}
};
global.applyCardWaveRegen=function(){
 legacyBlessingWaveRegen();
 for(const pl of gamePlayers()){
  const s=pl.cardEffects?.veil;
  if(!s)continue;
  s.previous=null;s.pending.length=s.marks.length=0;s.focus=0;
  for(const c of s.byEvent.death||[])delete s.ready[c.id];
  trigger(pl,'wave');
 }
};
global.resetCardBlessings=function(){
 replaceActiveCards([]);selectedCardOffer=selectedCardElement=pendingAscensionDeity=null;currentOfferIsAscension=false;committing=false;
 for(const pl of allGamePlayers()){
  if(pl.cardEffects)for(const k of ['veil','boons','ascensions'])delete pl.cardEffects[k];
 }
 global.updateBlessingsHUD();
};
global.applyCardCrit=function(pl,baseDmg,target,weapon=null){
 if(!pl)return baseDmg;
 let damage=baseDmg*(1+dynamicDamageBonusV4(pl,target));
 if(typeof getCampaignShopDamageBonus==='function')damage*=1+getCampaignShopDamageBonus(pl,target);
 if(typeof CampProgressionSystem!=='undefined'&&CampProgressionSystem?.damageBonus)damage*=1+CampProgressionSystem.damageBonus(pl,target);
 let chance=(pl.baseCrit||0)+global.getBlessingCritChance(pl);
 if(typeof getCampaignShopCritBonus==='function')chance+=getCampaignShopCritBonus(pl);
 const e=effect(pl);
 const didCrit=!!e.forceCrit||Math.random()<clamp(chance,0,.95);
 e.forceCrit=false;
 if(didCrit){
  let mult=Math.max(2.5,e.critMult||0)+(e.critMultBonus||0);
  damage*=mult;
  particles(pl.x,pl.y-10,'#ffd35a',7,48);
  global.RunStats?.recordCritical({playerIndex:pl.idx||0,attackEventId:pl._runAttackEventId||null});
 }
 pl._lastAttackWasCrit=didCrit;
 if(target){target._lastDamageOwner=pl;target._lastHitCrit=didCrit;target._veilBefore=hpRatio(target);}
 if(typeof campaignModifyOutgoingDamage==='function')damage=campaignModifyOutgoingDamage(pl,target,damage);
 return damage;
};
global.updateBlessingsHUD=function(){legacyBlessingsHud();if(typeof document==='undefined')return;const host=document.getElementById('blessings-hud');if(!host)return;[...host.children].forEach((node,index)=>{const card=activeCards()[index];if(!card)return;const count=deityOwnedCount(card.deityId),asc=activeCards().find(owned=>owned.isAscension&&owned.deityId===card.deityId),badge=document.createElement('small');badge.className='blessing-affinity-badge';badge.textContent=card.isAscension?'★':`${count}/3`;node.classList.toggle('ascension-pip',!!card.isAscension);node.style.color=DEITY_MAP[card.deityId]?.color||'#ace';node.title=`${card.name} — ${card.desc} · ${card.valueText} · ${asc?`Ascensão: ${asc.name}`:`Afinidade ${count}/3`}`;node.appendChild(badge);});}
global.DEITY_BLESSINGS_V4=Object.freeze(DEITIES);
global.DEITY_BLESSINGS_V2=global.DEITY_BLESSINGS_V4;
global.DEITY_BLESSING_ASCENSIONS=Object.freeze(ASCENSIONS);
global.DEITY_BLESSING_RARITIES=Object.freeze(RARITY_ORDER.map(id=>Object.freeze({id,...RARITY_META[id]})));
global.formatDeityBlessingValue=(card,_value,index=card?.rarityIndex??0)=>cardValueText({...card,rarityIndex:index,value:Array.isArray(card?.values)?card.values[index]:card?.value});
global.makeVeilCard=materialize;
global.__DEITY_BLESSING_DEBUG__={materialize,dynamicDamageBonusV4,attackSpeedBonus,deityOwnedCount,ascensionReadyDeity,livingTargets};
})(window);
