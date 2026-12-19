/* Verificador dos EFEITOS NO CORPO (golpe, gelo, fogo, veneno, teia...).
 *
 * O jogador reclamou de bolhas, cubos e círculos desenhados por cima dos bonecos. Agora
 * tudo sai da silhueta. Aqui o módulo roda com telas de mentira que anotam as chamadas.
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import {readIndexHtml} from './lib/game-html.cjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const ler=a=>fs.readFileSync(path.join(root,a),'utf8').replace(/\r\n/g,'\n');
let checagens=0;
const exigir=(ok,m)=>{ if(!ok) throw new Error('FALHA: '+m); checagens++; };

/* ── Tela de mentira ── */
function novaTela(){
  const c={chamadas:[],pilha:0,globalAlpha:1,fillStyle:'',globalCompositeOperation:'source-over',
    save(){this.pilha++;},restore(){this.pilha--;},getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),canvas:{width:640,height:480}};
  for(const nome of ['setTransform','translate','scale','transform','clearRect','fillRect','drawImage'])
    c[nome]=(...args)=>c.chamadas.push([nome,...args]);
  // Formas lisas são proibidas nos efeitos: se alguém usar, a chamada quebra aqui.
  return c;
}
let relogio=1000;
const caixa=vm.createContext({console,performance:{now:()=>relogio},
  document:{createElement(){const c=novaTela();return {width:0,height:0,getContext:()=>c};}},MXWorld:{cfg:{}}});
vm.runInContext('let ctx=null; function trocar(c){ctx=c} function atual(){return ctx}',caixa);
for(const a of ['pixel-fx','body-fx']) vm.runInContext(ler('src/rendering/'+a+'.js'),caixa);
const {paint,front,golpe,precisa,TOM}=caixa.MXBodyFx;
const principal=novaTela(); caixa.trocar(principal);
const alvo=extra=>({x:50,y:50,radius:16,hp:10,maxHp:10,elementFx:{},...extra});

/* ── 1. O corpo é desenhado uma vez só, e a tela global volta ao lugar ── */
const estados={parado:{},congelado:{frozen:true},lento:{slowed:true},furia:{_furia:true},enredado:{webbed:true,webbedTimer:3000,slowed:true},teiaNoPe:{campaignWebTimer:900},aro:{_aro:'#ffffff'},piscando:{flashTimer:80}};
for(const el of Object.keys(TOM)) if(el!=='physical') estados[el]={elementFx:{[el]:9e9}};
for(const raio of [12,58]) for(const [nome,extra] of Object.entries(estados)){
  let vezes=0,ondeDesenhou=null;
  const e=alvo({radius:raio,...extra});
  const ok=paint(e,principal,500,c=>{vezes++;ondeDesenhou=[c,caixa.atual()];return true;});
  exigir(ok===true&&vezes===1,`${nome}: o corpo saiu ${vezes} vezes`);
  exigir(ondeDesenhou[0]===ondeDesenhou[1],`${nome}: quem usa a tela global desenharia fora da camada`);
  exigir((ondeDesenhou[0]===principal)===(nome==='parado'),`${nome}: camada usada na hora errada`);
  exigir(caixa.atual()===principal,`${nome}: a tela global não voltou`);
  front(e,principal,500);
  exigir(principal.pilha===0,`${nome}: save/restore desencontrados`);
}
exigir(paint(alvo({frozen:true}),principal,0,()=>false)===false,'sem arte, o chamador precisa saber para usar a reserva');
try{paint(alvo({frozen:true}),principal,0,()=>{throw new Error('x');});}catch{}
exigir(caixa.atual()===principal,'um erro no desenho deixou a tela global trocada');

