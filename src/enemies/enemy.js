// ENEMY BASE + TYPES
// ═══════════════════════════════════════════════════════
/* Atributos dos inimigos por onda. Isto vivia DENTRO do construtor de
   Enemy, e por isso o Codex nao tinha como ler: ele guardava uma copia a
   mao, que envelheceu — 15 dos 16 inimigos anunciavam vida e dano que o
   jogo nao entregava (o Ent prometia 98 de vida na onda 1 e chegava com
   200). Agora e' uma fonte so'.
   Os valores aqui sao os CRUS, antes dos multiplicadores de dificuldade e
   do reforco de onda tardia, que o construtor aplica em seguida. */
function statsInimigo(wave,type){
  return {
    // ── Bioma 1: Castelo ──
    runner_goblin:    {hp:18+wave*5,  spd:90+wave*5,  dmg:5+wave*0.8,  r:11, xp:3,  sc:0.9},
    shield_orc:       {hp:100+wave*16,spd:32+wave*2,  dmg:16+wave*1.5, r:18, xp:11, sc:1.2, shield:true},
    archer_skeleton:  {hp:22+wave*4,  spd:38+wave*2,  dmg:10+wave*1.5, r:12, xp:5,  sc:0.95, archer:true},
    // ── Bioma 2: Floresta ──
    spitting_spider:  {hp:28+wave*5,  spd:50+wave*3,  dmg:0,           r:12, xp:4,  sc:0.9,  spitter:true},
    corrupt_ent:      {hp:180+wave*20,spd:20+wave,    dmg:20+wave*2.2, r:22, xp:17, sc:1.4,  ent:true},
    hungry_wolf:      {hp:40+wave*7,  spd:35,         dmg:15+wave*1.5, r:13, xp:6,  sc:1.0,  wolf:true},
    shroom:           {hp:50+wave*8,  spd:26+wave,    dmg:12+wave*1.2, r:13, xp:6,  sc:1.05, spitter:true, shroom:true},
    // ── Bioma 3: Neve ──
    ice_zombie:       {hp:65+wave*9,  spd:35+wave*2,  dmg:10+wave*1.5, r:14, xp:7,  sc:1.0,  iceTouch:true},
    crystal_golem:    {hp:150+wave*19,spd:28+wave,    dmg:20+wave*2.2, r:20, xp:20, sc:1.5,  crystalSplit:true},
    wind_specter:     {hp:45+wave*7,  spd:55+wave*3,  dmg:8+wave,      r:13, xp:8,  sc:0.95, specter:true},
    // ── Bioma 4: Deserto ──
    sand_worm_small:  {hp:50+wave*8,  spd:0,          dmg:16+wave*2.5, r:14, xp:7,  sc:1.1,  burrower:true},
    cultist:          {hp:30+wave*5,  spd:38+wave*1.6,dmg:9+wave*1.1,  r:12, xp:6,  sc:0.95, cultist:true},
    obsidian_scorpion:{hp:60+wave*10, spd:62+wave*4,  dmg:11+wave*1.5, r:14, xp:8,  sc:1.1,  poison:true},
    // ── Bioma 5: Vulcão ──
    fire_imp:         {hp:20+wave*3,  spd:75+wave*5,  dmg:14+wave*1.6, r:11, xp:6,  sc:0.9,  kamikaze:true},
    demon_knight:     {hp:110+wave*15,spd:50+wave*2.5,dmg:20+wave*2,   r:17, xp:15, sc:1.3,  immune:true},
    lava_bat:         {hp:28+wave*4,  spd:60+wave*3,  dmg:10+wave*1.5, r:11, xp:5,  sc:0.9,  flyer:true},
    // ── Legacy (fallback) ──
    goblin:    {hp:28+wave*7,  spd:50+wave*3,  dmg:7+wave*0.8, r:13, xp:3, sc:1.0},
    orc:       {hp:75+wave*16, spd:36+wave*2,  dmg:15+wave*1.8,r:17, xp:8, sc:1.2},
    skeleton:  {hp:22+wave*4,  spd:55+wave*4,  dmg:5+wave*0.8, r:12, xp:4, sc:0.95},
    troll:     {hp:150+wave*22,spd:26+wave*1.5,dmg:22+wave*2.2,r:22, xp:18,sc:1.5},
    spider:    {hp:18+wave*3,  spd:70+wave*5,  dmg:4+wave*0.7, r:11, xp:2, sc:0.85},
    snow_tiger:{hp:50+wave*10, spd:65+wave*4,  dmg:12+wave*1.8,r:15, xp:6, sc:1.1},
    snow_zombie:{hp:65+wave*9, spd:32+wave*2,  dmg:10+wave*1.5,r:14, xp:7, sc:1.0},
    ice_golem: {hp:180+wave*24,spd:20+wave,    dmg:24+wave*2.2,r:24, xp:22,sc:1.6},
    }[type]||{hp:30,spd:50,dmg:8,r:13,xp:3,sc:1.0};
}
window.statsInimigo=statsInimigo;

