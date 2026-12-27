/* Metas do balanceamento (docs/BALANCING.md): dificuldades, moedas, chefes e vila.
 * Lê as tabelas reais do jogo e roda as contas de verdade, sem copiar número. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root=path.resolve(import.meta.dirname,'..');
const ler=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
let total=0;const ok=(c,m)=>{if(!c)throw new Error('FALHA: '+m);total++};
const trecho=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);ok(i>=0&&j>i,'trecho ausente: '+a);return s.slice(i,j)};
function mundo(extra={}){const m={console,Math,Map,Set,WeakMap,Object,Array,Number,JSON,Infinity,Date,setTimeout:()=>0,clearTimeout(){},...extra};m.window=m.globalThis=m;return vm.createContext(m)}
const roda=(m,s)=>vm.runInContext(s,m);

/* ── Dificuldades: cada degrau aperta, e nenhum volta para trás ── */
const tela=ler('src/ui/menu-codex-system.js'),jogo=mundo({difficulty:'medium',wave:1});
roda(jogo,trecho(tela,'const DIFF = {','\n};')+'\n};\nglobalThis.DIFF=DIFF;');
const D=jogo.DIFF,[facil,normal,dificil]=[D.easy,D.medium,D.hard];
for(const k of ['enemyHp','enemyDmg','enemySpd','bossHp','bossDmg','spawnMax','shopBase','shopWave','shopCap'])ok(facil[k]<normal[k]&&normal[k]<dificil[k],k+' precisa crescer com a dificuldade');
for(const k of ['coinMult','coinFloor','playerHp','playerArmorCap','spawnMin'])ok(facil[k]>normal[k]&&normal[k]>dificil[k],k+' precisa apertar com a dificuldade');
const forca=(d,o,v,t)=>d[v]*(1+Math.max(0,o-5)*d[t]);
for(const o of [1,6,15,30])for(const [v,t] of [['enemyHp','enemyLateHp'],['enemyDmg','enemyLateDmg']]){const [a,b,c]=[facil,normal,dificil].map(d=>forca(d,o,v,t));ok(a<b&&b<c,`${v} fora de ordem na onda ${o}`)}
for(const d of [facil,normal,dificil])ok(d.spawnMax+Math.floor(29/d.spawnGrow)<=24,'gente demais na tela: pesa no celular');

