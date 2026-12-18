// ═══════════════════════════════════════════════════════
// SETUP
// ═══════════════════════════════════════════════════════
const canvas = document.getElementById('canvas');
const ctx    = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
const W = 640, H = 480;

let state='menu', keys={}, raf=null;
let player, player2, enemies, projs, coins, parts, meleeAnims, firePatches;
let kills, wave, waveTimer, spawnTimer, spawnInt, lastTs;
let bgCanvas=null;
let bossSpawnedThisWave=false;
let totalCoins=0;
let campCoins=0; // saldo da pesca e dos contratos, separado do ouro da expedição
let gameMode=1;
let difficulty='medium';
const campaignClock=new FrameClock(50);
