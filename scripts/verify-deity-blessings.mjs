import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { readGameHtml } from './lib/game-html.cjs';

const dataSource=fs.readFileSync(new URL('../src/blessings/blessing-data.js',import.meta.url),'utf8');
const systemSource=fs.readFileSync(new URL('../src/blessings/blessing-system.js',import.meta.url),'utf8');
const indexSource=readGameHtml();
const codexSource=fs.readFileSync(new URL('../src/ui/menu-codex-system.js',import.meta.url),'utf8');

let clock=10000;
let randomValue=.99;
let legacySkips=0;
const math=Object.create(Math);
math.random=()=>randomValue;
const context={
  console,WeakMap,Set,Map,Object,Array,Number,String,Math:math,Date,
  performance:{now:()=>clock},setTimeout:(fn)=>{fn();return 1;},clearTimeout(){},
  window:{},document:{getElementById:()=>null,querySelectorAll:()=>[],querySelector:()=>null},
  activeCardBlessings:[],player:null,player2:null,gameMode:1,wave:1,
  enemies:[],bossOrc:null,bossSkel:null,bossSpider:null,bossMajor:null,petBoss:null,
  applyCardWaveRegen(){},getCampaignShopDamageBonus:()=>0,getCampaignShopCritBonus:()=>0,
  campaignModifyOutgoingDamage:(_pl,_target,damage)=>damage,
  notifyCampaignShopTargetKilled(){},updateBlessingsHUD(){},hideAllScreens(){},closeCardOffer(){},skipCardOffer(){legacySkips++;},
  spawnParts(){},spawnLevelUpNotice(){},healCampaignPlayer(pl,amount){const before=pl.hp;pl.hp=Math.min(pl.maxHp,pl.hp+amount);return pl.hp-before;},
  allTargets:list=>list,CampProgressionSystem:{damageBonus:()=>0},
};
context.window=context;
vm.createContext(context);
vm.runInContext(dataSource,context,{filename:'blessing-data.js'});
vm.runInContext(systemSource,context,{filename:'blessing-system.js'});
assert.equal(typeof context.applyDeityBoon,'function','O motor deve publicar applyDeityBoon sem depender de uma declaração global antiga.');
assert.equal(typeof context.notifyBlessingAttack,'function','O motor deve publicar notifyBlessingAttack sem depender de outro módulo.');

