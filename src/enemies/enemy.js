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
    // ── Bioma 6: Navio dos Afogados ──
    grumete:          {hp:32+wave*4.4, spd:92+wave*1.1,dmg:10+wave*1.3, r:12, xp:6,  sc:1.0},
    pistoleiro:       {hp:34+wave*4.6, spd:48+wave*1.3,dmg:10+wave*1.1, r:12, xp:9,  sc:1.0,  hold:true},
    bucaneiro:        {hp:70+wave*8,   spd:42+wave*1.2,dmg:15+wave*1.6, r:16, xp:13, sc:1.2,  hold:true},
    caranguejo:       {hp:135+wave*16, spd:40+wave*1.1,dmg:20+wave*1.6, r:19, xp:18, sc:1.4},
    // ── Bioma 7: Arena das Górgonas ──
    hoplita:          {hp:78+wave*9.6, spd:46+wave*1.1,dmg:20+wave*1.9, r:15, xp:12, sc:1.1},
    carpideira:       {hp:55+wave*6.2, spd:60+wave*1.2,dmg:15+wave*1.8, r:13, xp:11, sc:1.0,  hold:true},
    argos:            {hp:50+wave*5.6, spd:50+wave*1.2,dmg:11+wave*1.25, r:14, xp:11, sc:1.0,  hold:true},
    minotauro:        {hp:175+wave*19, spd:48+wave*1.1,dmg:27+wave*2.1, r:20, xp:20, sc:1.4},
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

/* Quanto a horda cresce além da tabela, da 6ª onda em diante. O Códex usa a mesma conta. */
function reforcoDaOnda(wave,d){
  const tarde=Math.max(0,wave-5);
  return {hp:1+tarde*d.enemyLateHp,dmg:1+tarde*d.enemyLateDmg};
}
window.reforcoDaOnda=reforcoDaOnda;

