/* As novidades das seis casas do vale: desfazer e maldições (Merlin), evolução e dupla de pets
   (Santuário), boneco e provas (Casa de Treino), peixe lendário e aquário (Píer), contrato da
   semana e vingança (Contratos), conversas e troféus (Fogueira). Roda o código de verdade. */
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
let n=0;const ok=(c,m)=>{n++;if(!c)throw new Error('novidades: '+m)};
const ler=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const trecho=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);ok(i>=0&&j>i,'trecho ausente: '+a);return s.slice(i,j)};
const mundo=(extra={})=>{const m={console,setTimeout:()=>0,clearTimeout(){},addEventListener(){},...extra};m.window=m.globalThis=m;return vm.createContext(m)};
const roda=(m,s,f)=>vm.runInContext(s,m,{filename:f});
const cofre=()=>{const d=new Map();return {d,readJSON:(k,p)=>d.has(k)?JSON.parse(d.get(k)):p,writeJSON:(k,v)=>{d.set(k,JSON.stringify(v));return true},readNumber:(k,p)=>d.has(k)?Number(d.get(k)):p}};
const html=ler('index.html'),pos=f=>html.indexOf('src="'+f);

/* ═══ Ordem de carga ═══ */
for(const [a,b] of [['src/camp/fogueira-falas.js','src/camp/fogueira.js'],['src/camp/collision-map.js','src/camp/fogueira.js'],['src/camp/sentados-atlas.js','src/camp/fogueira.js'],['src/camp/fogueira.js','src/camp/village.js'],
  ['src/camp/fishing-view.js','src/camp/peixe-lendario.js'],['src/camp/fishing-view.js','src/camp/aquario.js'],['src/camp/valley.js','src/camp/treino.js']])
  ok(pos(a)>0&&pos(a)<pos(b),`${a} precisa carregar antes de ${b}`);

/* ═══ Merlin: desfazer ═══ */
{
 const loja=ler('src/camp/meta-shop.js'),gasto=[],m=mundo({savePersistentData(){},renderMetaShop(){},CampProgressionSystem:{giveBack:c=>gasto.push(c),curse(){return this.c||null},setCurse(id){this.c=id}}});
 roda(m,`var campCoins=100,totalCoins=100,state='menu',activeCookingBuffs=[],bossRushMode=false;var metaUpgrades={vida:3,mesa:1,gastro_mesa:1};
  var META_UPGRADE_DEFS=[{id:'vida',maxLevel:5,cost:n=>({pedra:5*(n+1)})},{id:'gastro_mesa',maxLevel:1,cost:()=>({madeira:9})}];`);
 roda(m,trecho(loja,'const TAXA_DE_DESFAZER','globalThis.MXMaldicao=MXMaldicao;')+'\nglobalThis.MXMaldicao=MXMaldicao;');
 ok(m.metaUndoInfo('vida').taxa===60&&m.metaUndoInfo('vida').volta.pedra===15,'desfazer cobra pelo nível e devolve o preço do último');
 ok(m.undoMetaUpgrade('vida')&&m.campCoins===40&&m.totalCoins===40&&m.metaUpgrades.vida===2&&gasto[0].pedra===15,'desfazer não acertou as contas');
 ok(m.undoMetaUpgrade('vida')&&m.campCoins===0&&!m.undoMetaUpgrade('vida')&&m.metaUpgrades.vida===1&&gasto.length===2,'desfez sem moedas para a taxa');
 m.campCoins=500;roda(m,'activeCookingBuffs=[1,2,3,4]');ok(!m.undoMetaUpgrade('gastro_mesa')&&m.campCoins===500,'a mesa sumiu com a refeição em cima');
 roda(m,"activeCookingBuffs=[];state='playing'");ok(!m.undoMetaUpgrade('gastro_mesa'),'desfez no meio da partida');
 roda(m,"state='menu'");ok(m.undoMetaUpgrade('gastro_mesa')&&m.metaUpgrades.gastro_mesa===false&&!m.undoMetaUpgrade('gastro_mesa'),'melhoria de um nível não voltou a ficar fechada');
 // Maldições: toda uma pesa e paga; quem pesa mais paga mais ou igual.
 const X=m.MXMaldicao,CHAVES=['vida','dano','chefe','ritmo','ouro','passo'];
 ok(X.LISTA.length===7&&new Set(X.LISTA.map(c=>c.id)).size===7,'são sete maldições');
 for(const c of X.LISTA){
  ok(c.achados>0&&c.porOnda>0&&X.riscos(c).length>0&&X.premios(c).length===2,c.name+' não tem risco ou prêmio');
  for(const k of CHAVES)if(c[k])ok(['ouro','passo'].includes(k)?c[k]<1:c[k]>1,`${c.name}: ${k} ajuda em vez de atrapalhar`);
  X.escolhe(c.id);ok(X.escolhida===c,'não assinou '+c.name);
  const p={speed:100};X.comeca([p,null]);ok(X.contrato===c&&X.escolhida===null,'a escolha precisa gastar na saída');
  ok(X.ativas.length===(c.sorteio||1)&&new Set(X.ativas).size===X.ativas.length&&CHAVES.some(k=>X[k]!==1),c.name+' não pesou na partida');
  ok(Math.abs(p.speed-100*X.passo)<1e-9,'o passo não mudou');
  const antes=m.campCoins,u=X.paga(6);ok(u.moedas===6*c.porOnda&&m.campCoins===antes+u.moedas&&!X.paga(6),c.name+' pagou errado ou duas vezes');
  ok(CHAVES.every(k=>X[k]===1)&&X.achados===0,'a maldição continuou depois da partida');
 }
 X.escolhe('fila');X.escolhe('fila');ok(X.escolhida===null,'tocar de novo precisa desistir da maldição');
 X.escolhe('vidro');roda(m,'bossRushMode=true');ok(X.comeca([{speed:1}])===null&&X.dano===1&&X.escolhida?.id==='vidro','o Modo Chefão não pode gastar nem usar a maldição');
}

