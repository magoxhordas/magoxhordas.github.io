/* A mini luta do Peixe Celestial. Quem fisga o lendário não pega um peixe, arruma uma briga: ele sai
   da água do tamanho de um barco e luta com três golpes. Tudo num botão só (Espaço ou toque):
     SALTO   ele pula com a boca aberta: rebata com a vara na hora certa.
     JATO    estrelas correm pelo píer: pule por cima.
     PUXÃO   ele mergulha com a linha: segure e solte para manter a tensão na faixa azul.
   O herói aguenta três erros; o peixe, cinco derrotas. A pescaria (fishing-minigame.js) chama comeca(). */
(function(g){
'use strict';
const {round:R,floor:F,sin,cos,PI,min,max,abs,random}=Math;
const LARG=136,ALT=96,FOLEGO=5,LINHA=3;
const FAIXA=[.42,.76];                          // tensão boa no puxão
const sorteia=l=>l[F(random()*l.length)];
const quieto=()=>!!g.MXWorld?.cfg?.motion;

/* ═══ Falas ═══ O peixe é nobre, velho e se acha. */
const HEROI={mage:'Mago',warrior:'Guerreiro',archer:'Arqueiro',viking:'Vic',necromancer:'Necromante'};
const CHEGADA=[
 'Quem ousa me fisgar com MINHOCA? Eu janto constelação, seu mal-educado.',
 'Oitocentos anos nesta água e me aparece ISSO na ponta da linha.',
 'Olhe só. A isca veio com chapéu e tudo.',
 'Eu coleciono anzóis. E pescadores. Os anzóis reclamam menos.'];
const RESPOSTA={
 mage:['Tecnicamente você é um vertebrado de sangue frio. E de cabeça quente.','Li três livros sobre você. Dois eram de receita.'],
 warrior:['Você é um peixe. Eu tenho uma vara. Isso está no manual.','Disseram para eu pescar o jantar. Você é o jantar. Não é pessoal.'],
 archer:['Se respingar na minha franja, eu te sirvo com batata.','Nossa, que bigode horroroso. Combina com o resto.'],
 viking:['MINHA AVÓ COMIA DOIS DE VOCÊ NO CAFÉ! E PEDIA PÃO!','VOU TE FRITAR COM COROA E TUDO!'],
 necromancer:['Boa noite. O senhor prefere caixão ou travessa?','Trouxe a ficha. Causa da morte: limão.']};
const APANHOU=['Ai! No bigode NÃO!','Isso foi sorte. Sorte de pobre.','Minha coroa! Você amassou a minha coroa!','Meu primo é uma baleia, sabia? Ele vai saber disso.','Parou! Parou! Deixa eu ajeitar o monóculo.'];
const BATEU=['Tapa de nadadeira! De graça!','Chora, isca!','Eu já vi alga lutar melhor que você.','Quer ajuda para cair ou você se vira?'];
const FUGIU=['"Volte quando crescer", disse o peixe. E levou a sua isca. E a sua dignidade.','O Peixe Celestial foi embora rindo. Peixe rindo faz bolha. Muita bolha.','"Diga à Iara que a minhoca estava seca", disse ele, e afundou.','Você perdeu para um peixe de monóculo. A vila inteira já sabe.'];
const GANHOU='"Está bem, está bem! Mas me sirvam com guardanapo de pano."';

let J=null;                                     // a luta de agora
const folha=()=>{const i=folha.img??=Object.assign(new Image(),{src:'assets/camp/peixe-celestial.png'});return i.complete&&i.naturalWidth?i:null};

function comeca(trip,aoVencer,aoPerder){
 const s=_fishSceneState;
 folha();
 J={trip,aoVencer,aoPerder,folego:FOLEGO,linha:LINHA,fase:'chega',t:0,golpe:'',ultimo:'',pulo:0,vy:0,vara:0,aperta:false,x:1.2,fundo:1,giro:0,quadro:0,
  tranco:0,dor:0,bolas:[],gotas:[],tensao:.5,firme:0,vento:0,total:0,classe:selectedClass.p1||'mage',feito:false};
 trip.phase='duelo';s.phase='duelo';s.bobberActive=false;s.camShake=.8;s.pulo=0;s.rodAngle=-.6;
 fala('peixe',sorteia(CHEGADA));
 const tb=document.getElementById('fish-touch-btn');
 const kd=e=>{if(e.code!=='Space'&&e.code!=='ArrowUp'&&e.key?.toLowerCase()!=='w')return;e.preventDefault();if(!e.repeat)aperta()},ku=e=>{if(e.code==='Space'||e.code==='ArrowUp'||e.key?.toLowerCase()==='w')solta()};
 document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);window.addEventListener('blur',solta);
 const cena=document.getElementById('fish-scene-canvas');
 for(const el of [tb,cena]){el.onclick=null;el.onpointerdown=e=>{try{el.setPointerCapture(e.pointerId)}catch(_){}aperta()};el.onpointerup=el.onpointercancel=solta}
 trip.off=()=>{
  document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku);window.removeEventListener('blur',solta);
  for(const el of [tb,cena])el.onpointerdown=el.onpointerup=el.onpointercancel=null;
  tb.classList.remove('apertado');s.pulo=s.tranco=0;J=null;
 };
 _setFishPhase('duelo');Audio.reforged('level');painel(true);
}
const fala=(quem,texto)=>_setFishStatus('<span class="fp-fala '+quem+'"><b>'+(quem==='peixe'?'Peixe Celestial':HEROI[J.classe]||'Você')+'</b> '+texto+'</span>');

