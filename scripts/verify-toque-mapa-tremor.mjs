/* Verificador de quatro coisas que ja falharam em jogo:
 *
 *   1. casas do acampamento que nao abriam para quem parava na frente delas;
 *   2. duplo clique que nao confirmava, ou que apertava o botao da tela seguinte;
 *   3. minimapa parado, que so mostrava o heroi e os alvos;
 *   4. Tremores do Devorador caindo fora da parte da arena que aparece na tela.
 *
 * Os itens 1, 2 e 4 EXECUTAM o codigo do jogo; nada aqui depende de navegador.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ler=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
let checagens=0;
const exigir=(c,m)=>{ if(!c) throw new Error(`FALHA: ${m}`); checagens++; };

/* ── 1. Toda casa abre pela frente, de ponta a ponta da fachada ── */
{
  const mundo={};mundo.window=mundo;mundo.globalThis=mundo;
  const ctx=vm.createContext(Object.assign(mundo,{Math,Object,console}));
  vm.runInContext(ler('src/camp/collision-map.js'),ctx);
  vm.runInContext(ler('src/camp/interaction-data.js'),ctx);
  const ids=['fazenda','cozinha','merlin','oficina','santuario','fogueira','portal','lago','arqueiro','contratos','guerreiro','treino'];
  const pontos=mundo.CampInteractionData.create(Object.fromEntries(ids.map(id=>[id,()=>id])));
  const alvo=(x,y)=>pontos.map(p=>[mundo.CampInteractionData.alcance(p,x,y),p.id]).filter(([d])=>d<Infinity).sort((a,b)=>a[0]-b[0])[0]?.[1];
  for(const id of ['cozinha','merlin','oficina','santuario','treino']){
    const [,x,y,meia]=mundo.CampValley.homes.find(casa=>casa[0]===id);
    for(let dx=-(meia-26);dx<=meia-26;dx+=8)for(const dy of [4,16,30,44])
      exigir(alvo(x+dx,y+dy)===id,`${id}: parado na frente (${dx},${dy}) o alvo foi ${alvo(x+dx,y+dy)||'nenhum'}`);
  }
  exigir(alvo(749,1066)==='portal','a escadaria sul do portal nao abre a expedicao');
}