/* ── 2. Golpe: o fraco não reinicia o tranco, o forte sim, e ele acaba sozinho ── */
const e=alvo(); golpe(e,{forca:1,ang:0,el:'fire'}); const primeiro=e._golpe;
relogio+=40; golpe(e,{forca:1}); exigir(e._golpe===primeiro,'golpes rápidos fazem o corpo tremer sem parar');
golpe(e,{forca:3,crit:true}); exigir(e._golpe!==primeiro&&e._golpe.f===3,'o golpe forte não apareceu');
relogio+=600; paint(e,principal,0,()=>true); exigir(!e._golpe&&!precisa(e),'o golpe nunca termina');
golpe(null,{}); golpe(e,{forca:1,ang:NaN,el:'nada'}); exigir(e._golpe.ang===0&&e._golpe.el==='physical','golpe sem dados quebrou');

/* ── 3. Estado vencido sai do corpo ── */
const molhado=alvo({elementFx:{ice:relogio+100,fire:relogio+900}});
relogio+=200; paint(molhado,principal,0,()=>true);
exigir(!('ice' in molhado.elementFx)&&'fire' in molhado.elementFx,'o efeito não some quando o tempo acaba');
exigir(caixa.MXBodyFx.estado(alvo({elementFx:{fire:9e9,ice:9e9,poison:9e9}})).ativos.length===2,'três efeitos juntos escondem o corpo');

