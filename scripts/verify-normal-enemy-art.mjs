import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { readGameHtml } from './lib/game-html.cjs';

const require = createRequire(import.meta.url);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const index = readGameHtml();
const modulePath = path.join(root, 'src', 'enemies', 'normais-sprites.js');
const moduleSource = fs.readFileSync(modulePath, 'utf8');
const codexSource = fs.readFileSync(path.join(root, 'src', 'ui', 'menu-codex-system.js'), 'utf8');

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function pngDimensions(file) {
  const data = fs.readFileSync(file);
  assert(data.length >= 24, `PNG vazio ou truncado: ${path.relative(root, file)}`);
  assert(data.subarray(1, 4).toString('ascii') === 'PNG', `Assinatura PNG invalida: ${path.relative(root, file)}`);
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
}

class LoadedImage {
  complete = true;
  naturalWidth = 1;
  set src(value) { this._src = value; }
  get src() { return this._src; }
}

const window = {};
vm.runInNewContext(moduleSource, { window, Image: LoadedImage, console }, { filename: modulePath });
const api = window.InimigosNormais;
assert(api && api.DEFS, 'O modulo nao publicou window.InimigosNormais.DEFS');

const expected = {
  runner_goblin:       ['goblin',       88, 8, 12, 0],
  archer_skeleton:     ['skelarcher',   88, 8, 12, 8],
  shield_orc:          ['shieldorc',    88, 8, 12, 0],
  spitting_spider:     ['spider2',      76, 8, 12, 0],
  shroom:              ['shroom',       76, 8, 12, 0],
  corrupt_ent:         ['ent',          112, 8, 14, 0],
  hungry_wolf:         ['wolf',         112, 8, 12, 0],
  ice_zombie:          ['icezombie',    96, 8, 12, 0],
  crystal_golem:       ['crystalgolem', 96, 8, 14, 0],
  wind_specter:        ['windspecter',  96, 8, 12, 0],
  sand_worm_small:     ['sandworm2',    96, 8, 12, 9],
  cultist:             ['cultist',      96, 8, 12, 10],
  obsidian_scorpion:   ['scorpion',     96, 8, 12, 0],
  fire_imp:            ['fireimp',      96, 8, 10, 0],
  demon_knight:        ['demonknight',  96, 8, 14, 0],
  lava_bat:            ['lavabat',      96, 8, 10, 8],
  grumete:             ['grumete',      88, 8, 12, 0],
  pistoleiro:          ['pistoleiro',   88, 8, 14, 0],
  bucaneiro:           ['bucaneiro',    88, 8, 14, 8],
  caranguejo:          ['caranguejo',   72, 6, 6, 0],
};

// Tipos legados ainda criados pelos objetivos de onda. Eles reutilizam a
// arte dos inimigos principais e, por isso, nao acrescentam PNGs nem cards
// ao Codex; a verificacao separada impede que voltem ao desenho procedural.
const objectiveAliases = {
  skeleton: ['skelarcher', 88, 8, 12],
  spider:   ['spider2',    76, 8, 12],
};

assert(Object.keys(api.DEFS).length === Object.keys(expected).length + Object.keys(objectiveAliases).length,
  `Quantidade inesperada de inimigos no modulo: ${Object.keys(api.DEFS).length}`);

let checkedPngs = 0;
// Desenha a folha de novo e confere quadro a quadro: nenhum vazio, nenhum cortado na borda, nenhum repetido em sequencia.
const puppets = { ...require('./lib/piratas.cjs').seres, ...require('./lib/floresta.cjs').seres,
  ...require('./lib/castelo.cjs').seres, ...require('./lib/mata.cjs').seres, ...require('./lib/neve.cjs').seres,
  ...require('./lib/deserto.cjs').seres, ...require('./lib/vulcao.cjs').seres };