class Enemy {
  constructor(x,y,wave,type){
    this.x=x; this.y=y;
    this.type=type;
    this.dead=false;
    this.frameIdx=0; this.frameTick=0;
    this.dir='down';
    this.golpeAnim=0;   // so' para a animacao; nao mexe em dano nem cadencia

    // Stats per type
    const d=DIFF[difficulty];
    const cfg=statsInimigo(wave,type);

    // Fewer late-wave enemies, but each one scales enough to remain a threat.
    const campaignLate=(typeof bossRushMode!=='undefined'&&bossRushMode)?0:Math.max(0,wave-5);
    const lateHpScale=1+campaignLate*d.enemyLateHp;
    const lateDmgScale=1+campaignLate*d.enemyLateDmg;
    this.hp=Math.round(cfg.hp*d.enemyHp*lateHpScale); this.maxHp=this.hp;
    this.speed=cfg.spd*d.enemySpd; this.baseSpeed=this.speed;
    this.damage=cfg.dmg*d.enemyDmg*lateDmgScale;
    this.radius=cfg.r; this.xpVal=cfg.xp; this.scale=cfg.sc;
    // Special flags from cfg
    if(cfg.shield)        { this.hasShield=true; this.shieldDir=0; }
    if(cfg.archer)        { this.isArcher=true; this.shotCd=2200+Math.random()*800; this.shotTimer=this.shotCd*0.5; }
    if(cfg.spitter)       { this.isSpitter=true; this.shotCd=2100; this.shotTimer=450+Math.random()*500; }
    if(cfg.ent)           { this.isEnt=true; }
    if(cfg.wolf)          { this.isWolf=true; this.wolfState='idle'; this.wolfAimTimer=0; this.wolfDashVx=0; this.wolfDashVy=0; this.wolfDashTimer=0; }
    if(cfg.iceTouch)      { this.iceTouch=true; }
    if(cfg.crystalSplit)  { this.crystalSplit=true; }
    if(cfg.specter)       { this.isSpecter=true; this.phaseTimer=3000; this.phased=false; }
    if(cfg.burrower)      { this.isBurrower=true; this.burrowState='surface'; this.burrowTimer=2000+Math.random()*1000; this.targetPx=0; this.targetPy=0; }
    if(cfg.cultist)       { this.isCultist=true; this.shotCd=2900; this.shotTimer=900+Math.random()*1400; }
    if(cfg.poison)        { this.isScorpion=true; }
    if(cfg.kamikaze)      { this.isKamikaze=true; this.fuseTimer=-1; }
    if(cfg.shroom)        { this.isShroom=true; this.shotCd=1450; this.shotTimer=300+Math.random()*350; }
    if(cfg.immune)        { this.slowImmune=true; this.freezeImmune=true; }
    if(cfg.flyer)         { this.isFlyer=true; this.shotCd=1800; this.shotTimer=Math.random()*900; this.floatPhase=Math.random()*Math.PI*2; }
  }

