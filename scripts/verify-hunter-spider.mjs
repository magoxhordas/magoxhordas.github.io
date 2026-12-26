import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { readGameHtml } from './lib/game-html.cjs';

const root=path.resolve(import.meta.dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
const source=read('src/campaign/campaign-objectives.js');
let checks=0;
const ok=(value,message)=>{assert.ok(value,message);checks++;};
const equal=(actual,expected,message)=>{assert.equal(actual,expected,message);checks++;};
const close=(actual,expected,message)=>ok(Math.abs(actual-expected)<1e-7,`${message}: ${actual} != ${expected}`);
function harness(options={}){
  const hits=[],notices=[],spriteCalls=[];
  const players=[0,1].map(idx=>({idx,x:idx?330:350,y:310,radius:16,hp:100,maxHp:100,dead:false}));
  let wave=9,bossRush=false,dungeon=false;
  const ctx={console,performance:{now:()=>0}};ctx.window=ctx;
  vm.createContext(ctx);
  // O corpo é o de verdade: aqui só guardamos que pose ele escolheu.
  vm.runInContext(read('src/bosses/hunter-spider-frames.js'),ctx);vm.runInContext(read('src/bosses/hunter-spider.js'),ctx);
  {const poseReal=ctx.MXCacadora.pose;ctx.MXCacadora.pinta=(c,t,S,time)=>{ctx.tempos=S;spriteCalls.push(poseReal(t,S,time));return true;};}
  if(options.pixelFx)vm.runInContext(read('src/rendering/pixel-fx.js'),ctx);
  vm.runInContext(source,ctx);
  let damage=null;
  if(options.realDamage){
    vm.runInContext(read('src/combat/damage-system.js'),ctx);
    damage=ctx.CampaignDamageSystem.create({getDifficulty:()=>({playerArmorCap:.5})});
    players.forEach(pl=>{pl.dmgReduce=options.armor||0;pl.inv=false;});
  }
  const system=ctx.CampaignObjectives.create({
    getPlayers:()=>players,getWave:()=>wave,getObjectiveHpScale:()=>1,
    isBossRush:()=>bossRush,isDungeon:()=>dungeon,
    damagePlayer:(player,amount)=>{hits.push({idx:player.idx,amount});damage?.damagePlayer(player,amount);},spawnNotice:(x,y,text)=>notices.push(text),
  });
  system.startWave(9);const spider=system.getCombatTargets()[0];
  spider.x=120;spider.y=310;spider.phaseTimer=Infinity;spider.chargeTimer=Infinity;spider.silkTimer=Infinity;spider.attackTimer=Infinity;
  spider.spitTimer=Infinity;spider.lassoTimer=Infinity;spider.dropTimer=Infinity;
  return {system,spider,players,hits,notices,spriteCalls,ctx,
    setWave(value){wave=value;},setBossRush(value){bossRush=value;},setDungeon(value){dungeon=value;}};
}
function startCharge(h){h.spider.chargeTimer=0;h.system.update(0);}
function armSilk(h){h.spider.silkTimer=0;h.system.update(0);h.system.update(.65);}

// Marca o percurso antes de atacar, sem movimento/dano durante os 800 ms de aviso.
let h=harness();startCharge(h);
equal(h.spider.maxHp,3000,'Vida-base solicitada deve permanecer');
equal(h.spider.combatState,'charge_wind','Investida precisa de preparação');
const destination={...h.spider.charge.end};
h.players.forEach(pl=>{pl.x=200;pl.y=430;});
h.system.update(.799);
equal(h.spider.x,120,'Não andar durante o aviso');equal(h.hits.length,0,'Aviso não causa dano');
equal(h.spider.combatState,'charge_wind','Aviso não pode terminar antes de 800 ms');
h.system.update(.001);equal(h.spider.combatState,'charge_dash','Investida deve iniciar após o aviso');
equal(h.spider.charge.end.x,destination.x,'Destino não pode seguir o jogador');
equal(h.spider.charge.end.y,destination.y,'Direção não pode seguir o jogador');
h.system.update(1);
equal(h.spider.x,destination.x,'Investida deve terminar no destino marcado');
equal(h.spider.y,destination.y,'Investida deve preservar trajetória reta');
equal(h.hits.length,0,'Jogador fora do corredor deve conseguir esquivar');
equal(h.spider.combatState,'charge_recover','Investida deve abrir contra-ataque');
h.spider.takeDmg(100);equal(h.spider.hp,2900,'Aranha continua vulnerável durante a recuperação');
h.system.update(.999);equal(h.spider.combatState,'charge_recover','Recuperação deve durar um segundo');
equal(h.spider.x,destination.x,'Aranha deve ficar parada na recuperação');
h.system.update(.001);equal(h.spider.combatState,'hunt','Retorna à perseguição após recuperar');

// Colisão contínua: atravessar dois heróis em um frame lento acerta ambos, só uma vez.
h=harness();h.players[0].x=220;h.players[1].x=255;h.players[1].maxHp=200;
startCharge(h);h.system.update(.8);h.system.update(.25);h.system.update(.25);
equal(h.hits.filter(hit=>hit.idx===0).length,1,'P1 deve receber um único acerto por investida');
equal(h.hits.filter(hit=>hit.idx===1).length,1,'P2 deve receber um único acerto por investida');
close(h.hits.find(hit=>hit.idx===0).amount,32,'Dano deve respeitar limite de 32%');
close(h.hits.find(hit=>hit.idx===1).amount,48,'Dano deve respeitar teto de 48');
h.system.update(.1);equal(h.hits.length,2,'Contato após a investida não pode repetir dano');

// Integra os três ataques com a vida real do herói, armadura e invulnerabilidade.
function hitWith(h,kind){
  h.players[1].dead=true;h.players[0].x=145;h.players[0].y=310;
  if(kind==='bite'){h.spider.attackTimer=0;h.system.update(0);}
  else if(kind==='phase'){h.spider.phaseTimer=0;h.system.update(0);h.system.update(.68);h.system.update(0);}
  else {startCharge(h);h.system.update(.8);h.system.update(.5);}
}
for(const [kind,base,cap] of [['bite',30,.22],['phase',40,.28],['charge',48,.32]]){
  for(const maxHp of [80,100,250])for(const armor of [0,.5]){
    h=harness({realDamage:true,armor});Object.assign(h.players[0],{hp:maxHp,maxHp});
    hitWith(h,kind);
    const raw=Math.min(base,maxHp*cap);
    equal(h.hits.length,1,`${kind}: apenas um acerto`);
    close(h.hits[0].amount,raw,`${kind}: dano e teto percentual`);
    close(h.players[0].hp,maxHp-raw*(1-armor),`${kind}: armadura preservada`);
    ok(h.players[0].inv&&h.players[0].invT===600,`${kind}: proteção após dano preservada`);
    equal(h.spider.maxHp,3000,`${kind}: vida da aranha não pode mudar`);
    if(kind==='bite')equal(h.spider.attackTimer,950,'Aumento de dano não pode acelerar mordidas');
  }
  h=harness({realDamage:true});Object.assign(h.players[0],{inv:true,_dashActive:true});
  hitWith(h,kind);equal(h.players[0].hp,100,`${kind}: dash deve continuar evitando dano`);
}

// Destinos válidos nos cantos; sem NaN quando alvo e chefe compartilham a posição.
for(const [x,y,px,py] of [[40,210,10,10],[600,456,640,500],[40,456,590,220],[320,300,320,300]]){
  h=harness();Object.assign(h.spider,{x,y});h.players.forEach(pl=>Object.assign(pl,{x:px,y:py}));
  startCharge(h);h.system.update(.8);h.system.update(1);
  ok(Number.isFinite(h.spider.x)&&Number.isFinite(h.spider.y),'Posição deve ser finita');
  ok(h.spider.x>=40&&h.spider.x<=600&&h.spider.y>=210&&h.spider.y<=456,'Investida não pode sair da arena');
  ok(!h.spider.charge||h.spider.charge.length<=270.000001,'Investida não pode ultrapassar alcance máximo');
}

// Teias possuem preparação, duração e área próprias; não são alvos/estruturas extras.
h=harness();h.spider.silkTimer=0;h.system.update(0);
equal(h.spider.combatState,'silk_wind','Aranha deve animar a tecelagem');
equal(h.spider.silkTraps.length,3,'Máximo de três armadilhas por leva');
equal(h.system.getCombatTargets().length,1,'Teias não devem roubar mira nem gerar recompensas');
const trap=h.spider.silkTraps[0];
h.players.forEach(pl=>Object.assign(pl,{x:trap.x,y:trap.y}));
h.system.update(.649);close(h.system.movementMultiplier(h.players[0]),1,'Aviso da teia não deve desacelerar');
h.system.update(.001);
close(trap.lifeMs,6000,'Vida ativa da teia deve ser de seis segundos');
for(const pl of h.players)close(h.system.movementMultiplier(pl),.7,'Teia deve reduzir velocidade em 30%, inclusive P2');
equal(h.hits.length,0,'Teias não devem causar dano');
h.players[0]._campaignWebSlow=.15;h.players[0].campaignWebTimer=900;
close(h.system.movementMultiplier(h.players[0]),.7,'Lentidões de teia não devem multiplicar entre si');
delete h.players[0]._campaignWebSlow;h.players[0].campaignWebTimer=0;
h.spider.silkTimer=0;h.system.update(.01);
equal(h.spider.silkTraps.length,3,'Uma nova leva não pode acumular sobre a anterior');
Object.assign(h.players[0],{x:0,y:470});h.system.update(.01);
close(h.system.movementMultiplier(h.players[0]),1,'Lentidão deve acabar ao sair da teia');
close(h.system.movementMultiplier(h.players[1]),.7,'P2 deve continuar lento enquanto está na teia');
h.spider.silkTimer=Infinity;h.system.update((trap.lifeMs+1)/1000);
equal(h.spider.silkTraps.length,0,'Teias devem expirar');
close(h.system.movementMultiplier(h.players[1]),1,'Expiração deve retirar lentidão');

// Todas as saídas apagam efeitos, inclusive a flag de um P2 que morreu sobre a teia.
for(const finish of ['death','wave-end','wave-change','chapter','run-end','boss-rush','dungeon']){
  h=harness();armSilk(h);const t=h.spider.silkTraps[0];
  h.players.forEach(pl=>Object.assign(pl,{x:t.x,y:t.y}));h.system.update(.01);
  h.players[1].dead=true;
  if(finish==='death')h.spider.takeDmg(h.spider.hp);
  else if(finish==='wave-end')h.system.onWaveEnd(9);
  else if(finish==='wave-change'){h.setWave(10);h.system.startWave(10);}
  else if(finish==='boss-rush'){h.setBossRush(true);h.system.startWave(9);}
  else if(finish==='dungeon'){h.setDungeon(true);h.system.startWave(9);}
  else h.system.cleanup(finish);
  equal(h.spider.silkTraps.length,0,`${finish}: sem teias residuais`);
  equal(h.spider.charge,null,`${finish}: sem trajetória residual`);
  for(const pl of h.players)ok(pl._campaignSilkSlow===undefined,`${finish}: sem lentidão residual em P${pl.idx+1}`);
  const before=h.hits.length;h.system.update(2);equal(h.hits.length,before,`${finish}: sem dano tardio`);
}
h=harness();startCharge(h);h.spider.takeDmg(9999);h.system.update(1);
equal(h.hits.length,0,'Morte durante a preparação deve cancelar a investida');
ok(h.system.canEndWave(9),'Novos golpes não podem impedir encerramento da onda');

// Renderer real: corredor, fios, animações existentes e pilha do canvas balanceada.
const calls=[];let depth=0;
const drawing={save(){depth++;},restore(){depth--;ok(depth>=0,'restore extra no canvas');}};
for(const method of ['beginPath','ellipse','fill','moveTo','lineTo','stroke','fillRect','setLineDash','closePath','arc','translate','scale']){
  drawing[method]=(...args)=>{calls.push([method,...args]);for(const arg of args)if(typeof arg==='number')ok(Number.isFinite(arg),`Coordenada inválida: ${method}`);};
}
h=harness();startCharge(h);h.system.draw(drawing,1000);
ok(calls.some(([name,dash])=>name==='setLineDash'&&dash.length===2),'Corredor de aviso deve estar desenhado');
equal(h.spriteCalls.at(-1)[0],'encolhe','Aranha se encolhe antes da investida');
equal(depth,0,'Canvas deve restaurar transformações após o desenho');
h.system.update(.8);h.system.update(.05);h.system.draw(drawing,1800);
equal(h.spriteCalls.at(-1)[0],'corre','Investida deve usar a corrida');
h=harness();h.spider.silkTimer=0;h.system.update(0);h.system.draw(drawing,2000);
equal(h.spriteCalls.at(-1)[0],'tece','Tecelagem deve usar a animação de tecer');
equal(depth,0,'Desenho de teias não deve vazar transparência/transformações');

// Quatro minutos de combate simulado: todas as habilidades aparecem sem crescer arrays.
h=harness();Object.assign(h.spider,{phaseTimer:3000,chargeTimer:4800,silkTimer:1600,attackTimer:850,spitTimer:6000,lassoTimer:9000,dropTimer:12500});
const states=new Set();
for(let frame=0;frame<14400;frame++){
  const t=frame/60;
  h.players.forEach((pl,i)=>{pl.x=320+Math.cos(t*.8+i)*180;pl.y=330+Math.sin(t*.6+i)*90;});
  h.system.update(1/60);states.add(h.spider.combatState);
  if(frame%30===0){
    ok(h.spider.silkTraps.length<=3,'Combate longo não pode acumular mais de três teias');
    ok(h.spider.silkTraps.every(t=>t.lifeMs>0&&Number.isFinite(t.x+t.y)),'Teias devem ter estado válido');
    ok(Number.isFinite(h.spider.x+h.spider.y),'Aranha deve manter posição válida');
    ok(!h.spider.charge||h.spider.charge.hit.size<=2,'Investida não pode acumular referências a jogadores');
    ok(h.spider.puddles.length<=9&&h.spider.globs.length<=7,'Veneno não pode acumular sem limite');
  }
}
for(const state of ['hunt','phase_wind','phase_strike','charge_wind','charge_dash','charge_recover','silk_wind',
  'spit_wind','spit_recover','lasso_wind','lasso_throw','drop_rise','drop_stalk','drop_lock','drop_fall','drop_land']){
  ok(states.has(state),`Habilidade bloqueada pela sequência: ${state}`);
}
h.system.cleanup('run-end');equal(h.spider.silkTraps.length,0,'Simulação deve terminar sem teias');
const html=readGameHtml();
const loop=html.slice(html.indexOf('function loop(ts){'),html.indexOf('campaignObjectives.update(dt);'));
ok(loop.includes("state==='paused'")&&loop.includes('return;'),'Pausa deve retornar antes de avançar objetivos');
const codex=read('src/ui/menu-codex-system.js');
ok(codex.includes("['Investida da Caçadora'")&&codex.includes("['Armadilhas de Seda'"),'Códex deve explicar os dois golpes');
for(const golpe of ['Cuspe Peçonhento','Laço de Seda','Emboscada do Alto','Fúria da Caçadora'])ok(codex.includes(`['${golpe}'`),`Códex deve explicar ${golpe}`);

// ── Cuspe Peçonhento: marcas antes, gotas na marca, poça que envenena e deixa lento ──
function soP1(h,x=300,y=310){h.players[1].dead=true;Object.assign(h.players[0],{x,y});}
h=harness();soP1(h);h.spider.spitTimer=0;h.system.update(0);
equal(h.spider.combatState,'spit_wind','Cuspe precisa de aviso');
equal(h.spider.spit.marks.length,5,'Fora da fúria o cuspe tem cinco gotas');
const marcas=h.spider.spit.marks.map(m=>({x:m.x,y:m.y}));
h.system.update(.699);equal(h.spider.globs.length,0,'Nada sai da boca durante o aviso');equal(h.hits.length,0,'Aviso do cuspe não fere');
h.system.update(.001);equal(h.spider.combatState,'spit_recover','Cuspe sai ao fim do aviso');equal(h.spider.globs.length,5,'Uma gota por marca');
h.system.update(.4);equal(h.hits.length,0,'Gota em voo não fere');
h.system.update(.4);
equal(h.spider.globs.length,0,'Todas as gotas caem');equal(h.spider.puddles.length,5,'Cada gota vira uma poça');
ok(h.spider.puddles.every((p,i)=>p.x===marcas[i].x&&p.y===marcas[i].y),'As gotas caem exatamente nas marcas mostradas');
equal(h.hits.length,1,'Quem estava sobre uma marca leva um acerto');close(h.hits[0].amount,16,'Gota respeita o teto de 16% da vida');
equal(h.spider.combatState,'hunt','Depois do cuspe ela volta a caçar');
close(h.system.movementMultiplier(h.players[0]),.8,'Poça deixa 20% mais lento');
ok(h.players[0].venenoT>=1400,'Poça envenena quem pisa nela');
Object.assign(h.players[0],{x:300,y:440});h.system.update(.01);close(h.system.movementMultiplier(h.players[0]),1,'Sair da poça tira a lentidão');
h.system.update(4.2);equal(h.spider.puddles.length,0,'Poças secam em 4,2 s');
h=harness();soP1(h);h.spider.spitTimer=0;h.system.update(0);Object.assign(h.players[0],{x:300,y:440});
h.system.update(.7);h.system.update(.8);equal(h.hits.length,0,'Sair de cima da marca durante o aviso evita o cuspe');

// ── Laço de Seda: direção travada, esquiva atravessa, fisgado é puxado e mordido ──
h=harness();soP1(h);h.spider.lassoTimer=0;h.system.update(0);
equal(h.spider.combatState,'lasso_wind','Laço precisa de aviso');
const laco={nx:h.spider.lasso.nx,ny:h.spider.lasso.ny};
h.players[0].y=328;h.system.update(.649);
equal(h.spider.combatState,'lasso_wind','Aviso do laço dura 650 ms');equal(h.hits.length,0,'Aviso do laço não fere');
ok(h.spider.lasso.nx===laco.nx&&h.spider.lasso.ny===laco.ny,'Direção do laço não segue o herói');
h.system.update(.001);equal(h.spider.combatState,'lasso_throw','Fio sai ao fim do aviso');
for(let i=0;i<20&&h.spider.combatState==='lasso_throw';i++)h.system.update(.05);
equal(h.spider.combatState,'lasso_pull','Fio que encosta no herói prende');
const antesX=h.players[0].x;h.system.update(.05);ok(h.players[0].x<antesX,'Herói fisgado é puxado até a aranha');
for(let i=0;i<20&&h.spider.combatState==='lasso_pull';i++)h.system.update(.05);
equal(h.hits.length,1,'Laço termina em uma única mordida');close(h.hits[0].amount,24,'Mordida do laço respeita 24% da vida');
ok(Math.hypot(h.players[0].x-h.spider.x,h.players[0].y-h.spider.y)<=h.spider.radius+16+5,'Herói chega à boca da aranha');
equal(h.spider.combatState,'hunt','Depois do laço ela volta a caçar');equal(h.spider.lasso,null,'Laço não fica pendurado');
h=harness();soP1(h,300,310);Object.assign(h.players[0],{inv:true,_dashActive:true});h.spider.lassoTimer=0;h.system.update(0);
for(let i=0;i<40&&h.spider.combatState!=='hunt';i++)h.system.update(.05);
equal(h.hits.length,0,'A esquiva atravessa o fio');equal(h.players[0].x,300,'Quem esquiva não é puxado');
h=harness();soP1(h,130,330);h.spider.lassoTimer=0;h.system.update(0);
equal(h.spider.combatState,'hunt','Colado nela o laço não sai');ok(h.spider.lassoTimer>0,'Laço espera para tentar de novo');

// ── Emboscada do Alto: some, a sombra persegue, trava e cai ──
h=harness();soP1(h);h.spider.dropTimer=0;h.system.update(0);
equal(h.spider.combatState,'drop_rise','Emboscada começa subindo');
equal(h.system.getCombatTargets().length,0,'No alto ela não é alvo');
h.spider.takeDmg(100);equal(h.spider.hp,3000,'No alto ela não leva dano');
h.system.update(.52);equal(h.spider.combatState,'drop_stalk','Depois de subir, a sombra persegue');
let sx=h.spider.x,sy=h.spider.y;h.system.update(.5);
ok(Math.hypot(h.spider.x-sx,h.spider.y-sy)<=70.001,'A sombra anda no máximo 140 px/s');
ok(h.spider.x>sx,'A sombra vai na direção do herói');
h.system.update(1);equal(h.spider.combatState,'drop_lock','A sombra trava antes da queda');
sx=h.spider.x;sy=h.spider.y;Object.assign(h.players[0],{x:sx,y:sy});
h.players[0].x+=40;h.system.update(.3);equal(h.spider.x,sx,'Travada, a sombra não segue mais');
h.players[0].x=sx;h.system.update(.25);equal(h.spider.combatState,'drop_fall','Depois do aviso ela despenca');
h.system.update(.16);equal(h.spider.combatState,'drop_land','A queda termina no chão');
equal(h.hits.length,1,'Quem ficou na sombra leva a queda');close(h.hits[0].amount,30,'Queda respeita 30% da vida');
equal(h.system.getCombatTargets().length,1,'No chão ela volta a ser alvo');equal(h.spider.drop.stuck,false,'Quem acerta não fica enroscada');
h.system.update(.45);equal(h.spider.combatState,'hunt','Depois da queda ela volta a caçar');
h=harness();soP1(h);h.spider.dropTimer=0;h.system.update(0);h.system.update(.52);h.system.update(1.5);
Object.assign(h.players[0],{x:h.spider.x+200,y:h.spider.y});h.system.update(.55);h.system.update(.16);
equal(h.hits.length,0,'Quem sai da sombra escapa da queda');ok(h.spider.drop.stuck,'Errar a queda deixa a aranha enroscada');
h.spider.takeDmg(100);close(h.spider.hp,2875,'Enroscada ela sofre 25% a mais');
h.system.update(1.3);equal(h.spider.combatState,'hunt','Ela se solta depois de 1,3 s');
h.spider.takeDmg(100);close(h.spider.hp,2775,'Solta, o dano volta ao normal');

// ── Fúria: abaixo da metade da vida ──
h=harness();soP1(h);h.spider.hp=1199;h.system.update(0);
ok(h.spider.fury&&h.spider._furia,'Abaixo de 50% ela entra em fúria');ok(h.notices.includes('A CAÇADORA ENFURECEU'),'Fúria é anunciada');
h.spider.spitTimer=0;h.system.update(0);equal(h.spider.spit.marks.length,7,'Na fúria o cuspe tem sete gotas');
close(h.spider.spitTimer,7600*.75,'Na fúria a recarga cai 25%');

// ── Saídas no meio dos golpes novos: nada fica para trás ──
for(const finish of ['death','wave-end','cleanup']){
  for(const golpe of ['spit','lasso','drop']){
    h=harness();soP1(h);
    if(golpe==='spit'){h.spider.spitTimer=0;h.system.update(0);h.system.update(.7);h.system.update(.8);}
    else if(golpe==='lasso'){h.players[0].y=328;h.spider.lassoTimer=0;h.system.update(0);h.system.update(.65);h.system.update(.2);}
    else {h.spider.dropTimer=0;h.system.update(0);h.system.update(.6);}
    if(finish==='death'){h.spider.airborne=false;h.spider.damageable=true;h.spider.takeDmg(h.spider.hp);}
    else if(finish==='wave-end')h.system.onWaveEnd(9);else h.system.cleanup('run-end');
    ok(!h.spider.globs.length&&!h.spider.puddles.length&&!h.spider.lasso&&!h.spider.drop&&!h.spider.airborne,`${finish}/${golpe}: golpe limpo`);
    for(const pl of h.players)ok(pl._campaignVenomSlow===undefined,`${finish}/${golpe}: sem lentidão de veneno`);
    const antes=h.hits.length;h.system.update(2);equal(h.hits.length,antes,`${finish}/${golpe}: sem dano tardio`);
  }
}

// ── Desenho dos golpes novos: só blocos de pixel, sem círculo, pilha do canvas em ordem ──
{
  const chamadas=[];let nivel=0,ruim=null;
  const tela={save(){nivel++;},restore(){nivel--;ok(nivel>=0,'restore extra no canvas');}};
  for(const m of ['beginPath','ellipse','fill','moveTo','lineTo','stroke','fillRect','setLineDash','closePath','arc','translate','scale'])
    tela[m]=(...args)=>{chamadas.push(m);for(const a of args)if(typeof a==='number'&&!Number.isFinite(a))ruim=m;};
  const visto=new Set();
  const g=harness({pixelFx:true});soP1(g);
  Object.assign(g.spider,{phaseTimer:3000,chargeTimer:4800,silkTimer:1600,attackTimer:850,spitTimer:2600,lassoTimer:5200,dropTimer:0});
  g.spider.hp=1100;
  for(let f=0;f<1200;f++){
    const t=f/60;Object.assign(g.players[0],{x:320+Math.cos(t*.9)*150,y:330+Math.sin(t*.7)*80});
    g.system.update(1/60);chamadas.length=0;g.system.draw(tela,f*16);
    const st=g.spider.combatState;visto.add(st);
    if(/^(phase_wind|spit_|lasso_|drop_)/.test(st))ok(!chamadas.includes('arc'),`${st}: nada de círculo no desenho`);
    if(g.spider.airborne)ok(!chamadas.includes('ellipse'),`${st}: sombra no alto é de pixel`);
    if(/^(spit_wind|lasso_throw|drop_stalk)$/.test(st))ok(chamadas.filter(c=>c==='fillRect').length>20,`${st}: o golpe aparece na tela`);
    equal(nivel,0,`${st}: canvas restaurado`);
  }
  ok(!ruim,`Coordenada inválida no desenho: ${ruim}`);
  for(const st of ['phase_wind','spit_wind','lasso_wind','drop_stalk'])ok(visto.has(st),`Desenho não passou por ${st}`);
}
// ── Duelo do Modo Chefão: a mesma Caçadora, sem nada da campanha ──
{
  const dctx={console};dctx.window=dctx;
  vm.createContext(dctx);vm.runInContext(source,dctx);
  const heroi={idx:0,x:350,y:310,radius:16,hp:100,maxHp:100,dead:false};
  const vitorias=[],huds=[];
  const duelo=dctx.CampaignObjectives.create({
    getPlayers:()=>[heroi],getWave:()=>1,getObjectiveHpScale:()=>3,
    isBossRush:()=>true,isDungeon:()=>false,isCampaignActive:()=>false,
    damagePlayer:(pl,amount)=>{pl.hp=Math.max(0,pl.hp-amount);},
    onDuelWon:(id,alvo)=>vitorias.push([id,alvo]),setHud:view=>huds.push(view),
  });
  equal(duelo.startWave(9),false,'Modo Chefão não abre a onda 9 da campanha');
  equal(duelo.getCombatTargets().length,0,'Sem duelo, o Modo Chefão não tem alvos de objetivo');
  heroi._campaignVenomSlow=.2;
  equal(duelo.movementMultiplier(heroi),1,'Sem duelo, o Modo Chefão ignora a lentidão de objetivo');
  equal(duelo.startDuel('nao_existe'),null,'Duelo desconhecido não cria nada');
  const alvo=duelo.startDuel('hunter_spider',{hp:3600});
  equal(alvo?.kind,'hunter_spider','Duelo cria a Aranha Caçadora');
  equal(alvo.maxHp,3600,'Vida do duelo vem da fila, sem a escala da campanha');
  equal(duelo.getCombatTargets()[0],alvo,'Heróis acertam a Caçadora no duelo');
  equal(duelo.isDuelActive(),true,'Duelo ativo segura a fila');
  equal(huds.at(-1)?.kicker,'DUELO','Painel diz DUELO, não objetivo de onda');
  close(duelo.movementMultiplier(heroi),.8,'No duelo a poça de veneno deixa lento');
  delete heroi._campaignVenomSlow;
  // Luta de verdade: a IA anda pelos golpes e nada vira NaN.
  const estados=new Set();
  for(let i=0;i<1500;i++){
    duelo.update(1/60);estados.add(String(alvo.combatState).split('_')[0]);
    if(i%90===0){heroi.x=200+((i*37)%260);heroi.y=260+((i*53)%180);}
    if(heroi.hp<=0)heroi.hp=heroi.maxHp;
  }
  ok(Number.isFinite(alvo.x)&&Number.isFinite(alvo.y),'Caçadora continua com posição válida no duelo');
  ok(estados.size>=3,`Caçadora deve usar vários golpes no duelo: ${[...estados].join(',')}`);
  heroi._campaignVenomSlow=.2;
  alvo.takeDmg(1e6);
  equal(vitorias.length,1,'Vitória do duelo é avisada uma vez');
  equal(vitorias[0][0],'hunter_spider','Vitória informa qual duelo terminou');
  equal(vitorias[0][1],alvo,'Vitória entrega a Caçadora derrotada');
  equal(duelo.isDuelActive(),false,'Duelo vencido libera a fila');
  equal(heroi._campaignVenomSlow,undefined,'Vencer limpa o veneno do herói');
  equal(alvo.globs.length+alvo.puddles.length,0,'Vencer apaga gotas e poças');
  alvo.takeDmg(10);equal(vitorias.length,1,'Golpe no corpo não repete a vitória');
  // Sair no meio do duelo (próximo chefe, morte, menu) limpa tudo.
  const outra=duelo.startDuel('hunter_spider',{hp:3600});
  outra.spitTimer=0;outra.gapTimer=0;
  for(let i=0;i<120;i++)duelo.update(1/60);
  heroi._campaignWebSlow=1;
  duelo.cleanup('chapter');
  equal(duelo.getCombatTargets().length,0,'Trocar de chefe tira a Caçadora da arena');
  equal(duelo.isDuelActive(),false,'Trocar de chefe encerra o duelo');
  equal(heroi._campaignWebSlow,undefined,'Trocar de chefe limpa a teia do herói');
  equal(outra.globs.length+outra.puddles.length,0,'Trocar de chefe apaga gotas e poças');
  equal(vitorias.length,1,'Sair do duelo não conta vitória');
}

// ── Visual e barra de vida: toda situação da luta tem pose própria, dentro da folha, nas três vistas ──
{
  h=harness({pixelFx:true});soP1(h);const {MXCacadora:M,MXCacadoraFolhas:D}=h.ctx,folha=fs.readFileSync(path.join(root,'assets/bosses/huntress/corpo.png'));
  const W=folha.readUInt32BE(16),A=folha.readUInt32BE(20),usadas=new Set();
  for(const [estado,vistas] of Object.entries(D.mapa)){
    equal(vistas.length,3,estado+': frente, lado e costas');
    for(const v of vistas){equal(v.length,D.total[estado],estado+': contagem de quadros');for(const [x,y,w,a,ox,oy] of v)ok(x>=0&&y>=0&&x+w<=W&&y+a<=A&&ox<20&&ox+w>-20&&(estado==='sobe'||estado==='cai'||oy+a>-6&&oy<-30),estado+': quadro fora da folha ou longe do pé');}
  }
  Object.assign(h.spider,{phaseTimer:3000,chargeTimer:4800,silkTimer:1600,attackTimer:850,spitTimer:2600,lassoTimer:5200,dropTimer:9000});
  h.system.draw(drawing,0);const vistos=new Set();
  for(let f=0;f<7200;f++){
    const t=f/60;Object.assign(h.players[0],{x:320+Math.cos(t*.9)*170,y:330+Math.sin(t*.7)*80,hp:100});if(f===3000)h.spider.hp=1100;
    h.system.update(1/60);const s=h.spider,[e,i]=M.pose(s,h.ctx.tempos,f*16);vistos.add(e);
    ok(D.mapa[e]&&Number.isFinite(i)&&i>=0,`${s.combatState}: pose ${e} ${i}`);
    for(const tipo of ['boca','ponta']){const p=M.ponto(s,tipo);ok(Math.abs(p.x-s.x)<150&&Math.abs(p.y-s.y)<150,s.combatState+': '+tipo+' perto do corpo');}
  }
  for(const e of ['idle','walk','corre','mordida','cospe','tece','laco','encolhe','sobe','cai','furia'])ok(vistos.has(e),'Pose que nunca apareceu na luta: '+e);
  equal(h.system.getBossTarget(),h.spider,'Na onda 9 a Caçadora usa a barra grande de chefe');
  equal(h.system.bodyEnts({},0).length,1,'O corpo entra na fila de profundidade');
  const hud=read('src/ui/boss-hud.js');ok(/chefe\.kind==='hunter_spider'\) return CACADORA/.test(hud)&&hud.includes("icone: 'huntress'"),'Barra de chefe com o retrato novo, na onda 9 e no duelo');
  ok(read('src/core/game-loop.js').includes('campaignObjectives.getBossTarget?.()'),'A tela desenha a barra dela');
  // A queda é uma cena: a missão da onda só termina quando ela acaba.
  let fim=null;h.ctx.MXDerrota={toca:(alvo,f)=>{equal(alvo,h.spider,'A cena recebe a Caçadora');fim=f;return true},prepara(){}};
  h.spider.airborne=false;h.spider.damageable=true;h.spider.takeDmg(1e6);
  ok(typeof fim==='function'&&!h.system.canEndWave(9),'A onda espera a cena');equal(h.system.getBossTarget(),null,'Sem Caçadora, sem barra');
  fim();ok(h.system.canEndWave(9),'Depois da cena, a missão está cumprida');
}

console.log(`OK: Aranha Caçadora validou aviso, esquiva, colisão contínua, coop, seda, cuspe, laço, emboscada, fúria, limpeza, animações e quatro minutos simulados (${checks} verificações).`);
