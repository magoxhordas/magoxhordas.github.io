// O jogo ocupa o navegador inteiro sem esticar a imagem e sem perder nitidez.
import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { readGameHtml } from './lib/game-html.cjs';

const ler=f=>fs.readFileSync(f,'utf8');
let checagens=0;
const ok=(c,m)=>{assert.ok(c,m);checagens++;};
const perto=(a,b,t,m)=>ok(Math.abs(a-b)<=t,`${m}: ${a} x ${b}`);
const ctx=vm.createContext({});
for(const f of ['src/world/atlas.js','src/camera/controller.js'])vm.runInContext(ler(f),ctx);
const {MXWorld:w,MXCamera:cam,MXView:V}=ctx;
ok(V.w===640&&V.h===480,'a janela precisa nascer em 640×480');

/* ── 1. Qualquer navegador: cobre tudo, sem esticar e com buffer suficiente ── */
const TELAS=[
  [1918,908],[1920,1080],[1920,953],[2560,1440],[2560,1313],[1366,768],[1366,650],[1280,720],[1600,900],
  [1440,789],[3440,1440],[3440,1340],[3840,2160],[1024,768],[1180,820],[1100,620],[800,600],
];
let exatas=0;
for(const [lw,lh] of TELAS)for(const dpr of [1,1.25,1.5,2]){
  const m=V.medir(lw,lh,dpr),onde=`${lw}×${lh} @${dpr}`;
  ok(Number.isInteger(m.w)&&Number.isInteger(m.h)&&Number.isInteger(m.s),`${onde}: janela e escala inteiras`);
  ok(m.w>=620&&m.w<=1160&&m.h>=430&&m.h<=600,`${onde}: janela fora do limite ${m.w}×${m.h}`);
  perto(m.cssW/m.w,m.cssH/m.h,1e-9,`${onde}: a imagem foi esticada`);
  const folga=2*Math.max(1,m.cssW/m.w);
  ok(m.cssW>=lw-.6&&m.cssH>=lh-1.2,`${onde}: sobrou faixa vazia (${m.cssW.toFixed(1)}×${m.cssH.toFixed(1)})`);
  ok(m.cssW<=lw+folga&&m.cssH<=lh+folga,`${onde}: passou demais da tela`);
  // Pixels do buffer por pixel da tela: 1 é exato, mais que isso é reduzido, menos ficaria borrado.
  const densidade=m.w*m.s/(m.cssW*dpr);
  if(m.exata){exatas++;perto(densidade,1,1e-6,`${onde}: deveria ser um para um`);}
  else if(lh*dpr<=1440)ok(densidade>=.92,`${onde}: o buffer ficou menor que a tela (${densidade.toFixed(2)})`);
}
ok(exatas>=25,`poucas telas com pixel exato: ${exatas}`);
for(const [a,b,s] of [[1918,908,2],[1920,1080,2],[2560,1440,3],[3440,1340,3]])
  ok(V.medir(a,b).exata&&V.medir(a,b).s===s,`${a}×${b} precisa ter pixel exato em ${s}×`);

/* Janelas estreitas ou compridas demais: centraliza, nunca deforma nem corta. */
for(const [a,b] of [[900,860],[700,900],[500,1000],[3800,700],[2400,500]]){
  const m=V.medir(a,b);
  perto(m.cssW/m.w,m.cssH/m.h,1e-9,`${a}×${b}: deformou`);
  ok(m.cssW<=a+2&&m.cssH<=b+2,`${a}×${b}: cortou a arena`);
  ok(m.cssW>=a-.6||m.cssH>=b-1.2,`${a}×${b}: não encostou em nenhum lado`);
}
// Celular: o buffer para em 2× para não pesar, e a arena não encolhe demais.
for(const [a,b,dpr] of [[844,390,3],[915,412,2.625],[667,375,2],[740,360,3]]){
  const m=V.medir(a,b,dpr,{maxS:2,alto:500});
  ok(m.s<=2&&m.h<=500,`celular ${a}×${b}: ${m.h} de altura em ${m.s}×`);
  ok(m.cssW>=a-.6&&m.cssH>=b-1.2,`celular ${a}×${b}: sobrou faixa`);
}

