/* ═══════════════════════════════════════════════════════════════════
   HUD DOS CHEFES — um painel so', no alto da tela.

   Antes cada chefe desenhava o proprio nome e uma barrinha flutuando
   sobre a cabeca, com a mesma drawHPBar dos inimigos comuns: verde ate'
   50%, amarela ate' 25%, vermelha depois. Duas consequencias ruins — a
   cor da barra era a unica informacao, e ela mudava justamente quando o
   chefe ficava perigoso, entao "verde" e "vermelho" nao queriam dizer
   nada sobre a luta; e o escudo do Gigante de Gelo aparecia como uma
   segunda barra identica, sem dizer que era escudo.

   Aqui a vida e' SEMPRE vermelha e o escudo SEMPRE azul, entao a cor
   passa a identificar o que a barra mede. O resto do painel conta o que
   esta acontecendo: marcas amarelas avisam onde a luta muda, um rastro
   claro mostra o dano que acabou de entrar, e a moldura reage.

   Script classico, como o resto do projeto.
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  /* Ficha de cada chefe. Os marcos NAO sao decorativos: saem do proprio
     comportamento da classe — o Balrog vira em 30% (this.phase2) e o
     Brutamontes em 40% (this.enraged). A marca amarela anuncia esses
     dois pontos antes de o jogador chegar neles. */
  const FICHAS = {
    BossSkeletonKing:  { nome: 'REI CADÁVER',           icone: 'skelking', marcos: [] },
    BossAracne:        { nome: 'ARACNE ANCESTRAL',      icone: 'aracne',   marcos: [] },
    BossFrostBehemoth: { nome: 'GIGANTE DE GELO',       icone: 'icegolem', marcos: [], escudo: 'ESCUDO DE GELO' },
    BossSandworm:      { nome: 'VERME DEVORADOR',       icone: 'sandworm', marcos: [] },
    BossBalrog:        { nome: 'BALROG',                icone: 'balrog',   marcos: [{ pct: 0.30, texto: 'FÚRIA' }] },
    BossBrute:         { nome: 'BRUTAMONTES DA GUERRA', icone: 'orc',      marcos: [{ pct: 0.40, texto: 'FÚRIA' }] },
  };

  const CX = { w: 262, ic: 23, pad: 4 };
  const BX = CX.pad + CX.ic + 5;              // onde comecam nome e barras
  const BW = CX.w - BX - CX.pad;

  const cache = {};
  function icone(nome) {
    if (typeof Image !== 'function') return null;
    let im = cache[nome];
    if (!im) { im = new Image(); im.src = (nome.startsWith('pet/')?'assets/pets/'+nome.slice(4):'assets/bosses/'+nome)+'/icon.png'; cache[nome] = im; }
    return (im.complete && im.naturalWidth) ? im : null;
  }

  /* Registrada pelo proprio chefe, no lugar onde ele desenhava o nome. */
  function ancorar(chefe, x, y) {
    if (!chefe) return;
    chefe._hudAncoraX = x; chefe._hudAncoraY = y;
  }

  function ficha(chefe) {
    if (!chefe || chefe.dead || chefe.tamed) return null;
    if (chefe.type==='boss_pet') return {nome:chefe.def.bossName.toUpperCase(),icone:'pet/'+chefe.petId,marcos:[{pct:.4,texto:'FÚRIA'}]};
    const nome = chefe.constructor && chefe.constructor.name;
    return FICHAS[nome] || null;
  }

  /* Este chefe e' coberto pelo painel? Quem desenha o chefe usa isso para
     nao repetir nome e barra em cima da cabeca dele. */
  function cobre(chefe) { return !!ficha(chefe); }

  function estado(chefe) {
    if (!chefe._hud) {
      const v = chefe.maxHp > 0 ? chefe.hp / chefe.maxHp : 0;
      chefe._hud = {
        atraso: v, vidaAntes: v, brilho: 0, furia: 0, escudoAntes: 1,
        cacos: [], t: (typeof performance !== 'undefined' ? performance.now() : Date.now()),
      };
    }
    return chefe._hud;
  }

  function furiaLigada(chefe) { return !!(chefe.enraged || chefe.phase2); }

  /* O Rei Cadaver morre uma vez e volta. Enquanto phase2Triggered e' falso
     ele ainda tem essa carta na manga, e o cranio ao lado avisa. */
  function temRessurreicao(chefe) {
    return chefe.constructor && chefe.constructor.name === 'BossSkeletonKing' && !chefe.phase2Triggered;
  }

  function barra(ctx, x, y, w, h, pct, corFundo, corCheia, corTopo) {
    ctx.fillStyle = '#08070a'; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = corFundo; ctx.fillRect(x, y, w, h);
    const cheio = Math.max(0, Math.min(w, Math.round(w * pct)));
    if (cheio > 0) {
      ctx.fillStyle = corCheia; ctx.fillRect(x, y, cheio, h);
      ctx.fillStyle = corTopo; ctx.fillRect(x, y, cheio, Math.max(1, Math.floor(h * 0.28)));
    }
  }

  function desenhar(ctx, chefe) {
    const f = ficha(chefe);
    if (!ctx || !f) return false;
    const e = estado(chefe);

    const agora = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    const dt = Math.min(0.1, Math.max(0, (agora - e.t) / 1000));
    e.t = agora;

    const vida = chefe.maxHp > 0 ? Math.max(0, Math.min(1, chefe.hp / chefe.maxHp)) : 0;
    const temEscudo = Number(chefe.shieldMax) > 0;
    const escudo = temEscudo ? Math.max(0, Math.min(1, chefe.shieldHp / chefe.shieldMax)) : 0;

    // ── reacoes ──
    if (vida < e.vidaAntes - 0.0001) e.brilho = 1;          // levou dano
    if (!global.MXWorld?.cfg.motion && global.MXWorld?.cfg.particles!==false && temEscudo && e.escudoAntes > 0 && escudo <= 0) {     // escudo acabou
      for (let i = 0; i < 26; i++) {
        // x relativo ao inicio da barra: o painel anda junto com o chefe,
        // entao guardar posicao absoluta deixaria os cacos para tras.
        e.cacos.push({
          x: BW * e.escudoAntes * Math.random(),
          y: 0, vx: (Math.random() - 0.5) * 55, vy: -20 - Math.random() * 45,
          vida: 1, giro: Math.random() * Math.PI,
        });
      }
    }
    if (furiaLigada(chefe) && !e.furiaVista) { e.furiaVista = true; e.furia = 1; }
    e.vidaAntes = vida; e.escudoAntes = escudo;
    e.brilho = Math.max(0, e.brilho - dt * 3.2);
    e.furia = Math.max(0, e.furia - dt * 0.7);
    // O rastro claro persegue a vida real, mas devagar: e' ele que mostra
    // QUANTO acabou de entrar, e nao so' que entrou alguma coisa.
    if (e.atraso > vida) e.atraso = Math.max(vida, e.atraso - dt * (0.22 + (e.atraso - vida) * 1.6));
    else e.atraso = vida;

    const cfg=global.MXWorld?.cfg||{};
    const camera=global.MXCamera,temMarco=f.marcos.length>0;
    const px=camera?Math.round(320-CX.w/2):Math.round(Math.max(12,Math.min(628-CX.w,(chefe._hudAncoraX??chefe.x)-CX.w/2)));
    const py=camera?(global.innerHeight<=540?62:43):Math.round(Math.max(64,(chefe._hudAncoraY??chefe.y)-44));
    const bx=px+BX,by=py+14,bh=7,sy=by+bh+2,ix=px+CX.pad,iy=py+2;
    const fu=furiaLigada(chefe),edge=fu?'#ff7642':'#a7d3ee',focus=temEscudo&&escudo>0?'#7edfff':fu?'#ff8547':'#ff577d';
    ctx.save();ctx.imageSmoothingEnabled=false;
    function shape(x,y,points,color){
      ctx.beginPath();
      for(let i=0;i<points.length;i+=2)ctx.lineTo(x+points[i],y+points[i+1]);
      ctx.closePath();ctx.fillStyle=color;ctx.fill();
    }
    const width=CX.w;
    shape(px,py,[-8,7,0,7,0,0,12,0,16,-4,20,0,width,0,width,7,width+9,7,width,16,width,26,20,26,16,30,12,26,0,26,0,16],edge);
    shape(px,py,[1,1,width-1,1,width-1,25,1,25],'#0b1329');
    shape(px,py,[width-3,13,width+15,4,width+7,13,width-6,19],'#d7f6ff');
    shape(px,py,[width+1,15,width+5,11,width+9,15,width+5,20],focus);
    ctx.fillStyle='#19294a';ctx.fillRect(ix,iy,CX.ic,CX.ic);
    const im=icone(f.icone);
    if(im)ctx.drawImage(im,ix,iy,CX.ic,CX.ic);
    ctx.lineWidth=1;ctx.strokeStyle=edge;ctx.strokeRect(ix-.5,iy-.5,CX.ic+1,CX.ic+1);
    ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.font='bold 9px Georgia';
    ctx.fillStyle=fu?'#ffb47c':'#edfcff';
    ctx.fillText(f.nome,bx,py+10,BW-84);
    const broken=chefe._rvBroken>global.MXWorld?.elapsed;
    const tag=broken?'VULNERÁVEL':fu?'FÚRIA':temRessurreicao(chefe)?'I / II':chefe.resurrected?'II / II':temEscudo&&escudo>0?'ESCUDO':'';
    ctx.textAlign='right';ctx.font='bold 8px Arial';ctx.fillStyle=broken?'#ffd070':focus;
    ctx.fillText(tag,bx+BW-32,py+10,56);ctx.fillStyle='#fff1db';
    ctx.fillText(Math.ceil(vida*100)+'%',bx+BW,py+10);
    barra(ctx,bx,by,BW,bh,vida,'#341225',fu?'#ed4421':'#ba3167','#fb829b');
    ctx.fillStyle='#ffeef7';ctx.fillRect(bx,by,Math.round(BW*vida),1);
    if(e.atraso>vida){
      ctx.fillStyle='#ffeaaa';ctx.fillRect(bx+Math.round(BW*vida),by,Math.ceil(BW*(e.atraso-vida)),bh);
    }
    if(e.brilho>0&&cfg.flash!==false){
      ctx.globalAlpha=e.brilho*.27;ctx.fillStyle='#ffe7d1';ctx.fillRect(bx,by,Math.round(BW*vida),bh);ctx.globalAlpha=1;
    }
    if(temEscudo)barra(ctx,bx,sy,BW,4,escudo,'#101933','#398dda','#bef8ff');
    if(temMarco)for(const m of f.marcos){
      const x=bx+Math.round(BW*m.pct);
      shape(x,by,[0,-3,3,3,0,10,-3,3],vida<=m.pct?'#65353a':'#ffdc80');
    }
    if(chefe._rvGuard>0||broken){
      const y=sy+(temEscudo?6:1);
      barra(ctx,bx,y,BW,2,broken?1:chefe._rvGuard,'#382938','#daa34f','#ffdc83');
    }

    // ── cacos do escudo partido ──
    if (cfg.motion || cfg.particles===false) e.cacos.length=0;
    if (e.cacos.length) {
      for (const c of e.cacos) {
        c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 190 * dt;
        c.vida -= dt * 1.15; c.giro += dt * 5;
      }
      e.cacos = e.cacos.filter(c => c.vida > 0);
      for (const c of e.cacos) {
        ctx.globalAlpha = Math.max(0, c.vida) * 0.9;
        ctx.fillStyle = c.vida > 0.55 ? '#d6f2ff' : '#59a8d6';
        const t = 1 + Math.round(c.vida * 2);
        ctx.save(); ctx.translate(bx + c.x, sy + 2 + c.y); ctx.rotate(c.giro);
        ctx.fillRect(-t / 2, -t / 2, t, t);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    global.MXDuelFX?.hud(ctx,chefe,px+width/2,py+(temEscudo?35:30));
    ctx.restore();
    return true;
  }

  global.BossHUD = { desenhar, cobre, ancorar, FICHAS, CX };
})(typeof window !== 'undefined' ? window : globalThis);