/* ═══ Botão ═══ */
const PRONTO={salto:'Rebater!',jato:'Pular!',puxao:'Segure e solte'};
function aperta(){
 if(!J||J.feito||g.VigilLayout?.activityBlocked())return;
 J.aperta=true;
 if(J.golpe==='puxao')return;
 if(J.golpe==='jato'||!J.golpe){if(J.pulo<=0){J.vy=390;J.pulo=.01;Audio.reforged('select')}return}
 // Rebater cansa o braço: quem fica apertando sem parar erra a hora.
 if(J.vara<=0){J.vara=.52;if(J.fase==='voa'&&J.k>.52&&J.k<.94)acertou()}
}
function solta(){if(J)J.aperta=false}
function tremor(n){if(!quieto())_fishSceneState.camShake=n}
function respinga(x,y,n){for(let i=0;i<n;i++)J.gotas.push({x,y,vx:(random()-.5)*330,vy:-120-random()*300,v:.5+random()*.5,c:sorteia(['#8fd0ee','#d6f5ff','#ffffff'])})}
function acertou(){
 J.folego--;J.dor=.75;J.fase='cai';J.t=0;J.de={...J.p};tremor(.7);Audio.reforged('bless');
 for(let i=0;i<14;i++)J.gotas.push({x:J.p.x-20,y:J.p.y,vx:(random()-.3)*380,vy:-60-random()*320,v:.7,c:sorteia(['#f5c95a','#ffe493','#ffffff'])});
 fala('peixe',J.folego?sorteia(APANHOU):GANHOU);painel();
}
function apanhou(){
 J.linha--;tremor(1);Audio.reforged('hit');J.tranco=.5;
 if(J.linha>0)fala('peixe',sorteia(BATEU));painel();
}
function proximo(){
 if(J.folego<=0||J.linha<=0){J.fase='fim';J.t=0;J.golpe='';return}
 const l=['salto','salto','jato','puxao'].filter(x=>x!==J.ultimo||x==='salto'&&random()<.25);
 J.golpe=J.ultimo=sorteia(l);J.fase='avisa';J.t=0;J.bolas=[];J.tiros=J.golpe==='jato'?2+min(2,FOLEGO-J.folego):0;J.tensao=.5;J.firme=0;J.vento=0;J.ritmo=1-.07*(FOLEGO-J.folego);painel();
}