/* ── Moedas: o valor cai até um piso e nada se perde no arredondamento ── */
const moedas=ler('src/world/coins.js');
Object.assign(jogo,{bossRushMode:false,player:{},totalCoins:0,coins:[],Coin:class{},getCardGoldMult:()=>1,getCampaignShopGoldMult:()=>1});
roda(jogo,'let moedaSobra=0;'+trecho(moedas,'function valorEmMoedas(','function spawnCoin(')+moedas.slice(moedas.indexOf('function spawnCoin(')));
for(const dif of ['easy','medium','hard']){
 jogo.difficulty=dif;let antes=Infinity;
 for(let o=1;o<=30;o++){jogo.wave=o;const v=jogo.valorEmMoedas(100);ok(v<=antes&&v>=100*D[dif].coinFloor*D[dif].coinMult-1e-9,`${dif}: moeda subiu ou furou o piso na onda ${o}`);antes=v}
 ok(antes<100*D[dif].coinFactor*D[dif].coinMult*.45,dif+': no fim a moeda precisa valer menos da metade do começo');
 jogo.wave=12;jogo.totalCoins=0;const exato=jogo.valorEmMoedas(5)*400;for(let i=0;i<400;i++)jogo.spawnCoin(0,0,5);
 ok(Math.abs(jogo.totalCoins-exato)<=1.01,`${dif}: 400 inimigos fracos renderam ${jogo.totalCoins}, e a conta dá ${exato.toFixed(1)}`);
}
/* Onda que passa do prazo: quem nasce depois não paga nada, senão ficar parado vira mina de ouro. */
{
 const s=ler('src/enemies/spawn.js'),avisos=[];Object.assign(jogo,{spawnLevelUpNotice:(x,y,t)=>avisos.push(t)});
 roda(jogo,trecho(s,'const MXSobra=','function spawnEnemy(')+'\nglobalThis.MXSobra=MXSobra;');const S=jogo.MXSobra;
 for(const [o,prazo] of [[7,S.PRAZO.onda],[10,S.PRAZO.chefe]]){
  jogo.wave=o;S.zera();S.tick(prazo-1);ok(!S.passou()&&S.ritmo()===1,'onda '+o+' secou antes da hora');
  S.tick(2);ok(S.passou()&&S.ritmo()>1,'onda '+o+' não secou');S.tick(5);ok(avisos.length===1,'aviso repetido ou ausente');avisos.length=0;
  jogo.wave=o+1;ok(!S.passou(),'a onda seguinte nasceu seca');S.tick(1);ok(!S.passou(),'o tempo não zerou na onda seguinte');
 }
 ok(S.PRAZO.onda*1000>2*Math.max(facil.waveLen,normal.waveLen,dificil.waveLen),'prazo curto demais para quem joga normal');
 ok(/if\(!this\._seco\)\{\s*spawnCoin[^}]*rollLootDrop/.test(ler('src/enemies/enemy.js'))&&/if\(!e\._seco\)\{spawnCoin[^}]*rollLootDrop/.test(ler('src/enemies/bestiario.js')),'inimigo seco ainda paga');
 ok(/MXSobra\.zera\(\)/.test(ler('src/core/game-session.js')),'partida nova não zera o prazo');
}
/* A Grécia vem depois do Navio e precisa bater mais forte; a bala do Pistoleiro não decide a onda sozinha. */
{
 const m=mundo(),s=ler('src/enemies/enemy.js');roda(m,s.slice(0,s.indexOf('window.statsInimigo=')));roda(m,'globalThis.statsInimigo=statsInimigo');
 const g=(o,t)=>m.statsInimigo(o,t);
 for(const o of [31,33,35]){ok(g(o,'hoplita').dmg>g(30,'grumete').dmg*1.2,'hoplita fraco na onda '+o);ok(g(o,'minotauro').hp>g(30,'caranguejo').hp&&g(o,'minotauro').dmg>g(30,'caranguejo').dmg,'minotauro mais fraco que o elite do Navio')}
 ok(g(28,'pistoleiro').dmg<g(28,'grumete').dmg,'a bala do Pistoleiro voltou a doer mais que o sabre');
}
/* Contrato de contagem não pode sair nas primeiras ondas: na onda 5 são perto de 120 abates e 28 elites. */
{
 const m=mundo();roda(m,ler('src/camp/contracts-data.js'));const alvo=id=>m.ContractsData.CONTRATOS.find(c=>c.id===id);
 ok(alvo('exterminador').alvo>120&&alvo('predador_elite').alvo>28&&alvo('marca_ferro').alvo>=100000,'contrato fácil demais');
 for(const c of m.ContractsData.CONTRATOS)if(['kills','elites','combo','dano','criticos'].includes(c.metrica))ok(c.desc.replace(/\./g,'').includes(String(c.alvo)),c.id+': o texto não diz a meta de verdade');
}
ok(!/coinMult/.test(trecho(ler('src/campaign/boss-modifiers-setup.js'),'creditarBonus:','valorEmMoedas(').replace(/\/\/.*/g,'')),'bônus de modificador contou coinMult duas vezes');

/* ── Mini-chefes sobem com a campanha (a Caçadora divide a luta com a horda) ── */
const missoes=mundo();roda(missoes,ler('src/campaign/campaign-objectives.js'));
const mini=missoes.CampaignObjectives.MINI_HP;
for(const o of Object.keys(mini))ok(missoes.CampaignObjectives.OBJECTIVE_WAVES[o],'mini-chefe sem missão na onda '+o);
for(const [a,b] of [[9,14],[14,18],[18,23],[23,28]])ok(mini[b]>mini[a],`mini-chefe da onda ${b} mais fraco que o da ${a}`);