/* ── 2. Câmera: em toda largura o herói aparece e nada fora do mapa é mostrado ── */
const bounds=vm.runInNewContext('('+readGameHtml().match(/const CAMPAIGN_ARENA_BOUNDS=Object.freeze\(([\s\S]*?)\);/)[1]+')');
for(const arena of Object.keys(w.names))for(const area of [2,4,6,9])for(const [vw,vh,s] of [[640,480,2],[959,454,2],[960,540,2],[1160,480,3],[640,600,2],[1147,447,3]]){
  Object.assign(V,{w:vw,h:vh,s});w.configure(arena,bounds[arena],area,761);
  const b=w.bounds;
  for(const boss of [null,{x:w.w/2,y:b.t+60,dead:false}])for(const p of [w.origin,{x:b.l+10,y:b.t+10},{x:b.r-10,y:b.b-10},{x:b.l+10,y:b.b-10}]){
    cam.snap=true;for(let i=0;i<40;i++)cam.update(1/60,[{...p}],boss);
    const q=cam.screen(p),onde=`${arena}/${area}/${vw}×${vh}`;
    ok(q.x>=0&&q.x<=vw&&q.y>=0&&q.y<=vh,`${onde}: o herói saiu da tela`);
    ok(cam.x>=0&&cam.y>=0&&cam.x+vw/cam.z<=w.w+1e-6&&cam.y+vh/cam.z<=w.h+56+1e-6,`${onde}: a câmera mostrou fora do mapa`);
    const alvo=cam.fromClient({clientX:100+q.x*1.7,clientY:50+q.y*1.7},{left:100,top:50,width:vw*1.7,height:vh*1.7});
    perto(alvo.x,p.x,.01,`${onde}: o clique não cai no lugar certo`);perto(alvo.y,p.y,.01,`${onde}: o clique não cai no lugar certo`);
  }
}

/* ── 3. Ninguém mais desenha na tela contando com 640×480 ── */
for(const [f,proibidos] of Object.entries({
  'src/ui/mini-mapa.js':[/640-MARGEM/,/480-MARGEM/,/\*640\//,/R\(640\*k/],
  'src/rendering/scene.js':[/pt\.x-320/,/translate\(320/],
  'src/ui/boss-hud.js':[/320-W\/2/],
  'src/core/game-loop.js':[/chefe,320,86/],
  'src/world/coins.js':[/width\/640/],'src/campaign/campaign-system.js':[/width\/640/],'src/progression/persistent-data.js':[/width\/640/],
  'src/campaign/campaign-objectives.js':[/cam\.x\+640\/cam\.z/],'src/campaign/tremor-fx.js':[/cam\.x\+640\/cam\.z/],
}))for(const re of proibidos)ok(!re.test(ler(f)),`${f} voltou a usar a tela fixa: ${re}`);
ok(/let W = 640, H = 480/.test(ler('src/core/game-state.js')),'W e H precisam poder mudar');

/* ── 4. Ligação com a página e com as configurações ── */
const tela=ler('src/core/responsive-canvas.js'),css=ler('src/styles/17-responsive.css'),config=ler('src/ui/settings-system.js');
ok(/MXView\.medir\(vp\.width,vp\.height,dpr/.test(tela),'a tela cheia não usa a medida da câmera');
ok(/classList\.toggle\('mx-tela-cheia',cheia\)/.test(tela)&&/body\.mx-tela-cheia #canvas/.test(css),'faltou o modo de tela cheia no CSS');
ok(/state==='paused'/.test(tela),'mudar a janela com o jogo pausado apagaria a imagem');
ok(/ocupaTudo=\(\)=>data\.renderScale==='auto'/.test(config),'só o modo automático ocupa tudo');
ok(/!saved\.telaCheia&&String\(juntos\.renderScale\)==='3'/.test(config),"quem estava na 'Janela grande' precisa passar para a automática uma vez");

console.log(`OK: tela cheia sem esticar nem borrar em ${TELAS.length*4} telas, celulares, janelas estranhas e câmera (${checagens} verificações).`);
