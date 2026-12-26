/* Ruínas do Véu: a porta que aparece entre duas ondas e a sala de puzzle atrás dela.
   Fases: porta → puzzle → prêmio → volta. A sala tem 960×540 e a arte vem de assets/ruinas/sala.png.
   A lógica dos puzzles mora em puzzles.js; os amuletos, em amuletos.js.

   Andar: WASD ou setas; na dupla, setas são do segundo jogador. E, Espaço ou Enter mexem na peça mais
   perto. No toque e no mouse, basta tocar na peça ou no chão. */
(function(g){
'use strict';
const {hypot,min,max,floor:F,round:R,sin,sign,PI}=Math;
const M=g.MXPuzzles,L=960,A=540,VEL=235,CHANCE_EXTRA=.08,MOEDAS=25;
const CEL=[64,52],LUZ0=[128,212],LAJE0=[192,216],BORDA=[216,478],ESTATUAS=[178,480,782],ESTATUA_Y=432,PORTA_Y=186;
const $=id=>document.getElementById(id);
const quieto=()=>g.MXWorld?.cfg?.motion||document.body.classList.contains('rv-still');
const som=(k,a)=>{if(typeof Audio!=='undefined')Audio.reforged?.(k,a)};
let S=null,quadro=0,garantida=0,abertas=0,ultimo='';
let img=null;
const folha=()=>{if(!img){img=new Image();img.src='assets/ruinas/sala.png'}return img};

/* ── Quando a porta aparece ── */
function novaPartida(){garantida=2+F(Math.random()*3);abertas=0;limpa()}
/* Uma porta certa por partida, cedo; depois dela, uma segunda é rara. Nunca antes de chefe ou capítulo. */
function cabe(onda){return !bossRushMode&&!g.MXTreino?.ativo&&onda>0&&onda%5!==0&&onda<30}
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
 S={seguir,fase:'porta',t:0,ms:0,poeira:[],cacos:[],teclas:{},tipo:tipo||sorteia(),ponteiro:null,toque:!!g.matchMedia?.('(pointer:coarse)').matches,escuro:1,alvoEscuro:0,
  herois:lista.map((p,i)=>({pl:p,cls:p.classId,idx:p.idx||0,so:lista.length===1,x:lista.length>1?390+i*180:396,y:438,dir:lista.length>1&&i?'left':'right',anda:false,cai:0,destino:null}))};
 for(let i=0;i<34;i++)S.poeira.push({x:Math.random()*L,y:Math.random()*A,v:.4+Math.random(),s:Math.random()*9});
 folha();medir();
 titulo('Porta antiga',M.um(Math.random,MXRuinasFalas.porta));
 botoes([{nome:'Entrar',sub:'Um puzzle. Quem resolve leva um amuleto',icone:'am_olho',fn:entrar},{nome:'Seguir caminho',sub:'A porta vai comentar',icone:'arrow',fn:recusar}]);
 som('seal','crypt');antes=0;quadro=requestAnimationFrame(laco);
}
/* Nunca o mesmo puzzle duas vezes seguidas. */
function sorteia(){const t=M.um(Math.random,['espelhos','lajes','estatuas'].filter(v=>v!==ultimo));ultimo=t;return t}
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
};
function comecaPuzzle(){
 S.fase='puzzle';S.abre=0;S.resolvido=false;titulo(...REGRAS[S.tipo]);desistir(true);
 S.herois.forEach((h,i)=>{Object.assign(h,{roteiro:null,x:480+(S.herois.length>1?(i?44:-44):0),y:504,dir:'up',destino:null,anda:false})});
 CENAS[S.tipo].comeca();document.activeElement?.blur?.();
}
/* Na dupla, cada um passa pela porta do seu lado. */
function passoAoLado(h){return S.herois.length>1?(h===S.herois[0]?-20:20):0}
function venceu(){
 if(S.fase!=='puzzle')return;
 S.fase='venceu';S.resolvido=true;desistir(false);relogio(null);falas(null);S.abre=0;som('level');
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
function escolhe(a){
 if(S.fase!=='premio')return;
 S.fase='levou';S.levou=a;som('buy');
 if(!a){
  totalCoins+=MOEDAS;g.RunStats?.recordCoins({playerIndex:0,amount:MOEDAS});titulo('Saco de moedas','O dinheiro não traz poder. Mas compra.');
 }else{
  const r=MXAmuletos.ganha(a.id);
  titulo(a.nome,r.usa?'Já está valendo. Troque quando quiser na Mochila do acampamento.':'Foi para a coleção. Os três espaços estão cheios: troque na Mochila do acampamento.');
 }
 botoes([{nome:'Voltar para a luta',sub:'A horda sentiu saudade',icone:'espada',fn:fechar}]);
 $('rn-botoes').querySelector('button')?.focus({preventScroll:true});
}
function fechar(){
 const seguir=S?.seguir;limpa();hideAllScreens();
 if(state!=='ruinas')return;
 state='endwave';seguir?.();
}
function limpa(){cancelAnimationFrame(quadro);quadro=0;if(S){S=null;botoes([]);falas(null);relogio(null);desistir(false)}}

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
   if(q.alvo&&d<56){h.destino=null;q.alvo.fn(h)}
   else if(d<6||(q.preso=(q.preso||0)+dt)>5)h.destino=null;
   else{dx=(q.x-h.x)/d;dy=(q.y-h.y)/d}
  }
 }
 const v=VEL*(S.fase==='puzzle'?1:.72);
 h.anda=!!(dx||dy);h.x+=dx*v*dt;h.y+=dy*v*dt;
 if(h.anda)h.dir=Math.abs(dx)>=Math.abs(dy)*.9?(dx<0?'left':'right'):dy<0?'up':'down';
 if(S.fase==='puzzle'){
  for(const o of S.solidos||[]){const a=h.x-o.x,b=(h.y-o.y)*1.35,d=hypot(a,b);if(d<o.r){const n=d||1,lado=h.destino&&Math.abs(a)<3?(o.x<480?1:-1):0;h.x+=(a/n*(o.r-d))+lado*2;h.y+=b/n*(o.r-d)/1.35}}
  h.x=max(44,min(L-44,h.x));h.y=max(PORTA_Y+18,min(A-20,h.y));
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
};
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
 q[0][0]=104;const fim=q[q.length-1];fim[0]=max(26,min(L-26,fim[0]));if(S.cam.chega)fim[1]=PORTA_Y-66;else if(fim[1]<PORTA_Y)fim[1]=PORTA_Y-8;else fim[1]=min(A-8,fim[1]);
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
 MXAnimation.camp(c,h.cls,h.dir==='up'?'up':h.dir==='down'?'down':'side',h.dir==='right',R(h.x),R(h.y),h.anda,S.ms+h.idx*300,null,undefined,g.MXRoupa?.viva?.(h.cls));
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
 const el=$('rn-canvas'),c=el.getContext('2d'),k=el.width/L;c.setTransform(k,0,0,k,0,0);c.imageSmoothingEnabled=false;
 const lado=S.fase==='porta'||S.fase==='entrando'||S.fase==='fim';
 const ab=S.abre===undefined?0:min(3,F(S.abre*3.99));
 if(lado){
  peca(c,'fora',0,0);peca(c,'porta',480,322,ab);
  luzDaPorta(c,480,322,ab);
  for(const x of [336,624])peca(c,'braseiro',x,364,quieto()?0:F(S.ms/110+x)%4);
 }else{
  peca(c,S.tipo==='lajes'&&S.fase!=='premio'&&S.fase!=='levou'?'abismo':S.tipo==='estatuas'?'cripta':'sala',0,0);
  peca(c,'porta',480,PORTA_Y,S.resolvido&&S.fase==='venceu'?ab:0);if(S.fase==='venceu')luzDaPorta(c,480,PORTA_Y,ab);
  if(S.fase==='puzzle'||S.fase==='venceu'||S.fase==='perdeu')CENAS[S.tipo].chao(c);
 }
 const l=[];
 for(const x of lado?[]:S.tipo==='lajes'&&S.fase!=='premio'&&S.fase!=='levou'?[60,900]:[60,350,610,900])l.push({y:200,fn:()=>peca(c,'vela',x,206,quieto()?0:F(S.ms/120+x)%4)});
 if(!lado&&S.fase!=='premio'&&S.fase!=='levou'&&S.p)CENAS[S.tipo].ents(c,l);
 if(S.fase==='premio'||S.fase==='levou')for(let i=0;i<2;i++){const x=i?688:272,a=S.oferta[i],foi=S.fase==='levou'&&(S.levou||null)!==(a||null);
  l.push({y:306,fn:()=>{
   if(!foi){c.fillStyle='#9fd4ff';for(const [m,f] of [[34,.07],[24,.09],[12,.12]]){c.globalAlpha=f*(quieto()?1:.85+.15*sin(S.ms/600+i));c.fillRect(x-m,0,m*2,234)}c.globalAlpha=1}
   peca(c,'altar',x,310);if(foi)return;const b=quieto()?0:R(sin(S.ms/420+i*2)*2)*2;c.fillStyle='#7fd6ff';for(let n=0;n<6;n++){const u=(S.ms/1500+n/6+i*.1)%1;c.globalAlpha=1-u;c.fillRect(R(x+sin(n*2.3)*22),R(240-u*80),4,4)}c.globalAlpha=1;if(!a||!MXAmuletos.pinta(c,a.id,x,226+b))VigilIcons.paint(c,a?a.icone:'coin',x-36,140+b,3)}})}
 // clarão em cada vidro que a luz toca
 if(S.tipo==='espelhos'&&S.cam&&!lado&&S.fase!=='premio'&&S.fase!=='levou')for(const e of S.p.espelhos)if(S.cam.pontos.some(p=>p[0]===e.c&&p[1]===e.l)){const [x,y]=noLuz(e.c,e.l);l.push({y:y+9,fn:()=>peca(c,'clarao',x,y-ALTO,quieto()?1:F(S.ms/120+e.c)%3)})}
 for(const h of S.herois)l.push({y:h.y,fn:()=>heroi(c,h)});
 for(const o of l.sort((a,b)=>a.y-b.y))o.fn();
 for(const o of S.cacos){c.globalAlpha=max(0,1-o.t*1.4);if(o.vx===undefined)peca(c,'laje',o.x,o.y+o.t*o.t*220,o.laje);else peca(c,'estilhaco',o.x+o.vx*o.t,o.y+o.vy*o.t+o.t*o.t*330,o.q)}c.globalAlpha=1;
 if(S.fase==='puzzle'&&!S.travado){const vistos=new Set();for(const h of S.herois){const a=h.cai?null:alvoDe(h);if(a&&!vistos.has(a)){vistos.add(a);seta(c,a,h)}}}
 if(!lado&&S.tipo==='espelhos'||S.fase==='premio'||S.fase==='levou'){c.globalAlpha=quieto()?.9:.8+.2*sin(S.ms/1300);peca(c,'raios',0,0);c.globalAlpha=1}
 // poeira do véu
 c.fillStyle='#8fc8f5';for(const o of S.poeira){c.globalAlpha=.12+.3*(sin(o.s+S.ms/900)*.5+.5);c.fillRect(R(o.x/2)*2,R(o.y/2)*2,2,2)}c.globalAlpha=1;
 if(S.escuro>.01){c.globalAlpha=S.escuro;c.fillStyle='#050818';c.fillRect(0,0,L,A);c.globalAlpha=1}
}
/* A luz de dentro cai no chão da frente, em faixas de pixel. */
function luzDaPorta(c,x,y,ab){if(!ab)return;c.fillStyle='#7fd6ff';for(let i=0;i<9;i++){c.globalAlpha=.2*(1-i/9)*ab/3;const m=(20+i*7)*ab/3;c.fillRect(R(x-m),y+i*8,R(m*2),8)}c.globalAlpha=1}

