// Capítulo VI, Navio dos Afogados: roda os módulos de verdade (convés, objetivos, kraken e hidra)
// num palco sem tela e joga as ondas 27 a 30 até o fim.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root=path.resolve(import.meta.dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
let checks=0;
const ok=(c,m)=>{assert.ok(c,m);checks++;},equal=(a,b,m)=>{assert.equal(JSON.stringify(a),JSON.stringify(b),m);checks++;};
const nada=()=>{},heroi=(idx,x,y)=>({idx,x,y,radius:16,hp:1000,maxHp:1000,dead:false,dano:0,takeDmg(a){this.dano+=a}});

const ctx={console,W:640,H:480,gameMode:1,wave:27,difficulty:'medium',player:heroi(0,584,520),player2:null,
  enemies:[],bossMajor:null,bossRushMode:false,state:'playing',performance:{now:()=>1000},Image:class{},
  MXWorld:{arena:'ship',w:1168,h:711,bounds:{l:56,r:1112,t:205,b:667},cfg:{motion:false,particles:true},quality:[1,1]},
  spawnParts:nada,spawnLevelUpNotice:nada,triggerScreenShake:nada,clampCampaignEntity:e=>e,drawHPBar:nada,pagarAmeacaDoChefe:nada,danoChefe:(chefe,p,a)=>p.takeDmg(a)};
ctx.window=ctx;ctx.globalThis=ctx;ctx.campaignSharedPlayers=()=>[ctx.player,ctx.player2].filter(Boolean);
vm.createContext(ctx);
for(const f of ['assets/source/ship-ground.js','src/rendering/limbs.js','src/rendering/tentacle.js','src/campaign/ship-campaign.js','src/bosses/kraken.js','src/bosses/hydra-art.js','src/bosses/hydra.js','src/campaign/campaign-objectives.js'])
  vm.runInContext(read(f),ctx,{filename:f});
const {MXNavio,MXHidra,MXKraken,MXShipGround,CampaignObjectives,BossHydra,BossKraken}=ctx;
let ultimoHud=null,saqueados=[];
MXHidra&&(ctx.MXKraken.espolio=(b,id)=>saqueados.push(id));
const objetivos=ctx.campaignObjectives=CampaignObjectives.create({
  random:()=>.5,getPlayers:()=>ctx.campaignSharedPlayers(),getEnemies:()=>ctx.enemies,getWave:()=>ctx.wave,getArena:()=>'ship',
  isBossRush:()=>ctx.bossRushMode,isDungeon:()=>false,isCampaignActive:()=>!ctx.bossRushMode,getObjectiveHpScale:()=>1,
  spawnEnemy:(type,x,y)=>{const e={type,x,y,hp:10,maxHp:10,speed:50,dead:false,takeDmg(){}};ctx.enemies.push(e);return e},
  spawnMiniboss:nada,spawnParts:nada,spawnNotice:nada,showChoice:nada,hideChoice:nada,setHud:v=>{ultimoHud=v},setAction:nada,now:()=>1000,
  damagePlayer:(p,a)=>p.takeDmg(a),addCoins:nada,addXp:nada,addCampResource:nada,setWaveTimer:nada,requestWaveEnd:nada,
});
const passa=(seg,quadro=nada)=>{for(let t=0;t<seg;t+=1/60){objetivos.update(1/60);MXNavio.tick(1/60);if(ctx.bossMajor&&!ctx.bossMajor.dead){const f=ctx.player.dead&&ctx.player2?ctx.player2:ctx.player;ctx.bossMajor.update(1/60,f.x,f.y)};quadro()}};
const vai=(p,o,dy=30)=>{p.x=o.x;p.y=o.y+dy};

// ── O convés ──
const esc=MXShipGround.escotilhas(ctx.MXWorld),postos=MXShipGround.postos(ctx.MXWorld),{l,r,t,b}=ctx.MXWorld.bounds;
equal([esc.length,postos.length],[3,3],'São três escotilhas e três canhões');
for(const o of [...esc,...postos])ok(o.x>l&&o.x<r&&o.y>t&&o.y<b,'Escotilha ou canhão fora do convés');
for(const e of esc)for(const p of postos)ok(Math.hypot(e.x-p.x,e.y-p.y)>90,'Canhão em cima do rombo prende o herói');

// ── Onda 27: canhões ──
MXNavio.novaOnda(27);ok(objetivos.startWave(27),'A onda 27 começa a missão dos canhões');
equal(MXNavio.estado().canhoes.length,3,'Três canhões no convés');
ok(ctx.enemies.length>0,'Os piratas guardam os canhões');
ok(!objetivos.canEndWave(27),'A onda 27 espera os canhões');
ctx.enemies.length=0;
for(const c of MXNavio.estado().canhoes){vai(ctx.player,c);passa(.1);ok(objetivos.handleActionDown(0),'Perto do canhão a interação pega');passa(2.4);ok(c.usado,'Segurar a interação carrega e dispara')}
passa(2);
ok(objetivos.canEndWave(27),'Com os três tiros o navio fantasma afunda e a onda libera');
objetivos.onWaveEnd(27);MXNavio.novaOnda(28);

