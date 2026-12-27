/* Segurança do progresso: selo do salvamento (src/core/save-system.js) e guarda (src/core/guarda.js).
   Tão importante quanto barrar a trapaça é nunca acusar quem joga limpo. */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const raiz=fileURLToPath(new URL('../',import.meta.url)),ler=f=>fs.readFileSync(raiz+f,'utf8').replace(/\r\n/g,'\n');
let n=0;const ok=(v,m)=>{n++;assert.ok(v,m)},igual=(a,b,m)=>{n++;assert.deepEqual(JSON.parse(JSON.stringify(a??null)),b,m)};
const save=ler('src/core/save-system.js'),guarda=ler('src/core/guarda.js'),P='mxh_reforged_v2_',V='mxh_reforged_v1_';

function pagina(m=new Map(),url='https://jogo.exemplo/'){
 const u=new URL(url),localStorage={getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v))},removeItem:k=>{m.delete(k)},key:i=>[...m.keys()][i]??null,get length(){return m.size}};
 const g={console,localStorage,unescape,encodeURIComponent,URLSearchParams,location:{hostname:u.hostname,protocol:u.protocol,search:u.search}};
 g.window=g;vm.createContext(g);vm.runInContext(save,g);return {g,m,S:g.SaveSystem};
}
/* ── Selo ── */
{
 const {S,m}=pagina();S.writeText('a','coração 🍄 35');igual(S.readText('a'),'coração 🍄 35','grava e lê');ok(/^s1\.[0-9a-f]{24}\./.test(m.get(P+'a')),'com selo');
 // A conta do selo confere com a biblioteca do Node.
 const sha=b=>crypto.createHash('sha256').update(b).digest(),k=sha('castelo dos mortos|mago_x_hordas_save_manifest|arena das gorgonas|2');
 for(const t of ['','x','é'.repeat(27),'y'.repeat(200)]){S.writeText('b',t);igual(m.get(P+'b').slice(3,27),sha(Buffer.concat([k.map(v=>v^92),sha(Buffer.concat([k,Buffer.from('b\n'+t)]))])).toString('hex').slice(0,24),'selo de '+t.length)}
 S.writeText('onda','7');pagina(m).S.readText('onda');       // abrir de novo guarda a cópia boa
 m.set(P+'onda',m.get(P+'onda').replace(/7$/,'35'));let p=pagina(m);igual([p.S.readText('onda'),[...p.S.avisos]],['7',['onda']],'número trocado: volta a cópia boa e avisa');
 igual(pagina(m).S.readText('onda'),'7','e fica consertado');
 m.set(P+'onda','35');igual(pagina(m).S.readText('onda'),'7','texto aberto não vale');
 S.writeText('outra','35');m.set(P+'onda',m.get(P+'outra'));igual(pagina(m).S.readText('onda'),'7','selo de outra chave não vale');
 m.set(P+'onda','35');m.set(P+'onda~bom','35');igual(pagina(m).S.readText('onda','nada'),'nada','sem cópia boa, começa do zero');
}
/* ── Quem já jogava não perde nada ── */
{
 const m=new Map([[V+'mvh_max_wave','22'],[V+'mago_hordas_v4','{"campCoins":9}'],[V+'lab_mvh_max_wave','35']]),{S}=pagina(m);
 igual([S.readNumber('mvh_max_wave',0),S.readJSON('mago_hordas_v4').campCoins,S.avisos.length],[22,9,0],'o salvamento antigo entra inteiro, sem aviso');
 S.writeText('mvh_max_wave','23');m.set(V+'mvh_max_wave','35');igual(pagina(m).S.readNumber('mvh_max_wave',0),23,'mexer no antigo depois não adianta');ok(m.has(V+'mago_hordas_v4'),'o antigo continua guardado');
}
/* ── Ferramentas de teste só no computador de quem faz o jogo ── */
for(const [url,lab] of [['https://magoxhordas.github.io/?lab=1',false],['http://localhost:8755/?lab=1',true],['http://127.0.0.1/?lab=1',true],['http://localhost/',false],['https://localhost.exemplo.com/?lab=1',false]])igual(pagina(new Map(),url).S.lab,lab,url);
ok(/if\(!SaveSystem\.lab\)return;/.test(ler('src/blessings/veil-stage.js'))&&/else if\(SaveSystem\.lab\)/.test(ler('src/ui/reforged.js'))&&/!global\.SaveSystem\?\.local\)return;/.test(ler('src/ui/post-run-system.js')),'laboratório e telas falsas passam pela mesma porta');

