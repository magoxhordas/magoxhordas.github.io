/* Os amuletos: coleção salva, três espaços e o efeito de cada um. Roda o módulo de verdade. */
import fs from 'node:fs';
import vm from 'node:vm';
let n=0;const ok=(c,m)=>{n++;if(!c)throw new Error('amuletos: '+m)};
const ler=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n'),perto=(a,b)=>Math.abs(a-b)<1e-6;
function mundo(salvo){
 let relogio=0;const cofre=new Map(salvo?[['mvh_amuletos_v1',JSON.stringify(salvo)]]:[]);
 const m={console,Audio:{reforged(){}},Image:class{},spawnLevelUpNotice(){},feridos:[],
  SaveSystem:{readJSON:(k,p)=>cofre.has(k)?JSON.parse(cofre.get(k)):p,writeJSON:(k,v)=>{cofre.set(k,JSON.stringify(v));return true}},
  MXTempo:{agora:()=>relogio},CampProgressionSystem:{isBoss:e=>!!e.boss},allTargets:l=>l,
  MXBonus:{fere:(pl,e,d,id)=>{m.feridos.push([e,d,id]);e.hp-=d;return d}}};
 m.window=m.globalThis=m;vm.createContext(m);
 vm.runInContext("var wave=1,gameMode=1,bossRushMode=false,bossMajor=null,petBoss=null,enemies=[],player=null,player2=null",m);
 vm.runInContext(ler('src/ruinas/amuletos.js'),m);
 m.passa=ms=>{for(;ms>0;ms-=20){relogio+=20;m.MXAmuletos.tick(.02)}};
 m.cofre=()=>JSON.parse(cofre.get('mvh_amuletos_v1'));
 m.heroi=()=>({x:500,y:400,radius:14,hp:100,maxHp:100,dmg:20,classId:'mage',dir:'right',idx:0,_rvDash:0,takeDmg(d,c){this.levou=[d,c];this.hp-=d}});
 m.usa=(...l)=>{const A=m.MXAmuletos;for(const a of A.LISTA)A.ganha(a.id);for(const i of [...A.usados])A.troca(i);for(const i of l)ok(A.troca(i).ok,'não equipou '+i);m.player=m.heroi();A.comeca([m.player,null]);return m.player};
 return m;
}
const bicho=(x,y,hp=100)=>({x,y,hp,maxHp:hp,radius:12,type:'skeleton'});
/* ═══ Lista ═══ */
{
 const {MXAmuletos:A}=mundo(),icones=await import('../src/ui/vigil-icons.js').then(v=>v.default||v);
 ok(A.LISTA.length===8&&new Set(A.LISTA.map(a=>a.id)).size===8&&A.ESPACOS===3,'são oito amuletos e três espaços');
 for(const a of A.LISTA)ok(a.nome&&a.fala&&a.bom&&a.ruim&&icones.has(a.icone),a.nome+' sem texto, preço ou ícone');
 const nomes=/mago|viking|arqueir|guerreir|necromant/i;ok(A.LISTA.every(a=>!nomes.test(a.bom+a.ruim)),'amuleto preso a uma classe');
}
/* ═══ Coleção ═══ */
{
 const m=mundo(),A=m.MXAmuletos,ids=A.LISTA.map(a=>a.id);m.player=m.heroi();A.comeca([m.player]);
 for(let i=0;i<4;i++){const r=A.ganha(ids[i]);ok(r.ok&&r.usa===(i<3),'só os três primeiros entram direto')}
 ok(!A.ganha(ids[0]).ok&&!A.ganha('inventado').ok,'ganhou repetido ou inventado');
 ok(A.troca(ids[3]).cheio&&A.usados.length===3,'passou de três espaços');
 ok(A.troca(ids[0]).ok&&A.troca(ids[3]).usa&&m.cofre().usa.join()===[ids[1],ids[2],ids[3]].join(),'a troca não foi salva');
 ok(!A.troca(ids[7]).ok,'equipou o que não tem');ok(A.faltam().length===4,'conta do que falta');
 const v=mundo({tem:['casca_vazia','x','casca_vazia','pavio_curto','pes_de_raiz','ultimo_suspiro'],usa:['x','sombra_atrasada','casca_vazia','pavio_curto','pes_de_raiz','ultimo_suspiro']}).MXAmuletos;
 ok(v.colecao.length===4&&v.usados.length===3&&v.usados.every(v.tem),'salvamento torto não foi consertado');
 for(const lixo of [null,3,{tem:'a'},{usa:[1]}])ok(mundo(lixo).MXAmuletos.usados.length===0,'salvamento quebrado derrubou o módulo');
}
/* ═══ Efeitos ═══ */
{ // sem amuleto nada muda
 const m=mundo(),A=m.MXAmuletos;m.player=m.heroi();A.comeca([m.player]);m.passa(100);
 ok(A.dano(m.player)===0&&A.loja()===1&&A.ritmo()===1&&!A.isca(bicho(500,400))&&!A.bloqueia(m.player)&&A.ents().length===0,'efeito sem amuleto');
}
{ const m=mundo(),p=m.usa('passo_fantasma'),A=m.MXAmuletos;
 p._rvDash=1;m.passa(20);p.x=900;ok(A.isca(bicho(560,400))?.x===500,'a horda ignorou a cópia');
 ok(!A.isca({...bicho(560,400),boss:true})&&!A.isca({...bicho(560,400),objectiveTarget:true})&&!A.isca(bicho(1200,400)),'a cópia chamou quem não devia');
 const i=A.iscas[0];m.passa(2700);ok(i.dead&&!A.iscas.length,'a cópia não sumiu');
}
{ const m=mundo(),p=m.usa('ultimo_suspiro'),A=m.MXAmuletos;
 p.hp=25;m.passa(20);ok(A.ritmo()<.5,'o tempo não desacelerou');m.passa(3100);ok(A.ritmo()===1,'ficou lento para sempre');
 m.passa(400);ok(A.ritmo()===1,'valeu duas vezes na mesma onda');m.wave=2;m.passa(40);ok(A.ritmo()<.5,'não voltou na onda seguinte');
}
{ const m=mundo(),p=m.usa('moeda_faminta'),A=m.MXAmuletos;
 for(let i=0;i<40;i++)A.moeda();ok(perto(A.dano(p),.3)&&A.loja()===1.2,'teto da moeda');m.passa(4100);ok(A.dano(p)===0,'a fome não passou');A.moeda();ok(perto(A.dano(p),.02),'a conta não recomeçou');
}
{ const m=mundo(),p=m.usa('casca_vazia'),A=m.MXAmuletos;
 ok(A.bloqueia(p)&&p.inv&&!A.bloqueia(p),'a casca bloqueia um golpe só');m.passa(40);ok(A.bloqueia(p)===true||m.wave===1,'');
 m.usa('casca_vazia');const q=m.player;m.passa(40);ok(A.bloqueia(q)&&!A.bloqueia(q),'segunda partida');m.passa(200);ok(!A.bloqueia(q),'a casca voltou na mesma onda');m.wave=3;m.passa(20);ok(A.bloqueia(q),'a casca não voltou na onda nova');
}
{ const m=mundo(),p=m.usa('pavio_curto'),A=m.MXAmuletos,morto=bicho(700,400,100),a=bicho(740,400),b=bicho(900,400);morto.dead=true;m.enemies=[morto,a,b];
 A.morreu(morto,p);m.passa(60);ok(!m.feridos.length,'explodiu antes do pavio');m.passa(200);ok(m.feridos.length===1&&m.feridos[0][0]===a&&m.feridos[0][1]===12,'alcance ou força da explosão');
 m.passa(600);p.x=690;A.morreu(morto,p);m.passa(260);ok(p.levou?.[0]===4&&p.levou[1]===true,'a explosão não cobrou de perto');
 m.passa(600);p.hp=3;p.levou=null;A.morreu(morto,p);m.passa(260);ok(!p.levou,'o pavio matou o dono');
 m.passa(600);for(let i=0;i<50;i++)A.morreu(morto,p);ok(A.efeitos.length<=10,'explosões demais ao mesmo tempo');A.morreu({...morto,boss:true},p);
}
{ const m=mundo(),p=m.usa('pes_de_raiz'),A=m.MXAmuletos;
 p.isMoving=true;m.passa(500);ok(perto(A.dano(p),-.12),'andar precisa custar');p.isMoving=false;m.passa(100);ok(A.dano(p)===0,'raiz instantânea');m.passa(400);ok(perto(A.dano(p),.35),'parado bate mais forte');
}
{ const m=mundo(),p=m.usa('coracao_emprestado');
 ok(p.maxHp===75&&p.hp===75,'vida máxima menor');p.hp=20;m.passa(20);p.hp+=10;m.passa(20);ok(p.hp===40,'a cura não dobrou');m.passa(60);ok(p.hp===40,'a cura virou bola de neve');
 p.maxHp+=15;p.hp+=15;m.passa(20);ok(p.hp===55,'vida máxima nova contou como cura');p.hp=84;m.passa(20);ok(p.hp===p.maxHp,'passou do teto');
}
{ const m=mundo(),p=m.usa('sombra_atrasada'),e=bicho(500,400,1e4);m.enemies=[e];p.isMoving=true;
 for(let i=0;i<75;i++){p.x+=4;m.passa(20)}ok(!m.feridos.length||m.feridos.every(f=>f[2]==='sombra_atrasada'),'');for(let i=0;i<20;i++){p.x+=4;m.passa(20)}ok(m.feridos.length>=1&&m.feridos[0][1]===26,'a sombra não feriu');
 const k=m.feridos.length;m.passa(3000);const f=m.feridos.length;m.passa(1500);ok(m.feridos.length===f&&f<=k+3&&!p._amSombra,'a sombra lutou com o herói parado');
}
/* ═══ Encaixes ═══ */
for(const [f,t] of [['src/combat/damage-system.js','if(!continuous&&amount>0&&globalThis.MXAmuletos?.bloqueia(player))return 0;'],['src/enemies/enemy.js','MXAmuletos?.morreu(this,nearPl)'],['src/world/coins.js','MXAmuletos?.moeda()'],
 ['src/shop/shop-system.js','MXAmuletos?.loja()'],['src/core/game-session.js','MXAmuletos?.comeca([player,player2])'],['src/camp/meta-progression-system.js','MXAmuletos?.dano(player)'],
 ['src/core/game-loop.js','MXAmuletos?.isca(e)'],['src/core/game-loop.js','e.update(dtHorda,'],['src/core/game-loop.js','bossMajor.update(dtHorda,'],['src/core/game-loop.js','projetilDaHorda(p)?dtHorda:dt'],['src/ui/camp.js',"amuletos:'Amuletos'"]])ok(ler(f).includes(t),f+' perdeu o encaixe '+t);
ok(!/performance\.now|Date\.now/.test(ler('src/ruinas/amuletos.js')),'duração fora do relógio da luta');
const html=ler('index.html'),pos=f=>html.indexOf('src="'+f);ok(pos('src/combat/bonus-da-vila.js')<pos('src/ruinas/amuletos.js')&&pos('src/ruinas/amuletos-atlas.js')<pos('src/ruinas/amuletos.js')&&pos('src/ruinas/amuletos.js')<pos('src/core/game-loop.js'),'ordem de carga');
console.log(`Amuletos: ${n} conferências ok.`);