/* ═══ Santuário: evolução e dupla ═══ */
{
 const s=ler('src/pets/companions.js'),m=mundo();
 roda(m,'var capturedPets={ignis:true,umbra:true,aegis:true},petLevels={ignis:3,umbra:2,aegis:5},petMissions={};'+trecho(s,'const PET_DUPLA_NIVEL','\n// ')+'\nObject.assign(globalThis,{petDuplaPronta,PET_DUPLA_FORCA});');
 ok(!m.petDuplaPronta('ignis','umbra')&&m.petDuplaPronta('ignis','aegis')&&!m.petDuplaPronta('ignis','ignis')&&!m.petDuplaPronta('ignis',null),'a dupla pede dois pets diferentes no nível 3');
 m.petMissions.aegis={ida:1};ok(!m.petDuplaPronta('ignis','aegis'),'pet em missão não luta');
 ok(m.PET_DUPLA_FORCA*2>1&&m.PET_DUPLA_FORCA*2<=1.5,'a dupla precisa valer mais que um pet, sem dobrar a força');
 for(const id of ['ignis','zefiro','aurora','umbra','aegis'])for(const f of [`assets/pets/reforged/${id}-evo.png`,`assets/pets/${id}/icon-evo.png`]){
  const b=fs.readFileSync(f);ok(b.readUInt32BE(0)===0x89504e47&&b.readUInt32BE(16)>0,f+' quebrado');}
 for(const id of ['ignis','aegis'])ok(!fs.readFileSync(`assets/pets/reforged/${id}-evo.png`).equals(fs.readFileSync(`assets/pets/reforged/${id}.png`)),id+' evoluiu e ficou igual');
}

