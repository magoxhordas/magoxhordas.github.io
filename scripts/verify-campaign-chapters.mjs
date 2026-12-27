import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import { readGameHtml } from './lib/game-html.cjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const html=readGameHtml();
const audio=readFileSync(path.join(root,'src','core','audio-system.js'),'utf8');
const chapterData=readFileSync(path.join(root,'src','campaign','chapter-data.js'),'utf8');
const campaignSystem=readFileSync(path.join(root,'src','campaign','campaign-system.js'),'utf8');
const campaignSource=[html,chapterData,campaignSystem].join('\n');

const css=readFileSync(path.join(root,'src/campaign/chapter-stage.css'),'utf8');
const stage=readFileSync(path.join(root,'src/campaign/chapter-stage.js'),'utf8');
const window={};
runInNewContext(chapterData,{window});
const {CAMPAIGN_CHAPTERS:chapters}=window.MagoCampaignChapterData;
assert.deepEqual(Object.keys(chapters),['1','6','11','16','21','26','31']);
assert.ok(html.includes('src/campaign/chapter-stage.css')&&html.includes('src/campaign/chapter-stage.js'));
assert.match(css,/animation:cross-fade 6s linear both/);
assert.match(css,/animation:cross-open 1\.8s ease-out both/);
assert.match(campaignSource,/const CAMPAIGN_CHAPTER_DURATION=6000;/,'A abertura deve durar exatamente 6 segundos.');
assert.match(css,/0%\{opacity:0\} 13\.333%\{opacity:1\} 86\.667%\{opacity:1\} 100%\{opacity:0\}/,'O fade deve usar 0,8s de entrada e 0,8s de saída.');
assert.match(css,/cross-open\{0%,44\.44%\{opacity:0;[^}]+\}100%\{opacity:1;/,'O título deve ser revelado entre 0,8s e 1,8s.');
assert.match(html,/state==='playing'&&maybeStartCampaignChapter\(wave\)/,'O loop deve interceptar o início do combate para exibir o capítulo.');
assert.match(campaignSource,/state==='chapter'/,'O estado de capítulo deve pausar o loop da campanha.');
assert.match(html,/body\.campaign-chapter-active #ui-top/,'A HUD superior deve ser ocultada durante o capítulo.');
assert.match(html,/body\.campaign-chapter-active #hud-bottom/,'A HUD inferior deve ser ocultada durante o capítulo.');
assert.match(html,/body\.campaign-chapter-active #mobile-controls/,'Os controles móveis devem ser ocultados durante o capítulo.');
assert.match(audio,/function playChapterIntro\(chapterNumber=1\)/,'A assinatura sonora dos capítulos deve existir.');
assert.match(audio,/playDeityArrival, playChapterIntro/,'A assinatura sonora deve estar disponível no módulo de áudio.');
assert.match(campaignSource,/finishCampaignChapter[\s\S]*Audio\.playCombatMusic\(chapter\.arena\)/,'A música do bioma deve começar após a abertura.');

const arenas=['crypt','forest','snow','desert','volcano','ship','greece'];
const all=Object.values(chapters);
// O título é desenhado com o alfabeto do menu: letra que falta derruba a abertura inteira.
const alfabeto=readFileSync(path.join(root,'src','ui','lunar.js'),'utf8').match(/const letters=\{([^}]+)\}/)[1];
for(const letra of new Set(all.flatMap(ch=>ch.title).join('').toUpperCase().normalize('NFD').replace(/[^A-Z]/g,'')))
  assert.match(alfabeto,new RegExp('\\b'+letra+":'(?:[0-9a-f]+ ){13}[0-9a-f]+'"),'Falta a letra '+letra+' no alfabeto do título');
for(const key of ['line','patron','glyph','tint'])assert.equal(new Set(all.map(c=>c[key])).size,7,key);
for(const [index,ch] of all.entries()){
  assert.equal(ch.number,index+1);
  assert.equal(ch.arena,arenas[index]);
  assert.ok(ch.line.length>15&&ch.title.length===2&&ch.title.every(Boolean));
  for(const layer of ['sky','realm','cliff']){
    const file=ch.number+'-'+layer+'.png';
    const png=readFileSync(path.join(root,'assets','crossings',file));
    assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a',file);
    assert.equal(png.readUInt32BE(16),704,file);
    assert.equal(png.readUInt32BE(20),396,file);
    assert.ok(png.length>5000,file);
  }
}
for(const effect of ['weather','wind','moth','lantern','sparkle','particles','party','lettering']){
  assert.ok(stage.includes('function '+effect+'('),effect);
}
// A sétima abertura tem uma peça só dela: a cabeça de pedra que acorda.
assert.ok(readFileSync(path.join(root,'assets','crossings','7-gorgona.png')).length>5000&&html.includes('src/campaign/arena-crossing.js'));
assert.match(campaignSystem,/MXChapters\.open\(chapter/);
assert.match(campaignSystem,/MXChapters\.close\(\)/);
assert.match(stage,/cancelAnimationFrame\(raf\)/);
assert.match(stage,/prefers-reduced-motion/);
assert.doesNotMatch(campaignSource,/assets\/chapters\//);
console.log('OK: 7 capítulos, imagens, transições, HUD oculta, partículas e áudio validados.');
