/* ═══════════════════════════════════════════════════════════════════
   INIMIGOS NORMAIS — arte real, vinda de assets/enemies/.
   Script classico (o jogo tambem abre por file://).

   Todos sao bonecos articulados: uma folha por bicho, com parado,
   andando, golpe e morte em tres vistas. O perfil ('side') olha para a ESQUERDA — a convencao do jogo,
   que espelha quando dir==='right'.
   ═══════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const BASE = 'assets/enemies/';
  // O quadro da caminhada anda pela DISTANCIA percorrida, e nao pelo
  // relogio: assim o passo casa com a velocidade de cada um, que vao de
  // 20 a 109 px/s. Com ritmo fixo o pe deslizava nos lentos.
  const PX_POR_QUADRO = 7;
  const WALK_MS = 110;      // guardado para quem quiser ritmo por tempo

  /* Bichos articulados: um PNG por inimigo (scripts/build-bonecos.cjs). Cada
     linha da folha e' uma animacao numa vista, na ordem south/north/side. */
  const PASSOS = { idle: 6, walk: 8, hit: 12, morte: 8 };
  const FOLHAS = {
    grumete:    { lado: 88, quadros: PASSOS },
    pistoleiro: { lado: 88, quadros: { idle: 6, walk: 8, hit: 14, morte: 8 } },
    bucaneiro:  { lado: 88, quadros: { idle: 6, walk: 8, hit: 14, surge: 8, sem_idle: 6, sem_walk: 8, morte: 8 } },
    caranguejo: { lado: 104, quadros: { idle: 6, walk: 6, hit: 6, morte: 10 } },
    spider2:    { lado: 76, quadros: PASSOS },
    shroom:     { lado: 76, quadros: { idle: 8, walk: 8, hit: 12, morte: 8 } },
    goblin:     { lado: 88, quadros: PASSOS },
    skelarcher: { lado: 88, quadros: { idle: 6, walk: 8, hit: 12, surge: 8, morte: 8 } },
    shieldorc:  { lado: 88, quadros: PASSOS },
    ent:        { lado: 112, quadros: { idle: 6, walk: 8, hit: 14, morte: 8 } },
    wolf:       { lado: 112, quadros: PASSOS },
    icezombie:  { lado: 96, quadros: PASSOS },
    crystalgolem: { lado: 96, quadros: { idle: 6, walk: 8, hit: 14, morte: 8 } },
    windspecter: { lado: 96, quadros: { idle: 8, walk: 8, hit: 12, morte: 8 } },
    sandworm2:  { lado: 96, quadros: { idle: 8, walk: 8, hit: 12, surge: 9, afunda: 8, morte: 8 } },
    cultist:    { lado: 96, quadros: { idle: 6, walk: 8, hit: 12, surge: 10, morte: 8 } },
    scorpion:   { lado: 96, quadros: PASSOS },
    fireimp:    { lado: 96, quadros: { idle: 6, walk: 8, hit: 10, morte: 8 } },
    demonknight: { lado: 96, quadros: { idle: 6, walk: 8, hit: 14, morte: 8 } },
    lavabat:    { lado: 96, quadros: { idle: 6, walk: 8, hit: 10, surge: 8, morte: 8 } },
    minotauro:  { lado: 120, quadros: { idle: 8, walk: 8, hit: 14, surge: 12, morte: 10 } },
    carpideira: { lado: 120, quadros: { idle: 8, walk: 8, hit: 12, surge: 8, morte: 10 } },
    argos:      { lado: 120, quadros: { idle: 8, walk: 8, hit: 14, morte: 10 } },
    hoplita:    { lado: 120, quadros: { idle: 8, walk: 8, hit: 12, surge: 10, morte: 10 } },
  };

  /* tipo do jogo -> pasta, escala e formato da arte.
     passo: quantos px de mundo valem um quadro da caminhada (o normal e' 7). */
  const DEFS = {
    // Todos vem de scripts/build-bonecos.cjs.
    // A escala segue a ALTURA do corpo em relacao ao raio de colisao; asa, lanca
    // e cauda enganam quem mede pela largura.
    // ── primeira fase ──
    runner_goblin:    { pasta: 'goblin',       escala: 1.25, quadro: 88, pe: 70, nIdle: 6, nWalk: 8, nHit: 12, nMorte: 8, passo: 4, escBase: 0.90 },
    archer_skeleton:  { pasta: 'skelarcher',   escala: 1.10, quadro: 88, pe: 70, nIdle: 6, nWalk: 8, nHit: 12, nSurge: 8, nMorte: 8, passo: 3.3, escBase: 0.95 },
    shield_orc:       { pasta: 'shieldorc',    escala: 1.16, quadro: 88, pe: 70, nIdle: 6, nWalk: 8, nHit: 12, nMorte: 8, passo: 3.4, escBase: 1.20 },
    // ── segunda fase ──
    spitting_spider:  { pasta: 'spider2',      escala: 1.12, quadro: 76, pe: 56, nIdle: 6, nWalk: 8, nHit: 12, nMorte: 8, passo: 3, escBase: 0.90 },
    shroom:           { pasta: 'shroom',       escala: 1.20, quadro: 76, pe: 56, nIdle: 8, nWalk: 8, nHit: 12, nMorte: 8, passo: 2.6, escBase: 1.05 },
    corrupt_ent:      { pasta: 'ent',          escala: 1.06, quadro: 112, pe: 90, nIdle: 6, nWalk: 8, nHit: 14, nMorte: 8, passo: 2.8, escBase: 1.40 },
    hungry_wolf:      { pasta: 'wolf',         escala: 1.24, quadro: 112, pe: 90, nIdle: 6, nWalk: 8, nHit: 12, nMorte: 8, passo: 6, escBase: 1.00 },
    // ── terceira fase ──
    ice_zombie:       { pasta: 'icezombie',    escala: 1.22, quadro: 96, pe: 78, nIdle: 6, nWalk: 8, nHit: 12, nMorte: 8, passo: 3.2, escBase: 1.00 },
    crystal_golem:    { pasta: 'crystalgolem', escala: 1.14, quadro: 96, pe: 78, nIdle: 6, nWalk: 8, nHit: 14, nMorte: 8, passo: 3.2, escBase: 1.50 },
    wind_specter:     { pasta: 'windspecter',  escala: 1.00, quadro: 96, pe: 78, nIdle: 8, nWalk: 8, nHit: 12, nMorte: 8, passo: 8, escBase: 0.95 },
    // ── quarta fase ──
    // O 'walk' do verme e' a corcova que viaja por baixo da areia.
    sand_worm_small:  { pasta: 'sandworm2',    escala: 1.30, quadro: 96, pe: 76, nIdle: 8, nWalk: 8, nHit: 12, nSurge: 9, nMorte: 8, passo: 7, escBase: 1.10 },
    cultist:          { pasta: 'cultist',      escala: 1.10, quadro: 96, pe: 76, nIdle: 6, nWalk: 8, nHit: 12, nSurge: 10, nMorte: 8, passo: 3.1, escBase: 0.95 },
    obsidian_scorpion:{ pasta: 'scorpion',     escala: 1.10, quadro: 96, pe: 76, nIdle: 6, nWalk: 8, nHit: 12, nMorte: 8, passo: 4, escBase: 1.10 },
    // ── quinta fase ──
    fire_imp:         { pasta: 'fireimp',      escala: 0.95, quadro: 96, pe: 76, nIdle: 6, nWalk: 8, nHit: 10, nMorte: 8, passo: 9, escBase: 0.90 },
    demon_knight:     { pasta: 'demonknight',  escala: 1.14, quadro: 96, pe: 76, nIdle: 6, nWalk: 8, nHit: 14, nMorte: 8, passo: 4, escBase: 1.30 },
    lava_bat:         { pasta: 'lavabat',      escala: 0.95, quadro: 96, pe: 76, nIdle: 6, nWalk: 8, nHit: 10, nSurge: 8, nMorte: 8, passo: 10, escBase: 0.90 },
    // ── sexta fase, o navio ──
    grumete:          { pasta: 'grumete',      escala: 1.15, quadro: 88, pe: 72, nIdle: 6, nWalk: 8, nHit: 12, nMorte: 8, passo: 5, escBase: 1.00 },
    pistoleiro:       { pasta: 'pistoleiro',   escala: 1.12, quadro: 88, pe: 72, nIdle: 6, nWalk: 8, nHit: 14, nMorte: 8, passo: 4, escBase: 1.00 },
    bucaneiro:        { pasta: 'bucaneiro',    escala: 1.30, quadro: 88, pe: 72, nIdle: 6, nWalk: 8, nHit: 14, nSurge: 8, nMorte: 8, passo: 3.8, escBase: 1.20 },
    caranguejo:       { pasta: 'caranguejo',   escala: 1.55, quadro: 104, pe: 84, nIdle: 6, nWalk: 6, nHit: 6, nMorte: 10, escBase: 1.40 },
    // ── sétima fase, a arena ──
    minotauro:        { pasta: 'minotauro',    escala: 1.12, quadro: 120, pe: 97, nIdle: 8, nWalk: 8, nHit: 14, nSurge: 12, nMorte: 10, passo: 5, escBase: 1.40 },
    carpideira:       { pasta: 'carpideira',   escala: 1.12, quadro: 120, pe: 97, nIdle: 8, nWalk: 8, nHit: 12, nSurge: 8, nMorte: 10, passo: 7, escBase: 1.00 },
    argos:            { pasta: 'argos',        escala: 1.06, quadro: 120, pe: 97, nIdle: 8, nWalk: 8, nHit: 14, nMorte: 10, passo: 6, escBase: 1.00 },
    hoplita:          { pasta: 'hoplita',      escala: 1.10, quadro: 120, pe: 97, nIdle: 8, nWalk: 8, nHit: 12, nSurge: 10, nMorte: 10, passo: 4.6, escBase: 1.10 },
    // ── tipos ANTIGOS, ainda usados pelos objetivos de onda ──
    // O Altar de Ossos gera 'skeleton' e o Ninho gera 'spider'. Reaproveitam a
    // arte dos primos: o esqueleto crava a flecha com a mao e a aranha morde.
    skeleton:         { pasta: 'skelarcher',   escala: 1.10, quadro: 88, pe: 70, nIdle: 6, nWalk: 8, nHit: 12, nSurge: 8, nMorte: 8, passo: 3.3, escBase: 0.95 },
    spider:           { pasta: 'spider2',      escala: 1.03, quadro: 76, pe: 56, nIdle: 6, nWalk: 8, nHit: 12, nMorte: 8, passo: 3, escBase: 0.85, contato: true },
  };

  /* Duracao da animacao de golpe, em ms, para quem ainda conta pelo relogio
     (aranha, cogumelo e piratas). Os outros escolhem o quadro pela fase do
     golpe, em src/enemies/bestiario.js. */
  const DUR_GOLPE = {
    spitting_spider: 620, shroom: 560, spider: 620,
    grumete: 780, pistoleiro: 1400, bucaneiro: 1100, caranguejo: 1400,
  };

  const cache = {};
  function img(caminho) {
    let im = cache[caminho];
    if (!im) {
      im = new Image(); im.src = BASE + caminho + '.png'; cache[caminho] = im;
      // Abre a folha fora do desenho: aberta no primeiro quadro ela dava uma engasgada quando o bicho surgia.
      const q = im, fim = () => { q._abrindo = false; };
      if (q.decode) { q._abrindo = true; q.decode().then(fim, fim); }
    }
    return (!im._abrindo && im.complete && im.naturalWidth) ? im : null;
  }

  function mod(n, m) { return ((n % m) + m) % m; }

  /* Recorta da folha o quadro pedido, uma vez so'. */
  const VISTAS = { south: 0, north: 1, side: 2 }, recortes = {};
  function daFolha(pasta, estado, d, i) {
    const f = FOLHAS[pasta], n = f.quadros[estado];
    const c = estado === 'hit' || estado === 'surge' || estado === 'morte' ? Math.min(n - 1, Math.max(0, i)) : mod(i, n);
    const chave = pasta + estado + d + c;
    if (recortes[chave]) return recortes[chave];
    const im = img(pasta + '/folha');
    if (!im || typeof document === 'undefined') return im;
    const t = document.createElement('canvas'), linha = Object.keys(f.quadros).indexOf(estado) * 3 + VISTAS[d];
    t.width = t.height = f.lado;
    t.getContext('2d').drawImage(im, c * f.lado, linha * f.lado, f.lado, f.lado, 0, 0, f.lado, f.lado);
    return (recortes[chave] = t);
  }

  /* Aquece as folhas uma de cada vez, com folga entre elas. A primeira vez que
     uma folha e' usada custa caro, e quatro bichos novos juntos somavam tudo num quadro so'. */
  const quentes = new Set();
  const DA_ARENA = { ship: ['grumete', 'pistoleiro', 'bucaneiro', 'caranguejo'], greece: ['hoplita', 'carpideira', 'argos', 'minotauro'] };
  function aquecer(arena) {
    const tipos = DA_ARENA[arena] || [];
    if (typeof document === 'undefined' || typeof setTimeout !== 'function') return;
    const fila = tipos.filter(p => FOLHAS[p] && !quentes.has(p));
    let espera = 0, gota = null;
    for (const p of fila) { quentes.add(p); img(p + '/folha'); }
    (function uma() {
      const p = fila[0];
      if (!p) return;
      if (img(p + '/folha')) {
        const q = daFolha(p, 'idle', 'south', 0);
        gota = gota || Object.assign(document.createElement('canvas'), { width: 1, height: 1 });
        gota.getContext('2d').drawImage(q, 0, 0, 1, 1);
        fila.shift(); espera = 0;
      } else if (++espera > 80) { quentes.delete(p); fila.shift(); espera = 0; }
      setTimeout(uma, 110);
    })();
  }

  function normDir(dir) {
    if (dir === 'up' || dir === 'north') return 'north';
    if (dir === 'left' || dir === 'right' || dir === 'side') return 'side';
    return 'south';
  }

  function suporta(tipo) { return !!DEFS[tipo]; }
  function duracaoGolpe(tipo) { return DUR_GOLPE[tipo] || 520; }

  /* estado: 'idle' | 'walk' | 'hit' | 'surge' | 'morte' (e 'sem_*': o bucaneiro sem barril) */
  function quadro(tipo, estado, dir, idx) {
    const def = DEFS[tipo];
    if (!def) return null;
    const d = normDir(dir);
    const i = idx | 0;
    if (estado === 'hit' && !def.nHit) estado = 'walk';       // sem arte de golpe
    if (estado === 'surge' && !def.nSurge) estado = 'hit';    // sem arte de emergir
    return daFolha(def.pasta, FOLHAS[def.pasta].quadros[estado] ? estado : 'idle', d, i);
  }

  /* Devolve o indice do quadro de golpe para um contador que corre de
     `dur` ate zero. Sem isso cada chamador refazia a mesma conta. */
  function quadroGolpe(tipo, restanteMs, estado) {
    const def = DEFS[tipo];
    if (!def) return 0;
    const n = (estado === 'surge' && def.nSurge) ? def.nSurge : def.nHit;
    if (!n) return 0;
    const dur = duracaoGolpe(tipo);
    return Math.min(n - 1, Math.max(0, Math.floor((1 - restanteMs / dur) * n)));
  }

  /* Desenha ancorado pelo PE em (x, pesY). Devolve false se a arte ainda
     nao carregou, para quem chama usar o sprite antigo. */
  /* escalaJogo e' o this.scale da instancia. O Golem de Cristal se parte em
     minis com scale 0.75, e sem isso eles sairiam do tamanho normal. */
  function desenhar(ctx2, tipo, x, pesY, dir, estado, idx, flip, escalaJogo) {
    const def = DEFS[tipo];
    if (!def) return false;
    const im = quadro(tipo, estado, dir, idx);
    if (!im) return false;
    const rel = (def.escBase && Number.isFinite(escalaJogo) && escalaJogo > 0)
      ? escalaJogo / def.escBase : 1;
    const lado = Math.round(def.quadro * def.escala * rel);
    const dx = Math.round(x - lado / 2);
    const dy = Math.round(pesY - def.pe * def.escala * rel);
    ctx2.save();
    ctx2.imageSmoothingEnabled = false;
    if (flip) { ctx2.translate(dx + lado, dy); ctx2.scale(-1, 1); ctx2.drawImage(im, 0, 0, lado, lado); }
    else ctx2.drawImage(im, dx, dy, lado, lado);
    ctx2.restore();
    return true;
  }

  /* Tinge exatamente o quadro que acabou de ser desenhado. O source-atop
     conserva a silhueta e o canvas auxiliar evita criar uma imagem por
     inimigo a cada quadro. */
  let aux = null, auxCtx = null;
  function tingir(ctx2, p, cor, forca) {
    if (!p || typeof document === 'undefined') return false;
    const def = DEFS[p.tipo];
    if (!def) return false;
    const im = quadro(p.tipo, p.estado, p.dir, p.idx);
    if (!im) return false;
    const rel = (def.escBase && Number.isFinite(p.escala) && p.escala > 0) ? p.escala / def.escBase : 1;
    const lado = Math.round(def.quadro * def.escala * rel);
    if (!(lado > 0)) return false;
    if (!aux) { aux = document.createElement('canvas'); auxCtx = aux.getContext('2d'); }
    if (aux.width !== lado || aux.height !== lado) { aux.width = lado; aux.height = lado; }
    auxCtx.clearRect(0, 0, lado, lado);
    auxCtx.imageSmoothingEnabled = false;
    auxCtx.globalCompositeOperation = 'source-over';
    auxCtx.drawImage(im, 0, 0, lado, lado);
    auxCtx.globalCompositeOperation = 'source-atop';
    auxCtx.fillStyle = cor;
    auxCtx.fillRect(0, 0, lado, lado);
    auxCtx.globalCompositeOperation = 'source-over';
    const dx = Math.round(p.x - lado / 2);
    const dy = Math.round(p.pesY - def.pe * def.escala * rel);
    ctx2.save();
    ctx2.globalAlpha = forca;
    ctx2.imageSmoothingEnabled = false;
    if (p.flip) { ctx2.translate(dx + lado, dy); ctx2.scale(-1, 1); ctx2.drawImage(aux, 0, 0); }
    else ctx2.drawImage(aux, dx, dy);
    ctx2.restore();
    return true;
  }

  (function precarregar() {
    for (const pasta in FOLHAS) img(pasta + '/folha');
  })();

  /* Bate de perto e tem arte para isso? Quem chama usa para decidir se
     dispara a animacao ao encostar, em vez de manter uma lista de tipos. */
  function golpeDeContato(tipo) { const d = DEFS[tipo]; return !!(d && d.contato && d.nHit); }

  /* Quanto o desenho ocupa em volta do centro do corpo, para os efeitos nao
     cortarem o sabre, o clarao do tiro nem as pernas da aranha. */
  function caixa(tipo, raio, escalaJogo) {
    const def = DEFS[tipo];
    if (!def) return null;
    const k = def.escala * (escalaJogo > 0 ? escalaJogo / def.escBase : 1);
    return { lado: def.quadro / 2 * k + 4, cima: def.pe * k - raio + 4, baixo: raio + (def.quadro - def.pe) * k, pe: raio };
  }

  const API = {
    desenhar, tingir, quadro, quadroGolpe, aquecer, suporta, duracaoGolpe, golpeDeContato, caixa, DEFS, FOLHAS, DUR_GOLPE,
    WALK_MS, PX_POR_QUADRO,
    pronto() { return !!img('goblin/folha'); },
  };

  global.InimigosNormais = API;
  // Nome antigo, de quando o modulo cobria so' a primeira fase.
  global.InimigosFase1 = API;
})(typeof window !== 'undefined' ? window : globalThis);