  update(dt,px,py){
    NecromancerSystem.updateTargetEffects(this,dt);
    if(this._veilRoot>0){
      this._veilRoot=Math.max(0,this._veilRoot-dt);
      campaignStatusEffects.updateEnemy(this,dt);
      return;
    }
    // Contador da animacao de golpe. Fica no TOPO porque nem todo inimigo
    // chega no trecho de perseguicao — o arqueiro recua em vez de avancar,
    // e com o contador la embaixo ele travava em 520 e nunca soltava a
    // flecha.
    if(this.golpeAnim>0) this.golpeAnim-=dt*1000;
    // A direcao tambem: ela era definida so' no fim, depois de 8 ramos que
    // saem com return antes de chegar la. O arqueiro ficava travado em
    // 'down' e atirava de costas para o alvo. Aponta para o jogador, que e'
    // para onde ele encara mesmo quando recua.
    // Congela durante o golpe: com o jogador circulando em volta, a mira
    // trocava 13 vezes no meio de uma animacao de 460ms e o sprite ficava
    // espelhando e piscando.
    if(this.golpeAnim<=0){
      const vx=px-this.x, vy=py-this.y;
      if(Math.abs(vx)>Math.abs(vy)) this.dir=vx>0?'right':'left';
      else if(Math.abs(vy)>1) this.dir=vy>0?'down':'up';
    }
    // Specter phase (invulnerable)
    if(this.isSpecter){
      this.phaseTimer-=dt*1000;
      if(this.phaseTimer<=0){
        this.phased=!this.phased;
        this.phaseTimer=this.phased?1000:3000;
        if(this.phased) spawnParts(this.x,this.y,'#aaddff',5,30);
      }
    }
    // Burrower (sand worm small)
    if(this.isBurrower){
      this.burrowTimer-=dt*1000;
      if(this.burrowState==='surface'){
        if(this.burrowTimer<=0){
          this.burrowState='burrowing'; this.burrowTimer=800;
          // afundar e emergir tem desenhos proprios; esta bandeira diz qual
          this.emergindo=false;
          this.golpeAnim=window.InimigosNormais?window.InimigosNormais.duracaoGolpe('sand_worm_small'):800;
          spawnParts(this.x,this.y,'#c8a860',6,30);
        }
      } else if(this.burrowState==='burrowing'){
        if(this.burrowTimer<=0){
          // teleport under player
          const allPl=[player,...(gameMode===2&&player2&&!player2.dead?[player2]:[])].filter(p=>!p.dead);
          if(allPl.length){ const tpl=allPl[Math.floor(Math.random()*allPl.length)]; this.targetPx=tpl.x; this.targetPy=Math.max(210,Math.min(MXWorld.h-20,tpl.y)); }
          this.x=this.targetPx; this.y=this.targetPy;
          this.burrowState='emerging'; this.burrowTimer=600;
          this.emergindo=true;
          this.golpeAnim=window.InimigosNormais?window.InimigosNormais.duracaoGolpe('sand_worm_small'):800;
          spawnParts(this.x,this.y,'#c8a860',10,45);
        }
        return; // underground, no movement
      } else {
        if(this.burrowTimer<=0){ this.burrowState='surface'; this.burrowTimer=2500+Math.random()*1000; }
      }
    }
    // Frozen
    if(campaignStatusEffects.updateFrozen(this,dt))return;
    // Wolf dash mechanics
    if(this.isWolf){
      if(this.wolfState==='idle'){
        this.wolfAimTimer+=dt*1000;
        // Aim for 1s then dash
        const dx=px-this.x, dy=py-this.y, d=Math.hypot(dx,dy);
        if(d>1){ this.x+=(dx/d)*22*dt; this.y+=(dy/d)*22*dt; } // slow stalk
        if(this.wolfAimTimer>1000){
          this.wolfState='dashing';
          const ang=Math.atan2(py-this.y,px-this.x);
          const spd=Math.min(480, 360+wave*6); // cap to prevent instakill
          this.wolfDashVx=Math.cos(ang)*spd; this.wolfDashVy=Math.sin(ang)*spd;
          this.wolfDashTimer=360;
          this.golpeAnim=window.InimigosNormais?window.InimigosNormais.duracaoGolpe('hungry_wolf'):520;
          spawnParts(this.x,this.y,'#aa6622',5,40);
        }
      } else if(this.wolfState==='dashing'){
        this.wolfDashTimer-=dt*1000;
        this.x+=this.wolfDashVx*dt; this.y+=this.wolfDashVy*dt;
        this.x=Math.max(14,Math.min(MXWorld.w-14,this.x)); this.y=Math.max(205,Math.min(MXWorld.h-16,this.y));
        if(this.wolfDashTimer<=0){ this.wolfState='idle'; this.wolfAimTimer=0; }
      }
      this.frameTick+=dt*1000; if(this.frameTick>180){this.frameTick=0;this.frameIdx=(this.frameIdx+1)%3;}
      this.x=Math.max(14,Math.min(MXWorld.w-14,this.x)); this.y=Math.max(205,Math.min(MXWorld.h-16,this.y));
      return;
    }
    // Archer skeleton — stands still and shoots
    if(this.isArcher){
      this.shotTimer-=dt*1000;
      if(this.shotTimer<=0){
        // So' arma o arco aqui; a flecha parte quando ele SOLTA, logo abaixo.
        this.shotTimer=this.shotCd; this.golpeAnim=520;
        this.miraFlecha=Math.atan2(py-this.y,px-this.x); this.soltou=false;
      }
      if(this.golpeAnim>0&&!this.soltou&&1-this.golpeAnim/520>=0.7){
        this.soltou=true;
        const ang=this.miraFlecha;
        // sai da altura do arco, e nao do centro do corpo
        const bx=this.x+Math.cos(ang)*10, by=this.y-4+Math.sin(ang)*8;
        projs.push(new EnemyProj(bx,by,ang,this.damage*0.7,'#d4d0a0','flecha'));
        spawnParts(bx,by,'#e8e2c0',4,30);
      }
      // Slowly drift away from player
      const dx=px-this.x, dy=py-this.y, d=Math.hypot(dx,dy);
      if(d>305){this.x+=dx/d*this.speed*dt;this.y+=dy/d*this.speed*dt;}
      if(d<180 && d>1){ this.x-=(dx/d)*28*dt; this.y-=(dy/d)*28*dt; }
      this.x=Math.max(14,Math.min(MXWorld.w-14,this.x)); this.y=Math.max(205,Math.min(MXWorld.h-16,this.y));
      this.frameTick+=dt*1000; if(this.frameTick>250){this.frameTick=0;this.frameIdx=(this.frameIdx+1)%3;}
      return;
    }
    // Spitting spider — shoots web slow projectiles
    if(this.isSpitter){
      this.shotTimer-=dt*1000;
      const durCuspe=window.InimigosNormais?window.InimigosNormais.duracaoGolpe(this.type):560;
      if(this.shotTimer<=0){
        // So' arma o bote aqui; o projetil parte quando ele CUSPE, logo abaixo.
        this.shotTimer=this.shotCd; this.golpeAnim=durCuspe;
        this.miraCuspe=Math.atan2(py-this.y,px-this.x); this.cuspiu=false;
      }
      if(this.golpeAnim>0&&!this.cuspiu&&1-this.golpeAnim/durCuspe>=0.6){
        this.cuspiu=true;
        const ang=this.miraCuspe;
        if(this.isShroom){
          projs.push(new AcidShotProj(this.x,this.y,ang,Math.max(6,this.damage*0.75)));
          spawnParts(this.x,this.y,'#42f044',5,28);
        } else {
          projs.push(new WebShotProj(this.x,this.y,ang));
          spawnParts(this.x,this.y,'#dceee6',4,22);
        }
      }
      // Mantém distância para que teias e ácido sejam vistos antes do combate corpo a corpo.
      const sdx=px-this.x, sdy=py-this.y, sd=Math.hypot(sdx,sdy);
      if(sd>1){
        const dir=sd<135?-1:(sd>225?0.55:0);
        this.x+=(sdx/sd)*this.speed*dir*dt;
        this.y+=(sdy/sd)*this.speed*dir*dt;
      }
      this.x=Math.max(14,Math.min(MXWorld.w-14,this.x)); this.y=Math.max(205,Math.min(MXWorld.h-16,this.y));
      this.frameTick+=dt*1000; if(this.frameTick>220){this.frameTick=0;this.frameIdx=(this.frameIdx+1)%3;}
      return;
    }
    // Cultist — fire homing ball
    if(this.isCultist){
      const durConj=window.InimigosNormais?window.InimigosNormais.duracaoGolpe('cultist'):560;
      this.shotTimer-=dt*1000;
      if(this.shotTimer<=0){
        // So' comeca a conjurar aqui; a bola parte quando ele SOLTA, abaixo.
        this.shotTimer=this.shotCd; this.golpeAnim=durConj; this.conjurou=false;
      }
      if(this.golpeAnim>0&&!this.conjurou&&1-this.golpeAnim/durConj>=0.6){
        this.conjurou=true;
        const allPl=[player,...(gameMode===2&&player2&&!player2.dead?[player2]:[])].filter(p=>!p.dead);
        if(allPl.length){
          const tgt=allPl.reduce((a,b)=>Math.hypot(b.x-this.x,b.y-this.y)<Math.hypot(a.x-this.x,a.y-this.y)?b:a);
          projs.push(new HomingFireball(this.x,this.y-6,tgt,this.damage*0.7));
          spawnParts(this.x,this.y-6,'#ff6600',4,30);
        }
      }
    }
    // Flyer bat — spread shot
    if(this.isFlyer){
      this.floatPhase+=dt*2.2;
      this.y+=Math.sin(this.floatPhase)*0.4;
      const durBote=window.InimigosNormais?window.InimigosNormais.duracaoGolpe('lava_bat'):520;
      this.shotTimer-=dt*1000;
      if(this.shotTimer<=0){
        this.shotTimer=this.shotCd; this.golpeAnim=durBote;
        this.miraBote=Math.atan2(py-this.y,px-this.x); this.cuspiuBote=false;
      }
      if(this.golpeAnim>0&&!this.cuspiuBote&&1-this.golpeAnim/durBote>=0.6){
        this.cuspiuBote=true;
        const ang=this.miraBote;
        [-0.4,0,0.4].forEach(spread=>projs.push(new EnemyProj(this.x,this.y,ang+spread,this.damage*0.5,'#ff6600','lava')));
        spawnParts(this.x,this.y,'#ff6600',3,25);
      }
    }
    // Kamikaze fire imp — run fast then explode near player
    if(this.isKamikaze){
      const dx=px-this.x, dy=py-this.y, d=Math.hypot(dx,dy);
      if(d<40 && this.fuseTimer<0){
        this.fuseTimer=350;
        // a animacao de auto-destruicao corre junto com o pavio
        this.golpeAnim=window.InimigosNormais?window.InimigosNormais.duracaoGolpe('fire_imp'):350;
        spawnLevelUpNotice(this.x,this.y-20,'💥',0);
      }
      if(this.fuseTimer>0){
        this.fuseTimer-=dt*1000;
        if(this.fuseTimer<=0){
          // Explode
          const allPl=[player,...(gameMode===2&&player2&&!player2.dead?[player2]:[])].filter(p=>!p.dead);
          for(const pl of allPl) if(Math.hypot(pl.x-this.x,pl.y-this.y)<60) pl.takeDmg(this.damage*1.6);
          spawnParts(this.x,this.y,'#ff4400',20,80); spawnParts(this.x,this.y,'#ffcc00',10,55);
          this.dead=true; kills++; spawnCoin(this.x,this.y,this.xpVal); rollLootDrop(this.x,this.y);
          return;
        }
        this.frameTick+=dt*1000; if(this.frameTick>80){this.frameTick=0;this.frameIdx=(this.frameIdx+1)%3;}
        return;
      }
    }

    const speedMult=campaignStatusEffects.updateEnemy(this,dt);
    // Burrower underground — no move
    if(this.isBurrower && this.burrowState==='burrowing') return;

    const dx=px-this.x, dy=py-this.y, d=Math.hypot(dx,dy);
    if(d>1){this.x+=(dx/d)*this.speed*speedMult*dt; this.y+=(dy/d)*this.speed*speedMult*dt;}
    if(this.golpeAnim<=0){
      if(Math.abs(dx)>Math.abs(dy)) this.dir=dx>0?'right':'left';
      else this.dir=dy>0?'down':'up';
    }
    // Animacao de golpe: eles batem quando chegam junto. E' so' o gesto —
    // o dano continua sendo o de encostar, como sempre foi.
    if(this.golpeAnim<=0&&Math.hypot(dx,dy)<this.radius+22&&
       window.InimigosNormais&&window.InimigosNormais.golpeDeContato(this.type)){
      this.golpeAnim=window.InimigosNormais.duracaoGolpe(this.type);
    }
    this.frameTick+=dt*1000;
    if(this.frameTick>200){this.frameTick=0;this.frameIdx=(this.frameIdx+1)%3;}
    // Hard arena boundary — ALL enemies must stay inside playable area
    this.x=Math.max(14,Math.min(MXWorld.w-14,this.x));
    this.y=Math.max(205,Math.min(MXWorld.h-16,this.y));
  }