/* ── 2. Duplo clique ── */
{
  class El{
    constructor(seletor,extra={}){Object.assign(this,{seletor,isConnected:true,textContent:seletor,cliques:0,disabled:false,pai:null,classes:new Set()},extra);
      this.classList={contains:c=>this.classes.has(c)};}
    closest(lista){for(let el=this;el;el=el.pai)if(lista.split(/,(?![^(]*\))/).some(s=>el.seletor===s||el.tipos?.includes(s)))return el;return null;}
    getAttribute(){return null;}
    click(){this.cliques++;this.aoClicar?.();}
    dispatchEvent(e){(this.eventos??=[]).push(e.key);}
  }
  let agora=0,ouvinte=null,dom=[];
  const janela={addEventListener:(tipo,f)=>{if(tipo==='click')ouvinte=f;},campaignHandleActionDown:()=>{janela.acoes=(janela.acoes||0)+1;}};
  const sandbox={window:janela,Element:El,performance:{now:()=>agora},Math,Object,state:'playing',DUPLO_MS:400,
    KeyboardEvent:class{constructor(_t,o){Object.assign(this,o);}},
    document:{querySelector:s=>dom.find(e=>e.seletor===s)||null,querySelectorAll:s=>dom.filter(e=>e.seletor===s)}};
  vm.runInContext(ler('src/ui/duplo-clique.js'),vm.createContext(sandbox));
  exigir(typeof ouvinte==='function','o duplo clique nao escuta a tela');
  const clicar=(alvo,t,x=100,detail=1)=>{agora=t;let engolido=false;
    ouvinte({detail,button:0,target:alvo,clientX:x,clientY:100,preventDefault(){},stopImmediatePropagation(){engolido=true;}});return engolido;};

  const painel=new El('#expedition-map-panel',{tipos:['[id$="-panel"]']});
  const bioma=new El('#biome-cards .biome-card',{pai:painel}),comecar=new El('#expedition-map-panel .expmap-start-btn');
  dom=[bioma,comecar];
  clicar(bioma,1000);exigir(comecar.cliques===0,'um clique so ja confirmou');
  clicar(bioma,1150);exigir(comecar.cliques===1,'dois cliques no cartao nao confirmaram');
  clicar(bioma,3000);clicar(bioma,3600);exigir(comecar.cliques===1,'dois cliques lentos confirmaram');
  clicar(bioma,5000);clicar(bioma,5100,160);exigir(comecar.cliques===1,'cliques longe um do outro viraram dupla');
  clicar(bioma,7000,100,0);clicar(bioma,7100,100,0);exigir(comecar.cliques===1,'Enter repetido no teclado virou dupla');

  const menu=new El('#main-menu',{tipos:['[id$="-menu"]']}),modo=new El('#mode-screen',{tipos:['.screen','[id$="-screen"]']});
  const jogar=new El('button',{pai:menu,textContent:'Jogar'}),outro=new El('button',{pai:modo,textContent:'Cooperativo'});
  clicar(jogar,9000);exigir(clicar(outro,9120)===true,'o segundo clique apertou um botao da tela que acabou de abrir');

  const capitulo=new El('#campaign-chapter-screen.active'),tela=new El('#campaign-chapter-screen');dom=[tela];
  clicar(capitulo,11000);clicar(capitulo,11100);exigir(tela.eventos?.join()==='Enter','dois cliques na abertura do capitulo nao valem Enter');

  const arena=new El('#canvas');
  clicar(arena,13000);clicar(arena,13100);exigir(janela.acoes===1,'dois cliques na arena nao acionam o altar por perto');
  janela.MXMiniMapa={dentro:()=>true};
  clicar(arena,15000);clicar(arena,15100);exigir(janela.acoes===1,'dois toques no mapa acionaram a arena');
}

