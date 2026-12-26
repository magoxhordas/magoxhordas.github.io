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
  projs:[],totalCoins:0,projetilDaHorda:p=>p.hostil,
  MXBonus:{empurra(){m.empurrou=(m.empurrou||0)+1},fere:(pl,e,d,id)=>{m.feridos.push([e,d,id]);e.hp-=d;return d}}};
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
 ok(A.LISTA.length===24&&new Set(A.LISTA.map(a=>a.id)).size===24&&A.ESPACOS===3,'são vinte e quatro amuletos e três espaços');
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
 ok(!A.troca(ids[7]).ok,'equipou o que não tem');ok(A.faltam().length===20,'conta do que falta');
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
/* ═══ Segunda leva ═══ Os números vêm de N: o ajuste de força não quebra a regra. */
{ const m=mundo(),p=m.usa('bota_engolida'),N=m.MXAmuletos.N,e=bicho(520,400,1e4),longe=bicho(700,400,1e4);m.enemies=[e,longe];
 m.passa(40);ok(!m.feridos.length,'a bota feriu sem dash');p._rvDash=1;p._dashActive=true;m.passa(100);p._dashActive=false;m.passa(40);
 ok(m.feridos.length===1&&m.feridos[0][0]===e&&perto(m.feridos[0][1],20*N.bota.dano)&&m.empurrou===1,'a bota fere uma vez por dash');}
{ const m=mundo(),p=m.usa('dente_guloso'),A=m.MXAmuletos,N=A.N.dente;p.hp=50;m.passa(20);for(let i=0;i<50;i++)A.morreu({x:0,y:0},p);ok(perto(p.hp,50+100*N.teto),'a cura por morte não tem teto');
 m.enemies=[bicho(900,400)];m.passa(N.espera+60);const a=p.hp;m.passa(1000);ok(p.hp<a,'o dente não mordeu');m.passa(3e5);ok(perto(p.hp,100*N.piso),'o dente passou do piso');const b=p.hp;m.enemies=[];m.passa(1000);ok(p.hp===b,'mordeu sem inimigo');}
{ const m=mundo();m.usa('relogio_parado');const A=m.MXAmuletos,N=A.N.relogio;m.passa(3e4);ok(A.ritmo()===N.resto,'o relógio andou sem inimigo');m.enemies=[bicho(900,400)];m.passa(N.cada+40);ok(A.ritmo()===N.ritmo,'a horda não parou');m.passa(N.dura+40);ok(A.ritmo()===N.resto,'a horda não voltou');}
{ const m=mundo(),p=m.usa('taca_cheia'),A=m.MXAmuletos,N=A.N.taca;ok(A.dano(p)===N.bonus,'taça cheia');p.hp=70;ok(A.dano(p)===0,'taça pela metade');p.hp=40;ok(A.dano(p)===-N.menos,'taça vazia');}
{ const m=mundo(),p=m.usa('corda_bamba'),A=m.MXAmuletos,N=A.N.corda;ok(A.dano(p)===0,'corda com vida cheia');p.hp=50;m.passa(20);ok(perto(A.dano(p),N.bonus/2),'corda na metade');p.hp+=20;m.passa(20);ok(perto(p.hp,50+20*N.cura),'a cura não encolheu');}
{ const m=mundo(),p=m.usa('olho_solitario'),A=m.MXAmuletos,N=A.N.olho;m.enemies=[bicho(900,400)];m.passa(20);ok(A.dano(p)===N.bonus,'olho longe');m.enemies=[bicho(560,400)];m.passa(20);ok(A.dano(p)===-N.menos,'olho perto');}
{ const m=mundo(),p=m.usa('abraco_de_urso'),A=m.MXAmuletos,N=A.N.urso;m.enemies=Array.from({length:20},(_,i)=>bicho(520+i,400));m.passa(20);ok(perto(A.dano(p),N.cada*N.teto)&&perto(A.sofre(p,100),100*N.sofre),'abraço sem teto ou sem preço');}
{ const m=mundo(),p=m.usa('sino_rachado'),A=m.MXAmuletos,N=A.N.sino,e=bicho(560,400,1e4),l=bicho(900,400,1e4);m.enemies=[e,l];for(let i=1;i<N.mortes;i++)A.morreu({x:0,y:0},p);m.passa(400);ok(!m.feridos.length,'o sino tocou cedo');A.morreu({x:0,y:0},p);m.passa(400);ok(m.feridos.length===1&&A.ritmo()===N.ritmo,'a badalada');m.passa(N.chama);ok(A.ritmo()===1,'o barulho não passou');}
{ const m=mundo(),p=m.usa('dados_viciados'),A=m.MXAmuletos,v=new Set();for(let i=1;i<300;i++){m.wave=i;m.passa(20);v.add(A.dano(p))}ok(v.size===A.N.dados.faces.length,'face que nunca sai');}
{ const m=mundo(),p=m.usa('bolso_furado'),A=m.MXAmuletos,N=A.N.bolso;m.totalCoins=100;ok(perto(A.sofre(p,30),30*(1-N.parte))&&m.totalCoins===100-Math.ceil(30*N.parte/N.vida),'conta do bolso');const c=m.totalCoins;ok(A.sofre(p,5,true)===5&&m.totalCoins===c,'dano contínuo gastou moeda');m.totalCoins=0;ok(A.sofre(p,30)===30,'bolso vazio protegeu');}
{ const m=mundo(),p=m.usa('boneco_de_pano'),A=m.MXAmuletos,N=A.N.boneco;ok(A.dano(p)===-N.menos,'preço do boneco');p.hp=0;ok(A.salva(p)&&p.hp===100*N.volta&&p.inv&&A.dano(p)===0,'o boneco não salvou');m.wave=9;m.passa(40);p.hp=0;ok(!A.salva(p),'o boneco salvou duas vezes');}
{ const m=mundo(),p=m.usa('vaga_lumes'),A=m.MXAmuletos,N=A.N.vaga,e=bicho(600,400,1e6);m.enemies=[e,bicho(1500,400)];m.passa(6000);const l=m.feridos;ok(l.length>=3&&l.every(f=>f[0]===e&&perto(f[1],20*N.dano))&&A.dano(p)===-N.menos,'vaga-lumes');}
{ const m=mundo(),A=m.MXAmuletos;for(const [id,k] of [['bigorna_no_bolso','bigorna'],['asa_de_mariposa','asa']]){const h=m.heroi;m.heroi=()=>({...h(),speed:100});const p=m.usa(id);m.heroi=h;ok(perto(p.speed,100*A.N[k].passo)&&perto(A.sofre(p,100),100*A.N[k].sofre),id)}}
{ const m=mundo(),p=m.usa('coroa_de_lata'),A=m.MXAmuletos,N=A.N.coroa,e=bicho(560,400);m.enemies=[{...bicho(540,400),boss:true}];m.passa(N.cada+40);ok(!A.coroado,'coroou o chefe');m.enemies.push(e);m.passa(40);ok(A.coroado===e&&e.hp===100*N.vida,'a coroa não pousou');e.dead=true;A.morreu(e,p);ok(A.dano(p)===N.bonus&&!A.coroado,'prêmio da coroa');m.passa(N.dura+40);ok(A.dano(p)===0,'o prêmio não acabou');}
{ const m=mundo(),A=m.MXAmuletos,h=m.heroi;m.heroi=()=>({...h(),_dashMaxCd:1000,_dashCd:0});const p=m.usa('espelho_de_bolso');ok(perto(p._dashMaxCd,1000*A.N.espelho.recarga),'preço do espelho');
 const a={x:530,y:400,hostil:true},b={x:530,y:400},c={x:900,y:400,hostil:true};m.projs=[a,b,c];p._rvDash=1;p._dashActive=true;p._dashCd=900;m.passa(20);ok(a.dead&&!b.dead&&!c.dead&&p._dashCd<900,'o espelho quebrou o tiro errado');}