  takeDmg(a){
    const hpAntes=Number(this.hp)||0;
    return campaignDamageSystem.damageEnemy(this,a,()=>{
      this._juiceUltimoDano=Math.max(0,hpAntes-(Number(this.hp)||0));
      this._juiceHpAntes=hpAntes;
      this._handleDeath();
    });
  }

  _handleDeath(){
      if(typeof ComboSystem!=='undefined'&&this._lastDamageOwner){
        ComboSystem.notificarAbate(this._lastDamageOwner,this,this._lastDamageSource||'player_weapon');
      }
      if(typeof CombatJuiceSystem!=='undefined'){
        const ultimoTipo=this._lastDamageSource==='weapon'?this._lastRunWeapon:'';
        CombatJuiceSystem.morte({
          alvo:this,x:this.x,y:this.y,
          critico:(this._lastDamageSource==='weapon'||this._lastDamageSource==='direct')&&!!this._lastHitCrit,
          elite:Number(this.maxHp||0)>=260||!!this.isElite,
          minichefe:!!this.isMiniboss,
          elemento:campaignWeaponElement(ultimoTipo||''),
          dano:Number(this._juiceUltimoDano)||0,
          hpRestante:Math.max(1,Number(this._juiceHpAntes)||1),
        });
      }
      // Cogumelo: explosão de esporos venenosos ao morrer
      if(this.isShroom){
        spawnParts(this.x,this.y,'#8fce4a',18,70); spawnParts(this.x,this.y,'#cc2a24',8,45);
        const allPl=[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead);
        for(const pl of allPl) if(Math.hypot(pl.x-this.x,pl.y-this.y)<70) pl.takeDmg(this.damage*1.2);
      }
      spawnCoin(this.x, this.y, this.xpVal);
      spawnParts(this.x,this.y,'#ffdd00',10,60);
      rollLootDrop(this.x, this.y);
      if(typeof trackEnemyKill==='function') trackEnemyKill(this.type);
      // Card effects on kill — find nearest player as attacker
      const nearPl = this._lastDamageOwner||[player,...(gameMode===2&&player2?[player2]:[])].filter(p=>p&&!p.dead)
        .sort((a,b)=>Math.hypot(a.x-this.x,a.y-this.y)-Math.hypot(b.x-this.x,b.y-this.y))[0];
      if(nearPl){
        if(typeof RunStats!=='undefined'){
          const sourceType=this._lastDamageSource==='summon'?'summon':this._lastDamageSource==='pet'?'pet':this._lastDamageSource==='weapon'?'weapon':this._lastDamageSource==='blessing'?'blessing':'direct';
          const weaponId=this._lastRunWeapon||this._lastNecroWeapon||'';
          RunStats.recordKill({playerIndex:nearPl.idx||0,elite:CampProgressionSystem.isElite(this),miniboss:!!(this.isMiniboss||this.miniBoss),sourceType,sourceId:weaponId||this._lastRunBlessing||sourceType,sourceName:sourceType==='weapon'?(WEAPON_DEFS[weaponId]?.name||weaponId||'Arma'):sourceType==='summon'?'Invocações':sourceType==='pet'?(PET_DEFS[activePetId]?.name||'Pet'):sourceType==='blessing'?'Bênçãos':'Ataque básico',attackEventId:this._runStatsAttackEventId||null});
        }
        if(nearPl.classId==='necromancer')NecromancerSystem.onEnemyDeath(this,nearPl,this._lastDamageSource||'direct',this._lastNecroWeapon||'');
        applyCookingKillEffects(nearPl,this);
        CampProgressionSystem.onEnemyKilled(nearPl,this);
        window.notifyBlessingKill?.(nearPl,this);
      }
      const deathX=this.x,deathY=this.y;
      if(this.weaponPoisons?.length){
        const spreading=this.weaponPoisons.find(p=>p.weapon?.rarity==='legendary'&&(p.type==='mage_poison_staff'||p.type==='archer_poisonbow'));
        if(spreading){
          const close=allTargets(enemies).filter(e=>e!==this&&!e.dead&&Math.hypot(e.x-deathX,e.y-deathY)<120).slice(0,2);
          close.forEach(e=>applyWeaponPoison(e,spreading.owner,spreading.weapon,spreading.dps,spreading.timer||2000,3));
        }
      }
      if(this.frozen&&this._lastWeaponOwner){
        const glacial=getSlots(this._lastWeaponOwner.idx).find(w=>w&&w.type==='mage_ice_staff'&&w.rarity==='legendary');
        if(glacial)weaponBurst(this._lastWeaponOwner,enemies,deathX,deathY,62,glacial,WEAPON_DEFS[glacial.type].baseDmg*.45,'#89e8ff',e=>applyWeaponSlow(e,.25,1800,this._lastWeaponOwner));
      }
      // Crystal golem splits into 2 mini-golems
      if(this.crystalSplit && !this._split){
        this._split = true;
        for(let i=0;i<2;i++){
          const mini=new Enemy(this.x+(i?22:-22),this.y,wave,'ice_zombie');
          mini.hp=Math.round(this.maxHp*0.22); mini.maxHp=mini.hp;
          mini.radius=10; mini.speed=(this.speed||50)*1.4; mini.scale=0.75; mini.xpVal=3;
          mini.crystalSplit=false;
          enemies.push(mini);
        }
        spawnParts(this.x,this.y,'#88ccff',12,55);
      }
      // Corrupt ent drops poison puddle
      if(this.isEnt){
        const puddle = new WebPuddle(this.x, this.y);
        puddle.r = 55; puddle.timer = 5000; puddle.toxic = true;
        webPuddles.push(puddle);
        spawnParts(this.x,this.y,'#44aa22',14,60);
      }
  }