/* ── Vila: empurra, não carrega. E os preços sobem de degrau em degrau ── */
const vila=mundo({SaveSystem:{readJSON:()=>null,writeJSON(){}}});
roda(vila,ler('src/camp/meta-progression-system.js'));roda(vila,ler('src/progression/persistent-data.js')+'\nObject.assign(globalThis,{META_BONUS,REDUCAO_DA_VILA,SAQUE_BASE,SAQUE_MAXIMO,META_UPGRADE_DEFS});');
const oficina=ler('src/camp/workshop.js');roda(vila,oficina.slice(0,oficina.indexOf('let wsCurrentTab'))+'\nglobalThis.WORKSHOP_DEFS=WORKSHOP_DEFS;');
const B=vila.META_BONUS,nivel=id=>vila.META_UPGRADE_DEFS.find(d=>d.id===id).maxLevel;
const dano=(1+nivel('dano_base')*B.dano_base)*(1+.02*5)*(1+3*B.talisma_fogo);
ok(dano>1.35&&dano<1.7,`dano permanente completo em +${Math.round((dano-1)*100)}%: a meta é um empurrão, até +70%`);
ok(vila.REDUCAO_DA_VILA<=.30&&nivel('exp_resistencia')*B.exp_resistencia+.05+3*B.talisma_sombra<=.30,'defesa permanente acima do teto');
ok(vila.SAQUE_BASE+nivel('sorte_loot')*B.sorte_loot<vila.SAQUE_MAXIMO&&vila.SAQUE_MAXIMO<=.12,'saque da vila alto demais');
const gasto={};let conferidos=0;
for(const d of [...vila.META_UPGRADE_DEFS,...Object.values(vila.WORKSHOP_DEFS).flat()]){
 let antes=0;
 for(let n=0;n<d.maxLevel;n++){const c=d.cost(n),s=Object.values(c).reduce((a,b)=>a+b,0);
  ok(Object.values(c).every(v=>Number.isInteger(v)&&v>0),d.id+': preço quebrado no nível '+(n+1));
  if(d.maxLevel>1)ok(s>antes,d.id+': nível '+(n+1)+' não ficou mais caro');antes=s;conferidos++;
  if(!/^arma_|^farm_parcelas/.test(d.id))for(const i in c)gasto[i]=(gasto[i]||0)+c[i]}
}
ok(conferidos>=45,'poucas melhorias conferidas');
ok(gasto.pedra>=650&&gasto.madeira>=450&&gasto.erva>=400,'a vila voltou a ficar barata: '+JSON.stringify(gasto));
for(const id of ['vida_base','velocidade']){const c=vila.META_UPGRADE_DEFS.find(d=>d.id===id).cost(0);ok(Object.values(c).reduce((a,b)=>a+b,0)<=14,id+': o primeiro nível precisa sair logo na primeira volta')}

/* A defesa de nascença do Guerreiro fica por fora do teto da vila. */
roda(vila,"const CLASS_DEFS={warrior:{baseArmor:.10},mage:{}};");
for(const [classId,nata,teto] of [['warrior',.10,.40],['mage',0,.30]]){const pl={classId,dmgReduce:nata};for(let i=0;i<9;i++)vila.reforcaDefesa(pl,.05);ok(Math.abs(pl.dmgReduce-teto)<1e-9,classId+': teto de defesa errado: '+pl.dmgReduce)}

