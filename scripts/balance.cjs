// Compare the same fixed observation window in each class under base rules.
// This is a cadence estimate. No claim of effective in-game DPS.
const {open,out}=require('./browser.cjs'),fs=require('fs');
(async()=>{
 const {browser,ev}=await open();
 try{
 const data=await ev(`(()=>{
   const seed=761,random=MXWorld.random(seed);
   const waves=[1,4,8,13,18,23],types=['runner_goblin','shield_orc','corrupt_ent','crystal_golem','obsidian_scorpion','demon_knight'];
   const rows=Object.values(WEAPON_DEFS).map(def=>{
     const cd=campaignWeaponCooldown(def,'common'),dmg=campaignWeaponDamage(def,'common'),hits=Math.floor(20000/cd);
     const targets=waves.map((v,i)=>{
       const stat=statsInimigo(v,types[i]),health=stat.hp*DIFF.medium.enemyHp;
       return {wave:v,type:types[i],nominalTtk:Math.round(Math.ceil(health/dmg)*cd),contacts:Math.ceil(CLASS_DEFS[def.classId].baseHp/(stat.dmg||1))};
     });
     return {id:def.id,hero:def.classId,range:def.range,cd,dmg,hits,dps:+(dmg*1000/cd).toFixed(1),targets};
   });
   const draws=Array.from({length:250},()=>rows[Math.floor(random()*rows.length)].dps).sort((a,b)=>a-b);
   return {seed,waves,p10:draws[25],p90:draws[225],rows:rows.sort((a,b)=>a.dps-b.dps)};
 })()`);
 if(data.rows.some(w=>!Number.isFinite(w.dps)||w.dps<=0||w.cd<90))throw Error('Parâmetros de arma inconsistentes');
 fs.writeFileSync(out+'/balance.json',JSON.stringify(data,null,2));
 console.log(data.rows.length,data.p10,data.p90,data.rows.slice(0,3).map(e=>e.id),data.rows.slice(-3).map(e=>e.id));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});