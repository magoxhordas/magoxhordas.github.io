// Web Audio · trilhas e efeitos originais de Mago X Hordas, edição Luar.
// ══════════════════════════════════════════════════════════════════
const Audio = (function(){
  let ctx = null;
  let masterGain = null, musicGain = null, sfxGain = null, attackGain = null;
  let musicVol = 0.48, sfxVol = 0.65, attackVol = 0.65;
  let attackEnabled = true;
  let enabled = true;
  let currentTrack = null;
  let trackNodes = [];
  let activeMusicTheme = 'none';

  function markMusicTheme(theme){
    activeMusicTheme=theme;
    if(document?.documentElement) document.documentElement.dataset.musicTheme=theme;
  }

  function init(){
    if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return;}
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = ctx.createGain(); masterGain.gain.value = 1;

      // Master high-pass — cuts muddy sub bass below 80Hz
      const masterHP = ctx.createBiquadFilter();
      masterHP.type = 'highpass'; masterHP.frequency.value = 80; masterHP.Q.value = 0.7;
      masterHP.connect(ctx.destination);
      masterGain.connect(masterHP);

      musicGain = ctx.createGain(); musicGain.gain.value = musicVol;
      musicGain.connect(masterGain);
      sfxGain = ctx.createGain(); sfxGain.gain.value = sfxVol;
      sfxGain.connect(masterGain);
      attackGain = ctx.createGain(); attackGain.gain.value = attackEnabled?attackVol:0;
      attackGain.connect(masterGain);
    } catch(e){ enabled = false; }
  }

  // ── Helpers ──

  // Plate reverb simulation — shorter, airier than before
  function makeReverb(secs=1.8, density=0.45){
    if(!ctx) return null;
    const len = Math.floor(ctx.sampleRate * secs);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for(let c=0;c<2;c++){
      const d = buf.getChannelData(c);
      for(let i=0;i<len;i++){
        // Exponential decay with slight diffusion
        d[i] = (Math.random()*2-1) * Math.pow(1 - i/len, density) * (i<100?i/100:1);
      }
    }
    const conv = ctx.createConvolver(); conv.buffer = buf;
    // High-pass the reverb output — keep it airy, not boomy
    const hp = ctx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=300;
    conv.connect(hp);
    return hp; // return the filtered output node
  }

  // White noise burst — band-limited, no sub rumble
  function noise(vol, dest, t, dur, freq=2000, Q=1.2){
    if(!ctx||dur<=0) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for(let i=0;i<len;i++) d[i] = Math.random()*2-1;
    const src = ctx.createBufferSource();
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass'; filt.frequency.value = freq; filt.Q.value = Q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t+0.004);
    g.gain.linearRampToValueAtTime(0, t+dur);
    src.buffer = buf;
    src.connect(filt); filt.connect(g); g.connect(dest);
    src.start(t);
    return src;
  }

  // Oscillator with envelope — auto-tracked
  function osc(freq, type, vol, dest, t, dur, atk=0.01, rel=0.1){
    if(!ctx||dur<=0) return null;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    // A frequencia ganha a MESMA guarda que o volume ja' tinha logo abaixo.
    // Sem ela, um freq nao-finito derruba o quadro inteiro com
    // "The provided float value is non-finite" — visto uma vez numa corrida
    // longa, na virada de bioma.
    const safeFreq = Number.isFinite(freq) ? Math.max(1, Math.min(20000, freq)) : 440;
    o.type = type; o.frequency.value = safeFreq;
    const safeVol = Number.isFinite(vol) ? Math.max(0, Math.min(1, vol)) : 0;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(safeVol, t+Math.max(0.001,atk));
    g.gain.setValueAtTime(safeVol, t+Math.max(atk+0.001, dur-rel));
    g.gain.linearRampToValueAtTime(0, t+dur);
    o.connect(g); g.connect(dest);
    try{ o.start(t); o.stop(t+dur+0.05); } catch(e){ return null; }
    const nd = {osc:o, gain:g, stop:()=>{ try{o.stop(0);}catch(e){} try{g.disconnect();}catch(e){} }};
    trackNodes.push(nd);
    o.onended=()=>{const i=trackNodes.indexOf(nd);if(i>=0)trackNodes.splice(i,1)};
    return nd;
  }

  // Note from semitones above base
  function n(base, semi){ return base * Math.pow(2, semi/12); }

  // Stop music with fade
  // ── Robust node tracking with generation IDs ──
  let _gen = 0; // increments each time a new track starts
  let _allTimeouts = []; // all scheduled timeouts

  function _killAll(){
    // Kill every timeout immediately
    _allTimeouts.forEach(id=>clearTimeout(id)); _allTimeouts=[];
    currentTrack=null;
    // Kill every node
    trackNodes.forEach(nd=>{
      try{ if(nd.osc) nd.osc.stop(0); } catch(e){}
      try{ if(nd.stop) nd.stop(0); } catch(e){}
      try{ if(nd.disconnect) nd.disconnect(); } catch(e){}
    });
    trackNodes=[];
    _gen++;
    markMusicTheme('none');
  }

  function _addTimeout(fn, ms){
    const id=setTimeout(()=>{_allTimeouts=_allTimeouts.filter(x=>x!==id);fn()},ms); _allTimeouts.push(id); return id;
  }

  function stopMusic(fade=1.0){
    if(!ctx) return;
    if(!Number.isFinite(Number(fade))) fade=1.0;   // idem: nao derruba por argumento ruim
    _killAll();
    // Fade out musicGain
    const now=ctx.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setValueAtTime(musicGain.gain.value||musicVol, now);
    musicGain.gain.linearRampToValueAtTime(0, now+Math.max(0,Number(fade)));
    // Restore after fade
    const rid=setTimeout(()=>{
      musicGain.gain.cancelScheduledValues(ctx.currentTime);
      musicGain.gain.setValueAtTime(musicVol, ctx.currentTime);
    }, (fade+0.1)*1000);
    _allTimeouts.push(rid);
  }

  // ══════════════════════════════════
  const COMBAT_THEMES={
    castle:{root:293.66,bpm:96,bass:[[0,0,3,5,0,0,7,5],[0,3,0,0,5,0,3,7]],lead:[[0,.5],[3,.25],[5,.25],[7,.5],[5,.25],[3,.25],[2,.5],[0,.5]]},
    forest:{root:261.63,bpm:100,bass:[[0,3,0,5,7,5,3,0],[0,0,5,3,7,3,5,0]],lead:[[0,.25],[3,.25],[7,.5],[5,.5],[3,.25],[2,.25],[0,1]]},
    snow:{root:220,bpm:92,bass:[[0,0,5,7,0,3,7,5],[0,3,5,3,7,5,3,0]],lead:[[7,.5],[5,.5],[3,.5],[0,.5],[2,.25],[3,.25],[5,.5],[7,.5]]},
    desert:{root:196,bpm:104,bass:[[0,1,0,5,0,7,5,1],[0,0,4,5,7,5,4,1]],lead:[[0,.25],[1,.25],[4,.5],[5,.25],[7,.25],[5,.5],[1,.5],[0,.5]]},
    volcano:{root:164.81,bpm:110,bass:[[0,0,3,0,6,5,3,0],[0,3,6,5,0,6,5,3]],lead:[[0,.25],[3,.25],[6,.5],[7,.25],[6,.25],[5,.5],[3,.5],[0,.5]]},
    dungeon:{root:246.94,bpm:102,bass:[[0,0,3,6,0,5,3,1],[0,3,1,5,6,5,3,0]],lead:[[0,.5],[6,.25],[5,.25],[3,.5],[1,.5],[5,.25],[3,.25],[0,.5]]}
  };

  const BOSS_THEMES={
    default:{root:293.66,bpm:108,scale:[0,2,3,5,7,8,10,12],bass:[0,0,3,0,0,5,0,3,7,0,3,0,0,3,5,7],lead:[[0,.25],[3,.25],[5,.5],[7,.25],[5,.25],[3,.5],[0,.5],[2,.5],[0,1]],accent:'war'},
    skeleton_king:{root:246.94,bpm:106,scale:[0,2,3,5,7,8,11,12],bass:[0,0,3,5,0,7,5,3,0,3,7,5,3,2,0,7],lead:[[7,.5],[5,.25],[3,.25],[0,.5],[11,.25],[7,.25],[5,.5],[3,.5],[0,1]],accent:'bell'},
    aracne:{root:261.63,bpm:122,scale:[0,1,3,5,6,8,10,12],bass:[0,3,0,6,0,5,3,1,0,6,3,0,5,3,1,0],lead:[[0,.25],[6,.25],[3,.25],[8,.25],[5,.5],[1,.25],[3,.25],[0,.5],[6,.5]],accent:'web'},
    frost:{root:220,bpm:94,scale:[0,2,3,5,7,8,11,12],bass:[0,0,5,7,0,3,8,7,0,5,3,0,7,8,5,3],lead:[[12,.5],[8,.5],[7,.5],[5,.5],[11,.25],[8,.25],[7,.5],[3,1]],accent:'ice'},
    sandworm:{root:196,bpm:112,scale:[0,1,4,5,7,8,10,12],bass:[0,0,1,0,5,4,1,0,0,7,5,4,1,0,5,7],lead:[[0,.25],[1,.25],[4,.5],[7,.25],[5,.25],[4,.5],[1,.5],[0,.5],[8,.5]],accent:'sand'},
    balrog:{root:164.81,bpm:126,scale:[0,2,3,5,7,8,11,12],bass:[0,0,3,0,7,5,3,0,11,7,5,3,0,3,5,7],lead:[[0,.25],[3,.25],[7,.5],[11,.25],[8,.25],[7,.5],[5,.25],[3,.25],[0,1]],accent:'fire'},
    borralho:{root:196,bpm:118,scale:[0,2,4,5,7,8,11,12],bass:[0,0,7,0,5,0,4,2,0,0,7,0,8,7,4,2],lead:[[4,.25],[5,.25],[7,.5],[8,.25],[7,.25],[4,.5],[2,.5],[5,.25],[4,.25],[0,1]],accent:'fire'},
    dune_breaker:{root:147,bpm:100,scale:[0,1,4,5,7,8,11,12],bass:[0,0,0,0,1,1,0,0,5,5,4,4,1,0,0,0],lead:[[0,.5],[4,.25],[5,.25],[4,.5],[1,.5],[0,.75],[7,.25],[8,.5],[7,.5]],accent:'sand'},
    white_wolf:{root:220,bpm:128,scale:[0,2,3,5,7,8,10,12],bass:[0,0,0,3,0,0,7,5,0,0,0,3,8,7,5,3],lead:[[7,.75],[8,.25],[7,.5],[3,.5],[5,.25],[3,.25],[0,.5],[10,.5],[12,.5]],accent:'ice'},
    kraken:{root:185,bpm:110,scale:[0,1,3,5,7,8,10,12],bass:[0,0,1,0,3,1,0,0,5,3,1,0,0,1,3,5],lead:[[0,.5],[1,.25],[3,.25],[0,.5],[7,.25],[5,.25],[3,.5],[1,.5]],accent:'sand'},
    chimera:{root:164.81,bpm:132,scale:[0,1,4,5,7,8,11,12],bass:[0,0,5,0,7,5,4,1,0,0,8,7,5,4,1,0],lead:[[0,.25],[4,.25],[5,.25],[7,.25],[8,.5],[7,.25],[5,.25],[4,.5]],accent:'war'},
    medusa:{root:207.65,bpm:100,scale:[0,1,4,5,7,8,11,12],bass:[0,0,1,0,5,4,1,0,7,0,8,7,5,4,1,0],lead:[[7,.75],[8,.25],[7,.25],[5,.25],[4,.5],[1,.25],[4,.25],[0,.75]],accent:'web'},
    medusa_furia:{root:155.56,bpm:142,scale:[0,1,4,5,6,8,11,12],bass:[0,0,0,1,6,5,1,0,0,0,8,6,5,1,11,0],lead:[[12,.25],[11,.25],[8,.25],[6,.25],[5,.25],[6,.25],[1,.5],[0,.25]],accent:'fire'},
    hydra:{root:155.56,bpm:124,scale:[0,2,3,5,7,8,11,12],bass:[0,0,3,0,7,8,7,3,0,0,5,3,11,7,3,0],lead:[[12,.25],[11,.25],[7,.5],[8,.25],[7,.25],[3,.5],[5,.25],[0,.25]],accent:'war'},
    brute:{root:174.61,bpm:114,scale:[0,3,5,7,10,12,15,17],bass:[0,0,3,0,5,0,3,7,0,5,3,0,7,5,3,0],lead:[[0,.5],[3,.5],[5,.25],[7,.25],[5,.5],[3,.5],[10,.5],[7,.5]],accent:'stone'},
    pet:{root:233.08,bpm:116,scale:[0,2,3,6,7,9,10,12],bass:[0,3,0,6,7,3,0,6,0,7,3,0,6,3,0,7],lead:[[0,.25],[3,.25],[6,.5],[9,.25],[7,.25],[6,.5],[3,.5],[0,.5]],accent:'wild'}
  };
  const BOSS_THEME_ALIASES={
    boss_skel_king:'skeleton_king',skeleton:'skeleton_king',boss_aracne:'aracne',
    boss_frost:'frost',boss_sandworm:'sandworm',worm:'sandworm',boss_balrog:'balrog',
    boss_white_wolf:'white_wolf',boss_dune_breaker:'dune_breaker',boss_borralho:'borralho',boss_kraken:'kraken',boss_hydra:'hydra',boss_chimera:'chimera',boss_medusa:'medusa',boss_brute:'brute',boss_orc:'brute',hunter_spider:'aracne'
  };

  // Partituras originais de Luar. Cada letra é um grau, cada ponto uma pausa.
  // Os quatro desenhos de melodia alternam pergunta, resposta e uma coda.
  const scores={
    menu:    [220,66,'afcgefda','e..hc..b g..ef... c..db.ca b....e..','lira',0],
    camp:    [196,78,'adcefgda','c.e.g.fe d..ce... f.e.cb.d c..ba...','madeira',0],
    temple:  [246.94,58,'afdegcba','h...e..c d..f..hg e..bc..d b...a...','cristal',0],
    forge:   [174.61,88,'adfaegda','a.ce..dc f..e.d.. g.ef.e.c b.c..a..','madeira',.26],
    crypt:   [196,96,'afdagfbe','a..cea.b c.d.e..h g..ec.dc b..e..ba','lira',.53],
    'haunted-forest':[220,92,'acdgafde','ce.g.e.c d.h.ged. e..ge.dc b.d.e..b','sopro',.45],
    frozen:  [246.94,80,'afcageda','h..g.ec. b..e.g.f d..ceg.i h...e...','cristal',.36],
    'fossil-desert':[196,106,'abdfegba','ab.e..dc e.ged.c. b..fd.e. c.ba..ba','madeira',.6],
    'ancient-volcano':[174.61,116,'aedabfea','ae.ce.ge f.e.d.ba c.de..hc b.db.aba','bronze',.78],
    'drowned-ship':[185,100,'afdaegca','a.ee.fe. d.dc.ba. c.ee.gh. e.dcb.a.','sopro',.7],
    'gorgon-arena':[207.65,112,'aedbfgea','a.bc.ed. c.ba.cb. e.fe.dcb a.ce.ba.','lira',.76]
  };
  const timbres={
    lira:[1,.42,.12,.19,.04,.07],madeira:[1,.18,.37,.045,.09],cristal:[1,.26,.025,.11,.02,.01,.055],
    sopro:[1,.21,.075,.03],bronze:[1,.46,.28,.15,.11,.05],coro:[1,.33,.16,.08],baixo:[1,.58,.27,.095]
  };
  const waves={};
  // Resposta de impulso estéreo própria, calculada uma vez por contexto.
  let room;
  function ambience(bus,amount){
    if(!ctx.createPeriodicWave)return null;
    if(!room){
      const rate=ctx.sampleRate,len=Math.round(rate*2.65);
      room=ctx.createBuffer(2,len,rate);
      let seed=11;
      for(let channel=0;channel<2;channel++){
        const ch=room.getChannelData(channel);
        let air=0;
        for(let i=0;i<len;i++){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          air=.78*air+.22*(seed/2147483648-1);
          ch[i]=air*Math.exp(-6*i/len)*Math.min(1,i/(rate*.028));
        }
      }
    }
    const hall=ctx.createConvolver(),wet=ctx.createGain();
    hall.buffer=room;wet.gain.value=amount;hall.connect(wet);wet.connect(bus);
    return hall;
  }
  function scoreVoice(source,voice){
    if(!ctx.createPeriodicWave){source.type=voice==='baixo'?'triangle':'sine';return;}
    if(!waves[voice]){
      const bands=new Float32Array([0,...timbres[voice]]);
      waves[voice]=ctx.createPeriodicWave(new Float32Array(bands.length),bands);
    }
    source.setPeriodicWave(waves[voice]);
  }
  // Um barramento por cena. O relógio de áudio dita o tempo da música.
  function playScore(name,track=scores[name]){
    if(!enabled||!ctx||!track||activeMusicTheme===name)return;
    _killAll();
    musicGain.gain.cancelScheduledValues(ctx.currentTime);musicGain.gain.setValueAtTime(musicVol,ctx.currentTime);
    const gen=++_gen;
    markMusicTheme(name);
    const [root,bpm,changes,phrase,solo,pulse]=track;
    const desert=name==='fossil-desert',grego=name==='gorgon-arena',major=name==='camp',boss=name.startsWith('boss:');
    const scale=major?[0,2,4,5,7,9,11]:grego?[0,1,4,5,7,8,11]:desert?[0,1,4,5,7,8,10]:[0,2,3,5,7,8,10];
    const pitch=(i)=>n(root,scale[((i%7)+7)%7]+12*Math.floor(i/7));
    const bass=changes;
    const tune=phrase.split(' '),beat=60/bpm,bar=beat*4;
    const bus=ctx.createGain(),echo=ctx.createDelay(1.1),echoGain=ctx.createGain(),cut=ctx.createBiquadFilter();
    bus.connect(musicGain);
    const hall=ambience(bus,boss?.21:pulse?.34:.52);
    echo.delayTime.value=beat*.75;echoGain.gain.value=.27;
    cut.type='lowpass';cut.frequency.value=2250;
    echo.connect(cut);cut.connect(echoGain);echoGain.connect(bus);
    const live=new Set();
    let time=ctx.currentTime+.045,measure=0;
    bus.gain.setValueAtTime(0,ctx.currentTime);
    bus.gain.linearRampToValueAtTime(.89,time+.24);
    trackNodes.push({stop(){
      const now=ctx.currentTime;
      bus.gain.cancelScheduledValues(now);bus.gain.setValueAtTime(bus.gain.value,now);
      bus.gain.linearRampToValueAtTime(0,now+.14);
      for(const o of live)o.stop(now+.16);
      setTimeout(()=>{bus.disconnect();hall?.disconnect();echo.disconnect();cut.disconnect();echoGain.disconnect()},250);
    }});
    function note(voice,f,at,dur,level,pan=0){
      const o=ctx.createOscillator(),g=ctx.createGain(),soft=voice==='coro'||voice==='sopro';
      scoreVoice(o,voice);
      o.frequency.setValueAtTime(f,at);
      if(soft)o.frequency.linearRampToValueAtTime(f*1.003,at+dur*.72);
      const a=g.gain,rise=soft?dur*.25:.009;
      a.setValueAtTime(0,at);a.linearRampToValueAtTime(level,at+rise);
      if(soft)a.linearRampToValueAtTime(level*.69,at+dur*.58);
      else a.exponentialRampToValueAtTime(level*.24,at+dur*.33);
      a.exponentialRampToValueAtTime(.0001,at+dur);
      o.connect(g);
      let out=g;
      if(pan&&ctx.createStereoPanner){out=ctx.createStereoPanner();out.pan.value=pan;g.connect(out)}
      out.connect(bus);if(voice!=='baixo'){out.connect(echo);if(hall)out.connect(hall)}
      live.add(o);o.onended=()=>live.delete(o);o.start(at);o.stop(at+dur+.01);
    }
    function queue(){
      if(gen!==_gen||!enabled)return;
      if(time<ctx.currentTime)time=ctx.currentTime+.04;
      const i=measure%16,degree=bass.charCodeAt(i%bass.length)-97;
      const intensity=pulse?Math.min(1,pulse+(globalThis.MXDirector?.pressure||0)*.42):0;
      const notes=tune[[0,1,0,2,1,2,0,3,0,2,1,0,2,1,3,3][i]];
      const tone=pitch(degree);
      note('baixo',tone/2,time,bar*.94,.147);
      note('coro',tone*.998,time,bar*1.28,.07,-.35);
      note('coro',pitch(degree+2)*1.002,time+.04,bar*1.19,.059,.33);
      note('coro',pitch(degree+4),time+.1,bar*1.17,.047,-.23);
      const picking=major?[0,4,7,4,2,4,7,9]:desert?[0,2,4,2,7,4,7,2]:[0,4,7,9,4,7,2,4];
      if(!pulse||name==='frozen'){
        note('coro',tone/2,time,bar*1.35,.084,-.07);
        note('sopro',pitch(degree+4)*.501,time+.15,bar*1.1,.05,.4);
      }
      if(name==='haunted-forest')note('sopro',pitch(degree+7),time+beat*1.75,beat*2.1,.059,-.5);
      if(name==='ancient-volcano'||boss)note('bronze',tone*.501,time,bar*.8,.075,-.18);
      for(let j=0;j<8;j++){
        const t=time+beat*j/2;
        if(notes[j]&&notes[j]!=='.'){
          const k=notes.charCodeAt(j)-97;
          const f=pitch(k+7);
          note(solo,f,t,beat*(solo==='sopro'?1.55:solo==='cristal'?3.9:2.8),.103+.017*Math.cos(j*3),.17);
          if(solo==='cristal'||j===0)note('cristal',f*2.008,t+.004,beat*.8,.017,-.26);
          if(i>=8&&i<15&&j%3===0)note('sopro',pitch(k+2),t+beat*.25,beat*1.8,.047,-.43);
        }
        if(major||j%2===0||intensity>.52&&name!=='frozen'){
          const step=picking[(i%3===1?7-j:j)];
          note('lira',pitch(degree+step),t+.021,beat*1.32,.047,-.35);
        }
        if(intensity){
          if(j===0||j===4||(j===6&&intensity>.64)){
            note('baixo',j===4?139:103,t,.52,.19*intensity);
            note('baixo',j===4?70:59,t,.61,.145*intensity);
            noise(.10*intensity,bus,t,.103,j===4?1120:460,.85);
          }
          if(j%2===1&&intensity>.54)noise(.032*intensity,bus,t,.065,4100,1.7);
          if(j%2===0||intensity>.76)note('baixo',pitch(degree+(j===6?4:0))/2,t,.24,.085*intensity);
          if(boss&&j%2===1)note('bronze',pitch(degree+4),t,.27,.062);
        }
      }
      measure++;time+=bar;
      currentTrack=_addTimeout(queue,Math.max(45,(time-ctx.currentTime-.24)*1000));
    }
    queue();
  }
  function playMenuMusic(){playScore('menu')}
  function playCampMusic(){playScore('camp')}
  function playCryptMusic(){playScore('crypt')}
  function playHauntedForestMusic(){playScore('haunted-forest')}
  function playFrozenMusic(){playScore('frozen')}
  function playFossilDesertMusic(){playScore('fossil-desert')}
  function playAncientVolcanoMusic(){playScore('ancient-volcano')}
  function playDrownedShipMusic(){playScore('drowned-ship')}
  function playGorgonArenaMusic(){playScore('gorgon-arena')}
  function playCombatMusic(theme='castle'){
    const play={crypt:playCryptMusic,forest:playHauntedForestMusic,snow:playFrozenMusic,desert:playFossilDesertMusic,volcano:playAncientVolcanoMusic,ship:playDrownedShipMusic,greece:playGorgonArenaMusic}[theme];
    if(play)return play();
    const p=COMBAT_THEMES[theme]||COMBAT_THEMES.castle;
    playScore('combat:'+theme,[p.root,p.bpm,...scores.crypt.slice(2)]);
  }
  function playBossMusic(bossId='default'){
    const p=BOSS_THEMES[BOSS_THEME_ALIASES[bossId]||bossId]||BOSS_THEMES.default;
    const motif=p.lead.map(([k])=>String.fromCharCode(97+Math.max(0,p.scale.indexOf(k)))).join('').slice(0,8);
    const voice=({ice:'cristal',web:'lira',sand:'madeira',wild:'sopro'})[p.accent]||'bronze';
    playScore('boss:'+bossId,[p.root,p.bpm,'afdbagea',motif+' e.cdcea. f.ge.dea b.e.ba.a',voice,.9]);
  }


  function playDeathStinger(){
    if(!ctx||!enabled) return;
    const rev=makeReverb(2.8,0.4); const rg=ctx.createGain(); rg.gain.value=0.6; rev.connect(rg); rg.connect(musicGain);
    const dry=ctx.createGain(); dry.gain.value=0.4; dry.connect(musicGain);
    const ROOT=293.66; const t=ctx.currentTime+0.1;
    // Descending in mid register (D4 range)
    [[0,0.4,0.18],[3,0.3,0.14],[2,0.5,0.14],[0,0.8,0.12],[-2,1.4,0.10]].forEach(([s,d,v],i)=>{
      osc(n(ROOT,s),'sine',v,dry,t+i*0.3,d,0.01,d*0.85);
      osc(n(ROOT,s),'sine',v*0.45,rg,t+i*0.3,d+0.8,0.01,d+0.7);
    });
    // Low sustained toll (A3=220Hz, not too low)
    osc(220,'sine',0.14,rg,t+0.2,3.5,0.08,3.3);
  }

  function playBossSpawn(){
    if(!ctx||!enabled) return;
    const rev=makeReverb(1.6,0.5); const rg=ctx.createGain(); rg.gain.value=0.65; rev.connect(rg); rg.connect(sfxGain);
    const dry=ctx.createGain(); dry.gain.value=0.55; dry.connect(sfxGain);
    const t=ctx.currentTime;
    // Impact noise — mid-heavy (not rumble)
    noise(0.75, rg, t, 0.5, 400, 0.8);
    noise(0.55, dry, t, 0.28, 300, 1.0);
    // Chord stab — D4 register
    [0,3,7].forEach(s=>osc(n(293.66,s),'sawtooth',0.14,rg,t+0.05,1.8,0.005,1.7));
    // High shriek for drama
    osc(n(293.66*4,0),'sine',0.12,rg,t,0.6,0.003,0.55);
    // Sweep down
    const sg=ctx.createGain(); sg.gain.setValueAtTime(0.3,t); sg.gain.exponentialRampToValueAtTime(0.001,t+1.2); sg.connect(dry);
    const sw=ctx.createOscillator(); sw.type='sawtooth'; sw.frequency.setValueAtTime(800,t); sw.frequency.exponentialRampToValueAtTime(120,t+1.2);
    sw.connect(sg); sw.start(t); sw.stop(t+1.3);
  }

  function playBossDefeat(){
    if(!ctx||!enabled) return;
    const rev=makeReverb(2.5,0.32); const rg=ctx.createGain(); rg.gain.value=0.6; rev.connect(rg); rg.connect(sfxGain);
    const dry=ctx.createGain(); dry.gain.value=0.4; dry.connect(sfxGain);
    const t=ctx.currentTime;
    // Ascending triumph — D5 register
    [[0,0],[4,0.1],[7,0.2],[12,0.3],[7,0.5],[12,0.7],[16,0.9]].forEach(([s,d])=>{
      osc(n(293.66*2,s),'triangle',0.2,dry,t+d,0.5,0.008,0.45);
      osc(n(293.66*2,s),'sine',0.1,rg,t+d,0.9,0.008,0.85);
    });
    // Final chord — D4 spread
    [0,4,7,12].forEach(s=>osc(n(293.66,s),'sine',0.16,rg,t+1.2,3.0,0.06,2.9));
    // Bell crown
    osc(n(293.66*8,0),'sine',0.12,rg,t+1.0,2.0,0.002,1.9);
  }

  // ══ SFX ══

  function sfxSword(){
    if(!ctx||!enabled||!attackEnabled) return;
    if(!admit("Sword",.065))return;
    const g=ctx.createGain(); g.gain.value=0.42; g.connect(attackGain); const t=ctx.currentTime;
    // Whoosh — high freq, fast
    noise(0.5, g, t, 0.11, 4500, 1.8);
    // Metallic ring — mid-high
    const o=ctx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(1400,t); o.frequency.exponentialRampToValueAtTime(500,t+0.14);
    const og=ctx.createGain(); og.gain.setValueAtTime(0.28,t); og.gain.exponentialRampToValueAtTime(0.001,t+0.16);
    o.connect(og); og.connect(g); o.start(t); o.stop(t+0.18);
  }

  function sfxBow(){
    if(!ctx||!enabled||!attackEnabled) return;
    if(!admit("Bow",.065))return;
    const g=ctx.createGain(); g.gain.value=0.38; g.connect(attackGain); const t=ctx.currentTime;
    // Twang — mid
    const o=ctx.createOscillator(); o.type='triangle'; o.frequency.setValueAtTime(900,t); o.frequency.exponentialRampToValueAtTime(280,t+0.1);
    const og=ctx.createGain(); og.gain.setValueAtTime(0.32,t); og.gain.exponentialRampToValueAtTime(0.001,t+0.12);
    o.connect(og); og.connect(g); o.start(t); o.stop(t+0.15);
    noise(0.25, g, t+0.04, 0.16, 5000, 1.5); // arrow in air
  }

  function sfxAxe(){
    if(!ctx||!enabled||!attackEnabled) return;
    if(!admit("Axe",.065))return;
    const g=ctx.createGain(); g.gain.value=0.52; g.connect(attackGain); const t=ctx.currentTime;
    // Heavy thud — centered, not sub
    noise(0.65, g, t, 0.18, 1200, 1.2);
    const o=ctx.createOscillator(); o.type='triangle'; o.frequency.setValueAtTime(380,t); o.frequency.exponentialRampToValueAtTime(100,t+0.2);
    const og=ctx.createGain(); og.gain.setValueAtTime(0,t); og.gain.linearRampToValueAtTime(0.35,t+0.004); og.gain.exponentialRampToValueAtTime(0.001,t+0.22);
    o.connect(og); og.connect(g); o.start(t); o.stop(t+0.25);
    noise(0.18, g, t+0.04, 0.18, 3000, 1.5); // scrape
  }

  function sfxHit(){reforged("hit")}

  function sfxPlayerHit(){
    if(!ctx||!enabled) return;
    const g=ctx.createGain(); g.gain.value=0.55; g.connect(sfxGain); const t=ctx.currentTime;
    noise(0.6, g, t, 0.13, 500, 1.2);
    // Impact — mid-low, not sub
    const o=ctx.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(220,t); o.frequency.exponentialRampToValueAtTime(80,t+0.15);
    const og=ctx.createGain(); og.gain.setValueAtTime(0.4,t); og.gain.exponentialRampToValueAtTime(0.001,t+0.18);
    o.connect(og); og.connect(g); o.start(t); o.stop(t+0.2);
    // High sting
    const o2=ctx.createOscillator(); o2.type='sine'; o2.frequency.setValueAtTime(900,t); o2.frequency.exponentialRampToValueAtTime(300,t+0.1);
    const og2=ctx.createGain(); og2.gain.setValueAtTime(0.18,t); og2.gain.exponentialRampToValueAtTime(0.001,t+0.12);
    o2.connect(og2); og2.connect(g); o2.start(t); o2.stop(t+0.14);
  }

  function sfxCoin(){reforged("coin")}

  function sfxEnemyDeath(){
    if(!ctx||!enabled) return;
    if(!admit("EnemyDeath",.065))return;
    const g=ctx.createGain(); g.gain.value=0.32; g.connect(sfxGain); const t=ctx.currentTime;
    noise(0.38,g,t,0.1,700,1.4);
    osc(250,'sine',0.18,g,t,0.14,0.003,0.13);
  }

  function sfxLevelUp(){reforged("level")}

  function sfxWaveClear(){
    if(!ctx||!enabled) return;
    const g=ctx.createGain(); g.gain.value=0.33; g.connect(sfxGain); const t=ctx.currentTime;
    [[0,0],[4,0.08],[7,0.16],[12,0.24]].forEach(([s,d])=>osc(n(523.25,s),'triangle',0.2,g,t+d,0.38,0.004,0.34));
    osc(n(1046.5,0),'sine',0.14,g,t+0.5,0.9,0.002,0.85);
  }

  function sfxMenuClick(){reforged("select")}

  function sfxShopBuy(){reforged("buy")}

  function sfxPetCapture(){
    if(!ctx||!enabled) return;
    const g=ctx.createGain(); g.gain.value=0.32; g.connect(sfxGain);
    const rev=makeReverb(2,0.4); const rg=ctx.createGain(); rg.gain.value=0.55; rev.connect(rg); rg.connect(sfxGain);
    const t=ctx.currentTime;
    [0,4,7,12,16,19,24].forEach((s,i)=>{
      osc(n(523.25,s),'sine',0.18,g,t+i*0.1,0.5,0.003,0.45);
      osc(n(523.25,s),'sine',0.09,rg,t+i*0.1,0.8,0.003,0.75);
    });
  }

  // Assinaturas curtas do Necromante. Elas usam a mesma cadeia de volume dos
  // demais efeitos e evitam graves/subgraves excessivos para continuarem
  // legiveis quando varias invocacoes estiverem atacando.
  function sfxNecroSoul(){
    if(!ctx||!enabled) return;
    const g=ctx.createGain();g.gain.value=.24;g.connect(sfxGain);const t=ctx.currentTime;
    osc(392,'sine',.12,g,t,.20,.004,.17);
    osc(587.33,'sine',.10,g,t+.035,.25,.003,.22);
    osc(987.77,'triangle',.045,g,t+.09,.22,.002,.19);
  }

  function sfxNecroSummon(){
    if(!ctx||!enabled) return;
    const g=ctx.createGain();g.gain.value=.30;g.connect(sfxGain);const t=ctx.currentTime;
    noise(.25,g,t,.16,620,1.15);
    osc(118,'triangle',.18,g,t,.32,.006,.27);
    osc(176,'sine',.075,g,t+.08,.38,.02,.31);
  }

  function sfxNecroCurse(){
    if(!ctx||!enabled||!attackEnabled) return;
    const g=ctx.createGain();g.gain.value=.22;g.connect(attackGain);const t=ctx.currentTime;
    const o=ctx.createOscillator();o.type='triangle';o.frequency.setValueAtTime(430,t);o.frequency.exponentialRampToValueAtTime(125,t+.24);
    const og=ctx.createGain();og.gain.setValueAtTime(.17,t);og.gain.exponentialRampToValueAtTime(.001,t+.25);
    o.connect(og);og.connect(g);o.start(t);o.stop(t+.27);
    noise(.11,g,t+.02,.20,1150,2.4);
  }

  function sfxNecroScythe(){
    if(!ctx||!enabled||!attackEnabled) return;
    const g=ctx.createGain();g.gain.value=.28;g.connect(attackGain);const t=ctx.currentTime;
    noise(.32,g,t,.16,2400,1.35);
    const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(760,t);o.frequency.exponentialRampToValueAtTime(210,t+.18);
    const og=ctx.createGain();og.gain.setValueAtTime(.12,t);og.gain.exponentialRampToValueAtTime(.001,t+.20);
    o.connect(og);og.connect(g);o.start(t);o.stop(t+.22);
  }

  function sfxNecroBell(){
    if(!ctx||!enabled) return;
    const g=ctx.createGain();g.gain.value=.25;g.connect(sfxGain);const t=ctx.currentTime;
    [[220,1],[440,.43],[659.25,.22],[933.08,.10]].forEach(([freq,mix],index)=>{
      osc(freq,index===0?'triangle':'sine',.18*mix,g,t+index*.008,.72,.003,.64);
    });
    noise(.07,g,t+.02,.18,760,3.1);
  }

  // Assinatura curta de aparicao divina (cerca de 2 s). A base e comum a
  // todos os fornecedores; os deuses gregos recebem um acento reconhecivel.
  function deitySweep(t,fromFreq,toFreq,dur,vol,dest,type='sine',attack=0.012){
    const o=ctx.createOscillator();
    const g=ctx.createGain();
    o.type=type;
    o.frequency.setValueAtTime(Math.max(20,fromFreq),t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20,toFreq),t+dur);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(vol,t+Math.min(dur*.82,Math.max(.003,attack)));
    g.gain.exponentialRampToValueAtTime(.001,t+dur);
    o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.03);
    trackNodes.push({osc:o,gain:g,stop:()=>{try{o.stop(0);}catch(e){}try{g.disconnect();}catch(e){}}});
  }

  function deityNoise(vol,dest,t,dur,fromFreq,toFreq,Q=1.1,type='bandpass'){
    const len=Math.max(1,Math.floor(ctx.sampleRate*dur));
    const buf=ctx.createBuffer(1,len,ctx.sampleRate);
    const data=buf.getChannelData(0);
    let held=0;
    for(let i=0;i<len;i++){
      // Sample-and-hold e quantizacao discretos: textura 16/32-bit sem soar futurista.
      if(i%4===0) held=Math.round((Math.random()*2-1)*24)/24;
      data[i]=held;
    }
    const src=ctx.createBufferSource();src.buffer=buf;
    const filter=ctx.createBiquadFilter();filter.type=type;filter.Q.value=Q;
    filter.frequency.setValueAtTime(Math.max(30,fromFreq),t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(30,toFreq),t+dur);
    const g=ctx.createGain();g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(vol,t+Math.min(.07,dur*.3));
    g.gain.exponentialRampToValueAtTime(.001,t+dur);
    src.connect(filter);filter.connect(g);g.connect(dest);src.start(t);src.stop(t+dur+.02);
    trackNodes.push({stop:()=>{try{src.stop(0);}catch(e){}try{src.disconnect();filter.disconnect();g.disconnect();}catch(e){}}});
  }

  function deityMetal(dest,t,base=620,vol=.08,dur=.38){
    [[1,1],[1.414,.72],[2.32,.42]].forEach(([ratio,mix])=>{
      osc(base*ratio,'sine',vol*mix,dest,t,dur,0.002,dur*.9);
    });
  }

  function deityPluck(dest,t,freq=440,vol=.07,dur=.34){
    osc(freq,'triangle',vol,dest,t,dur,.002,dur*.94);
    osc(freq*2.01,'sine',vol*.34,dest,t+.006,dur*.78,.002,dur*.72);
  }

  function deityImpact(dest,t,{freq=104,vol=.22,dur=.32,metal=false}={}){
    deitySweep(t,freq*1.18,freq*.58,dur,vol,dest,'sine',.003);
    deityNoise(vol*.42,dest,t+.005,Math.min(.19,dur*.62),820,210,1.05,'lowpass');
    if(metal) deityMetal(dest,t+.008,freq*4.4,vol*.38,dur*1.15);
  }

  function deityTempleBus(dest){
    const input=ctx.createGain();
    [[.065,.24,1180],[.13,.16,920],[.22,.1,720]].forEach(([delayTime,level,cutoff])=>{
      const delay=ctx.createDelay(.3);delay.delayTime.value=delayTime;
      const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=cutoff;
      const gain=ctx.createGain();gain.gain.value=level;
      input.connect(delay);delay.connect(filter);filter.connect(gain);gain.connect(dest);
    });
    return input;
  }

  function playDeityArrival(deityId=''){
    if(!ctx) init();
    if(!ctx||!enabled||!sfxGain) return false;
    playScore('temple');
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});

    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-18;limiter.knee.value=7;limiter.ratio.value=4;
    limiter.attack.value=.002;limiter.release.value=.18;limiter.connect(sfxGain);
    const bus=ctx.createGain();bus.gain.value=.62;bus.connect(limiter);
    const dry=ctx.createGain();dry.gain.value=.72;dry.connect(bus);
    const temple=deityTempleBus(bus);
    const t=ctx.currentTime+.025;
    const id=String(deityId||'').toLowerCase();

    // Cada habitante do Véu carrega uma frase de quatro notas.
    const d=globalThis.MagoBlessingData?.DEITIES.find(p=>p.id===id);
    const root=d?.root||110,notes=d?.notes||[0,7,3,14];
    deityNoise(.14,dry,t,.69,125,1350,.8,'bandpass');
    deitySweep(t,root*1.8,root*.5,.68,.095,temple,'triangle',.25);
    deityImpact(dry,t+.18,{freq:root*.8,vol:.18,dur:.4});
    for(const [i,n] of notes.entries()){
      const f=root*2**(n/12),at=t+.21+[0,.24,.42,.78][i];
      osc(f,'triangle',.077,temple,at,.8,.04,.66);
      osc(f*2.005,'sine',.054,temple,at+.025,1.05,.08,.8);
      deityMetal(temple,at,f*4,.031,.38);
    }
    deityNoise(.038,temple,t+.87,.64,2350,300,.7,'bandpass');
    return true;
  }

  // Assinatura cinematográfica comum às cinco telas de capítulo.
  // O arco é sempre o mesmo (entrada, título, atmosfera, transição), enquanto
  // o miolo muda de instrumentação para identificar cada bioma.
  function playChapterIntro(chapterNumber=1){
    if(!ctx) init();
    if(!ctx||!enabled||!musicGain) return false;
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});
    stopMusic(.12);
    const myGen=++_gen;
    markMusicTheme(`chapter:${chapterNumber}`);
    setTimeout(()=>{if(_gen===myGen)musicGain.gain.setValueAtTime(musicVol,ctx.currentTime);},180);

    const dry=ctx.createGain(); dry.gain.value=.58; dry.connect(musicGain);
    const hall=ctx.createGain(); hall.gain.value=.31; hall.connect(musicGain);
    const delay=ctx.createDelay(.8); delay.delayTime.value=.29;
    const echoFilter=ctx.createBiquadFilter(); echoFilter.type='lowpass'; echoFilter.frequency.value=1450;
    const echoGain=ctx.createGain(); echoGain.gain.value=.24;
    hall.connect(delay); delay.connect(echoFilter); echoFilter.connect(echoGain); echoGain.connect(musicGain);
    trackNodes.push({stop:()=>{try{dry.disconnect();hall.disconnect();delay.disconnect();echoFilter.disconnect();echoGain.disconnect();}catch(e){}}});

    const t=ctx.currentTime+.035;
    function chapterImpact(at,vol=.2,freq=112,dur=.42){
      deitySweep(at,freq*1.2,freq*.68,dur,vol,dry,'sine',.003);
      deityNoise(vol*.28,dry,at+.008,Math.min(.2,dur*.58),720,210,1.05,'lowpass');
    }
    function chapterChoir(at,freq=110,dur=1.5,vol=.05){
      [1,1.5,2].forEach((ratio,index)=>osc(freq*ratio,index===0?'triangle':'sine',vol*(index===0?1:.48),hall,at,dur,.18,dur*.62));
    }
    function chapterBell(at,freq=440,vol=.065,dur=1.25){
      [[1,1],[2.01,.42],[3.98,.18]].forEach(([ratio,mix])=>osc(freq*ratio,'sine',vol*mix,hall,at,dur,.002,dur*.94));
    }

    // 0.00–0.80: entrada compartilhada; o título recebe um impacto controlado.
    deityNoise(.11,hall,t,.66,170,1180,.75,'bandpass');
    deitySweep(t+.03,78,152,.64,.058,hall,'triangle',.22);
    chapterImpact(t+.76,.21,108,.42);

    // 0.80–4.20: identidade do capítulo.
    switch(Number(chapterNumber)||1){
      case 1:
        // Dungeon medieval: tambores graves, sino distante, cordas e coral masculino.
        osc(82.41,'triangle',.065,hall,t+.92,3.18,.28,.9);
        [1.03,2.34,3.62].forEach((offset,index)=>chapterImpact(t+offset,index===0?.15:.11,index===0?104:96,.34));
        chapterBell(t+1.28,220,.058,1.65);
        chapterBell(t+3.12,164.81,.035,1.28);
        [146.83,155.56].forEach((freq,index)=>osc(freq,'sawtooth',.019,hall,t+1.12+index*.08,2.7,.42,1.1));
        chapterChoir(t+1.62,98,2.25,.044);
        break;
      case 2:
        // Floresta observadora: cordas tensas, sino invertido, madeira e insetos remotos.
        osc(110,'triangle',.052,hall,t+.92,3.22,.3,.82);
        [196,207.65,233.08].forEach((freq,index)=>osc(freq,index===0?'triangle':'sawtooth',index===0?.035:.017,hall,t+1.02+index*.04,2.85,.32,.88));
        deitySweep(t+.92,1180,330,.62,.052,hall,'sine',.34);
        [1.42,2.61,3.54].forEach(offset=>{
          deityNoise(.035,dry,t+offset,.09,760,2100,3.8,'bandpass');
          osc(156,'triangle',.035,dry,t+offset,.12,.002,.1);
        });
        deityNoise(.024,hall,t+1.08,2.95,3900,2450,5.2,'bandpass');
        break;
      case 3:
        // Reino congelado: piano espaçado, sinos, vento, cordas e coral etéreo.
        deityNoise(.052,hall,t+.9,3.16,520,1350,.62,'bandpass');
        osc(110,'triangle',.046,hall,t+1.02,3.06,.38,.9);
        [[1.08,293.66],[2.04,261.63],[3.12,220]].forEach(([offset,freq])=>{
          osc(freq,'triangle',.06,dry,t+offset,.56,.002,.5);
          osc(freq*2,'sine',.025,hall,t+offset+.01,1.08,.002,1.02);
        });
        chapterBell(t+1.38,880,.045,1.48);
        chapterBell(t+2.82,1046.5,.032,1.22);
        chapterChoir(t+1.46,146.83,2.3,.026);
        break;
      case 4:
        // Ruínas ancestrais: tambores secos, flauta distante, drone e vento do deserto.
        deityNoise(.052,hall,t+.9,3.18,760,1620,.66,'bandpass');
        osc(98,'triangle',.064,hall,t+.96,3.14,.32,.82);
        [1.05,1.88,2.73,3.58].forEach((offset,index)=>chapterImpact(t+offset,index===0?.13:.09,118,.25));
        [[1.3,392,.62],[2.12,349.23,.56],[3.02,466.16,.72]].forEach(([offset,freq,dur])=>{
          osc(freq,'sine',.045,hall,t+offset,dur,.08,dur*.72);
          deityNoise(.012,hall,t+offset,dur,1100,750,2.6,'bandpass');
        });
        break;
      case 5:
        // Coração vulcânico: percussão pesada, coral, pedra/metal e magma.
        deityNoise(.068,hall,t+.88,3.28,230,720,.72,'bandpass');
        osc(82.41,'triangle',.085,hall,t+.92,3.2,.24,.78);
        [1.0,1.92,2.74,3.62].forEach((offset,index)=>chapterImpact(t+offset,index===0?.19:.14,index%2?92:106,.38));
        chapterChoir(t+1.18,92.5,2.86,.058);
        deityMetal(hall,t+1.48,410,.076,.72);
        deityMetal(hall,t+3.18,330,.052,.66);
        deityNoise(.033,dry,t+1.06,2.92,460,280,.82,'lowpass');
        break;
      case 6:
        // Navio dos Afogados: ondas no casco, sino de bordo, madeira rangendo e coro do fundo.
        [.92,2.3].forEach(offset=>deityNoise(.075,hall,t+offset,1.5,260,980,.6,'bandpass'));
        osc(92.5,'triangle',.07,hall,t+.94,3.2,.32,.84);
        chapterBell(t+1.12,370,.062,1.6);chapterBell(t+1.42,370,.045,1.4);
        chapterBell(t+3.2,277.18,.04,1.3);
        [1.72,2.66,3.44].forEach((offset,index)=>deitySweep(t+offset,index%2?142:118,index%2?98:166,.42,.034,dry,'sawtooth',.3));
        chapterImpact(t+2.02,.13,98,.4);chapterImpact(t+3.6,.17,88,.46);
        chapterChoir(t+1.5,92.5,2.6,.05);
        break;
      case 7:
        // Arena das Górgonas: a multidão ao longe, tambores de cortejo, lira e o chiado das cobras.
        deityNoise(.06,hall,t+.86,3.4,900,1500,.5,'bandpass');deityNoise(.05,hall,t+2.5,1.5,1300,2300,.6,'bandpass');
        [.96,1.5,1.77,2.31,2.85,3.12,3.66].forEach((offset,index)=>chapterImpact(t+offset,index%3===0?.17:.09,index%3===0?96:128,.3));
        [0,1,4,5,4,1].forEach((s,i)=>osc(n(415.3,s),'triangle',.05,hall,t+1.3+i*.27,.5,.02,.44));
        chapterChoir(t+1.7,103.83,2.5,.055);
        [2.2,3.3].forEach(offset=>deityNoise(.03,dry,t+offset,.7,5200,3600,1.6,'highpass'));
        chapterBell(t+3.5,311.13,.04,1.2);
        break;
    }

    // 5.20–6.00: passagem compartilhada para o combate.
    osc(98,'sine',.025,hall,t+4.05,1.28,.28,.78);
    deityNoise(.09,hall,t+5.12,.58,260,1680,.82,'bandpass');
    deitySweep(t+5.14,116,284,.5,.052,hall,'triangle',.2);
    chapterImpact(t+5.55,.16,124,.28);
    chapterBell(t+5.63,880,.046,.42);
    return true;
  }

  // Estes tres recebem valor vindo das configuracoes, que vem do disco.
  // Um numero invalido aqui nao deve derrubar o audio: vira 0.
  function volSeguro(v){ return Number.isFinite(Number(v)) ? Math.max(0,Math.min(1,Number(v))) : 0; }
  function setMusicVol(v){ musicVol=volSeguro(v); if(musicGain){ musicGain.gain.cancelScheduledValues(ctx.currentTime); musicGain.gain.setValueAtTime(musicVol,ctx.currentTime); } }
  function setSfxVol(v){ sfxVol=volSeguro(v); if(sfxGain) sfxGain.gain.value=sfxVol; }
  function setAttackVol(v){ attackVol=volSeguro(v); if(attackGain) attackGain.gain.value=attackEnabled?attackVol:0; }
  function setAttackEnabled(v){ attackEnabled=!!v; if(attackGain) attackGain.gain.value=attackEnabled?attackVol:0; }
  function toggle(){ enabled=!enabled; if(!enabled) stopMusic(0.2); return enabled; }

  // Contenção por família. A flutuação altera o timbre sem desafinar os acordes da interface.
  const voices=new Map();
  function admit(kind,interval){
    const t=ctx.currentTime;
    if((voices.get(kind)||0)>t)return false;
    voices.set(kind,t+interval);return true;
  }
  function cue(f,end,delay,dur,amp,wave='sine',dest=sfxGain){
    const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+delay;
    o.type=wave;
    o.frequency.setValueAtTime(f,at);
    o.frequency.exponentialRampToValueAtTime(end,at+dur);
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(amp,at+.006);
    g.gain.exponentialRampToValueAtTime(.0001,at+dur);
    o.connect(g);g.connect(dest);o.start(at);o.stop(at+dur+.01);
  }
  const chords={hover:[659,988],select:[440,660,880],back:[587,392],choose:[494,740,988],bless:[294,440,587,740,880,1174],
    critical:[990,1470],coin:[1175,1568],level:[392,494,587,784,988],buy:[523,659,784,1046],pulse:[294,587,880],reaction:[370,554,740]};
  function reforged(kind,arena){
    if(!enabled||!ctx||!sfxGain)return;
    if(kind==='forge'){playScore('forge');return}
    if(!admit(kind,({step:.14,hover:.092,critical:.09,queda:.03,plateia:.8,grecia:.06,coin:.07,hit:.055,cast:.09,ambient:3})[kind]||.115))return;
    const t=ctx.currentTime,waver=1+.047*Math.sin(t*13);
    const pitch=({crypt:515,forest:980,snow:1500,desert:740,volcano:235,ship:430,greece:620}[arena]||525)*waver;
    if(kind==='veil'||kind==='pact'||kind==='ascend'||kind==='seal'){
      const d=globalThis.MagoBlessingData?.DEITIES.find(p=>p.id===arena);
      const f=(d?.root||123)*2;
      if(kind==='veil'){
        if(!attackEnabled||!admit('veilPulse',.38))return;
        cue(f,f*1.5,0,.14,.033,'triangle',attackGain);
        cue(f*3,f*2,.03,.2,.019,'sine',attackGain);
      }else{
        const seq=kind==='seal'?[2,3]:kind==='ascend'?[.5,1,1.5,2,3,4]:[1,1.5,2];
        seq.forEach((m,i)=>cue(f*m*.97,f*m,i*.063,.32,.039,'sine',sfxGain));
        if(kind!=='seal')deityImpact(sfxGain,t,{freq:f*.46,vol:.12,dur:.39});
      }
      return;
    }
    if(kind==='neighbor'){
      const f=({cozinha:370,fazenda:440,lago:494,oficina:196,merlin:277,santuario:554})[arena]||330;
      cue(f*.75,f,0,.14,.043,'triangle',sfxGain);
      cue(f,f*1.5,.094,.21,.038,'sine',sfxGain);
      return;
    }
    if(kind==='paw'||kind==='familiar'){
      if(!attackEnabled)return;
      const h=({ignis:156,zefiro:792,aurora:1046,umbra:247,aegis:330})[arena]||392;
      if(kind==='paw'){
        cue(h*1.35,h*.68,0,.105,.027,'triangle',attackGain);
        noise(.06,attackGain,t,.16,h*3,.5);
      }else{
        cue(h*.5,h,0,.24,.062,'triangle',attackGain);
        cue(h*1.5,h*2,.07,.28,.043,'sine',attackGain);
        if(arena==='aurora'||arena==='aegis')cue(h*2.5,h*3,.16,.38,.024,'sine',attackGain);
        else noise(.13,attackGain,t,.32,h*5,.63);
      }
      return;
    }
    if(kind==='windup'||kind==='rupture'){
      if(!attackEnabled)return;
      const root=({boss_skel_king:244,boss_aracne:413,boss_frost:349,boss_sandworm:112,
        boss_balrog:82,boss_white_wolf:196,white_wolf:196,boss_dune_breaker:104,dune_breaker:104,boss_borralho:138,borralho:138,boss_kraken:98,kraken:98,boss_hydra:73,hydra:73,boss_chimera:92,chimera:92,boss_medusa:174,medusa:174,boss_brute:128,ignis:104,zefiro:523,aurora:697,umbra:185,aegis:294})[arena]||206;
      if(kind==='windup'){
        cue(root*.5,root,.01,.56,.083,'triangle',attackGain);
        cue(root*1.5,root*2,.21,.43,.048,'sine',attackGain);
        noise(.075,attackGain,t,.52,root*4,.8);
      }else{
        cue(140,41,0,.29,.173,'sine',attackGain);
        cue(root*2,root*.72,0,.21,.088,'triangle',attackGain);
        noise(.17,attackGain,t,.25,root*6,.88);
        if(root>200)cue(root*4.04,root*3.96,.036,.47,.052,'sine',attackGain);
      }
      return;
    }
    if(kind==='queda'){
      // Os barulhos das cenas de queda (src/bosses/quedas-cenas.js).
      const o=sfxGain;
      if(arena==='pancada'){cue(170,52,0,.2,.16,'sine',o);noise(.13,o,t,.12,900,.8);}
      else if(arena==='estouro'){cue(120,28,0,.9,.24,'sine',o);cue(300,60,0,.3,.1,'sawtooth',o);noise(.28,o,t,.9,420,.5);noise(.12,o,t+.12,1.1,1500,.6);}
      else if(arena==='ossos')for(let i=0;i<7;i++){const f=520+(i*197)%560;cue(f*1.5,f,i*.045+(i%3)*.012,.05,.05,'triangle',o);noise(.05,o,t+i*.05,.04,2600,1.6);}
      else if(arena==='metal'){cue(1180,1120,0,.34,.045,'triangle',o);cue(2470,2390,.01,.24,.024,'sine',o);noise(.06,o,t,.05,3200,1.2);}
      else if(arena==='coroa')for(let i=0;i<6;i++)cue(1760+(i%2)*330,1740+(i%2)*330,i*(.085-i*.006),.12,.036-.004*i,'triangle',o);
      else if(arena==='trinca'){noise(.13,o,t,.06,3800,2.2);cue(1900,620,.01,.11,.045,'triangle',o);noise(.06,o,t+.06,.12,2600,1.4);}
      else if(arena==='gelo')for(let i=0;i<9;i++){cue(1500+(i*431)%1700,1300+(i*431)%1700,i*.038,.13,.028,'sine',o);if(i%2)noise(.05,o,t+i*.04,.05,5200,1.8);}
      else if(arena==='pata'){for(let i=0;i<4;i++)noise(.055,o,t+i*.05,.035,1700+i*260,2.4);cue(240,120,.02,.1,.04,'triangle',o);}
      else if(arena==='rasga'){noise(.13,o,t,.26,1100,1.1);cue(320,96,0,.26,.06,'sawtooth',o);}
      else if(arena==='ninhada')for(let i=0;i<8;i++)cue(2300+(i*353)%1100,2700+(i*353)%1100,i*.034,.035,.02,'square',o);
      else if(arena==='sopro'){noise(.1,o,t,.42,620,.7);cue(210,96,.02,.36,.04,'sine',o);}
      else if(arena==='bonk'){cue(640,180,0,.17,.17,'triangle',o);cue(980,960,.05,.5,.035,'sine',o);cue(1310,1290,.12,.46,.026,'sine',o);}
      else if(arena==='agua'){noise(.17,o,t,.55,760,.6);cue(190,70,0,.4,.07,'sine',o);for(let i=0;i<5;i++)cue(420+i*90,700+i*120,.2+i*.07,.07,.026,'sine',o);}
      else if(arena==='vento'){noise(.08,o,t,1.2,900,1.2);noise(.05,o,t+.3,1.1,1700,1.6);}
      else if(arena==='alma'){[1,1.5,2,2.5].forEach((m,i)=>cue(392*m,396*m,i*.09,.6,.03,'sine',o));}
      return;
    }
    if(kind==='ambient'){
      noise(.028,musicGain,t,1.8,pitch*.62,1.8);noise(.019,musicGain,t+.48,1.45,pitch*1.4,2);
      if(arena==='ship'){
        // Onda no casco, corda esticando e o sino lá longe.
        noise(.045,musicGain,t,1.6,320,.7);noise(.03,musicGain,t+.9,1.4,520,.8);
        cue(126*waver,98,.35,.5,.02,'sawtooth',musicGain);cue(740,736,1.05,.9,.018,'sine',musicGain);
      }else if(arena==='greece'){
        // Murmúrio da multidão e uma palma puxada lá em cima.
        noise(.05,musicGain,t,1.7,780,.6);noise(.034,musicGain,t+.6,1.5,1250,.8);
        for(let i=0;i<5;i++)noise(.03,musicGain,t+.5+i*.21,.05,1900+(i%2)*500,1.4);
      }else if(arena==='forest'||arena==='snow'){
        cue(pitch,pitch*1.36,.27,.32,.029,'sine',musicGain);cue(pitch*1.26,pitch*.99,.46,.39,.023,'sine',musicGain);
      }else if(arena==='volcano'||arena==='desert'){
        for(let i=0;i<4;i++)noise(.035,musicGain,t+.18*i,.12,pitch*(i+1),1.3);
      }else{
        cue(1360,1300,0,.6,.022,'triangle',musicGain);cue(1610,1510,.16,.65,.017,'sine',musicGain);
      }
      return;
    }
    if(kind==='plateia'){
      // A arquibancada reage: 'viva' comemora, 'vaia' resmunga, 'susto' prende o fôlego.
      if(arena==='vaia'){noise(.09,sfxGain,t,.9,330,.7);for(let i=0;i<4;i++)cue(196-i*9,150-i*7,i*.05,.7,.022,'sawtooth',sfxGain)}
      else if(arena==='susto'){noise(.08,sfxGain,t,.34,1900,.8);cue(520,880,0,.3,.026,'triangle',sfxGain)}
      else{noise(.1,sfxGain,t,1.1,1100,.6);noise(.07,sfxGain,t+.12,1.2,1900,.7);for(let i=0;i<6;i++)cue(420+i*57,540+i*63,i*.04,.6,.013,'sawtooth',sfxGain);for(let i=0;i<9;i++)noise(.035,sfxGain,t+.2+i*.085,.045,2100+(i%3)*420,1.5)}
      return;
    }
    if(kind==='grecia'){
      // Vozes da arena: grito, raio, pedra que fecha, cobras e a lâmina do golpe final.
      if(arena==='grito'){noise(.07,sfxGain,t,.75,2600,2.4);[0,.05,.11,.18,.26].forEach((d,i)=>cue(1180-i*70,820+(i%2)*330,d,.5,.034,i%2?'sawtooth':'triangle',sfxGain));cue(590,410,.1,.7,.05,'sawtooth',sfxGain)}
      else if(arena==='raio'){cue(210,1680,0,.13,.06,'sawtooth',sfxGain);for(let i=0;i<7;i++)cue(1500-i*40,900+(i%2)*420,.08+i*.075,.1,.036,'square',sfxGain);noise(.05,sfxGain,t+.05,.55,3100,2)}
      else if(arena==='pedra'){noise(.16,sfxGain,t,.22,520,1);noise(.09,sfxGain,t+.09,.3,1500,1.2);cue(150,70,0,.4,.12,'triangle',sfxGain);for(let i=0;i<4;i++)cue(860-i*120,640-i*90,.05+i*.05,.06,.03,'square',sfxGain)}
      else if(arena==='sibilo'){noise(.08,sfxGain,t,.5,5200,2.6);noise(.06,sfxGain,t+.22,.55,6400,3)}
      else if(arena==='balido'){[0,.42].forEach((d,k)=>{for(let i=0;i<9;i++){const f=(k?432:476)-i*6+(i%2?34:0);cue(f,f-14,d+i*.045,.075,.05,'sawtooth',sfxGain);cue(f*2.02,f*1.96,d+i*.045,.06,.018,'square',sfxGain)}});noise(.05,sfxGain,t,.8,1150,1.6)}
      else if(arena==='cinzel'){cue(2900,2500,0,.05,.05,'square',sfxGain);cue(3900,3800,.004,.26,.024,'sine',sfxGain);noise(.1,sfxGain,t,.05,2600,1.4)}
      else if(arena==='chocalho'){for(let i=0;i<9;i++)noise(.045+.02*(i%3===0),sfxGain,t+i*.034,.03,7400-(i%2)*900,3.4)}
      else if(arena==='abre'){noise(.05,sfxGain,t,.9,4200,2);cue(120,360,0,.9,.06,'sawtooth',sfxGain);cue(180,543,.06,.86,.04,'sine',sfxGain)}
      else if(arena==='lamina'){noise(.14,sfxGain,t,.16,3600,1.2);cue(2400,520,0,.3,.07,'triangle',sfxGain);cue(1320,1300,.05,.8,.03,'sine',sfxGain)}
      return;
    }
    if(kind==='entry'){
      // A queda, o timbre e a terça final distinguem o chamado de cada guardião.
      const [root,span,type]=({
        boss_skel_king:[98,1.5,'triangle'],boss_aracne:[247,.53,'sine'],boss_frost:[147,2,'sine'],
        boss_sandworm:[58,.71,'triangle'],boss_balrog:[73,.5,'sawtooth'],boss_brute:[82,.72,'triangle'],
        boss_white_wolf:[185,1.62,'triangle'],boss_dune_breaker:[78,.62,'triangle'],boss_borralho:[116,1.34,'triangle'],boss_kraken:[92,.6,'triangle'],boss_hydra:[69,1.5,'sawtooth'],boss_chimera:[87,.67,'sawtooth'],boss_medusa:[208,.75,'sine'],
        ignis:[110,.62,'sawtooth'],zefiro:[293,1.68,'sine'],aurora:[220,1.5,'triangle'],
        umbra:[165,.63,'sine'],aegis:[196,1.33,'triangle'],boss_orc:[87,.75,'triangle'],
        boss_skel:[131,1.2,'triangle'],spider:[311,.68,'sine']
      })[arena]||[130,1,'sine'];
      noise(.072,sfxGain,t,.24,root*5,1.4);
      cue(root*2,root,0,.49,type==='sawtooth'?.045:.12,type);
      cue(root*span,root*span*1.01,.14,.72,.082,'sine');
      cue(root*3,root*span*2,.27,.55,.043,'triangle');
      return;
    }
    if(kind==='step'){noise(.072,sfxGain,t,.075,pitch,1.25);cue(168*waver,87,0,.09,.076);return}
    if(kind==='dash'){noise(.17,sfxGain,t,.18,1420*waver,.65);cue(420,113,0,.25,.071,'triangle');cue(930,370,.04,.23,.041);return}
    if(kind==='hit'){noise(.21,sfxGain,t,.073,1150*waver,.88);cue(310*waver,86,0,.14,.16);return}
    if(kind==='cast'){
      if(!attackEnabled)return;
      cue(320*waver,855,0,.23,.066,'sine',attackGain);cue(480*waver,1280,.027,.18,.041,'sine',attackGain);return
    }
    const notes=chords[kind];if(!notes)return;
    const short=kind==='hover'||kind==='coin'||kind==='critical',long=kind==='bless'||kind==='level';
    const dur=short?.135:long?1.35:.52;
    notes.forEach((f,i)=>{
      const offset=i*(short?.021:long?.081:.048),amp=(short?.052:long?.104:.086)/(1+i*.25);
      cue(f,f,offset,dur,amp);
      if(!short)cue(2.014*f,2*f,offset+.004,dur*.52,amp*.23,'triangle');
    });
    if(kind==='bless'||kind==='reaction')noise(.065,sfxGain,t,.51,2100,1.4);
  }
  /* Uma nota sozinha: as pedras que cantam, nas Ruínas. */
  function nota(f){if(!enabled||!ctx||!sfxGain)return;cue(f,f,0,.42,.1,'triangle',sfxGain);cue(f*2,f*2,.01,.26,.035,'sine',sfxGain)}
  return {
    reforged, nota,
    init, stopMusic,
    playMenuMusic, playCryptMusic, playHauntedForestMusic, playFrozenMusic, playFossilDesertMusic, playAncientVolcanoMusic, playDrownedShipMusic, playGorgonArenaMusic, playCombatMusic, playBossMusic, playCampMusic,
    playDeathStinger, playBossDefeat, playBossSpawn, playDeityArrival, playChapterIntro,
    sfxSword, sfxBow, sfxAxe, sfxHit, sfxPlayerHit, sfxCoin,
    sfxEnemyDeath, sfxLevelUp, sfxWaveClear, sfxMenuClick, sfxShopBuy, sfxPetCapture,
    sfxNecroSoul, sfxNecroSummon, sfxNecroCurse, sfxNecroScythe, sfxNecroBell,
    setMusicVol, setSfxVol, setAttackVol, setAttackEnabled, toggle,
    get enabled(){ return enabled; },
    get attackEnabled(){ return attackEnabled; },
    get activeMusicTheme(){ return activeMusicTheme; }
  };
})();
// Um `const` do topo não vira `window.Audio`: sem esta linha, quem pede som por `g.Audio` (chefes, ults,
// piratas, gregos, cenas de queda) cai no `Audio` do navegador, que não tem os sons do jogo, e fica mudo.
globalThis.Audio=Audio;