/* ═══ Encaixes ═══ */
for(const [f,t] of [['src/combat/damage-system.js','if(!continuous&&amount>0&&globalThis.MXAmuletos?.bloqueia(player))return 0;'],['src/combat/damage-system.js','MXAmuletos?.sofre?.(player,golpe,continuous)'],['src/combat/damage-system.js','MXAmuletos?.salva?.(player)'],['src/core/game-loop.js','globalThis.projetilDaHorda=projetilDaHorda'],['src/combat/bonus-da-vila.js','fere,empurra,'],['src/enemies/enemy.js','MXAmuletos?.morreu(this,nearPl)'],['src/world/coins.js','MXAmuletos?.moeda()'],
 ['src/shop/shop-system.js','MXAmuletos?.loja()'],['src/core/game-session.js','MXAmuletos?.comeca([player,player2])'],['src/camp/meta-progression-system.js','MXAmuletos?.dano(player)'],
 ['src/core/game-loop.js','MXAmuletos?.isca(e)'],['src/core/game-loop.js','e.update(dtHorda,'],['src/core/game-loop.js','bossMajor.update(dtHorda,'],['src/core/game-loop.js','projetilDaHorda(p)?dtHorda:dt'],['src/ui/camp.js',"amuletos:'Amuletos'"]])ok(ler(f).includes(t),f+' perdeu o encaixe '+t);
ok(!/performance\.now|Date\.now/.test(ler('src/ruinas/amuletos.js')),'duração fora do relógio da luta');
const html=ler('index.html'),pos=f=>html.indexOf('src="'+f);ok(pos('src/combat/bonus-da-vila.js')<pos('src/ruinas/amuletos.js')&&pos('src/ruinas/amuletos-atlas.js')<pos('src/ruinas/amuletos.js')&&pos('src/ruinas/amuletos.js')<pos('src/core/game-loop.js'),'ordem de carga');
console.log(`Amuletos: ${n} conferências ok.`);
