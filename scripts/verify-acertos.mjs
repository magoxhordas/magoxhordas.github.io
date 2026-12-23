// Confere a animação do golpe acertando: folha completa, um desenho por família de arma, a direção
// do golpe, o crítico cruzado, a preferência de clarões e que nada disso mexe no inimigo.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),raiz=fileURLToPath(new URL('../',import.meta.url)),ler=f=>fs.readFileSync(raiz+f,'utf8');
let n=0;const ok=(v,m)=>{n++;assert.ok(v,m)},igual=(a,b,m)=>{n++;assert.deepEqual(a,b,m)};

let agora=1000,imagens=[],traços=[];
class Img{constructor(){imagens.push(this)}set src(v){this.url=v}get src(){return this.url}}
const tela=()=>{const c={canvas:null};for(const k of ['save','restore','fillRect','setTransform'])c[k]=()=>{};c.translate=(x,y)=>traços.push(['t',x,y]);c.scale=(x,y)=>traços.push(['s',x,y]);c.drawImage=(...a)=>traços.push(['d',...a.slice(1)]);return c};
const g={performance:{now:()=>agora},Image:Img,document:{createElement:()=>({getContext:tela})},setTimeout:f=>f(),Promise};
g.window=g.globalThis=g;vm.createContext(g);
for(const f of ['src/rendering/acertos-atlas.js','src/rendering/acertos.js'])vm.runInContext(ler(f),g,{filename:f});
const A=g.MXAcertos,T=g.MXAcertosAtlas,{ORDEM,QUADROS,ANGULOS}=require('./lib/acertos.cjs');

// Folha: quatro tons lado a lado, tudo dentro da imagem e num tamanho que celular antigo aceita.
const png=fs.readFileSync(raiz+'assets/effects/acertos.png'),W=png.readUInt32BE(16),H=png.readUInt32BE(20);
igual(W,T.largura*4,'quatro tons');ok(W<=4096&&H<=4096,'folha grande demais');
igual(Object.keys(T.familias),ORDEM,'famílias');
for(const fam of ORDEM){
 const f=T.familias[fam];ok(f.y+f.h<=H,fam+': faixa fora da folha');
 for(const parte of ['corpo','fora']){
  igual(f[parte].length,ANGULOS,`${fam} ${parte}: ângulos`);
  for(const l of f[parte]){
   igual(l.length,QUADROS,`${fam} ${parte}: quadros`);ok(l.filter(Boolean).length>=6,`${fam} ${parte}: quadros vazios demais`);
   for(const q of l)if(q)ok(q[0]>=0&&q[1]>=0&&q[0]+q[2]<=T.largura&&q[1]+q[3]<=f.h,`${fam} ${parte}: quadro fora da faixa`);
  }
 }
 ok(A.DURA[fam]>=200&&A.DURA[fam]<=500,fam+': duração');igual(A.CORES[fam].length,4,fam+': cores');
}

// Sem a imagem, avisa que não desenhou, para o traço antigo assumir; se ela falhar, tenta de novo.
const c=tela(),a=A.novo('espada','fire',0);
igual(imagens.length,1,'uma imagem só');igual(A.pinta(c,a,'corpo',.3,10,10),false,'sem folha');
imagens[0].onerror();agora+=9000;A.novo('espada','fire',0);igual(imagens.length,2,'tenta de novo');
const img=imagens[1];img.naturalWidth=W;img.onload();
igual(A.pinta(c,a,'corpo',.3,10,10),true,'com folha');

// Só o que é desenhado no jogo, sem a pintura da faixa, que acontece uma vez.
const desenha=(a,parte,k,x=0,y=0)=>{A.pinta(c,a,parte,k,x,y);traços=[];A.pinta(c,a,parte,k,x,y);return traços};
// O desenho aponta para onde o golpe vai, nos quatro cantos.
for(const [ang,sx,sy] of [[.7,1,1],[Math.PI-.7,-1,1],[-.7,1,-1],[Math.PI+.7,-1,-1]]){
 desenha(A.novo('lanca','physical',ang),'corpo',.3,50,60);
 igual(traços[0],['t',50,60],'ponto do contato');igual(traços[1],['s',sx,sy],'lado do golpe '+ang);
}
{const dx=ang=>desenha(A.novo('arco','physical',ang),'corpo',.3).at(-1).slice(1,5).join();
 ok(new Set([0,.39,.79,1.18,1.57].map(dx)).size===5,'cinco inclinações diferentes')}

