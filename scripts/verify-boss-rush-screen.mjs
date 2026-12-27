// Tela de escolha do Modo Chefão: páginas com pontos, ficha do chefe em foco, ordem da luta.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { readGameHtml } from './lib/game-html.cjs';

const root=path.resolve(import.meta.dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
let checks=0;
function ok(condition,message){assert.ok(condition,message);checks++;}
// Valores do contexto da vm têm outros protótipos: compara pelo conteúdo.
function equal(actual,expected,message){assert.deepEqual(JSON.parse(JSON.stringify(actual)),expected,message);checks++;}
function between(source,start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
  ok(a>=0&&b>a,`Bloco ausente: ${start}`);
  return source.slice(a,b);
}

// Documento de mentira: cada id vira um elemento que só guarda o HTML escrito nele.
const elementos={};
const elemento=id=>({id,innerHTML:'',className:'',dataset:{},disabled:false,addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]});
const save={mvh_max_wave:10,mvh_pet_met_ignis:'1'};
const pet=(name,bossName,bossSpecial)=>({name,bossName,bossSpecial});
const ctx={
  console,
  document:{getElementById:id=>elementos[id]||=elemento(id),addEventListener(){},querySelectorAll:()=>[],activeElement:null},
  performance:{now:()=>0},
  SaveSystem:{readNumber:(k,d)=>k in save?Number(save[k]):d,readText:(k,d)=>k in save?String(save[k]):d},
  capturedPets:{},
  MXFeras:{nomes:id=>id==='ignis'?['Uma cabeça de cada vez','Vai buscar!','Pegadas em brasa','O chão é lava']:[]},
  PET_DEFS:{ignis:pet('Ignis','Cérbero Vulcânico','Uma cabeça de cada vez'),zefiro:pet('Zéfiro','Roc da Tempestade','Varal de raios'),
    aurora:pet('Aurora','Loba do Inverno Eterno','Estátua!'),umbra:pet('Umbra','Pantera do Eclipse','Sombra atrasada'),aegis:pet('Aegis','Leão Solar','Relógio de sol')},
  MXBossVoices:{book:{boss_skel_king:{title:'A coroa afogada'},boss_aracne:{title:'A tecelã de destinos'}}},
  codexArtIconHtml:()=>'<span></span>',gamePixelIconHtml:()=>'<svg></svg>',gamePetBossIconHtml:()=>'<span></span>',collGameIcon:()=>null,
  cleanupCampaignRuntime(){},buildCharSelectUI(){},showScreen(id){ctx.telaAberta=id;},
  _selMode:2,_selDiff:'hard',gameMode:2,difficulty:'hard',charSelectStep:0,
};
ctx.window=ctx;
vm.createContext(ctx);
const run=source=>vm.runInContext(source,ctx);
const menu=read('src/ui/menu-codex-system.js'),rush=read('src/campaign/boss-rush-system.js');
run(read('src/campaign/boss-data.js'));
run(between(menu,'const CODEX_BOSS_DATA=[','// ── PETS ──'));
const inicioStart=rush.indexOf('function startBossRush(){');
run(rush.slice(0,rush.indexOf('\nfunction prepareBossRushArena(',inicioStart)));

const grade=()=>elementos['br-boss-list'].innerHTML,ficha=()=>elementos['br-ficha'].innerHTML,fila=()=>elementos['br-fila'].innerHTML;
const cartas=()=>grade().match(/class="br-boss-card[^"]*"/g)||[];
const selecionados=()=>run('[...bossRushSelected]');