/* ═══ Casa de Treino e curiosidade do Píer, no vale de verdade ═══ */
const SKILLS=['vida','dano','passo','guarda','mente'];
{
 const abre=salvo=>{const m=mundo({SaveSystem:cofre(),Audio:{reforged(){}},LOOT_ITEM_NAME:id=>id,savePersistentData(){}});
  roda(m,`var villageSave=${JSON.stringify(salvo)},globalInventory={madeira:99,pedra:99},campCoins=5000,totalCoins=5000,workshopUpgrades={},activeCookingBuffs=[];
   var FISH_DEFS=[{id:'celestial',spd:1},{id:'truta',spd:.5}];`);
  for(const f of ['collision-map','residents','valley'])roda(m,ler(`src/camp/${f}.js`),f);return m};
 const novo=abre({levels:{vida:4,dano:3}}),B=novo.CampBonds;
 ok(B.faltaProva('vida')&&!B.train('vida')&&B.data.levels.vida===4&&novo.campCoins===5000,'o nível 5 saiu sem a prova');
 ok(!B.faltaProva('dano')&&B.train('dano')&&B.data.levels.dano===4&&!B.train('dano'),'o nível 4 não pede prova, o 5 pede');
 B.data.provas.vida=true;ok(B.train('vida')&&B.data.levels.vida===5,'a prova vencida não liberou o nível 5');
 ok(abre({levels:{mente:5}}).CampBonds.data.provas.mente,'quem já tinha o nível 5 perdeu a prova');
 // Provas: uma por habilidade, com falas dos dois jeitos.
 novo.CampValleyScene={sprite(){}};roda(novo,ler('src/camp/treino.js'),'treino');
 const P=novo.MXTreino.PROVAS;ok(SKILLS.every(k=>P[k])&&Object.keys(P).length===5,'são cinco provas, uma por habilidade');
 for(const [k,p] of Object.entries(P)){ok(p.nome&&p.dica.length<=90&&p.ganhou.length>=2&&p.perdeu.length>=2,'prova incompleta: '+k);ok(p.tempo<=75,'prova comprida demais: '+k)}
 // Peixe lendário: a paciência sobe até o teto, some quando ele vem e volta do salvamento.
 ok(B.curiosidade()===0,'a curiosidade começa em zero');for(let i=0;i<80;i++)B.lancou(false);
 ok(Math.abs(B.curiosidade()-12)<1e-9,'a curiosidade precisa ter teto');B.lancou(true);ok(B.curiosidade()===0,'o lendário veio e a curiosidade ficou');
 B.lancou(false,20);ok(B.data.espera===20,'perder a luta precisa deixar o peixe por perto');ok(abre({espera:33}).CampBonds.data.espera===33&&abre({espera:-4}).CampBonds.data.espera===0,'a espera não volta certa do salvamento');
 const pesca=ler('src/camp/fishing-minigame.js');ok(/lendário:1\+CampBonds\.curiosidade\(\)/.test(pesca)&&/fish\.rarity==='lendário'\)return _startLendario/.test(pesca),'o lendário precisa virar luta');
 // Aquário guarda o maior de cada espécie.
 let maior=0;for(let i=0;i<30;i++){const r=B.catchFish({id:'truta',spd:.5,value:4},1,'lago',Math.random(),Math.random());maior=Math.max(maior,r.cm);ok(r.record===(r.cm===maior&&B.data.records.truta===r.cm)||!r.record,'recorde errado')}
 ok(B.data.records.truta===maior,'o aquário perdeu o recorde');
}

/* ═══ Treino não conta; derrota guarda quem matou ═══ */
const partida=(meta,faz)=>{const S=cofre(),m=mundo({SaveSystem:S});roda(m,ler('src/core/run-stats-system.js'),'run-stats');const vistos=[];m.RunStats.on('*',e=>vistos.push(e.type));m.RunStats.start(meta);faz(m.RunStats);return {S,m,vistos,h:S.readJSON(m.RunStats.HISTORY_KEY,[])}};
{
 const t=partida({mode:'treino',players:[{classId:'mage'}]},R=>{R.recordDamage?.({amount:50,playerIndex:0});R.discard()});
 ok(!t.vistos.length&&!t.h.length&&!t.S.d.size,'o treino deixou rastro: '+t.vistos);
 const p=partida({mode:'campaign',players:[{classId:'viking'}],wave:10},R=>{R.recordBossStart({id:'aracne',name:'Aracne'});R.finish('defeat',{wave:10})});
 ok(p.h[0].killer==='aracne'&&p.h[0].wave===10&&p.h[0].result==='defeat'&&p.h[0].classIds[0]==='viking','o histórico não guardou quem matou');
 const v=partida({mode:'campaign',players:[{classId:'mage'}],wave:30},R=>R.finish('victory',{wave:30}));ok(v.h[0].killer===null,'vitória não tem algoz');
}

