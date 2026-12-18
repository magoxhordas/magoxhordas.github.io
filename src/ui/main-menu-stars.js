// ═══════════════════════════════════════════════════════
// MAIN MENU — Animated particle canvas background
// ═══════════════════════════════════════════════════════
(function initMenuParticles(){
  const menuEl = document.getElementById('main-menu');
  const mc = document.createElement('canvas');
  // z-index 2: acima do veu e abaixo do painel, como as particulas das
  // outras telas de menu. Em 0 o veu apagava as estrelas.
  mc.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:2;';
  menuEl.appendChild(mc);
  const mctx = mc.getContext('2d');
  let mraf = null;

  const stars = Array.from({length:80}, ()=>({
    x: Math.random(), y: Math.random(),
    size: 0.5+Math.random()*1.5,
    speed: 0.00008+Math.random()*0.0002,
    opacity: 0.2+Math.random()*0.7,
    twinkle: Math.random()*Math.PI*2,
    twinkleSpeed: 0.02+Math.random()*0.04
  }));

  const runes = ['ᚱ','ᚢ','ᚾ','ᛖ','ᚠ','ᚦ','ᛁ','ᛊ','ᛏ','ᛒ','ᛗ','ᛚ','ᛜ','ᛞ','ᛟ'];
  const floatRunes = Array.from({length:12},()=>({
    x: Math.random(), y: Math.random(),
    ch: runes[Math.floor(Math.random()*runes.length)],
    speed: 0.0001+Math.random()*0.0002,
    opacity: 0.05+Math.random()*0.12,
    size: 14+Math.random()*20,
    drift: (Math.random()-0.5)*0.00005
  }));

  function drawMenuBg(){
    const W = mc.width = menuEl.offsetWidth || 900;
    const H = mc.height = menuEl.offsetHeight || 700;
    mctx.clearRect(0,0,W,H);

    // Stars
    for(const s of stars){
      s.twinkle += s.twinkleSpeed;
      const a = s.opacity * (0.5+0.5*Math.sin(s.twinkle));
      mctx.fillStyle = `rgba(255,248,220,${a})`;
      mctx.beginPath();
      mctx.arc(s.x*W, s.y*H, s.size, 0, Math.PI*2);
      mctx.fill();
      s.y += s.speed;
      if(s.y > 1){ s.y=0; s.x=Math.random(); }
    }

    // Floating runes
    for(const r of floatRunes){
      r.y += r.speed;
      r.x += r.drift;
      if(r.y > 1){ r.y=0; r.x=Math.random(); }
      if(r.x < 0 || r.x > 1) r.drift *= -1;
      mctx.globalAlpha = r.opacity;
      mctx.fillStyle = '#c8a84b';
      mctx.font = `${r.size}px 'Courier New'`;
      mctx.fillText(r.ch, r.x*W, r.y*H);
    }
    mctx.globalAlpha = 1;

    // Only animate when main menu is visible
    if(document.getElementById('main-menu').style.display !== 'none'){
      mraf = requestAnimationFrame(drawMenuBg);
    } else {
      mraf = null;
    }
  }

  // Start when menu shows
  const origShowScreen = showScreen;
  window.showScreen = function(id){
    origShowScreen(id);
    if(id === 'main-menu' && !mraf){
      mraf = requestAnimationFrame(drawMenuBg);
    }
  };
  // Start immediately
  mraf = requestAnimationFrame(drawMenuBg);
})();
