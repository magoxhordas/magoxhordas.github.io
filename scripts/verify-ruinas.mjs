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
/* ═══ Falas ═══ */
const F=m.MXRuinasFalas,todas=[...F.porta,...F.entrar,...F.recusa,...F.certo,...F.errado,...F.insulto.flat(),...F.achou,...F.nada];
ok(new Set(todas).size===todas.length&&F.insulto.every(l=>l.length>=8)&&F.nomes.length===3,'fala repetida ou de menos');
for(const t of ['eu','eunao','com','sem','mente','sincera'])ok(F.frase[t].length>1&&F.frase[t].every(v=>v.includes('{X}')===!t.startsWith('eu')),'frase '+t);
/* ═══ Porta ═══ */
{
 vm.runInContext(ler('src/ruinas/ruinas.js'),m);const R=m.MXRuinas,abre=[];
 const fonte=ler('src/ruinas/ruinas.js');ok(/abertas\+\+;abrir\(seguir\);return true/.test(fonte),'contagem da porta');
 // Troca só a tela: a regra de quando ela aparece é a de verdade.
 vm.runInContext(fonte.replace('function abrir(seguir,tipo){','function abrir(seguir,tipo){globalThis.abriu.push(1);return;')
  .replaceAll('Math.random()','globalThis.sorte()'),Object.assign(m,{abriu:abre,sorte:r}));
 const Q=m.MXRuinas;let segundas=0;
 for(let i=0;i<4000;i++){Q.novaPartida();const ondas=[];for(let w=1;w<=30;w++){abre.length=0;if(Q.tenta(w,()=>{}))ondas.push(w);if((abre.length>0)!==(ondas.at(-1)===w))ok(false,'abriu sem avisar')}
  if(!(ondas[0]>=2&&ondas[0]<=4)||ondas.length>2||ondas.some(w=>w%5===0))ok(false,'portas em ondas erradas: '+ondas);if(ondas[1]){segundas++;if(ondas[1]<11)ok(false,'segunda porta cedo')}}
 ok(segundas>2200&&segundas<3400,'segunda porta fora da conta: '+segundas);
 m.bossRushMode=true;Q.novaPartida();ok(!Q.cabe(3),'porta no Modo Chefão');m.bossRushMode=false;m.MXTreino={ativo:true};ok(!Q.cabe(3),'porta no treino');
}
/* ═══ Arte e encaixes ═══ */
for(const [f,a] of [['assets/ruinas/sala.png','MXRuinasAtlas'],['assets/ruinas/amuletos.png','MXAmuletosAtlas']]){
 const b=fs.readFileSync(f),w=b.readUInt32BE(16),h=b.readUInt32BE(20);for(const [k,p] of Object.entries(m[a]))ok(p[0]+p[6]*(p[2]+1)<=w+1&&p[1]+p[3]<=h,k+' sai da folha');
}
for(const k of ['sala','abismo','fora','porta','espelho_ouro','espelho_violeta','espelho_rubro','farol','laje','marca','estilhaco','coruja','sapo','caveira','altar','vela','cripta','raios','clarao','braseiro'])ok(m.MXRuinasAtlas[k],'falta a peça '+k);
ok(ler('src/campaign/campaign-system.js').includes('MXRuinas?.tenta(wave,continueBetweenWaves)')&&ler('src/core/game-session.js').includes('MXRuinas?.novaPartida()')&&ler('src/campaign/campaign-runtime.js').includes('MXRuinas?.limpa()')&&ler('src/core/game-loop.js').includes("state==='ruinas'")&&ler('src/core/scene-manager.js').includes("'ruinas-screen'"),'encaixe da porta');
ok(m.MXAmuletosAtlas.joias?.[6]===8&&ler('src/ruinas/ruinas.css').includes('* '+fs.readFileSync('assets/ruinas/amuletos.png').readUInt32BE(16)+')'),'joias dos amuletos fora da medida da folha');
const html=ler('index.html');for(const id of ['ruinas-screen','rn-canvas','rn-falas','rn-titulo','rn-sub','rn-desistir','rn-relogio','rn-botoes'])ok(html.includes(`id="${id}"`),'falta #'+id);
console.log(`Ruínas do Véu: ${n} conferências ok, 9 mil puzzles sorteados com solução.`);