/* ── Teia da aranha: ela também deixa lento, mas o herói não pode ficar azul de gelo ── */
{
  const {estado}=caixa.MXBodyFx,igual=(a,b,m)=>exigir(JSON.stringify(a)===JSON.stringify(b),m+': '+JSON.stringify(a));
  igual(estado(alvo({webbed:true,slowed:true})),{preso:false,teia:2,ativos:[]},'a teia virou gelo de novo');
  igual(estado(alvo({slowed:true})),{preso:false,teia:0,ativos:['ice']},'o gelo comum sumiu');
  igual(estado(alvo({webbed:true,elementFx:{ice:9e9}})).ativos,['ice'],'golpe de gelo em quem está na teia precisa aparecer');
  igual(estado(alvo({webbed:true,frozen:true})),{preso:true,teia:0,ativos:[]},'congelado não mostra teia');
  for(const campo of ['_campaignSilkSlow','_campaignWebSlow','campaignWebTimer']) exigir(estado(alvo({[campo]:.3})).teia===1,campo+' não mostra seda no pé');
  // Os fios ficam no chão quando o herói anda pouco, e grudam de novo quando ele se afasta.
  const p=alvo({webbed:true,webbedTimer:3000,slowed:true}),lugares=()=>p._fxTeia.pontas.map(a=>a.x+','+a.y).join(' ');
  front(p,principal,0);const l0=lugares();p.x+=3;front(p,principal,16);exigir(lugares()===l0,'os fios escorregam junto com o herói');
  p.x+=200;front(p,principal,32);exigir(p._fxTeia.pontas.every(a=>Math.abs(a.x-p.x)<60),'os fios ficaram esticados pela tela');
  p.webbed=p.slowed=false;front(p,principal,48);exigir(p._fxTeia===null&&!precisa(p),'a teia não some quando solta');
  // Nenhuma seda fora da camada do corpo: o efeito é recortado pela silhueta.
  const q=alvo({webbed:true,webbedTimer:3000});principal.chamadas.length=0;paint(q,principal,0,()=>true);
  exigir(!principal.chamadas.some(c=>c[0]==='fillRect'),'a seda foi pintada por cima do herói, fora da silhueta');
}
/* As formas de teia não mudam de um quadro para outro e não usam traço liso */
{
  const tela=()=>{const c=novaTela();return c;},P=caixa.MXPixelFx;
  const tecer=(s,k)=>{const c=tela();P.web(c,100,100,40,24,s,k);return c.chamadas;};
  exigir(JSON.stringify(tecer(3,1))===JSON.stringify(tecer(3,1)),'a teia do chão treme');
  exigir(JSON.stringify(tecer(3,1))!==JSON.stringify(tecer(8,1)),'todas as teias saem iguais');
  exigir(tecer(3,.2).length<tecer(3,1).length,'a teia não cresce do centro para fora');
  const dentro=tecer(3,1).every(([,x,y])=>Math.abs(x-100)<=46&&Math.abs(y-100)<=30);
  exigir(dentro,'a teia aparece maior do que a área que prende');
}
for(const [arquivo,de,ate] of [['src/enemies/enemy-projectiles.js','class WebShotProj','class AcidShotProj'],['src/bosses/boss-spider.js','class WebBlob','class WebPuddle'],
  ['src/campaign/boss-system.js','function drawAracneWebCone','function drawAracneAncestralBoss'],['src/campaign/campaign-objectives.js','for(const trap of target.silkTraps){\n        // A aranha tece','const charge=target.charge']]){
  const fonte=ler(arquivo),i=fonte.indexOf(de),j=fonte.indexOf(ate,i);
  exigir(i>=0&&j>i,arquivo+': não achei o desenho da teia');
  exigir(!/\.(arc|ellipse|stroke|quadraticCurveTo)\(/.test(fonte.slice(i,j)),arquivo+' voltou a desenhar teia com traço liso');
}
exigir(/if\(teia\)\{[\s\S]{0,160}MXPixelFx\.web\(/.test(ler('src/animation/duel-fx.js')),'a queda da Aracne não marca o chão com teia');
exigir(!/if\(this\.webbed\)\{\s*ctx\.save/.test(ler('src/player/player.js')),'a roda de teia voltou para cima do herói');

/* ── Multidão: o modo leve entra sozinho, não fica piscando e depois sai ── */
const {quadro,estado}=caixa.MXBodyFx,dois=()=>estado(alvo({elementFx:{fire:9e9,ice:9e9}})).ativos.length;
quadro();
const cena=n=>{for(let i=0;i<n;i++)paint(alvo({elementFx:{fire:9e9}}),principal,0,()=>true);quadro();};
cena(8); exigir(dois()===2,'poucos inimigos já perdem efeito');
cena(30); exigir(dois()===1,'a multidão não entra no modo leve');
cena(13); exigir(dois()===1,'o modo leve fica ligando e desligando');
cena(4); exigir(dois()===2,'o modo leve nunca sai');
exigir(/MXBodyFx\.quadro\(\)/.test(ler('src/core/game-loop.js')),'o jogo não avisa o começo do quadro');

/* ── 4. Todo mundo passa pela mesma camada ── */
const usos={'src/enemies/enemy.js':1,'src/campaign/boss-system.js':1,'src/campaign/campaign-objectives.js':1,'src/player/player.js':1,
  'src/animation/familiars.js':1,'src/bosses/boss-orc.js':1,'src/bosses/boss-skeleton.js':1,'src/bosses/boss-spider.js':1};
for(const [arquivo,n] of Object.entries(usos)){
  const fonte=ler(arquivo);
  exigir((fonte.match(/MXBodyFx\.paint\(/g)||[]).length>=n,`${arquivo} desenha o corpo fora da camada`);
  exigir(!/flashTimer[^\n]{0,160}\n?[^\n]{0,160}\.arc\(/.test(fonte),`${arquivo} voltou a piscar com um círculo`);
}
for(const arquivo of ['src/rendering/body-fx.js','src/rendering/pixel-fx.js','src/combat/melee-anim.js'])
  exigir(!/\.(arc|ellipse|quadraticCurveTo|shadowBlur)\b/.test(ler(arquivo)),`${arquivo} usa forma lisa no meio do pixel art`);
const html=readIndexHtml(),pos=a=>html.indexOf(`src="${a}"`);
exigir(pos('src/rendering/pixel-fx.js')>0&&pos('src/rendering/pixel-fx.js')<pos('src/rendering/body-fx.js'),'pixel-fx precisa carregar antes de body-fx');
exigir(/(^|\n)let ctx\s*=/.test(ler('src/core/game-state.js')),'body-fx troca o ctx global: ele não pode ser const');
console.log(`OK: golpe, gelo, fogo, teia e os outros estados saem da silhueta (${checagens} checagens).`);
