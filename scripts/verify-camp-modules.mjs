import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import { readGameHtml } from './lib/game-html.cjs';
import {telaFalsa,documentoFalso} from './lib/tela-falsa.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=(file)=>fs.readFileSync(path.join(root,file),'utf8');
const html=readGameHtml();
const sandbox={console,performance:{now:()=>1200}};
sandbox.window=sandbox;
vm.createContext(sandbox);

for(const file of [
  'src/camp/collision-map.js',
  'src/camp/layout-data.js',
  'src/camp/farming-data.js',
  'src/camp/crop-art.js',
  'src/camp/farming-system.js',
  'src/camp/environment-renderer.js',
  'src/camp/pet-system.js',
  'src/camp/archer-system.js',
  'src/camp/interaction-data.js',
]){
  vm.runInContext(read(file),sandbox,{filename:file});
}
// Só depois de carregar: layout-data.js liga um painel se já houver página.
sandbox.document=documentoFalso();

function assert(condition,message){
  if(!condition) throw new Error(message);
}

assert(sandbox.CampCollisionMap,'CampCollisionMap nao foi exportado');
assert(sandbox.CampLayoutData,'CampLayoutData nao foi exportado');
assert(sandbox.CampFarmingData,'CampFarmingData nao foi exportado');
assert(sandbox.CampFarmingSystem,'CampFarmingSystem nao foi exportado');
assert(sandbox.CampEnvironmentRenderer,'CampEnvironmentRenderer nao foi exportado');
assert(sandbox.CampPetSystem,'CampPetSystem nao foi exportado');
assert(sandbox.CampArcherSystem,'CampArcherSystem nao foi exportado');
assert(sandbox.CampInteractionData,'CampInteractionData nao foi exportado');

const F=(fx,fy,fw,fh)=>({fx,fy,fw,fh});
const E=(fx,fy,frx,fry=frx)=>({fx,fy,frx,fry});
const collision=sandbox.CampCollisionMap.create(F,E);
assert(collision.BLOQUEIOS.length>0,'mapa retangular de colisao vazio');
assert(collision.BLOQUEIOS_CIRCULARES.length>0,'mapa circular de colisao vazio');
assert(collision.PASSAGENS.length>0,'mapa de passagens vazio');
assert(JSON.stringify(sandbox.CampCollisionMap.FOOTPRINT)===JSON.stringify([[-8,-3],[0,-3],[8,-3],[-8,4],[0,5],[8,4]]),
  'footprint do personagem foi alterado');

const {HORTA,LUZES_ACAMPAMENTO,ARQ}=sandbox.CampLayoutData;
// Valores medidos em assets/camp/camp_bg.png: canteiros em x 293..631,
// y 147..409, grade 4x4. Ver o comentario em src/camp/layout-data.js.
assert(HORTA.fx===.2025&&HORTA.fy===.1352&&HORTA.fw===.2336&&HORTA.fh===.2410&&HORTA.cols===4&&HORTA.linhas===4,
  'layout da horta foi alterado');
assert(LUZES_ACAMPAMENTO.length===13,'quantidade de luzes do acampamento foi alterada');
assert(ARQ.fx===.452&&ARQ.fy===.560,'posicao do arqueiro foi alterada');

const envCalls=[];
const envGradient={addColorStop(){envCalls.push('colorStop');}};
const envCtx={
  save(){envCalls.push('save');},restore(){envCalls.push('restore');},translate(){envCalls.push('translate');},
  beginPath(){envCalls.push('beginPath');},moveTo(){envCalls.push('moveTo');},lineTo(){envCalls.push('lineTo');},
  quadraticCurveTo(){envCalls.push('quadraticCurveTo');},closePath(){envCalls.push('closePath');},clip(){envCalls.push('clip');},
  stroke(){envCalls.push('stroke');},ellipse(){envCalls.push('ellipse');},fillRect(){envCalls.push('fillRect');},
  createRadialGradient(){envCalls.push('gradient');return envGradient;}
};
const environment=sandbox.CampEnvironmentRenderer.create({S:{camX:0,camY:0},LUZES_ACAMPAMENTO});
assert(typeof environment.desenharAmbiente==='function','renderer ambiental nao exporta desenharAmbiente');
environment.desenharAmbiente(envCtx,280);
assert(envCalls.includes('quadraticCurveTo')&&envCalls.includes('gradient')&&envCalls.includes('ellipse')&&envCalls.includes('fillRect'),
  'renderer ambiental deixou de desenhar agua, brilhos, portal ou pixels da fogueira');

