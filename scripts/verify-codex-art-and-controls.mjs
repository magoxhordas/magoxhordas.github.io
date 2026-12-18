import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { readGameHtml } from './lib/game-html.cjs';

const root=path.resolve(import.meta.dirname,'..');
const html=readGameHtml();
const uiSource=fs.readFileSync(path.join(root,'src','ui','menu-codex-system.js'),'utf8');
const pageSource=`${html}\n${uiSource}`;

const catalog={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'src/blessings/blessing-data.js'),'utf8'),catalog);
const deityIds=catalog.window.MagoBlessingData.DEITIES.map(d=>d.id);
assert(deityIds.length===15,'Faltam patronos');
const dungeonIds=[
  'dungeon_exploration','dungeon_enemies','dungeon_bosses',
  'dungeon_equipment','dungeon_shadows','dungeon_crafting',
  'dungeon_chests','dungeon_stairs','dungeon_shops',
  'dungeon_relics','dungeon_minimap'
];

function assert(condition,message){
  if(!condition)throw new Error(message);
}

function verifyPng(relativePath,w=320,h=320){
  const fullPath=path.join(root,relativePath);
  assert(fs.existsSync(fullPath),`Asset ausente: ${relativePath}`);
  const data=fs.readFileSync(fullPath);
  assert(data.length>(w===320?10_000:1500),`Asset parece vazio: ${relativePath}`);
  assert(data.toString('ascii',1,4)==='PNG',`Asset não é PNG: ${relativePath}`);
  assert(data.readUInt32BE(16)===w&&data.readUInt32BE(20)===h,
    `Asset precisa medir ${w}x${h}: ${relativePath}`);
}

for(const id of deityIds){
  const p=catalog.window.MagoBlessingData.DEITIES.find(d=>d.id===id);
  verifyPng(p.image,160,190);
  verifyPng(p.image.replace('.png','-poses.png'),160,190*12);
  assert(uiSource.includes('artPath:patron.image'),'Patrono sem retrato no Códex');
}
for(const id of dungeonIds){
  const relativePath=`assets/codex/dungeons/${id}.png`;
  verifyPng(relativePath);
  assert(uiSource.includes(`dungeonIcon('${id}'`),`Masmorra não ligada ao Códex: ${id}`);
}

assert(uiSource.includes('function codexArtIconHtml('),'Helper dos ícones do Códex ausente');
assert(html.includes('.codex-art-medallion {'),'Círculo manual do Códex ausente');
assert(html.includes('border-radius:50%;'),'Círculo manual não está perfeitamente redondo');
assert(uiSource.includes('const godIcon=collDeityArtIcon(deity.id);'),
  'As divindades ainda não usam os novos ícones');
assert(uiSource.includes("return patron?{artPath:patron.image,color:patron.color}"),
  'Os assets das divindades não são convertidos para o formato visual do Códex');
assert(uiSource.includes("d.classList.add('codex-art-card')"),
  'Cartões do Códex não reconhecem os novos ícones');
assert(html.includes('grid-template-rows:58px 40px 16px 20px;'),
  'Cards de armas e itens do Codex nao usam trilhos fixos');
assert(html.includes('.coll-card.weapon-art-card .coll-card-name,')&&
  html.includes('min-height:40px;'),
  'Nomes do Codex ainda podem deslocar os icones quando quebram linha');
assert(html.includes('.coll-card.codex-art-card .coll-card-icon-wrap {')&&
  html.includes('align-self:start;'),
  'Icones das masmorras nao estao ancorados na mesma altura');

const movementFn=html.match(/function normalizeCampaignMovementVector\(dx,dy\)\{[\s\S]*?\n\}/)?.[0];
assert(movementFn,'Normalizador do movimento da campanha ausente');
const sandbox={};
vm.runInNewContext(`${movementFn}; this.normalizeCampaignMovementVector=normalizeCampaignMovementVector;`,sandbox);

const horizontal=sandbox.normalizeCampaignMovementVector(2,0);
const vertical=sandbox.normalizeCampaignMovementVector(0,-2);
const diagonal=sandbox.normalizeCampaignMovementVector(2,2);
const normal=sandbox.normalizeCampaignMovementVector(1,0);
assert(Math.abs(horizontal.dx-1)<1e-9&&horizontal.dy===0,
  'WASD + setas ainda duplica a velocidade horizontal');
assert(vertical.dx===0&&Math.abs(vertical.dy+1)<1e-9,
  'WASD + setas ainda duplica a velocidade vertical');
assert(Math.abs(Math.hypot(diagonal.dx,diagonal.dy)-1)<1e-9,
  'Movimento diagonal não foi normalizado');
assert(normal.dx===1&&normal.dy===0,'Movimento simples foi alterado');

/* O movimento e o dash continuam normalizados, mas com semanticas
   diferentes desde o analogico: movimento LIMITA o teto em 1 (meio curso do
   polegar = meia velocidade) e o dash forca magnitude 1 (dash curto seria
   imprevisivel). Por isso sao duas funcoes, nao duas chamadas da mesma. */
const movimentoNormalizado=html.match(/\(\{dx,dy\}=normalizeCampaignMovementVector\(dx,dy\)\);/g)||[];
assert(movimentoNormalizado.length===1,
  `Esperada 1 normalizacao de movimento, encontradas ${movimentoNormalizado.length}`);
const dashNormalizado=html.match(/\(\{dx,dy\}=normalizeDashDirection\(dx,dy\)\);/g)||[];
assert(dashNormalizado.length===1,
  `Esperada 1 normalizacao de dash, encontradas ${dashNormalizado.length}`);
assert(html.includes('function normalizeDashDirection(dx,dy){'),'normalizeDashDirection ausente');

console.log(`OK: ${deityIds.length} divindades, ${dungeonIds.length} masmorras e movimento combinado limitado à velocidade normal.`);
