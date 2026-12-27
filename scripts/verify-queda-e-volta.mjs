// A cena da morte e a da volta não mexem nas regras: a vida, o bônus gasto e a hora da tela de fim
// continuam os mesmos. Só muda o que se vê entre uma coisa e outra.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const raiz=fileURLToPath(new URL('../',import.meta.url)),ler=f=>fs.readFileSync(raiz+f,'utf8');
let n=0;const ok=(v,m)=>{n++;assert.ok(v,m)},igual=(a,b,m)=>{n++;assert.deepEqual(a,b,m)};
const DT=1/60,classes=['mage','warrior','archer','viking','necromancer'];

function mundo({dupla=false,classe='warrior',menosMovimento=false}={}){
 const nada=()=>{},sons=[],desenhos=[];
 const g={
  console,Math,Date,Map,Set,WeakMap,WeakSet,performance:{now:()=>0},parts:[],enemies:[],kills:0,difficulty:'medium',DIFF:{medium:{playerArmorCap:.75}},
  gameMode:dupla?2:1,fins:0,telas:0,tremores:0,currentArena:'crypt',MXCore:{settings:{}},
  Audio:{reforged:(...a)=>sons.push(a),stopMusic:()=>sons.push(['silencio'])},
  MXCamera:{x:300,y:260,z:1.1,s:1},MXView:{w:960,h:480,s:2},MXWorld:{w:1920,h:1080,cfg:{motion:menosMovimento}},
  releaseDeadParts:nada,updateScreenShake:nada,updateUI:()=>g.telas++,triggerScreenShake:()=>g.tremores++,
  campaignShopIncomingDamageMultiplier:()=>1,weaponShieldReduction:()=>0,shouldCampaignShopBlock:()=>false,weaponShieldCounter:nada,
  notifyCampaignShopDamageTaken:nada,spawnParts:nada,spawnLevelUpNotice:nada,endGame:()=>g.fins++,
  CampProgressionSystem:{damageReduction:()=>0,shouldPreventFatalDamage:()=>false,onPlayerDamaged:nada},
 };
 g.window=g.globalThis=g;vm.createContext(g);
 for(const f of ['assets/atlases/heroes.js','src/animation/poses.js','src/animation/controller.js','src/player/queda-e-volta.js','src/combat/damage-system.js','src/combat/campaign-damage.js'])vm.runInContext(ler(f),g,{filename:f});
 g.MXAnimation.cena=(c,p,nome,k)=>desenhos.push([nome,k]);g.MXAnimation.step=nada;
 const heroi=(classId,idx,x)=>({classId,idx,x,y:500,hp:200,maxHp:200,inv:false,invT:0,dead:false,dir:'right',cardEffects:{},_revivesLeft:0});
 g.player=heroi(classe,0,900);g.player2=dupla?heroi('viking',1,980):null;
 const sistema=vm.runInContext('campaignDamageSystem',g);
 const bate=(p=g.player)=>{p.inv=false;sistema.damagePlayer(p,9999)};
 const passa=(s,cada)=>{for(let t=0;t<s&&g.MXQueda.ativa();t+=DT){g.MXQueda.passo(DT);cada?.()}};
 return {g,sons,desenhos,bate,passa,Q:g.MXQueda};
}
const folha=()=>{const c={save(){},restore(){},fillRect(){},beginPath(){},ellipse(){},fill(){}};return c};

// A morte: a tela de fim só vem quando a cena acaba, e vem uma vez só.
for(const classe of classes){
 const {g,sons,desenhos,bate,passa,Q}=mundo({classe}),c=folha();
 bate();ok(g.player.dead&&g.player.hp===0,classe+': morreu');ok(Q.ativa()&&Q.de(g.player),classe+': a cena começou');igual(g.fins,0,classe+': fim cedo demais');
 bate();passa(1.6,()=>Q.sobre(c));igual(g.fins,0,classe+': fim no meio da cena');ok(g.tremores>=1&&sons.some(s=>s[0]==='rupture'),classe+': o corpo cai sem baque');
 passa(9,()=>Q.sobre(c));igual(g.fins,1,classe+': fim uma vez');ok(!Q.ativa(),classe+': a cena ficou presa');
 ok(desenhos.every(d=>d[0]==='morte'),classe+': só a morte');ok(desenhos.every((d,i)=>!i||d[1]>=desenhos[i-1][1])&&desenhos.at(-1)[1]===1,classe+': a morte anda para a frente até o fim');
}