/* ═══ Contratos: da semana e vingança ═══ */
const quadro=(S=cofre(),agora)=>{const m=mundo({SaveSystem:S,RunStats:{on(t,f){if(t==='runFinished')m.fecha=f},getSnapshot:()=>null}});
 if(agora)roda(m,`{const D=Date;globalThis.Date=class extends D{constructor(...a){a.length?super(...a):super(globalThis.AGORA)}static now(){return globalThis.AGORA}}}`),m.AGORA=agora;
 for(const f of ['contracts-data','contracts-system'])roda(m,ler(`src/camp/${f}.js`),f);m.ContractsSystem.configurar({});return m};
const foto=(x={})=>({result:'defeat',mode:'campaign',difficulty:'medium',threatLevel:0,maxWave:12,killer:null,team:{kills:120,damageDealt:9e3,criticals:20,elites:4,bosses:1,maxCombo:30,coinsEarned:300,coinsSpent:80},
 players:[{classId:'mage',lowestHpPercent:40}],blessings:[],weapons:[],bossFights:[],longestFlawlessStreak:0,...x});
{
 const m=quadro(),D=m.ContractsData,SEG=Date.UTC(2026,11,21),DIA=864e5;
 ok(new Date(SEG).getUTCDay()===1&&D.semanaDe(SEG)!==D.semanaDe(SEG-1),'a semana vira na segunda-feira');
 for(let d=0;d<7;d++)ok(D.semanaDe(SEG+d*DIA)===D.semanaDe(SEG),'a semana virou no meio');
 const s0=D.semanaDe(SEG);ok(D.fimDaSemana(s0)===SEG+7*DIA,'o prazo da semana está errado');
 ok(quadro().ContractsData.daSemana(s0).nome===D.daSemana(s0).nome,'o contrato da semana muda de pessoa para pessoa');
 for(let i=0;i<200;i++)ok(D.daSemana(s0+i).nome!==D.daSemana(s0+i+1).nome,'a semana repetiu o contrato');
 const bloco=D.SEMANAIS.length;let i0=s0;while(i0%bloco)i0++;ok(new Set(Array.from({length:bloco},(_,i)=>D.daSemana(i0+i).nome)).size===bloco,'um contrato voltou antes de passar por todos');
 for(const c of D.SEMANAIS)ok(typeof m.ContractsSystem.METRICAS[c.metrica]==='function'&&c.alvo>0&&c.recompensa.moedas>=320&&c.recompensa.moedas<=420,'contrato da semana quebrado: '+c.id);
 // Soma entre partidas e volta a zero na semana seguinte.
 let n0=s0;while(!D.daSemana(n0).soma||D.daSemana(n0).metrica!=='abates'&&!/abat|kill/i.test(D.daSemana(n0).metrica)){n0++;if(n0>s0+60)break}
 const quando=D.fimDaSemana(n0)-3*DIA,S=cofre(),q=quadro(S,quando),C=q.ContractsSystem;ok(C.semana().contrato.soma,'não achei contrato que soma');
 q.fecha({snapshot:foto()});const um=C.semana().soma;ok(um>0,'a partida não somou na semana');q.fecha({snapshot:foto()});ok(C.semana().soma===um*2||C.semana().feito,'a segunda partida não somou');
 ok(quadro(S,quando).ContractsSystem.semana().soma===C.semana().soma,'a soma da semana se perdeu ao recarregar');
 ok(quadro(S,quando+7*DIA).ContractsSystem.semana().soma===0,'a soma passou para a semana seguinte');
 // Vingança: quem matou vira procurado, vale mais a cada morte e some quando cai.
 const w=quadro(),V=w.ContractsSystem;ok(V.vinganca()===null,'ninguém morreu ainda');
 w.fecha({snapshot:foto({killer:'boss_skel_king'})});const p1=V.vinganca().contrato;ok(p1.chefe==='skeleton_king','o procurado está errado: '+p1.chefe);
 w.fecha({snapshot:foto({killer:'skeleton_king'})});const p2=V.vinganca().contrato;ok(p2.recompensa.moedas>p1.recompensa.moedas,'morrer de novo precisa aumentar o prêmio');
 for(let i=0;i<9;i++)w.fecha({snapshot:foto({killer:'skeleton_king'})});ok(V.vinganca().contrato.recompensa.moedas<=p1.recompensa.moedas*2.2,'o prêmio cresce sem parar: morrer de propósito valeria a pena');
 w.fecha({snapshot:foto({killer:'aracne'})});ok(V.vinganca().contrato.chefe==='aracne','o procurado é sempre o último');
 w.fecha({snapshot:foto({result:'victory',bossFights:[{id:'aracne',victory:true}]})});ok(V.vinganca()===null&&V.ultimosEspeciais().some(e=>e.concluido&&e.contrato.chefe==='aracne'),'a vingança não fechou');
 w.fecha({snapshot:foto({killer:'coisa_estranha'})});ok(V.vinganca()===null,'algoz desconhecido virou cartaz');
 for(const [id,c] of Object.entries(D.CHEFES))ok(c.nome&&D.vinganca(id,1).recompensa.moedas>=80&&D.chefeId(id)===id,'cartaz quebrado: '+id);
}