// ── Onda 28: kraken ──
ctx.wave=28;
const k=new BossKraken(28);
equal([k.maxHp,Math.round(k.damage)],[6240,128],'Números base do Kraken');
ok(!MXNavio.estado().buracos.length,'Antes da onda 29 o convés está inteiro');
// Cada golpe avisa antes de machucar, acerta quem não sai do lugar e devolve o kraken à caminhada.
const golpes={faixa:[150,60],varre:[70,50],puxao:[230,90],barris:[190,80],giro:[100,60],tinta0:[150,60]};
ctx.bossMajor=k;passa(1.75);equal(k.est,'anda','O kraken sai do porão e começa a andar');
for(const [q,[dx,dy]] of Object.entries(golpes)){
  k.fim();k.golpeTimer=1e9;k.golpeCd=1e9;k.x=560;k.y=360;const p=ctx.player;p.x=560+dx;p.y=360+dy;p.dano=0;
  k.comeca(q,dx,dy);const aviso=MXKraken.CFG[q.replace('0','')].arma;passa(aviso/1000-.05);equal(p.dano,0,`${q} machuca antes do aviso acabar`);
  passa(5.5);ok(p.dano>0,`${q} não acerta quem fica parado`);equal(k.est,'anda',`${q} não termina`);
  ok(p.x>=l&&p.x<=r&&p.y>=t&&p.y<=b,`${q} joga o herói para fora do convés`);
}
// Com dois jogadores: quem caiu é ignorado e o golpe procura quem está de pé.
ctx.gameMode=2;ctx.player2=heroi(1,760,420);ctx.player.dead=true;ctx.player.dano=0;ctx.player2.dano=0;
k.fim();k.golpeTimer=k.golpeCd=1e9;k.x=560;k.y=360;k.comeca('puxao',200,60);
for(let n=0;n<120&&!k.preso;n++)passa(1/60);ok(k.preso===ctx.player2,'O puxão pega o segundo jogador quando o primeiro caiu');passa(3);
ok(ctx.player2.dano>0&&ctx.player.dano===0,'Só quem está de pé leva o dano do puxão');
ctx.gameMode=1;ctx.player2=null;ctx.player.dead=false;ctx.player.dano=0;
// Se o herói cai no meio do puxão, o kraken larga e segue a luta.
Object.assign(ctx.player,{x:760,y:420});k.fim();k.golpeTimer=k.golpeCd=1e9;k.x=560;k.y=360;k.comeca('puxao',200,60);
for(let n=0;n<120&&!k.preso;n++)passa(1/60);ok(k.preso===ctx.player,'O puxão agarra quem está na faixa');
ctx.player.dead=true;passa(.1);ok(!k.preso,'Herói caído é solto');ctx.player.dead=false;ctx.player.dano=0;
ctx.bossMajor=null;MXKraken.reset();

// ── Tentáculo e pescoço não esticam ──
const comprimento=p=>p.slice(1).reduce((s,q,i)=>s+Math.hypot(q.x-p[i].x,q.y-p[i].y,q.z-p[i].z),0);
{
  const T=ctx.MXTentaculo,c=new T.Tentaculo({x:0,y:0,z:0,len:240,grosso:20}),medidas=[T.poses.solto(0,1,1),T.poses.armado(.4,1),T.poses.chao(.4,1)].map(p=>comprimento(c.pronto(p).pontos()));
  for(const m of medidas)ok(Math.abs(m-240)<240*.09,`Tentáculo de 240 mediu ${Math.round(m)}`);
  const raio=s=>21+15*(1-Math.exp(-s/150)),perto=ctx.MXLimb.pescoco([[0,0,0],[-20,0,90],[10,0,150],[60,10,160]],{frente:[1,0],raio}),longe=ctx.MXLimb.pescoco([[0,0,0],[40,20,190],[200,90,170],[260,130,40]],{frente:[1,0],raio});
  ok(comprimento(longe)>comprimento(perto)*1.4,'Quando a cabeça avança, sai mais pescoço do casco');
  for(const i of [1,4,8])ok(Math.abs(perto.at(-1-i).r-longe.at(-1-i).r)<.6,'A grossura conta da cabeça e não muda com a distância');
}

// ── Onda 29: três rombos e três tentáculos ──
ctx.wave=29;MXNavio.novaOnda(29);ok(objetivos.startWave(29),'A onda 29 começa');
Object.assign(ctx.player,{x:584,y:640});
passa(1);ok(!MXNavio.estado().tentaculos.length,'Primeiro a madeira racha; o tentáculo vem depois');
passa(6);
equal(MXNavio.estado().buracos.map(x=>x.fase),['aberto','aberto','aberto'],'O convés quebra em três lugares');
equal(MXNavio.estado().tentaculos.length,3,'Sai um tentáculo de cada rombo');
for(const [i,x] of MXNavio.estado().tentaculos.entries()){
  ok(!objetivos.canEndWave(29),'Falta tentáculo: a onda não acaba');
  for(let n=0;n<40&&!x.dead;n++)x.takeDmg(1000);
  ok(x.dead,`Tentáculo ${i+1} cai`);passa(.2);
}
ok(objetivos.canEndWave(29),'Sem tentáculos a onda 29 libera');
objetivos.onWaveEnd(29);