const deities=context.DEITY_BLESSINGS_V4;
const ascensions=context.DEITY_BLESSING_ASCENSIONS;
const rarities=context.DEITY_BLESSING_RARITIES;
const api=context,debug=api.__DEITY_BLESSING_DEBUG__;
function hero(idx=0){return {x:100,y:100,maxHp:100,hp:40,dmg:100,speed:180,idx,_dashCd:1800,cardEffects:{}};}
function monster(x=135,y=100){return {x,y,hp:10000,maxHp:10000,radius:10,takeDmg(n){this.hp-=n;}};}
const make=(id,i=0,rank='comum')=>{
 const d=deities.find(d=>d.id===id);
 return debug.materialize(d,d.boons[i],rank);
};
const equip=(pl,...cards)=>cards.forEach(c=>assert.equal(api.applyDeityBoon(pl,c),true));
function setup(){
 api.player=hero();api.player2=null;api.gameMode=1;api.activeCardBlessings=[];api.enemies=[monster(),monster(155)];
 return [api.player,...api.enemies];
}
const hit=(p,e,n=1)=>{for(let i=0;i<n;i++)api.notifyBlessingHit(p,e,100);};
function fire(k,p,e,b){
 switch(k){
  case 'death':p.hp=0;assert.ok(api.shouldBlessingPreventDeath(p));break;
  case 'wave':api.applyCardWaveRegen();break;
  case 'crit':e._lastHitCrit=true;hit(p,e);break;
  case 'focus':case 'close':hit(p,e,3);break;
  case 'far':e.x=255;hit(p,e,3);break;
  case 'turn':hit(p,b);hit(p,e);break;
  case 'hit':hit(p,e,5);break;
  case 'low':e.hp=3000;hit(p,e);break;
  case 'risk':case 'high':hit(p,e);break;
  case 'wound':api.notifyBlessingDamageTaken(p,8);break;
  case 'dash':api.notifyBlessingDash(p);break;
  case 'veil':api.notifyBlessingDashAvoid(p);break;
  case 'step':
   for(const dir of [1,-1,1,-1]){p.x+=dir*80;api.updateBlessingEffects(p,.25);}
   break;
  case 'hunt':for(let n=0;n<3;n++)api.notifyBlessingKill(p,{...monster(),hp:0,dead:true});break;
  case 'cycle':api.updateBlessingEffects(p,6);break;
  case 'calm':api.updateBlessingEffects(p,5);break;
  default:throw Error(k);
 }
}
function measure(action,v,p,s,card){
 const near=(num,expected)=>assert.ok(Math.abs(num-expected)<1e-6,card.name+' / '+action+' '+num+' ≠ '+expected);
 const damage=api.enemies.reduce((n,t)=>n+(card.trigger==='low'&&t===api.enemies[0]?3000:10000)-t.hp,0);
 switch(action){
  case 'life':near(p.hp,v);assert.ok(p.inv);assert.equal(api.shouldBlessingPreventDeath(p),false);break;
  case 'ward':assert.ok(s.buffs.some(b=>b.key==='ward'&&b.v===v));break;
  case 'guard':near(api.getBlessingIncomingDamageMultiplier(p),1-v/100);break;
  case 'power':near(debug.dynamicDamageBonusV4(p,null),v/100);break;
  case 'luck':near(api.getBlessingCritChance(p),v/100);break;
  case 'rhythm':near(api.notifyBlessingAttack(p),1/(1+v/100));break;
  case 'spur':near(api.getBlessingMoveBonus(p),v/100);break;
  case 'heart':near(p.hp,40+v);break;
  case 'spring':near(p._dashCd,1800-v);break;
  case 'seal':assert.ok(s.marks.length);near(debug.dynamicDamageBonusV4(p,s.marks[0].target),v/100);break;
  case 'thorn':assert.ok(api.enemies.some(t=>t._veilRoot>0));break;
  case 'drain':near(p.hp,42);break;
  case 'ray':case 'nova':case 'arc':case 'fang':case 'well':case 'echo':break;
  default:throw Error(action);
 }
 if(['thorn','drain','ray','nova','arc','fang','well','echo'].includes(action)){
  assert.ok(damage+.001>=v*({echo:2,well:3}[action]||1),card.name+' sem dano '+action+' '+damage);
 }
}
assert.equal(deities.length,15);
assert.equal(new Set(deities.map(d=>d.name)).size,15);
assert.equal(new Set(deities.map(d=>d.notes.join())).size,15);
assert.equal(rarities.map(r=>r.id).join(),'comum,incomum,rara,epica,lendaria');
const ids=new Set(),names=new Set();let scenarios=0;
for(const d of deities){
 assert.equal(d.boons.length,5);assert.equal(ascensions[d.id].length,2);assert.ok(d.dialogues.length>=2);
 assert.ok(!/zeus|sauron|nazgul|ares|hecate|selene|moros|atena|hermes|hefesto|artemis|poseidon|hercules|dionisio|ents/.test(d.id));
 for(const c of [...d.boons,...ascensions[d.id]]){
  assert.equal(c.deityId,d.id);ids.add(c.id);names.add(c.name);
  assert.ok(c.desc&&c.role&&c.sign);
  if(!c.isAscension){
   assert.equal(c.values.length,5);assert.ok(c.values.every((v,i)=>!i||v>c.values[i-1]));
  }else assert.ok(c.standalone&&c.extra&&c.add);
  for(const [i,v] of c.values.entries()){
   const [p,e,b]=setup();
   const card=c.isAscension?api.rollAscensionOffer(d.id).find(x=>x.id===c.id):debug.materialize(d,c,rarities[i].id);
   assert.equal(card.value,v);assert.ok(card.valueText&&!/NaN|undefined/.test(card.valueText));
   assert.equal(api.formatDeityBlessingValue(c,v,i),card.valueText);
   equip(p,card);assert.equal(api.applyDeityBoon(p,card),false);
   fire(card.trigger,p,e,b);api.updateBlessingEffects(p,.41);
   const s=p.cardEffects.veil;
   assert.ok(s.ready[c.id]!=null,card.id+' não acionou');
   measure(c.action,v,p,s,card);if(c.extra)measure(c.extra,c.add,p,s,card);
   assert.equal(s.pending.length,0);assert.ok(s.fx.length<=36);
   scenarios++;
  }
 }
}
assert.equal(ids.size,105);assert.equal(names.size,105);assert.equal(scenarios,405);
for(const r of [.01,.5,.74,.94,.999]){
 randomValue=r;
 const expected=rarities[[.01,.5,.74,.94,.999].indexOf(r)].id;
 assert.equal(api.rollCardRarity(),expected);
}
{
 const [p,e]=setup();randomValue=0;
 api.player2=hero(1);api.gameMode=2;api.player2.dead=true;
 for(let i=0;i<3;i++){
  const cards=api.rollCardOffer(3);assert.equal(cards.length,3);assert.equal(new Set(cards.map(c=>c.id)).size,3);
  assert.ok(cards.every(c=>c.deityId==='nival'&&!api.activeCardBlessings.some(a=>a.id===c.id)));
  api.pickCard(cards[0]);api.confirmCardOffer();api.confirmCardOffer();
  assert.equal(api.activeCardBlessings.length,i+1);
 }
 assert.equal(debug.ascensionReadyDeity(),'nival');
 assert.equal(api.skipCardOffer(),false);
 assert.equal(api.rollCardOffer(3)[0].deityId,'velis');
 const asc=api.rollAscensionOffer('nival');assert.equal(asc.length,2);
 api.pickCard(asc[0]);api.confirmCardOffer();assert.equal(api.rollAscensionOffer('nival').length,0);
 assert.equal(api.activeCardBlessings.length,4);
 assert.ok(api.player2.dead);api.player2.dead=false;api.syncDeityBlessings(api.player2);
 api.notifyBlessingDash(p);assert.equal(api.player2.cardEffects.veil.pending.length,0);
 assert.equal(p.cardEffects.veil.pending.length,6);
 api.updateBlessingEffects(p,.01);assert.equal(p.cardEffects.veil.pending.length,6);
 api.updateBlessingEffects(p,.5);assert.equal(p.cardEffects.veil.pending.length,0);
 assert.ok(e.hp<10000);
 p.cardEffects.regenPerWave=5;api.resetCardBlessings();assert.equal(api.activeCardBlessings.length,0);
 assert.equal(p.cardEffects.regenPerWave,5);assert.equal(p.cardEffects.veil,undefined);
}
{
 const [p,e]=setup();randomValue=.999;
 equip(p,make('orun',4),make('nival',2),make('nival'),make('orun'));
 e.isBoss=true;api.enemies=[e];const x=e.x;
 api.notifyBlessingDash(p);hit(p,e,6);assert.equal(e.x,x);assert.equal(e._veilRoot,undefined);
 assert.equal(p.hp,42);assert.ok(Math.abs(api.applyBlessingSummonDamage(p,e,100)-115)<1e-8);
 api.updateBlessingEffects(p,4.5);assert.equal(api.applyBlessingSummonDamage(p,e,100),100);
 p.baseCrit=.25;randomValue=.24;assert.equal(api.applyCardCrit(p,100,e),250);
}
{
 const [p,e]=setup();equip(p,make('brum',1),make('orun',3));
 api.notifyBlessingDamageTaken(p,8);assert.equal(api.shouldBlessingDodge(p),true);
 assert.equal(api.shouldBlessingDodge(p),false);assert.ok(e.hp<10000);
 api.updateBlessingEffects(p,3.1);assert.equal(api.getBlessingIncomingDamageMultiplier(p),1);
}
{
 const [p,e]=setup();equip(p,make('nival',2));
 for(let i=0;i<5;i++)api.notifyBlessingKill(p,e);
 assert.equal(p.cardEffects.veil.hunt,1);
 api.activeCardBlessings=deities.slice(0,4).flatMap(d=>d.boons.slice(0,2));
 for(let i=0;i<10;i++)assert.ok(api.rollCardOffer().affinityFocus);
}
assert.ok(indexSource.includes('VeilStage?.draw(ctx,player2)')&&codexSource.includes('patron.image'));
console.log('OK · 15 patronos, 375 variações e 30 legados, afinidade, sorteio, co-op, pausa, chefes e invocações.');
