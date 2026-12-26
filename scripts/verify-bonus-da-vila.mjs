/* Os bônus novos do Ferreiro e do Merlin: Arma de Partida, Solado de Ferro, Bigorna de Viagem,
   Machado e Picareta, talismãs escolhidos (mais Espinhos e Trovão), desfazer na Oficina, Ecos da
   Hidra, um Eco por chefe, Segunda Leitura, Padroeiro, Troféu Vivo e Crédito. Roda o código de verdade. */
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
let n=0;const ok=(c,m)=>{n++;if(!c)throw new Error('bônus da vila: '+m)};
const perto=(a,b,m)=>ok(Math.abs(a-b)<1e-6,`${m} (${a} ≠ ${b})`);
const ler=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const cofre=()=>{const d=new Map();return {d,readJSON:(k,p)=>d.has(k)?JSON.parse(d.get(k)):p,writeJSON:(k,v)=>{d.set(k,JSON.stringify(v));return true}}};

/* Um jogo pequeno: tabelas, progressão, inventário de armas e o módulo dos bônus. */
function jogo({salvo,classe='warrior',duplas=false}={}){
 const m={console,setTimeout:()=>0,clearTimeout(){},addEventListener(){},SaveSystem:cofre(),avisos:[],sons:[],feridos:[],escolhas:[]};
 m.window=m.globalThis=m;m.document={getElementById:()=>null,querySelectorAll:()=>[],createElement:()=>({})};
 if(salvo)m.SaveSystem.writeJSON('mvh_camp_progression_v1',salvo);
 vm.createContext(m);const roda=(s,f)=>vm.runInContext(s,m,{filename:f});
 roda(`var state='menu',campCoins=100,totalCoins=0,wave=1,W=640,H=480,gameMode=${duplas?2:1},bossRushMode=false,enemies=[],relogio=0,player=null,player2=null;
  var selectedClass={p1:'${classe}',p2:'mage'};
  var MXTempo={agora:()=>relogio},MXWorld={w:2000,h:1200,arena:'crypt'};
  var CLASS_DEFS={warrior:{baseArmor:0},mage:{baseArmor:0}};
  function spawnLevelUpNotice(x,y,t){avisos.push(t)}function spawnParts(){}function triggerScreenShake(){}
  var Audio={reforged:t=>sons.push(t)};
  function openCampaignSharedChoice(c){state='campaign-choice';escolhas.push(c)}
  function campaignWeaponIconHtml(){return '<svg></svg>'}function campaignWeaponDamage(d){return d.baseDmg}function campaignWeaponCooldown(d){return d.cd}
  function clampCampaignEntity(){}function allTargets(l){return l.filter(e=>!e.dead)}
  function gamePixelIconHtml(){return ''}function renderCookingPanel(){}`,'mundo');
 const R=ler('src/progression/rarity.js');roda(R+'\nObject.assign(globalThis,{RARITIES,RARITY_NAMES,RARITY_COLORS});','rarity.js');
 roda(`var WEAPON_DEFS={};for(const c of ['warrior','mage'])for(let i=0;i<4;i++)WEAPON_DEFS[c+i]={id:c+i,name:c+' '+i,classId:c,type:i%2?'melee':'ranged',baseDmg:10+i,cd:900};`,'armas');
 roda(ler('src/camp/meta-progression-system.js'),'meta-progression-system.js');
 roda(ler('src/progression/persistent-data.js').replace(/^let (metaUpgrades|workshopUpgrades|activeCookingBuffs|globalInventory)\b/gm,'var $1')+'\nObject.assign(globalThis,{META_BONUS,META_UPGRADE_DEFS,TALISMAS_POR_PARTIDA,porCento,LOOT_DEFS});','persistent-data.js');
 roda(`var bolso={},CampProgressionSystem=CampProgressionCore.create({saveSystem:SaveSystem,getGlobalInventory:()=>bolso,getFishInventory:()=>({}),getMetaUpgrades:()=>metaUpgrades,getWorkshopUpgrades:()=>workshopUpgrades,
  saveGlobal(){},saveFish(){},itemName:id=>id,itemPixelKind:()=>'item',notify(){},announce:(x,y,t)=>avisos.push(t),getIsBossRush:()=>bossRushMode,getWave:()=>wave,isBoss:t=>!!t?.isBoss,onTide:pl=>MXBonus.mare(pl)});
  globalThis.MXTempo=MXTempo;function savePersistentData(){}`,'progressão');
 const arsenal=ler('src/weapons/weapon-inventory.js');roda(arsenal,'weapon-inventory.js');roda('updateWeaponUI=()=>{};buildFuseUI=()=>{};','sem tela');
 roda(ler('src/camp/meta-shop.js').match(/^const TAXA_DE_DESFAZER=\d+;/m)[0],'taxa');
 const oficina=ler('src/camp/workshop.js');roda(oficina+'\nrenderWorkshopPanel=()=>{};globalThis.WORKSHOP_DEFS=WORKSHOP_DEFS;','workshop.js');
 roda(ler('src/combat/bonus-da-vila.js'),'bonus-da-vila.js');
 m.roda=s=>roda(s,'teste');
 m.heroi=(idx=0,x=500,y=500)=>({idx,classId:idx?'mage':classe,x,y,hp:100,maxHp:100,dmg:20,radius:14,dead:false,tiros:[],fireAt(a){this.tiros.push([a,this.dmg])},findNearest(l){return l.find(e=>!e.dead)||null}});
 m.bicho=(x,y,o={})=>({x,y,hp:1000,maxHp:1000,radius:12,dead:false,takeDmg(d){this.hp-=d;if(this.hp<=0)this.dead=true},...o});
 return m;
}