/* ── Destinos do portal: risco e ganho sobem juntos, valem para os inimigos e somem fora do portal ── */
{
 const p=mundo({bossRushMode:false,selectedBiome:'castelo'});roda(p,ler('src/camp/expedition-map.js')+'\nglobalThis.BIOME_DEFS=BIOME_DEFS;globalThis.efeitos=efeitosDoDestino;');
 const X=p.MXDestino,mede=()=>({risco:X.vida*X.dano*X.ritmo,ganho:X.ouro*X.achados});let antes={risco:0,ganho:0};
 ok(X.atual.id==='castelo'&&mede().risco===1&&mede().ganho===1&&!X.saque,'sem portal, a campanha é a comum');
 for(const b of p.BIOME_DEFS){
  X.escolhe(b.id);const m=mede();ok(m.risco>=antes.risco,b.id+': ficou mais fácil que o destino anterior');
  ok(b.id==='castelo'||m.risco>1&&m.ganho>1,b.id+': risco e ganho precisam andar juntos');ok(m.ganho<=m.risco*1.25,b.id+': paga demais pelo risco');
  const e=p.efeitos(b);for(const [k,texto] of [['vida',e.risco],['dano',e.risco],['ouro',e.ganho],['achados',e.ganho]])ok(!b[k]||texto.includes('+'+Math.round((b[k]-1)*100)+'%'),b.id+': o cartão não conta '+k);
  if(X.saque)ok(Object.keys(X.saque).every(i=>/^semente_(trigo|tomate|erva)$|^madeira$|^pedra$/.test(i)),b.id+': saque desconhecido');antes=m;
 }
 X.escolhe('abismo');p.bossRushMode=true;ok(mede().risco===1&&X.ouro===1,'o Modo Chefão não usa destino');p.bossRushMode=false;ok(X.vida===1.6,'o destino se perdeu depois do Modo Chefão');
 X.escolhe('nada');ok(X.atual.id==='castelo','destino inventado');
 const d=mundo();roda(d,ler('src/combat/damage-system.js'));const conta=m=>d.CampaignDamageSystem.create({getDestinationDamageMultiplier:()=>m}).calculatePlayerDamage({},100);
 ok(conta(1)===100&&Math.abs(conta(1.45)-145)<1e-9,'o dano do destino precisa cair no herói');
 for(const [f,t] of [['src/enemies/enemy.js','MXDestino?.vida'],['src/campaign/campaign-system.js','MXDestino?.vida'],['src/campaign/campaign-system.js','MXDestino?.ritmo'],['src/campaign/campaign-runtime.js','MXDestino?.vida'],['src/pets/companions.js','MXDestino?.vida'],['src/world/coins.js','MXDestino?.ouro'],['src/progression/persistent-data.js','MXDestino?.achados'],['src/combat/campaign-damage.js','MXDestino?.dano'],['src/ui/char-select.js',"MXDestino.escolhe('castelo')"]])ok(ler(f).includes(t),f+' ignora o destino: '+t);
 ok(!/_biomeMod/.test(ler('src/blessings/blessing-runtime.js')+ler('src/core/game-session.js')),'o destino voltou a dar dano de graça ao herói');
}

/* ── Missão dos pets: só volta depois de uma partida ── */
{
 const s=ler('src/pets/companions.js'),m=mundo({CampBonds:{data:{trips:4}}});
 roda(m,trecho(s,'const EXPEDITION_DURATION','const EXPEDITION_REWARDS')+'\nglobalThis.pronta=petMissionReady;');
 ok(!m.pronta({ida:4}),'a missão rendeu sem jogar');m.CampBonds.data.trips=5;ok(m.pronta({ida:4}),'a missão não voltou depois da partida');
 ok(m.pronta({startTime:Date.now()-301000})&&!m.pronta({startTime:Date.now()}),'missão de salvamento antigo se perdeu');
}

/* ── Chama do mesmo rastro renova em vez de empilhar ── */
{
 const m=mundo({firePatches:[]});roda(m,ler('src/combat/fire-patches.js'));const dono={},c=(x,k='bow',o=dono)=>m.acenderChao({x,y:0,timer:3000,dmgPerSec:5,noStackKey:k,owner:o});
 c(0);m.firePatches[0].timer=900;c(8);ok(m.firePatches.length===1&&m.firePatches[0].timer===3000,'chama no mesmo lugar precisa renovar');
 c(20);c(0,'axe');c(0,'bow',{});m.acenderChao({x:0,y:0,timer:900});m.acenderChao({x:0,y:0,timer:900});ok(m.firePatches.length===6,'chama de outro lugar, arma ou dono não pode sumir');
}

