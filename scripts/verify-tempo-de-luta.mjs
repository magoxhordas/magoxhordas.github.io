/* Efeitos e tiros contam tempo de luta, não tempo de relógio: pausar, abrir a loja ou ouvir o chefe
   não pode gastar um Eco nem apagar os tiros da tela. Junto: todo mapa tem um elite, e a Enxada
   ara as parcelas que encostam de verdade. Roda o código do jogo. */
import fs from 'node:fs';
import vm from 'node:vm';
let n=0;const ok=(c,m)=>{n++;if(!c)throw new Error('tempo de luta: '+m)};
const ler=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const trecho=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);ok(i>=0&&j>i,'trecho ausente: '+a);return s.slice(i,j)};
let relogio=1e6;
const mundo=(extra={})=>{const m={console,Math,Date:{now:()=>relogio},performance:{now:()=>relogio},setTimeout:()=>0,...extra};m.window=m.globalThis=m;return vm.createContext(m)};
const roda=(m,s,f)=>vm.runInContext(s,m,{filename:f});

/* ═══ O relógio da partida ═══ */
{
 const m=mundo({requestAnimationFrame:()=>0,cancelAnimationFrame(){},document:{addEventListener(){}},addEventListener(){}});
 roda(m,ler('src/core/game-runtime.js'),'game-runtime.js');
 const a=m.MXTempo.agora();ok(a>0,'zero seria lido como "sem horário"');
 relogio+=60000;ok(m.MXTempo.agora()===a,'o relógio andou com o jogo parado');
 m.MXTempo.passa(40);m.MXTempo.passa(-9);m.MXTempo.passa(NaN);ok(m.MXTempo.agora()===a+40,'o relógio precisa somar só o tempo do quadro');
 const laco=ler('src/core/game-loop.js'),i=laco.indexOf('MXTempo.passa(dt*1000)');
 ok(i>laco.indexOf('if(emCena){')&&i<laco.indexOf('player.update(dt,enemies)')&&laco.split('MXTempo.passa').length===2,'o relógio só anda no quadro de luta');
}

/* ═══ Tiros ═══ */
{
 const ctx=new Proxy({},{get:()=>()=>0,set:()=>true}),m=mundo({ctx,MXWorld:{w:9e5,h:9e5},spawnParts(){}});
 const bola='const BOLA_CULTISTA=',ini=ler('src/enemies/enemy-projectiles.js');
 roda(m,ini+'\n'+trecho(ler('src/bosses/boss-spider.js'),'class WebBlob','\n}\n')+'\n}\n'+trecho(ler('src/world/structures.js'),'class BeaconArrow','\n}\n')+'\n}\n'+trecho(ler('src/world/structures.js'),'class BallistaBolt','\n}\n')+'\n}\n'+
  ler('src/combat/projectile.js')+'\nObject.assign(globalThis,{EnemyProj,WebShotProj,AcidShotProj,HomingFireball,WebBlob,BeaconArrow,BallistaBolt,Proj});','tiros.js');
 ok(ini.includes(bola),'a bola do Cultista mudou de lugar');
 const alvo={x:5e5,y:5e5,dead:false},faz={EnemyProj:()=>new m.EnemyProj(4e5,4e5,0,5,'#fff','bola'),WebShotProj:()=>new m.WebShotProj(4e5,4e5,0),AcidShotProj:()=>new m.AcidShotProj(4e5,4e5,0,5),
  HomingFireball:()=>new m.HomingFireball(4e5,4e5,alvo,5),WebBlob:()=>new m.WebBlob(4e5,4e5,5e5,4e5),BeaconArrow:()=>new m.BeaconArrow(4e5,4e5,0,5),BallistaBolt:()=>new m.BallistaBolt(4e5,4e5,0,5),Proj:()=>new m.Proj(4e5,4e5,0,5,'#fff')};
 for(const [nome,novo] of Object.entries(faz)){
  const p=novo();p.update(.04);relogio+=30000;p.update(.04);ok(!p.dead,nome+' sumiu porque o jogo ficou pausado');
  let ms=80;while(!p.dead&&ms<9000){p.update(.04);ms+=40}ok(Math.abs(ms-p.life)<=80,`${nome} durou ${ms} ms de luta em vez de ${p.life}`);
 }
 // Nenhum tiro novo pode voltar a medir a própria vida pelo relógio do computador.
 const olha=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(f=>f.isDirectory()?olha(d+'/'+f.name):f.name.endsWith('.js')?[d+'/'+f.name]:[]);
 for(const f of olha('src'))ok(!/(Date|performance)\.now\(\)-\w+\.born>/.test(ler(f)),f+' mede a vida do tiro pelo relógio do computador');
}

