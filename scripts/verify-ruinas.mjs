/* Ruínas do Véu: todo sorteio tem solução, a porta aparece uma vez certa por partida e a arte existe. */
import fs from 'node:fs';
import vm from 'node:vm';
let n=0;const ok=(c,m)=>{n++;if(!c)throw new Error('ruínas: '+m)};
const ler=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
let s=7;const r=()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff;
const m={console,document:undefined,cancelAnimationFrame(){},MXAmuletos:{}};m.window=m.globalThis=m;vm.createContext(m);
vm.runInContext("var bossRushMode=false,state='endwave',gameMode=1,player=null,player2=null,totalCoins=0",m);
for(const f of ['ruinas-atlas','amuletos-atlas','puzzles','estatuas-falas'])vm.runInContext(ler(`src/ruinas/${f}.js`),m);
const M=m.MXPuzzles;
/* ═══ Espelhos ═══ */
for(let i=0;i<3000;i++){
 const p=M.espelhos(r),l=p.espelhos;
 if(M.luz(p).chega)ok(false,'espelhos já resolvidos');
 if(l.length!==8||new Set(l.map(e=>M.chave(e.c,e.l))).size!==8)ok(false,'espelho em cima de espelho');
 if(l.some(a=>l.some(b=>a!==b&&a.c===b.c&&Math.abs(a.l-b.l)<2)))ok(false,'espelho escondido atrás de outro');
 for(const c of ['violeta','rubro'])if(new Set(l.filter(e=>e.cor===c).map(e=>e.grupo)).size!==1||l.filter(e=>e.cor===c).length!==2)ok(false,'par de cor quebrado');
 // Chega à solução só com giros permitidos, um por grupo errado.
 let giros=0;for(const g of new Set(l.map(e=>e.grupo))){const k=l.findIndex(e=>e.grupo===g);if(l[k].lado!==p.certo[k]){M.gira(p,l[k]);giros++}}
 if(!M.luz(p).chega||giros!==p.giros||giros<3)ok(false,'espelhos sem solução');
}
ok(true,'');
/* ═══ Lajes ═══ */
for(let i=0;i<3000;i++){
 const p=M.lajes(r),c=p.caminho;
 if(c[0][1]!==M.LL-1||c.at(-1)[1]!==0||c.length<11||c.length>17)ok(false,'caminho curto, comprido ou que não atravessa');
 for(let k=1;k<c.length;k++)if(Math.abs(c[k][0]-c[k-1][0])+Math.abs(c[k][1]-c[k-1][1])!==1)ok(false,'o caminho pula laje');
 if(c.some(([a,b])=>a<0||a>=M.LC||b<0||b>=M.LL||!M.segura(p,a,b)))ok(false,'laje certa que derruba');
}
ok(true,'');
/* ═══ Estátuas ═══ */
const onde=[0,0,0],honesta=[0,0,0];
for(let i=0;i<3000;i++){
 const p=M.estatuas(r),l=M.lugares(p.frases);
 if(l.length!==1||l[0]!==p.onde)ok(false,'charada com mais de uma resposta');
 if(p.frases.some((f,k)=>f[1]===k||M.valor(f,k,p.onde,p.honesta)!==(k===p.honesta)))ok(false,'mais de uma diz a verdade');
 onde[p.onde]++;honesta[p.honesta]++;
}
ok(Math.min(...onde)>850&&Math.min(...honesta)>700,'a resposta é previsível: '+onde+' / '+honesta);
/* ═══ Runas ═══ */
for(let i=0;i<3000;i++){
 const p=M.runas(r);if(p.seq.length<Math.max(...M.VOLTAS)||p.seq.some(v=>v<0||v>=M.PEDRAS))ok(false,'pedra que não existe');
 let fim='';for(const v of M.VOLTAS)for(let k=0;k<v;k++)fim=M.tocaRuna(p,p.seq[k]);if(fim!=='fim')ok(false,'sequência certa não venceu');
 const q=M.runas(r);if(M.tocaRuna(q,(q.seq[0]+1)%M.PEDRAS)!=='errou'||q.erros!==1||q.feito!==0)ok(false,'erro não contou');
}
/* ═══ Blocos ═══ Resolve de verdade, empurrando a partir do lado certo. */
for(let i=0;i<60;i++){
 const p=M.blocos(r),W=M.BC+2,chave=b=>[...b].sort((x,y)=>x-y).join();if(M.blocosProntos(p)||new Set([...p.blocos,...p.colunas]).size!==7)ok(false,'pedras prontas ou empilhadas');
 let camada=[[p.blocos,M.FORA]],fim=false;const vistos=new Set();
 for(let g=0;g<=p.passos&&!fim;g++){const prox=[];for(const [b,h] of camada){if(M.blocosProntos({...p,blocos:b})){fim=true;break}
  const v=M.alcance(b,p.colunas,h),k=chave(b)+'|'+v.indexOf(1);if(vistos.has(k))continue;vistos.add(k);
  for(let j=0;j<3;j++)for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){if(v[b[j]-x-y*W]!==1)continue;const q={...p,blocos:[...b]};if(M.empurra(q,j,x,y))prox.push([q.blocos,b[j]])}}camada=prox}
 if(!fim)ok(false,'pedras sem solução em '+p.passos+' empurrões');
}
/* ═══ Sombras ═══ */
for(let i=0;i<2000;i++){
 const p=M.sombras(r);let l=[p.poses],g=0;const v=new Set();while(l.length&&!l.some(a=>a.every(x=>!x))){const n=[];for(const a of l){if(v.has(''+a))continue;v.add(''+a);for(let k=0;k<3;k++)n.push(M.giraSombra(a,p.liga,k))}l=n;g++}
 if(!l.length||g!==p.giros||g<4)ok(false,'sombra sem solução ou fácil demais');
}
/* ═══ Canos ═══ */
for(let i=0;i<2000;i++){
 const p=M.canos(r);if(M.agua(p).chega)ok(false,'canos já ligados');
 const cam=p.cam.map(e=>[e.c??e[0],e.l??e[1]]);let certo=false;
 for(let k=0;k<cam.length;k++){const [c,l]=cam[k],n=cam[k+1];for(let t=0;t<4;t++){const a=M.agua(p),w=a.molhados.find(z=>z.c===c&&z.l===l),d=w&&[[0,-1],[1,0],[0,1],[-1,0]][w.para];if(a.chega||w&&n&&c+d[0]===n[0]&&l+d[1]===n[1])break;M.giraCano(p,c,l)}}
 certo=M.agua(p).chega;if(!certo)ok(false,'a água não chega nem com o caminho certo');
}
/* ═══ Eco ═══ */
for(let i=0;i<500;i++){const p=M.eco(r);if(p.placas.length!==M.RODADAS_ECO||!M.semBeco(p)||p.muros[0].includes(p.heroi)||p.muros[1].includes(p.eco)||p.placas.some(q=>q.passos<4))ok(false,'eco sem saída')}
ok(true,'');
/* ═══ Falas ═══ */
const F=m.MXRuinasFalas,todas=[...F.porta,...F.entrar,...F.recusa,...F.certo,...F.errado,...F.insulto.flat(),...F.achou,...F.nada,...F.volta,...Object.values(F.meio).flat()];
ok(new Set(todas).size===todas.length&&F.insulto.every(l=>l.length>=8)&&F.nomes.length===3,'fala repetida ou de menos');
for(const t of ['eu','eunao','com','sem','mente','sincera'])ok(F.frase[t].length>1&&F.frase[t].every(v=>v.includes('{X}')===!t.startsWith('eu')),'frase '+t);
/* ═══ Porta ═══ */
{
 vm.runInContext(ler('src/ruinas/ruinas.js'),m);const R=m.MXRuinas,abre=[];
 const fonte=ler('src/ruinas/ruinas.js');ok(/abertas\+\+;abrir\(seguir\);return true/.test(fonte),'contagem da porta');
 // Troca só a tela: a regra de quando ela aparece é a de verdade.
 vm.runInContext(fonte.replace('function abrir(seguir,tipo){','function abrir(seguir,tipo){globalThis.abriu.push(1);return;')
  .replaceAll('Math.random()','globalThis.sorte()'),Object.assign(m,{abriu:abre,sorte:r,MagoCampaignChapterData:{CAMPAIGN_LAST_WAVE:35}}));
 const Q=m.MXRuinas;let segundas=0;
 for(let i=0;i<4000;i++){Q.novaPartida();const ondas=[];for(let w=1;w<=35;w++){abre.length=0;if(Q.tenta(w,()=>{}))ondas.push(w);if((abre.length>0)!==(ondas.at(-1)===w))ok(false,'abriu sem avisar')}
  if(!(ondas[0]>=2&&ondas[0]<=4)||ondas.length>2||ondas.some(w=>w%5===0))ok(false,'portas em ondas erradas: '+ondas);if(ondas[1]){segundas++;if(ondas[1]<11)ok(false,'segunda porta cedo')}}
 ok(segundas>2200&&segundas<3400,'segunda porta fora da conta: '+segundas);
 m.bossRushMode=true;Q.novaPartida();ok(!Q.cabe(3),'porta no Modo Chefão');m.bossRushMode=false;m.MXTreino={ativo:true};ok(!Q.cabe(3),'porta no treino');
}
/* ═══ Arte e encaixes ═══ */
for(const [f,a] of [['assets/ruinas/pecas.png','MXRuinasAtlas'],['assets/ruinas/joias.png','MXAmuletosAtlas']]){
 const b=fs.readFileSync(f),w=b.readUInt32BE(16),h=b.readUInt32BE(20);for(const [k,p] of Object.entries(m[a]))ok(p[0]+p[6]*(p[2]+1)<=w+1&&p[1]+p[3]<=h,k+' sai da folha');
}
for(const k of ['fora','sala','cripta','abismo','clareira','deposito','teatro','cisterna','espelhado']){const b=fs.readFileSync('assets/ruinas/cenas/'+k+'.png');ok(b.readUInt32BE(16)===720&&b.readUInt32BE(20)===360,'cenário fora da medida: '+k)}
for(const k of ['porta','espelho_ouro','espelho_violeta','espelho_rubro','farol','laje','marca','estilhaco','coruja','sapo','caveira','altar','vela','raios','clarao','braseiro','petala','po','runa','bloco','placa','coluna','sineta','pano','totem','cano','registro','fonte','mureta','figura0','figura1','figura2','contorno0','contorno1','contorno2'])ok(m.MXRuinasAtlas[k],'falta a peça '+k);
ok(ler('src/campaign/campaign-system.js').includes('MXRuinas?.tenta(wave,continueBetweenWaves)')&&ler('src/core/game-session.js').includes('MXRuinas?.novaPartida()')&&ler('src/campaign/campaign-runtime.js').includes('MXRuinas?.limpa()')&&ler('src/core/game-loop.js').includes("state==='ruinas'")&&ler('src/core/scene-manager.js').includes("'ruinas-screen'"),'encaixe da porta');
for(const k of ['vaga','sino','trinca','coroa','coroa_cai','boneco','poeira','vidro','troco'])ok(m.MXAmuletosAtlas[k],'falta o efeito '+k);
ok(m.MXAmuletosAtlas.joias_mini?.[6]===24,'falta joia pequena para algum amuleto');
ok(['joias','joias2','joias3'].every(k=>m.MXAmuletosAtlas[k]?.[6]===8)&&ler('src/ruinas/ruinas.css').includes('* '+fs.readFileSync('assets/ruinas/joias.png').readUInt32BE(16)+')'),'joias dos amuletos fora da medida da folha');
/* Onde os amuletos aparecem: na luta, na pausa e no atalho do acampamento. */
{const h=ler('src/ui/vigil-hud.js'),c=ler('src/ui/camp.js'),i=ler('index.html');
 ok(h.includes('vh-amuletos')&&h.includes('A.ativos')&&h.includes('A.joia('),'a luta e a pausa não mostram os amuletos');
 ok(i.includes('onclick="MXCampUI.amuletos()"')&&c.includes('amuletos')&&ler('src/ruinas/amuletos.js').includes('MXCampUI'),'o acampamento perdeu o atalho dos amuletos')}
const html=ler('index.html');for(const id of ['ruinas-screen','rn-canvas','rn-falas','rn-titulo','rn-sub','rn-desistir','rn-relogio','rn-botoes'])ok(html.includes(`id="${id}"`),'falta #'+id);
console.log(`Ruínas do Véu: ${n} conferências ok, mais de 16 mil puzzles sorteados com solução.`);