/* ── 3. Minimapa ── */
{
  const mapa=ler('src/ui/mini-mapa.js'),cena=ler('src/rendering/scene.js'),html=ler('index.html');
  exigir(/MXMiniMapa\?\.desenhar\(c,t\)/.test(cena),'a cena nao desenha o minimapa');
  exigir(html.includes('src="src/ui/mini-mapa.js'),'index nao carrega o minimapa');
  for(const [trecho,oque] of [['for(const e of enemies)','inimigos'],['of w.zones','armadilhas'],['getTremor?.()','tremores'],
    ['bossMajor','chefe'],['currentPet','companheiro'],['getTodosAlvos()','objetivos'],['campaignEvents.getNode()','eventos']])
    exigir(mapa.includes(trecho),`o minimapa deixou de mostrar: ${oque}`);
  // No celular (banda) o combo fica acima do dash; no computador, acima do mapa.
  exigir(/VC\.map\.top=banda\?banda\.apoio:fy;VC\.map\.right=banda\?0:reserva;VC\.map\.at=/.test(mapa),'o combo perdeu a referencia de onde o mapa comeca');
  exigir(/const parado=w\.cfg\.motion/.test(mapa),'o minimapa ignora a opcao de reduzir movimento');
  exigir(!/\.arc\(|shadowBlur/.test(mapa.replace(/\/\*[\s\S]*?\*\//g,'')),'o minimapa voltou a usar circulo liso ou brilho borrado');
}

/* ── 4. Tremores: sempre na tela, com aviso, e quem sai da faixa nao apanha ── */
function arenaComTremor({camera,heroi,foge=false}){
  const sandbox={console,Math,Date,performance:{now:()=>1000}};sandbox.window=sandbox;sandbox.globalThis=sandbox;
  const b={l:38,t:205,r:1166,b:707};
  sandbox.MXWorld={bounds:b,w:1204,h:731,props:[],free:p=>p,project:(x,y)=>({x,y})};
  sandbox.MXCamera=camera;
  vm.runInContext(ler('src/campaign/campaign-objectives.js'),vm.createContext(sandbox));
  const danos=[],avisos=[],sons=[],tremidas=[];
  const obj=sandbox.CampaignObjectives.create({getPlayers:()=>[heroi],getEnemies:()=>[],getWave:()=>19,getArena:()=>'desert',
    damagePlayer:(pl,q)=>danos.push(q),spawnNotice:(x,y,t)=>avisos.push({x,y,t}),sound:s=>sons.push(s),shake:f=>tremidas.push(f),getObjectiveHpScale:()=>1});
  obj.startWave(19);
  const fases=[];let aviso=0,faixa=null,passou=[];
  for(let i=0;i<60*9;i++){
    obj.update(1/60);const t=obj.getTremor();if(!t)continue;
    if(fases.at(-1)!==t.phase)fases.push(t.phase);
    if(t.phase==='telegraph'){aviso+=1000/60;faixa??={y:t.y,alcance:t.alcance};if(foge&&aviso>500)heroi.y=t.y+t.alcance+14;}
    if(t.phase==='action')passou.push(t.x);
  }
  return {danos,avisos,sons,tremidas,fases,aviso,faixa,passou};
}
for(const [nome,camera,x,y] of [
  ['no meio',{x:282,y:100,z:1},602,321],
  ['no canto de baixo',{x:564,y:251,z:1},1100,690],
  ['no alto a esquerda',{x:0,y:0,z:1},70,215],
]){
  const r=arenaComTremor({camera,heroi:{x,y,hp:100,maxHp:100,idx:0}});
  exigir(r.fases.slice(0,3).join()==='telegraph,action,rastro',`${nome}: o tremor nao passou pelas tres fases (${r.fases.join()})`);
  const cima=r.faixa.y-r.faixa.alcance-camera.y,baixo=r.faixa.y+r.faixa.alcance-camera.y;
  exigir(cima>=0&&baixo<=480,`${nome}: a faixa caiu fora da tela (${Math.round(cima)} a ${Math.round(baixo)})`);
  exigir(r.avisos.some(a=>a.x>camera.x&&a.x<camera.x+640&&a.y>camera.y&&a.y<camera.y+480),`${nome}: o texto do aviso saiu da tela`);
  exigir(r.aviso>=1500,`${nome}: aviso curto demais para sair da faixa (${Math.round(r.aviso)} ms)`);
  exigir(Math.min(...r.passou)<=Math.max(38,camera.x)&&Math.max(...r.passou)>=Math.min(1166,camera.x+640),`${nome}: o verme nao cruza a tela inteira`);
  exigir(r.danos.length===1,`${nome}: parado na faixa, deveria apanhar uma vez (apanhou ${r.danos.length})`);
  exigir(r.tremidas.length>4&&r.sons.join()==='windup,rupture',`${nome}: faltou o tremor da tela ou o som`);
  const f=arenaComTremor({camera,heroi:{x,y:Math.min(y,600),hp:100,maxHp:100,idx:0},foge:true});
  exigir(f.danos.length===0,`${nome}: quem saiu da faixa apanhou mesmo assim`);
}
/* O verme inteiro atropela: herois, horda e servos, uma vez por passagem, e joga para fora. */
{
  const sandbox={console,Math,Date,performance:{now:()=>1000}};sandbox.window=sandbox;sandbox.globalThis=sandbox;
  sandbox.MXWorld={bounds:{l:38,t:205,r:1166,b:707},w:1204,h:731,props:[],free:p=>p,project:(x,y)=>({x,y})};
  sandbox.MXCamera={x:282,y:100,z:1};
  vm.runInContext(ler('src/campaign/campaign-objectives.js'),vm.createContext(sandbox));
  const bicho=(nome,x,y,extra)=>({nome,x,y,hp:100,maxHp:100,radius:14,dead:false,dano:[],voou:[],...extra});
  const heroi=bicho('heroi',602,440,{idx:0}),comum=bicho('comum',420,450),elite=bicho('elite',700,430,{isElite:true}),
    longe=bicho('longe',500,330),fantasma=bicho('fantasma',520,440,{isSpecter:true,phased:true}),servo=bicho('servo',760,445),dash=bicho('dash',650,440,{idx:1,_dashActive:true});
  const todos=[heroi,comum,elite,longe,fantasma,servo,dash];
  const obj=sandbox.CampaignObjectives.create({getPlayers:()=>[heroi,dash],getEnemies:()=>[comum,elite,longe,fantasma],getAllies:()=>[servo],getWave:()=>19,getArena:()=>'desert',
    damagePlayer:(q,n)=>q.dano.push(n),damageEnemy:(q,n)=>q.dano.push(n),damageAlly:(q,n)=>q.dano.push(n),arremessar:(q,dx,dy)=>{q.voou.push([dx,dy])},
    spawnNotice(){},sound(){},shake(){},getObjectiveHpScale:()=>1});
  obj.startWave(19);let faixa=null,fim=null;
  for(let i=0;i<60*8.4&&!(fim!==null);i++){obj.update(1/60);const t=obj.getTremor();if(!t)continue;if(t.phase==='telegraph'){faixa??={y:t.y,h:t.alcance};heroi.y=dash.y=t.y;}if(t.phase==='action')faixa.x=t.x,faixa.s=t.sentido;if(t.phase==='rastro')fim=faixa.x;}
  for(const [q,dano] of [[comum,60],[elite,25],[servo,45]])exigir(q.dano.length===1&&Math.abs(q.dano[0]-dano)<1e-9,q.nome+' deveria levar '+dano+' uma vez: '+q.dano);
  exigir(heroi.dano.length===1&&heroi.voou.length===1,'o heroi parado na faixa precisa apanhar e voar');
  for(const q of [heroi,comum,elite,servo]){exigir(q.voou.length===1,q.nome+' nao foi arremessado');exigir(Math.abs(q.y+q.voou[0][1]-faixa.y)>faixa.h,q.nome+' caiu dentro da faixa')}
  for(const q of [longe,fantasma,dash])exigir(!q.dano.length&&!q.voou.length,q.nome+' nao deveria ser atingido');
  exigir(faixa.s>0?fim>=282+640+330:fim<=282-330,'o verme sumiu com a cauda ainda na tela (x '+Math.round(fim)+')');
  const liga=ler('src/campaign/campaign-runtime.js');
  for(const d of ['getAllies','damageAlly','damageEnemy','arremessar'])exigir(liga.includes(d+':'),'a partida nao liga '+d);
}
/* Arremesso: curto, sem teleporte, e a resistencia da loja vale. */
{
  const chefes=['borralho','colossos','dune-breaker','kraken','white-wolf','hydra'].map(n=>'src/bosses/'+n+'.js').concat('src/pets/feras.js','src/campaign/ship-campaign.js');
  for(const f of chefes)exigir(/MXDevorador\??\.lanca\(/.test(ler(f)),f+': empurrao voltou a teleportar o heroi');
  exigir(/arremessar:\(quem,dx,dy\)=>MXDevorador\.lanca/.test(ler('src/campaign/boss-modifiers-setup.js')),'a onda de choque do modificador voltou a teleportar');
}
exigir(ler('src/core/game-loop.js').includes('MXTremorFx.verme(ctx,verme,t)'),'o Devorador nao e desenhado na passagem');

console.log(`OK: casas, duplo clique, minimapa e tremores (${checagens} checagens).`);