const petState={x:500,y:500,camX:100,camY:150,correndo:false,pet:null};
let activePetId='zefiro';
const capturedPets={zefiro:true,ignis:true};
const petDrawCalls=[];
let bloquearPontoPrimario=false;
const petSystem=sandbox.CampPetSystem.create({
  S:petState,
  livre:(x,y)=>!bloquearPontoPrimario||Math.abs(x-(petState.x-38))>=.01||Math.abs(y-(petState.y+8))>=.01,
  getImageSets:()=>({zefiro:{},ignis:{}}),
  getCapturedPets:()=>capturedPets,
  getActivePetId:()=>activePetId,
  getFlyingPets:()=>({zefiro:true}),
  getFlyLift:()=>11,
  getDrawPetImage:()=> (...args)=>petDrawCalls.push(args),
});
petSystem.atualizarPet(.016);
assert(petState.pet&&petState.pet.id==='zefiro','pet ativo nao foi criado a partir da selecao existente');
assert(petState.pet.x===462&&petState.pet.y===508&&petState.pet.dir==='south'&&petState.pet.flip===false,
  'pet nao nasceu ao lado do jogador');
petState.pet.x=350; petState.pet.y=500;
petSystem.atualizarPet(.1);
assert(petState.pet.x>350&&petState.pet.andando&&petState.pet.dir==='side'&&!petState.pet.flip,
  'pet nao acompanhou o jogador em direcao ao ponto lateral');
petState.x=900;petState.y=700;petState.correndo=true;
petSystem.atualizarPet(.016);
assert(Math.hypot(petState.pet.x-petState.x,petState.pet.y-petState.y)<55&&!petState.pet.andando,
  'pet distante nao foi recuperado imediatamente ao lado do jogador');
petState.x=500;petState.y=500;petState.correndo=false;petState.pet.x=100;petState.pet.y=100;
bloquearPontoPrimario=true;
petSystem.atualizarPet(.016);
assert(petState.pet.x===538&&petState.pet.y===508&&!petState.pet.andando,
  'pet nao tentou o lado alternativo quando o ponto lateral primario estava bloqueado');
bloquearPontoPrimario=false;
const petCtx={beginPath(){},ellipse(){petDrawCalls.push('shadow');},fill(){}};
petSystem.desenharPet(petCtx,500);
assert(petDrawCalls.includes('shadow'),'sombra do pet deixou de ser desenhada');
const imageCall=petDrawCalls.find(call=>Array.isArray(call));
assert(imageCall&&imageCall[1]==='zefiro'&&imageCall[4]===false&&imageCall[5]===false&&imageCall[7]==='side',
  'renderer do pet alterou sprite, direcao ou animacao');
activePetId=null;
petSystem.atualizarPet(.016);
assert(petState.pet.id==='zefiro','fallback para o primeiro pet capturado foi alterado');

const archerState={x:ARQ.fx*1447+50,y:ARQ.fy*1087,camX:0,camY:0};
const archerCalls=[];
const archerCtx={
  canvas:{width:960,height:720},beginPath(){},ellipse(){archerCalls.push('shadow');},fill(){},
  save(){archerCalls.push('save');},restore(){archerCalls.push('restore');},
  translate(){archerCalls.push('translate');},scale(){archerCalls.push('scale');},
  drawImage(...args){archerCalls.push(['drawImage',...args]);},
};
const archerSystem=sandbox.CampArcherSystem.create({
  S:archerState,ARQ,getWorldSize:()=>({width:1447,height:1087}),
  getHeroImageSets:()=>({archer:{frame:64,feet:52}}),
  getHeroImage:()=> (...args)=>{archerCalls.push(['heroImg',...args]);return {sprite:true};},
});
archerSystem.desenharArqueiro(archerCtx,1000);
assert(archerCalls.includes('shadow'),'sombra do arqueiro deixou de ser desenhada');
const archerImageCall=archerCalls.find(call=>Array.isArray(call)&&call[0]==='heroImg');
assert(archerImageCall&&archerImageCall[1]==='archer'&&archerImageCall[2]==='side'&&
  archerImageCall[3]===0&&archerImageCall[4]==='idle','direcao ou animacao do arqueiro foram alteradas');