// Cada herói tem o seu, com a cor certa; arma desconhecida fica com o traço antigo.
igual(['warrior','viking','archer','mage','necromancer'].map(id=>A.doHeroi(id,0).fam),['espada','machado','arco','cajado','necro'],'família de cada herói');
igual([A.novo('necro','shadow',0).cor,A.novo('espada','ice',0).cor,A.novo('espada','physical',0).cor],['necro','ice','espada'],'cores');
igual([A.novo('generico','fire',0),A.novo(undefined,'fire',0)],[null,null],'sem desenho próprio');igual(A.novo('escudo','physical',0).fam,'martelo','escudo bate como martelo');

// Crítico: quem corta cruza dois talhos, os outros duram mais. Clarão reduzido tira só o estalo.
const conta=(a,parte,k)=>desenha(a,parte,k).filter(t=>t[0]==='d').length;
igual(conta(A.novo('espada','fire',0,{critico:true}),'corpo',.4),2,'crítico cruza');igual(conta(A.novo('espada','fire',0),'corpo',.4),1,'golpe comum');
ok(A.novo('arco','physical',0,{critico:true}).dur>A.novo('arco','physical',0).dur,'crítico dura mais');
{const calmo=A.novo('machado','physical',0,{calmo:true});igual([conta(calmo,'fora',.1),conta(calmo,'fora',.4),conta(calmo,'corpo',.1)],[0,1,1],'clarões reduzidos')}

// O impacto do combate leva o acerto até o corpo e não mexe no inimigo.
{
 vm.runInContext(ler('src/combat/combat-juice-system.js'),g);
 const marcados=[],pref={intensidade:'normal',shake:1,reduzirFlashes:false};
 g.CombatJuiceSystem.configurar({getPreferencias:()=>pref,visivel:()=>true,marcar:(alvo,q)=>marcados.push([alvo,q]),reagir(){}});
 const bate=(arma,mais)=>{const alvo={x:100,y:100,radius:16,hp:50};marcados.length=0;agora+=400;g.CombatJuiceSystem.impacto({alvo,x:100,y:100,arma,elemento:'physical',dano:9,angulo:.5,origem:'player_weapon',attackEventId:arma+agora,...mais});return alvo};
 for(const [arma,fam] of [['warrior','espada'],['viking','machado'],['archer','arco'],['mage','cajado'],['necromancer','necro'],['frozen_axe','machado'],['chainblade','corrente'],['poison_crossbow','besta']]){
  const alvo=bate(arma);igual(marcados[0]?.[1].fam,fam,arma);igual([alvo.x,alvo.y,alvo.hp],[100,100,50],arma+': mexeu no inimigo');
 }
 bate('warrior',{atraso:34});igual(marcados[0][1].nasceu,agora+34,'a lâmina leva um instante para chegar');
 bate('warrior',{critico:true});ok(marcados[0][1].cruz!==null,'crítico chega ao corpo');
 pref.reduzirFlashes=true;bate('warrior');igual(marcados[0][1].calmo,true,'preferência de clarões');
 for(const origem of ['dot','pet']){bate('warrior',{origem});igual(marcados.length,0,origem+' não tem golpe de arma')}
}
const html=ler('index.html'),pos=f=>html.indexOf(`src="${f}`);
ok(pos('src/rendering/acertos-atlas.js')>0&&pos('src/rendering/acertos-atlas.js')<pos('src/rendering/acertos.js')&&pos('src/rendering/acertos.js')<pos('src/rendering/body-fx.js'),'ordem no index');
console.log(`Golpe acertando: ${n} checagens, ${ORDEM.length} famílias de arma.`);
