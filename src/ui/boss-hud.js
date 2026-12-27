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
    BossSandworm:      { nome: 'VERME DEVORADOR',       icone: 'sandworm', marcos: [{ pct: 0.50, texto: 'FÚRIA' }] },
    BossBalrog:        { nome: 'BALROG',                icone: 'balrog',   marcos: [{ pct: 0.30, texto: 'FÚRIA' }] },
    BossWhiteWolf:     { nome: 'LOBO BRANCO',           icone: 'whitewolf', marcos: [{ pct: 0.50, texto: 'FERA' }] },
    BossDuneBreaker:   { nome: 'QUEBRA-DUNAS',          icone: 'dunebreaker', marcos: [{ pct: 0.50, texto: 'TEMPESTADE' }] },
    BossBorralho:      { nome: 'BORRALHO',              icone: 'borralho', marcos: [{ pct: 0.50, texto: 'FOGO AZUL' }] },
    BossKraken:        { nome: 'KRAKEN DO PORÃO',       icone: 'kraken',   marcos: [{ pct: 0.50, texto: 'FÚRIA' }] },
    BossHydra:         { nome: 'HIDRA DOS AFOGADOS',    icone: 'hydra',    marcos: [{ pct: 0.50, texto: 'FÚRIA' }] },
    BossChimera:       { nome: 'QUIMERA',               icone: 'chimera',  marcos: [{ pct: 0.50, texto: 'FÚRIA' }] },
    BossMedusa:        { nome: 'MEDUSA',                icone: 'medusa',   marcos: [{ pct: 0.50, texto: 'SEM MÁSCARA' }] },
    BossBrute:         { nome: 'BRUTAMONTES DA GUERRA', icone: 'orc',      marcos: [{ pct: 0.40, texto: 'FÚRIA' }] },
  };

  const CACADORA = { nome: 'ARANHA CAÇADORA', icone: 'huntress', marcos: [{ pct: 0.50, texto: 'FÚRIA' }] };

  // Painel em pixel art (vigil-canvas.js): moldura de 4 px, retrato num
  // espaço de 30 px e a barra ao lado. Medidas em pixels lógicos do jogo.
  const CX = { w: 252, ic: 22, pad: 4 };
  const BX = 40;                              // onde comecam nome e barras
  const BW = CX.w - BX - 6;

  const cache = {};
  function icone(nome) {
    if (typeof Image !== 'function') return null;
    let im = cache[nome];
    if (!im) { im = new Image(); im.src = nome.startsWith('arte:')?nome.slice(5):(nome.startsWith('pet/')?'assets/pets/'+nome.slice(4):'assets/bosses/'+nome)+'/icon.png'; cache[nome] = im; }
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
    // A Caçadora é um objetivo, não uma classe de chefe: na onda 9 e no duelo ela usa o mesmo painel.
    if (chefe.kind==='hunter_spider') return CACADORA;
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

  function furiaLigada(chefe) { return !!(chefe.enraged || chefe.phase2 || chefe.fury); }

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
    const VC=global.VigilCanvas;if(!VC)return false;
    const temMarco=f.marcos.length>0,fu=furiaLigada(chefe);
    const broken=chefe._rvBroken>global.MXWorld?.elapsed;
    const guarda=chefe._rvGuard>0||broken;
    const W=CX.w,PH=38+(temEscudo?5:0)+(guarda?4:0);
    // k (vigil.js): no celular cada pixel do painel vale 2 do jogo, para o nome não ficar com 6 px.
    const k=VC.k||1;
    const px=global.MXCamera?Math.round((global.MXView?.w||640)/k/2-W/2):Math.round(Math.max(12,Math.min(628-W,(chefe._hudAncoraX??chefe.x)-W/2)));
    const py=global.MXCamera?4:Math.round(Math.max(64,(chefe._hudAncoraY??chefe.y)-44));
    const bx=px+BX,by=py+17,bh=9,sy=by+bh+1;
    // Onde o painel ficou, em pixels lógicos: o mini-mapa do celular sai da frente quando os dois se cruzam.
    VC.boss={x0:(px-5)*k,x1:(px+W+5)*k,y1:(py+PH)*k,at:agora};
    ctx.save();ctx.imageSmoothingEnabled=false;if(k!==1)ctx.scale(k,k);
    const kind=broken?'gold':fu?'fury':'panel',kc=VC.KIT[kind];
    // Enfeite nas pontas: losango de 7 px na cor do aro.
    for(const ox of [px-5,px+W-2]){
      const cy=py+Math.round(PH/2)-3;
      [1,3,5,7,5,3,1].forEach((n,i)=>{ctx.fillStyle='#03060c';ctx.fillRect(ox+3-Math.floor(n/2)-1,cy+i,n+2,1)});
      [1,3,5,3,1].forEach((n,i)=>{ctx.fillStyle=i<2?kc.l:kc.b;ctx.fillRect(ox+3-Math.floor(n/2),cy+1+i,n,1)});
    }
    VC.frame(ctx,px,py,W,PH,kind);
    VC.frame(ctx,px+4,py+4,30,30,'slot');
    const im=icone(f.icone);
    if(im)ctx.drawImage(im,px+8,py+8,CX.ic,CX.ic);
    VC.text(ctx,f.nome,bx,py+13,fu?'#ffcf9c':'#eaf6ff');
    const tag=broken?'VULNERÁVEL':fu?'FÚRIA':temRessurreicao(chefe)?'I / II':chefe.resurrected?'II / II':temEscudo&&escudo>0?'ESCUDO':'';
    const pctW=VC.text(ctx,Math.ceil(vida*100)+'%',px+W-6,py+13,'#fbe7a6',8,'right');
    if(tag)VC.text(ctx,tag,px+W-12-pctW,py+13,broken?'#fbe7a6':fu?'#ffb47c':temEscudo&&escudo>0?'#9bd7ef':'#cf4a62',8,'right');
    const cheio=VC.bar(ctx,bx,by,BW,bh,vida,fu?VC.COLORS.fury:VC.COLORS.hp);
    if(e.atraso>vida){
      const ini=Math.round((BW-2)*vida),fim=Math.round((BW-2)*e.atraso);
      ctx.fillStyle='#fff0c8';ctx.fillRect(bx+1+ini,by+1,Math.max(1,fim-ini),bh-2);
    }
    if(e.brilho>0&&cfg.flash!==false){
      ctx.globalAlpha=e.brilho*.35;ctx.fillStyle='#ffffff';ctx.fillRect(bx+1,by+1,cheio,bh-2);ctx.globalAlpha=1;
    }
    if(temMarco)for(const m of f.marcos){
      const x=bx+1+Math.round((BW-2)*m.pct),c=vida<=m.pct?'#65353a':'#fbe7a6';
      ctx.fillStyle='#03060c';ctx.fillRect(x-2,by-3,5,3);ctx.fillRect(x-1,by-4,3,1);ctx.fillRect(x-1,by,3,bh);
      ctx.fillStyle=c;ctx.fillRect(x-1,by-3,3,2);ctx.fillRect(x,by-1,1,bh);
    }
    let ny=sy;
    if(temEscudo){VC.bar(ctx,bx,ny,BW,4,escudo,VC.COLORS.shield);ny+=5}
    if(guarda)VC.bar(ctx,bx,ny,BW,3,broken?1:chefe._rvGuard,VC.COLORS.guard);
    const width=W;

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

    global.MXDuelFX?.hud(ctx,chefe,px+width/2,py+PH+2);
    ctx.restore();
    return true;
  }

  global.BossHUD = { desenhar, cobre, ancorar, FICHAS, CX };
})(typeof window !== 'undefined' ? window : globalThis);
