// SPAWN
// ═══════════════════════════════════════════════════════
// Enemy type weights per wave
function pickType(wave){
  const pool=[];
  // Bioma 7: Arena das Górgonas (31+)
  if(wave>=31){
    pool.push(...Array(5).fill('hoplita'));
    pool.push(...Array(3).fill('carpideira'));
    // Na onda dos ídolos já sobra raio: menos Crias de Argos.
    pool.push(...Array(wave===34?1:2).fill('argos'));
    if(wave>=32||Math.random()<.5) pool.push(...Array(2).fill('minotauro'));
    return pool[Math.floor(Math.random()*pool.length)];
  }
  // Bioma 6: Navio dos Afogados (26+)
  if(wave>=26){
    pool.push(...Array(6).fill('grumete'));
    pool.push(...Array(2).fill('pistoleiro'));
    if(wave>=27||Math.random()<.5) pool.push(...Array(2).fill('bucaneiro'));
    pool.push(...Array(2).fill('caranguejo'));
    return pool[Math.floor(Math.random()*pool.length)];
  }
  // Bioma 5: Profundezas Vulcânicas (21+)
  if(wave>=21){
    pool.push(...Array(3).fill('fire_imp'));      // menos kamikazes
    pool.push(...Array(4).fill('demon_knight'));
    pool.push(...Array(3).fill('lava_bat'));
    return pool[Math.floor(Math.random()*pool.length)];
  }
  // Bioma 4: Deserto das Cinzas (16-20)
  if(wave>=16){
    pool.push(...Array(3).fill('sand_worm_small'));
    pool.push(...Array(3).fill('cultist'));
    pool.push(...Array(4).fill('obsidian_scorpion'));
    return pool[Math.floor(Math.random()*pool.length)];
  }
  // Bioma 3: Picos Nevados (11-15)
  if(wave>=11){
    pool.push(...Array(5).fill('ice_zombie'));
    pool.push(...Array(2).fill('crystal_golem'));
    pool.push(...Array(3).fill('wind_specter'));
    return pool[Math.floor(Math.random()*pool.length)];
  }
  // Bioma 2: Floresta Sombria (6-10)
  if(wave>=6){
    pool.push(...Array(3).fill('spitting_spider'));
    pool.push(...Array(2).fill('corrupt_ent'));   // menos tanques
    pool.push(...Array(3).fill('hungry_wolf'));
    pool.push(...Array(3).fill('shroom'));
    return pool[Math.floor(Math.random()*pool.length)];
  }
  // Bioma 1: Castelo em Ruínas (1-5)
  pool.push(...Array(5).fill('runner_goblin'));
  if(wave>=2) pool.push(...Array(2).fill('shield_orc'));
  if(wave>=3) pool.push(...Array(3).fill('archer_skeleton'));
  if(wave>=4) pool.push(...Array(2).fill('shield_orc'),...Array(2).fill('runner_goblin'));
  if(wave>=5) pool.push(...Array(2).fill('archer_skeleton'));
  return pool[Math.floor(Math.random()*pool.length)];
}

/* Onda que passa muito do tempo. Com a missão ou o chefe em aberto a horda não para de nascer,
   e ficar parado ali rendia moeda, experiência e material sem limite. Depois do prazo quem
   nasce já não paga nada e vem mais devagar, para sobrar espaço de terminar o que falta. */
const MXSobra=(()=>{
  const PRAZO=Object.freeze({onda:90,chefe:150,folga:1.5});
  let onda=0,tempo=0,avisou=false;
  const prazo=()=>wave%5===0?PRAZO.chefe:PRAZO.onda,passou=()=>onda===wave&&tempo>prazo();
  return Object.freeze({PRAZO,passou,ritmo:()=>passou()?PRAZO.folga:1,
    zera(){onda=0;tempo=0;avisou=false},
    tick(dt){
      if(onda!==wave){onda=wave;tempo=0;avisou=false}
      tempo+=dt;
      if(avisou||!passou())return;
      avisou=true;spawnLevelUpNotice(320,206,wave%5===0?'A HORDA SECOU · ACABE COM O CHEFE':'A HORDA SECOU · TERMINE A MISSÃO',0);
    }});
})();

function spawnEnemy(){
  const group=campaignSharedPlayers(), hero=group[0]||player;
  const type=MXDirector.type(pickType(wave),wave,hero,enemies);
  const {x,y}=MXDirector.position(group,corposDeCenario(),enemies);
  const enemy=new Enemy(x,y,wave,type);
  if(MXCamera.visible(enemy,0))enemy._emergeUntil=MXWorld.elapsed+.43;
  if(enemy.isArcher||enemy.isPirateGunner||enemy.isCultist||enemy.isSpitter||MXCamera.visible(enemy,0))
    MXDirector.signals.push({x,y,life:.85});
  enemies.push(enemy);
  if(typeof campaignObjectives!=='undefined')campaignObjectives.onEnemySpawn(enemy);
  return enemy;
}