/* ── Travamento das ondas 26+: o efeito de corte e o golpe do grumete usavam o mesmo campo ── */
for(const corte of [undefined,{t:0,k:.5},123]){
 const heroi={x:340,y:300,radius:14,dano:0,takeDmg(d){this.dano+=d}};
 const navio=mundo({campaignSharedPlayers:()=>[heroi],campaignStatusEffects:{updateEnemy:()=>1},spawnParts(){},enemies:[],MXWorld:{w:900,h:600}});roda(navio,ler('src/enemies/pirates.js'));
 const e={type:'grumete',x:300,y:300,radius:12,speed:120,damage:9,hp:50,maxHp:50,dir:'down'};
 let golpes=0;for(let i=0;i<400;i++){if(e._pir==='bote')e._corte=corte;const antes=heroi.dano;navio.MXPirates.step(e,1/60,heroi.x,heroi.y);if(heroi.dano>antes)golpes++}
 ok(golpes>=1&&golpes<=6,`grumete com efeito de corte ${JSON.stringify(corte)}: ${golpes} golpes em 6,7 s`);
}

/* ── Conquistas não copiam mais a partida inteira a cada golpe ── */
const conq=ler('src/progression/achievement-system.js');
for(const f of ['onDamage','onEnemyKilled','onCritical']){const i=conq.indexOf('function '+f+'(');ok(i>0&&!conq.slice(i,conq.indexOf('\n  function ',i+9)).includes('getSnapshot'),f+' voltou a copiar a partida a cada golpe')}

/* ── Pet selvagem depois de onda de chefe: a onda precisa poder acabar de novo ── */
ok(/\}else if\(campaignBossWave&&!bossMajor&&bossSpawnedThisWave&&wave!==CAMPAIGN_LAST_WAVE\)\{[^}]*if\(endWave\(\)\) return;/.test(ler('src/core/game-loop.js')),'onda de chefe sem chefe volta a prender a partida')

/* ── A magia das bênçãos fere, mas chefe e pet morrem pelas próprias mãos (prêmio, segunda vida, captura) ── */
{
 let abates=0;const b=mundo({particles(){},notifyBlessingKill:()=>abates++});b.global=b;
 roda(b,trecho(ler('src/blessings/blessing-system.js'),'function secondaryDamage(','function heal('));
 const chefe={hp:30,dead:false,takeDmg(d){this.hp-=d}},bicho={hp:30,dead:false,takeDmg(d){this.hp-=d;if(this.hp<=0)this.dead=true}},caixa={hp:30,dead:false};
 for(const a of [chefe,bicho,caixa])b.secondaryDamage({idx:0,cardEffects:{}},a,50);
 ok(chefe.hp<=0&&!chefe.dead,'a bênção voltou a matar o chefe à força: ele perde o prêmio');
 ok(bicho.dead&&caixa.dead&&abates===3,'a bênção precisa seguir contando os abates');
}

/* ── O servo do Necromante: nasce sozinho, fica fora do limite e volta depois de cair ── */
{
 const n=mundo({performance:{now:()=>0}});roda(n,ler('src/classes/necromancer/necromancer-data.js'));roda(n,ler('src/classes/necromancer/necromancer-system.js'));
 const N=n.NecromancerSystem,alvo={x:900,y:400,hp:1e9,maxHp:1e9,radius:14,damage:0,dead:false,takeDmg(){}},p={idx:0,classId:'necromancer',x:600,y:400,hp:120,maxHp:120,dmg:34,dead:false,shopEffects:{}};let alvos=[];
 N.configure({servo:true,getTargets:()=>alvos,getPlayers:()=>[p],modifyDamage:(o,a,d)=>d,notifyDamage(){},notifyHit(){},spawnParts(){},playSfx(){},getGlobalAttackSpeedBonus:()=>0,getGlobalCritChance:()=>0});
 N.resetRun([p]);const servos=()=>N.stateFor(p).summons.filter(s=>s.servo&&!s.dead),passa=s=>{for(let i=0;i<s*20;i++)N.update(.05)};
 passa(3);ok(servos().length===0,'servo só aparece com inimigo por perto');
 alvos=[alvo];passa(2);ok(servos().length===1&&N.getHud(p).permanent===0,'o servo precisa nascer sozinho e fora do limite do exército');
 servos()[0].hp=0;passa(4);ok(servos().length===0,'o servo voltou cedo demais');passa(12);ok(servos().length===1,'o servo precisa voltar');passa(20);ok(servos().length===1,'um servo por vez');
}
console.log(`OK: balanceamento das dificuldades, moedas, chefes, vila, servo e navio (${total} verificações).`);
