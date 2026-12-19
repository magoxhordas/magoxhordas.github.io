// ═══════════════════════════════════════════════════════
// SETUP
// ═══════════════════════════════════════════════════════
const canvas = document.getElementById('canvas');
// É let porque body-fx.js troca o destino por uma camada enquanto desenha só o corpo.
let ctx    = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
// Tamanho da janela lógica. Quem muda é responsive-canvas.js, quando o navegador muda de tamanho.
let W = 640, H = 480;

let state='menu', raf=null;
// O InputManager guarda uma referência a este objeto (campaign-input.js) e é nele que
// teclado e toque gravam. É const de propósito: trocar por outro objeto deixava o jogo
// lendo um estado que ninguém mais atualizava, e o herói parava para sempre.
// Para soltar as teclas, use InputManager.releaseAll().
const keys={};
let player, player2, enemies, projs, coins, parts, meleeAnims, firePatches;
let kills, wave, waveTimer, spawnTimer, spawnInt, lastTs;
let bgCanvas=null;
let bossSpawnedThisWave=false;
let totalCoins=0;
let campCoins=0; // saldo da pesca e dos contratos, separado do ouro da expedição
let gameMode=1;
let difficulty='medium';
const campaignClock=new FrameClock(50);
