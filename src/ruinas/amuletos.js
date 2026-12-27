/* Amuletos: prêmios dos puzzles das Ruínas do Véu. A coleção é para sempre; vão três por partida.
   Têm espaço próprio, fora das Runas e dos Ecos, servem a qualquer classe e mudam o jeito de jogar.

   Aqui ficam a coleção, as regras e o desenho dos efeitos. As durações contam o tempo de luta
   (MXTempo): pausa, loja e puzzle não gastam nada. */
(function(g){
'use strict';
const {hypot,min,max,floor:F,round:R,sin,cos}=Math;
const CHAVE='mvh_amuletos_v1',ESPACOS=3;
const N=Object.freeze({
 passo:{dura:2600,raio:360},                       // cópia do dash: quanto fica e até onde chama
 suspiro:{vida:.25,dura:3000,ritmo:.35},
 moeda:{cada:.02,teto:15,dura:4000,loja:1.2},
 casca:{folga:600},
 pavio:{raio:78,parte:.12,teto:4,perto:56,fere:.04,atraso:170,juntas:10},
 raiz:{espera:400,parado:.35,andando:.12},
 coracao:{vida:.75},
 sombra:{atraso:1500,raio:34,dano:1.3,passo:450,longe:30},
 bota:{raio:34,dano:1.2,joga:150,recarga:1.25},
 dente:{cura:.005,teto:.01,espera:3000,perde:.008,piso:.2},       // cura por morte (com teto por segundo) e fome
 relogio:{cada:18000,dura:1500,ritmo:.08,resto:1.06},
 taca:{cheia:.9,bonus:.25,meia:.5,menos:.12},
 corda:{bonus:.45,cura:.7},
 olho:{raio:130,bonus:.28,menos:.06},
 urso:{raio:130,cada:.04,teto:7,sofre:1.12},
 sino:{mortes:10,raio:160,dano:3,chama:2000,ritmo:1.2},
 dados:{faces:[-.1,0,.1,.18,.26,.35]},
 bolso:{parte:.15, vida:2},                                        // cada moeda paga 2 de vida
 boneco:{volta:.3,folga:2000,menos:.06},
 vaga:{quantos:3,cada:1100,raio:210,dano:.75,vai:160,volta:420,menos:.08},
 bigorna:{sofre:.8,passo:.86},
 asa:{sofre:1.15,passo:1.18},
 coroa:{cada:14000,vida:3,bonus:.3,dura:9000,raio:520},
 espelho:{raio:95,devolve:.08,recarga:1.15},
});
const pc=v=>R(v*100)+'%';
const LISTA=Object.freeze([
 {id:'passo_fantasma',nome:'Passo Fantasma',icone:'am_passo',fala:'Uma cópia sua, só que corajosa.',
  bom:`O dash deixa uma cópia por ${String(N.passo.dura/1000).replace('.',',')} s. A horda comum vai atrás dela.`,ruim:'Chefes não caem nessa.'},
 {id:'ultimo_suspiro',nome:'Último Suspiro',icone:'am_suspiro',fala:'O mundo segura a respiração. Você, não.',
  bom:`Com ${pc(N.suspiro.vida)} de vida ou menos, os inimigos ficam lentos por ${N.suspiro.dura/1000} s.`,ruim:'Só uma vez por onda.'},
 {id:'moeda_faminta',nome:'Moeda Faminta',icone:'am_moeda',fala:'Ela morde o troco.',
  bom:`Cada moeda pega dá +${pc(N.moeda.cada)} de dano por ${N.moeda.dura/1000} s. Junta até +${pc(N.moeda.cada*N.moeda.teto)}.`,ruim:`A loja cobra ${pc(N.moeda.loja-1)} a mais.`},
 {id:'casca_vazia',nome:'Casca Vazia',icone:'am_casca',fala:'Alguém saiu dela. Melhor não perguntar.',
  bom:'Bloqueia o primeiro golpe de cada onda.',ruim:'Fogo, veneno e poça passam pela fresta.'},
 {id:'pavio_curto',nome:'Pavio Curto',icone:'am_pavio',fala:'Todo inimigo é um barril em potencial.',
  bom:`Quem morre explode e tira dos vizinhos até ${pc(N.pavio.parte)} da vida que tinha.`,ruim:`De perto, a explosão também tira ${pc(N.pavio.fere)} da sua vida. Nunca mata você.`},
 {id:'pes_de_raiz',nome:'Pés de Raiz',icone:'am_raiz',fala:'A árvore também acha exercício superestimado.',
  bom:`Parado, você causa +${pc(N.raiz.parado)} de dano.`,ruim:`Andando, causa ${pc(N.raiz.andando)} a menos.`},
 {id:'coracao_emprestado',nome:'Coração Emprestado',icone:'am_coracao',fala:'O dono anterior não está usando.',
  bom:'Toda cura vale em dobro.',ruim:`Sua vida máxima começa ${pc(1-N.coracao.vida)} menor.`},
 {id:'sombra_atrasada',nome:'Sombra Atrasada',icone:'am_sombra',fala:'Chega tarde, mas chega batendo.',
  bom:`Sua sombra refaz o seu caminho ${String(N.sombra.atraso/1000).replace('.',',')} s depois e fere quem encosta nela.`,ruim:'Se você para, ela para de lutar.'},
 {id:'bota_engolida',nome:'Bota Engolida',icone:'am_passo',fala:'Voltou do estômago do verme. Com cheiro e opinião.',
  bom:'O dash atravessa a horda: fere e derruba quem estiver no caminho.',ruim:`O dash demora ${pc(N.bota.recarga-1)} a mais para voltar.`},
 {id:'dente_guloso',nome:'Dente Guloso',icone:'am_coracao',fala:'Caiu da boca de alguém. Continua com fome.',
  bom:'Cada morte devolve um pouco da sua vida.',ruim:`Com inimigo vivo e ${N.dente.espera/1000} s sem matar, ele morde você. Para em ${pc(N.dente.piso)} da vida.`},
 {id:'relogio_parado',nome:'Relógio Parado',icone:'am_suspiro',fala:'Está certo duas vezes por dia. Hoje não.',
  bom:`A cada ${N.relogio.cada/1000} s de luta, a horda congela por ${String(N.relogio.dura/1000).replace('.',',')} s.`,ruim:`No resto do tempo, ela anda ${pc(N.relogio.resto-1)} mais rápido.`},
 {id:'taca_cheia',nome:'Taça Cheia',icone:'am_olho',fala:'Meio vazia é problema seu.',
  bom:`Com ${pc(N.taca.cheia)} da vida ou mais, você causa +${pc(N.taca.bonus)} de dano.`,ruim:`Abaixo de ${pc(N.taca.meia)}, causa ${pc(N.taca.menos)} a menos.`},
 {id:'corda_bamba',nome:'Corda Bamba',icone:'am_sombra',fala:'A rede de proteção foi vendida.',
  bom:`Quanto menos vida, mais dano: até +${pc(N.corda.bonus)}.`,ruim:`Toda cura vale ${pc(1-N.corda.cura)} a menos.`},
 {id:'olho_solitario',nome:'Olho Solitário',icone:'am_olho',fala:'Enxerga longe. De perto, faz careta.',
  bom:`Sem inimigo por perto, você causa +${pc(N.olho.bonus)} de dano.`,ruim:`Com alguém colado em você, causa ${pc(N.olho.menos)} a menos.`},
 {id:'abraco_de_urso',nome:'Abraço de Urso',icone:'am_casca',fala:'Quanto mais gente, mais aperto.',
  bom:`+${pc(N.urso.cada)} de dano por inimigo em volta, até +${pc(N.urso.cada*N.urso.teto)}.`,ruim:`Você sofre ${pc(N.urso.sofre-1)} mais dano.`},
 {id:'sino_rachado',nome:'Sino Rachado',icone:'am_pavio',fala:'Toca para os mortos. Os vivos reclamam.',
  bom:`A cada ${N.sino.mortes} mortes, uma badalada fere e afasta quem está perto.`,ruim:`O barulho deixa a horda ${pc(N.sino.ritmo-1)} mais rápida por ${N.sino.chama/1000} s.`},
 {id:'dados_viciados',nome:'Dados Viciados',icone:'am_moeda',fala:'São viciados. Só não dizem em quê.',
  bom:`Cada onda sorteia seu dano: pode vir até +${pc(Math.max(...N.dados.faces))}.`,ruim:`Também pode vir −${pc(-N.dados.faces[0])}. Eles vão rir.`},
 {id:'bolso_furado',nome:'Bolso Furado',icone:'am_moeda',fala:'O buraco é de dentro para fora.',
  bom:`Suas moedas pagam ${pc(N.bolso.parte)} de cada golpe que você leva.`,ruim:`Uma moeda cobre só ${N.bolso.vida} de vida. Sem moeda, sem escudo.`},
 {id:'boneco_de_pano',nome:'Boneco de Pano',icone:'am_sombra',fala:'Tem a sua cara. Mais simpático, até.',
  bom:`Morre no seu lugar uma vez por partida. Você volta com ${pc(N.boneco.volta)} da vida.`,ruim:`Enquanto ele está inteiro, você causa ${pc(N.boneco.menos)} a menos.`},
 {id:'vaga_lumes',nome:'Pote de Vaga-lumes',icone:'am_olho',fala:'Três moram aí. Nenhum paga aluguel.',
  bom:'Três vaga-lumes acompanham você e picam os inimigos próximos.',ruim:`Você causa ${pc(N.vaga.menos)} a menos.`},
 {id:'bigorna_no_bolso',nome:'Bigorna no Bolso',icone:'am_raiz',fala:'Discreta. Ninguém percebe, só o chão.',
  bom:`Você sofre ${pc(1-N.bigorna.sofre)} menos dano.`,ruim:`E anda ${pc(1-N.bigorna.passo)} mais devagar.`},
 {id:'asa_de_mariposa',nome:'Asa de Mariposa',icone:'am_passo',fala:'Leve, rápida e atraída por má ideia.',
  bom:`Você anda ${pc(N.asa.passo-1)} mais rápido.`,ruim:`E sofre ${pc(N.asa.sofre-1)} mais dano.`},
 {id:'coroa_de_lata',nome:'Coroa de Lata',icone:'am_moeda',fala:'Todo mundo quer. Ninguém fica bem com ela.',
  bom:`De tempos em tempos, um inimigo é coroado. Derrube-o e ganhe +${pc(N.coroa.bonus)} de dano por ${N.coroa.dura/1000} s.`,ruim:`O coroado tem ${N.coroa.vida} vezes mais vida.`},
 {id:'espelho_de_bolso',nome:'Espelho de Bolso',icone:'am_olho',fala:'Devolve o olhar. E o resto também.',
  bom:'O dash quebra os projéteis em volta. Cada um adianta a recarga.',ruim:`O dash demora ${pc(N.espelho.recarga-1)} a mais para voltar.`},
]);
const POR=new Map(LISTA.map(a=>[a.id,a]));

/* ── Coleção ── */
function limpa(v){
 const tem=[...new Set(Array.isArray(v?.tem)?v.tem:[])].filter(id=>POR.has(id));
 return {tem,usa:[...new Set(Array.isArray(v?.usa)?v.usa:[])].filter(id=>tem.includes(id)).slice(0,ESPACOS)};
}
let dados=limpa(g.SaveSystem?.readJSON(CHAVE,null));
const grava=()=>{g.SaveSystem?.writeJSON(CHAVE,dados);g.MXCampUI?.marca?.()};
const tem=id=>dados.tem.includes(id),usa=id=>dados.usa.includes(id);
const faltam=()=>LISTA.filter(a=>!tem(a.id));
/* Põe ou tira de um espaço. Só fora da partida. */
function troca(id){
 if(!tem(id))return {ok:false};
 if(usa(id))dados.usa=dados.usa.filter(v=>v!==id);
 else if(dados.usa.length>=ESPACOS)return {ok:false,cheio:true};
 else dados.usa=[...dados.usa,id];
 grava();return {ok:true,usa:usa(id)};
}
/* Prêmio do puzzle. Com espaço livre, já vale na partida em andamento. */
function ganha(id){
 if(!POR.has(id)||tem(id))return {ok:false};
 dados.tem=[...dados.tem,id];
 const cabe=dados.usa.length<ESPACOS;
 if(cabe){dados.usa=[...dados.usa,id];liga(id)}
 grava();return {ok:true,usa:cabe};
}

/* ── Partida ── */
let ativos=new Set(),grupo=[],fx=[],iscas=[],onda=null,lentoAte=0,paraAte=0,chamaAte=0,relMs=0,mortes=0,face=0,coroado=null,coroaMs=0,casca=new Set(),suspirou=new Set(),salvos=new Set();
const agora=()=>g.MXTempo.agora();
const herois=()=>[player,gameMode===2?player2:null].filter(p=>p&&!p.dead);
const chefe=e=>CampProgressionSystem.isBoss(e)||!!e.type?.startsWith?.('boss');
const vale=id=>ativos.has(id);
function liga(id){
 ativos.add(id);
 for(const pl of grupo)prepara(pl,id);
}
function prepara(pl,id){
 if(id==='coracao_emprestado'&&!pl._emprestado){
  pl._emprestado=true;pl.maxHp=max(1,R(pl.maxHp*N.coracao.vida));pl.hp=min(pl.hp,pl.maxHp);guardaVida(pl);
 }
 if(id==='casca_vazia')casca.add(pl);
 if(id==='bigorna_no_bolso'||id==='asa_de_mariposa'){const k='_am'+id;if(!pl[k]){pl[k]=true;pl.speed*=id==='asa_de_mariposa'?N.asa.passo:N.bigorna.passo}}
 if(id==='bota_engolida'||id==='espelho_de_bolso'){const k='_am'+id;if(!pl[k]){pl[k]=true;pl._dashMaxCd*=id==='bota_engolida'?N.bota.recarga:N.espelho.recarga}}
 if(id==='vaga_lumes')pl._amVaga=Array.from({length:N.vaga.quantos},(_,i)=>({espera:i*370,alvo:null,voo:0}));
}
const guardaVida=pl=>{pl._amVida=[pl.hp,pl.maxHp]};
/* Chamada por beginGame, depois das melhorias da vila. */
function comeca(lista){
 grupo=lista.filter(Boolean);fx=[];iscas=[];onda=null;lentoAte=paraAte=chamaAte=relMs=mortes=face=coroaMs=0;coroado=null;casca=new Set();suspirou=new Set();salvos=new Set();ativos=new Set();
 for(const pl of grupo){pl._amMoedas=0;pl._amMoedasAte=0;pl._amParado=0;pl._amRastro=[];pl._amSombra=null;pl._amBateu=new Map();pl._amVaga=null;pl._amMatou=agora();pl._amCurou=[0,0];pl._amCoroa=0;pl._amCerca=0;pl._amLonge=true;pl._amPegos=null;pl._amDash=pl._rvDash||0;guardaVida(pl)}
 for(const id of dados.usa)liga(id);
 if(ativos.size)folha();
}
const poe=o=>{if(fx.length>40)fx.shift();o.ms=-(o.atraso||0);fx.push(o);return o};

/* Dano extra de quem ataca; negativo quando o amuleto cobra o preço. */
function dano(pl){
 if(!pl||!ativos.size)return 0;
 let v=0;
 if(vale('moeda_faminta')&&agora()<pl._amMoedasAte)v+=pl._amMoedas*N.moeda.cada;
 if(vale('pes_de_raiz'))v+=pl.isMoving||pl._dashActive?-N.raiz.andando:pl._amParado>=N.raiz.espera?N.raiz.parado:0;
 const k=pl.hp/(pl.maxHp||1);
 if(vale('taca_cheia'))v+=k>=N.taca.cheia?N.taca.bonus:k<N.taca.meia?-N.taca.menos:0;
 if(vale('corda_bamba'))v+=N.corda.bonus*(1-max(0,min(1,k)));
 if(vale('olho_solitario'))v+=pl._amLonge?N.olho.bonus:-N.olho.menos;
 if(vale('abraco_de_urso'))v+=N.urso.cada*min(N.urso.teto,pl._amCerca);
 if(vale('dados_viciados'))v+=N.dados.faces[face];
 if(vale('boneco_de_pano')&&!salvos.has(pl))v-=N.boneco.menos;
 if(vale('vaga_lumes'))v-=N.vaga.menos;
 if(vale('coroa_de_lata')&&agora()<pl._amCoroa)v+=N.coroa.bonus;
 return v;
}
function moeda(){
 if(!vale('moeda_faminta'))return;
 const t=agora();
 for(const pl of herois()){pl._amMoedas=min(N.moeda.teto,(t<pl._amMoedasAte?pl._amMoedas:0)+1);pl._amMoedasAte=t+N.moeda.dura}
}
const loja=()=>vale('moeda_faminta')?N.moeda.loja:1;
/* O golpe que a casca engole. Dano contínuo passa e não a gasta. */
function bloqueia(pl){
 if(!casca.delete(pl))return false;
 pl.inv=true;pl.invT=max(pl.invT||0,N.casca.folga);
 poe({t:'casca',pl,dura:560});Audio.reforged('hit');spawnLevelUpNotice(pl.x,pl.y-46,'CASCA VAZIA',pl.idx||0);
 return true;
}
/* O quanto do golpe chega no herói, depois de armadura e bênçãos. */
function sofre(pl,v,continuo){
 if(!ativos.size||!(v>0))return v;
 if(vale('abraco_de_urso'))v*=N.urso.sofre;
 if(vale('asa_de_mariposa'))v*=N.asa.sofre;
 if(vale('bigorna_no_bolso'))v*=N.bigorna.sofre;
 if(vale('bolso_furado')&&!continuo&&totalCoins>0){
  const paga=min(v*N.bolso.parte,totalCoins*N.bolso.vida);totalCoins=max(0,totalCoins-Math.ceil(paga/N.bolso.vida));v-=paga;
  poe({t:'troco',pl,dura:520});
 }
 return v;
}
/* O boneco morre no lugar do herói. */
function salva(pl){
 if(!vale('boneco_de_pano')||salvos.has(pl))return false;
 salvos.add(pl);pl.hp=max(1,R(pl.maxHp*N.boneco.volta));pl.inv=true;pl.invT=max(pl.invT||0,N.boneco.folga);guardaVida(pl);
 poe({t:'boneco',x:pl.x,y:pl.y,dura:1100});Audio.reforged('ascend');spawnLevelUpNotice(pl.x,pl.y-46,'BONECO DE PANO',pl.idx||0);
 return true;
}
function isca(e){
 if(!iscas.length||chefe(e)||e.objectiveTarget)return null;
 let melhor=null,d=N.passo.raio;
 for(const i of iscas){const k=hypot(i.x-e.x,i.y-e.y);if(k<d){d=k;melhor=i}}
 return melhor;
}
function dash(pl){
 pl._amDash=pl._rvDash;pl._amPegos=new Set();if(!vale('passo_fantasma'))return;
 iscas=iscas.filter(i=>i.dono!==pl);
 iscas.push({x:pl.x,y:pl.y,radius:pl.radius||14,hp:1,maxHp:1,dead:false,takeDmg:()=>0,dono:pl,cls:pl.classId,dir:pl.dir,desde:agora(),ate:agora()+N.passo.dura});
}
function morreu(e,pl){
 const dono=pl||player,t=agora();
 if(ativos.size&&dono)dono._amMatou=t;
 if(vale('dente_guloso')&&dono&&!dono.dead){
  // Teto por segundo: varrer a tela não vira cura infinita.
  if(t-dono._amCurou[0]>1000)dono._amCurou=[t,0];
  const v=min(N.dente.cura,N.dente.teto-dono._amCurou[1]);if(v>0){dono._amCurou[1]+=v;dono.hp=min(dono.maxHp,dono.hp+dono.maxHp*v)}
 }
 if(vale('sino_rachado')&&++mortes>=N.sino.mortes){mortes=0;poe({t:'sino',pl:dono,x:dono.x,y:dono.y,atraso:0,dura:720})}
 if(e===coroado){coroado=null;coroaMs=0;dono._amCoroa=t+N.coroa.dura;poe({t:'coroa_cai',x:e.x,y:e.y-(e._altura||34),dura:600});Audio.reforged('buy');spawnLevelUpNotice(dono.x,dono.y-46,'REI MORTO, REI POSTO',dono.idx||0)}
 if(!vale('pavio_curto')||chefe(e)||e.objectiveTarget||fx.filter(o=>o.t==='estouro').length>=N.pavio.juntas)return;
 poe({t:'estouro',x:e.x,y:e.y,pl:pl||player,vida:e.maxHp||0,atraso:N.pavio.atraso,dura:460});
}
function explode(o){
 o.foi=true;const c=N.pavio,forca=min(o.vida*c.parte,(o.pl.dmg||1)*c.teto);
 for(const e of allTargets(enemies))if(!e.dead&&hypot(e.x-o.x,e.y-o.y)<c.raio+(e.radius||12)*.5)g.MXBonus.fere(o.pl,e,forca,'pavio_curto','Pavio Curto');
 for(const pl of herois()){
  const d=pl.maxHp*c.fere;
  if(!pl._dashActive&&hypot(pl.x-o.x,pl.y-o.y)<c.perto&&pl.hp>d+1)pl.takeDmg(d,true);
 }
 Audio.reforged('hit');
}
/* Dobra ou encolhe o que voltou desde o quadro anterior, venha de onde vier. Vida máxima nova não é cura. */
function ajustaCura(pl,k){
 const [hp,teto]=pl._amVida||[pl.hp,pl.maxHp],veio=pl.hp-hp-max(0,pl.maxHp-teto);
 if(hp>0&&veio>0)pl.hp=max(1,min(pl.maxHp,pl.hp+veio*(k-1)));
}
const vivos=()=>allTargets(enemies).filter(e=>!e.dead&&e.damageable!==false);
/* Dash com Bota Engolida ou Espelho de Bolso. */
function noDash(pl){
 if(!pl._dashActive||!pl._amPegos)return;
 if(vale('bota_engolida'))for(const e of vivos()){
  if(pl._amPegos.has(e)||hypot(e.x-pl.x,e.y-pl.y)>N.bota.raio+(e.radius||12))continue;
  pl._amPegos.add(e);const a=e.x-pl.x,b=e.y-pl.y,d=hypot(a,b)||1;
  g.MXBonus.fere(pl,e,pl.dmg*N.bota.dano,'bota_engolida','Bota Engolida');g.MXBonus.empurra?.(e,a/d*46,b/d*46,N.bota.joga);
  poe({t:'poeira',x:e.x,y:e.y,dura:340});
 }
 if(vale('espelho_de_bolso'))for(const p of projs){
  if(p.dead||!g.projetilDaHorda?.(p)||hypot(p.x-pl.x,p.y-pl.y)>N.espelho.raio)continue;
  p.dead=true;pl._dashCd=max(0,pl._dashCd-pl._dashMaxCd*N.espelho.devolve);poe({t:'vidro',x:p.x,y:p.y-8,dura:360});Audio.reforged('hit');
 }
}
function badalada(o){
 o.foi=true;const c=N.sino,pl=o.pl;chamaAte=agora()+c.chama;Audio.reforged('seal');
 for(const e of vivos()){const a=e.x-o.x,b=e.y-o.y,d=hypot(a,b)||1;if(d>c.raio+(e.radius||12))continue;
  g.MXBonus.fere(pl,e,pl.dmg*c.dano,'sino_rachado','Sino Rachado');g.MXBonus.empurra?.(e,a/d*38,b/d*38,180)}
}
/* Vaga-lumes: cada um escolhe um alvo, vai, pica e volta. */
const casaVaga=(pl,i,t)=>[pl.x+cos(t/760+i*2.1)*32,pl.y-24+sin(t/470+i*2.1)*12];
function vagalumes(pl,ms,t){
 const c=N.vaga,ocupados=new Set(pl._amVaga.map(v=>v.alvo));
 pl._amVaga.forEach((v,i)=>{
  if(v.alvo){
   v.voo+=ms;
   if(!v.foi&&v.voo>=c.vai){v.foi=true;v.x=v.alvo.x;v.y=v.alvo.y-10;if(!v.alvo.dead)g.MXBonus.fere(pl,v.alvo,pl.dmg*c.dano,'vaga_lumes','Vaga-lumes')}
   if(v.voo>=c.volta){v.alvo=null;v.espera=c.cada}
   return;
  }
  if((v.espera-=ms)>0)return;
  let d=c.raio;for(const e of vivos()){if(ocupados.has(e))continue;const k=hypot(e.x-pl.x,e.y-pl.y);if(k<d){d=k;v.alvo=e}}
  if(v.alvo){ocupados.add(v.alvo);v.voo=0;v.foi=false;v.x=v.alvo.x;v.y=v.alvo.y-10}else v.espera=200;
 });
}
/* Um inimigo comum da tela ganha a coroa e a vida que vem com ela. */
function coroa(ms){
 if(coroado?.dead)coroado=null;if(coroado||(coroaMs+=ms)<N.coroa.cada)return;
 const p=herois()[0];if(!p)return;
 const l=enemies.filter(e=>!e.dead&&!chefe(e)&&!e.objectiveTarget&&e.damageable!==false&&!(e._emergeUntil>(g.MXWorld?.elapsed||0))&&hypot(e.x-p.x,e.y-p.y)<N.coroa.raio);
 if(!l.length)return;
 coroado=l[F(Math.random()*l.length)];coroaMs=0;coroado.maxHp*=N.coroa.vida;coroado.hp*=N.coroa.vida;
 poe({t:'coroa_cai',x:coroado.x,y:coroado.y-(coroado._altura||34),dura:600});
}
function sombra(pl,t){
 const q=pl._amRastro,s=N.sombra;
 q.push({t,x:pl.x,y:pl.y,dir:pl.dir,anda:!!pl.isMoving||!!pl._dashActive});
 while(q.length>1&&q[1].t<=t-s.atraso)q.shift();
 const p=q[0];if(t-p.t<s.atraso-60){pl._amSombra=null;return}
 pl._amSombra=hypot(p.x-pl.x,p.y-pl.y)>s.longe?p:null;if(!pl._amSombra)return;
 for(const e of allTargets(enemies)){
  if(e.dead||e.damageable===false||hypot(e.x-p.x,e.y-p.y)>s.raio+(e.radius||12)||t<(pl._amBateu.get(e)||0))continue;
  pl._amBateu.set(e,t+s.passo);
  g.MXBonus.fere(pl,e,pl.dmg*s.dano,'sombra_atrasada','Sombra Atrasada');
 }
 if(pl._amBateu.size>60)for(const [e,k] of pl._amBateu)if(e.dead||k<t)pl._amBateu.delete(e);
}
function tick(dt){
 if(!ativos.size)return;
 const t=agora(),nova=bossRushMode?(bossMajor||petBoss||onda):wave;
 if(nova!==onda){onda=nova;suspirou.clear();coroado=null;if(vale('dados_viciados'))rola();if(vale('casca_vazia'))for(const pl of grupo)casca.add(pl)}
 for(const pl of herois()){
  const cura=(vale('coracao_emprestado')?2:1)*(vale('corda_bamba')?N.corda.cura:1);if(cura!==1)ajustaCura(pl,cura);
  if(vale('dente_guloso')&&t-pl._amMatou>N.dente.espera&&pl.hp>pl.maxHp*N.dente.piso&&enemies.some(e=>!e.dead))pl.hp=max(pl.maxHp*N.dente.piso,pl.hp-pl.maxHp*N.dente.perde*dt);
  if(vale('olho_solitario')||vale('abraco_de_urso')){
   let perto=1e9,cerca=0;for(const e of vivos()){const d=hypot(e.x-pl.x,e.y-pl.y)-(e.radius||12);if(d<perto)perto=d;if(d<N.urso.raio)cerca++}
   pl._amLonge=perto>N.olho.raio;pl._amCerca=cerca;
  }
  if(vale('ultimo_suspiro')&&!suspirou.has(pl)&&pl.hp>0&&pl.hp<=pl.maxHp*N.suspiro.vida){
   suspirou.add(pl);lentoAte=t+N.suspiro.dura;spawnLevelUpNotice(pl.x,pl.y-46,'ÚLTIMO SUSPIRO',pl.idx||0);Audio.reforged('ascend');
  }
  if((pl._rvDash||0)!==pl._amDash)dash(pl);
  pl._amParado=pl.isMoving||pl._dashActive?0:(pl._amParado||0)+dt*1000;
  noDash(pl);if(pl._amVaga)vagalumes(pl,dt*1000,t);
  if(vale('sombra_atrasada'))sombra(pl,t);
  guardaVida(pl);
 }
 if(iscas.length)iscas=iscas.filter(i=>{if(t<i.ate)return true;i.dead=true;return false});
 if(vale('relogio_parado')&&t>=paraAte&&enemies.some(e=>!e.dead)&&(relMs+=dt*1000)>=N.relogio.cada){relMs=0;paraAte=t+N.relogio.dura;Audio.reforged('seal');for(const pl of herois())spawnLevelUpNotice(pl.x,pl.y-46,'TIC',pl.idx||0)}
 if(vale('coroa_de_lata'))coroa(dt*1000);
 for(const o of fx){o.ms+=dt*1000;if(o.foi||o.ms<0)continue;if(o.t==='estouro')explode(o);else if(o.t==='sino'&&o.ms>=260)badalada(o)}
 fx=fx.filter(o=>o.ms<o.dura);
}
/* Quanto o tempo da horda corre: 1 é o normal. */
function ritmo(){
 if(!ativos.size)return 1;const t=agora();
 if(t<paraAte)return N.relogio.ritmo;if(t<lentoAte)return N.suspiro.ritmo;
 return (vale('relogio_parado')?N.relogio.resto:1)*(t<chamaAte?N.sino.ritmo:1);
}
function rola(){
 face=F(Math.random()*N.dados.faces.length);const v=N.dados.faces[face];
 for(const pl of herois())spawnLevelUpNotice(pl.x,pl.y-46,'DADOS '+(v<0?'−':'+')+pc(Math.abs(v)),pl.idx||0);
}

/* ── Desenho ── Folha em assets/ruinas/joias.png, feita por scripts/build-ruinas.cjs. */
let img=null;
function folha(){if(!img){img=new Image();img.src='assets/ruinas/joias.png'}return img}
function peca(c,nome,x,y,q){
 const p=g.MXAmuletosAtlas?.[nome],f=folha();if(!p||!f.naturalWidth)return;
 const [sx,sy,w,h,ax,ay,n]=p,i=max(0,min(n-1,F(q)));
 c.imageSmoothingEnabled=false;c.drawImage(f,sx+i*(w+1),sy,w,h,R(x)-ax*2,R(y)-ay*2,w*2,h*2);
}
/* As joias vêm em tiras de oito, na ordem de LISTA. */
const daJoia=id=>{const i=LISTA.findIndex(a=>a.id===id),nome='joias'+['','2','3'][max(0,i>>3)];return [nome,g.MXAmuletosAtlas?.[nome],i<0?-1:i%8]};
/* A joia grande de cada amuleto: no altar, pelo canvas; nas telas, como recorte da folha. */
function pinta(c,id,x,y){
 const [nome,p,i]=daJoia(id),f=folha();if(!p||i<0||!f.naturalWidth)return false;
 peca(c,nome,x+(p[4]-(p[2]>>1))*2,y,i);return true;
}
/* A joia se desfaz em grãos que sobem: `k` vai de 0, inteira, a 1, sumida. */
function desfaz(c,id,x,y,k){
 const [,p,i]=daJoia(id),f=folha();if(!p||i<0||!f.naturalWidth)return;
 const [sx,sy,w,h,,ay]=p,ox=sx+i*(w+1),G=3;c.imageSmoothingEnabled=false;
 for(let b=0;b<h;b+=G)for(let a=0;a<w;a+=G){
  const n=sin(a*127.1+b*311.7)*43758.5453,s=n-F(n),u=max(0,min(1,(k-(1-b/h)*.35-s*.2)/.45));if(u>=1)continue;
  c.globalAlpha=1-u;const lw=min(G,w-a),lh=min(G,h-b);
  c.drawImage(f,ox+a,sy+b,lw,lh,R((x+(a-(w>>1))*2+sin(s*9+u*5)*u*26)/2)*2,R((y+(b-ay)*2-u*u*84)/2)*2,lw*2,lh*2);
 }
 c.globalAlpha=1;
}
function joia(id,mini){
 let [,p,i]=daJoia(id);if(!p||i<0)return '';
 if(mini){p=g.MXAmuletosAtlas.joias_mini;i=LISTA.findIndex(a=>a.id===id)}
 return '<i class="am-joia'+(mini?' am-mini':'')+'" aria-hidden="true" style="--x:'+(p[0]+i*(p[2]+1))+';--y:'+p[1]+';--w:'+p[2]+';--h:'+p[3]+'"></i>';
}
/* Silhueta do herói numa cor só: cada pose é pintada uma vez e guardada. */
const poses=new Map(),LADO=112;
function silhueta(cls,dir,anda,quadro,cor,forca){
 const k=cls+dir+anda+quadro+cor;if(poses.has(k))return poses.get(k);
 const el=document.createElement('canvas');el.width=el.height=LADO;const c=el.getContext('2d');
 const d=dir==='up'?'up':dir==='left'||dir==='right'?'side':'down';
 if(!g.MXAnimation?.camp(c,cls,d,dir==='right',LADO/2,LADO-14,anda,quadro*90))return null;
 c.globalCompositeOperation='source-atop';c.globalAlpha=forca;c.fillStyle=cor;c.fillRect(0,0,LADO,LADO);
 if(poses.size>120)poses.clear();
 poses.set(k,el);return el;
}
const PE=15;
function vulto(c,o,cor,forca,alfa,quadro,anda){
 const el=silhueta(o.cls,o.dir,anda,quadro,cor,forca);if(!el)return;
 c.globalAlpha=alfa;c.drawImage(el,R(o.x-LADO/2),R(o.y+PE-LADO+14));c.globalAlpha=1;
}
function ents(c){
 if(!ativos.size)return [];
 const t=agora(),l=[];
 for(const i of iscas){
  const falta=i.ate-t,k=falta<500?(F(falta/70)%2?.25:.7):.8;
  l.push({y:i.y-.5,fn:()=>vulto(c,i,'#58b4f2',.62,k,0,false)});
 }
 for(const pl of herois()){
  const s=pl._amSombra;
  pl._amVaga?.forEach((v,i)=>{
   let [x,y]=casaVaga(pl,i,t);if(v.alvo){const a=v.voo<N.vaga.vai?v.voo/N.vaga.vai:1-(v.voo-N.vaga.vai)/(N.vaga.volta-N.vaga.vai);x+=(v.x-x)*a;y+=(v.y-y)*a}
   // Rastro de luz: as últimas posições, cada vez menores.
   const r=v.rastro||(v.rastro=[]);if(!r.length||t-r[0][2]>34||t<r[0][2]){r.unshift([x,y,t]);if(r.length>7)r.pop()}
   l.push({y:y+30,fn:()=>{for(let j=r.length-1;j>0;j--){const m=j<3?4:2;c.globalAlpha=.75*(1-j/8);c.fillStyle=j<3?'#d8ff8e':'#7ccf4e';c.fillRect(R((r[j][0]-6)/2)*2,R((r[j][1]+2)/2)*2,m,m)}c.globalAlpha=1;peca(c,'vaga',x,y,F(t/45+i)%4)}});
  });
  if(s)l.push({y:s.y-.5,fn:()=>vulto(c,{...s,cls:pl.classId},'#170b33',.86,.82,s.anda?F(t/90)%8:0,s.anda)});
 }
 return l;
}
function chao(c){
 // A rachadura do sino fica no chão, embaixo de todo mundo.
 for(const o of fx)if(o.t==='sino'&&o.ms>=260)peca(c,'trinca',o.x,o.y+PE,(o.ms-260)/460*7);
 if(!vale('pes_de_raiz'))return;
 for(const pl of herois())if(pl._amParado>120)peca(c,'raiz',pl.x,pl.y+PE+2,(pl._amParado-120)/60);
}
function desenha(c){
 if(coroado&&!coroado.dead)peca(c,'coroa',coroado.x,coroado.y-(coroado._altura||coroado.radius+20)-(F(agora()/260)%2)*2,F(agora()/140)%4);
 for(const o of fx){
  if(o.ms<0){continue}
  const n=g.MXAmuletosAtlas?.[o.t]?.[6]||1,q=o.ms/o.dura*n;
  if(o.t==='casca'||o.t==='troco')peca(c,o.t,o.pl.x,o.pl.y+PE,q);
  else if(o.t==='sino')peca(c,'sino',o.pl.x,o.pl.y-40,o.ms/720*8)
  else peca(c,o.t,o.x,o.y+10,q);
 }
}
/* Borda fria enquanto o tempo da horda está lento, em blocos de quatro pixels. */
let moldura=null;
function tela(c,w,h){
 if(ritmo()>=1)return;
 const a=ceil4(w),b=ceil4(h);
 if(!moldura||moldura.width!==a||moldura.height!==b){
  moldura=document.createElement('canvas');moldura.width=a;moldura.height=b;const m=moldura.getContext('2d');
  const T=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  for(let y=0;y<b;y++)for(let x=0;x<a;x++){
   const d=min(x,a-1-x,y*1.4,(b-1-y)*1.4),v=1-d/(b*.13);
   if(v>(T[(y&3)*4+(x&3)]+.5)/16){m.fillStyle=v>.75?'#1c3f86':v>.42?'#2f6fc0':'#6fc3f5';m.fillRect(x,y,1,1)}
  }
 }
 const falta=max(lentoAte,paraAte)-agora();
 c.save();c.globalAlpha=min(1,falta/400)*.55;c.imageSmoothingEnabled=false;c.drawImage(moldura,0,0,w,h);c.restore();
}
const ceil4=v=>Math.ceil(v/4);
/* Contorno do herói: casca inteira brilha de vez em quando; moedas cheias douram. */
function aro(pl){
 if(!ativos.size)return null;
 const t=agora();
 if(vale('moeda_faminta')&&t<pl._amMoedasAte&&pl._amMoedas>=N.moeda.teto*.6)return '#ffd65a';
 if(vale('coroa_de_lata')&&t<pl._amCoroa)return '#ffd65a';
 if(casca.has(pl)&&t%2600<220)return '#cfe8ff';
 if(vale('taca_cheia')&&pl.hp>=pl.maxHp*N.taca.cheia&&t%2200<200)return '#ffe9a8';
 if(vale('corda_bamba')&&pl.hp<pl.maxHp*.4&&t%900<200)return '#ff6a6a';
 return null;
}
g.MXAmuletos={LISTA,ESPACOS,N,POR,tem,usa,faltam,troca,ganha,limpa,comeca,vale,dano,moeda,loja,bloqueia,sofre,salva,isca,morreu,tick,ritmo,ents,chao,desenha,tela,aro,joia,pinta,desfaz,vulto,
 get colecao(){return dados.tem},get usados(){return dados.usa},get ativos(){return [...ativos]},get iscas(){return iscas},get efeitos(){return fx},get coroado(){return coroado},get face(){return face},get lentoAte(){return lentoAte}};
})(globalThis);