assert(archerCalls.includes('translate')&&archerCalls.includes('scale')&&
  archerCalls.some(call=>Array.isArray(call)&&call[0]==='drawImage'),'espelhamento/desenho do arqueiro foram alterados');

const farm=sandbox.CampFarmingData;
assert(JSON.stringify(farm.SEMENTES)===JSON.stringify([
  'semente_trigo','semente_tomate','semente_erva','semente_cogumelo_lua','semente_raiz_sangue'
]),'catalogo de sementes foi alterado');
assert(farm.NOME_SEM.semente_tomate==='Tomate'&&farm.ICONE_SEM.semente_tomate==='🍅','dados do tomate foram alterados');
assert(farm.NOME_SEM.semente_cogumelo_lua==='Cogumelo'&&farm.ICONE_SEM.semente_cogumelo_lua==='🍄','dados do cogumelo foram alterados');
assert(farm.ACAO.empty==='Arar'&&farm.ACAO.ready==='Colher','rotulos de acao da horta foram alterados');

sandbox.globalInventory={semente_tomate:2,semente_trigo:1};
sandbox.selectedSeed=null;
sandbox.activeTool=null;
sandbox.farmCells=Array.from({length:15},()=>({tilled:false,state:'empty',seed:null}));
sandbox.farmAction=(idx)=>{
  const cell=sandbox.farmCells[idx];
  if(sandbox.activeTool==='plant'&&cell.state==='plowed'){cell.state='planted';cell.seed=sandbox.selectedSeed;}
};
const farmState={camX:0,camY:0,semente:'semente_tomate',aviso:'',avisoAte:0};
const farmPx=r=>({x:r.fx*1447,y:r.fy*1087,w:r.fw*1447,h:r.fh*1087});
const farmDentro=(x,y,r)=>{const b=farmPx(r);return x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;};
const farmingSystem=sandbox.CampFarmingSystem.create({
  HORTA,SEMENTES:farm.SEMENTES,NOME_SEM:farm.NOME_SEM,ACAO:farm.ACAO,S:farmState,px:farmPx,dentro:farmDentro
});
assert(farmingSystem.CANTEIROS.length===13,'farming-system nao criou os 13 canteiros');
assert(farmingSystem.CANTEIROS.every((k,i)=>k.idx===i),'indices dos canteiros foram alterados');
const firstPlot=farmingSystem.CANTEIROS[0], firstBox=farmPx(firstPlot);
assert(farmingSystem.canteiroEm(firstBox.x+firstBox.w/2,firstBox.y+firstBox.h/2-6)===firstPlot,'deteccao do canteiro foi alterada');
const farmCanvas=telaFalsa(1447,1087),farmCtx=farmCanvas.getContext(),farmDrawCalls=farmCanvas.chamadas;
farmingSystem.desenharHorta(farmCtx,1200);
assert(farmDrawCalls.length===0&&farmingSystem.camadasDasPlantas(farmCtx,1200).length===0,
  'canteiros nao arados ainda desenham uma grade fixa sobre o cenario');