// O Fio do Destino: gasta um, volta com 35%, e a barra vai de zero até lá sem passar do ponto.
for(const classe of classes){
 const {g,sons,desenhos,bate,passa,Q}=mundo({classe}),p=g.player,c=folha();p._revivesLeft=1;
 bate();igual([p.dead,p.hp,p._revivesLeft,p.invT],[false,70,0,2500],classe+': regra do Fio');ok(Q.ativa()&&Q.cena.fio,classe+': o fio desce');
 let maior=0,antes=-1,cresce=true;passa(1,()=>{Q.sobre(c);maior=Math.max(maior,p.hp)});igual(p.hp,0,classe+': caído, a barra mostra zero');
 passa(9,()=>{Q.sobre(c);if(Q.ativa()){cresce&&=p.hp>=antes;antes=p.hp}maior=Math.max(maior,p.hp)});
 ok(cresce,classe+': a barra só sobe');igual([p.hp,maior,g.fins],[70,70,0],classe+': volta com a vida certa');
 igual([...new Set(desenhos.map(d=>d[0]))],['morte','volta'],classe+': cai e depois levanta');ok(sons.some(s=>s[0]==='ascend')&&sons.some(s=>s[0]==='level'),classe+': sons da volta');
 bate();ok(p.dead&&Q.cena.tipo==='morte',classe+': sem Fio, morre');passa(9);igual(g.fins,1,classe+': e aí acaba');
}

// A bênção que devolve a vida usa a cor do patrono; quem não salva não abre a cena de volta.
{
 const {g,bate,passa,Q}=mundo(),p=g.player;g.shouldBlessingPreventDeath=q=>{q.hp=90;q._voltaCor='#70f1de';return true};
 bate();igual([Q.cena.tipo,Q.cena.cor,Q.cena.fio],['volta','#70f1de',false],'cor da bênção');passa(9);igual([p.hp,g.fins],[90,0],'bênção devolve a vida que prometeu');
 g.shouldBlessingPreventDeath=()=>false;bate();igual(Q.cena.tipo,'morte','bênção gasta não segura');
}

// Em dupla, a primeira queda não para o jogo; a segunda tem a cena e encerra.
{
 const {g,bate,passa,Q}=mundo({dupla:true});
 bate(g.player);ok(g.player.dead&&!Q.ativa()&&!g.fins,'o outro continua');
 g.player2._revivesLeft=1;bate(g.player2);ok(Q.de(g.player2)&&!Q.de(g.player),'a volta é de quem caiu');passa(9);igual([g.player2.hp,g.fins],[70,0],'segue sozinho');
 bate(g.player2);passa(9);igual(g.fins,1,'os dois caídos encerram');
}

// Sair no meio não abre a tela de fim nem deixa a vida em zero; partida nova não herda a cena.
{
 const {g,bate,passa,Q}=mundo(),p=g.player;p._revivesLeft=1;bate();passa(.5);igual(p.hp,0);Q.limpa();igual([p.hp,Q.ativa(),g.fins],[70,false,0],'sair na volta');
 bate();passa(.5);Q.limpa();igual([Q.ativa(),g.fins],[false,0],'sair na morte');
 g.player={...p,dead:false,hp:200};bate();passa(.3);g.player={...p,dead:false,hp:200};ok(!Q.ativa(),'a cena é do herói que morreu, não do novo');
}

// A câmera chega perto sem sair do mundo, e fica quieta para quem pediu menos movimento.
for(const [x,y] of [[20,40],[1900,1060],[960,500]]){
 const {g,bate,passa}=mundo();Object.assign(g.player,{x,y});bate();let dentro=true;
 passa(9,()=>{const c=g.MXCamera,v=g.MXView;dentro&&=c.x>=0&&c.y>=0&&c.x<=1920-v.w/c.z+1&&c.y<=1136-v.h/c.z+1});
 ok(dentro,`câmera fora do mundo em ${x},${y}`);ok(g.MXCamera.z>1.6&&g.MXCamera.z<=2,'zoom da cena');
}
{const {g,bate,passa}=mundo({menosMovimento:true});bate();passa(9);igual([g.MXCamera.x,g.MXCamera.y,g.MXCamera.z],[300,260,1.1],'menos movimento: câmera parada')}

// O laço do jogo respeita a cena, e a Masmorra usa a mesma, com o próprio relógio.
{
 const laco=ler('src/core/game-loop.js');ok(/\(MXQueda\.ativa\(\)\?MXQueda:MXDerrota\.ativa\(\)\?MXDerrota:MXUltCena\)\.passo\(dt\)/.test(laco)&&/MXQueda\.sobre\(ctx\)/.test(laco),'laço chama a cena');
 const html=ler('index.html'),pos=f=>html.indexOf(f);ok(pos('src/player/queda-e-volta.js')>0&&pos('src/player/queda-e-volta.js')<pos('src/combat/campaign-damage.js'),'ordem dos arquivos');
 const {Q,desenhos}=mundo(),c=folha();for(const tipo of ['morte','volta']){const s=Q.avulsa(tipo);for(;s.t<s.dura;s.t+=DT)Q.pinta(c,s,{classId:'mage'},0,0,-20);ok(desenhos.length>60,'cena avulsa: '+tipo)}
 igual([...new Set(desenhos.map(d=>d[0]))],['morte','volta'],'a avulsa também cai e levanta');
 const d=ler('src/dungeon/dungeon-system.js');ok(/if\(this\._cena\)return;/.test(d)&&/avulsa\('volta'\)/.test(d)&&/avulsa\('morte'\)/.test(d),'Masmorra ligada');
}
console.log(`Morte e volta dos heróis: ${n} checagens.`);