// ── Onda 30: a mesma luta na campanha e no Modo Chefão ──
function lutaDaHidra(){
  const h=ctx.bossMajor=new BossHydra(30);
  equal([h.maxHp,Math.round(h.damage)],[8650,135],'Números base da Hidra');
  // Se a hidra chamar os canhões antes de ter cabeças, o primeiro quadro quebra a luta.
  passa(7);
  equal([h.cabecas.length,MXNavio.estado().canhoes.length,MXNavio.estado().buracos.length],[3,3,3],'Três cabeças, três rombos e três canhões');
  const antes=h.hp;h.takeDmg(100);ok(antes-h.hp>0&&antes-h.hp<=36,'As cabeças menores protegem a maior');
  h.takeDmg(1e9);ok(h.hp>=h.maxHp*.2-1,'Com cabeça menor de pé, a maior não passa do piso');
  const canhao=MXNavio.estado().canhoes[1];
  const derruba=(c,bate)=>{for(let n=0;n<600&&!c.baixa;n++){bate();passa(.05)}ok(c.baixa,'Cabeça sem vida cai no convés')};
  const atira=pronto=>{for(let n=0;n<220&&!pronto();n++){vai(ctx.player,canhao);objetivos.handleActionDown(0);passa(.1)}ok(pronto(),'O tiro de canhão termina o serviço')};
  // Cada golpe da maior avisa antes, acerta quem não sai do lugar e termina.
  if(!ctx.bossRushMode){
    h.cruza=1e9;for(const c of h.cabecas){if(c.est!=='livre')c.solta();c.pronta=1e9}passa(1.2);
    for(const [q,aviso] of Object.entries({bote:'bote',martela:'martela',varre:'varre',cospe:'cospe',ruge:'ruge',traga:'traga',jato:'jato',destrocos:'destrocos'})){
      const c=h.cab,p=ctx.player;c.solta(1e9);for(const o of h.cabecas)o.pronta=1e9;MXHidra.efeitos.pocas.length=0;Object.assign(p,{x:c.bx+40,y:c.by+150,dano:0});passa(.4);
      c.ataca(q,p,0);passa(MXHidra.CFG[aviso].arma/1000-.05);equal(p.dano,0,`${q} da hidra machuca antes do aviso acabar`);
      for(let n=0;n<360&&c.est!=='livre';n++)passa(1/60);equal(c.est,'livre',`${q} da hidra não termina`);passa(.9);ok(p.dano>0,`${q} da hidra não acerta quem fica parado`);
    }
    // Bote cruzado: as duas menores mordem, uma depois da outra.
    h.cruza=0;passa(.1);equal(h.lat.map(c=>c.est).sort(),['bote','livre'],'O bote cruzado começa por uma cabeça');passa(.5);equal(h.lat.map(c=>c.est),['bote','bote'],'E a outra vem logo atrás');
    for(const c of h.cabecas)c.solta();h.cruza=9000;
  }
  // Quem não atira a tempo vê a cabeça levantar outra vez.
  const [a,z]=h.lat;derruba(a,()=>a.alvo.takeDmg(1e6));Object.assign(ctx.player,{x:l+40,y:b-20});passa(10.5);
  ok(a.viva&&!a.baixa&&a.hp>0,'Sem canhão a cabeça volta');
  derruba(a,()=>a.alvo.takeDmg(1e6));atira(()=>!a.viva);ok(h.escudo,'Uma menor viva ainda protege');
  derruba(z,()=>z.alvo.takeDmg(1e6));atira(()=>!z.viva);ok(!h.escudo&&h.phase2,'Sem as menores cai a proteção e começa a fúria');
  derruba(h.cab,()=>h.takeDmg(1e6));ok(!h.dead,'A maior também espera o canhão');atira(()=>h.dead);
  equal(saqueados.splice(0),['hydra'],'O saque sai uma vez só');
  ok(ctx.player.dano>0,'Quem fica parado apanha');ctx.player.dano=0;
}
ctx.wave=30;MXNavio.novaOnda(30);objetivos.startWave(30);lutaDaHidra();
ok(objetivos.canEndWave(30),'Hidra vencida, a onda 30 libera');

// Modo Chefão: sem missão de onda, é a hidra quem monta os canhões.
objetivos.cleanup('chapter');MXNavio.reset();ctx.bossMajor=null;ctx.bossRushMode=true;ctx.wave=1;
equal(MXNavio.estado().canhoes.length,0,'Modo Chefão começa sem canhões');
lutaDaHidra();
MXNavio.reset();equal(MXNavio.estado().buracos.length,0,'Zerar o navio conserta o convés');
ok(/globalThis\.MXNavio\?\.reset\(\);[^\n]*\n  buildBG\(arena\)/.test(read('src/campaign/boss-rush-system.js')),'Cada duelo do Modo Chefão começa com o convés inteiro');

console.log(`OK: navio validou convés, canhões, tentáculos, kraken e as três cabeças na campanha e no Modo Chefão (${checks} verificações).`);
