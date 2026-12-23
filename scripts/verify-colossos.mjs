// Golpes próprios do Gigante de Gelo e do Balrog (src/bosses/colossos.js), rodando sem tela pelo mesmo
// relógio do jogo. Todo golpe avisa antes, tem saída andando ou com a esquiva, respeita o teto de dano,
// cabe na arena e some por inteiro quando é interrompido.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root=path.resolve(import.meta.dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++;},equal=(a,b,m)=>{assert.equal(a,b,m);checks++;};
const nada=()=>{},PASSO=1/60;
/* Mesma regra do jogo: golpe deixa invencível por 600 ms. */
const heroi=(x=0,y=0)=>({x,y,radius:16,hp:1000,maxHp:1000,dead:false,inv:false,invT:0,golpes:[],takeDmg(a){if(this.inv)return 0;this.inv=true;this.invT=600;this.golpes.push(a);return a}});
const avisos=[],ops={n:0,arcos:0,nivel:0,ruim:null};
const pincel=()=>{const t={globalAlpha:1};for(const m of ['fillRect','drawImage','translate','scale','beginPath','moveTo','lineTo','stroke','fill','arc','ellipse','closePath','setLineDash'])t[m]=(...a)=>{ops.n++;if(m==='arc'||m==='ellipse')ops.arcos++;for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))ops.ruim=m;};
  t.save=()=>{ops.nivel++};t.restore=()=>{ops.nivel--;if(ops.nivel<0)ops.ruim='restore'};return t;};
const quadros={};
const sprite=lista=>({PE:53,quadro:(e,d,i)=>{ok(lista.includes(e)&&Number.isInteger(i)&&i>=0&&i<9,`pose inválida: ${e} ${i}`);return quadros[e+d+i]??={naturalWidth:64,naturalHeight:64}},desenhar(c,x,y,d,e,i){this.quadro(e,d,i);ok(Number.isFinite(x+y),'corpo fora do lugar');return true}});
const ctx={console,W:1056,H:949,gameMode:1,player:heroi(),player2:null,performance:{now:()=>1000},document:{createElement:()=>({getContext:pincel})},
  MXWorld:{w:1168,h:711,elapsed:1,bounds:{l:56,r:1112,t:205,b:667},cfg:{}},Audio:{reforged:nada},triggerScreenShake:nada,spawnLevelUpNotice:(x,y,t)=>avisos.push(t),
  campaignStatusEffects:{updateFrozen:nada},danoChefe:(b,p,a)=>p.takeDmg(a),MXKraken:{},
  clampCampaignEntity(p,m=0){const b=ctx.MXWorld.bounds;p.x=Math.max(b.l,Math.min(b.r,p.x));p.y=Math.max(b.t,Math.min(b.b,p.y));return p},
  IceGolemSprites:sprite(['idle','walk','hit','shield','aura']),BalrogSprites:sprite(['idle','walk','run','whip','aura','lava'])};
ctx.window=ctx;vm.createContext(ctx);
for(const f of ['src/rendering/pixel-fx.js','src/rendering/limbs.js','src/bosses/borralho.js','src/bosses/colossos.js','src/campaign/boss-duels.js','src/animation/duel-fx.js'])vm.runInContext(read(f),ctx,{filename:f});
const {MXDuels:D,MXColossos:M,MXDuelFX}=ctx,{CFG}=M,p=ctx.player,B=ctx.MXWorld.bounds;
const chefe=(type,furia=false)=>({type,x:560,y:420,radius:type==='boss_frost'?48:50,hp:furia?300:1000,maxHp:1000,damage:type==='boss_frost'?98:175,golemEscala:3,balrogEscala:3.2,dir:'down',constructor:{name:type}});
const relogio=()=>{p.invT=Math.max(0,p.invT-PASSO*1000);if(!p.invT&&!p._dashActive)p.inv=false};
const passa=(b,quadro=nada)=>{relogio();D.step(b,PASSO,p.x,p.y);quadro()};
/* Deixa o rodízio correr até o golpe pedido começar. */
function espera(b,nome,x=760,y=450){
  const lugar={x:x>700?x-200:x+200,y:420}; // o golpe só sai com o herói por perto
  Object.assign(b,lugar);
  for(let i=0;i<9000;i++){Object.assign(p,{x,y,inv:true});const c=D.current(b);if(c?.nova===nome){Object.assign(p,{inv:false,invT:0,golpes:[],frozen:false});return c}if(c&&c.time>1)c.time=c.last+9999;D.step(b,PASSO,p.x,p.y);if(!D.current(b))Object.assign(b,lugar)}
  throw Error('golpe não saiu: '+nome);
}
/* Joga o golpe até o fim; `move` recebe o golpe e leva o herói. */
function joga(b,c,move=nada){let n=0;while(D.current(b)===c&&n++<900){move(c,c.time);passa(b)}ok(n<900,c.name+' nunca termina');return p.golpes.length}
const anda=(x,y,vel=132)=>{const dx=x-p.x,dy=y-p.y,l=Math.hypot(dx,dy);if(l>1){const s=Math.min(l,vel*PASSO);p.x+=dx/l*s;p.y+=dy/l*s;ctx.clampCampaignEntity(p,16)}};

