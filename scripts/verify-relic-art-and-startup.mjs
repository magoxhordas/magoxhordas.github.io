import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { readGameHtml } from './lib/game-html.cjs';

const root=path.resolve(import.meta.dirname,'..');
const html=readGameHtml();
const shopSource=fs.readFileSync(path.join(root,'src','shop','shop-system.js'),'utf8');
const dungeonSource=fs.readFileSync(path.join(root,'src','dungeon','dungeon-system.js'),'utf8');
const uiSource=fs.readFileSync(path.join(root,'src','ui','menu-codex-system.js'),'utf8');
const integrationSource=`${html}\n${shopSource}\n${dungeonSource}\n${uiSource}`;
const relicDir=path.join(root,'assets','codex','relics');
const relicFiles=fs.readdirSync(relicDir).filter(name=>name.endsWith('.png')).sort();

assert.equal(relicFiles.length,63,'O Códex precisa ter 63 artes de relíquia: 40 de classe, 8 universais, 8 da Dungeon e 7 anéis.');
for(const name of relicFiles){
  const data=fs.readFileSync(path.join(relicDir,name));
  assert.equal(data.toString('ascii',1,4),'PNG',`${name} não é um PNG válido.`);
  assert.equal(data.readUInt32BE(16),192,`${name} não mede 192px de largura.`);
  assert.equal(data.readUInt32BE(20),192,`${name} não mede 192px de altura.`);
  const id=name.replace(/\.png$/,'');
  const svg=path.join(root,'assets','icons','relics',id+'.svg');
  // Relíquias redesenhadas no conjunto Abismo apontam para o SVG novo.
  const linked=uiSource.includes(`${id}:'assets/codex/relics/${name}'`)||(fs.existsSync(svg)&&uiSource.includes(`${id}:'assets/icons/relics/${id}.svg'`));
  assert.ok(linked,`${name} não está ligado ao CODEX_RELIC_ART.`);
}

assert.match(html,/#settings-screen\{\s*display:none;/,'A tela de Configurações ainda pode aparecer no primeiro quadro.');
for(const [rel,n,nome] of [['icon',16,'favicon-16'],['icon',32,'favicon-32'],['icon',48,'favicon-48'],['apple-touch-icon',180,'icone-180']]){
 const arq='assets/icons/site/'+nome+'.png';
 assert(html.includes('<link rel="'+rel+'"')&&html.includes('sizes="'+n+'x'+n+'" href="'+arq),'A página precisa declarar o ícone '+arq);
 const png=fs.readFileSync(new URL('../'+arq,import.meta.url));
 assert(png.readUInt32BE(16)===n&&png.readUInt32BE(20)===n,arq+' não tem '+n+'x'+n);
}
assert.doesNotMatch(html,/id="deity-intro-art"[^>]*\ssrc=""/,'A arte divina vazia não pode requisitar a própria página como imagem.');
assert.match(html,/\.codex-art-image\s*\{[\s\S]*?object-fit:contain;/,'As artes do Códex precisam ser centralizadas sem recorte.');
assert.match(integrationSource,/artPath:CODEX_RELIC_ART\[spec\.id\]|const artPath=typeof CODEX_RELIC_ART/,'Os itens da campanha não receberam a arte de relíquia.');
assert.match(integrationSource,/item\.artPath\s*\?\s*codexArtIconHtml\(item\.artPath,84/,'A loja da campanha não usa os novos ícones.');
assert.match(integrationSource,/CODEX_RELIC_ART\[`dng_relic_\$\{item\.id\}`\]/,'O Ferreiro da Dungeon não usa os novos ícones.');
assert.match(integrationSource,/window\.DNG_RELICS=DNG_RELICS;/,'As relíquias da Dungeon não estão expostas ao Códex.');
assert.match(integrationSource,/window\.DNG_RING_TYPES=DNG_RING_TYPES;/,'Os anéis da Dungeon não estão expostos ao Códex.');

console.log(`OK: ${relicFiles.length} artes de relíquia, lojas conectadas e tela inicial sem lampejo de Configurações.`);
