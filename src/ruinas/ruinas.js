/* Ruínas do Véu: a porta que aparece entre duas ondas e a sala de puzzle atrás dela.
   Fases: porta → puzzle → prêmio → ganhar → volta. O puzzle mora num miolo de 960×540; o cenário sobra em volta
   dele e enche a tela inteira, larga ou alta (ver medir). As peças vêm de assets/ruinas/pecas.png e cada
   cenário tem o seu arquivo em assets/ruinas/cenas.
   A lógica dos puzzles mora em puzzles.js; os amuletos, em amuletos.js.

   Andar: WASD ou setas; na dupla, setas são do segundo jogador. E, Espaço ou Enter mexem na peça mais
   perto. No toque e no mouse, basta tocar na peça ou no chão. */
(function(g){
'use strict';
const {hypot,min,max,floor:F,round:R,sin,sign,PI}=Math;
const M=g.MXPuzzles,L=960,A=540,VEL=235,CHANCE_EXTRA=.08,MOEDAS=25;
const GRADE=[192,212],SINETA=[104,468],RUNAS=[[196,420],[326,336],[480,306],[634,336],[764,420]],NOTAS=[262,330,392,494,587],COR_RUNA=['#7fd6ff','#a988ee','#ff7a72','#ffc552','#8cc46c'];
const TOTENS=[360,480,600],TOTEM_Y=466,PANO_Y=270;
const CEL=[64,52],LUZ0=[128,212],LAJE0=[192,216],BORDA=[216,478],ESTATUAS=[178,480,782],ESTATUA_Y=432,PORTA_Y=186;
const CENARIO={runas:'clareira',blocos:'deposito',sombras:'teatro',canos:'cisterna',eco:'espelhado'};
const PO={runas:['#b9f27c','#8fc8f5'],blocos:['#d9c4a8'],sombras:['#ffd79a'],canos:['#9ff0e0']},ROSETA=[480,412];
const POCAS=[[52,352,30,14],[904,400,30,16],[156,508,40,9],[784,512,46,8],[-140,428,32,15],[1120,328,24,12]];
/* Quanto cada cenário sobra para cada lado do miolo. */
const SOBRA=[240,90],LUZES=[60,350,610,900,-128,1088];
/* Montes de pedra no chão, na medida do gerador: [x, y, para que lado espalham]. Ninguém anda por cima. */
const ENTULHO={sala:[[26,258,1],[456,262,-1],[-92,196,1],[570,206,-1]],clareira:[[26,262,1],[456,264,-1]],
 deposito:[[30,262,1],[452,262,-1],[44,118,1],[440,120,-1],[-84,176,1],[-40,240,1],[548,170,-1],[578,246,-1]]};
const $=id=>document.getElementById(id);
const quieto=()=>g.MXWorld?.cfg?.motion||document.body.classList.contains('rv-still');
const som=(k,a)=>{if(typeof Audio!=='undefined')Audio.reforged?.(k,a)};
let S=null,quadro=0,garantida=0,abertas=0,ultimos=[];
let img=null;
const folha=()=>{if(!img){img=new Image();img.src='assets/ruinas/pecas.png'}return img};
const telas={},cena=nome=>{if(!telas[nome]){telas[nome]=new Image();telas[nome].src='assets/ruinas/cenas/'+nome+'.png'}return telas[nome]};
const cenaDe=tipo=>({lajes:'abismo',estatuas:'cripta'})[tipo]||CENARIO[tipo]||'sala';
const noPremio=()=>S.fase==='premio'||S.fase==='ganhando'||S.fase==='levou';
/* O que a tela mostra agora: sobra à esquerda e no alto, largura e altura, na medida da sala. */
let V={x:0,y:0,l:L,a:A},penumbra=null;
const beira=()=>[44-V.x,L+V.x-44,PORTA_Y+18,(S.tipo==='sombras'?A:A+V.y)-20];

/* ── Quando a porta aparece ── */
function novaPartida(){garantida=2+F(Math.random()*3);abertas=0;limpa()}
/* Uma porta certa por partida, cedo; depois dela, uma segunda é rara. Nunca antes de chefe ou capítulo. */
function cabe(onda){return !bossRushMode&&!g.MXTreino?.ativo&&onda>0&&onda%5!==0&&onda<g.MagoCampaignChapterData.CAMPAIGN_LAST_WAVE}
function tenta(onda,seguir){
 if(!cabe(onda))return false;
 const certa=!abertas&&onda>=garantida,extra=abertas===1&&onda>=11&&Math.random()<CHANCE_EXTRA;
 if(!certa&&!extra)return false;
 abertas++;abrir(seguir);return true;
}

/* ── Tela ── */
function abrir(seguir,tipo){
 limpa();state='ruinas';showScreen('ruinas-screen');
 g.releaseMobileControls?.();
 const vivos=[player,gameMode===2?player2:null].filter(p=>p&&!p.dead),lista=vivos.length?vivos:[player];
 S={seguir,fase:'porta',t:0,ms:0,poeira:[],cacos:[],faiscas:[],nuvens:[],teclas:{},tipo:tipo||sorteia(),ponteiro:null,toque:!!g.matchMedia?.('(pointer:coarse)').matches,escuro:1,alvoEscuro:0,
  herois:lista.map((p,i)=>({pl:p,cls:p.classId,idx:p.idx||0,so:lista.length===1,x:lista.length>1?390+i*180:396,y:404,dir:lista.length>1&&i?'left':'right',anda:false,cai:0,destino:null}))};
 folha();cena('fora');cena(cenaDe(S.tipo));cena('sala');medir();
 for(let i=0;i<34*V.l*V.a/L/A;i++)S.poeira.push({x:Math.random()*V.l-V.x,y:Math.random()*V.a-V.y,v:.4+Math.random(),s:Math.random()*9});
 titulo('Porta antiga',M.um(Math.random,MXRuinasFalas.porta));
 botoes([{nome:'Entrar',sub:'Um puzzle. Quem resolve leva um amuleto',icone:'am_olho',fn:entrar},{nome:'Seguir caminho',sub:'A porta vai comentar',icone:'arrow',fn:recusar}]);
 som('seal','crypt');antes=0;quadro=requestAnimationFrame(laco);
}
/* Os três últimos puzzles não se repetem. */
function sorteia(){const t=M.um(Math.random,Object.keys(REGRAS).filter(v=>!ultimos.includes(v)));ultimos=[...ultimos,t].slice(-3);return t}
function titulo(a,b){$('rn-titulo').textContent=a;$('rn-sub').textContent=b||''}
function botoes(l,cartas){
 const el=$('rn-botoes');el.replaceChildren();el.className='rn-botoes'+(cartas?' rn-cartas':'');el.hidden=!l.length;
 for(const o of l){
  const b=document.createElement('button');b.type='button';b.className='rn-botao';
  b.innerHTML='<span class="rn-nicho">'+(o.joia||gamePixelIconHtml(o.icone,cartas?48:32))+'</span><span class="rn-nome">'+o.nome+'</span><span class="rn-desc">'+o.sub+'</span>';
  b.onclick=e=>{if(e.detail>1)return;o.fn()};el.append(b);
 }
}
function relogio(v){const el=$('rn-relogio');el.hidden=v===null;if(v!==null){const t=String(Math.ceil(v));if(el.dataset.v!==t){el.dataset.v=t;el.textContent=t+' s';el.classList.toggle('pouco',v<=15)}}}
const desistir=on=>{$('rn-desistir').hidden=!on};
/* Um passo da história depois de `ms`, no relógio da sala. */
const depois=(ms,fn)=>{S.fila={ms,fn}};
function escurece(fn){S.alvoEscuro=1;depois(320,()=>{fn();S.alvoEscuro=0})}

/* ── Fases ── */
function entrar(){
 if(S.fase!=='porta')return;
 S.fase='entrando';botoes([]);titulo('Porta antiga',M.um(Math.random,MXRuinasFalas.entrar));som('ascend','crypt');
 S.abre=0;for(const h of S.herois)h.roteiro=[[480+passoAoLado(h),372],[480+passoAoLado(h),330]];
 depois(1500,()=>escurece(comecaPuzzle));
}
function recusar(){
 if(S.fase!=='porta')return;
 S.fase='fim';botoes([]);titulo('Porta antiga',M.um(Math.random,MXRuinasFalas.recusa));som('paw');depois(1500,fechar);
}
const REGRAS={
 espelhos:['Sala dos Espelhos','Leve a luz até a porta. Só moldura dourada gira sozinha.'],
 lajes:['Chão que cai','Decore o caminho aceso e atravesse. Laje errada não perdoa.'],
 estatuas:['Estátuas mentirosas','Quem guarda a chave? Só uma das três diz a verdade.'],
 runas:['Pedras que cantam','Veja a ordem em que elas acendem. Depois, repita.'],
 blocos:['Pedras teimosas','Leve as três pedras até as placas. O sino desfaz tudo.'],
 sombras:['Teatro de sombras','Gire as estátuas até a sombra caber no contorno dourado.'],
 canos:['Encanamento antigo','Gire os canos e leve a água até a fonte.'],
 eco:['O eco','Ele anda com os lados trocados. Pisem juntos nas placas.'],
};
function comecaPuzzle(){
 S.fase='puzzle';S.abre=0;S.resolvido=false;titulo(...REGRAS[S.tipo]);desistir(true);
 S.tempo0=undefined;S.herois.forEach((h,i)=>{Object.assign(h,{roteiro:null,x:480+(S.herois.length>1?(i?44:-44):0),y:504,dir:'up',destino:null,anda:false})});
 S.entulho=(ENTULHO[cenaDe(S.tipo)]||[]).flatMap(([x,y,s])=>[{x:x*2+s*4,y:y*2-4,r:24},{x:x*2+s*50,y:y*2+4,r:20}]);
 CENAS[S.tipo].comeca();document.activeElement?.blur?.();
}
/* Na dupla, cada um passa pela porta do seu lado. */
function passoAoLado(h){return S.herois.length>1?(h===S.herois[0]?-20:20):0}
function venceu(){
 if(S.fase!=='puzzle')return;
 S.fase='venceu';S.resolvido=true;solta(480,150,26,['#7fd6ff','#e9fdff','#ffd65a'],{largo:70,sobe:190});desistir(false);relogio(null);falas(null);S.abre=0;som('level');
 titulo('Porta aberta',M.um(Math.random,MXRuinasFalas.certo));
 for(const h of S.herois){h.destino=null;const x=480+passoAoLado(h);h.roteiro=[[h.x,max(h.y,PORTA_Y+34)],[x,PORTA_Y+34],[x,PORTA_Y+4]]}
 depois(2100,()=>escurece(premio));
}
function perdeu(){
 if(S.fase!=='puzzle')return;
 S.fase='perdeu';desistir(false);relogio(null);falas(null);som('rupture');
 titulo('Não foi dessa vez',M.um(Math.random,MXRuinasFalas.errado));
 botoes([{nome:'Voltar para a luta',sub:'Só o prêmio ficou para trás',icone:'espada',fn:fechar}]);
}
function premio(){
 S.fase='premio';S.abre=0;S.cena=null;
 S.herois.forEach((h,i)=>Object.assign(h,{roteiro:null,x:480+(S.herois.length>1?(i?40:-40):0),y:300,dir:'up',anda:false,destino:null}));
 S.oferta=M.baralha(Math.random,MXAmuletos.faltam()).slice(0,2);
 titulo('Escolha um amuleto','O outro volta para o escuro e finge que não ligou.');
 const l=S.oferta.map(a=>({nome:a.nome,icone:a.icone,joia:MXAmuletos.joia(a.id),sub:'<em>'+a.fala+'</em><b>'+a.bom+'</b><i>'+a.ruim+'</i>',fn:()=>escolhe(a)}));
 if(l.length<2)l.push({nome:'Saco de moedas',icone:'coin',sub:'<em>Sem magia. Sem julgamento.</em><b>'+MOEDAS+' moedas para a próxima loja.</b>',fn:()=>escolhe(null)});
 botoes(l,true);
}
/* ── Ganhar ── A joia sai do altar, sobe na mão do herói e encaixa num dos três espaços da partida.
   O prêmio já está guardado no primeiro instante: fechar a aba no meio da cena não perde nada. */
const TEMPO={sai:.35,mao:.95,parte:2.5,chega:3.05,fim:3.5},MAO=112;
function escolhe(a){
 if(S.fase!=='premio')return;
 const i=max(0,S.oferta.indexOf(a)),lugar=a?i:S.oferta.length,antes=[...MXAmuletos.usados];
 S.fase='ganhando';S.levou=a;som('select');
 const r=a?MXAmuletos.ganha(a.id):null;
 if(!a){totalCoins+=MOEDAS;g.RunStats?.recordCoins({playerIndex:0,amount:MOEDAS})}
 S.ganho={a,r,de:ALTARES[min(1,lugar)],t:0,feito:0,casa:!a?-1:r.usa?antes.length:MXAmuletos.ESPACOS};
 titulo(a?a.nome:'Saco de moedas','');espacos(a?antes:null,!!a&&!r.usa);
 botoes([{nome:'Voltar para a luta',sub:'A horda sentiu saudade',icone:'espada',fn:fechar}]);$('rn-botoes').classList.add('espera');
 for(const h of S.herois)h.dir=S.ganho.de<480?'left':'right';
 if(quieto())pula();
}
const pula=()=>{if(S?.ganho&&S.fase==='ganhando')S.ganho.t=TEMPO.fim};
const ALTARES=[272,688];
/* Os três espaços de amuleto da partida. Com todos cheios, aparece também a Mochila, para onde a joia vai. */
function espacos(usados,cheio){
 const el=$('rn-espacos');el.hidden=!usados;if(!usados){el.replaceChildren();return}
 const nicho=(c,t)=>'<span class="rn-casa'+(c?'':' vazia')+'">'+c+(t?'<small>'+t+'</small>':'')+'</span>';
 el.innerHTML='<b>'+(cheio?'Espaços cheios':'Amuletos com você')+'</b>'+Array.from({length:MXAmuletos.ESPACOS},(_,i)=>nicho(usados[i]?MXAmuletos.joia(usados[i]):'')).join('')+(cheio?nicho(gamePixelIconHtml('pouch',32),'Mochila'):'');
}
/* Cada marco da cena acontece uma vez, mesmo quando o jogador pula tudo de uma vez. */
function passoGanho(dt){
 const o=S.ganho,antes=o.t;o.t+=dt;const pulou=o.t-antes>.5,[x,y]=naMao();
 const marcos=[
  [TEMPO.mao,()=>{for(const h of S.herois)h.dir='down';if(!pulou){som('level');if(o.a)solta(x,y,26,['#ffd65a','#fff3b8','#7fd6ff','#ffffff'],{largo:46,sobe:170});for(const h of S.herois)nuvem(h.x,h.y)}
   titulo(o.a?o.a.nome:'Saco de moedas',o.a?o.a.bom:'O dinheiro não traz poder. Mas compra.')}],
  [TEMPO.parte,()=>{if(o.a&&!pulou)som('dash')}],
  [TEMPO.chega,()=>{if(!o.a)return;const casa=$('rn-espacos').querySelectorAll('.rn-casa')[o.casa];som('buy');if(!casa)return;
   if(o.r.usa){casa.classList.remove('vazia');casa.innerHTML=MXAmuletos.joia(o.a.id)}casa.classList.add('entrou');
   titulo(o.a.nome,o.r.usa?'Já está valendo. Troque quando quiser na Mochila do acampamento.':'Foi para a coleção. Troque quando quiser na Mochila do acampamento.')}],
  [TEMPO.fim,()=>{S.fase='levou';$('rn-botoes').classList.remove('espera');$('rn-botoes').querySelector('button')?.focus({preventScroll:true})}],
 ];
 while(S&&o.feito<marcos.length&&o.t>=marcos[o.feito][0])marcos[o.feito++][1]();
 // rastro enquanto a joia voa
 if(o.a&&!quieto()&&(o.t>TEMPO.sai&&o.t<TEMPO.mao||o.t>TEMPO.parte&&o.t<TEMPO.chega)){const [u,v]=ondeJoia();solta(u,v,1,['#fff3b8','#7fd6ff','#ffd65a'],{largo:18,sobe:26})}
}
const naMao=()=>[S.herois.reduce((s,h)=>s+h.x,0)/S.herois.length,S.herois[0].y-MAO];
/* Centro do espaço na tela, na medida da sala. */
function casaNaSala(i){const el=$('rn-espacos').querySelectorAll('.rn-casa')[i],b=el?.getBoundingClientRect();return b?.width?ponto({clientX:b.left+b.width/2,clientY:b.top+b.height/2}):[480,A]}
function ondeJoia(){
 const o=S.ganho,t=o.t,[mx,my]=naMao();
 if(t<TEMPO.sai)return [o.de,226-suave(t/TEMPO.sai)*18,1];
 if(t<TEMPO.mao){const k=suave((t-TEMPO.sai)/(TEMPO.mao-TEMPO.sai));return [o.de+(mx-o.de)*k,208+(my-208)*k-sin(k*PI)*46,1]}
 if(t<TEMPO.parte)return [mx,my+(quieto()?0:R(sin((t-TEMPO.mao)*5)*2)*2),1];
 const k=min(1,(t-TEMPO.parte)/(TEMPO.chega-TEMPO.parte)),[x,y]=o.alvo||=casaNaSala(o.casa);return [mx+(x-mx)*k*k,my+(y-my)*k*k-sin(k*PI)*40,1-k*.6];
}
function desenhaGanho(c,l){
 const o=S.ganho,t=o.t,frente=S.herois[0].y+40;
 if(!o.a){ // moedas em arco, do altar até o herói
  const [x,y]=naMao();for(let i=0;i<14;i++){const k=(t-TEMPO.sai-i*.05)/.55;if(k<0||k>=1)continue;const u=o.de+(x-o.de)*k,v=226+(y+70-226)*k-sin(k*PI)*(50+i%4*16);l.push({y:frente,fn:()=>VigilIcons.paint(c,'coin',R(u/2)*2-12,R(v/2)*2-12,1)})}
  return;
 }
 if(t>=TEMPO.chega)return;
 const [x,y,m]=ondeJoia(),ergue=t>=TEMPO.mao&&t<TEMPO.parte,abre=ergue?min(1,(t-TEMPO.mao)/.16)*min(1,(TEMPO.parte-t)/.25):0;
 if(abre)l.push({y:S.herois[0].y-1,fn:()=>raiosDeLuz(c,x,y,abre)});
 l.push({y:frente,fn:()=>{if(m===1){MXAmuletos.pinta(c,o.a.id,x,y);return}c.save();c.translate(R(x),R(y));c.scale(m,m);MXAmuletos.pinta(c,o.a.id,0,0);c.restore()}});
}
/* Luz atrás da joia: feixes de pixel que abrem em leque e giram devagar. */
function raiosDeLuz(c,x,y,k){
 const gira=quieto()?0:S.ms/2600;
 for(let i=0;i<12;i++){const an=i*PI/6+gira,longo=(i%2?96:146)*k;for(let r=44;r<longo;r+=6){const q=1-(r-44)/(longo-44),m=q>.6?8:q>.25?6:4;c.globalAlpha=min(1,q*(i%2?.8:1.2));c.fillStyle=q>.6?'#fff3b8':i%2?'#7fd6ff':'#ffd65a';c.fillRect(R((x+Math.cos(an)*r)/2)*2-m/2,R((y+sin(an)*r)/2)*2-m/2,m,m)}}
 c.fillStyle='#9fd4ff';for(const [m,f] of [[40,.08],[26,.1],[12,.14]]){c.globalAlpha=f*k;c.fillRect(R(x)-m,-V.y,m*2,y+V.y+MAO)}c.globalAlpha=1;
}
function fechar(){
 const seguir=S?.seguir;limpa();hideAllScreens();
 if(state!=='ruinas')return;
 state='endwave';seguir?.();
}
function limpa(){cancelAnimationFrame(quadro);quadro=0;if(S){S=null;botoes([]);espacos(null);falas(null);relogio(null);desistir(false)}}

/* ── Falas das estátuas, presas à sala ── */
function falas(l){
 const el=$('rn-falas');el.hidden=!l;if(!l){el.replaceChildren();return}
 el.innerHTML=l.map((o,i)=>'<p class="rn-fala" style="left:'+(ESTATUAS[i]/L*100)+'%"><b>'+o.nome+'</b>'+(o.piada?'<em>'+o.piada+'</em>':'')+(o.frase?'<span>'+o.frase+'</span>':'')+'</p>').join('');
}

/* ── Heróis ── */
const DIRECOES=[['a','ArrowLeft','moveLeft',-1,0],['d','ArrowRight','moveRight',1,0],['w','ArrowUp','moveUp',0,-1],['s','ArrowDown','moveDown',0,1]];
function comando(h){
 let dx=0,dy=0;const k=S.teclas;
 for(const [letra,seta,acao,x,y] of DIRECOES){
  const um=k[letra]||(typeof GameSettings!=='undefined'&&GameSettings.isActionDown(acao,k)&&!(seta in k&&k[seta])),dois=k[seta];
  if(h.so?um||dois:h.idx?dois:um){dx+=x;dy+=y}
 }
 const n=hypot(dx,dy)||1;return [dx/n,dy/n];
}
const alvoDe=h=>{let m=null,d=66;for(const a of S.alvos||[]){const k=hypot(a.x-h.x,a.y-h.y);if(k<d){d=k;m=a}}return m};
/* No toque, o herói contorna o que estiver no caminho. Null: o caminho reto já serve. */
const duros=()=>[...(S.solidos||[]),...(S.entulho||[])];
const livre=(x,y,l=duros())=>l.every(o=>hypot(x-o.x,(y-o.y)*1.35)>=o.r+1);
function rota(h,q){
 const d=hypot(q.x-h.x,q.y-h.y),fim=q.alvo?(q.perto||54):10,l=duros(),[X0,X1,Y0,Y1]=beira();let reto=true;
 for(let k=8;k<d-(q.alvo?fim:0)&&reto;k+=8)reto=livre(h.x+(q.x-h.x)*k/d,h.y+(q.y-h.y)*k/d,l);
 if(reto)return null;
 const G=16,W=Math.ceil(V.l/G),pai=new Map(),de=F(h.y/G)*W+F((h.x+V.x)/G),fila=[de],xy=k=>[(k%W)*G+8-V.x,F(k/W)*G+8];pai.set(de,-1);let melhor=de,m=d;
 for(const k of fila){
  const [x,y]=xy(k),e=hypot(q.x-x,q.y-y);if(e<m-.5){m=e;melhor=k}if(e<fim)break;
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const u=x+a*G,v=y+b*G,n=k+a+b*W;if(pai.has(n)||u<X0||u>X1||v<Y0||v>Y1||!livre(u,v,l)||(a&&b&&!(livre(u,y,l)&&livre(x,v,l))))continue;pai.set(n,k);fila.push(n)}
 }
 const r=[];for(let k=melhor;k!==de&&k>=0;k=pai.get(k))r.unshift(xy(k));return r;
}
function andaHeroi(h,dt){
 if(h.cai>0){h.cai-=dt;if(h.cai<=0){h.cai=0;h.x=h.volta;h.y=504;h.dir='up'}return}
 let dx=0,dy=0;
 if(h.roteiro){
  const [u,v]=h.roteiro[0]||[h.x,h.y],d=hypot(u-h.x,v-h.y);
  if(d<5){h.roteiro.shift();if(!h.roteiro.length){h.roteiro=null;if(S.fase!=='puzzle')h.dir='up'}}else{dx=(u-h.x)/d;dy=(v-h.y)/d}
 }else if(S.fase==='puzzle'&&!S.travado){
  [dx,dy]=comando(h);
  if(dx||dy)h.destino=null;
  else if(h.destino){
   const q=h.destino,d=hypot(q.x-h.x,q.y-h.y);
   if(q.alvo&&d<(q.perto||56)){h.destino=null;q.alvo.fn(h)}
   else if(d<6||(q.preso=(q.preso||0)+dt)>5)h.destino=null;
   else{
    if(q.rota===undefined)q.rota=rota(h,q);
    while(q.rota?.length&&hypot(q.rota[0][0]-h.x,q.rota[0][1]-h.y)<9)q.rota.shift();
    const [x,y]=q.rota?.[0]||[q.x,q.y],n=hypot(x-h.x,y-h.y)||1;dx=(x-h.x)/n;dy=(y-h.y)/n;
   }
  }
 }
 const v=VEL*(S.fase==='puzzle'?1:.72);
 h.anda=!!(dx||dy);h.x+=dx*v*dt;h.y+=dy*v*dt;
 if(h.anda)h.dir=Math.abs(dx)>=Math.abs(dy)*.9?(dx<0?'left':'right'):dy<0?'up':'down';
 if(S.fase==='puzzle'){
  for(const o of duros()){const a=h.x-o.x,b=(h.y-o.y)*1.35,d=hypot(a,b);if(d<o.r){const n=d||1,lado=h.destino&&Math.abs(a)<3?(o.x<480?1:-1):0;h.x+=(a/n*(o.r-d))+lado*2;h.y+=b/n*(o.r-d)/1.35}}
  const [X0,X1,Y0,Y1]=beira();h.x=max(X0,min(X1,h.x));h.y=max(Y0,min(Y1,h.y));
 }
}
function mexe(h){const a=alvoDe(h);if(a&&!S.travado)a.fn(h)}

/* ── Sala dos Espelhos ── */
const noLuz=(c,l)=>[LUZ0[0]+c*CEL[0]+32,LUZ0[1]+l*CEL[1]+26];
const CENAS={
espelhos:{
 comeca(){
  const p=S.p=M.espelhos();S.resta=M.SEGUNDOS;S.cam=M.luz(p);S.vira=new Map();S.travado=false;
  const lugar=e=>noLuz(e.c,e.l);
  S.solidos=p.espelhos.map(e=>({x:lugar(e)[0],y:lugar(e)[1]+8,r:25}));
  S.solidos.push({x:92,y:noLuz(0,p.linha)[1]+8,r:28});
  S.alvos=p.espelhos.map(e=>({x:lugar(e)[0],y:lugar(e)[1]+8,alto:66,e,fn:()=>{
   for(const v of p.espelhos)if(v.grupo===e.grupo)S.vira.set(v,180);
   const chega=M.gira(p,e);S.cam=M.luz(p);som('select');if(chega){S.alvos=[];depois(650,venceu);S.travado=true}
  }}));
 },
 passo(dt){
  for(const [e,v] of S.vira)v>dt*1000?S.vira.set(e,v-dt*1000):S.vira.delete(e);
  if(S.travado)return;
  S.resta-=dt;relogio(S.resta);if(S.resta<=0)perdeu();
 },
 chao(c){feixe(c)},
 ents(c,l){
  const p=S.p,[,fy]=noLuz(0,p.linha);
  l.push({y:fy+8,fn:()=>peca(c,'farol',92,fy+10,quieto()?0:F(S.ms/170)%4)});
  for(const e of p.espelhos){const [x,y]=noLuz(e.c,e.l),v=S.vira.get(e);l.push({y:y+8,fn:()=>peca(c,'espelho_'+e.cor,x,y+10,v>0&&!quieto()?1:e.lado?2:0)})}
 },
},
lajes:{
 comeca(){S.p=M.lajes();S.solidos=S.alvos=[];mostra(3000+S.p.caminho.length*170,true)},
 passo(){
  const p=S.p;
  if(S.mostra>0){S.mostra-=S.dtms;if(S.mostra<=0){S.travado=false;titulo(REGRAS.lajes[0],'Sua vez. Quedas: '+p.quedas+' de '+M.QUEDAS)}return}
  for(const h of S.herois){
   if(h.cai>0)continue;
   if(h.y<=BORDA[0]-2){venceu();return}
   if(h.y>=BORDA[1])continue;
   const c=F((h.x-LAJE0[0])/CEL[0]),l=min(M.LL-1,F((h.y-LAJE0[1])/CEL[1])),k=M.chave(c,l);
   if(M.segura(p,c,l)){if(!p.pisadas.has(k)){p.pisadas.add(k);som('step')}continue}
   if(c>=0&&c<M.LC&&!p.caidas.has(k)){p.caidas.add(k);quebra(c,l)}
   h.cai=.85;h.volta=480+(S.herois.length>1?(h.idx?44:-44):0);h.destino=null;p.quedas++;som('rupture');
   if(p.quedas>=M.QUEDAS){S.travado=true;S.fila=null;depois(800,perdeu);return}
   depois(900,()=>{titulo(REGRAS.lajes[0],['','Uma. O abismo mandou agradecer.','Duas. Mais uma e a porta desiste de vocês.'][p.quedas]);mostra(2300,false)});
  }
 },
 chao(c){
  const p=S.p,n=p.caminho.length,passou=S.mostraTotal-S.mostra;
  for(let l=0;l<M.LL;l++)for(let k=0;k<M.LC;k++){
   const id=M.chave(k,l);if(p.caidas.has(id))continue;
   const x=LAJE0[0]+k*CEL[0]+32,y=LAJE0[1]+l*CEL[1]+26;
   peca(c,'laje',x,y,(k*7+l*5)%4);
   const i=p.caminho.findIndex(v=>v[0]===k&&v[1]===l);
   if(p.pisadas.has(id)){c.globalAlpha=.5;peca(c,'marca',x,y,0);c.globalAlpha=1}
   else if(S.mostra>0&&i>=0&&(!S.desenrola||passou>i*170)){c.globalAlpha=S.mostra<260?S.mostra/260:1;peca(c,'marca',x,y,quieto()?1:[0,1,2,1][F(S.ms/170+i)%4]);c.globalAlpha=1}
  }
 },
 ents(){},
},
estatuas:{
 comeca(){S.certas=S.erros=0;S.olho=[0,0,0];S.solidos=ESTATUAS.map(x=>({x,y:ESTATUA_Y,r:52}));rodada()},
 passo(){},
 chao(){},
 ents(c,l){['coruja','sapo','caveira'].forEach((n,i)=>l.push({y:ESTATUA_Y,fn:()=>{const o=S.olho[i];peca(c,n,ESTATUAS[i],ESTATUA_Y+4,o||(S.fala===i&&F(S.ms/130)%2&&!quieto()?1:0))}}))},
},
/* ── Runas ── */
runas:{
 comeca(){
  S.p=M.runas();S.acesa=null;S.solidos=RUNAS.map(([x,y])=>({x,y,r:30}));S.alvos=[];mostraRunas(900);
 },
 passo(dt){
  if(S.acesa&&(S.acesa.ms-=dt*1000)<=0)S.acesa=null;
  if(!S.toca)return;
  if((S.toca.ms-=dt*1000)>0)return;
  const p=S.p;if(S.toca.i>=M.VOLTAS[p.volta]){S.toca=null;S.travado=false;titulo(REGRAS.runas[0],'Repita a ordem. Volta '+(p.volta+1)+' de '+M.VOLTAS.length+'.'+(p.erros?' Mais um erro e acabou.':''));
   S.alvos=RUNAS.map(([x,y],i)=>({x,y:y+8,alto:88,fn:()=>tocaPedra(i)}));return}
  acende(p.seq[S.toca.i++],430);S.toca.ms=640;
 },
 chao(c){
  // A nota desce pelo sulco, chega na roseta e acende a pétala da pedra.
  const a=S.acesa,festa=S.p.volta>=M.VOLTAS.length;
  RUNAS.forEach(([x,y],i)=>{const on=a?.i===i&&!a.mal;if(!on&&!festa)return;const k=festa?1:(a.total-a.ms)/a.total,dx=ROSETA[0]-x,dy=ROSETA[1]-y,n=F(max(Math.abs(dx),Math.abs(dy))/4);
   for(let j=0;j<n*min(1,k*2.4);j++){const u=x+dx*j/n,v=y+dy*j/n;if(hypot((u-ROSETA[0])/108,(v-ROSETA[1])/68)<1)break;c.fillStyle=(j+F(S.ms/40))%7<2?'#ffffff':COR_RUNA[i];c.fillRect(R(u/2)*2-2,R(v/2)*2,6,4)}
   if(k>.34){c.globalAlpha=festa?.75+.25*sin(S.ms/160+i*1.3):min(1,(1-k)*2.4);peca(c,'petala',ROSETA[0],ROSETA[1],i);c.globalAlpha=1}});
 },
 ents(c,l){const a=S.acesa,festa=S.p.volta>=M.VOLTAS.length;RUNAS.forEach(([x,y],i)=>l.push({y,fn:()=>{
  const on=a?.i===i||festa,mal=a?.i===i&&a.mal,t=quieto()?0:S.ms;if(on)brilho(c,x,y+2,58,22,mal?'#c22a38':COR_RUNA[i],.5);
  // Quem canta balança o corpo; quem reclama treme.
  const pulo=on&&!mal&&!quieto()?Math.abs(sin(t/(festa?150:95)+i))*6:0,treme=mal&&!quieto()?(F(t/45)%2?3:-3):0;
  peca(c,'runa',x+treme,y-pulo,i*4+(mal?3:on?1+F(t/110+i)%2:0));
  if(on&&!mal)for(let k=0;k<3;k++){const u=((festa?t+i*300:a.total-a.ms)/620+k/3)%1;c.globalAlpha=min(1,(1-u)*1.6);nota(c,x+(k-1)*24+sin(u*7+k*2)*8,y-126-u*46,k+i,COR_RUNA[i])}c.globalAlpha=1;
 }}))},
},
/* ── Blocos ── */
blocos:{
 comeca(){
  const p=S.p=M.blocos();S.resta=M.SEG_BLOCOS;S.travado=false;S.desliza=new Map();S.toque0=0;S.forca=0;
  for(const h of S.herois)h.y=506;
  arrumaBlocos();
 },
 passo(dt){
  for(const [i,o] of S.desliza)if((o.ms-=dt*1000)<=0){
   S.desliza.delete(i);const k=S.p.blocos[i],[x,y]=daCasa(k);nuvem(x-26,y+16);nuvem(x+26,y+16);
   if(S.p.placas.includes(k))solta(x,y-10,14,['#ffd65a','#fff3b8','#7fd6ff'],{largo:34,sobe:120});
  }
  S.volta=max(0,(S.volta||0)-dt*1000);
  if(S.sino>0)S.sino-=dt*1000;
  if(S.travado)return;
  // Encostar e insistir também empurra: é o jeito natural no teclado.
  for(const h of S.herois){
   const [dx,dy]=comando(h);let i=-1;
   if(dx||dy)i=S.p.blocos.findIndex(k=>{const [x,y]=daCasa(k),a=x-h.x,b=y+8-h.y;return Math.abs(dx)>.9?dx*a>0&&dx*a<48&&Math.abs(b)<20:Math.abs(dy)>.9&&dy*b>0&&dy*b<42&&Math.abs(a)<24});
   if(i>=0&&h.empurra===i){if((h.insiste+=dt)>.26){h.insiste=-.1;empurraPedra(i,h)}}else{h.empurra=i;h.insiste=0}
  }
  tempo(dt);
 },
 chao(c){
  const p=S.p;for(const k of p.placas){const [x,y]=daCasa(k);peca(c,'placa',x,y+2,p.blocos.includes(k)?1:0)}
 },
 ents(c,l){
  const p=S.p;
  for(const k of p.colunas){const [x,y]=daCasa(k);l.push({y:y+8,fn:()=>peca(c,'coluna',x,y+10,p.placas.includes(k-M.BC-2)?2:(k*5+F(k/7))%3)})}
  p.blocos.forEach((k,i)=>{let [x,y]=daCasa(k);const o=S.desliza.get(i);if(o){x-=o.dx*suave(o.ms/200)*CEL[0];y-=o.dy*suave(o.ms/200)*CEL[1]}
   l.push({y:y+8,fn:()=>{
    const certo=p.placas.includes(k)&&!o,forca=S.herois.some(h=>h.empurra===i&&h.insiste>0),t=quieto()?0:S.ms;
    // Volta do sino: a pedra cai do alto. Força: treme. Contente: dá pulinhos quando a sala termina.
    const cai=S.volta&&S.voltam?.has(i)?(S.volta/300)**2*90:0,treme=forca&&!o&&t?(F(t/50)%2?2:-2):0,pulo=S.travado&&certo&&t?Math.abs(sin(t/110+i))*12:0;
    if(certo)brilho(c,x,y+10,44,18,'#ffd65a',.35+.1*sin(t/260));
    peca(c,'bloco',x+treme,y+10-cai-pulo,certo?(S.travado||(t+i*900)%2600<420?4:3):o||forca||cai?2:(t+i*1370)%3400<130?1:0);
    const h=S.herois.find(q=>alvoDe(q)?.i===i&&!S.travado);if(h&&!o){const [dx,dy]=rumoPedra(h,k);setaChao(c,x+dx*46,y+8+dy*(dy<0?56:36),dx,dy)}}})});
  l.push({y:SINETA[1],fn:()=>peca(c,'sineta',SINETA[0],SINETA[1],S.sino>0&&!quieto()?(S.sino>420?[0,1,2,1,0,3,4,3]:[0,1,1,0,0,3,3,0])[F(S.sino/42)%8]:0)});
 },
},
/* ── Sombras ── */
sombras:{
 comeca(){
  const p=S.p=M.sombras();S.resta=M.SEG_SOMBRAS;S.travado=false;S.vira=[0,0,0];S.elo=0;
  S.solidos=TOTENS.map(x=>({x,y:TOTEM_Y,r:32}));for(const x of [330,480,630])S.solidos.push({x,y:366,r:62});
  S.alvos=TOTENS.map((x,i)=>({x,y:TOTEM_Y+14,alto:104,fn:()=>{
   S.p.poses=M.giraSombra(S.p.poses,S.p.liga,i);S.vira[i]=VIRA;nuvem(TOTENS[i],TOTEM_Y+10);if(S.p.liga[i]>=0){S.vira[S.p.liga[i]]=VIRA;nuvem(TOTENS[S.p.liga[i]],TOTEM_Y+10);S.elo=320;S.eloDe=i}som('select');
   if(S.p.poses.every(v=>!v)){S.alvos=[];S.travado=true;S.certa=true;S.certaMs=0;som('ascend');depois(2100,venceu)}
  }}));S.certa=false;
 },
 passo(dt){
  if(S.certa){S.certaMs+=dt*1000;if(S.certaMs>300&&Math.random()<dt*34)S.faiscas.push({x:150+Math.random()*660,y:-6,vx:(Math.random()-.5)*50,vy:90+Math.random()*60,t:0,dura:3.2,cor:['#ffd65a','#ff7a72','#7fd6ff','#a988ee','#f4faff'][F(Math.random()*5)],g:14,papel:1})}
  S.vira=S.vira.map(v=>max(0,v-dt*1000));S.elo=max(0,S.elo-dt*1000);if(!S.travado)tempo(dt)},
 chao(c){
  // Corrente no piso: quem arrasta quem.
  S.p.liga.forEach((j,i)=>{if(j<0)return;const a=TOTENS[i],b=TOTENS[j],s=sign(b-a),longe=Math.abs(b-a)>200,y=TOTEM_Y+(longe?40:22),k=S.elo&&S.eloDe===i?1-S.elo/320:-1;
   const p=[];if(longe){for(let v=TOTEM_Y+16;v<y;v+=10)p.push([a+s*12,v]);for(let u=a+s*12;s*(b-s*12-u)>0;u+=s*12)p.push([u,y]);for(let v=y;v>TOTEM_Y+18;v-=10)p.push([b-s*12,v])}else for(let u=a+s*38;s*(b-s*44-u)>0;u+=s*12)p.push([u,y]);
   p.forEach(([u,v],n)=>{const on=k>=0&&Math.abs(n/p.length-k)<.16;c.fillStyle='#1c1526';c.fillRect(R(u)-4,R(v)-2,8,8);c.fillStyle=on?'#ffffff':n%2?'#b8935c':'#f3e0a6';c.fillRect(R(u)-4,R(v)-4,8,6);c.fillStyle=on?'#7fd6ff':'#5a4247';c.fillRect(R(u)-2,R(v)-2,4,2)});
   // ponta
   const [u,v]=p.at(-1);c.fillStyle='#f3e0a6';if(longe)for(let n=0;n<4;n++)c.fillRect(R(u)-(6-n*2),R(v)-6-n*2,12-n*4,2);else for(let n=0;n<4;n++)c.fillRect(R(u+s*(6+n*2))-1,R(v)-(6-n*2),2,12-n*4);
  });
 },
 ents(c,l){
  l.push({y:372,fn:()=>{
   const t=quieto()?0:S.ms,viva=S.certa?min(1,S.certaMs/500):0;peca(c,'pano',480,372,F(t/210)%4);const f='figura'+S.p.figura;
   // Lanterna atrás do lençol: a luz respira e cresce quando a figura se completa.
   brilho(c,480,PANO_Y,150,54,'#fff3c4',.26+.05*sin(t/170)+.04*sin(t/61)+viva*.3);
   if(viva)figuraViva(c,f,t,viva);
   else for(let i=0;i<3;i++){c.save();c.translate(TOTENS[i],PANO_Y);const v=suave(S.vira[i]/VIRA);c.rotate((S.p.poses[i]-v)*PI/2);c.globalAlpha=.88;peca(c,f,0,0,i);c.restore()}
   c.globalAlpha=S.certa?max(0,1-S.certaMs/420):.75+.25*sin(S.ms/360);for(let i=0;i<3;i++)peca(c,'contorno'+S.p.figura,TOTENS[i],PANO_Y,i);c.globalAlpha=1;
  }});
  TOTENS.forEach((x,i)=>l.push({y:TOTEM_Y,fn:()=>peca(c,'totem',x,TOTEM_Y+4-(S.certa&&!quieto()?Math.abs(sin(S.ms/130+i))*6:0),R((S.p.poses[i]-suave(S.vira[i]/VIRA)+4)*3)%12)}));
 },
},
/* ── Canos ── */
canos:{
 comeca(){
  const p=S.p=M.canos();S.resta=M.SEG_CANOS;S.travado=false;S.agua=M.agua(p);S.chegou=0;S.nivel=0;S.abre0=900;S.solidos=[{x:lugar(M.CC,p.sai)[0]+6,y:lugar(M.CC,p.sai)[1]+8,r:34},{x:lugar(-1,p.entra)[0]-8,y:lugar(-1,p.entra)[1]+6,r:26}];
  S.alvos=[];for(let l=0;l<M.CL;l++)for(let k=0;k<M.CC;k++)if(p.grade[l*M.CC+k]){const [x,y]=lugar(k,l);S.alvos.push({x,y:y+6,alto:26,fn:()=>{
   const q=p.grade[l*M.CC+k];q.ms=GIRO;const antes=S.agua.molhados;S.agua=M.giraCano(p,k,l);som('hit');nuvem(x,y+14);
   // A água só recua até o cano mexido; daí para a frente ela corre de novo.
   const novos=S.agua.molhados;let n=0;while(n<antes.length&&n<novos.length&&antes[n].q===novos[n].q&&antes[n].para===novos[n].para)n++;S.nivel=min(S.nivel,n);
   if(S.agua.chega){S.alvos=[];S.travado=true;som('ascend');depois(1700+(novos.length-S.nivel)/CORRE*1000,venceu)}}})}
 },
 passo(dt){
  if(S.abre0>0)S.abre0-=dt*1000;else S.nivel=min(S.agua.molhados.length,S.nivel+dt*CORRE);
  if(S.agua.chega&&!S.chegou&&S.nivel>=S.agua.molhados.length){S.chegou=1;som('buy');const [x,y]=lugar(M.CC,S.p.sai);solta(x+6,y-30,24,['#7fd6ff','#e9fdff','#3d92e8'],{largo:44,sobe:170})}
  for(const q of S.p.grade)if(q?.ms>0)q.ms-=dt*1000;if(!S.travado)tempo(dt)},
 chao(c){
  const p=S.p,cheio=new Set(S.agua.molhados.slice(0,F(S.nivel+.35)).map(m=>m.q)),t0=quieto()?0:S.ms;
  for(let l=0;l<M.CL;l++)for(let k=0;k<M.CC;k++){const q=p.grade[l*M.CC+k];if(!q)continue;const [x,y]=lugar(k,l),n=(q.reto?q.g%2:2+q.g%4)+(cheio.has(q)&&!(q.ms>0)?6+(F(t0/150+k+l)%2)*6:0);if(!(q.ms>0)){peca(c,'cano',x,y,n);continue}
   // O giro é de verdade: sai do chão, roda um quarto de volta e assenta.
   const v=suave(q.ms/GIRO);c.save();c.translate(R(x),R(y-sin(v*PI)*8));c.rotate(-v*PI/2);peca(c,'cano',0,0,n);c.restore()}
  peca(c,'registro',lugar(-1,p.entra)[0]+32,lugar(-1,p.entra)[1],S.abre0>0&&!quieto()?F((900-S.abre0)/80)%4:0);
  // grãos claros no sentido da água
  c.fillStyle='#ffffff';const t=quieto()?0:S.ms/420;
  S.agua.molhados.slice(0,F(S.nivel)).forEach((m,n)=>{const [x,y]=lugar(m.c,m.l);for(const u of [(t-n+99)%1]){const [lado,k]=u<.5?[m.de,1-u*2]:[m.para,u*2-1],[a,b]=[[0,-26],[32,0],[0,26],[-32,0]][lado];c.fillRect(R((x+a*k)/2)*2-2,R((y+b*k)/2)*2-2,4,4)}});
  if(!S.agua.chega&&S.nivel>=S.agua.molhados.length&&!(S.abre0>0)){const [k,l]=S.agua.fim,[x,y]=lugar(k,l),[a,b]=[[0,-28],[34,0],[0,28],[-34,0]][S.agua.lado??1];brilho(c,x+a*1.2,y+b*1.2+6,26,10,'#3d92e8',.7);for(let i=0;i<11;i++){const u=(t0/560+i/11)%1;c.globalAlpha=1-u*u;c.fillStyle=['#3d92e8','#7fd6ff','#e9fdff'][i%3];c.fillRect(R((x+a+a*u*.5+sin(i*2.6)*u*20)/2)*2,R((y+b+b*u*.4+Math.cos(i*2.6)*u*9-sin(u*PI)*16)/2)*2,i%2?4:2,4)}c.globalAlpha=1}
 },
 ents(c,l){const p=S.p,[x,y]=lugar(M.CC,p.sai);l.push({y:y+8,fn:()=>{if(S.chegou)brilho(c,x+6,y+14,72,26,'#3d92e8',.5);peca(c,'fonte',x+6,y+16,S.chegou?1+(quieto()?0:F(S.ms/90)%4):0)}})},
},
/* ── Eco ── */
eco:{
 comeca(){
  const p=S.p=M.eco();S.resta=M.SEG_ECO;S.travado=true;S.alvos=[];S.solidos=[];S.livre=true;
  S.h=p.heroi;S.e=p.eco;S.vai=null;S.nasce=0;S.espera=0;
  const [a,b]=S.herois;if(!b)S.eco={cls:a.cls,dir:'up',anda:false,x:0,y:0};else S.eco=b;
  a.dir='up';S.eco.dir='up';poeEco();
 },
 passo(dt){
  S.nasce=min(1,(S.nasce||0)+dt*2.4);if(S.feitas)S.some=min(1,(S.some||0)+dt*1.3);
  if(!S.livre)return;tempo(dt);if(S.fase!=='puzzle')return;
  const a=S.herois[0],e=S.eco,p=S.p;
  if(S.vai){
   S.vai.ms+=dt*1000;const k=min(1,S.vai.ms/190);poeEco(k);a.anda=S.vai.h!==S.h;e.anda=S.vai.e!==S.e;
   if(k<1)return;S.h=S.vai.h;S.e=S.vai.e;S.vai=null;
   const q=p.placas[p.rodada];
   if(S.h===q.heroi&&S.e===q.eco){
    a.anda=e.anda=false;a.destino=null;S.ponteiro=null;solta(a.x,a.y-10,16,['#7fd6ff','#e9fdff'],{largo:30,sobe:130});solta(e.x,e.y-10,16,['#a988ee','#e2d2ff'],{largo:30,sobe:130});S.nasce=0;if(++p.rodada>=p.placas.length){S.livre=false;p.rodada=p.placas.length-1;S.feitas=true;S.some=0;som('ascend');depois(1300,venceu)}
    else{som('buy');titulo(REGRAS.eco[0],'As placas mudaram de lugar. Falta uma vez.')}return;
   }
  }
  let dx=0,dy=0;
  for(const h of S.herois){const [u,v]=comando(h);if(!dx&&!dy&&(u||v))Math.abs(u)>=Math.abs(v)?dx=sign(u):dy=sign(v)}
  if(!dx&&!dy&&a.destino){const u=a.destino.x-a.x,v=a.destino.y-a.y;if(Math.abs(u)>34&&Math.abs(u)/64>=Math.abs(v)/52)dx=sign(u);else if(Math.abs(v)>30)dy=sign(v);else a.destino=null}
  else if(dx||dy)a.destino=null;
  a.anda=e.anda=false;if(!dx&&!dy)return;
  a.dir=dx?dx<0?'left':'right':dy<0?'up':'down';e.dir=dx?dx<0?'right':'left':a.dir;
  const [h,k]=M.passoEco(p,S.h,S.e,dx,dy);if(h===S.h&&k===S.e){a.destino=null;return}
  S.vai={h,e:k,ms:0};som('step');
 },
 chao(c){
  const p=S.p,q=p.placas[p.rodada],on=S.feitas;
  for(const [k,lado,cor] of [[q.heroi,0,2],[q.eco,1,4]]){const [x,y]=noEco(k,lado),pisa=on||(!S.vai&&(lado?S.e:S.h)===k),n=on?1:S.nasce,t=quieto()?0:S.ms;
   brilho(c,x,y+2,48,20,lado?'#a988ee':'#7fd6ff',(pisa?.75:.3+.12*sin(t/300+lado*2))*n);c.globalAlpha=n;peca(c,'placa',x,y-(1-n)*14,cor+(pisa?1:0));c.globalAlpha=1;
   if(pisa&&t)for(let i=0;i<8;i++){const u=(t/900+i/8)%1;c.globalAlpha=1-u;c.fillStyle=i%2?'#ffffff':lado?'#a988ee':'#7fd6ff';c.fillRect(R((x+sin(i*2.4)*28)/2)*2,R((y+8-u*54)/2)*2,2,6)}c.globalAlpha=1}
 },
 ents(c,l){
  const p=S.p;[0,1].forEach(s=>{for(const k of p.muros[s]){const [x,y]=noEco(k,s);l.push({y:y+8,fn:()=>peca(c,'coluna',x,y+10,(s?p.placas[p.rodada].eco:p.placas[p.rodada].heroi)===k-M.EC?2:(k*5+F(k/3)+s)%3)})}});
  for(let i=0;i<M.EL;i++){const [x,y]=lugar(4,i);l.push({y:y+8,fn:()=>peca(c,'mureta',x,y+10,quieto()?0:(F(S.ms/190)+M.EL-i)%4)})}
  if(S.herois.length<2){const e=S.eco,q=e.anda?F(S.ms/90)%8:0,k=S.some||0,o={cls:e.cls,dir:e.dir,x:e.x,y:e.y-k*30};l.push({y:e.y,fn:()=>{if(!quieto())brilho(c,e.x,e.y+4,34,13,'#7350c8',.5*(1-k));MXAmuletos.vulto(c,o,'#7a4fe0',.6,(.84+.08*sin(S.ms/240))*(1-k),q,e.anda)}})}
 },
},
};
/* ── Peças das salas novas ── */
const VIRA=280,GIRO=190,CORRE=16,suave=v=>v*v*(3-2*v);
/* Luz no chão em degraus de pixel: três faixas ovais, sem borda dura. */
function brilho(c,x,y,rx,ry,cor,a){
 c.fillStyle=cor;for(const [k,f] of [[1,.22],[.74,.3],[.46,.4]]){c.globalAlpha=max(0,min(1,a*f));const b=ry*k;for(let j=-F(b/4)*4;j<b;j+=4){const m=F(rx*k*Math.sqrt(max(0,1-(j/b)**2))/4)*4;if(m)c.fillRect(R(x)-m,R(y)+j,m*2,4)}}c.globalAlpha=1;
}
/* Faíscas que saltam e caem; nuvem é a poeira de algo pesado que se mexeu. */
function solta(x,y,n,cores,{largo=30,sobe=100}={}){if(quieto())return;for(let i=0;i<n&&S.faiscas.length<170;i++)S.faiscas.push({x:x+(Math.random()-.5)*largo,y:y+(Math.random()-.5)*14,vx:(Math.random()-.5)*largo*4.5,vy:-sobe*(.45+Math.random()*.8),t:0,dura:.5+Math.random()*.6,cor:cores[i%cores.length],g:330})}
function nuvem(x,y){if(!quieto())S.nuvens.push({x,y,t:0})}
const NOTA=[['.##','.#.','.#.','##.','##.'],['.####','.#..#','.#..#','##.##','##.##']];
function nota(c,x,y,k,cor){x=R(x/2)*2;y=R(y/2)*2;for(const [d,q] of [[2,'#0a1026'],[0,cor]]){c.fillStyle=q;NOTA[k&1].forEach((l,j)=>[...l].forEach((v,i)=>{if(v==='#')c.fillRect(x+i*4+d,y+j*4+d,4,4)}))}}
/* A sombra certa ganha vida: o navio joga nas ondas, o dragão serpenteia, o castelo acende as janelas. */
function figuraViva(c,f,t,k){
 const n=S.p.figura,p=MXRuinasAtlas[f],img=folha();if(!img.naturalWidth)return;const [sx,sy,w,h,ax,ay]=p;
 if(n===2){c.fillStyle='#ffc552';[[104,34],[76,26],[20,32],[150,38]].forEach(([a,b],i)=>{if(S.certaMs>350+i*260)c.fillRect(300+a*2,PANO_Y-60+b*2,8,14)});}
 for(let i=0;i<3;i++)for(let x=0;x<w;x+=2){const X=TOTENS[i]-ax*2+x*2,u=(X-360)/240;
  const dy=n===0?sin(t/330+u*2.2)*8*k+sin(t/330)*u*6*k:n===1?sin(t/210-u*7)*(4+8*u*u+3)*k:0;c.drawImage(img,sx+i*(w+1)+x,sy,min(2,w-x),h,X,R((PANO_Y-ay*2+dy)/2)*2,min(2,w-x)*2,h*2)}
 if(n===2&&S.certaMs>1300){const l=min(1,(S.certaMs-1300)/250);brilho(c,552,PANO_Y-34,44,40,'#ffd65a',l);c.globalAlpha=l;for(const [r,q] of [[18,'#ffd65a'],[14,'#fff3b8']]){c.fillStyle=q;for(let j=-r;j<r;j+=2){const m=F(Math.sqrt(r*r-j*j)/2)*2;c.fillRect(552-m,PANO_Y-34+j,m*2,2)}}c.fillStyle='#e8b94e';c.fillRect(544,PANO_Y-40,6,4);c.fillRect(556,PANO_Y-30,4,4);c.globalAlpha=1}
 if(n===1&&t)for(let i=0;i<14;i++){const u=(t/420+i/14)%1;c.globalAlpha=k*(1-u);c.fillStyle=['#ff7a72','#ffc552','#fff3b8'][i%3];c.fillRect(R((318-u*46)/2)*2,R((PANO_Y-4+sin(i*2.7)*u*18+u*10)/2)*2,u<.5?6:4,u<.5?6:4)}
 if(n===0&&t)for(let i=0;i<12;i++){const u=(t/640+i/12)%1;c.globalAlpha=k*(1-u);c.fillStyle=i%2?'#7fd6ff':'#3d92e8';c.fillRect(R((640+sin(i*2.2)*34*u)/2)*2,R((PANO_Y+44-sin(u*PI)*30)/2)*2,4,4)}c.globalAlpha=1;
}
/* O que se mexe no cenário mesmo sem ninguém tocar. */
function ambiente(c){
 const t=quieto()?0:S.ms;
 for(const x of LUZES)brilho(c,x,212,74,24,'#ff9a4a',.2+.05*sin(t/130+x)+.04*sin(t/47+x*2));
 if(S.tipo==='canos'){
  // fios de água nas grades, água correndo na canaleta e reflexos nas poças
  for(const [i,x] of [112,272,688,848,-48,1008,-208,1168].entries())for(let k=0;k<3;k++)for(let j=0;j<5;j++){const u=((t/700+j/5+k*.37+i*.2)%1),y=128+u*62;c.globalAlpha=.35+.45*(1-u);c.fillStyle=j%2?'#7fd6ff':'#3d92e8';c.fillRect(x-14+k*14,R(y/2)*2,2,k===1?10:6)}
  for(let k=0;k<V.l/37;k++){const x=((k*37+t*(k%2?.045:.03))%V.l)-V.x;if(Math.abs(x-480)<100)continue;c.globalAlpha=.55;c.fillStyle=k%3?'#3d92e8':'#7fd6ff';c.fillRect(R(x/2)*2,196+(k%4)*2,10+k%3*4,2)}
  POCAS.forEach(([x,y,rx,ry],i)=>{for(let k=0;k<6;k++){const s=sin(t/620+k*1.7+i);c.globalAlpha=max(0,s)*.7;c.fillStyle='#7fd6ff';c.fillRect(R((x-rx+((k*23+i*11)%(rx*2)))/2)*2,R((y-ry+((k*13+i*7)%(ry*2)))/2)*2,8+k%3*4,2)}
   const u=(t/1700+i*.27)%1;if(t&&u<.55){const m=u/.55;c.globalAlpha=(1-m)*.8;c.fillStyle='#e9fdff';for(const [a,b,w] of [[-1,0,2],[1,0,2],[-.5,-1,8],[-.5,1,8]])c.fillRect(R((x+a*m*22)/2)*2,R((y+b*m*8)/2)*2,w,2)}});
 }
 if(S.tipo==='runas'&&t)for(let k=-3;k<12;k++){const x=70+k*103+sin(t/1300+k*2)*26,y=250+((k+9)*67%230)+sin(t/900+k)*16,a=sin(t/520+k*1.9);if(a<0)continue;brilho(c,x+2,y+2,14,10,'#b9f27c',a*.7);c.globalAlpha=a;c.fillStyle='#f4ffc8';c.fillRect(R(x/2)*2,R(y/2)*2,4,4)}
 c.globalAlpha=1;
}
const lugar=(c,l)=>[GRADE[0]+c*CEL[0]+32,GRADE[1]+l*CEL[1]+26],daCasa=k=>lugar(M.colDe(k),M.linDe(k)),noEco=(k,lado)=>lugar(k%M.EC+(lado?5:0),F(k/M.EC));
/* O relógio da sala; na metade do tempo, a porta não se aguenta e comenta. */
function tempo(dt){
 const antes=S.resta;S.resta-=dt;relogio(S.resta);
 const meio=S.tempo0??=antes;if(antes>meio/2&&S.resta<=meio/2){titulo(REGRAS[S.tipo][0],M.um(Math.random,MXRuinasFalas.meio[S.tipo]));S.comenta=5}
 if(S.comenta>0&&(S.comenta-=dt)<=0)titulo(...REGRAS[S.tipo]);
 if(S.resta<=0)perdeu();
}
function mostraRunas(ms){S.travado=true;S.alvos=[];S.toca={i:0,ms};titulo(REGRAS.runas[0],REGRAS.runas[1])}
function acende(i,ms,mal){S.acesa={i,ms,mal,total:ms};if(!mal)solta(RUNAS[i][0],RUNAS[i][1]-70,5,['#ffffff',COR_RUNA[i]],{largo:20,sobe:70});if(mal)som('rupture');else if(typeof Audio!=='undefined')(Audio.nota||(()=>som('select')))(NOTAS[i])}
function tocaPedra(i){
 if(S.travado)return;const p=S.p,r=M.tocaRuna(p,i);acende(i,360,r==='errou');
 if(r==='segue')return;S.travado=true;S.alvos=[];
 if(r==='fim')depois(700,venceu);
 else if(r==='volta'){titulo(REGRAS.runas[0],M.um(Math.random,MXRuinasFalas.volta));depois(1000,()=>mostraRunas(500))}
 else if(p.erros>=M.ERROS)depois(900,perdeu);
 else{titulo(REGRAS.runas[0],M.um(Math.random,MXRuinasFalas.meio.runas));depois(1700,()=>mostraRunas(400))}
}
function arrumaBlocos(){
 const p=S.p;S.solidos=[...p.colunas,...p.blocos].map(k=>{const [x,y]=daCasa(k);return {x,y:y+8,r:32}});S.solidos.push({x:SINETA[0],y:SINETA[1],r:20});
 S.alvos=p.blocos.map((k,i)=>{const [x,y]=daCasa(k);return {x,y:y+8,alto:58,i,fn:h=>empurraPedra(i,h)}});
 S.alvos.push({x:SINETA[0],y:SINETA[1],alto:92,fn:()=>{S.voltam=new Set(p.blocos.flatMap((k,i)=>k===p.inicio[i]?[]:[i]));p.blocos=[...p.inicio];S.desliza.clear();S.volta=300;S.sino=900;solta(SINETA[0],SINETA[1]-60,10,['#ffd65a','#fff3b8'],{largo:26,sobe:80});som('seal');arrumaBlocos();
  // Ninguém fica preso dentro de uma pedra que voltou.
  for(const h of S.herois)if(p.blocos.some(k=>{const [x,y]=daCasa(k);return hypot(x-h.x,(y+8-h.y)*1.35)<34})){h.x=480;h.y=506}}});
}
const rumoPedra=(h,k)=>{const [x,y]=daCasa(k),a=(x-h.x)/CEL[0],b=(y+8-h.y)/CEL[1];return Math.abs(a)>=Math.abs(b)?[sign(a)||1,0]:[0,sign(b)||1]};
function empurraPedra(i,h){
 if(S.travado||S.desliza.has(i))return;const p=S.p,[dx,dy]=rumoPedra(h,p.blocos[i]);
 // O outro herói no caminho segura a pedra.
 const k=M.casa(M.colDe(p.blocos[i])+dx,M.linDe(p.blocos[i])+dy),[x,y]=daCasa(k);
 if(S.herois.some(q=>q!==h&&Math.abs(q.x-x)<36&&Math.abs(q.y-y-8)<30)||!M.empurra(p,i,dx,dy)){som('paw');return}
 S.desliza.set(i,{dx,dy,ms:200});{const [u,v]=daCasa(p.blocos[i]);nuvem(u-dx*70,v+18-dy*34)}som(p.placas.includes(p.blocos[i])?'buy':'hit');arrumaBlocos();
 if(M.blocosProntos(p)){S.alvos=[];S.travado=true;som('ascend');depois(800,venceu)}
}
function setaChao(c,x,y,dx,dy){
 const b=quieto()?0:F(S.ms/200)%2*4;x=R(x+dx*b);y=R(y+dy*b);
 for(const [cor,f] of [['#0a1026',2],['#fbe7a6',0]]){c.fillStyle=cor;for(let i=0;i<5;i++){const m=(5-i)*2+f;dx?c.fillRect(x+dx*i*2-1-(f?1:0),y-m,2+f,m*2):c.fillRect(x-m,y+dy*i*2-1-(f?1:0),m*2,2+f)}}
}
function poeEco(k=0){
 const a=S.herois[0],e=S.eco,v=S.vai,[x,y]=noEco(S.h,0),[u,w]=noEco(S.e,1),[x2,y2]=v?noEco(v.h,0):[x,y],[u2,w2]=v?noEco(v.e,1):[u,w];
 a.x=x+(x2-x)*k;a.y=y+(y2-y)*k+8;e.x=u+(u2-u)*k;e.y=w+(w2-w)*k+8;
}
function mostra(ms,desenrola){if(S.fase!=='puzzle')return;S.mostra=S.mostraTotal=ms;S.desenrola=desenrola;S.travado=true;som('seal','crypt')}
function quebra(c,l){
 const x=LAJE0[0]+c*CEL[0]+32,y=LAJE0[1]+l*CEL[1]+26;S.cacos.push({laje:(c*7+l*5)%4,x,y,t:0});
 for(let i=0;i<7;i++)S.cacos.push({x:x+(Math.random()-.5)*50,y:y+(Math.random()-.5)*30,vx:(Math.random()-.5)*90,vy:-60-Math.random()*70,q:i%3,t:0});
}
/* Uma rodada das estátuas: duas certas abrem a porta, dois erros fecham. */
function rodada(){
 const R0=Math.random,p=S.p=M.estatuas(),f=MXRuinasFalas,nomes=f.nomes;S.olho=[0,0,0];S.travado=false;S.piadas=S.piadas||[[],[],[]];
 falas(p.frases.map((v,i)=>{
  const livres=f.insulto[i].filter(t=>!S.piadas[i].includes(t)),piada=M.um(R0,livres.length?livres:f.insulto[i]);S.piadas[i].push(piada);
  return {nome:nomes[i],piada,frase:M.um(R0,f.frase[v[0]]).replace('{X}',nomes[v[1]])};
 }));
 S.fala=0;S.falaAte=S.ms+1100;
 titulo(REGRAS.estatuas[0],REGRAS.estatuas[1]+(S.certas+S.erros?' Certas: '+S.certas+' de 2. Erros: '+S.erros+' de 2.':''));
 S.alvos=ESTATUAS.map((x,i)=>({x,y:ESTATUA_Y+36,alto:150,fn:()=>responde(i)}));
}
function responde(i){
 const p=S.p,f=MXRuinasFalas,certo=i===p.onde;if(S.travado)return;
 S.travado=true;S.alvos=[];S.fala=i;S.falaAte=S.ms+1200;S.olho=[0,1,2].map(v=>v===p.honesta?2:3);S.fala=-1;
 certo?S.certas++:S.erros++;som(certo?'buy':'rupture');
 falas([0,1,2].map(v=>({nome:f.nomes[v]+(v===p.honesta?' · verdade':' · mentira'),piada:v===i?M.um(Math.random,certo?f.achou:f.nada):'',frase:v===p.onde?'<u>A chave estava aqui.</u>':''})));
 depois(2900,()=>S.certas>=2?venceu():S.erros>=2?perdeu():rodada());
}

/* ── Desenho ── */
function peca(c,nome,x,y,q=0){
 const p=MXRuinasAtlas[nome],f=folha();if(!p||!f.naturalWidth)return;
 const [sx,sy,w,h,ax,ay,n]=p;c.drawImage(f,sx+(q%n)*(w+1),sy,w,h,R(x)-ax*2,R(y)-ay*2,w*2,h*2);
}
const ALTO=30;   // altura em que a luz corre
function feixe(c){
 const t=quieto()?0:S.ms,q=S.cam.pontos.map(([a,b])=>noLuz(a,b)).map(([x,y])=>[x,y-ALTO]);
 q[0][0]=104;const fim=q[q.length-1];fim[0]=max(26-V.x,min(L+V.x-26,fim[0]));if(S.cam.chega)fim[1]=PORTA_Y-66;else if(fim[1]<PORTA_Y)fim[1]=PORTA_Y-8;else fim[1]=min(A+V.y-8,fim[1]);
 for(const [grosso,cor,alfa] of [[14,'#2551b8',.35],[8,'#3d92e8',.6],[4,'#7fd6ff',.9],[2,'#e9fdff',1]]){
  c.fillStyle=cor;c.globalAlpha=alfa;
  for(let i=1;i<q.length;i++){const [a,b]=q[i-1],[u,v]=q[i],m=grosso/2;c.fillRect(R(min(a,u)-m),R(min(b,v)-m),R(Math.abs(u-a)+grosso),R(Math.abs(v-b)+grosso))}
 }
 // reflexo no piso, logo abaixo
 c.fillStyle='#3d92e8';for(let i=1;i<q.length;i++){const [a,b]=q[i-1],[u,v]=q[i];if(b!==v)continue;for(const [m,f] of [[14,.1],[6,.14]]){c.globalAlpha=f;c.fillRect(R(min(a,u)),R(b+ALTO+8-m/2),R(Math.abs(u-a)),m)}}
 c.globalAlpha=1;c.fillStyle='#ffffff';
 // grãos que correm no sentido da luz
 let falta=(t*.16)%46;
 for(let i=1;i<q.length;i++){const [a,b]=q[i-1],[u,v]=q[i],d=hypot(u-a,v-b);let s=falta;for(;s<d;s+=46)c.fillRect(R((a+(u-a)*s/d-1)/2)*2,R((b+(v-b)*s/d-1)/2)*2,4,4);falta=s-d}
 // onde ela morre, faísca
 if(!S.cam.chega)for(let i=0;i<5;i++){const k=(t/420+i/5)%1;c.fillStyle=k<.5?'#7fd6ff':'#2551b8';c.fillRect(R(fim[0]+sin(i*2.4)*k*20),R(fim[1]+Math.cos(i*2.4)*k*14),4,4)}
}
function heroi(c,h){
 const k=h.cai>0?1-h.cai/.85:0;
 c.save();
 if(k){c.globalAlpha=max(0,1-k*1.25);c.translate(R(h.x),R(h.y+k*k*150));const e=1-k*.5;c.scale(e,e);c.translate(-R(h.x),-R(h.y))}
 else{c.fillStyle='#05081880';for(const [m,j] of [[10,-3],[14,-1],[14,1],[10,3]])c.fillRect(R(h.x)-m,R(h.y)+j-1,m*2,2)}
 // Pulinho de quem acabou de pegar o amuleto.
 const u=S.ganho&&S.fase==='ganhando'&&!quieto()?(S.ganho.t-TEMPO.mao)/.34:0,alto=u>0&&u<1?R(sin(u*PI)*8)*2:0;
 MXAnimation.camp(c,h.cls,h.dir==='up'?'up':h.dir==='down'?'down':'side',h.dir==='right',R(h.x),R(h.y)-alto,h.anda,S.ms+h.idx*300,null,undefined,g.MXRoupa?.viva?.(h.cls));
 c.restore();
}
const E_TECLA=['###','#..','##.','#..','###'];
function seta(c,a,h){
 const y=R(a.y-a.alto-46+(quieto()?0:F(S.ms/160)%4<2?0:4)),x=R(a.x);
 for(const [cor,f] of [['#0a1026',2],['#fbe7a6',0]]){c.fillStyle=cor;for(let i=0;i<6;i++){const m=(6-i)*2;c.fillRect(x-m-f,y+i*2-f,m*2+f*2,2+f*2)}}
 // A tecla, para quem joga no teclado.
 if(h.idx&&!h.so||S.toque)return;
 c.fillStyle='#0a1026';c.fillRect(x-11,y-26,22,22);c.fillStyle='#dbe5f0';c.fillRect(x-9,y-24,18,18);c.fillStyle='#8fa6cc';c.fillRect(x-9,y-8,18,2);
 c.fillStyle='#0a1026';E_TECLA.forEach((l,j)=>[...l].forEach((v,i)=>{if(v==='#')c.fillRect(x-3+i*2,y-21+j*2,2,2)}));
}
function desenha(){
 const el=$('rn-canvas'),c=el.getContext('2d'),k=el.width/V.l;c.setTransform(k,0,0,k,V.x*k,V.y*k);c.imageSmoothingEnabled=false;
 const lado=S.fase==='porta'||S.fase==='entrando'||S.fase==='fim';
 const ab=S.abre===undefined?0:min(3,F(S.abre*3.99));
 if(lado){
  fundo(c,'fora');peca(c,'porta',480,322,ab);
  luzDaPorta(c,480,322,ab);
  for(const x of [336,624])peca(c,'braseiro',x,364,quieto()?0:F(S.ms/110+x)%4);
 }else{
  fundo(c,noPremio()?S.tipo==='estatuas'?'cripta':'sala':cenaDe(S.tipo));
  if(CENARIO[S.tipo]&&!noPremio())ambiente(c);
  peca(c,'porta',480,PORTA_Y,S.resolvido&&S.fase==='venceu'?ab:0);if(S.fase==='venceu')luzDaPorta(c,480,PORTA_Y,ab);
  if(S.fase==='puzzle'||S.fase==='venceu'||S.fase==='perdeu')CENAS[S.tipo].chao(c);
 }
 const l=[];
 for(const x of lado?[]:S.tipo==='lajes'&&!noPremio()?[60,900,-128,1088]:LUZES)l.push({y:200,fn:()=>peca(c,'vela',x,206,quieto()?0:F(S.ms/120+x)%4)});
 if(!lado&&!noPremio()&&S.p)CENAS[S.tipo].ents(c,l);
 if(noPremio())for(let i=0;i<2;i++){const x=ALTARES[i],a=S.oferta[i],o=S.ganho,seu=o&&(o.a||null)===(a||null),foi=!!o;
  l.push({y:306,fn:()=>{
   if(!foi||seu&&o.t<TEMPO.sai){c.fillStyle='#9fd4ff';for(const [m,f] of [[34,.07],[24,.09],[12,.12]]){c.globalAlpha=f*(quieto()?1:.85+.15*sin(S.ms/600+i));c.fillRect(x-m,-V.y,m*2,234+V.y)}c.globalAlpha=1}
   peca(c,'altar',x,310);
   if(foi){if(!seu&&o.t<1.1){if(a)MXAmuletos.desfaz(c,a.id,x,226,o.t/1.1);else{c.globalAlpha=max(0,1-o.t/.5);VigilIcons.paint(c,'coin',x-36,140+R(o.t*30)*2,3);c.globalAlpha=1}}return}
   const b=quieto()?0:R(sin(S.ms/420+i*2)*2)*2;c.fillStyle='#7fd6ff';for(let n=0;n<6;n++){const u=(S.ms/1500+n/6+i*.1)%1;c.globalAlpha=1-u;c.fillRect(R(x+sin(n*2.3)*22),R(240-u*80),4,4)}c.globalAlpha=1;if(!a||!MXAmuletos.pinta(c,a.id,x,226+b))VigilIcons.paint(c,a?a.icone:'coin',x-36,140+b,3)}})}
 if(S.fase==='ganhando')desenhaGanho(c,l);
 // clarão em cada vidro que a luz toca
 if(S.tipo==='espelhos'&&S.cam&&!lado&&!noPremio())for(const e of S.p.espelhos)if(S.cam.pontos.some(p=>p[0]===e.c&&p[1]===e.l)){const [x,y]=noLuz(e.c,e.l);l.push({y:y+9,fn:()=>peca(c,'clarao',x,y-ALTO,quieto()?1:F(S.ms/120+e.c)%3)})}
 for(const h of S.herois)l.push({y:h.y,fn:()=>heroi(c,h)});
 for(const o of l.sort((a,b)=>a.y-b.y))o.fn();
 for(const o of S.cacos){c.globalAlpha=max(0,1-o.t*1.4);if(o.vx===undefined)peca(c,'laje',o.x,o.y+o.t*o.t*220,o.laje);else peca(c,'estilhaco',o.x+o.vx*o.t,o.y+o.vy*o.t+o.t*o.t*330,o.q)}c.globalAlpha=1;
 for(const o of S.nuvens)peca(c,'po',o.x,o.y+4,min(7,F(o.t/.05)));
 for(const o of S.faiscas){const u=o.t/o.dura;c.globalAlpha=min(1,(1-u)*2);c.fillStyle=o.cor;if(o.papel){const w=[6,4,2,4][F(o.t*9+o.x)&3];c.fillRect(R(o.x/2)*2,R(o.y/2)*2,w,4)}else{const m=u<.6?4:2;c.fillRect(R(o.x/2)*2,R(o.y/2)*2,m,m)}}c.globalAlpha=1;
 if(S.fase==='puzzle'&&!S.travado){const vistos=new Set();for(const h of S.herois){const a=h.cai?null:alvoDe(h);if(a&&!vistos.has(a)){vistos.add(a);seta(c,a,h)}}}
 if(!lado&&S.tipo==='espelhos'||noPremio()&&S.tipo!=='estatuas'){c.globalAlpha=quieto()?.9:.8+.2*sin(S.ms/1300);peca(c,'raios',0,0);c.globalAlpha=1}
 // poeira do véu
 const po=!lado&&PO[S.tipo]||['#8fc8f5'];for(const [i,o] of S.poeira.entries()){c.fillStyle=!lado&&S.tipo==='eco'&&o.x>480?'#c9a8ff':po[i%po.length];c.globalAlpha=.12+.3*(sin(o.s+S.ms/900)*.5+.5);c.fillRect(R(o.x/2)*2,R(o.y/2)*2,2,2)}c.globalAlpha=1;
 if(S.escuro>.01){c.globalAlpha=S.escuro;c.fillStyle='#050818';c.fillRect(-V.x,-V.y,V.l,V.a);c.globalAlpha=1}
}
function fundo(c,nome){
 const f=cena(nome);if(f.naturalWidth)c.drawImage(f,-SOBRA[0],-SOBRA[1],f.naturalWidth*2,f.naturalHeight*2);
 if(penumbra)c.drawImage(penumbra,-V.x,-V.y,V.l,V.a);
}
/* A luz de dentro cai no chão da frente, em faixas de pixel. */
function luzDaPorta(c,x,y,ab){if(!ab)return;c.fillStyle='#7fd6ff';for(let i=0;i<9;i++){c.globalAlpha=.2*(1-i/9)*ab/3;const m=(20+i*7)*ab/3;c.fillRect(R(x-m),y+i*8,R(m*2),8)}c.globalAlpha=1}

/* ── Relógio ── */
let antes=0;
function laco(t){
 if(!S)return;quadro=requestAnimationFrame(laco);
 if(state!=='ruinas'){limpa();return}
 if(g.VigilLayout?.activityBlocked()){
  antes=0;
  S.teclas={};
  S.ponteiro=null;
  return;
 }
 const dt=antes?min(.05,(t-antes)/1000):0;antes=t;passo(dt);if(S)desenha();
}
function passo(dt){
 S.ms+=dt*1000;S.dtms=dt*1000;
 if(S.abre!==undefined&&(S.fase==='entrando'||S.fase==='venceu'))S.abre=min(1,S.abre+dt*1.7);
 S.escuro+=(sign(S.alvoEscuro-S.escuro))*min(Math.abs(S.alvoEscuro-S.escuro),dt*3.6);
 if(S.falaAte&&S.fala>=0&&S.ms>S.falaAte){S.fala=S.fala<2?S.fala+1:-1;S.falaAte=S.ms+1100}
 if(S.ponteiro){const h=S.herois[0];if(h&&S.fase==='puzzle'&&!S.ponteiro.alvo&&S.ms-S.ponteiro.desde>140&&!(h.destino&&hypot(h.destino.x-S.ponteiro.x,h.destino.y-S.ponteiro.y)<10))h.destino={x:S.ponteiro.x,y:S.ponteiro.y}}
 for(const h of S.herois)andaHeroi(h,dt);
 if(S.fase==='puzzle')CENAS[S.tipo].passo(dt);
 if(!S)return;
 for(const o of S.cacos)o.t+=dt;S.cacos=S.cacos.filter(o=>o.t<.75);
 for(const o of S.nuvens)o.t+=dt;S.nuvens=S.nuvens.filter(o=>o.t<.4);
 for(const o of S.faiscas){o.t+=dt;o.vy+=o.g*dt;o.x+=(o.vx+(o.papel?sin(o.t*5+o.vx)*40:0))*dt;o.y+=o.vy*dt;if(o.papel)o.vy=min(o.vy,130)}S.faiscas=S.faiscas.filter(o=>o.t<o.dura&&o.y<A+V.y+8);
 if(S.fase==='venceu'&&S.abre>.4&&Math.random()<dt*40)solta(480,150,1,['#7fd6ff','#e9fdff','#ffd65a'],{largo:60,sobe:60});
 if(!quieto())for(const o of S.poeira){o.y-=o.v*9*dt;o.x+=sin(S.ms/1400+o.s)*7*dt;if(o.y<-V.y){o.y=A+V.y;o.x=Math.random()*V.l-V.x}}
 if(S.fase==='ganhando')passoGanho(dt);
 if(S?.fila){S.fila.ms-=dt*1000;if(S.fila.ms<=0){const f=S.fila.fn;S.fila=null;f()}}
}

/* ── Entrada ── */
/* Enche a tela: numa janela larga aparece mais sala dos lados; numa alta, mais teto e mais chão. */
function medir(){
 const el=$('rn-canvas'),b=$('ruinas-screen').getBoundingClientRect(),w=b.width||L,h=b.height||A,par=v=>R(v/4)*4;
 const l=par(max(L,min(L+SOBRA[0]*2,A*w/h))),a=par(max(A,min(A+SOBRA[1]*2,L*h/w))),s=min(w/l,h/a),k=max(1,min(3,R(s*(g.devicePixelRatio||1))));
 V={x:(l-L)/2,y:(a-A)/2,l,a};
 if(el.width!==l*k||el.height!==a*k){el.width=l*k;el.height=a*k;fazPenumbra()}
 // O arredondamento para múltiplos de 4 deixaria um fio de fundo: a tela encosta na beirada.
 const lw=Math.abs(l*s-w)<8?w:l*s,ah=Math.abs(a*s-h)<8?h:a*s,sx=lw/l,sy=ah/a,x=(w-lw)/2,y=(h-ah)/2;
 Object.assign(el.style,{left:x+'px',top:y+'px',width:lw+'px',height:ah+'px'});
 Object.assign($('rn-falas').style,{left:x+V.x*sx+'px',top:y+V.y*sy+'px',width:L*sx+'px',height:A*sy+'px'});
 if(S?.ganho)S.ganho.alvo=null;
}
/* As beiradas escurecem em dois degraus, na trama de pontos do resto da arte. */
const TRAMA=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function fazPenumbra(){
 const w=V.l/2,h=V.a/2;penumbra=document.createElement('canvas');penumbra.width=w;penumbra.height=h;
 const q=penumbra.getContext('2d'),d=q.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const t=(TRAMA[(y&3)*4+(x&3)]+.5)/16-.5,m=max(Math.abs(x-w/2)/(w/2),(y-h/2)/(h/2)*.94),i=(y*w+x)*4,f=m+t*.06>.97?144:m+t*.08>.87?76:0;
  if(f){d.data[i]=4;d.data[i+1]=6;d.data[i+2]=20;d.data[i+3]=f}
 }
 q.putImageData(d,0,0);
}
function ponto(e){const b=$('rn-canvas').getBoundingClientRect();return [(e.clientX-b.left)/b.width*V.l-V.x,(e.clientY-b.top)/b.height*V.a-V.y]}
function toca(e){
 if(g.VigilLayout?.activityBlocked())return;
 if(S?.fase==='ganhando'&&S.ganho.t>.6){pula();return}
 if(!S||S.fase!=='puzzle'||e.button>0)return;
 const [x,y]=ponto(e);let alvo=null,d=46;const aperto=S.tipo==='blocos';
 for(const a of S.alvos||[]){
  // Nas pedras de empurrar, o piso ao lado precisa continuar tocável.
  if(aperto&&a.i!==undefined){if(Math.abs(a.x-x)<33&&y>a.y-38&&y<a.y+10){alvo=a;break}continue}
  const k=hypot(a.x-x,max(0,Math.abs(a.y-a.alto/2-y)-a.alto/2));if(k<d){d=k;alvo=a}}
 if(alvo?.i!==undefined&&S.tipo==='blocos'){
  // Vai até o lado da pedra que já está virado para o herói, e dali empurra.
  const [u,v]=rumoPedra(S.herois[0],S.p.blocos[alvo.i]);S.ponteiro={x,y,alvo,desde:S.ms};S.herois[0].destino={x:alvo.x-u*46,y:alvo.y-v*34,alvo,perto:14};e.preventDefault();return;
 }
 S.toque=e.pointerType==='touch';S.ponteiro={x,y,alvo,desde:S.ms};S.herois[0].destino=alvo?{x:alvo.x,y:alvo.y+(alvo.alto>60?0:4),alvo}:{x,y};e.preventDefault();
}
if(typeof document!=='undefined'&&document.getElementById?.('ruinas-screen')?.addEventListener){
 const tela=$('ruinas-screen');
 tela.querySelector('.rn-palco').addEventListener('pointerdown',toca);
 addEventListener('pointermove',e=>{if(S?.ponteiro&&!S.ponteiro.alvo)[S.ponteiro.x,S.ponteiro.y]=ponto(e)});
 for(const n of ['pointerup','pointercancel'])addEventListener(n,()=>{if(S)S.ponteiro=null});
 $('rn-desistir').onclick=e=>{if(e.detail<=1&&S?.fase==='puzzle'){S.fila=null;perdeu()}};
 addEventListener('resize',()=>{if(S)medir()});
 addEventListener('blur',()=>{if(S)S.teclas={}});
 const nome=k=>k.length===1?k.toLowerCase():k;
 addEventListener('keyup',e=>{if(S){S.teclas[nome(e.key)]=false;S.teclas[e.key]=false}},true);
 addEventListener('keydown',e=>{
  if(!S||state!=='ruinas')return;
  // Nada daqui chega aos atalhos da luta (mochila, pausa, dash).
  if(!/^F\d/.test(e.key))e.stopPropagation();
  if(g.VigilLayout?.activityBlocked())return;
  const k=nome(e.key),setas=k.startsWith('Arrow');
  if(S.fase==='ganhando'){if(!e.repeat&&S.ganho.t>.6&&(k==='Enter'||k===' '||k==='e')){e.preventDefault();pula()}return}
  if(S.fase!=='puzzle'){
   // Nos botões: setas passam, 1 e 2 escolhem.
   const l=[...$('rn-botoes').querySelectorAll('button')];if(!l.length||e.repeat)return;
   if(l[+k-1]){e.preventDefault();l[+k-1].click();return}
   const lado={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!lado)return;
   e.preventDefault();const i=l.indexOf(document.activeElement);l[i<0?(lado>0?0:l.length-1):(i+lado+l.length)%l.length].focus();return;
  }
  S.toque=false;S.teclas[k]=true;S.teclas[e.key]=true;if(setas||k===' ')e.preventDefault();
  if(e.repeat||document.activeElement?.id==='rn-desistir'&&(k==='Enter'||k===' '))return;
  const dupla=S.herois.length>1;
  if(k==='e'||k===' ')mexe(S.herois[0]);
  else if(k==='Enter'){e.preventDefault();mexe(S.herois[dupla?1:0])}
 },true);
}
g.MXRuinas={tenta,cabe,novaPartida,abrir,limpa,fechar,CENAS,ESTATUAS,get cena(){return S},get garantida(){return garantida},get abertas(){return abertas}};
})(globalThis);