// ── Páginas: senhores, guardiões e criaturas, cada grupo na sua; espaços vazios completam a grade 4 × 2 ──
run('buildBossRushScreen()');
equal(cartas().length,7,'A primeira página mostra os 7 senhores');
equal((grade().match(/class="br-vazio"/g)||[]).length,1,'Os espaços que sobram na grade ficam vazios, sem cartão');
equal((elementos['br-pontos'].innerHTML.match(/class="br-ponto/g)||[]).length,3,'Três pontos de página: senhores, guardiões e criaturas');
ok(/br-ponto atual" data-pagina="0"[^>]*aria-current="page"/.test(elementos['br-pontos'].innerHTML),'O ponto da página aberta fica marcado');
ok(elementos['br-ant'].disabled&&!elementos['br-prox'].disabled,'Na primeira página só a seta da direita anda');
ok(/data-id="frost"[^>]*>/.test(grade())&&/br-locked[^"]*" data-id="frost"/.test(grade()),'Chefe acima da onda alcançada fica trancado');
ok(!/br-locked[^"]*" data-id="aracne"/.test(grade()),'Aracne (onda 10) está liberada com a onda 10');
ok(/<span class="br-slot-nome" aria-hidden="true">Gigante<\/span>/.test(grade()),'Nome curto embaixo do retrato');
ok(/Rei Cadáver<\/h2>/.test(ficha())&&ficha().includes('A coroa afogada'),'A ficha abre no primeiro chefe, com o apelido das falas');
ok(ficha().includes('Guarda dos mortos'),'A ficha mostra os golpes do Códex');
ok(/ARENA<\/b> CASTELO DOS MORTOS/.test(ficha()),'A ficha mostra a arena');
ok(elementos['br-start-btn'].disabled,'Sem chefe na fila, INICIAR fica desligado');
ok(fila().includes('br-fila-vazia')&&/data-acao="limpar" disabled/.test(fila()),'Fila vazia explica o que fazer e não deixa limpar');

// ── Escolher monta a ordem; o trancado só mostra a ficha ──
run("brEscolher('frost')");
equal(selecionados(),[],'Chefe trancado não entra na fila');
ok(ficha().includes('Chegue à onda 15 da campanha para liberar.'),'A ficha do trancado diz como liberar');
ok(!ficha().includes('br-ficha-acao'),'Trancado não tem botão de fila');
run("brEscolher('aracne')");run("brEscolher('skeleton_king')");
equal(selecionados(),['aracne','skeleton_king'],'A fila guarda a ordem dos toques');
ok(/<b class="br-ordem">1<\/b>/.test(grade())&&/<b class="br-ordem">2<\/b>/.test(grade()),'A grade numera a ordem da luta');
ok(ficha().includes('Na fila: 2º a lutar.')&&ficha().includes('TIRAR DA FILA'),'A ficha diz a posição e oferece tirar');
ok(/<b>1<\/b>[^]*Aracne Ancestral[^]*<b>2<\/b>[^]*Rei Cadáver/.test(fila()),'A faixa de ordem segue a mesma sequência');
ok(!elementos['br-start-btn'].disabled,'Com chefe na fila, INICIAR liga');
ok(/<b>2<\/b><\/button>/.test(elementos['br-abas'].innerHTML),'A aba conta quantos do grupo estão na fila');
run("brEscolher('aracne')");
equal(selecionados(),['skeleton_king'],'Tocar de novo tira da fila e a ordem se reajusta');

// ── Segunda página: os guardiões do meio do capítulo ──
ok(run('brIrPagina(1)'),'A seta leva à página dos guardiões');
equal((grade().match(/data-id="([a-z_]+)"/g)||[]).map(t=>t.slice(9,-1)),['brute','hunter_spider','white_wolf','dune_breaker','borralho','kraken','chimera'],'Brutamontes, Caçadora, Lobo Branco, Quebra-Dunas, Borralho, Kraken e Quimera são os guardiões');
ok(/br-locked[^"]*" data-id="kraken"/.test(grade())&&!/br-locked[^"]*" data-id="brute"/.test(grade()),'O Kraken espera a onda 28; o Brutamontes já está livre');
ok(ficha().includes('GUARDIÃO · ONDA 8')&&ficha().includes('Pedras giratórias'),'A ficha diz que é um guardião e mostra os golpes');

// ── Terceira página: criaturas; só a encontrada fica livre ──
ok(run('brIrPagina(2)'),'A seta leva à página das criaturas');
equal(run('brPagina'),2,'Página das criaturas aberta');
equal(cartas().length,5,'As 5 criaturas aparecem, mesmo as não encontradas');
equal(cartas().filter(c=>c.includes('br-locked')).length,4,'Só a criatura encontrada fica livre');
ok(ficha().includes('Ignis Selvagem')&&ficha().includes('Cérbero Vulcânico')&&['Uma cabeça de cada vez','Vai buscar!','Pegadas em brasa','O chão é lava'].every(n=>ficha().includes(n)),'Ficha da criatura com o nome de chefe e os quatro golpes');
ok(ficha().includes('Ainda não foi capturada.'),'Criatura livre e não capturada diz isso');
ok(/assets\/pets\/animated-v2\/ignis\.png/.test(grade()),'Retrato da criatura sai da folha animada dela');
ok(elementos['br-prox'].disabled&&!elementos['br-ant'].disabled,'Na última página só a seta da esquerda anda');
ok(!run('brIrPagina(5)'),'Pedir página além da última não muda nada');

// ── TODOS completa a fila com os liberados que faltam, na ordem da lista ──
run("bossRushSelected=[...bossRushSelected,...brEntradas().filter(x=>x.livre&&!bossRushSelected.includes(x.b.id)).map(x=>x.b.id)]");
equal(selecionados(),['skeleton_king','aracne','brute','hunter_spider','pet_ignis'],'TODOS mantém o que já estava e acrescenta o resto liberado');

// ── Chefe novo vira página nova sozinho ──
const muitos=run("brPaginas([...Array(9)].map((_,i)=>({b:{id:'s'+i},grupo:'senhor'})).concat([{b:{id:'c0'},grupo:'criatura'}]))");
equal(muitos.map(p=>[p.grupo,p.itens.length]),[['senhor',8],['senhor',1],['criatura',1]],'Nove senhores ocupam duas páginas antes das criaturas');

// ── INICIAR luta na ordem escolhida, sempre solo e no médio ──
run("bossRushSelected=['hunter_spider','pet_ignis','skeleton_king'];startBossRush()");
equal(run('bossRushQueue.map(b=>b.id)'),['hunter_spider','pet_ignis','skeleton_king'],'A fila da luta segue a ordem escolhida, não a da lista');
equal([ctx._selMode,ctx.gameMode,ctx.difficulty],[1,1,'medium'],'Modo Chefão começa solo e no médio');
equal(ctx.telaAberta,'char-select','INICIAR abre a escolha do herói');

// ── Visual num arquivo só, carregado antes do vigil ──
const html=readGameHtml(),css=read('src/ui/bossrush.css');
ok(html.indexOf('src/ui/bossrush.css')>0&&html.indexOf('src/ui/bossrush.css')<html.indexOf('src/ui/vigil.css'),'bossrush.css carrega antes do vigil.css');
for(const id of ['br-ficha','br-abas','br-boss-list','br-pontos','br-ant','br-prox','br-fila','br-start-btn'])ok(html.includes(`id="${id}"`),`Peça da tela ausente: ${id}`);
ok(!html.includes('br-chamada')&&!html.includes('br-dica'),'Textos soltos da tela antiga saíram');
for(const trecho of ['container-type:size','.br-pontos .br-ponto.atual','@media (max-height:560px)','@media (pointer:coarse)','body #bossrush-screen>*{zoom:1}','grid-template-rows:repeat(2,auto)'])
  ok(css.includes(trecho),`bossrush.css perdeu: ${trecho}`);
for(const folha of ['src/ui/vigil.css','src/ui/lunar.css','src/styles/07-boss-rush.css','src/styles/16-journey-v39.css','src/styles/17-responsive.css','src/styles/06-codex.css']){
  const fonte=read(folha).replace(/:is\([^)]*\)/g,'');
  ok(!/\.br-(boss-card|boss-list|boss-name|boss-wave|pet-divider|boss-icon)\b/.test(fonte),`${folha} voltou a estilizar a tela do Modo Chefão`);
}

// ── Espaço volta a apertar botão de menu (o keyup só segura a tecla na luta) ──
ok(read('src/core/campaign-input.js').includes("if(state==='playing'&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();"),
  'keyup não pode cancelar o Espaço fora da luta');

console.log(`OK: tela do Modo Chefão validou páginas, ficha, ordem da luta, trancados e visual responsivo (${checks} verificações).`);