/* ═══ Oficina: três abas, preços, compra, desfazer ═══ */
{
 const g=jogo(),B=g.META_BONUS;
 ok(Object.keys(g.WORKSHOP_DEFS).join()==='tools,arsenal,enchants','a Oficina tem três abas');
 const ids=Object.values(g.WORKSHOP_DEFS).flat().map(d=>d.id);
 for(const id of ['machado_picareta','primeira_arma','solado_ferro','bigorna_viagem','talismã_espinhos','talismã_trovao'])ok(ids.includes(id)&&g.workshopUpgrades[id]===0,id+' precisa existir e começar no zero');
 ok(ids.every(id=>id in g.workshopUpgrades)&&Object.keys(g.workshopUpgrades).every(id=>ids.includes(id)),'chave de melhoria sem item, ou item sem chave');
 for(const d of Object.values(g.WORKSHOP_DEFS).flat())for(let l=0;l<d.maxLevel;l++)ok(!/undefined|NaN|—/.test(d.desc(l)),d.id+': texto quebrado no nível '+(l+1));
 for(const l of ['espinhos','trovao_acertos','solado','padroeiro','trofeu'])ok(B[l].length===3,l+' precisa de um valor por nível');
 for(const k in g.LOOT_DEFS)g.bolso[k]=500;
 ok(g.buyWorkshop('talismã_espinhos','enchants')&&g.workshopUpgrades['talismã_espinhos']===1&&g.CampProgressionSystem.levaTalisma('talismã_espinhos'),'talismã novo entra na mochila sozinho');
 const pago=500-g.bolso.erva;ok(pago>0&&g.workshopUndoInfo('talismã_espinhos').volta.erva===pago,'desfazer devolve o que custou');
 g.campCoins=19;ok(!g.undoWorkshop('talismã_espinhos')&&g.workshopUpgrades['talismã_espinhos']===1,'desfez sem moedas para a taxa');
 g.campCoins=60;g.state='playing';ok(!g.undoWorkshop('talismã_espinhos'),'desfez no meio da partida');g.state='menu';
 ok(g.undoWorkshop('talismã_espinhos')&&g.campCoins===40&&g.bolso.erva===500&&g.workshopUpgrades['talismã_espinhos']===0,'desfazer não acertou as contas');
 ok(!g.CampProgressionSystem.levaTalisma('talismã_espinhos')&&!g.workshopUndoInfo('talismã_espinhos'),'talismã desfeito continuou na mochila');
}
/* ═══ Talismãs: três por partida; quem já jogava não perde nada ═══ */
{
 const g=jogo({salvo:{version:1,artifacts:{},echoesUnlocked:{},equippedEchoes:[],preparedMeals:[]}}),P=g.CampProgressionSystem,L=()=>P.talismas().join();
 g.workshopUpgrades['talismã_fogo']=3;g.workshopUpgrades['talismã_gelo']=2;g.workshopUpgrades['talismã_sombra']=1;
 ok(L()==='talismã_fogo,talismã_gelo,talismã_sombra','salvamento antigo segue com os três de antes');
 g.workshopUpgrades['talismã_trovao']=2;ok(P.toggleTalisma('talismã_trovao').reason==='limit'&&P.talismaNivel('talismã_trovao')===0,'o quarto não cabe');
 ok(P.toggleTalisma('talismã_espinhos').reason==='locked','não se leva o que não foi forjado');
 ok(P.toggleTalisma('talismã_gelo').equipped===false&&P.toggleTalisma('talismã_trovao').equipped===true,'troca de talismã');
 ok(L()==='talismã_fogo,talismã_sombra,talismã_trovao'&&P.talismaNivel('talismã_trovao')===2&&P.talismaNivel('talismã_gelo')===0,'só vale o que vai na mochila');
 const volta=g.CampProgressionCore.migrateState(P.exportState());ok(volta.talismans.join()===L(),'a escolha não ficou salva');
 ok(g.CampProgressionCore.migrateState({talismans:['talismã_fogo','<b>',7],patron:'<x>'}).talismans.join()==='talismã_fogo','salvamento estragado passou');
 ok(ler('src/blessings/blessing-runtime.js').includes("talisma('talismã_fogo')")&&!/workshopUpgrades\.talism/.test(ler('src/blessings/blessing-runtime.js')),'a partida ainda soma talismã que ficou em casa');
}
/* ═══ Arma de Partida, Crédito e Bigorna ═══ */
{
 const g=jogo({duplas:true}),B=g.MXBonus,a=()=>g.roda('JSON.stringify([weaponSlots,weaponSlots2])'),zera=()=>g.roda('weaponSlots=[null,null,null];weaponSlots2=[null,null,null];totalCoins=0;escolhas.length=0');
 const h=[g.heroi(),g.heroi(1)];g.player=h[0];g.player2=h[1];
 B.comeca(h);ok(a()==='[[null,null,null],[null,null,null]]'&&g.totalCoins===0&&!B.naLargada(),'sem melhoria não se ganha nada');
 g.metaUpgrades.destino_credito=2;g.workshopUpgrades.primeira_arma=1;zera();B.comeca(h);
 let [x,y]=JSON.parse(a());ok(x[0].type.startsWith('warrior')&&x[0].rarity==='common'&&y[0].type.startsWith('mage')&&!x[1],'cada um sai com uma arma comum da própria classe');
 ok(g.totalCoins===20,'crédito de dois níveis dá 20 moedas');
 g.workshopUpgrades.primeira_arma=2;zera();B.comeca(h);ok(JSON.parse(a())[0][0].rarity==='uncommon','nível 2 dá incomum');
 g.workshopUpgrades.primeira_arma=3;zera();B.comeca(h);ok(a()==='[[null,null,null],[null,null,null]]','no nível 3 a pessoa escolhe primeiro');
 ok(B.naLargada()&&g.escolhas.length===1&&g.escolhas[0].options.length===2,'duas armas para escolher');
 const [o1,o2]=g.escolhas[0].options;ok(o1.id!==o2.id&&o1.id.startsWith('warrior')&&o1.icone.includes('svg'),'as duas opções são diferentes e têm figura');
 o2.onChoose();ok(JSON.parse(a())[0][0].type===o2.id&&g.escolhas.length===2,'depois é a vez da segunda pessoa');
 g.escolhas[1].options[0].onChoose();ok(JSON.parse(a())[1][0].type.startsWith('mage')&&g.escolhas.length===2&&!B.naLargada(),'a escolha não se repete');
 g.bossRushMode=true;zera();B.comeca(h);ok(a()==='[[null,null,null],[null,null,null]]'&&g.totalCoins===0&&!B.naLargada()&&B.leituras===0,'Modo Chefão continua igual para todos');g.bossRushMode=false;
 g.MXTreino={ativo:true};B.comeca(h);ok(g.totalCoins===0&&!B.naLargada(),'treino não dá moedas nem arma');g.MXTreino=null;
 // Bigorna
 g.workshopUpgrades.primeira_arma=0;g.workshopUpgrades.bigorna_viagem=0;zera();B.comeca(h);ok(B.fusao('common')==='uncommon','sem bigorna a fusão anda uma');
 g.workshopUpgrades.bigorna_viagem=1;zera();B.comeca(h);
 ok(B.fusao('epic',true)==='legendary'&&B.fusao('common')==='rare','fusão sem ganho não gasta a bigorna; a tela mostra o que virá');
 g.roda("addWeapon('warrior1','common',0);addWeapon('warrior1','common',0)");ok(JSON.parse(a())[0][0].rarity==='rare'&&!JSON.parse(a())[0][1],'duas comuns viram uma rara');
 g.roda("addWeapon('warrior2','common',0);addWeapon('warrior2','common',0)");ok(JSON.parse(a())[0][1].rarity==='uncommon','só a primeira fusão pula');
 B.comeca(h);g.roda("weaponSlots=[{type:'warrior0',rarity:'uncommon'},{type:'warrior0',rarity:'uncommon'},null];fuseWeapons(0,0,1,'warrior0','uncommon')");
 ok(JSON.parse(a())[0][0].rarity==='epic','a fusão pela tela também usa a bigorna');
 ok(!/nextRarity\(/.test(ler('src/ui/menu-codex-system.js')),'a loja funde por fora da bigorna');
}
/* ═══ Espinhos, Trovão e Solado ═══ */
{
 const g=jogo(),B=g.MXBonus,M=g.META_BONUS,p=g.heroi();g.player=p;B.comeca([p]);
 const e=g.bicho(520,500);g.enemies=[e];
 B.espinhos(p,e,30);B.acertou(p,e);p._dashVx=1;p._dashVy=0;p._rvDash=1;B.passo(p);ok(e.hp===1000&&!B.efeitos.length,'sem melhoria nada acontece');
 for(const id of ['talismã_espinhos','talismã_trovao','solado_ferro'])g.workshopUpgrades[id]=3;
 for(const id of ['talismã_espinhos','talismã_trovao'])g.CampProgressionSystem.toggleTalisma(id,true);
 B.espinhos(p,e,30);perto(1000-e.hp,M.espinhos[2]*(30+20),'espinhos devolvem o golpe mais o dano do herói');
 const b=g.bicho(520,500,{isBoss:true});g.relogio=1000;B.espinhos(p,b,999);perto(1000-b.hp,M.espinhos[2]*20,'no chefe o golpe dele não volta');
 const v=b.hp;B.espinhos(p,b,999);ok(b.hp===v,'encostar no chefe fere sem parar, o espinho não');g.relogio+=600;B.espinhos(p,b,0);ok(b.hp<v,'espinho no chefe não voltou depois da espera');
 // Trovão
 const [a1,a2,longe]=[g.bicho(600,500),g.bicho(700,500),g.bicho(1900,1100)];e.hp=1000;g.enemies=[e,a1,a2,longe];
 for(let i=0;i<M.trovao_acertos[2]-1;i++)B.acertou(p,e);ok(a1.hp===1000,'raio antes da hora');
 B.acertou(p,e);ok(a1.hp===1000-20*M.trovao_dano&&a2.hp===a1.hp&&e.hp===1000&&longe.hp===1000,'o raio pula para os dois mais próximos');
 for(let i=0;i<30;i++)B.acertou(p,e);ok(a1.hp===1000-20*M.trovao_dano,'dois raios no mesmo instante');
 g.relogio+=5000;g.enemies=[e];B.acertou(p,e);ok(e.hp===1000-20*M.trovao_dano,'sozinho, o raio cai no próprio alvo');
 // Solado
 const f=g.bicho(515,502),c=g.bicho(505,498,{isBoss:true});g.enemies=[f,c];g.MXDevorador=null;p._rvDash=2;
 B.passo(p);B.passo(p);perto(1000-f.hp,Math.round(20*M.solado[2]),'uma pancada por inimigo em cada dash');
 ok(f.x>515&&Math.abs(f.y-502)>20,'quem estava no caminho sai da frente');ok(c.x===505&&c.y===498&&c.hp<1000,'chefe sente, mas não sai do lugar');
 p._rvDash=3;f.x=515;f.y=502;const antes=f.hp;B.passo(p);ok(f.hp<antes,'o dash seguinte bate de novo');
}
/* ═══ Hidra: pérola, três Ecos, um por chefe, e a devolução do Quarto Eco ═══ */
{
 const g=jogo({salvo:{version:1,artifacts:{perola_afogada:9},echoesUnlocked:Object.fromEntries(['rei_ossos','rei_carrasco','hidra_bocas','hidra_mare','hidra_cabeca'].map(k=>[k,true])),equippedEchoes:['hidra_bocas','rei_carrasco'],preparedMeals:[]}}),P=g.CampProgressionSystem,B=g.MXBonus;
 ok(P.ARTIFACT_DEFS.perola_afogada.wave===30&&P.ECHO_DEFS.filter(e=>e.artifact==='perola_afogada').length===3,'a pérola abre três Ecos');
 g.wave=30;ok(P.awardCampaignArtifact('perola_afogada',{x:1,y:1})&&P.quantity('perola_afogada')===10,'a Hidra entrega a pérola na onda 30');
 const ativos=()=>P.exportState().equippedEchoes.join();
 ok(P.echoLimit()===6&&P.toggleEcho('rei_ossos').saiu==='rei_carrasco'&&ativos()==='hidra_bocas,rei_ossos','outro Eco do mesmo chefe entra no lugar do primeiro');
 ok(g.CampProgressionCore.migrateState({...P.exportState(),equippedEchoes:['hidra_bocas','hidra_mare','rei_ossos','hidra_cabeca','rei_carrasco']}).equippedEchoes.join()==='hidra_bocas,rei_ossos','salvamento antigo fica com o primeiro de cada chefe');
 // Quem comprou o Quarto Eco recebe tudo de volta, uma vez só.
 {const antes=['perola_afogada','cogumelo_lua','raiz_sangue','pedra','erva'].map(P.quantity);g.metaUpgrades.destino_eco=true;
  ok(P.devolveQuartoEco()&&!('destino_eco' in g.metaUpgrades)&&!P.devolveQuartoEco(),'a devolução acontece uma vez');
  ok(['perola_afogada','cogumelo_lua','raiz_sangue','pedra','erva'].map((id,i)=>P.quantity(id)-antes[i]).join()==='1,28,24,110,70','o Quarto Eco devolve o que custou');
  ok(!g.META_UPGRADE_DEFS.some(d=>d.id==='destino_eco'),'o Quarto Eco ainda está à venda')}
 const p=g.heroi();g.player=p;P.beginRun([p]);ok([...p._campEchoes].join()==='hidra_bocas,rei_ossos','os Ecos escolhidos valem na partida');p._campEchoes.add('hidra_mare').add('hidra_cabeca');
 // Três Bocas
 B.comeca([p]);const e=g.bicho(700,500);g.enemies=[e];g.relogio=1e5;
 for(let i=0;i<B.CFG.bocas;i++)B.atacou(p,e);B.tick(.016);ok(!p.tiros.length,'a repetição espera um instante');
 g.relogio+=B.CFG.bocasPasso;B.tick(.016);g.relogio+=B.CFG.bocasPasso;B.tick(.016);g.relogio+=9e3;B.tick(.016);
 ok(p.tiros.length===2&&p.tiros.every(t=>t[1]===20*B.CFG.bocasDano)&&p.dmg===20,'dois golpes a mais, com metade do dano, e o dano volta ao normal');
 // Maré
 const m1=g.bicho(560,500),m2=g.bicho(1500,500),mc=g.bicho(450,500,{isBoss:true});g.enemies=[m1,m2,mc];g.wave=3;p.hp=39;P.onPlayerDamaged(p);
 ok(m1.x>600&&m1.slowed&&m2.x===1500&&mc.x===450&&!mc.slowed,'a maré empurra e atrasa quem está perto, menos chefes');
 m1.x=560;P.onPlayerDamaged(p);ok(m1.x===560,'maré repetida na mesma onda');P.onWaveStarted([p],4);g.wave=4;P.onPlayerDamaged(p);ok(m1.x>600,'na onda seguinte ela volta');
 // Cabeça Nova
 p.hp=50;P.onPlayerDamaged(p);let t=g.relogio;const anda=ms=>{for(let i=0;i<ms/20;i++){g.relogio+=20;P.updatePlayer(p,g.relogio)}};
 anda(5900);ok(p.hp===50,'cura antes de seis segundos');anda(1100);ok(p.hp>50+p.maxHp*.005&&p.hp<50+p.maxHp*.01,'cura fora da conta: '+p.hp);
 g.relogio+=6e4;const h0=p.hp;P.updatePlayer(p,g.relogio);ok(p.hp-h0<.3,'um salto no relógio não cura de uma vez');
}
/* ═══ Segunda Leitura, Padroeiro e Troféu Vivo ═══ */
{
 const g=jogo(),B=g.MXBonus,P=g.CampProgressionSystem,p=g.heroi();g.player=p;
 g.metaUpgrades.destino_leitura=2;g.metaUpgrades.destino_padroeiro=3;g.metaUpgrades.destino_trofeu=3;B.comeca([p]);
 ok(B.leituras===2&&B.gastaLeitura()&&B.gastaLeitura()&&!B.gastaLeitura()&&B.leituras===0,'duas trocas e acabou');
 ok(B.peso('oth')===1,'sem padroeiro escolhido ninguém fura a fila');P.setPatron('oth');ok(B.peso('oth')===g.META_BONUS.padroeiro[2]&&B.peso('nival')===1,'o padroeiro pesa mais');
 P.beginRun([p]);const antes=P.damageBonus(p,{hp:1,maxHp:1});B.trofeu();B.trofeu();perto(P.damageBonus(p,{hp:1,maxHp:1})-antes,2*g.META_BONUS.trofeu[2],'dois troféus somam no dano');
 B.comeca([p]);ok(p._trofeuVivo===0,'o troféu não passa para a partida seguinte');
 ok(5*g.META_BONUS.trofeu[2]<=.2001,'troféu forte demais no fim da campanha');
 g.bossRushMode=true;B.trofeu();ok(p._trofeuVivo===0&&B.peso('oth')===1,'Modo Chefão não usa troféu nem padroeiro');
}
/* ═══ Bênçãos de verdade: o padroeiro atende mais e a troca nunca repete a divindade ═══ */
{
 const m={console,setTimeout:()=>0,clearTimeout(){},performance:{now:()=>0},peso:1};m.window=m.globalThis=m;vm.createContext(m);
 vm.runInContext('var activeCardBlessings=[],wave=3,gameMode=1,player={cardEffects:{}},player2=null,skipCardOffer=()=>{},document;',m);
 m.MXBonus={peso:id=>id==='oth'?m.peso:1,leituras:1};
 vm.runInContext(ler('src/blessings/blessing-data.js'),m);vm.runInContext(ler('src/blessings/blessing-system.js'),m);
 const conta=()=>{let k=0;for(let i=0;i<3000;i++)if(m.rollCardOffer(3).deityId==='oth')k++;return k/3000};
 const normal=conta();m.peso=8;const forte=conta();ok(normal>.04&&normal<.1,'chance normal estranha: '+normal);ok(forte>.31&&forte<.41,'padroeiro no máximo deveria atender perto de 36%: '+forte);
 let igual=0;for(let i=0;i<600;i++){const o=m.rollCardOffer(3,'oth');if(o.deityId==='oth'||o.length!==3)igual++}ok(!igual,'a troca trouxe a mesma divindade');
}
/* ═══ Animações: folha, tempos, camadas e o jogo sem a folha ═══ */
{
 const g=jogo(),B=g.MXBonus,p=g.heroi();g.player=p;
 ok(B.ents({}).length===0&&B.aro(p)===null,'sem o desenho carregado a luta precisa seguir');
 g.roda(ler('src/combat/bonus-atlas.js'));g.roda(ler('src/combat/bonus-cena.js'));g.roda(ler('src/camp/coleta-atlas.js'));
 const C=g.MXBonusCena,A=g.MXBonusAtlas,V=g.MXColetaAtlas;
 for(const [png,atlas] of [['bonus',A],['coleta',V]]){
  const b=fs.readFileSync('assets/effects/'+png+'.png'),W=b.readUInt32BE(16),H=b.readUInt32BE(20);
  for(const [k,[x,y,w,h,ax,ay,n]] of Object.entries(atlas))ok(w>0&&h>0&&n>0&&x+n*(w+1)<=W+1&&y+h<=H&&Number.isFinite(ax+ay),png+': peça fora da folha: '+k);
 }
 const QUADROS={sarca:['sarca_tras','sarca_frente'],raizes:['raizes_tras','raizes_frente'],descarga:['descarga'],trilho:['trilho0','trilho1','trilho2'],poeira:['poeira'],cabeca:['cabeca0','cabeca1','cabeca2'],dentada:['dentada'],onda:['onda_lado','onda_frente','onda_costas'],rei:['rei_agua'],bigorna:['bigorna'],saco:['saco']};
 for(const [t,l] of Object.entries(QUADROS))for(const nome of l)ok(A[nome]?.[6]===C.T[t].length,`${nome}: um tempo para cada quadro`);
 ok(A.broto[6]===C.T.nasce.length+C.T.vive.length,'o filhote perdeu quadros');
 for(const i of ['moeda','labareda','escama','espuma','carga0','carga1','proa0','proa1','proa2',...['skeleton_king','aracne','ice_giant','worm','balrog'].map(k=>'reliquia_'+k)])ok(A[i],'falta a peça '+i);
 for(const k of ['madeira','pedra','trigo','erva','cogumelo_lua','raiz_sangue','tomate','foice','lasca_madeira','lasca_pedra','lasca_folha',...[0,1,2,3].flatMap(n=>['machado'+n,'picareta'+n])])ok(V[k],'falta na coleta: '+k);
 // Cada efeito dura pelo menos o tempo dos seus quadros, e some sozinho.
 for(const id of ['talismã_espinhos','talismã_trovao','solado_ferro','bigorna_viagem'])g.workshopUpgrades[id]=3;g.workshopUpgrades.primeira_arma=1;g.metaUpgrades.destino_trofeu=3;g.metaUpgrades.destino_credito=2;
 for(const id of ['talismã_espinhos','talismã_trovao'])g.CampProgressionSystem.toggleTalisma(id,true);
 B.comeca([p]);p._campEchoes=new Set(['hidra_bocas','hidra_mare','hidra_cabeca']);p._campEchoState={regrowing:true};const e=g.bicho(560,500),c=g.bicho(520,480,{isBoss:true});g.enemies=[e,c];
 ok(B.efeitos.map(o=>o.t).sort().join()==='credito,forja','arma e crédito têm cena na largada');
 ok(!g.avisos.length,'o nome da arma sai antes de ela aparecer');for(let i=0;i<110;i++)B.tick(.01);ok(g.avisos.length===1&&B.efeitos.some(o=>o.t==='forja'),'o nome da arma sai junto com ela');
 B.espinhos(p,e,5);B.espinhos(p,e,5);ok(B.efeitos.filter(o=>o.t==='sarca').length===1&&B.efeitos.filter(o=>o.t==='raizes').length===1,'cercado, os espinhos se empilham no mesmo lugar');
 B.espinhos(p,c,5);p._trovao=99;B.acertou(p,e);for(let i=0;i<B.CFG.bocas;i++)B.atacou(p,e);B.mare(p);B.trofeu(20);p._dashActive=true;p._dashVx=800;p._dashVy=0;p._rvDash=9;B.passo(p);p._dashActive=false;B.fusao('common',true,{id:'warrior0',pidx:0});
 const vistos=new Set();for(let i=0;i<40;i++){for(const o of B.efeitos){vistos.add(o.t);const d=C.DURA[o.t];ok(!d||o.t==='forja'||o.t==='dentada'||o.dura>=d,o.t+' é cortado antes do último quadro')}B.tick(.02)}
 for(const t of ['sarca','raizes','raio','descarga','trilho','poeira','batida','cabeca','dentada','mare','trofeu','forja','escama'])ok(vistos.has(t),'não apareceu: '+t);
 ok(B.efeitos.find(o=>o.t==='trofeu').id==='worm','cada capítulo tem o troféu do seu chefe');
 p._campEchoState.regrowing=false;for(let i=0;i<200;i++)B.tick(.02);ok(!B.efeitos.length&&p._broto===0,'efeito ficou preso na tela');
 for(let i=0;i<300;i++)B.mare(p);ok(B.efeitos.length<=71,'efeitos sem limite');
 const u=ler('src/combat/bonus-cena.js');ok(!/performance\.now|Date\.now/.test(u)&&!/\.arc\(|\.ellipse\(/.test(u),'desenho fora do tempo de luta ou redondo');
 const pag=ler('index.html'),pos=f=>pag.indexOf(f);ok(pos('combat/bonus-atlas.js')>0&&pos('combat/bonus-atlas.js')<pos('combat/bonus-cena.js')&&pos('camp/coleta-atlas.js')>0&&pos('camp/coleta-atlas.js')<pos('camp/village-art.js'),'atlas fora da página ou da ordem');
 ok(ler('src/core/game-loop.js').includes('MXBonus?.ents(ctx)')&&ler('src/player/player.js').includes('MXBonus?.aro(this)'),'as camadas dos bônus saíram do laço de desenho');
 ok(/v-vira/.test(ler('src/blessings/veil.css'))&&ler('src/blessings/blessing-system.js').includes('rv-still'),'a troca de divindade perdeu a animação ou o modo calmo');
}
/* ═══ Telas e ganchos ═══ */
{
 const {VigilIcons:V}=(()=>{const w={};w.window=w.globalThis=w;vm.createContext(w);vm.runInContext(ler('src/ui/vigil-icons.js'),w);return w})();
 for(const i of ['lenhador','arsenal','solado','bigorna','espinhos','trovao','credito','leitura','padroeiro','trofeu','perola']){
  ok(V.has(i),'falta o ícone '+i);const g=V.grid(i),px=g.px.filter(Boolean).length;ok(px>90&&px<460,`ícone ${i} vazio ou cheio demais (${px})`)}
 const tem=(f,t,m)=>ok(ler(f).includes(t),m);
 tem('src/combat/collision.js','if(pl.takeDmg(e.damage)>0)globalThis.MXBonus?.espinhos(pl,e,e.damage)','espinhos só quando o golpe entrou');
 tem('src/combat/class-combat.js','MXBonus?.acertou(proj.owner,enemy)','o trovão não conta os acertos');
 tem('src/player/player.js','MXBonus?.passo(this)','o solado não acompanha o dash');
 tem('src/player/player.js','MXBonus?.atacou(this,tgt)','as Três Bocas não contam os ataques');
 tem('src/core/game-loop.js','MXBonus?.trofeu(defeatedBossWave)','o troféu não conta os chefes');
 tem('src/campaign/campaign-system.js','MXBonus?.naLargada()','a escolha da arma não abre depois do capítulo');
 tem('src/camp/valley.js',"key==='madeira'||key==='pedra'?Math.min(3,Number(workshopUpgrades.machado_picareta)||0)*META_BONUS.coleta:0",'machado e picareta não rendem no vale');
 tem('index.html','id="card-reread-btn"','falta o botão de trocar a divindade');
 const u=ler('src/combat/bonus-da-vila.js');ok(!/performance\.now|Date\.now/.test(u),'bônus com duração precisa do tempo de luta');ok(!/\.arc\(|\.ellipse\(/.test(u),'efeito redondo não combina com o jogo');
 ok(createRequire(import.meta.url)('./lib/index-split.json')&&ler('index.html').indexOf('combat/bonus-da-vila.js')>0,'módulo fora da página');
}
console.log(`OK: bônus da vila validados em ${n} verificações.`);