// A terra arada troca so o miolo do canteiro: nada pode cobrir as tabuas em volta.
const plotBox=firstBox;
const dentroDasTabuas=([tipo,...a])=>{
  const [x,y,w,h]=tipo==='drawImage'?a.slice(1):a;
  return x>=plotBox.x+4&&y>=plotBox.y+4&&x+w<=plotBox.x+plotBox.w-4&&y+h<=plotBox.y+plotBox.h-10;
};
for(const state of ['plowed','planted','watered','ready']){
  Object.assign(sandbox.farmCells[0],{state,tilled:true,seed:state==='plowed'?null:'semente_tomate'});
  farmDrawCalls.length=0;
  farmingSystem.desenharHorta(farmCtx,1200);
  assert(farmDrawCalls.some(call=>call[0]==='drawImage')&&!farmDrawCalls.some(call=>call[0]==='strokeRect'),
    'canteiro '+state+' nao recebeu a terra arada ou voltou a desenhar borda artificial');
  assert(farmDrawCalls.every(dentroDasTabuas),'a terra do canteiro '+state+' passou por cima das tabuas');
}
sandbox.farmCells[0].state='plowed';sandbox.farmCells[0].seed=null;
farmingSystem.usarCanteiro(firstPlot);
assert(sandbox.selectedSeed==='semente_tomate'&&sandbox.activeTool==='plant','semente/ferramenta nao foram preparadas como antes');
assert(sandbox.farmCells[0].state==='planted'&&sandbox.farmCells[0].seed==='semente_tomate','transicao plowed -> planted foi alterada');
assert(farmState.aviso==='Plantar ok'&&farmState.avisoAte===3000,'feedback de plantio foi alterado');
assert(typeof farmingSystem.desenharHorta==='function'&&typeof farmingSystem.camadasDasPlantas==='function','renderizacao da horta nao foi exportada');
assert(html.includes('tilled:false,    // o solo original permanece visivel ate a acao [E] Arar'),
  'parcelas novas nao comecam com tilled=false');
assert(html.includes("cell.state='plowed'; cell.tilled=true;"),
  'acao de arar nao marca a parcela correspondente como tilled=true');
assert(html.includes("cell.state = 'empty'; cell.tilled = false;"),
  'colheita nao restaura o estado visual nao arado');

const ids=['fazenda','cozinha','merlin','oficina','santuario','fogueira','portal','lago','arqueiro','contratos','guerreiro','treino'];
const actions=Object.fromEntries(ids.map(id=>[id,()=>id]));
const pontos=sandbox.CampInteractionData.create(actions);
assert(pontos.length===12,'quantidade de pontos de interacao foi alterada');
for(const id of ids){
  const ponto=pontos.find(item=>item.id===id);
  assert(ponto,`ponto de interacao ausente: ${id}`);
  assert(ponto.abrir===actions[id],`callback foi trocado no ponto: ${id}`);
}
const merlin=pontos.find(item=>item.id==='merlin');
assert(merlin.rotulo==='Falar com Merlin'&&merlin.cor==='#c08cff','dados de interacao do Merlin foram alterados');
// Casa com porta nao tem coordenada escrita a mao: ela sai da construcao no mapa.
for(const id of ['cozinha','merlin','oficina','santuario','treino']){
  const ponto=pontos.find(item=>item.id===id),[,x,y,meia]=sandbox.CampValley.homes.find(casa=>casa[0]===id);
  assert(Math.abs(ponto.fx*1447-x)<.01&&Math.abs(ponto.fy*1087-(y+22))<.01&&ponto.frente.x===x&&ponto.frente.y===y&&ponto.frente.w===meia-26,
    `ponto de interacao saiu da porta: ${id}`);
}
const arqueiro=pontos.find(item=>item.id==='arqueiro');
assert(arqueiro.fx===.452&&arqueiro.fy===.560&&arqueiro.raio===58&&arqueiro.rotulo==='Falar com o Arqueiro',
  'dados de interacao do Arqueiro foram alterados');
const contratos=pontos.find(item=>item.id==='contratos');
assert(contratos.fx===.480&&contratos.fy===.253&&contratos.raio===58&&contratos.rotulo==='Quadro de Contratos',
  'dados de interacao do Quadro de Contratos foram alterados');
const guerreiro=pontos.find(item=>item.id==='guerreiro');
assert(guerreiro.fx===.487&&guerreiro.fy===.283&&guerreiro.raio===46&&guerreiro.rotulo==='Falar com o Guerreiro',
  'dados de interacao do Guerreiro foram alterados');

console.log('OK: modulos do acampamento preservam colisao, layout, farming, ambiente visual e interacoes.');