  draw(t){
    const fi=this.frameIdx, fl=this.dir==='right', sc=this.scale;
    // Enterrado = invisivel. So' que a animacao de AFUNDAR corre DENTRO
    // deste mesmo estado, e este return a engolia no primeiro quadro: o
    // verme piscava para fora da tela em vez de submergir. Fica visivel
    // enquanto ela roda, e some quando ela acaba. So' vale quando ha arte
    // de verdade — o desenho de reserva nao tem essa animacao.
    if(this.isBurrower && this.burrowState==='burrowing'
       && !(this.golpeAnim>0 && window.InimigosNormais
            && window.InimigosNormais.suporta(this.type))) return;
    // Specter transparency
    if(this.isSpecter && this.phased){ ctx.save(); ctx.globalAlpha=0.28; }
    // Shadow
    ctx.fillStyle=MXWorld.cfg.shadows?'rgba(0,0,0,0.22)':'transparent';
    ctx.beginPath(); ctx.ellipse(this.x,this.y+this.radius*0.8,this.radius,this.radius*0.35,0,0,Math.PI*2); ctx.fill();

    // Draw by type
    MXBodyFx.paint(this,ctx,t,c=>MXActors.monster(c,this,t,fi,fl,sc));

    if(this.isSpecter && this.phased) ctx.restore();
    // HP bar
    if(this.hp<this.maxHp||this.isElite)drawHPBar(this.x,this.y-this.radius-20,this.hp/this.maxHp,Math.round(27*sc));
    // Indicador de escudo: um arco fixo do lado esquerdo. Ele existia para o
    // sprite antigo, desenhado a mao. A arte real do orc ja' traz o escudo
    // pintado — e do outro lado —, entao o arco virava um SEGUNDO escudo,
    // apontando para o lado contrario. Fica so' para quem ainda nao tem arte.
    if(this.hasShield&&!(window.InimigosNormais&&window.InimigosNormais.suporta(this.type))){
      ctx.save(); ctx.globalAlpha=0.8; ctx.strokeStyle='#4488ff'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(this.x,this.y,this.radius+4,Math.PI*0.7,Math.PI*1.3); ctx.stroke();
      ctx.restore();
    }
    // Phased shimmer
    if(this.isSpecter){
      const g=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,this.radius+6);
      g.addColorStop(0,'rgba(180,200,255,0.18)'); g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=g; ctx.fillRect(this.x-20,this.y-20,40,40);
    }
    // Burrower emerging dust
    if(this.isBurrower && this.burrowState==='emerging'){
      ctx.save(); ctx.globalAlpha=0.6;
      ctx.fillStyle='#c8a850';
      ctx.beginPath(); ctx.arc(this.x,this.y,this.radius+8,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
    // Kamikaze fuse flash
    if(this.isKamikaze && this.fuseTimer>0){
      const flash=(Math.sin(Date.now()*0.025)*0.5+0.5);
      ctx.save(); ctx.globalAlpha=flash*0.7; ctx.fillStyle='#ff4400';
      ctx.beginPath(); ctx.arc(this.x,this.y,this.radius+5,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
  }

  _drawSprite(t, fi, fl, sc){
    // Arte real dos inimigos da primeira fase, com o grid antigo de
    // reserva. Ela ja traz o escudo do orc e o arco do esqueleto, que
    // abaixo sao desenhados a mao por cima — por isso o return.
    if(window.InimigosNormais&&window.InimigosNormais.suporta(this.type)){
      const I=window.InimigosNormais;
      let estado='idle', q=0;
      if(this.golpeAnim>0){
        // cada inimigo declara a propria duracao no modulo
        estado=this.emergindo?'surge':'hit';
        q=I.quadroGolpe(this.type,this.golpeAnim,estado);
      }else if(this._andouX!==undefined&&(this._andouX!==this.x||this._andouY!==this.y)){
        // O quadro anda pela DISTANCIA percorrida, e nao pelo relogio. Com
        // um ritmo fixo o esqueleto (38 px/s) ciclava as pernas quase 3x
        // mais rapido do que o corpo avancava, e o pe deslizava — e' isso
        // que dava a sensacao de caminhada dura.
        this._passo=(this._passo||0)+Math.hypot(this.x-this._andouX,this.y-this._andouY);
        estado='walk'; q=Math.floor(this._passo/I.PX_POR_QUADRO);
      }
      this._andouX=this.x; this._andouY=this.y;
      if(I.desenhar(ctx,this.type,this.x,this.y+this.radius,this.dir,estado,q,fl,this.scale)){
        this._ultimoQuadro={tipo:this.type,x:this.x,pesY:this.y+this.radius,dir:this.dir,estado,idx:q,flip:fl,escala:this.scale};
        return;
      }
    }
    this._ultimoQuadro=null;
    switch(this.type){
      // ── Bioma 1 ──
      case 'runner_goblin':
        drawSpriteAt(GOB_DOWN[fi%3],PAL_GOBLIN,this.x,this.y+this.radius,fl,sc*0.85); break;
      case 'shield_orc':
        drawSpriteAt(ORC_DOWN[fi%3],PAL_ORC,this.x,this.y+this.radius,fl,sc);
        // Draw shield
        ctx.save(); ctx.translate(this.x+(fl?-1:1)*14,this.y);
        ctx.fillStyle='#2244aa'; ctx.fillRect(-5,-12,10,22);
        ctx.fillStyle='#4466cc'; ctx.fillRect(-4,-11,8,18);
        ctx.fillStyle='#88aaff'; ctx.fillRect(-3,-3,6,4);
        ctx.restore(); break;
      case 'archer_skeleton':
        drawSpriteAt(SKL_DOWN[fi%3],PAL_SKELETON,this.x,this.y+this.radius,fl,sc);
        // Draw bow
        ctx.save(); ctx.translate(this.x+(fl?12:-12),this.y-8);
        ctx.strokeStyle='#aa8822'; ctx.lineWidth=2;
        ctx.beginPath(); ctx.arc(0,0,10,Math.PI*0.3,Math.PI*1.7); ctx.stroke();
        ctx.strokeStyle='#cc9933'; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(0,-10); ctx.lineTo(0,10); ctx.stroke();
        ctx.restore(); break;
      // ── Bioma 2 ──
      case 'spitting_spider':
        drawSpriteAt(SPD[fi%2],PAL_SPIDER,this.x,this.y+this.radius,fl,sc*0.8); break;
      case 'corrupt_ent':
        this._drawEnt(t,sc,fl); break;
      case 'hungry_wolf':
        this._drawWolf(t,sc,fl); break;
      case 'shroom':
        drawSpriteAt(SHROOM_SPR[fi%2],PAL_SHROOM,this.x,this.y+this.radius,fl,sc);
        if(Math.random()<0.05) spawnParts(this.x+(Math.random()-0.5)*14,this.y-16,'#8fce4a',1,16);
        break;
      // ── Bioma 3 ──
      case 'ice_zombie':
        drawSpriteAt(SNOW_ZOMBIE[fi%3],PAL_SNOW_ZOMBIE,this.x,this.y+this.radius,fl,sc);
        // Frost breath particle occasionally
        if(fi%2===0 && Math.random()<0.06){
          spawnParts(this.x+(fl?-1:1)*10,this.y-8,'#c8e8f8',1,12);
        }
        break;
      case 'crystal_golem':
        drawSpriteAt(ICE_GOLEM[fi%3],PAL_ICE_GOLEM,this.x,this.y+this.radius,fl,sc);
        // Crystal sparkle
        if(Math.random()<0.04) spawnParts(this.x+(Math.random()-0.5)*20,this.y-10,'#88eeff',1,18);
        break;
      case 'wind_specter':
        this._drawSpecter(t,sc); break;
      // ── Bioma 4 ──
      case 'sand_worm_small':
        this._drawSandWorm(t,sc); break;
      case 'cultist':
        this._drawCultist(t,sc,fl); break;
      case 'obsidian_scorpion':
        this._drawScorpion(t,sc,fl); break;
      // ── Bioma 5 ──
      case 'fire_imp':
        this._drawFireImp(t,sc,fl); break;
      case 'demon_knight':
        this._drawDemonKnight(t,sc,fl); break;
      case 'lava_bat':
        this._drawLavaBat(t,sc); break;
      // ── Legacy ──
      case 'goblin': { const spr=this.dir==='up'?GOB_UP[fi%3]:GOB_DOWN[fi%3]; drawSpriteAt(spr,PAL_GOBLIN,this.x,this.y+this.radius,fl,sc); break; }
      case 'orc': { const spr=(this.dir==='left'||this.dir==='right')?ORC_SIDE[fi%2]:ORC_DOWN[fi%3]; drawSpriteAt(spr,PAL_ORC,this.x,this.y+this.radius,fl,sc); break; }
      case 'skeleton': drawSpriteAt(SKL_DOWN[fi%3],PAL_SKELETON,this.x,this.y+this.radius,fl,sc); break;
      case 'troll': drawSpriteAt(TRL_DOWN[fi%3],PAL_TROLL,this.x,this.y+this.radius,fl,sc); break;
      case 'spider': drawSpriteAt(SPD[fi%2],PAL_SPIDER,this.x,this.y+this.radius,fl,sc); break;
      case 'snow_tiger': drawSpriteAt(SNOW_TIGER[fi%3],PAL_SNOW_TIGER,this.x,this.y+this.radius,fl,sc); break;
      case 'snow_zombie': drawSpriteAt(SNOW_ZOMBIE[fi%3],PAL_SNOW_ZOMBIE,this.x,this.y+this.radius,fl,sc); break;
      case 'ice_golem': drawSpriteAt(ICE_GOLEM[fi%3],PAL_ICE_GOLEM,this.x,this.y+this.radius,fl,sc); break;
      default: { ctx.fillStyle='#888'; ctx.beginPath(); ctx.arc(this.x,this.y,this.radius,0,Math.PI*2); ctx.fill(); }
    }
  }

  _drawEnt(t,sc,fl){
    drawSpriteAt(ENT_SPR[this.frameIdx%3], PAL_ENT, this.x, this.y+this.radius, fl, sc*1.1);
  }

  _drawWolf(t,sc,fl){
    // Aiming glow
    if(this.wolfState==='idle' && this.wolfAimTimer>500){
      ctx.save(); ctx.globalAlpha=0.35+0.2*Math.sin(t*0.02);
      ctx.fillStyle='#ffaa00'; ctx.beginPath(); ctx.arc(this.x,this.y,this.radius+5,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
    drawSpriteAt(WOLF_SPR[this.frameIdx%3], PAL_WOLF, this.x, this.y+this.radius, fl, sc);
  }

  _drawSpecter(t,sc){
    ctx.save(); ctx.globalAlpha=this.phased?0.22:0.85;
    drawSpriteAt(SPECTER_SPR[this.frameIdx%3], PAL_SPECTER, this.x, this.y+this.radius, false, sc);
    // Ethereal shimmer rings
    ctx.globalAlpha=(this.phased?0.12:0.3)+0.15*Math.sin(t*0.005+this.x);
    ctx.strokeStyle='#aaccff'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(this.x,this.y,this.radius+6+Math.sin(t*0.004)*4,0,Math.PI*2); ctx.stroke();
    ctx.restore();
  }

  _drawSandWorm(t,sc){
    if(this.burrowState==='burrowing') return;
    if(this.burrowState==='surface'){
      // Ground crack
      ctx.save(); ctx.globalAlpha=0.5;
      ctx.fillStyle='#a08030'; ctx.beginPath(); ctx.ellipse(this.x,this.y+10*sc,18*sc,7*sc,0,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
    drawSpriteAt(WORM_SPR[this.frameIdx%3], PAL_WORM, this.x, this.y+this.radius, false, sc);
  }

  _drawCultist(t,sc,fl){
    drawSpriteAt(CULTIST_SPR[this.frameIdx%3], PAL_CULTIST, this.x, this.y+this.radius, fl, sc);
    // Fire orb glow
    const ox=this.x+(fl?12:-12)*sc, oy=this.y-6*sc;
    ctx.save(); ctx.globalAlpha=0.5+0.25*Math.sin(t*0.01);
    const og=ctx.createRadialGradient(ox,oy,0,ox,oy,10*sc);
    og.addColorStop(0,'rgba(255,140,0,0.9)'); og.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=og; ctx.fillRect(ox-12*sc,oy-12*sc,24*sc,24*sc);
    ctx.restore();
  }

  _drawScorpion(t,sc,fl){
    drawSpriteAt(SCORPION_SPR[this.frameIdx%2], PAL_SCORPION, this.x, this.y+this.radius, fl, sc);
    // Poison aura
    ctx.save(); ctx.globalAlpha=0.2+0.08*Math.sin(t*0.007);
    ctx.fillStyle='#7a9a1a'; ctx.beginPath(); ctx.arc(this.x,this.y,this.radius+6,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }

  _drawFireImp(t,sc,fl){
    drawSpriteAt(IMP_SPR[this.frameIdx%3], PAL_IMP, this.x, this.y+this.radius, fl, sc);
    // Fuse flash when exploding
    if(this.fuseTimer>0){
      ctx.save(); ctx.globalAlpha=0.5+0.4*Math.sin(t*0.03);
      ctx.fillStyle='#ff4400'; ctx.beginPath(); ctx.arc(this.x,this.y,this.radius+7,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
  }

  _drawDemonKnight(t,sc,fl){
    drawSpriteAt(DKNIGHT_SPR[this.frameIdx%3], PAL_DKNIGHT, this.x, this.y+this.radius, fl, sc*1.05);
  }

  _drawLavaBat(t,sc){
    drawSpriteAt(LAVABAT_SPR[this.frameIdx%2], PAL_LAVABAT, this.x, this.y+this.radius, false, sc);
    // Lava glow
    ctx.save(); ctx.globalAlpha=0.25+0.12*Math.sin(t*0.006);
    ctx.fillStyle='#ff4400'; ctx.beginPath(); ctx.arc(this.x,this.y,this.radius+5,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
} // end class Enemy