// ── Rodízio: os três golpes novos entram com os dois antigos, e um dos novos abre a luta ──
for(const [id,novos] of Object.entries(M.NOMES)){
  equal(D.names(id).length,5,id+' tem cinco golpes extras');const b=chefe(id),ordem=[];
  for(let i=0;i<9000&&ordem.length<6;i++){Object.assign(p,{x:760,y:450,inv:true});const c=D.current(b);if(c&&ordem.at(-1)!==c.name){ordem.push(c.name);c.time=c.last+9999}D.step(b,PASSO,p.x,p.y)}
  ok(novos.includes(ordem[0]),id+': golpe novo abre a luta');equal(new Set(ordem.slice(0,5)).size,5,id+': cinco golpes sem repetir');equal(ordem[5],ordem[0],id+': o rodízio recomeça');
}

const CASOS=[['boss_frost','bola'],['boss_frost','curling'],['boss_frost','jaula'],['boss_balrog','corda'],['boss_balrog','fenda'],['boss_balrog','arautos']];
for(const [id,nome] of CASOS)for(const furia of [false,true]){
  const onde=`${nome}${furia?' (fúria)':''}`;
  // Parado na marca: apanha, mas nunca antes do aviso nem acima do teto.
  let b=chefe(id,furia),n=avisos.length,c=espera(b,nome);
  ok(avisos.length>n,onde+': o nome do golpe aparece na tela');ok(c.first>=780,onde+': aviso de pelo menos 0,78 s');equal(c.rage,furia,onde+': fúria');
  let cedo=0;const parado=joga(b,c,(g,m)=>{if(m<g.first-20)cedo+=p.golpes.length});
  equal(cedo,0,onde+': sem dano antes da hora');ok(parado>=1,onde+': acerta quem fica parado');
  for(const a of p.golpes)ok(a<=1000*(furia?.175:.145)+.01,onde+': teto de dano por impacto');
  ok(b.x>=B.l&&b.x<=B.r&&b.y>=B.t&&b.y<=B.b,onde+': o chefe termina dentro da arena');
  // Com a esquiva sempre ligada nada acerta.
  b=chefe(id,furia);c=espera(b,nome);p._dashActive=p.inv=true;equal(joga(b,c,()=>{p.inv=true}),0,onde+': a esquiva atravessa');p._dashActive=false;p.inv=false;
  // Interrompido no meio: não sobra nada para desenhar nem para ferir.
  b=chefe(id,furia);c=espera(b,nome);while(c.time<c.first+260)passa(b);D.cancel(b);equal(D.current(b),undefined,onde+': golpe cancelado');
  equal(M.ents(pincel(),b,0).length,0,onde+': nada fica de pé depois de cancelar');
  // Desenho: todos os quadros, sem círculo riscado, sem conta quebrada e leve.
  b=chefe(id,furia);c=espera(b,nome);const tela=pincel();let pior=0,soma=0,q=0;
  while(D.current(b)===c){passa(b);if(D.current(b)!==c)break;ops.n=ops.arcos=0;MXDuelFX.ground(tela,b);for(const e of M.ents(tela,b,c.time))e.fn();ok(D.pose(tela,b),onde+': corpo desenhado');M.over(tela,b);
    equal(ops.nivel,0,onde+': pincel devolvido');equal(ops.arcos,0,onde+': só blocos de pixel');pior=Math.max(pior,ops.n);soma+=ops.n;q++}
  ok(!ops.ruim,`${onde}: coordenada quebrada em ${ops.ruim}`);ok(soma/q<1700&&pior<4200,`${onde}: pesado demais (${Math.round(soma/q)} por quadro, pior ${pior})`);
}