/* ── Relógio ── */
let antes=0;
function laco(t){
 if(!S)return;quadro=requestAnimationFrame(laco);
 if(state!=='ruinas'){limpa();return}
 const dt=antes?min(.05,(t-antes)/1000):0;antes=t;passo(dt);if(S)desenha();
}
function passo(dt){
 S.ms+=dt*1000;S.dtms=dt*1000;
 if(S.abre!==undefined&&(S.fase==='entrando'||S.fase==='venceu'))S.abre=min(1,S.abre+dt*1.7);
 S.escuro+=(sign(S.alvoEscuro-S.escuro))*min(Math.abs(S.alvoEscuro-S.escuro),dt*3.6);
 if(S.falaAte&&S.fala>=0&&S.ms>S.falaAte){S.fala=S.fala<2?S.fala+1:-1;S.falaAte=S.ms+1100}
 if(S.ponteiro){const h=S.herois[0];if(h&&S.fase==='puzzle'&&!S.ponteiro.alvo&&S.ms-S.ponteiro.desde>140)h.destino={x:S.ponteiro.x,y:S.ponteiro.y}}
 for(const h of S.herois)andaHeroi(h,dt);
 if(S.fase==='puzzle')CENAS[S.tipo].passo(dt);
 if(!S)return;
 for(const o of S.cacos)o.t+=dt;S.cacos=S.cacos.filter(o=>o.t<.75);
 if(!quieto())for(const o of S.poeira){o.y-=o.v*9*dt;o.x+=sin(S.ms/1400+o.s)*7*dt;if(o.y<0){o.y=A;o.x=Math.random()*L}}
 if(S.fila){S.fila.ms-=dt*1000;if(S.fila.ms<=0){const f=S.fila.fn;S.fila=null;f()}}
}

/* ── Entrada ── */
function medir(){
 const el=$('rn-canvas'),w=el.getBoundingClientRect().width||L,k=max(1,min(3,R(w*(g.devicePixelRatio||1)/L)));
 if(el.width!==L*k){el.width=L*k;el.height=A*k}
}
function ponto(e){const b=$('rn-canvas').getBoundingClientRect();return [(e.clientX-b.left)/b.width*L,(e.clientY-b.top)/b.height*A]}
function toca(e){
 if(!S||S.fase!=='puzzle'||e.button>0)return;
 const [x,y]=ponto(e);let alvo=null,d=46;
 for(const a of S.alvos||[]){const k=hypot(a.x-x,max(0,Math.abs(a.y-a.alto/2-y)-a.alto/2));if(k<d){d=k;alvo=a}}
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
  const k=nome(e.key),setas=k.startsWith('Arrow');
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
