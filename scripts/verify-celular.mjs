// Celular deitado: telas sem rolagem desnecessária, HUD maior no canvas, dicas sem tecla no toque.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { readGameHtml } from './lib/game-html.cjs';

const root=path.resolve(import.meta.dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
let checks=0;
function ok(condition,message){assert.ok(condition,message);checks++;}

// ── Ordem das folhas: celular.css, vigil.css e, por último, janelas-vila.css (que veste as janelas antigas) ──
const html=readGameHtml(root);
const folhas=[...html.matchAll(/<link rel="stylesheet" href="([^"?]+)/g)].map(m=>m[1]);
const iCel=folhas.indexOf('src/ui/celular.css'),iVig=folhas.indexOf('src/ui/vigil.css');
ok(iCel>=0,'index.html precisa carregar src/ui/celular.css');
ok(iVig===folhas.length-2&&folhas.at(-1)==='src/ui/janelas-vila.css','vigil.css é a penúltima folha e janelas-vila.css a última');
ok(iCel===iVig-1,'celular.css vem logo antes do vigil.css');

// ── janelas-vila.css: cozinha, horta, santuário e mapa das expedições no molde do jogo ──
const jan=read('src/ui/janelas-vila.css');
for(const j of ['#cooking-panel','#farm-panel','#pet-sanctuary','#expedition-map-panel'])
  ok(jan.includes(j),`janelas-vila.css precisa vestir ${j}`);