// ── Saídas andando, uma por golpe ──
/* Anda para o lado em que a folga é maior: `folga(x,y)` diz quanto falta para apanhar ali. */
function foge(folga){let m=null;for(let i=0;i<16;i++){const a=i*Math.PI/8,x=Math.max(B.l+16,Math.min(B.r-16,p.x+Math.cos(a)*44)),y=Math.max(B.t+16,Math.min(B.b-16,p.y+Math.sin(a)*44)),v=folga(x,y);if(!m||v>m.v+.01)m={v,x,y}}anda(m.x,m.y)}
{ // bola e curling: sair de lado da pista
  for(const nome of ['bola','curling']){const b=chefe('boss_frost'),c=espera(b,nome);
    joga(b,c,(g,m)=>{ // foge para o ponto mais longe do que ainda falta da rota
      const d=g.d,pts=[];for(let e=0;e<=d.total;e+=24){if(m<g.first||e>(m-g.first)/1000*d.vel-30){const q=M.naRota(d.rota,e);pts.push([q.x,q.y+(nome==='curling'?22:0)])}}
      if(pts.length)foge((x,y)=>Math.min(260,...pts.map(q=>Math.hypot(q[0]-x,(q[1]-y)*1.3))))});
    equal(p.golpes.length,0,nome+': dá para sair da pista andando');}
}
for(const furia of [false,true]){ // jaula: a porta existe, dá tempo, e o cristal segura
  let b=chefe('boss_frost',furia),c=espera(b,'jaula');equal(joga(b,c,(g,m)=>{const q=[...g.d.jaulas].reverse().find(v=>v.espera==null);const a=Math.atan2((q.vao.y-q.y)/CFG.plano,q.vao.x-q.x),l=CFG.jaula.raio+70;anda(q.x+Math.cos(a)*l,q.y+Math.sin(a)*l*CFG.plano)}),0,'jaula: sair pelo vão resolve');
  b=chefe('boss_frost',furia);c=espera(b,'jaula');const q=c.d.jaulas[0],o=q.postes[4];let fora=0;ok(q.postes.length===CFG.jaula.postes-CFG.jaula.vao,'jaula: um vão só');
  while(c.time<q.t0+q.arma+q.pavio-30){if(c.time>q.t0+q.arma)anda(q.x+(o.x-q.x)*1.5,q.y+(o.y-q.y)*1.5);passa(b);if(Math.hypot(p.x-q.x,(p.y-q.y)/CFG.plano)>CFG.jaula.raio)fora++}equal(fora,0,'jaula: o cristal não deixa passar');
}
{ // corda: fora do anel é seguro; dentro, acerta uma vez por volta
  let b=chefe('boss_balrog'),c=espera(b,'corda',560,660);equal(joga(b,c,()=>Object.assign(p,{x:560,y:640})),0,'corda: longe do anel nada acerta');
  b=chefe('boss_balrog');c=espera(b,'corda');const n=joga(b,c,()=>Object.assign(p,{x:700,y:460}));equal(n,CFG.corda.voltas,'corda: um acerto por volta');
}
{ // fenda: correr sem parar deixa a explosão para trás
  const b=chefe('boss_balrog'),c=espera(b,'fenda',760,430);let a=0;joga(b,c,(g,m)=>{if(m<g.d.explode){a+=.017;anda(640+Math.cos(a-.5)*230,430+Math.sin(a-.5)*170,140)}else{const q=g.d.trilhas[0].pts;let v=null;for(let i=0;i<12;i++){const z=i*Math.PI/6,x=p.x+Math.cos(z)*60,y=p.y+Math.sin(z)*60,l=Math.min(...q.map(k=>Math.hypot(k.x-x,k.y-y)));if(!v||l>v.l)v={l,x,y}}anda(v.x,v.y)}});
  ok(p.golpes.length<=1,'fenda: quem corre leva no máximo a mordida');ok(c.d.trilhas[0].pts.length>20,'fenda: deixa um rastro comprido');
}
for(let i=0;i<12;i++){ // arautos: um só é o chefe, todos cabem na arena, e andar de lado escapa
  const b=chefe('boss_balrog'),c=espera(b,'arautos',[120,560,1060][i%3],[250,440,630][i%4%3]);
  // Escolhe um lado quando a mira trava e vai até o fim, sem trocar de ideia perto da parede.
  let mira=null,ir=null;
  joga(b,c,g=>{const l=g.d.golpes.filter(v=>v.mira&&!v.foi).flatMap(v=>v.mira);if(!l.length)return;
    if(mira!==l.length+'/'+l[0].a){mira=l.length+'/'+l[0].a;let m=-1;
      for(let k=0;k<32;k++){const a=k*Math.PI/16,x=Math.max(B.l+16,Math.min(B.r-16,p.x+Math.cos(a)*80)),y=Math.max(B.t+16,Math.min(B.b-16,p.y+Math.sin(a)*80)),v=Math.min(70,...l.map(o=>Math.abs((x-o.x)*-Math.sin(o.a)+(y+8-o.y)*Math.cos(o.a))));if(v>m+.01){m=v;ir=[x,y]}}}
    anda(...ir)});
  equal(c.d.spots.length,3,'arautos: são três');for(const s of c.d.spots)ok(s.x>B.l&&s.x<B.r&&s.y>B.t&&s.y<B.b,'arautos: dentro da arena');
  const r=c.d.spots[c.d.real];ok(Math.abs(b.x-r.x)<1&&Math.abs(b.y-r.y)<1,'arautos: o verdadeiro é o chefe');equal(p.golpes.length,0,'arautos: andar de lado escapa');
}

// ── Ligação com o jogo ──
const laco=read('src/core/game-loop.js'),html=read('index.html');
ok(laco.includes('MXColossos?.ents(ctx,bossMajor,t)')&&laco.includes('MXColossos?.over(ctx,bossMajor)'),'game-loop desenha os golpes na ordem certa');
ok(html.indexOf('src/bosses/colossos.js')>html.indexOf('src/bosses/borralho.js'),'colossos.js carrega depois da rota de ricochete');
const codex=read('src/ui/menu-codex-system.js');for(const l of Object.values(M.NOMES))for(const nome of l)ok(codex.includes(`['${nome}',`),`bestiário explica ${nome}`);
console.log(`OK: golpes do Gigante de Gelo e do Balrog conferidos (${checks} verificações).`);
