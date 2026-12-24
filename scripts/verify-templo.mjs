// Templo Antigo: roda temple.js de verdade num palco sem tela, com relógio falso, e confere
// que cada escolha dá o que promete, uma vez só, mesmo com clique duplo ou partida encerrada.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root=path.resolve(import.meta.dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
let checks=0;
const ok=(c,m)=>{assert.ok(c,m);checks++},equal=(a,b,m)=>{assert.deepEqual(JSON.parse(JSON.stringify(a)),b,m);checks++};

function palco({dupla=false,duracao=3000}={}){
  let agora=0,fila=[],id=0;const diario=[],ouvintes={},nos={};
  const no=i=>nos[i]||={id:i,dataset:{},style:{},textContent:'',addEventListener(){},querySelectorAll:()=>[]};
  const heroi=c=>({classId:c,hp:20,maxHp:100,dmg:10,speed:100,atkCd:1000,dead:false});
  const ctx={console,W:640,H:480,wave:3,state:'playing',gameMode:dupla?2:1,player:heroi('mage'),player2:dupla?heroi('viking'):null,currentPet:null,currentPet2:null,lastTs:5,waveAnnounce:0,
    performance:{now:()=>agora},document:{getElementById:no,activeElement:null},addEventListener:(t,f)=>{ouvintes[t]=f},
    setTimeout:(f,ms)=>{fila.push({id:++id,em:agora+ms,f});return id},clearTimeout:i=>{fila=fila.filter(q=>q.id!==i)},
    MXTemplo:{abrir:(cv,o)=>diario.push(['abrir',o.grupo.map(g=>g.id)]),escolher:t=>{diario.push(['cena',t]);return duracao},fechar:()=>diario.push(['fechar'])},
    Audio:{playDeityArrival(){},sfxLevelUp(){}},showScreen:s=>diario.push(['tela',s]),hideAllScreens(){},spawnLevelUpNotice(){},
    advWave(){ctx.wave++},openShop(){ctx.state='shop'}};
  vm.createContext(ctx);vm.runInContext(read('src/campaign/temple.js'),ctx,{filename:'temple.js'});
  return {ctx,diario,ouvintes,nos,passa(ms){agora+=ms;for(const q of fila.filter(q=>q.em<=agora)){fila=fila.filter(o=>o!==q);q.f()}},pendentes:()=>fila.length};
}
const chama=(p,codigo)=>vm.runInContext(codigo,p.ctx);

{ // Bênção: só vale no fim da cena e o clique duplo não dobra o prêmio.
  const p=palco({dupla:true});chama(p,'openTempleEvent()');
  equal(p.diario.slice(0,2),[['tela','temple-screen'],['abrir',['mage','viking']]],'a tela abre com o grupo em volta do fogo');
  chama(p,"templeChoose('bless')");p.passa(80);chama(p,"templeChoose('bless')");
  equal([p.ctx.player.dmg,p.ctx.wave,p.ctx.state],[10,3,'temple'],'o segundo toque do clique duplo é ignorado');
  p.passa(3000);
  for(const h of [p.ctx.player,p.ctx.player2])equal([h.dmg,h.speed,h.atkCd,h.hp].map(v=>+v.toFixed(3)),[11.2,108,900,20],'bênção de +12%, +8% e −10%, sem curar');
  equal([p.ctx.wave,p.ctx.state,p.ctx.lastTs],[4,'playing',null],'a bênção segue para a próxima onda');
  chama(p,"templeChoose('bless')");p.passa(5000);equal(p.ctx.wave,4,'fora do templo a escolha não faz nada');
  ok(chama(p,'templeUsed'),'o templo só aparece uma vez por jornada');
}
{ // Descanso: cura quem está de pé, e tocar de novo adianta a cena.
  const p=palco({dupla:true});p.ctx.player2.dead=true;p.ctx.player2.hp=0;chama(p,'openTempleEvent()');
  equal(p.diario[1],['abrir',['mage']],'quem caiu não aparece no templo');
  chama(p,"templeChoose('rest')");p.passa(700);chama(p,"templeChoose('rest')");
  equal([p.ctx.player.hp,p.ctx.player2.hp,p.ctx.wave,p.ctx.state],[100,0,4,'playing'],'descansar enche a vida e não levanta quem caiu');
  equal(p.pendentes(),0,'adiantar a cena não deixa relógio pendurado');
}
{ // Seguir em frente abre a loja sem mexer em nada.
  const p=palco();chama(p,'openTempleEvent()');chama(p,"templeChoose('shop')");p.passa(3000);
  equal([p.ctx.state,p.ctx.wave,p.ctx.player.hp,p.ctx.player.dmg],['shop',3,20,10],'seguir em frente vai para a loja');
}
{ // Partida encerrada no meio da cena.
  const p=palco();chama(p,'openTempleEvent()');chama(p,"templeChoose('bless')");p.ctx.state='menu';p.passa(3000);
  equal([p.ctx.state,p.ctx.wave,p.ctx.player.dmg],['menu',3,10],'sair no meio da cena não aplica nada nem volta para a partida');
}

// Artes: os planos têm o mesmo tamanho e a cena usa cada um deles.
const cena=read('src/campaign/temple-scene.js'),lado=f=>{const b=fs.readFileSync(path.join(root,'assets/temple',f+'.png'));return [b.readUInt32BE(16),b.readUInt32BE(20)]};
for(const f of ['fundo','templo','fogo','graca','frente']){equal(lado(f),[704,396],'plano '+f);ok(cena.includes("'"+f+"'"),'a cena não usa '+f)}
equal(lado('runas'),[135,15],'nove runas em fila');equal(lado('fogueira'),[144,30],'fogueira em duas camadas');
ok(cena.includes('prefers-reduced-motion')&&cena.includes('rv-still'),'a cena respeita quem pediu menos movimento');
ok(!/\.arc\(|\.ellipse\(/.test(cena),'nenhum círculo desenhado por cima do cenário');

const html=read('index.html');
equal([...html.matchAll(/class="temple-choice-btn" onclick="templeChoose\('(\w+)'\)"/g)].map(m=>m[1]),['rest','bless','shop'],'as três escolhas continuam na tela');
ok(html.indexOf('src/campaign/temple-scene.js')<html.indexOf('src/campaign/temple.js'),'a cena carrega antes das regras');
ok(html.includes('src/campaign/temple.css'),'o estilo do templo está no index');
for(const f of ['src/styles/04-run-screens.css','src/styles/12-theme-middle-earth.css','src/styles/17-responsive.css','src/ui/lunar.css','src/ui/vigil.css'])ok(!/temple-choice|temple-canvas|#temple-screen >/.test(read(f)),f+' ainda tem estilo antigo do templo');

// Tela de heróis no PC: cabe inteira, sem o zoom do tema antigo e sem barra de rolagem.
const vigil=read('src/ui/vigil.css'),pc=vigil.slice(vigil.indexOf('/* No PC a tela cabe inteira'));
ok(!/#char-select > \*/.test(read('src/styles/12-theme-middle-earth.css')),'o tema antigo voltou a ampliar a tela de heróis');
ok(/@media \(min-width:821px\) and \(min-height:561px\)\{[\s\S]{0,700}\.cs-rolavel\{overflow:hidden;grid-template-rows:minmax\(0,/.test(pc),'os cartões deixaram de dividir a altura que sobra');
console.log(`OK: Templo Antigo e tela de heróis conferidos (${checks} verificações).`);