ok(jan.includes('body:not(.vg-live) :is(#campaign-interact-prompt'),'Fora da arena o aviso de interagir não cobre a tela');
ok(/#shop \.shop-footer\{position:sticky!important;bottom:0/.test(jan),'No PC os botões da loja ficam sempre à vista');

// ── celular.css: só em janela deitada e baixa, e cada tela coberta ──
const cel=read('src/ui/celular.css');
ok(cel.includes('@media (orientation:landscape) and (max-height:560px)'),'Regras do celular só valem com a janela deitada e baixa');
for(const tela of ['#play-menu','#char-select','#post-run-screen','#collection-screen','#shop','#village-dialog.vale-journal','#village-dialog.vill-map'])
  ok(cel.includes(tela),`celular.css precisa arrumar ${tela}`);
// O SceneManager esconde com display:none no style; grid!important não pode reabrir o Códex.
ok(/#collection-screen:not\(\[style\*="none"\]\)\{display:grid!important/.test(cel),'O Códex só vira grade quando está aberto');
ok(!/#collection-screen\{display:grid/.test(cel),'Regra de grade do Códex sem a guarda de tela fechada');
ok(/#village-dialog:is\(\.vale-journal,\.vill-map\)\[open\]\{display:flex/.test(cel),'Janelas da vila só mudam de display quando abertas');
ok(cel.includes('#camp2-hint{display:none!important}')&&cel.includes('@media (pointer:coarse)'),'No toque a dica de tecla do acampamento some');

// ── HUD desenhada no canvas: escala k no celular, 1 no computador ──
ok(/W\/540/.test(read('src/ui/vigil.js'))&&/W\/470/.test(read('src/ui/vigil.js')),'O pixel da interface respeita também a largura da janela');
const vigil=read('src/ui/vigil.js'),canvas=read('src/ui/vigil-canvas.js');
ok(vigil.includes('g.VigilCanvas.k=band?Math.max(1,Math.round(u/(r.height/(g.MXView?.h||480)))):1'),'vigil.js calcula VigilCanvas.k só na faixa do celular');
ok(/map:\{top:0,right:0,at:0\},k:1/.test(canvas),'VigilCanvas começa com k=1');
for(const [arq,trecho] of [
 ['src/ui/boss-hud.js','if(k!==1)ctx.scale(k,k)'],
 ['src/ui/mini-mapa.js','if(hk!==1)c.scale(hk,hk)'],
 ['src/ui/combo-hud.js','ctx.scale(hk,hk)'],
 ['src/ui/campaign-overlays.js','if(hk!==1)ctx.scale(hk,hk)'],
]) ok(read(arq).includes(trecho),`${arq} precisa desenhar na escala do celular`);

// ── Mini-mapa sai da frente da barra do chefe quando os dois se cruzam ──
const boss=read('src/ui/boss-hud.js'),mapa=read('src/ui/mini-mapa.js');
ok(boss.includes('VC.boss={x0:(px-5)*k,x1:(px+W+5)*k,y1:(py+PH)*k,at:agora}'),'boss-hud.js publica onde o painel ficou');
ok(mapa.includes('if(banda&&bb&&agora-bb.at<300&&area.x<bb.x1&&area.x+area.w>bb.x0&&area.y<bb.y1){area=null;if(VC){VC.map.top=banda.apoio;VC.map.right=0;VC.map.at=agora}return}'),
  'O mini-mapa do celular sai da frente da barra do chefe e o combo segue acima do dash');

// ── Câmera um pouco mais perto no toque ──
const atlas=read('src/world/atlas.js');
ok(atlas.includes("const toque=typeof g.matchMedia==='function'&&g.matchMedia('(pointer:coarse)').matches;"),'atlas.js detecta toque');
ok(/zoom:toque\?1\.15:1/.test(atlas),'Zoom padrão é 1.15 no toque e 1 no computador');

// ── Textos de controle conforme o aparelho ──
const menu=read('src/ui/main-menu.js');
const mod=between(menu,'const MN_TOQUE=','];\n');
for(const toque of [true,false]){
  const ctx={matchMedia:()=>({matches:toque})};
  vm.runInNewContext(mod.replace(/^const /,'var ').replace('const MODOS','var MODOS')+'];',ctx);
  const linhas=ctx.MODOS.map(m=>m.linhas[1]);
  ok(JSON.stringify(linhas)===JSON.stringify(toque?['Joystick na tela','Precisa de teclado']:['WASD + Mouse','WASD e Setas']),
    `Dica dos modos errada com toque=${toque}: ${linhas}`);
}
const vila=read('src/camp/village-ui.js');
ok(vila.includes("const toque=typeof g.matchMedia==='function'&&g.matchMedia('(pointer:coarse)').matches;"),'village-ui.js detecta toque');
ok(vila.includes('const tiny=W*(S.zoom||1)<620||toque;'),'No toque o acampamento não mostra [E] [F] [R] [Q]');

// ── Armas na pausa (no celular a HUD não mostra os espaços de arma) ──
const hud=read('src/ui/vigil-hud.js'),fluxo=read('src/core/game-flow.js');
ok(/<section class="pause-leva" id="pause-armas"[^>]*hidden><\/section>/.test(html),'Pausa mostra o que o herói leva');
ok(hud.includes('g.VigilHUD={update,pausa,estatisticas};'),'VigilHUD expõe pausa() e estatisticas()');
const pausaHtml=between(html,'<div class="screen" id="pause-menu"','<!-- ══');
ok(pausaHtml.indexOf('onclick="resumeGame()"')<pausaHtml.indexOf('id="pause-ver-stats" onclick="VigilHUD.estatisticas(true)"')
 &&pausaHtml.indexOf('id="pause-ver-stats"')<pausaHtml.indexOf('onclick="openSettings()"'),'Estatísticas fica logo abaixo de Continuar');
ok(/id="pause-stats"[^>]*hidden>[\s\S]*id="pause-placar"[\s\S]*id="pause-armas"[\s\S]*estatisticas\(false\)/.test(pausaHtml),'Placar e armas ficam guardados atrás do botão, com um Voltar');
ok(read('src/core/campaign-input.js').includes("state==='paused'&&!globalThis.VigilHUD?.estatisticas?.(false)"),'ESC nas estatísticas volta para a pausa antes de retomar');
ok(between(fluxo,'function pauseGame(){','\n}').includes('globalThis.VigilHUD?.pausa?.();'),'pauseGame preenche as armas');
ok(read('src/ui/pausa.css').includes('@media (pointer:coarse){body #pause-menu .pause-tecla{display:none!important}}'),'No toque some o "ESC → CONTINUAR"');

// ── Figura do item na mochila e na oficina: quadrada, sem esticar ──
ok(read('src/ui/ledger.css').includes(':is(.rv-seal,.rv-nicho)>img{width:100%;height:100%;object-fit:contain}'),'Figura do item ocupa a moldura sem esticar');

function between(source,start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
  ok(a>=0&&b>a,`Bloco ausente: ${start}`);
  return source.slice(a,b);
}

console.log(`OK: celular deitado validou telas, HUD em escala, mapa e chefe, toque e pausa (${checks} verificações).`);