/* ── Guarda ── */
function jogo(m=new Map()){
 const {g,S}=pagina(m);let t=0;const avisos=[];
 const no=()=>({setAttribute(){},append(...a){a.forEach(x=>x.textContent&&avisos.push(x.textContent))},remove(){}});
 Object.assign(g,{performance:{now:()=>t},setTimeout(){},document:{readyState:'complete',body:{append(){}},createElement:no}});
 vm.runInContext(`class Player{takeDmg(){return 1}gainXP(){}update(){}}class Enemy{takeDmg(){}}
  const CLASS_DEFS={a:{hp:100}},DIFF={},WEAPON_DEFS={},LOOT_DEFS={},PET_TRAIN_COSTS=[],EXPEDITION_REWARDS={},PET_TRAIN_MAX_LEVEL=5,CAMPAIGN_LAST_WAVE=35;
  const META_UPGRADE_DEFS=[{id:'vida',maxLevel:5,cost:l=>({pedra:100*(l+1)})}],WORKSHOP_DEFS={t:[{id:'vara',maxLevel:3,cost:l=>({madeira:50})}]};
  const fishInventory={truta:0},CampProgressionCore={ARTIFACT_DEFS:{coroa:{}},ECHO_DEFS:[{id:'eco',artifact:'coroa',cost:{coroa:3,pedra:5}}]};
  let metaUpgrades={vida:0},workshopUpgrades={vara:0},globalInventory={},campCoins=0,totalCoins=0,wave=1,gameMode=1,bossRushMode=false,player=null,player2=null;
  function nasce(){player=Object.assign(new Player(),{hp:100,maxHp:100,dmg:10,speed:100});totalCoins=0;wave=1;MXGuarda.comeca()}`,g);
 vm.runInContext(guarda,g);
 return {g,S,m,avisos,roda:c=>vm.runInContext(c,g),passa:ms=>{t+=ms},motivo:()=>g.MXGuarda.motivo(),
  vila:(inv,mais={})=>S.writeJSON('mago_hordas_v4',{inventory:inv,campCoins:0,metaUpgrades:{},workshopUpgrades:{},...mais})};
}
{ // Jogo limpo.
 const j=jogo();ok(j.vila({pedra:300}),'juntou material');for(const p of [600,900,1300]){j.passa(9e5);ok(j.vila({pedra:p}),'e mais depois de um tempo')};
 ok(j.vila({pedra:1200}),'o gasto é salvo primeiro');ok(j.vila({pedra:1200},{metaUpgrades:{vida:1}}),'depois a compra');
 ok(j.vila({pedra:1000},{metaUpgrades:{vida:2}}),'ou os dois juntos');ok(j.vila({pedra:1300},{metaUpgrades:{vida:0}}),'desfazer devolve tudo');
 j.passa(6e4);ok(j.vila({pedra:1300,madeira:4},{campCoins:900}),'moedas da vila');ok(j.vila({pedra:1296,madeira:0},{campCoins:860,valley:{levels:{vida:1}}}),'treino pago');
 ok(j.S.writeJSON('mvh_camp_progression_v1',{artifacts:{coroa:3}})&&j.S.writeJSON('mvh_camp_progression_v1',{artifacts:{coroa:0}})&&j.S.writeJSON('mvh_camp_progression_v1',{artifacts:{coroa:0},echoesUnlocked:{eco:true}}),'eco comprado');
 ok(j.S.writeJSON('mvh_amuletos_v1',{tem:['a']})&&j.S.writeJSON('mvh_pets',{capturedPets:{ignis:true}})&&j.S.writeJSON('mvh_fish',{truta:2}),'achados do dia');
 j.roda('nasce()');for(let o=1;o<=35;o++){j.roda(`wave=${o};totalCoins+=400;player.maxHp*=1.03;player.hp=player.maxHp;player.dmg*=1.05`);j.g.MXGuarda.tick(.6);if(o<35)ok(j.S.writeText('mvh_max_wave',o),'onda '+o)}
 ok(j.S.writeText('mvh_max_wave',35)&&j.S.writeText('mvh_campaign_complete','1'),'campanha vencida');igual([j.motivo(),j.S.trancado(),j.avisos],['',false,[]],'ninguém foi acusado');
}
// Cada trapaça: para de salvar, avisa e não deixa o ganho gravado.
const fora=(nome,f,j=jogo())=>{f(j);ok(j.motivo(),nome+' passou batido');ok(j.S.trancado()&&!j.S.writeText('x','1')&&!j.S.remove('x'),nome+': continuou salvando');ok(j.avisos.some(a=>/mudado por fora/.test(a)),nome+': sem aviso');return j};
fora('99999 pedras',j=>j.vila({pedra:99999}));fora('melhoria de graça',j=>j.vila({},{metaUpgrades:{vida:5}}));fora('nível 9',j=>j.vila({pedra:0},{metaUpgrades:{vida:9}}));
fora('aos poucos',j=>{for(let i=1;i<=20;i++){j.passa(1000);j.vila({pedra:i*100})}});fora('moedas',j=>j.vila({},{campCoins:99999}));fora('treino 6',j=>j.vila({},{valley:{levels:{vida:6}}}));
fora('onda 35',j=>j.S.writeText('mvh_max_wave','35'));fora('campanha',j=>j.S.writeText('mvh_campaign_complete','1'));fora('amuletos',j=>j.S.writeJSON('mvh_amuletos_v1',{tem:Array(24).fill('a')}));
fora('pets',j=>j.S.writeJSON('mvh_pets',{capturedPets:{a:1,b:1,c:1,d:1,e:1}}));fora('pet nível 99',j=>j.S.writeJSON('mvh_pet_levels',{levels:{a:99}}));fora('peixes',j=>j.S.writeJSON('mvh_fish',{celestial:900}));fora('artefatos',j=>j.S.writeJSON('mvh_camp_progression_v1',{artifacts:{coroa:50}}));
for(const [nome,c] of Object.entries({'vida infinita':'player.hp=player.maxHp=1e9','vida Infinity':'player.hp=Infinity','dano':'player.dmg=1e6','passo':'player.speed=5000','moedas da partida':'totalCoins=99999','onda pulada':'wave=9','sem dano':'Player.prototype.takeDmg=()=>0','sem dano no herói':'player.takeDmg=()=>0','laboratório':'window.MXLab={}','tabela':'CLASS_DEFS.a.hp=9e9;wave=2'}))fora(nome,j=>{j.roda('nasce();'+c);j.g.MXGuarda.tick(.6)});
{ // A guarda não sai do lugar.
 const j=jogo();j.roda('try{SaveSystem=null}catch{}try{MXGuarda={}}catch{}try{SaveSystem.writeText=()=>true}catch{}');ok(j.g.SaveSystem===j.S&&j.S.vigia(()=>true)===false&&j.g.MXGuarda.tick,'nem a regra nem o salvamento são trocados');fora('depois de tentar desligar',q=>q.S.writeText('mvh_max_wave','35'),j);
}
/* ── Ligações ── */
const html=ler('index.html');ok(html.indexOf('src/core/guarda.js')>html.indexOf('src/camp/camp-url-entry.js'),'a guarda carrega por último');
ok(ler('src/core/game-session.js').includes('MXGuarda?.comeca()')&&ler('src/core/game-loop.js').includes('MXGuarda?.tick(dt)'),'ligada na partida e no laço');ok(ler('src/ui/vigil.css').includes('#mx-guarda{'),'o aviso tem estilo');
console.log('Segurança OK: '+n+' checagens (selo, salvamento antigo, jogo limpo e trapaças).');