class Enemy {
  constructor(x,y,wave,type){
    this.x=x; this.y=y;
    this.type=type;
    this.dead=false;
    this._seco=typeof MXSobra!=='undefined'&&MXSobra.passou(); // nasceu depois do prazo da onda: não paga nada
    this.frameIdx=0; this.frameTick=0;
    this.dir='down';
    this.golpeAnim=0;   // so' para a animacao; nao mexe em dano nem cadencia

    // Stats per type
    const d=DIFF[difficulty];
    const cfg=statsInimigo(wave,type);

    // Fewer late-wave enemies, but each one scales enough to remain a threat.
    const reforco=reforcoDaOnda((typeof bossRushMode!=='undefined'&&bossRushMode)?1:wave,d);
    this.hp=Math.round(cfg.hp*d.enemyHp*reforco.hp*(globalThis.MXDestino?.vida||1)); this.maxHp=this.hp;
    this.speed=cfg.spd*d.enemySpd; this.baseSpeed=this.speed;
    this.damage=cfg.dmg*d.enemyDmg*reforco.dmg;
    this.radius=cfg.r; this.xpVal=cfg.xp; this.scale=cfg.sc;
    // Special flags from cfg
    if(cfg.shield)        { this.hasShield=true; this.shieldDir=0; }
    if(cfg.archer)        { this.isArcher=true; }
    if(cfg.spitter)       { this.isSpitter=true; this.shotCd=2100; this.shotTimer=450+Math.random()*500; }
    if(cfg.ent)           { this.isEnt=true; }
    if(cfg.wolf)          { this.isWolf=true; }
    if(cfg.iceTouch)      { this.iceTouch=true; }
    if(cfg.crystalSplit)  { this.crystalSplit=true; }
    if(cfg.specter)       { this.isSpecter=true; this.phased=false; }
    if(cfg.burrower)      { this.isBurrower=true; this.burrowState='surface'; }
    if(cfg.cultist)       { this.isCultist=true; }
    if(cfg.poison)        { this.isScorpion=true; }
    if(cfg.kamikaze)      { this.isKamikaze=true; }
    if(cfg.shroom)        { this.isShroom=true; this.shotCd=1450; this.shotTimer=300+Math.random()*350; }
    if(cfg.immune)        { this.slowImmune=true; this.freezeImmune=true; }
    if(cfg.hold)          { this.isPirateGunner=true; }
    if(cfg.flyer)         { this.isFlyer=true; }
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
    // Frozen
    if(campaignStatusEffects.updateFrozen(this,dt))return;
    // Os golpes vivem em módulos: os do navio em pirates.js, os da arena em greeks.js, os outros em bestiario.js.
    if(globalThis.MXPirates?.step(this,dt,px,py)||globalThis.MXGregos?.step(this,dt,px,py)||globalThis.MXBestiario?.step(this,dt,px,py))return;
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
        // Sai da boca, e nao do meio do corpo.
        const ang=this.miraCuspe, bx=this.x+Math.cos(ang)*17, by=this.y+2+Math.sin(ang)*12;
        if(this.isShroom){
          projs.push(new AcidShotProj(bx,by,ang,Math.max(6,this.damage*0.75)));
          spawnParts(bx,by,'#42f044',5,28);
        } else {
          projs.push(new WebShotProj(bx,by,ang));
          spawnParts(bx,by,'#dceee6',4,22);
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
    const speedMult=campaignStatusEffects.updateEnemy(this,dt);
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
    if(this.type==='caranguejo')a=globalThis.MXPirates?.bloqueia(this,a)??a;
    else if(globalThis.MXGregos?.TIPOS.includes(this.type))a=globalThis.MXGregos.bloqueia(this,a);
    else a=globalThis.MXBestiario?.bloqueia(this,a)??a;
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
      if(!this._seco){
        spawnCoin(this.x, this.y, this.xpVal);
        spawnParts(this.x,this.y,'#ffdd00',10,60);
        rollLootDrop(this.x, this.y);
      }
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
        globalThis.MXAmuletos?.morreu(this,nearPl);
        globalThis.MXUlt?.abateu(this,nearPl);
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
    // Specter transparency
    if(this.isSpecter && this.phased){ ctx.save(); ctx.globalAlpha=0.28; }
    // Shadow
    ctx.fillStyle=MXWorld.cfg.shadows?'rgba(0,0,0,0.22)':'transparent';
    ctx.beginPath(); ctx.ellipse(this.x,this.y+this.radius*0.8,this.radius,this.radius*0.35,0,0,Math.PI*2); ctx.fill();

    // Draw by type
    MXBodyFx.paint(this,ctx,t,c=>MXActors.monster(c,this,t,fi,fl,sc));

    if(this.isSpecter && this.phased) ctx.restore();
    // HP bar
    if(this.hp<this.maxHp||this.isElite)drawHPBar(this.x,this.y-(this._altura||this.radius+20),this.hp/this.maxHp,Math.round(27*sc));
    // Indicador de escudo: um arco fixo do lado esquerdo. Ele existia para o
    // sprite antigo, desenhado a mao. A arte real do orc ja' traz o escudo
    // pintado — e do outro lado —, entao o arco virava um SEGUNDO escudo,
    // apontando para o lado contrario. Fica so' para quem ainda nao tem arte.
    if(this.hasShield&&!(window.InimigosNormais&&window.InimigosNormais.suporta(this.type))){
      ctx.save(); ctx.globalAlpha=0.8; ctx.strokeStyle='#4488ff'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(this.x,this.y,this.radius+4,Math.PI*0.7,Math.PI*1.3); ctx.stroke();
      ctx.restore();
    }
  }

  _drawSprite(t, fi, fl, sc){
    // Arte real dos inimigos da primeira fase, com o grid antigo de
    // reserva. Ela ja traz o escudo do orc e o arco do esqueleto, que
    // abaixo sao desenhados a mao por cima — por isso o return.
    if(window.InimigosNormais&&window.InimigosNormais.suporta(this.type)){
      const I=window.InimigosNormais;
      const arte=I.DEFS[this.type], quieto=MXWorld.cfg.motion;
      let estado='idle', q=arte.nIdle&&!quieto?Math.floor(t/135%240+(this._respira??=Math.random()*8)):0;
      if(this._queda!==undefined&&arte.nMorte){
        estado='morte'; q=Math.floor(this._queda*arte.nMorte);
      }else if(this.frozen&&this._ultimoQuadro){
        // Congelado segura a pose em que estava, em vez de respirar no gelo.
        estado=this._ultimoQuadro.estado; q=this._ultimoQuadro.idx;
      }else if(this._pose){
        // bestiario.js escolhe o quadro pela fase do golpe.
        estado=this._pose; q=this._poseQ;
      }else if(this.golpeAnim>0){
        // cada inimigo declara a propria duracao no modulo
        estado=this.emergindo?'surge':'hit';
        q=I.quadroGolpe(this.type,this.golpeAnim,estado);
      }else if((this._andouX!==undefined&&(this._andouX!==this.x||this._andouY!==this.y))||t-this._andouT<90){
        // O quadro anda pela DISTANCIA percorrida, e nao pelo relogio. Com
        // um ritmo fixo o esqueleto (38 px/s) ciclava as pernas quase 3x
        // mais rapido do que o corpo avancava, e o pe deslizava — e' isso
        // que dava a sensacao de caminhada dura.
        // Recuando de frente para o heroi, as pernas andam para tras. O prazo
        // curto evita piscar entre andar e parar em tela de 120 Hz.
        const mx=this.x-this._andouX, my=this.y-this._andouY;
        if(mx||my){
          const re=(this.dir==='right'?mx:this.dir==='left'?-mx:this.dir==='up'?-my:my)<-.4*Math.hypot(mx,my);
          this._passo=(this._passo||0)+Math.hypot(mx,my)*(re?-1:1); this._andouT=t;
        }
        estado='walk'; q=Math.floor((this._passo||0)/(arte.passo||I.PX_POR_QUADRO));
      }
      this._andouX=this.x; this._andouY=this.y;
      if(this._semBarril&&(estado==='idle'||estado==='walk')) estado='sem_'+estado;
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