/* ═══ Ecos e itens da loja ═══ */
{
 let luta=5000;const m=mundo({MXTempo:{agora:()=>luta}});
 roda(m,ler('src/camp/meta-progression-system.js'),'meta-progression-system.js');
 const S=m.CampProgressionCore.create({saveSystem:{readJSON:(k,p)=>p,writeJSON(){}},getGlobalInventory:()=>({}),getFishInventory:()=>({}),getMetaUpgrades:()=>({}),
  saveGlobal(){},saveFish(){},itemName:i=>i,itemPixelKind:()=>'item',notify(){},announce(){},getIsBossRush:()=>false,getWave:()=>3,isBoss:t=>Boolean(t?.isBoss)});
 const heroi=(...e)=>{const p={hp:100,maxHp:100,x:0,y:0};S.beginRun([p]);p._campEchoes=new Set(e);return p};
 const furia=heroi('balrog_furia');furia.hp=10;S.onPlayerDamaged(furia);ok(S.damageBonus(furia,{hp:9,maxHp:9})>.1,'a Fúria não acendeu');
 relogio+=600000;S.updatePlayer(furia);ok(S.damageBonus(furia,{hp:9,maxHp:9})>.1,'a Fúria acabou com o jogo pausado');
 luta+=5900;ok(S.movementMultiplier(furia)>1,'a Fúria durou menos de 6 s de luta');luta+=200;S.updatePlayer(furia);ok(S.movementMultiplier(furia)===1,'a Fúria não acabou');
 const instinto=heroi('aracne_instinto');S.onPlayerDamaged(instinto);relogio+=600000;ok(S.damageBonus(instinto,{hp:9,maxHp:9})===0,'o Instinto carregou com o jogo pausado');luta+=5000;ok(S.damageBonus(instinto,{hp:9,maxHp:9})>0,'o Instinto não carregou lutando');
 // Um elite por mapa: sem ele, três Ecos, uma refeição e dois contratos ficam parados no mapa inteiro.
 const e=mundo();roda(e,trecho(ler('src/enemies/spawn.js'),'function pickType','\n}\n')+'\n}\nglobalThis.pickType=pickType;','spawn.js');
 for(const [de,ate,mapa] of [[2,5,'castelo'],[6,10,'floresta'],[11,15,'neve'],[16,20,'deserto'],[21,25,'vulcão'],[26,30,'navio'],[31,35,'arena']]){
  const tipos=new Set();for(let o=de;o<=ate;o++)for(let i=0;i<300;i++)tipos.add(e.pickType(o));
  const elites=[...tipos].filter(type=>S.isElite({type}));ok(elites.length>=1&&elites.length<tipos.size,`${mapa}: elites = ${elites.join(', ')||'nenhum'}`);
  const fome=heroi('verme_fome','verme_predador');S.onEnemyKilled(fome,{type:elites[0]});ok(S.movementMultiplier(fome)>1&&S.damageBonus(fome,{type:elites[0],hp:9,maxHp:9})>0,mapa+': os Ecos de elite não reagiram');
 }
 for(const f of ['src/shop/shop-system.js','src/camp/meta-progression-system.js','src/camp/cooking.js']){const usos=ler(f).split('performance.now()').length-1;ok(usos<=1,`${f} voltou a usar o relógio do computador (${usos}×)`)}
}

/* ═══ Enxada ═══ */
{
 const m=mundo({savePersistentData(){},renderFarm(){},showInvNotif(t){m.aviso=t}});
 roda(m,`var farmCells=Array.from({length:25},()=>({state:'empty',tilled:false})),workshopUpgrades={},metaUpgrades={},activeTool='plow',selectedSeed=null,globalInventory={},LOOT_DEFS={};`+trecho(ler('src/camp/hub-farm.js'),'function vizinhasNoPainel','// ── Ações em massa'),'hub-farm.js');
 const ara=(nivel,i,v)=>{for(const c of m.farmCells){c.state='empty';c.tilled=false}m.workshopUpgrades.enxada_metal=nivel;v?m.farmAction(i,v):m.farmAction(i);return m.farmCells.map((c,k)=>c.state==='plowed'?k:-1).filter(k=>k>=0)};
 for(let i=0;i<25;i++)for(const nivel of [1,2]){
  const feitas=ara(nivel,i),longe=feitas.filter(k=>Math.abs(k%5-i%5)+Math.abs((k/5|0)-(i/5|0))>1);
  ok(!longe.length&&feitas.includes(i),`painel: a parcela ${i} arou ${feitas} e ${longe} não encosta`);
  ok(feitas.length===(nivel===1?2:1+(i%5>0)+(i%5<4)+(i>4)+(i<20)),`painel: nível ${nivel} na parcela ${i} arou ${feitas.length}`);
 }
 ok(ara(0,7).length===1&&ara(3,7).length===25,'os níveis 0 e 3 mudaram');
 // No vale são 13 canteiros em linhas de 4, 3, 3 e 3.
 const HORTA={fx:.2,fy:.13,fw:.24,fh:.24,cols:4,linhas:4};m.S={};
 roda(m,ler('src/camp/farming-system.js'),'farming-system.js');
 const V=m.CampFarmingSystem.create({HORTA,SEMENTES:[],NOME_SEM:{},ACAO:{},S:m.S,px:r=>r,dentro:()=>false});ok(V.CANTEIROS.length===13,'o vale tem 13 canteiros');
 for(const k of V.CANTEIROS)for(const nivel of [1,2]){
  for(const c of m.farmCells){c.state='empty';c.tilled=false}m.workshopUpgrades.enxada_metal=nivel;V.usarCanteiro(k);
  const feitas=V.CANTEIROS.filter(o=>m.farmCells[o.idx].state==='plowed'),encosta=V.CANTEIROS.filter(o=>Math.abs(o.col-k.col)+Math.abs(o.lin-k.lin)<=1);
  ok(feitas.every(o=>encosta.includes(o))&&feitas.length===(nivel===1?2:encosta.length),`vale: canteiro ${k.col},${k.lin} no nível ${nivel} arou ${feitas.map(o=>o.col+','+o.lin)}`);
 }
}
ok(/@media\(max-height:520px\)[^]*\.rv-ledger \.rv-nicho svg\.vg-icon\{width/.test(ler('src/ui/ledger.css')),'no celular, os ícones dos materiais vazam da caixinha');
console.log(`OK: efeitos e tiros no tempo de luta, um elite por mapa e Enxada certa (${n} verificações).`);