function checkSheet(type, folder, sheet) {
  const puppet = puppets[folder];
  assert(JSON.stringify(puppet.quadros) === JSON.stringify(sheet.quadros), `Desenho e jogo divergem nos quadros de ${type}`);
  for (const [state, count] of Object.entries(sheet.quadros)) for (const dir of ['south', 'side', 'north']) {
    let last = '';
    for (let i = 0; i < count; i++) {
      const frame = puppet.desenha(dir, state, i), box = frame.limites(), where = `${type} ${state} ${dir} ${i}`;
      const fim = state === 'morte' && i === count - 1;  // o espectro se desfaz por inteiro no último quadro
      assert(fim && folder === 'windspecter' || box.r > box.l + 12 && box.b > box.t + 10, `Quadro vazio: ${where}`);
      if (box.r >= 0) assert(box.l > 0 && box.t > 0 && box.r < frame.w - 1 && box.b < frame.h - 1, `Quadro cortado: ${where}`);
      const now = Buffer.from(frame.d).toString('latin1');
      assert(now !== last || (state === 'morte' && i > count - 3), `Quadro parado: ${where}`);
      last = now;
    }
  }
}
for (const [type, [folder, frameSize, walkCount, hitCount, surgeCount]] of Object.entries(expected)) {
  const def = api.DEFS[type];
  assert(def, `Definicao ausente: ${type}`);
  assert(def.pasta === folder, `Pasta incorreta para ${type}: ${def.pasta}`);
  assert(def.quadro === frameSize, `Tamanho de quadro incorreto para ${type}: ${def.quadro}`);
  assert(def.nWalk === walkCount && def.nHit === hitCount && (def.nSurge || 0) === surgeCount,
    `Contagem de quadros incorreta para ${type}`);

  const base = path.join(root, 'assets', 'enemies', folder);
  // Bicho articulado: tudo numa folha só, uma linha por animação e vista.
  const sheet = api.FOLHAS[folder];
  if (sheet) {
    const rows = Object.values(sheet.quadros), dims = pngDimensions(path.join(base, 'folha.png')), strip = pngDimensions(path.join(base, 'vivo.png'));
    assert(sheet.lado === frameSize && dims.width === Math.max(...rows) * frameSize && dims.height === rows.length * 3 * frameSize, `Folha fora do formato: ${type}`);
    assert(sheet.quadros.idle === def.nIdle && sheet.quadros.walk === walkCount && sheet.quadros.hit === hitCount && sheet.quadros.morte === def.nMorte && (sheet.quadros.surge || 0) === surgeCount, `Folha e definicao divergem: ${type}`);
    assert(def.nIdle > 1 && strip.width === strip.height * def.nIdle, `Tira do retrato fora do formato: ${type}`);
    checkSheet(type, folder, sheet);
    checkedPngs += 2;
  }
  const files = ['codex.png'];
  if (!sheet) for (const dir of ['south', 'north', 'side']) {
    files.push(`idle_${dir}.png`);
    for (let i = 0; i < walkCount; i++) files.push(`walk_${dir}_${i}.png`);
    for (let i = 0; i < hitCount; i++) files.push(`hit_${dir}_${i}.png`);
    for (let i = 0; i < surgeCount; i++) files.push(`surge_${dir}_${i}.png`);
  }

  for (const name of files) {
    const file = path.join(base, name);
    assert(fs.existsSync(file), `Asset ausente: ${path.relative(root, file)}`);
    const dims = pngDimensions(file);
    if (name !== 'codex.png') {
      assert(dims.width === frameSize && dims.height === frameSize,
        `Dimensao inesperada em ${path.relative(root, file)}: ${dims.width}x${dims.height}`);
    } else {
      assert(dims.width > 0 && dims.height > 0, `Retrato invalido: ${path.relative(root, file)}`);
      assert(codexSource.includes(`assets/enemies/${folder}/codex.png`), `Retrato nao ligado ao Codex: ${type}`);
    }
    checkedPngs++;
  }

  assert(api.suporta(type), `API nao reconhece ${type}`);
}

for (const [type, [folder, frameSize, walkCount, hitCount]] of Object.entries(objectiveAliases)) {
  const def = api.DEFS[type];
  assert(def, `Alias de objetivo ausente: ${type}`);
  assert(def.pasta === folder, `Pasta incorreta para o alias ${type}: ${def.pasta}`);
  assert(def.quadro === frameSize, `Tamanho de quadro incorreto para o alias ${type}: ${def.quadro}`);
  assert(def.nWalk === walkCount && def.nHit === hitCount,
    `Contagem de quadros incorreta para o alias ${type}`);
  assert(api.suporta(type), `API nao reconhece o alias de objetivo ${type}`);
}

const enemyScript = '<script src="src/enemies/normais-sprites.js"></script>';
const bossScript = '<script src="src/campaign/boss-system.js';
assert(index.includes(enemyScript), 'index.html nao carrega o modulo de inimigos normais');
assert(index.indexOf(enemyScript) < index.indexOf(bossScript), 'Modulo de inimigos deve carregar antes do boss-system');
assert(index.includes('const I=window.InimigosNormais') && index.includes('I.desenhar(ctx,this.type'),
  'Renderizador principal nao usa a arte real dos inimigos');
assert(index.includes('window.statsInimigo=statsInimigo'), 'Stats compartilhados entre jogo e Codex nao foram publicados');

console.log(`OK: ${Object.keys(expected).length} inimigos normais, ${Object.keys(objectiveAliases).length} aliases de objetivo, ${checkedPngs} PNGs, animacoes e retratos do Codex validados.`);