/* ═══ Fogueira ═══ */
{
 const S=cofre(),m=mundo({SaveSystem:S,MXAnimation:{colors:{mage:'#a',archer:'#b',viking:'#c',necromancer:'#d'}},RunStats:{RECORDS_KEY:'rec',HISTORY_KEY:'his'}});
 for(const f of ['contracts-data','collision-map','fogueira-falas','fogueira'])roda(m,ler(`src/camp/${f}.js`),f);
 const F=m.MXFogueira,L=m.MXFogueiraFalas,CLASSES=['mage','warrior','archer','viking','necromancer'],NOMES=Object.values(F.NOMES);
 // Toda fala cabe no balão, tem dono conhecido e aparece uma vez só no acampamento inteiro.
 roda(m,ler('src/camp/passatempos-falas.js'));const antigas=new Set();JSON.stringify(m.CampPassatemposFalas||{},(k,v)=>{if(typeof v==='string')antigas.add(v);return v});
 const ditas=new Set(),VAR=/\{(\w+)\}/g,SABE=['onda','abates','combo','moedas','limpas','tempo','oChefe'];let cenas=0;
 const confere=(lista,onde,quem)=>{ok(Array.isArray(lista)&&lista.length>=2,onde+': precisa de pelo menos duas cenas');for(const c of lista){cenas++;ok(c.length>=(quem[0]==='Placa'?2:3)&&c.length<=6,`${onde}: cena com ${c.length} falas`);
  for(const [q,t] of c){ok(q==='H'||quem.includes(q),`${onde}: quem é "${q}"?`);ok(t&&t.length<=100,`${onde}: fala comprida: ${t}`);ok(t==='...'||!ditas.has(t)&&!antigas.has(t),'fala repetida: '+t);ditas.add(t);for(const [,v] of t.matchAll(VAR))ok(SABE.includes(v),'variável desconhecida: '+v)}}};
 for(const [k,l] of Object.entries(L.CENAS))confere(l,k,NOMES);for(const [k,l] of Object.entries(L.CLASSE))confere(l,k,NOMES.filter(x=>x!==F.NOMES[k]));for(const [k,l] of Object.entries(L.ALGOZ))confere(l,k,NOMES);
 for(const [k,l] of Object.entries(L.TROFEUS)){confere(l,'troféu '+k,['Placa']);ok(l[0][0][1].includes('{tempo}'),k+': a placa não mostra o tempo')}
 ok(cenas>=90,'poucas conversas: '+cenas);ok(CLASSES.every(c=>L.CLASSE[c]),'falta conversa de uma classe');
 for(const k of Object.keys(m.ContractsData.CHEFES))ok(L.ALGOZ[k]||L.ALGOZ.fera,'ninguém comenta '+k);
 for(const k of Object.keys(F.CHEFES))ok(L.ALGOZ[k]&&L.TROFEUS[k],'falta fala do chefe '+k);
 // Cada herói, em cada tipo de partida, ouve conversa do assunto certo e sem falante ausente.
 const R=(x={})=>({id:'r'+Math.random(),mode:'campaign',result:'defeat',wave:8,kills:90,maxCombo:20,classIds:['mage'],coinsLeft:10,killer:null,...x});
 const CASOS={nada:null,cedo:R({wave:2}),meio:R(),longe:R({wave:22}),vitoria:R({result:'victory',wave:30}),chefaoGanhou:R({mode:'bossrush',result:'victory'}),chefaoPerdeu:R({mode:'bossrush'}),numeros:R({maxCombo:90,kills:400,flawless:5,coinsLeft:300}),
  pet:R({killer:'pet:ignis'}),...Object.fromEntries(Object.keys(L.ALGOZ).filter(k=>k!=='fera').map(k=>['algoz '+k,R({killer:k})]))};
 for(const [nome,r] of Object.entries(CASOS))for(const cl of CLASSES){
  S.writeJSON('his',r?[{...r,classIds:[cl]}]:[]);const st={x:764,y:600},mv={time:0},fogo=F.create({S:st,m:mv,classe:()=>cl});fogo.enter();
  ok(!fogo.presentes().some(h=>h.id===cl)&&fogo.presentes().length===(['mage','viking','necromancer'].includes(cl)?2:3),'o personagem de quem joga está sentado: '+cl);
  const primeira=fogo.estreia();ok(primeira&&fogo.estreia()===null,`${nome}/${cl}: a conversa precisa começar sozinha uma vez`);
  const algoz=r&&r.result==='defeat'&&m.ContractsData.chefeId(r.killer),moldes=algoz?L.ALGOZ[algoz]||L.ALGOZ.fera:null;
  if(moldes){const bate=(c,d)=>c.length===d.length&&c.every(([q,t],i)=>q===d[i][0]&&new RegExp('^'+t.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{\w+\}/g,'.+')+'$').test(d[i][1]));ok(moldes.some(c=>bate(c,primeira)),`${nome}/${cl}: não falaram do chefe`)}
  const todas=[primeira];for(let i=0;i<12;i++){const c=fogo.proximaCena();ok(c,`${nome}/${cl}: acabou a conversa`);todas.push(c)}
  for(const c of todas)for(const [q,t] of c){ok(q==='H'||fogo.quem(q),`${nome}/${cl}: ${q} fala sem estar lá`);ok(!/[{}]|undefined|NaN|null/.test(t),`${nome}/${cl}: ${t}`)}
 }
 // Banco cheio só ouve; no outro sobra um lugar longe de quem já está sentado.
 const f=F.create({S:{x:700,y:520},m:{time:0},classe:()=>'warrior'});ok(f.lugar({x:868})===null&&f.lugar({x:660})>0,'o jogador sentou no colo de alguém');
 const f2=F.create({S:{x:700,y:520},m:{time:0},classe:()=>'mage'});ok(f2.lugar({x:868})<0&&f2.lugar({x:660})>0,'sobrou lugar no lado errado');
 // Sentados de verdade: pose própria para os cinco, com os pés no chão, e ninguém em cima do vizinho.
 const desenhos=[],lapis={fillStyle:'',fillRect(){},drawImage(...a){desenhos.push(a)}},png=fs.readFileSync('assets/camp/sentados.png'),[lw,lh]=[png.readUInt32BE(16),png.readUInt32BE(20)];
 roda(m,ler('src/camp/sentados-atlas.js'));const Q=m.CampSentados.quadros,H=m.CampSentados.herois;ok(!F.senta(lapis,'mage',0,0,0),'sem a folha, o herói de pé precisa continuar aparecendo');
 m.Image=class{get naturalWidth(){return lw}};roda(m,ler('src/camp/fogueira.js'),'fogueira');const G=m.MXFogueira,caixa=(id,k)=>H[id][k].map(i=>Q[i]).reduce(([a,b],q)=>[Math.min(a,q[4]),Math.max(b,q[4]+q[2])],[99,-99]);
 for(const id of CLASSES){
  ok(H[id]?.parado.length===32&&H[id].fala.length===8,id+': faltam quadros da pose sentada');ok(new Set(H[id].parado).size>=4&&new Set(H[id].fala).size>=4,id+': sentado, parece uma estátua');
  for(const i of [...H[id].parado,...H[id].fala]){const [x,y,w,h,,dy]=Q[i];ok(x>=0&&y>=0&&x+w<=lw&&y+h<=lh,id+': quadro fora da folha');ok(dy+h>=-1&&dy+h<=1,id+': os pés não tocam o chão');ok(h>=44&&h<=62,id+': altura estranha sentado')}
  for(const fala of [false,true])for(let t=0;t<4400;t+=60){desenhos.length=0;ok(G.senta(lapis,id,300,500,t,fala)&&desenhos.length===1&&desenhos[0].slice(1).every(Number.isInteger),id+': a pose sentada não desenhou inteira')}
  desenhos.length=0;for(const t of [0,900,3100])G.senta(lapis,id,300,500,t,false,true);ok(new Set(desenhos.map(d=>d.slice(1).join())).size===1,id+': com movimento reduzido, não deveria se mexer');
 }
 for(const cl of CLASSES){
  const o=G.create({S:{x:700,y:520},m:{time:0},classe:()=>cl}),todos=o.presentes();for(const x of [660,868]){const l=o.lugar({x});if(l!==null)todos.push({id:cl,x:x+l})}
  for(const a of todos)for(const b of todos)if(a.x<b.x&&b.x-a.x<60)ok(a.x+caixa(a.id,'parado')[1]<=b.x+caixa(b.id,'parado')[0]+4,`${a.id} e ${b.id} se atropelam no banco`);
 }
 const vila=ler('src/camp/camp-v2.js');ok(/S\.sentado && window\.MXFogueira\?\.senta\(/.test(vila)&&!/sentado\)\{[^}]*clip/.test(vila),'o personagem de quem joga voltou a sentar cortado');
 // Troféus: só de quem caiu, sólidos só depois da vitória, e o jogo salvo antigo também conta.
 ok(!F.visiveis.length&&!F.solido(590,680),'apareceu troféu sem vitória');
 S.writeJSON('rec',{bossTimes:{skeleton_king:41000,frost:61000,pet_ignis:9e3}});const f3=F.create({S:{x:0,y:0},m:{time:0},classe:()=>'mage'});ok(f3.enter()&&!f3.enter(),'troféu novo precisa refazer o caminho uma vez só');
 ok(F.visiveis.map(t=>t.id).sort().join()==='ice_giant,skeleton_king','troféus errados: '+F.visiveis.map(t=>t.id));
 for(const t of F.visiveis)ok(F.solido(t.x,t.y-4)&&!F.solido(t.x,t.y+20),'o pedestal não segura o herói');
 S.d.set('mvh_max_wave','21');f3.enter();ok(F.visiveis.length===4&&F.visiveis.every(t=>m.CampValley.trofeus.some(v=>v[0]===t.id)),'o jogo salvo antigo perdeu os troféus');
 S.d.set('mvh_max_wave','20');S.d.delete('rec');f3.enter();ok(F.visiveis.length===3,'chegar no chefe não é vencer o chefe');
 ok(m.CampValley.trofeus.length===6&&Object.keys(F.CHEFES).every(k=>m.CampValley.trofeus.some(t=>t[0]===k)),'falta lugar para um troféu');
 ok(F.relogio(41000)==='41 s'&&F.relogio(120000)==='2 min'&&F.relogio(151000)==='2 min 31 s','o relógio da placa está errado');
 const atlas=ler('src/camp/objetos-atlas.js');for(const k of Object.keys(F.CHEFES))ok(atlas.includes('"trofeu_'+k+'"'),'falta o desenho do troféu '+k);
 console.log(`OK: novidades das seis casas do acampamento, ${cenas} conversas da fogueira (${n} verificações).`);
}