/* ═══ Andamento ═══ tudo em segundos; C traz as medidas da cena. */
function passo(dt,C){
 J.t+=dt;J.total+=dt;J.vara=max(0,J.vara-dt);J.dor=max(0,J.dor-dt);J.tranco=max(0,J.tranco-dt);
 if(J.pulo>0){J.vy-=1180*dt;J.pulo=max(0,J.pulo+J.vy*dt)}
 _fishSceneState.pulo=J.pulo;_fishSceneState.tranco=J.tranco;
 for(const o of J.gotas){o.vy+=820*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.v-=dt}
 J.gotas=J.gotas.filter(o=>o.v>0);
 const casa={x:C.longe,y:C.agua},q=J.ritmo||1;
 J.quadro=J.dor>0?3:0;J.giro=0;J.corte=true;
 if(J.fase==='chega'){
  const k=min(1,J.t/.9);J.p={x:casa.x,y:casa.y+C.alt*(1-k)*1.1-sin(k*PI)*40};
  if(!J.saiu&&k>.2){J.saiu=true;respinga(casa.x,C.agua,26);tremor(1)}
  if(!J.disse&&J.t>2.4){J.disse=true;fala('heroi',sorteia(RESPOSTA[J.classe]||RESPOSTA.mage))}
  if(J.t>4.6)proximo();
 }else if(J.fase==='fim'){
  const venceu=J.folego<=0;J.quadro=venceu?3:0;J.p={x:casa.x,y:casa.y+(venceu?sin(J.t*9)*3:C.alt*min(1.2,J.t))};
  if(J.t>1.5&&!J.feito){J.feito=true;const {aoVencer,aoPerder,trip,linha}=J;trip.off();venceu?aoVencer(linha):aoPerder(sorteia(FUGIU))}
 }else if(J.fase==='cai'){
  const k=min(1,J.t/.7);J.quadro=3;J.giro=k*PI*2;J.corte=false;
  J.p={x:J.de.x+(casa.x-J.de.x)*k,y:J.de.y+(casa.y-J.de.y)*k-sin(k*PI)*120};
  if(k>=1){respinga(casa.x,C.agua,24);tremor(.6);J.fase='respira';J.t=0;J.golpe=''}
 }else if(J.fase==='respira'){
  J.p={x:casa.x,y:casa.y+sin(J.total*2.4)*5};if(J.t>1.15*q)proximo();
 }else GOLPES[J.golpe](dt,C,casa,q);
}
const descansa=()=>{J.fase='respira';J.t=0;J.golpe='';painel()};
const GOLPES={
 // Some na água, uma sombra corre até o píer e ele pula de boca aberta.
 salto(dt,C,casa,q){
  const perto={x:C.beira+C.larg*.34,y:C.agua};
  if(J.fase==='avisa'){
   const k=min(1,J.t/(1.15*q));J.p={x:casa.x+(perto.x-casa.x)*max(0,k*1.6-.6),y:casa.y+C.alt*min(1,k*3)};J.sombra=k>.3;
   if(k>=1){J.fase='voa';J.t=0;J.sombra=false;respinga(perto.x,C.agua,18);tremor(.4);Audio.reforged('coin')}
  }else if(J.fase==='voa'){
   const k=J.k=min(1.02,J.t/(.95*q)),alvo={x:C.px+C.larg*.3,y:C.py-C.heroi*.55};
   J.corte=k<.2;J.quadro=1;J.giro=-.5+.75*k;
   J.p={x:perto.x+(alvo.x-perto.x)*k,y:perto.y+C.alt*.5+(alvo.y-perto.y-C.alt*.5)*k-sin(k*PI)*C.alt*.9};
   if(k>=1){J.k=0;apanhou();J.fase='volta';J.t=0;J.de={...J.p}}
  }else{
   const k=min(1,J.t/.7);J.corte=false;J.giro=.25+k*.9;J.p={x:J.de.x+(casa.x-J.de.x)*k,y:J.de.y+(casa.y-J.de.y)*k-sin(k*PI)*90};
   if(k>=1){respinga(casa.x,C.agua,18);descansa()}
  }
 },
 // Enche a bochecha e cospe estrelas rente ao chão.
 jato(dt,C,casa,q){
  J.p={x:casa.x,y:casa.y-6+sin(J.total*3)*3};
  if(J.fase==='avisa'){J.quadro=2;if(J.t>.95*q){J.fase='cospe';J.t=0;J.prox=0}return}
  J.prox-=dt;J.quadro=J.prox>.45?1:2;
  if(J.tiros>0&&J.prox<=0){J.tiros--;J.prox=sorteia([.78,1.02,1.3])*q;J.bolas.push({x:J.p.x-C.larg*.4,y:J.p.y-4,q:0});Audio.reforged('select')}
  for(const b of J.bolas){
   b.q+=dt;b.x-=C.w*.36/q*dt;const chao=C.chao-13;b.y+=(chao-b.y)*min(1,dt*7);
   if(!b.passou&&abs(b.x-C.px)<17){if(J.pulo<24&&J.tranco<=0){b.passou=b.fim=true;apanhou();if(!J)return}}
   if(b.x<C.px-60)b.fim=true;
  }
  J.bolas=J.bolas.filter(b=>!b.fim);
  if(J.linha<=0){J.bolas=[];proximo()}
  else if(!J.tiros&&!J.bolas.length&&J.prox<=.2)descansa();
 },
 // Mergulha com a linha. Tensão na faixa azul por tempo suficiente cansa o bicho.
 puxao(dt,C,casa,q){
  J.p={x:casa.x+sin(J.total*5)*22,y:casa.y+C.alt*min(.62,J.t*.9)};
  if(J.fase==='avisa'){if(J.t>1){J.fase='puxa';J.t=0}return}
  if((J.vento-=dt)<=0){J.vento=.35+random()*.5;J.puxa=(random()-.38)*.5/q}
  J.tensao=min(1,max(0,J.tensao+((J.aperta?.95:-.78)+J.puxa)*dt));
  if(J.tensao>FAIXA[0]&&J.tensao<FAIXA[1])J.firme+=dt;else J.firme=max(0,J.firme-dt*.25);
  if(J.tensao>=1){J.tensao=.5;apanhou();respinga(C.beira+40,C.agua,12);J.linha>0?descansa():proximo();return}
  if(J.firme>=2){J.p.y=casa.y;respinga(casa.x,C.agua,20);J.folego--;J.dor=.9;J.fase='respira';J.t=0;J.golpe='';tremor(.6);Audio.reforged('bless');fala('peixe',J.folego?sorteia(APANHOU):GANHOU);painel();return}
  if(J.t>7)descansa();
 }
};

