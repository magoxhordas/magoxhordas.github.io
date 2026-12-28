// O fogo no chão não pode voltar a pesar, e largar a partida precisa acabar com ela de verdade.
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
let n=0;const ok=(v,m)=>{n++;assert(v,m)};
const ler=f=>readFileSync(f,'utf8');

/* ── Fogo no chão ── */
{
 let telas=0,linguas=0,buscas=0;const pintou=[];
 const pincel=()=>({fillRect(){},save(){},restore(){},drawImage(...a){pintou.push(a)},globalAlpha:1});
 const c=vm.createContext({Math,Map,Date,firePatches:[],enemies:[],ctx:pincel(),document:{createElement:()=>{telas++;return {getContext:pincel}}},
  MXGround:{themes:{volcano:{flame:[]}}},MXLandscape:{fire(){linguas++}},MXWorld:{cfg:{}},MXCamera:{visible:p=>p.x<1000},
  allTargets:l=>{buscas++;return l},markEnemyWeaponStatus(){},getSlots:()=>[]});
 vm.runInContext(ler('src/combat/fire-patches.js'),c);
 for(let i=0;i<300;i++)c.acenderChao({x:i*10,y:50,timer:4000,r:24,dmgPerSec:5});
 c.drawFirePatches(0);
 ok(pintou.length===100,'só as chamas à vista são pintadas');
 ok(telas===1,'chamas do mesmo tamanho dividem a mesma folha');
 const antes=linguas;pintou.length=0;for(let t=0;t<2000;t+=94)c.drawFirePatches(t);
 ok(linguas===antes,'depois da primeira vez nenhuma língua de fogo é refeita');
 ok(new Set(pintou.map(a=>a[1])).size>4,'a chama continua se mexendo');
 const alvo={x:55,y:50,radius:10,dano:0,takeDmg(d){this.dano+=d}};c.enemies.push(alvo);
 c.updateFirePatches(.016);ok(buscas===1,'a lista de alvos é montada uma vez por quadro');ok(alvo.dano>0,'quem pisa no fogo se queima');
 const d=alvo.dano;c.updateFirePatches(.016);ok(alvo.dano===d,'e o próximo dano espera a vez dele');
 c.updateFirePatches(5);ok(c.firePatches.length===0,'o fogo apaga quando o tempo acaba');
 // Rastro sobre rastro da mesma arma renova em vez de empilhar.
 const dono={};for(let i=0;i<20;i++)c.acenderChao({x:i,y:0,timer:900+i,r:20,noStackKey:'espada',owner:dono});ok(c.firePatches.length<=2,'rastro da mesma arma não empilha');
}

/* ── Largar a partida ── */
{
 const passos=[];const c=vm.createContext({raf:7,state:'paused',wave:4,player:{level:3},lastTs:0,
  cancelAnimationFrame:()=>passos.push('para'),requestAnimationFrame:()=>8,loop(){},cleanupCampaignRuntime:()=>passos.push('limpa'),closeCampaignChapterOverlay(){},
  BossModifierSystem:{limpar(){}},resetBossRushState(){},showScreen:i=>passos.push('tela '+i),hideAllScreens:()=>passos.push('some'),
  RunStats:{active:true},PostRunScreen:{finishAndOpen:(r,m)=>passos.push('resumo '+r+' '+m.wave+' '+m.level+' '+c.state)},document:{body:{classList:{remove(){}}},getElementById:()=>({})},window:{}});
 vm.runInContext(ler('src/core/game-flow.js'),c);
 c.goMainMenu();
 ok(c.state==='menu'&&c.raf===null,'a partida largada não fica pausada atrás do resumo');
 ok(passos.join()==='para,limpa,some,resumo abandoned 4 3 menu','o resumo abre depois que a partida acaba: '+passos);
 ok(c.pauseGame()===false,'e não dá para pausar nem retomar o que já acabou');
 passos.length=0;c.RunStats.active=false;c.goMainMenu();ok(passos.at(-1)==='tela main-menu','sem partida, vai direto ao menu');
 ok(/else if\(state==='paused'&&!globalThis\.VigilHUD\?\.estatisticas\?\.\(false\)\)\{ resumeGame\(\); \}/.test(ler('src/core/campaign-input.js')),'o ESC só retoma o que está pausado');
}

/* ── Sons e configurações ao alcance de todos ── */
ok(/^globalThis\.Audio=Audio;/m.test(ler('src/core/audio-system.js')),'os sons do jogo respondem por g.Audio');
ok(/^globalThis\.GameSettings=GameSettings;/m.test(ler('src/ui/settings-system.js')),'as configurações respondem por g.GameSettings');
ok(!/setProgress\('all_pets',captured,\{total:totalPets/.test(ler('src/progression/achievement-system.js')),'um companheiro só não vale por todos');
console.log('OK: fogo no chão, saída da partida e sons ('+n+' verificações).');