/* ═══ Painel ═══ */
const pinos=(n,de,classe)=>Array.from({length:de},(_,i)=>'<i class="'+classe+(i<n?' on':'')+'"></i>').join('');
function painel(novo){
 const w=document.getElementById('fish-mg-wrap'),tb=document.getElementById('fish-touch-btn');if(!w||!J)return;
 if(novo)w.innerHTML='<div class="fp-duelo"><span>Fôlego do peixe</span><div data-folego></div><span>Sua linha</span><div data-linha></div></div>';
 w.querySelector('[data-folego]').innerHTML=pinos(J.folego,FOLEGO,'pe');w.querySelector('[data-linha]').innerHTML=pinos(J.linha,LINHA,'li');
 tb.innerHTML='<span>'+(PRONTO[J.golpe]||'Pular')+'</span><kbd>Espaço</kbd>';
}

/* ═══ Desenho ═══ Chamado pela cena da pescaria, por cima da água. */
function corpo(c,x,y,e,q,giro,corte,t,vira){
 const im=folha();if(!im)return;
 c.save();
 if(corte!=null){c.beginPath();c.rect(-4000,-4000,8000,4000+corte);c.clip()}
 c.translate(R(x),R(y));if(giro)c.rotate(giro);if(vira)c.scale(-1,1);c.imageSmoothingEnabled=false;
 // O nado é a mesma folha em tiras: a cauda balança mais que a cabeça.
 for(let i=0;i<LARG;i+=4){const k=i/LARG,d=quieto()?0:R(sin(t*.006-i*.06)*k*k*5);c.drawImage(im,q*LARG+i,0,4,ALT,(i-LARG/2)*e,(-ALT/2+d)*e,4*e,ALT*e)}
 c.restore();
}
function estrela(c,x,y,p,giro){
 for(const [cor,r] of [['#6b3f14',5],['#f5c95a',4],['#fffbe0',2]]){c.fillStyle=cor;for(let i=-r;i<=r;i++){const w=max(0,r-abs(i));c.fillRect(R(x-(giro%2?w:r-abs(i)/1.4)*p),R(y+i*p),R((giro%2?w:r-abs(i)/1.4)*2*p),p)}}
}
const sinal=(c,x,y,e)=>{c.save();c.translate(R(x),R(y));c.scale(e,e);FishingView.aviso(c,0,-8);c.restore()};
let antes=0;
function desenha(c,o){
 if(!J)return;
 const agora=performance.now(),dt=min(.05,max(0,(agora-antes)/1000));antes=agora;
 if(g.VigilLayout?.activityBlocked()){
  solta();
  return;
 }
 const e=o.W2>=900?2:1,caixa=document.getElementById('fish-panel-wrap')?.getBoundingClientRect(),beira=ValleyFishing.cais(innerWidth,innerHeight)*o.W2;
 const pe=innerHeight>innerWidth,dir=pe||!caixa?o.W2:caixa.left;
 const C={w:o.W2,larg:LARG*e,alt:ALT*e,beira,px:o.px,py:o.py,chao:o.solo,heroi:o.alturaHeroi,agua:R(o.H2*(pe?.33:.72)),longe:max(beira+LARG*e*.62,min(dir-LARG*e*.42,beira+(dir-beira)*.62))};
 passo(dt,C);if(!J)return;
 const t=o.now,V=FishingView;
 // O céu escurece e cai estrela: chegou gente importante.
 c.fillStyle='#0a0a2e';c.globalAlpha=.42*min(1,J.fase==='chega'?J.t/.8:1);c.fillRect(0,0,o.W2,o.H2);c.globalAlpha=1;
 if(!quieto())for(let i=0;i<14;i++){const k=((t*.00022*(1+i%3*.4))+i/14)%1,x=(i*311)%o.W2+k*160,y=k*C.agua*.8;c.globalAlpha=1-k;for(let j=0;j<5;j++){c.fillStyle=j?'#8fb0ff':'#ffffff';c.fillRect(R(x-j*5),R(y-j*4),3,3)}}
 c.globalAlpha=1;
 const {x,y}=J.p,fundo=y-C.alt*.12;
 if(J.sombra||y>C.agua+C.alt*.3){
  c.globalAlpha=.5;c.fillStyle='#050416';for(let i=-4;i<=4;i++){const w=C.larg*.44*Math.sqrt(1-(i/5)**2);c.fillRect(R(x-w),R(C.agua+22+i*4),R(w*2),4)}c.globalAlpha=1;
  V.ondas(c,x,C.agua+20,t,3,1.6);
 }
 // Linha da vara até o beiço (some no pulo, quando ele vem buscar).
 const boca={x:x-C.larg*.38,y:min(C.agua+6,fundo+C.alt*.12)},ponta=o.ponta;
 if(ponta&&J.fase!=='fim'){const cor=J.golpe==='puxao'&&J.fase==='puxa'?(J.tensao>FAIXA[1]?'#ff8f7a':J.tensao>FAIXA[0]?'#8fe0ff':'#7d8bb0'):'#d2e6fa';c.fillStyle=cor;
  const bamba=J.golpe==='puxao'?(1-J.tensao)*60:26,treme=J.golpe==='puxao'&&J.tensao>.8?sin(t*.09)*2:0;
  for(let i=0;i<=60;i++){const k=i/60;c.fillRect(R((ponta.x+(boca.x-ponta.x)*k)/2)*2,R((ponta.y+(boca.y-ponta.y)*k+sin(k*PI)*bamba+treme)/2)*2,2,2)}}
 corpo(c,x,fundo,e,J.quadro,J.giro,J.corte?C.agua+10:null,t);
 // Espuma onde o corpo corta a água.
 if(J.corte&&y<C.agua+C.alt*.5){
  const lado=C.larg*.44*min(1,max(.2,1-(y-C.agua)/C.alt));
  for(let i=-lado;i<lado;i+=6){const k=quieto()?0:sin(t*.005+i*.08)*3,b=1-abs(i)/lado;c.fillStyle='#0d1a3c';c.globalAlpha=.55;c.fillRect(R(x+i),C.agua+10,6,R(6+b*10));c.globalAlpha=1;c.fillStyle='#d6f5ff';c.fillRect(R(x+i),R(C.agua+7+k),6,3);c.fillStyle='#6fb8e0';c.fillRect(R(x+i),R(C.agua+10+k),6,3)}
  V.ondas(c,x,C.agua+12,t,3,1.4);V.respingo(c,x-C.larg*.2,C.agua+8,t,7);V.respingo(c,x+C.larg*.25,C.agua+8,t+400,7)}
 for(const b of J.bolas){for(let i=1;i<5;i++){c.globalAlpha=.6-i*.12;c.fillStyle='#b9a6ff';c.fillRect(R(b.x+i*11),R(b.y-3+sin(b.q*20+i)*3),6,6)}c.globalAlpha=1;estrela(c,b.x,b.y,e+1,F(b.q*12))}
 // Vara no ar: um arco claro onde ela passou.
 if(J.vara>.3){const k=1-(J.vara-.3)/.22;for(let i=0;i<16;i++){const a=-2.2+(i/16)*2.5*min(1,k*1.6),r=C.heroi*.95;c.globalAlpha=(i/16)*(1-k*.5);c.fillStyle=i>12?'#ffffff':'#ffe493';c.fillRect(R(o.px+10+cos(a)*r),R(o.py-C.heroi*.5+sin(a)*r),5,5)}c.globalAlpha=1}
 // Aviso do golpe: o que fazer, em cima do herói, na hora certa.
 const ax=o.px,ay=o.py-C.heroi-26;
 if(J.golpe==='salto'&&(J.fase==='avisa'||J.fase==='voa')){
  const boa=J.fase==='voa'&&J.k>.52&&J.k<.94;sinal(c,ax,ay-(boa?6:0),e);
  if(boa&&F(t/60)%2){c.fillStyle='#fff3b8';for(const l of [-1,1])for(let i=0;i<3;i++)c.fillRect(R(ax+l*(18+i*6)),R(ay-i*3),4,4)}
 }
 if(J.golpe==='jato'&&J.bolas.some(b=>b.x-C.px<150&&b.x>C.px))sinal(c,ax,ay,e);
 if(J.golpe==='puxao'){
  const w=R(C.heroi*.9)+30,X=R(ax-w/2),Y=ay-14,p=e;
  c.fillStyle='#03060c';c.fillRect(X-2*p,Y-2*p,w+4*p,8*p);c.fillStyle='#16223a';c.fillRect(X,Y,w,4*p);
  c.fillStyle='#3683b4';c.fillRect(X+R(w*FAIXA[0]),Y,R(w*(FAIXA[1]-FAIXA[0])),4*p);c.fillStyle='#cf4a62';c.fillRect(X+R(w*.9),Y,w-R(w*.9),4*p);
  c.fillStyle='#fbe7a6';c.fillRect(X+R(w*J.tensao)-p,Y-3*p,3*p,10*p);
  c.fillStyle='#03060c';c.fillRect(X,Y+9*p,w,3*p);c.fillStyle='#8ff0b4';c.fillRect(X+p,Y+9*p+1,R((w-2*p)*min(1,J.firme/2)),max(1,3*p-2));
 }
 for(const g2 of J.gotas){c.globalAlpha=min(1,g2.v*2);c.fillStyle=g2.c;c.fillRect(R(g2.x),R(g2.y),4,4)}c.globalAlpha=1;
 _fishSceneState.rodAngle=J.vara>.3?-1.9+(1-(J.vara-.3)/.22)*2.1:-.55+(J.golpe==='puxao'?-J.tensao*.35:0);
}
g.MXLendario={comeca,desenha,corpo,get pose(){return J?.vara>.3?min(2,F((1-(J.vara-.3)/.22)*3)):-1},fecha(){J?.trip.off?.()},get luta(){return J},FOLEGO,LINHA};
})(globalThis);
