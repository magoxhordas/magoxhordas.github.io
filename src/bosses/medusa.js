/* Medusa: chefe final da onda 35. São duas lutas numa só.
     fase 1 · a Escultora: martelo, bloco de mármore, a trança que segue os seus passos, o jogo de estátua,
              a cauda que vai e volta e as cópias de pedra que imitam o herói;
     fase 2 · sem máscara, com metade da vida: língua-arpão, espelhos que devolvem o olhar, o pente de cobras,
              o abraço da cauda e a obra-prima, um clarão que só perde para quem tem pedra na frente.
   Nenhum golpe da primeira volta na segunda. O olhar é o de MXGrecia: para nas estátuas da arena.
   Arte: scripts/lib/medusa.cjs · medidas: medusa-frames.js (gerado) · cena final: src/bosses/golpe-final.js. */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,atan2,PI}=Math;
 const {u01,mist,rnd,suave,box,dentro,limites,mundo,herois,fere,empurra,virar,ateBorda,quadroEm,tira,sombra,lascas,fala,atlas}=g.MXArena;
 const CFG=Object.freeze({
  esc:1.5,pe:24,metade:.5,perto:128,
  martelo:{arma:640,raio:134,abre:1.6,dano:.4,joga:46,entre:640,longe:96,rx:78,ry:56,danoB:.54,jogaB:80,volta:620},
  bloco:{arma:1500,toques:[420,820],mira:1080,frente:80,raio:30,vel:700,dano:.54,joga:96,lascas:7,abre:1.1,velL:350,alcL:250,danoL:.34,raioL:11,volta:640},
  solta:{arma:760,voa:460,longe:140,dura:5600,atraso:.8,minimo:120,de:110,ate:330,raio:8,dano:.38,entre:950,volta:640},
  conta:{arma:1080,contas:[1700,1300,1000],olha:820,graca:200,folga:10,pedra:1150,vida:.2,dano:30,cinzel:.4,rx:30,ry:22,cansa:1500},
  gira:{arma:800,vai:330,entre:640,abre:1.72,de:40,len:244,dano:.52,joga:64,volta:300,cansa:1250},
  esculpe:{arma:1900,toques:[330,680,1030],longe:150,dura:4800,rasteja:40,contato:.32,raio:17,avisa:950,estoura:84,dano:.5,joga:60,volta:520},
  vira:{racha:1500,urra:1750,raio:230,empurra:110},
  arpao:{arma:820,vai:120,larg:13,dano:.32,puxa:380,morde:.38,prende:520,voa:980,largo:42,atropela:.6,joga:92,volta:320,cansa:1350},
  espelhos:{arma:1800,solta:560,voa:340,n:4,longe:178,mira:900,trava:.55,brilha:480,tiros:3,larg:12,pedra:900,vida:.15,dano:26,volta:360},
  pente:{arma:820,linhas:7,entre:215,passo:72,vao:56,lado:6,rx:23,ry:17,aviso:640,vive:470,espera:560,dano:.46,joga:34,preso:1050,volta:280},
  aperta:{arma:760,raio:222,fim:62,aperto:2000,vao:.5,gira:.5,grosso:16,dano:.34,entre:560,esmaga:.66,volta:380,cansa:1250},
  obra:{arma:1000,pedras:13,entre:185,aviso:840,rx:36,ry:26,dano:.44,joga:44,cobre:[3,7,11],encolhe:1050,clarao:1100,alcance:900,pedra:1300,vida:.24,dano2:36,volta:300,cansa:1600},
 });
 const NOMES={martelo:'MARTELO E CINZEL!',bloco:'BLOCO DE MÁRMORE!',solta:'TRANÇA VIVA · NÃO PISE NO SEU RASTRO!',conta:'UM… DOIS… TRÊS…',gira:'A CAUDA VAI E VOLTA!',esculpe:'SUAS CÓPIAS · ELAS IMITAM VOCÊ!',arpao:'LÍNGUA-ARPÃO!',espelhos:'ESPELHO, ESPELHO MEU!',pente:'PENTE DE COBRAS!',aperta:'ABRAÇO! · SAIA PELA FRESTA!',obra:'A OBRA-PRIMA!'};
 const UM=['bloco','solta','conta','gira','esculpe'],DOIS=['arpao','espelhos','pente','aperta','obra'];
 const LUZ=['#c06bff','#f0ccff','#8a3fd6','#ffffff'],MARMORE=['#f6f0ec','#ddd3dc','#b8aac4','#8778a0'],LOUCA=['#ffffff','#fdf5ea','#e9dcd6','#fbcf6a'],VENENO=['#58b03a','#a6e650','#2a6a2c','#eaffb0'],POEIRA=['#c9a78e','#8f7068','#e6cfae'],COBRA=['#7fd68c','#38a677','#d2f7a8'],FAISCA=['#fff4bc','#fbcf6a','#ffffff','#dc9d36'];
 const Z=atlas('medusa','MXMedusaFolhas',['corpo','pecas'],CFG.esc),{peca,img}=Z,P={bloco:0,lasca:1,cinzel:2,cabeca:3,espelho:4,dente:5,busto:6};
 // Estado que termina em 2 mora na folha da segunda fase.
 const quadro=(c,est,i,dir,vira,x,y,o={})=>Z.quadro(c,est,i,dir,vira,x,y,{...o,folha:est.endsWith('2')?'corpo_furia':'corpo'}),ponto=Z.ponto;
 const blocos=[],cacos=[],cinzeis=[],copias=[],trancas=[],espelhos=[],dentes=[],pedras=[],faiscas=lascas(),LISTAS=[blocos,cacos,cinzeis,copias,trancas,espelhos,dentes,pedras];
 const S=()=>g.MXSinais,V=()=>g.MXGrecia,som=n=>g.Audio?.reforged?.(n,'boss_medusa'),voz=n=>g.Audio?.reforged?.('grecia',n),grita=(b,txt)=>fala(b,txt,235);
 const espalha=faiscas.solta,torcida=n=>g.MXGreciaChao?.vibra?.(n),livre=p=>!p._dashActive,raio=p=>p.radius||16;
 const vira_=(b,p,a,k,n)=>{fere(b,p,k);empurra(p,cos(a),sin(a),n)};
 /* Distância de um ponto a um segmento e onde ele cai. */
 function noTrecho(x,y,a,b){const dx=b.x-a.x,dy=b.y-a.y,n=dx*dx+dy*dy||1,k=u01(((x-a.x)*dx+(y-a.y)*dy)/n);return [hypot(x-a.x-dx*k,y-a.y-dy*k),k]}
 /* Caminho do olhar pelos espelhos. Para na primeira pedra que encontrar. */
 function trilhaDeLuz(l){
  const v=[l[0]];for(let i=1;i<l.length;i++){let k=1;for(const e of V()?.inteiros()||[]){const [d,q]=noTrecho(e.x,e.y-6,l[i-1],l[i]);if(d<26&&q>.03)k=min(k,q)}v.push(k<1?{x:mist(l[i-1].x,l[i].x,k),y:mist(l[i-1].y,l[i].y,k),parou:1}:l[i]);if(k<1)break}
  return v;
 }

 class BossMedusa{
  constructor(wave){
   const {w}=mundo();this.x=w/2;this.y=300;this.wave=wave;
   this.hp=this.maxHp=3500+wave*190;this.speed=70+wave*.55;this.damage=43+wave*3;
   this.radius=34;this.xpVal=300+wave*34;this.dead=false;this.type='boss_medusa';this.flashTimer=0;
   this.scale=CFG.esc;this.phase=Math.random()*6;this.facing=-1;this.facingY=1;this.dir='down';this.moveDx=0;this.moveDy=1;
   this.phase2=false;this.est='chega';this.ms=0;this.t=0;this.golpeTimer=1000;this.golpeCd=1080;this.sub='';this.subMs=0;
   this.ang=0;this.anda_=0;this.dor=0;this.dorCd=0;this.mordeCd=1600;this.fila=[];this.ultimo='';this.picou=new Map();
   g.MXGreciaChao?.trono?.(false);Z.carrega();
  }
  troca_(e){this.est=e;this.ms=0;this.feito=0;this.parte('')}
  parte(s){this.sub=s;this.subMs=0}
  /* Brechas: vista cansada, cauda embolada, cara no muro e cabelo entalado no chão. */
  get aberto(){return this.est==='tonto'||this.est==='pente'&&this.sub==='preso'}
  get intocavel(){return this.est==='vira'||this.est==='chega'}
  olha(dx,dy){this.moveDx=dx;this.moveDy=dy;this.facing=dx<0?-1:1;this.facingY=dy<0?-1:1;this.dir=A(dx)>A(dy)*.85?(dx<0?'left':'right'):dy<0?'up':'down'}
  update(dt,px,py){
   const ms=dt*1000;
   if(this.hp<=0){
    if(!this.phase2){this.hp=1;if(this.est!=='vira')this.transforma()} // ninguém pula a segunda fase
    else{pagarAmeacaDoChefe(this);this.dead=true;this._dropLoot();return}
   }
   if(this.est==='vira'){this.frozen=this.slowed=false;this.flashTimer=max(0,this.flashTimer-ms)}
   else if(g.MXKraken?.efeitos(this,dt)){
    // Congelada ela não vê quem anda e a língua solta quem estava preso.
    this.andou?.clear();if(this.sub==='puxa'){this.preso=null;this.parte('volta')}return;
   }
   if(!V()?.abrigos.length&&g.MXWorld?.arena==='greece')V()?.erguerAbrigos(true);
   // Fora da campanha (Modo Chefão) é ela mesma quem chama as dicas da luta.
   if(!this.apoio){this.apoio=true;if(g.MXWorld?.arena==='greece'&&V()?.estado().modo!=='medusa'&&typeof campaignObjectives!=='undefined')campaignObjectives.startSupport?.('medusa')}
   const dx=px-this.x,dy=py-this.y,d=hypot(dx,dy)||1;
   this.t+=ms;this.ms+=ms;this.subMs+=ms;this.golpeTimer-=ms*(this.slowed?.6:1);this.mordeCd-=ms;this.dor=max(0,this.dor-ms);this.dorCd=max(0,this.dorCd-ms);
   // A folha da segunda fase chega antes da hora: a transformação não pode esperar a internet.
   if(!this.adiantou&&this.hp<this.maxHp*.75){this.adiantou=true;Z.abre('corpo_furia')}
   if(!this.phase2&&this.hp<=this.maxHp*CFG.metade&&['anda','tonto'].includes(this.est))this.transforma();
   this[this.est]?.(dt,px,py,dx,dy,d);
  }
  get ritmo(){return this.speed*(this.slowed?.62:1)*(this.phase2?1.28:1)}
  chega(dt,px,py,dx,dy){this.olha(dx,dy);if(!this.feito&&this.ms>420){this.feito=1;voz('sibilo');torcida(1)}if(this.ms>1150)this.troca_('anda')}
  anda(dt,px,py,dx,dy,d){
   // Contorna as estátuas em vez de andar por dentro delas.
   this.olha(dx,dy);const v=this.ritmo,onda=sin(this.t*.005)*.5;this.parado=d<=86;
   if(!this.parado){const q=g.MXDirector?.steer?.(this,{x:px,y:py},V()?.solidos()||[])||{x:px,y:py},a=atan2(q.y-this.y,q.x-this.x)+onda*(q.x===px?.6:0);this.x+=cos(a)*v*dt;this.y+=sin(a)*v*dt;this.anda_+=v*dt;const p=F(this.anda_/30);if(p!==this.pisada){this.pisada=p;espalha(this.x-cos(a)*30,this.y+CFG.pe,2,18,POEIRA)}}
   if(this.golpeTimer>0)return;
   // Cada volta do rodízio usa os cinco golpes uma vez. Quem gruda nela na fúria só adianta o abraço.
   const perto=d<CFG.perto&&this.mordeCd<=0;if(perto&&!this.phase2)return this.comeca('martelo',dx,dy,d);
   if(!this.fila.length)this.fila=[...(this.phase2?DOIS:UM)];
   const i=perto&&this.ultimo!=='aperta'?max(0,this.fila.indexOf('aperta')):this.fila[0]===this.ultimo&&this.fila.length>1?1:0;this.comeca(this.fila.splice(i,1)[0],dx,dy,d);
  }
  comeca(q,dx,dy,d=hypot(dx,dy)){
   this.apaga();this.troca_(q);this.ang=atan2(dy,dx);this.olha(dx,dy);som('windup');this.pegos=new Set();
   this.ultimo=q;if(q==='martelo')this.mordeCd=3800;
   if(q==='aperta'){this.mordeCd=15000;this.anel={x:this.x+dx,y:this.y+dy,r:CFG.aperta.raio,vao:rnd(0,PI*2),lado:Math.random()<.5?-1:1,k:0,pegou:new Map()};const p=dentro(this.anel.x,this.anel.y,60);this.anel.x=p.x;this.anel.y=p.y}
   if(q==='conta'){this.volta_=0;this.contar()}
   if(q==='gira')this.lado=Math.random()<.5?-1:1;
   if(q==='pente')this.pentear();
   if(q==='obra'){this.caiu=0;this.proxima=CFG.obra.arma-CFG.obra.aviso}
   grita(this,NOMES[q]);
  }
  fim(k=1){this.apaga();this.anel=null;this.troca_('anda');this.golpeTimer=this.golpeCd*(this.phase2?.74:1)*k*rnd(.85,1.15)}
  apaga(){const l=V()?.olhares;if(l)tira(l,o=>o.dono===this);this.olho_=null}
  cansa(ms,aviso){this.apaga();this.troca_('tonto');this.tontoAte=ms;torcida(.4);if(aviso)grita(this,aviso+' · BATA NELA!')}
  tonto(){if(this.ms>=this.tontoAte)this.fim(.5)}
  /* O olhar para todos os lados: `k` enche o aviso. */
  encara(k,aceso,alcance=760){
   if(!this.olho_){this.olho_={meio:PI,a:0,alcance,dono:this};V()?.olhares.push(this.olho_)}
   const o=this.olho_,q=this.boca('rosto');o.x=q.x;o.y=min(q.y+70,this.y);o.k=k;o.aceso=aceso;return o;
  }

  /* ── Martelo e cinzel: varre a frente e desce com tudo ── */
  martelo(dt,px,py,dx,dy){
   const c=CFG.martelo,m=this.ms-c.arma,mira=()=>{this.ang=atan2(dy,dx);this.olha(dx,dy);this.alvo={x:this.x+cos(this.ang)*c.longe,y:this.y+16+sin(this.ang)*c.longe*.8}};
   if(m<-c.arma*.35||this.feito===1&&m<c.entre*.45||!this.alvo)mira();
   if(!this.feito&&m>=0){this.feito=1;voz('lamina');triggerScreenShake(5,140);espalha(this.x+cos(this.ang)*70,this.y+10+sin(this.ang)*50,10,60,POEIRA);for(const p of herois())if(livre(p)&&S().noLeque(p,this.x,this.y+8,this.ang,c.abre,0,c.raio))vira_(this,p,atan2(p.y-this.y,p.x-this.x),c.dano,c.joga)}
   if(this.feito===1&&m>=c.entre){this.feito=2;const q=this.alvo;som('rupture');voz('pedra');triggerScreenShake(12,320);espalha(q.x,q.y,26,110,MARMORE,1.2);for(const p of herois())if(livre(p)&&S().noElipse(p,q.x,q.y,c.rx,c.ry))vira_(this,p,atan2(p.y-q.y,p.x-q.x),c.danoB,c.jogaB)}
   if(m>c.entre+c.volta){this.alvo=null;this.fim(.8)}
  }
  /* ── Bloco: duas batidas de cinzel tiram a pedra do chão, a marretada joga ela longe ── */
  bloco(dt,px,py,dx,dy){
   const c=CFG.bloco,m=this.ms;
   if(m<c.toques[0]*.8){this.ang=atan2(dy,dx);this.olha(dx,dy)}
   if(this.feito<2&&m>=c.toques[this.feito]){
    if(!this.feito){const p=dentro(this.x+cos(this.ang)*c.frente,this.y+16+sin(this.ang)*c.frente*.8,20);this.pedra_={x:p.x,y:p.y,est:'sobe',alto:0,ms:0,dono:this,a:this.ang,pegos:new Set()};blocos.push(this.pedra_)}
    this.feito++;this.pedra_.toque=this.feito;voz('cinzel');triggerScreenShake(4,120);espalha(this.pedra_.x,this.pedra_.y,12,60,[...FAISCA,...MARMORE],1.2);
   }
   const q=this.pedra_;if(!q)return;if(m<c.mira){q.a=atan2(py-q.y,px-q.x);q.n=ateBorda(q.x,q.y,q.a,1400,14)}
   if(this.feito===2&&m>=c.arma){this.feito=3;q.est='corre';q.d=0;som('rupture');voz('pedra');triggerScreenShake(11,260);espalha(q.x-cos(q.a)*20,q.y-30,18,90,[...FAISCA,...MARMORE],1.2)}
   if(m>c.arma+c.volta){this.pedra_=null;this.fim()}
  }
  /* ── Trança viva: ela arranca uma cobra do cabelo, que passa a seguir o rastro do herói ── */
  solta(dt,px,py,dx,dy){
   const c=CFG.solta,m=this.ms-c.arma;if(m<-160){this.ang=atan2(dy,dx);this.olha(dx,dy)}
   if(!this.feito&&m>=0){
    this.feito=1;voz('sibilo');som('cast');this._pose=this.pose();const q=this.boca('bE');
    // Cai de um lado do herói, nunca no caminho dele nem nos pés dela.
    for(const p of herois()){const g=atan2(p.y-this.y,p.x-this.x),u=passo.get(p),l=(u?.dx||0)*-sin(g)+(u?.dy||0)*cos(g),de=s=>{const x=p.x+cos(g+s*1.35)*c.longe,y=p.y+sin(g+s*1.35)*c.longe*.8,o=dentro(x,y,24);return {...o,s,perde:hypot(o.x-x,o.y-y)+(l*s>.2?400:0)}},[o]=[de(1),de(-1)].sort((x,y)=>x.perde-y.perde||Math.random()-.5),a=atan2(o.y-p.y,o.x-p.x);trancas.push({p,dono:this,est:'voa',ms:0,de:{x:q.x,y:q.y},gira:o.x<this.x?-1:1,l:[{x:o.x,y:o.y,s:0}],s:0,x:o.x,y:o.y,ang:a+PI,cd:0})}
   }
   if(m>c.volta)this.fim(.9);
  }
  /* ── Estátua: ela conta de olhos tapados e, quando abre, quem se mexer vira pedra ── */
  contar(){
   const c=CFG.conta,n=c.contas[this.volta_],t=min(c.arma,n*.68);this.parte('conta');voz('chocalho');
   for(const p of herois()){const a=rnd(0,PI*2);for(const [k,x,y] of [[0,p.x,p.y],[1,p.x+cos(a)*92,p.y+sin(a)*66],[2,p.x-cos(a)*92,p.y-sin(a)*66]]){const q=dentro(x,y,18);cinzeis.push({x:q.x,y:q.y,ms:-t-k*70,aviso:t,dono:this})}}
  }
  conta(dt,px,py,dx,dy){
   const c=CFG.conta,m=this.subMs,n=c.contas[this.volta_];
   if(this.sub==='conta'){
    this.olha(dx,dy);if(F(m/n*4)!==F((m-dt*1000)/n*4))voz('chocalho');if(n-m<460)this.encara(u01(1-(n-m)/460),false);
    if(m>=n){this.parte('olha');this.andou=new Map(herois().map(p=>[p,{x:p.x,y:p.y,d:0}]));voz('raio');triggerScreenShake(6,260);torcida(.5);grita(this,'ESTÁTUA!')}
    return;
   }
   const o=this.encara(1,true);
   for(const p of herois()){
    const u=this.andou.get(p);if(!u){this.andou.set(p,{x:p.x,y:p.y,d:0});continue}if(m>c.graca&&(p.isMoving||p._dashActive))u.d+=hypot(p.x-u.x,p.y-u.y);u.x=p.x;u.y=p.y; // empurrão não conta: só quem quis andar
    if(u.d>c.folga&&!this.pegos.has(p)&&V()?.vePessoa(o,p)){this.pegos.add(p);V().petrifica(p,c.pedra,V().parteDe(p,c.vida,c.dano))}
   }
   if(m<c.olha)return;this.apaga();
   if(++this.volta_<c.contas.length&&!this.pegos.size){this.contar();grita(this,['','DE NOVO! UM… DOIS…','MAIS RÁPIDO!'][this.volta_])}
   else if(this.pegos.size)this.fim(.7);else this.cansa(c.cansa,'NINGUÉM SE MEXEU');
  }
  /* ── Cauda: varre a frente, para um instante e volta varrendo as costas ── */
  gira(dt,px,py,dx,dy){
   const c=CFG.gira,m=this.subMs;
   if(this.sub===''){if(m<c.arma*.6){this.ang=atan2(dy,dx);this.olha(dx,dy)}this.teta=this.ang-this.lado*c.abre;if(m>=c.arma){this.parte('vai');voz('chocalho');som('cast')}return}
   if(this.sub==='meio'){if(m>=c.entre){this.parte('vem');this.pegos=new Set();voz('chocalho');som('cast')}return}
   if(this.sub==='fim'){if(m>=c.volta){if(this.acertou)this.fim();else this.cansa(c.cansa,'DEU NÓ NO RABO')}return}
   const base=this.ang+(this.sub==='vem'?PI:0),antes=this.teta,k=suave(u01(m/c.vai));this.teta=base+this.lado*c.abre*(k*2-1);if(m<=dt*1000)this.acertou&&=this.sub==='vem';
   for(const p of herois())if(livre(p)&&!this.pegos.has(p)){const X=p.x-this.x,Y=(p.y-this.y-10)/.82,n=hypot(X,Y);if(n<c.de||n>c.len+raio(p)*.5)continue;const a=atan2(Y,X),f=.1+(raio(p)*.5+9)/max(50,n),u=virar(a-antes)*this.lado,v=virar(a-this.teta)*this.lado;if(u>-f&&v<f&&u<PI*.9&&v>-PI*.9){this.pegos.add(p);this.acertou=true;fere(this,p,c.dano);empurra(p,cos(a)*.5-sin(a)*this.lado,sin(a)*.5+cos(a)*this.lado,c.joga)}}
   if(F(m/40)!==F((m-dt*1000)/40)){const d=c.len*.9;espalha(this.x+cos(this.teta)*d,this.y+16+sin(this.teta)*d*.82,4,40,POEIRA)}
   if(m>=c.vai){triggerScreenShake(8,200);this.parte(this.sub==='vai'?'meio':'fim')}
  }
  /* ── Cópias: três heróis de pedra que imitam os passos do original, em espelho ── */
  esculpe(dt,px,py,dx,dy){
   const c=CFG.esculpe,m=this.ms;this.olha(dx,dy);
   if(this.feito<3&&m>=c.toques[this.feito]){
    const i=this.feito++,h=herois(),p=h[i%max(1,h.length)];voz('cinzel');triggerScreenShake(3,90);
    if(p){const a=(this.giro_??=rnd(0,PI*2))+i*PI*2/3,o=dentro(p.x+cos(a)*c.longe,p.y+sin(a)*c.longe*.8,22);copias.push({p,x:o.x,y:o.y,e:[[-1,1],[1,-1],[-1,-1]][i],ms:0,dono:this,est:'nasce',dir:'down',anda:0,i});espalha(o.x,o.y-20,12,60,[...FAISCA,...MARMORE])}
   }
   if(this.feito===3&&m>=c.arma-420){this.feito=4;som('cast');for(const q of copias)espalha(q.x,q.y-20,10,50,MARMORE)}
   if(this.feito===4&&m>=c.arma){this.feito=5;voz('pedra');for(const q of copias)if(q.est==='nasce'){q.est='viva';q.ms=0}}
   if(m>c.arma+c.volta){this.giro_=null;this.fim(.9)}
  }

  /* ── A máscara cai ── */
  transforma(){this.apaga();limpa();this.pedra_=this.giro_=null;this.troca_('vira');this.parte('racha');img('corpo_furia');som('windup');voz('pedra');grita(this,'O ROSTO DELA… ESTÁ RACHANDO?');torcida(-.5)}
  vira(dt){
   const c=CFG.vira;
   if(this.sub==='racha'){
    if(F(this.subMs/260)!==F((this.subMs-dt*1000)/260)){const q=this.boca('rosto');espalha(q.x,q.y,5,26,LOUCA);voz('cinzel');triggerScreenShake(2,90)}
    if(this.subMs<c.racha||!img('corpo_furia')&&this.subMs<c.racha+2600)return;
    this.phase2=true;this.parte('urra');this.brilho=1;return;
   }
   this.brilho=max(0,this.brilho-dt*3);
   if(!this.feito&&this.subMs>=430){
    this.feito=1;voz('grito');som('rupture');g.Audio?.reforged?.('plateia','susto');torcida(1);triggerScreenShake(18,1000);grita(this,'A MÁSCARA CAIU!');const q=this.boca('rosto');espalha(q.x,q.y,34,160,LOUCA,1.4);espalha(this.x,this.y,40,190,LUZ);
    g.Audio?.playBossMusic?.('medusa_furia');for(const p of herois()){const a=atan2(p.y-this.y,p.x-this.x);if(hypot(p.x-this.x,p.y-this.y)<c.raio)empurra(p,cos(a),sin(a),c.empurra)}
   }
   if(this.subMs>c.urra){this.fila=[];this.mordeCd=5000;if(this.hp<this.maxHp*CFG.metade*.9)this.hp=max(this.hp,this.maxHp*.42);this.fim(.4)}
  }

  /* ── Língua-arpão: se fisga, puxa; se erra, crava no muro e ela vai junto ── */
  arpao(dt,px,py,dx,dy){
   const c=CFG.arpao,m=this.subMs;
   if(this.sub===''){if(m<c.arma*.62){this.ang=atan2(dy,dx);this.olha(dx,dy)}this.len=ateBorda(this.x,this.y+8,this.ang,1500,18);if(m>=c.arma){this.parte('vai');voz('sibilo');som('cast');this.preso=null}return}
   if(this.sub==='vai'){
    const L=this.len*u01(m/c.vai);for(const p of herois())if(!this.preso&&livre(p)&&S().naFaixa(p,this.x,this.y+8,this.ang,L,c.larg)){this.preso=p;fere(this,p,c.dano);triggerScreenShake(6,160);voz('lamina');this.puxaDe={x:p.x,y:p.y};this.parte('puxa');return}
    if(m>=c.vai){const x=this.x+cos(this.ang)*this.len,y=this.y+8+sin(this.ang)*this.len;espalha(x,y,12,60,POEIRA);som('hit');triggerScreenShake(6,160);this.parte('prende');grita(this,'CRAVOU NO MURO… ELA VEM JUNTO!')}
    return;
   }
   if(this.sub==='puxa'){
    const p=this.preso,k=suave(u01(m/c.puxa)),x=this.x+cos(this.ang)*78,y=this.y+12+sin(this.ang)*66;if(p&&!p.dead&&!p._dashActive){p.x=mist(this.puxaDe.x,x,k);p.y=mist(this.puxaDe.y,y,k)}else if(p&&m<c.puxa*.8){this.preso=null;this.parte('volta');return}
    if(m>=c.puxa){if(p&&!p.dead){som('hit');voz('sibilo');triggerScreenShake(8,200);espalha(p.x,p.y-10,14,60,VENENO);vira_(this,p,this.ang,c.morde,70);p.venenoT=max(p.venenoT||0,1800)}this.preso=null;this.parte('volta')}
    return;
   }
   if(this.sub==='prende'){if(m>=c.prende){this.parte('voa');this.de={x:this.x,y:this.y};this.voo=max(0,this.len-46);this.pegos=new Set();voz('grito');som('cast')}return}
   if(this.sub==='voa'){
    const d=min(this.voo,m/1000*c.voa);this.x=this.de.x+cos(this.ang)*d;this.y=this.de.y+sin(this.ang)*d;if(F(m/36)!==F((m-dt*1000)/36))espalha(this.x,this.y+CFG.pe,4,36,POEIRA);
    for(const p of herois())if(!this.pegos.has(p)&&livre(p)&&hypot(p.x-this.x,(p.y-this.y)*1.1)<c.largo+raio(p)*.5){this.pegos.add(p);const s=(p.y-this.y)*cos(this.ang)-(p.x-this.x)*sin(this.ang)<0?-1:1;fere(this,p,c.atropela);empurra(p,cos(this.ang)*.4-sin(this.ang)*s*.9,sin(this.ang)*.4+cos(this.ang)*s*.9,c.joga)}
    for(const e of V()?.inteiros()||[])if(hypot(e.x-this.x,e.y-this.y)<c.largo+e.radius*.5&&!this.pegos.has(e)){this.pegos.add(e);V().baterNoAbrigo(e)}
    if(d>=this.voo){som('rupture');triggerScreenShake(16,420);espalha(this.x+cos(this.ang)*40,this.y+sin(this.ang)*30-20,30,120,[...MARMORE,...POEIRA],1.2);const q=dentro(this.x,this.y,40);this.x=q.x;this.y=q.y;this.cansa(c.cansa,'DEU DE CARA NO MURO')}
    return;
   }
   if(m>=c.volta)this.fim(.8);
  }
  /* ── Espelhos: cacos da máscara fincados na arena; o olhar vai quicando de um para o outro ── */
  mirarLuz(px,py){
   const [a,b]=this.par,q=this.boca('rosto'),x=px-b.x,y=py-b.y,n=ateBorda(b.x,b.y,atan2(y,x),1500,4)||10,t=atan2(y,x);
   return trilhaDeLuz([{x:q.x,y:q.y+30},{x:a.x,y:a.y-22},{x:b.x,y:b.y-22},{x:b.x+cos(t)*n,y:b.y+sin(t)*n}]);
  }
  espelhos(dt,px,py,dx,dy){
   const c=CFG.espelhos,m=this.ms,tiro=c.mira+c.brilha;if(m<c.solta||this.feito)this.olha(dx,dy);
   if(!this.feito&&m>=c.solta){
    this.feito=1;som('cast');voz('lamina');const q=this.boca('rosto'),o=rnd(0,PI*2);this.cacos_=[];
    for(let i=0;i<c.n;i++){const a=o+i*PI*2/c.n,p=dentro(px+cos(a)*c.longe,py+sin(a)*c.longe*.8,26),e={x:p.x,y:p.y,de:{x:q.x,y:q.y},ms:-c.voa,dono:this,i};espelhos.push(e);this.cacos_.push(e)}
    espalha(q.x,q.y,16,70,LOUCA);
   }
   const s=m-c.solta-c.voa;if(s<0)return;const n=F(s/tiro),u=s-n*tiro;
   if(n>=c.tiros){if(this.rota){this.rota=null;for(const e of this.cacos_)e.fim=true}if(s>c.tiros*tiro+c.volta)this.fim();return}
   if(n!==this.tiro){this.tiro=n;this.pegos=new Set();const l=[...this.cacos_].sort(()=>Math.random()-.5);this.par=[l[0],l[1]];voz('abre')}
   if(u<c.mira*c.trava)this.rota=this.mirarLuz(px,py);
   for(const e of this.cacos_)e.luz=u>=c.mira&&this.par.includes(e);
   this.fogo=u<c.mira?0:1;
   if(this.fogo){if(u-dt*1000<c.mira){voz('raio');triggerScreenShake(7,c.brilha);torcida(.4)}
    for(const p of herois())if(!this.pegos.has(p)&&!p._pedra)for(let i=1;i<this.rota.length;i++)if(noTrecho(p.x,p.y,this.rota[i-1],this.rota[i])[0]<c.larg+raio(p)*.5&&V()){this.pegos.add(p);V().petrifica(p,c.pedra,V().parteDe(p,c.vida,c.dano));break}}
  }
  /* ── Pente: o cabelo entra no chão e sai lá na frente, em fileiras com uma falha para passar ── */
  pentear(){
   const c=CFG.pente,l=limites(),ca=cos(this.ang),sa=sin(this.ang);let f=(Math.random()<.5?-1:1)*F(rnd(2,4));
   for(let v=0;v<2;v++)for(let n=0;n<c.linhas;n++){
    const r=v?c.linhas-1-n:n,d=100+r*c.passo,em=c.arma+(v*(c.linhas)+n)*c.entre+v*c.espera;f+=F(rnd(-1,2));f=max(-4,min(3,f));if(!v&&(f===0||f===-1))f=f?-2:1;
    for(let j=-c.lado;j<=c.lado;j++){if(j===f||j===f+1)continue;const o=(j+(r%2?.5:0))*c.vao,x=this.x+ca*d-sa*o,y=this.y+12+(sa*d+ca*o)*.86;if(x<l.l+10||x>l.r-10||y<l.t+6||y>l.b-4)continue;dentes.push({x,y,ms:-em,dono:this,i:F(rnd(0,3)),vira:x>this.x})}
   }
   this.ate=c.arma+(c.linhas*2-1)*c.entre+c.espera+c.vive;
  }
  pente(){
   const c=CFG.pente,m=this.ms;if(!this.feito&&m>=c.arma-90){this.feito=1;som('rupture');voz('sibilo');triggerScreenShake(9,300);espalha(this.x+cos(this.ang)*46,this.y+CFG.pe,20,80,[...POEIRA,...MARMORE])}
   if(this.sub===''&&m>=this.ate){this.parte('preso');grita(this,'CABELO ENTALADO · BATA NELA!');torcida(.4)}
   if(this.sub==='preso'&&this.subMs>=c.preso)this.parte('volta');if(this.sub==='volta'&&this.subMs>=c.volta)this.fim(.7);
  }
  /* ── Abraço: a cauda fecha um anel em volta do herói e só tem uma saída ── */
  aperta(dt,px,py,dx,dy){
   const c=CFG.aperta,q=this.anel,m=this.ms-c.arma;this.olha(q.x-this.x,q.y-this.y);q.k=u01(this.ms/c.arma);
   if(this.sub==='fim'){q.k=min(.999,1-this.subMs/c.volta);if(this.subMs>=c.volta){this.anel=null;if(this.pegos.size)this.fim();else this.cansa(c.cansa,'ABRAÇOU O AR')}return}
   q.vao+=c.gira*q.lado*dt*(m>0?1:.3);if(m<0){ // o rabo corre por baixo da laje até o buraco de onde vai sair
    const [X,Y]=raiz(q),u=u01(this.ms/(c.arma*.4));if(u<1&&F(this.ms/34)!==F((this.ms-dt*1000)/34))espalha(mist(this.x,X,u),mist(this.y+CFG.pe,Y,u),4,30,[...POEIRA,...MARMORE]);return}
   if(!this.feito){this.feito=1;voz('sibilo');som('cast')}
   q.r=mist(c.raio,c.fim,u01(m/c.aperto)**1.25);if(F(m/170)!==F((m-dt*1000)/170))voz('chocalho');
   for(const p of herois()){const X=p.x-q.x,Y=(p.y-q.y)/.76,n=hypot(X,Y),a=atan2(Y,X),fora=n>q.r,livre_=A(virar(a-q.vao))<c.vao;if(livre_||!livre(p)||A(n-q.r)>c.grosso+raio(p)*.4||(q.pegou.get(p)||0)>this.ms)continue;q.pegou.set(p,this.ms+c.entre);this.pegos.add(p);fere(this,p,c.dano);empurra(p,cos(a)*(fora?1:-1),sin(a)*(fora?1:-1),fora?34:18)}
   if(m>=c.aperto){som('rupture');triggerScreenShake(12,300);espalha(q.x,q.y,24,80,[...MARMORE,...POEIRA]);for(const p of herois())if(hypot(p.x-q.x,(p.y-q.y)/.76)<q.r+c.grosso+4){this.pegos.add(p);fere(this,p,c.esmaga);p.venenoT=max(p.venenoT||0,1500)}this.parte('fim')}
  }
  /* As pedras que ficam de pé procuram um lugar longe das outras e das estátuas. */
  ondeCai(p,[de,ate],fica){
   let melhor=null,folga=-1;for(let v=0;v<(fica?14:1);v++){const a=rnd(0,PI*2),n=rnd(de,ate),o=dentro(p.x+cos(a)*n,p.y+sin(a)*n*.8,34),d=fica?min(170,...[...V()?.abrigos||[],...cobertura(),...pedras.filter(q=>q.fica)].map(q=>hypot(q.x-o.x,q.y-o.y))):0;if(d>folga){folga=d;melhor=o}}
   return melhor;
  }
  /* ── Obra-prima: chove estátua, algumas ficam de pé e, quando os olhos acendem, só elas protegem ── */
  obra(dt,px,py,dx,dy){
   const c=CFG.obra,m=this.subMs;this.olha(dx,dy);
   if(this.sub===''){
    while(this.caiu<c.pedras&&this.ms>=this.proxima){const i=this.caiu++,h=herois(),p=h[i%max(1,h.length)]||this,fica=c.cobre.includes(i),o=this.ondeCai(p,fica?[110,190]:i%2?[0,0]:[60,210],fica);this.proxima+=c.entre;pedras.push({x:o.x,y:o.y,ms:-c.aviso,dono:this,fica,i,gira:F(rnd(0,8))})}
    if(this.caiu>=c.pedras&&this.ms>=this.proxima+c.aviso-c.entre){this.parte('encolhe');som('windup');voz('abre');grita(this,'ESCONDA-SE ATRÁS DE UMA PEDRA!')}
    return;
   }
   if(this.sub==='encolhe'){this.encara(u01(m/c.encolhe),false,c.alcance);if(m>=c.encolhe){this.parte('clarao');this.brilho=1;voz('grito');voz('raio');torcida(1);triggerScreenShake(14,c.clarao)}return}
   if(this.sub==='clarao'){
    this.brilho=max(0,this.brilho-dt*1.4);const o=this.encara(1,true,c.alcance);for(const p of herois())if(!this.pegos.has(p)&&V()?.vePessoa(o,p)){this.pegos.add(p);V().petrifica(p,c.pedra,V().parteDe(p,c.vida,c.dano2))}
    if(m>=c.clarao){this.apaga();quebraCobertura();this.parte('fim')}return;
   }
   if(m>=c.volta){if(this.pegos.size)this.fim();else this.cansa(c.cansa,'VISTA CANSADA')}
  }

  takeDmg(a){
   if(this.intocavel){if(!(this._avisou>performance.now())){this._avisou=performance.now()+260;espalha(this.x,this.y-40,5,40,LUZ)}return 0}
   if(typeof BossModifierSystem!=='undefined')a=BossModifierSystem.levouDano(this,a);
   if(this.aberto)a*=1.25;
   this.hp-=a;this.flashTimer=110;spawnParts(this.x,this.y-50,this.phase2?'#b7cbe2':'#e9dcd6',4,40);
   if(a>this.maxHp*.02&&this.dorCd<=0){this.dorCd=1400;this.dor=200}
   if(this.hp<=0&&this.phase2&&typeof BossModifierSystem!=='undefined')BossModifierSystem.pagarBonus(this.xpVal,this.x,this.y);
   return a;
  }
  _dropLoot(){this.apaga();limpa();espalha(this.x,this.y,40,140,MARMORE);torcida(1);g.MXKraken?.espolio(this,'medusa','Medusa','#c06bff',30,'escama_gorgona','derrotada')}
  /* ── Desenho ── */
  lado_(){const l=this.dir==='left'||this.dir==='right';return {dir:l?'side':this.dir==='up'?'north':'south',vira:l&&this.facing>0}}
  pose(){
   const m=this.ms,s=this.subMs,t=this.t,f=this.phase2&&!(this.est==='vira'&&this.sub==='racha')?'2':'',c=CFG[this.est],a=c?.arma;if(this.frozen)return ['tonto'+f,0];
   switch(this.est){
    case 'chega':return ['chega',quadroEm(m,[[0,0],[300,2],[620,5.5],[880,7.4],[1150,10.9]])];
    case 'anda':return this.parado?['idle'+f,t/125]:['walk'+f,this.anda_/11];
    case 'martelo':return ['martelo',quadroEm(m,[[0,0],[a*.5,2.4],[a-50,2.95],[a,3],[a+230,4.9],[a+c.entre-190,7],[a+c.entre-30,7.95],[a+c.entre,8],[a+c.entre+300,9.9],[a+c.entre+c.volta,11.9]])];
    case 'bloco':{const [u,v]=c.toques;return ['bloco',quadroEm(m,[[0,0],[u-60,2.9],[u,3],[u+90,4],[v-60,4.9],[v,5],[v+90,6],[a-160,8.9],[a-30,9.9],[a,10],[a+330,12.4],[a+c.volta,13.9]])]}
    case 'solta':return ['solta',quadroEm(m,[[0,0],[a*.45,2],[a-150,3.9],[a-60,4.9],[a,5],[a+260,6.9],[a+c.volta,9.9]])];
    case 'conta':return this.sub==='conta'?['conta',s/(c.contas[this.volta_]/12)]:['olha',s<c.olha-130?quadroEm(s,[[0,0],[70,1]])+(s>70?s/90%5.9:0):quadroEm(s,[[c.olha-130,7],[c.olha,7.9]])];
    case 'gira':return ['gira',this.sub===''?quadroEm(s,[[0,0],[a*.5,1.9],[a,2.9]]):this.sub==='vai'?3+s/c.vai*3.9:this.sub==='meio'?quadroEm(s,[[0,6.9],[c.entre*.5,2],[c.entre,2.9]]):this.sub==='vem'?3+s/c.vai*3.9:quadroEm(s,[[0,7],[c.volta,9.9]])];
    case 'esculpe':{const [u,v,w]=c.toques;return ['esculpe',quadroEm(m,[[0,0],[u-70,1.9],[u,2],[u+110,3],[v-70,3.9],[v,4],[v+110,5],[w-70,5.9],[w,6],[a-520,7],[a-140,8.9],[a,9.4],[a+c.volta,11.9]])]}
    case 'vira':return this.sub==='racha'?['vira',quadroEm(s,[[0,0],[500,2.6],[c.racha,9.9]])]:['vira2',s<430?quadroEm(s,[[0,0],[300,2.4],[430,4]]):s<1300?5+s/80%5:quadroEm(s,[[1300,9],[c.urra,11.9]])];
    case 'arpao':return this.sub===''?['arpao2',quadroEm(s,[[0,0],[a*.7,2.8],[a,3.9]])]:this.sub==='voa'?['voa2',t/70]:this.sub==='volta'?['arpao2',quadroEm(s,[[0,3.9],[c.volta,0]])]:['arpao2',4+s/80%5.9];
    case 'espelhos':{const u=m-c.solta;return ['cacos2',u<0?quadroEm(m,[[0,0],[c.solta*.6,2.4],[c.solta,3.9]]):u<240?4+u/121:quadroEm(u,[[240,6],[700,8]])+(u>700?t/160%1.9:0)]}
    case 'pente':return ['pente2',this.sub==='volta'?quadroEm(s,[[0,9.4],[c.volta,10.9]]):m<a?quadroEm(m,[[0,0],[a*.5,2.4],[a-130,3.9],[a,5]]):this.sub==='preso'?4+s/70%5.9:4+m/110%5.9];
    case 'aperta':return ['aperta2',m<a?quadroEm(m,[[0,0],[a*.6,2.4],[a,3.4]]):this.sub==='fim'?7-s/c.volta*5:quadroEm(m,[[a,3.4],[a+c.aperto*.5,4.6]])+(m>a+c.aperto*.5?t/80%2.9:0)];
    case 'obra':return ['obra2',this.sub===''?(m<300?m/300:1+t/170%4.9):this.sub==='encolhe'?quadroEm(s,[[0,5],[260,6.4],[c.encolhe,7.9]]):this.sub==='clarao'?8+s/90%3.9:4-s/c.volta*4];
    case 'tonto':return ['tonto'+f,t/150];
   }
   return ['idle'+f,t/125];
  }
  boca(n){const [e,i]=this._pose||this.pose(),{dir,vira}=this.lado_();return ponto(n,e,i,dir,vira,this.x,this.y+CFG.pe)}
  pinta(c){let [e,i]=this._pose,{dir,vira}=this.lado_();quadro(c,e,i,dir,vira,this.x+(this.dor>0?sin(this.t*.09)*3:0),this.y+CFG.pe)}
  draw(t){
   const c=ctx;this._pose=this.pose();const f=q=>this.pinta(q),lingua=this.est==='arpao'&&this.sub!=='',n=F(this._pose[1]),varre=this.est==='gira'&&!this.frozen&&n>0&&n<9,tras=lingua?sin(this.ang)<-.2:varre&&sin(anguloDaCauda(this))<0;
   const extra=()=>{if(lingua)pintaLingua(c,this);if(varre)pintaCauda(c,this)};
   if(tras)extra();
   if(g.MXBodyFx)g.MXBodyFx.paint(this,c,t,f,{lado:200,cima:330,baixo:70,pe:CFG.pe});else f(c);
   if(!tras)extra();
   if(this.brilho>0&&(this.est==='vira'||this.est==='obra')){const q=this.boca('rosto');raios(c,q.x,q.y,this.brilho)}
   const q=Z.D()?.mapa[this.phase2?'idle2':'idle']?.[0]?.[0],alto=(q?-q[5]*CFG.esc-CFG.pe:190)+14;this.topo=mist(this.topo??alto,this.est==='tonto'?alto-40:alto,.12);const y=this.y-this.topo;
   drawHPBar(this.x,y,this.hp/this.maxHp,116);if(typeof BossHUD!=='undefined')BossHUD.ancorar(this,this.x,y-8);
   if(typeof bossHudCobrindo==='undefined'||!bossHudCobrindo){c.save();c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle='#e8c6ff';c.fillText('MEDUSA',this.x,y-10);c.restore()}
  }
 }
 /* Raios de pixel que saem do rosto quando a máscara quebra e no clarão. */
 function raios(c,x,y,k){c.save();for(let i=0;i<16;i++){const a=i*.3927,l=40+150*(1-k)+(i%3)*24;c.globalAlpha=k;for(let d=16;d<l;d+=10)box(c,x+cos(a)*d-3,y+sin(a)*d-3,i%2?6:4,i%2?6:4,i%3?'#ffffff':'#e07bff')}c.restore()}
 /* O que é comprido demais para a folha é desenhado ao vivo, com o pixel do mesmo tamanho do corpo dela. */
 const PX=CFG.esc;
 /* Sombra rente ao chão, embaixo de um corpo comprido. */
 function rente(c,l,alfa=.28,cai=6){c.globalAlpha=alfa;for(let i=0;i<l.length;i++){const [x,y,r]=l[i];box(c,x-r*1.05,y+cai,r*2.1,max(3,r*.62),'#120816')}c.globalAlpha=1}
 /* Língua: cai da boca num arco, corre rente ao chão pela faixa avisada e volta enrolando. */
 function caminhoDaLingua(b){
  const q=CFG.arpao,s=b.subMs,o=b.boca('boca'),ca=cos(b.ang),sa=sin(b.ang),p=b.sub==='puxa'&&b.preso,chao=d=>[b.x+ca*d,b.y+8+sa*d];
  let L,mola=0,onda=0;
  if(b.sub==='vai'){const k=u01(s/q.vai);L=b.len*(1-(1-k)**1.7);onda=20*(1-k)+5}
  else if(b.sub==='prende'){L=b.len;mola=13*Math.exp(-s/130)}
  else if(b.sub==='voa')L=max(30,b.voo+46-hypot(b.x-b.de.x,b.y-b.de.y));
  else if(p){L=hypot(p.x-b.x,p.y-b.y-8);mola=3}
  else{const k=u01(s/q.volta);L=(b.lingua_||90)*(1-k)**1.4;onda=16*sin(k*PI)}
  if(b.sub!=='volta')b.lingua_=min(L,420);if(L<16)return null;
  const N=30,[x0,y0]=chao(0),X=o.x-x0,Y=o.y-y0,D=min(L,190),l=[];
  for(let i=0;i<=N;i++){
   const u=i/N,d=L*u,[x,y]=p?[mist(x0,p.x,u),mist(y0,p.y-6,u)]:chao(d),cai=(1-min(1,d/D))**2.1,env=sin(min(1,u*1.12)*PI)**.7,w=sin(u*8.5-b.t*.034)*onda*env+sin(u*PI*3)*cos(s*.06)*mola*env;
   // Gomos correm para a boca enquanto ela puxa.
   const gomo=p||b.sub==='voa'?3.4*Math.exp(-((((u*2.4+b.t*.0042)%1-.5)/.13)**2)):0;
   l.push([x+X*cai-sa*w,y+Y*cai-9*(1-cai)+ca*w*.8,mist(8,4.4,u**.6)+gomo*(1-u*.4),x,y]);
  }
  return l;
 }
 function pintaLingua(c,b){
  const l=caminhoDaLingua(b);if(!l)return;c.globalAlpha=.3;for(let i=3;i<l.length;i++)box(c,l[i][3]-7,l[i][4]+2,14,4,'#120816');c.globalAlpha=1;
  g.MXSerpe.corpo(c,l,{pele:'lingua',px:PX,brilho:b.t*.03});const z=l.length-1,a=atan2(l[z][1]-l[z-2][1],l[z][0]-l[z-2][0]);
  if(b.sub!=='puxa')g.MXSerpe.ponta(c,['prende','voa'].includes(b.sub)||F(b.t/60)%2?'lingua1':'lingua0',l[z][0],l[z][1],a,{esc:PX});
  if(b.sub!=='vai')for(let i=4;i<z;i+=6){const k=(b.t*.0022+i*.37)%1;c.globalAlpha=1-k;box(c,l[i][0]-1.5,mist(l[i][1]+l[i][2],l[i][4]+4,k*k),3,5,'#ffb0a8')}c.globalAlpha=1;
 }
 /* Cauda comprida: enrola para trás, chicoteia com a ponta atrasada e passa do ponto quando freia. */
 function anguloDaCauda(b){
  const q=CFG.gira,l=b.lado,s=b.subMs;
  if(b.sub==='')return b.ang-l*(q.abre+.34*suave(u01(s/(q.arma*.7)))*(1-u01((s-q.arma*.86)/(q.arma*.14))));
  // Entre as duas varridas a base recua um pouco até o começo da volta.
  if(b.sub==='meio')return b.ang+l*(q.abre-(q.abre*2-PI)*suave(u01(s/q.entre)));
  return b.teta;
 }
 function caudaViva(b){
  const q=CFG.gira,s=b.subMs,l=b.lado,vira=b.sub==='vai'||b.sub==='vem',k=vira?u01(s/q.vai):0,m=u01(s/(b.sub==='meio'?q.entre:q.volta)),teta=anguloDaCauda(b);
  const atraso=b.sub===''?.5*suave(u01(s/q.arma)):vira?.5+.62*sin(k*PI)-.3*k:m<.26?mist(.2,-.46,suave(m/.26)):mist(-.46,.5,suave((m-.26)/.74));
  const len=(q.len-26)*(b.sub===''?mist(.3,1,suave(u01((s-160)/(q.arma*.55)))):b.sub==='fim'?1-.7*suave(m):b.sub==='meio'?1-.1*sin(m*PI):1),P=[],treme=vira?0:sin(b.t*.09)*.03;
  for(let i=0;i<=26;i++){const u=i/26,a=teta-l*atraso*u**1.7+treme*u*u+sin(u*6.4-b.t*.012)*(vira?.03:.11)*u,d=mist(2,len,u),alto=(vira?20*sin(u*PI)**1.2:7*sin(u*PI))+(vira?0:17*u01((u-.82)/.18)**1.5),x=b.x+cos(a)*d,y=b.y+14+sin(a)*d*.82;P.push([x,y-alto,mist(16.6,4.4,u**1.25),x,y])}
  return {P,teta,vira,k,len,atraso};
 }
 function pintaCauda(c,b){
  const {P,teta,vira,k,len,atraso}=caudaViva(b),l=b.lado,z=P.length-1;c.globalAlpha=.3;for(let i=2;i<=z;i++)box(c,P[i][3]-P[i][2],P[i][4]+7,P[i][2]*2,max(3,P[i][2]*.6),'#120816');
  // Riscos de vento atrás da ponta, afinando.
  if(vira)for(const [f,w,o] of [[1.03,5,.75],[.86,4,.5],[.68,3,.34]]){const n=R(34*sin(k*PI));for(let i=0;i<n;i++){const v=i/n,a=teta-l*(atraso*f**1.7+.05+v*1.15*sin(k*PI)),d=len*f,h=max(2,w*(1-v));c.globalAlpha=o*(1-v);box(c,b.x+cos(a)*d-h,b.y+8+sin(a)*d*.82-h/2,h*2,h,i<3?'#ffffff':'#c9f0c4')}}
  c.globalAlpha=1;g.MXSerpe.corpo(c,P,{pele:'cauda',px:PX,emenda:1});const a=atan2(P[z][1]-P[z-2][1],P[z][0]-P[z-2][0]);g.MXSerpe.ponta(c,'guizo',P[z][0]+cos(a)*3,P[z][1]+sin(a)*3,a,{esc:PX});
 }
 /* Cobra arremessada: gira no ar e cai de barriga. */
 function pintaVoo(c,q){
  const k=u01(q.ms/CFG.solta.voa),x=mist(q.de.x,q.x,k),y=mist(q.de.y,q.y-8,k)-sin(k*PI)*86,t=q.gira*(.6+k*k*.3+k*7.4),l=[],n=16;
  for(let i=0;i<=n;i++){const u=i/n,X=(u-.5)*mist(66,92,k),Y=sin(u*6.6+q.ms*.022)*mist(13,9,k);l.push([x+X*cos(t)-Y*sin(t),y+(X*sin(t)+Y*cos(t))*.84,mist(2.6,6.6,u**.6)])}
  g.MXSerpe.inteira(c,l,{pele:'verde',px:PX,esc:PX,boca:F(q.ms/70)%2?2:1});
 }
 /* O que ainda não desenrolou depois da queda. */
 function pintaRolo(c,q){
  const falta=max(0,CFG.solta.de-q.s+q.l[0].s);if(falta<14||q.l[0].s>0)return;const o=q.l[0],n=20,l=[];
  for(let i=0;i<=n;i++){const u=i/n,a=q.ang+PI-(1-u)*falta/15,r=mist(8,21,falta/CFG.solta.de)*(.55+.45*(1-u));l.push([o.x+cos(a)*r*u01((1-u)*6),o.y+sin(a)*r*.62*u01((1-u)*6)-(1-u)*3,mist(3,6,u)])}
  rente(c,l,.2);g.MXSerpe.corpo(c,l,{pele:'verde',px:PX});
 }

 /* ═══ O que fica no chão ═══ */
 function quebra(q){
  const c=CFG.bloco;q.fim=true;som('rupture');voz('pedra');triggerScreenShake(12,300);espalha(q.x,q.y-24,34,120,MARMORE,1.3);
  if(!q.dono.dead)for(let i=0;i<c.lascas;i++)cacos.push({x:q.x-cos(q.a)*18,y:q.y-sin(q.a)*14,a:q.a+PI+(i/(c.lascas-1)*2-1)*c.abre,d:0,ms:0,dono:q.dono,i});
 }
 const cobertura=()=>V()?.extras||[];
 function quebraCobertura(){for(const e of cobertura()){espalha(e.x,e.y-26,22,90,MARMORE,1.2);voz('pedra')}cobertura().length=0}
 const olhando=q=>q.dono.est==='conta'&&q.dono.sub==='olha';
 const passo=new Map();
 function tick(dt){
  const ms=dt*1000;for(const l of LISTAS)for(const q of l)q.ms+=ms;faiscas.anda(ms);
  // Quanto cada herói andou neste quadro. Salto grande é teleporte, não passo.
  for(const p of herois()){const u=passo.get(p)||{x:p.x,y:p.y};let dx=p.x-u.x,dy=p.y-u.y;if(hypot(dx,dy)>46)dx=dy=0;passo.set(p,{x:p.x,y:p.y,dx,dy})}
  for(const q of blocos){
   const c=CFG.bloco;if(q.est==='sobe'){q.alto+=((q.toque>1?1:.5)-q.alto)*min(1,dt*14);if(q.dono.est!=='bloco')q.fim=true;continue}
   q.d+=c.vel*dt;q.x+=cos(q.a)*c.vel*dt;q.y+=sin(q.a)*c.vel*dt;if(F(q.ms/40)!==F((q.ms-ms)/40))espalha(q.x-cos(q.a)*20,q.y+4,3,34,POEIRA);
   if(!q.dono.dead)for(const p of herois())if(!q.pegos.has(p)&&livre(p)&&hypot(p.x-q.x,(p.y-q.y)*1.15)<c.raio+raio(p)*.55){q.pegos.add(p);const s=(p.y-q.y)*cos(q.a)-(p.x-q.x)*sin(q.a)<0?-1:1;fere(q.dono,p,c.dano);empurra(p,cos(q.a)*.7-sin(q.a)*s*.6,sin(q.a)*.7+cos(q.a)*s*.6,c.joga)}
   for(const e of V()?.inteiros()||[])if(!q.fim&&hypot(e.x-q.x,e.y-q.y)<c.raio+e.radius*.8){V().baterNoAbrigo(e);quebra(q)}
   if(!q.fim&&q.d>=q.n)quebra(q);
  }
  tira(blocos,q=>q.fim||q.dono.dead);
  for(const q of cacos){const c=CFG.bloco;q.d+=c.velL*dt;const x=q.x+cos(q.a)*q.d,y=q.y+sin(q.a)*q.d*.86;for(const p of herois())if(livre(p)&&!q.fim&&hypot(p.x-x,p.y-y)<c.raioL+raio(p)*.55){q.fim=true;fere(q.dono,p,c.danoL);espalha(x,y,8,40,MARMORE)}if(q.d>c.alcL)q.fim=true}
  tira(cacos,q=>q.fim||q.dono.dead);
  for(const q of cinzeis)if(!q.foi&&q.ms>=0){q.foi=true;const c=CFG.conta;voz('cinzel');espalha(q.x,q.y,9,50,[...FAISCA,...MARMORE]);triggerScreenShake(3,90);if(!q.dono.dead)for(const p of herois())if(livre(p)&&S().noElipse(p,q.x,q.y,c.rx,c.ry))fere(q.dono,p,c.cinzel)}
  tira(cinzeis,q=>q.ms>900||q.dono.dead&&!q.foi);
  andaTrancas(dt,ms);andaCopias(dt,ms);
  for(const q of espelhos)if(!q.foi&&q.ms>=0){q.foi=true;voz('cinzel');espalha(q.x,q.y,10,50,LOUCA);triggerScreenShake(3,90)}else if(q.fim||q.dono.dead||q.dono.est!=='espelhos'){q.some=true;espalha(q.x,q.y-20,14,70,LOUCA);voz('lamina')}
  tira(espelhos,q=>q.some);
  for(const q of dentes)if(!q.foi&&q.ms>=0){const c=CFG.pente;q.foi=true;if(F(q.x+q.y)%4===0){espalha(q.x,q.y,5,46,[...MARMORE,...COBRA]);som('hit')}if(!q.dono.dead)for(const p of herois())if(livre(p)&&!((q.dono.picou.get(p)||0)>q.dono.t)&&S().noElipse(p,q.x,q.y,c.rx,c.ry)){q.dono.picou.set(p,q.dono.t+320);vira_(q.dono,p,atan2(p.y-q.y,p.x-q.x),c.dano,c.joga);p.venenoT=max(p.venenoT||0,1200)}}
  tira(dentes,q=>q.ms>CFG.pente.vive||q.ms<0&&(q.dono.dead||q.dono.est!=='pente'));
  for(const q of pedras)if(!q.foi&&q.ms>=0){
   q.foi=true;const c=CFG.obra;som('rupture');triggerScreenShake(q.fica?10:6,200);espalha(q.x,q.y,q.fica?16:24,90,[...MARMORE,...POEIRA],1.1);if(q.dono.dead)continue;
   for(const p of herois())if(livre(p)&&S().noElipse(p,q.x,q.y,c.rx,c.ry))vira_(q.dono,p,atan2(p.y-q.y,p.x-q.x),c.dano,c.joga);
   if(q.fica)cobertura().push({x:q.x,y:q.y,radius:25,type:'abrigo',estado:'inteiro',ms:0,dead:false,golpes:0,solto:true});
  }
  tira(pedras,q=>q.foi||q.dono.dead||q.dono.est!=='obra');
  tira(cobertura(),e=>{if(e.estado!=='caco')return false;espalha(e.x,e.y-20,18,80,MARMORE);return true});
  if(cobertura().length&&(!viva()||viva().est!=='obra'))quebraCobertura();
 }
 /* A trança segue exatamente o caminho do herói, um pouco atrás, e cresce. Cruzar o próprio rastro machuca. */
 function andaTrancas(dt,ms){
  const c=CFG.solta;
  for(const q of trancas){
   const p=q.p,u=q.l.at(-1);if(p.dead||q.dono.dead||q.dono.est==='vira'){q.fim=true;continue}
   if(hypot(p.x-u.x,p.y-u.y)>7)q.l.push({x:p.x,y:p.y+6,s:u.s+hypot(p.x-u.x,p.y+6-u.y)});
   if(q.est==='voa'){if(q.ms>=c.voa){q.est='segue';q.ms=0;espalha(q.x,q.y,10,46,[...POEIRA,...COBRA]);som('hit')}continue}
   if(q.ms>c.dura){q.fim=true;const l=corpoDaTranca(q);for(let i=0;i<l.length;i+=3)espalha(l[i][0],l[i][1],4,34,MARMORE);voz('pedra');continue}
   const total=q.l.at(-1).s;if(!olhando(q))q.s=min(total,q.s+max(c.minimo,(total-q.s)/c.atraso)*dt);
   while(q.l.length>3&&q.l[1].s<q.s-c.ate-40)q.l.shift();
   const o=noRastro(q,q.s),v=noRastro(q,q.s-14);q.x=o.x;q.y=o.y;if(hypot(o.x-v.x,o.y-v.y)>2)q.ang=atan2(o.y-v.y,o.x-v.x);
   q.cd-=ms;if(q.cd<=0&&livre(p)&&!olhando(q)){const l=corpoDaTranca(q),r=c.raio+raio(p)*.45;if(l.some(k=>hypot(k[0]-p.x,k[1]-p.y-6)<r)){q.cd=c.entre;fere(q.dono,p,c.dano);p.venenoT=max(p.venenoT||0,1500);espalha(p.x,p.y,10,46,VENENO);voz('sibilo')}}
  }
  tira(trancas,q=>q.fim);
 }
 function noRastro(q,s){const l=q.l;if(s<=l[0].s)return l[0];for(let i=1;i<l.length;i++)if(s<=l[i].s){const a=l[i-1],b=l[i],k=(s-a.s)/(b.s-a.s||1);return {x:mist(a.x,b.x,k),y:mist(a.y,b.y,k)}}return l.at(-1)}
 function corpoDaTranca(q){const c=CFG.solta,L=min(q.s-q.l[0].s,mist(c.de,c.ate,u01(q.ms/(c.dura*.8)))),n=max(3,F(L/11)),l=[];for(let i=0;i<=n;i++){const u=i/n,o=noRastro(q,q.s-L*(1-u)),w=sin(u*L*.07-q.ms*.012)*4*sin(u*PI);l.push([o.x+w*sin(q.ang),o.y+w*cos(q.ang),mist(1.8,c.raio,u**.7)])}
  // Duas passadas de média tiram as quinas de quem virou de repente.
  for(let v=0;v<2;v++)for(let i=1;i<n;i++){l[i][0]=(l[i-1][0]+l[i][0]*2+l[i+1][0])/4;l[i][1]=(l[i-1][1]+l[i][1]*2+l[i+1][1])/4}return l}
 /* Cópias: cada uma repete o passo do herói num espelho diferente. Se duas se batem, as duas quebram. */
 function andaCopias(dt,ms){
  const c=CFG.esculpe;
  for(const q of copias){
   const p=q.p,u=passo.get(p);if(q.dono.dead||q.dono.est==='vira'){q.quebra=true;continue}if(q.est==='nasce')continue;
   const pare=olhando(q),d=hypot(p.x-q.x,p.y-q.y)||1;let vx=(u?.dx||0)*q.e[0],vy=(u?.dy||0)*q.e[1];if(!pare&&q.ms<c.dura){vx+=(p.x-q.x)/d*c.rasteja*dt;vy+=(p.y-q.y)/d*c.rasteja*dt}else if(pare)vx=vy=0;
   const o=dentro(q.x+vx,q.y+vy,16),n=hypot(o.x-q.x,o.y-q.y);q.x=o.x;q.y=o.y;q.anda+=n;if(n>.7)q.dir=A(vx)>A(vy)?(vx<0?'left':'right'):vy<0?'up':'down';
   if(!p.dead&&livre(p)&&hypot(p.x-q.x,p.y-q.y)<c.raio+raio(p)*.5){q.quebra=true;fere(q.dono,p,c.contato);continue}
   for(const e of V()?.inteiros()||[])if(hypot(e.x-q.x,e.y-q.y)<e.radius+8)q.quebra=true;
   for(const k of copias)if(k!==q&&k.est!=='nasce'&&hypot(k.x-q.x,k.y-q.y)<c.raio*1.7)q.quebra=k.quebra=true;
   if(q.ms>=c.dura+c.avisa){q.quebra=true;som('rupture');triggerScreenShake(8,220);espalha(q.x,q.y-20,20,130,LUZ);for(const h of herois())if(livre(h)&&S().noElipse(h,q.x,q.y,c.estoura,c.estoura*.72))vira_(q.dono,h,atan2(h.y-q.y,h.x-q.x),c.dano,c.joga)}
  }
  for(const q of copias)if(q.quebra){espalha(q.x,q.y-22,24,80,MARMORE,1.2);voz('pedra')}
  tira(copias,q=>q.quebra);
 }
 const viva=()=>typeof bossMajor!=='undefined'&&bossMajor?.type==='boss_medusa'&&!bossMajor.dead?bossMajor:null;
 const TOM=k=>k>.72&&F(performance.now()/70)%2?'#fff0c8':'#ff6f58';
 const pingos=(c,a,b,k,e=5,passo_=14)=>{const n=hypot(b.x-a.x,b.y-a.y),q=TOM(k);for(let d=0;d<n;d+=passo_)box(c,mist(a.x,b.x,d/n)-e/2,mist(a.y,b.y,d/n)-e/2,e,e,q)};
 function under(c,t){
  const K=S(),b=viva();if(!K)return;
  for(const q of blocos){
   const z=CFG.bloco;if(q.est==='sobe'&&q.toque>1){
    const k=u01((q.dono.ms-z.toques[1])/(z.arma-z.toques[1]));K.faixa(c,q.x,q.y,q.a,q.n,z.raio,k);const X=q.x+cos(q.a)*q.n,Y=q.y+sin(q.a)*q.n;
    c.globalAlpha=.25+.4*k;for(let i=0;i<z.lascas;i++){const a=q.a+PI+(i/(z.lascas-1)*2-1)*z.abre;for(let d=30;d<z.alcL;d+=22)box(c,X+cos(a)*d-2,Y+sin(a)*d*.86-2,4,4,TOM(k))}c.globalAlpha=1;
   }
   buraco(c,q.x,q.y,q.est==='sobe'?q.alto:0);if(q.est==='corre')sombra(c,q.x,q.y+4,34,9,.36);
  }
  for(const q of cinzeis)if(!q.foi)K.elipse(c,q.x,q.y,CFG.conta.rx,CFG.conta.ry,u01(1+q.ms/q.aviso));
  for(const q of pedras)if(!q.foi)K.elipse(c,q.x,q.y,CFG.obra.rx,CFG.obra.ry,u01(1+q.ms/CFG.obra.aviso));
  for(const e of cobertura())sombra(c,e.x,e.y+6,32,8,.34);
  for(const q of dentes)if(q.ms>-CFG.pente.aviso&&q.ms<0)cova(c,q.x,q.y,1+q.ms/CFG.pente.aviso);
  for(const q of copias){sombra(c,q.x,q.y+12,15,4,.3);if(q.est==='viva'&&q.ms>CFG.esculpe.dura)K.elipse(c,q.x,q.y+6,CFG.esculpe.estoura,CFG.esculpe.estoura*.72,u01((q.ms-CFG.esculpe.dura)/CFG.esculpe.avisa))}
  for(const q of trancas){
   if(q.est==='voa'){const k=u01(q.ms/CFG.solta.voa);K.elipse(c,q.x,q.y,26,18,k);sombra(c,mist(q.de.x,q.x,k),mist(q.dono.y+CFG.pe,q.y,k),30,8,.34);continue}
   pintaRolo(c,q);
   // O rastro que ela ainda vai percorrer fica marcado no chão.
   c.globalAlpha=.55;for(let s=q.s+12;s<q.l.at(-1).s;s+=15){const o=noRastro(q,s);box(c,o.x-2,o.y-1,5,3,'#a6e650')}c.globalAlpha=1;
   const l=corpoDaTranca(q),fim=q.ms>CFG.solta.dura-600;rente(c,l,.3);
   // O pescoço ergue a cabeça do chão, e mais ainda quando o herói está ao alcance.
   const pele=fim&&F(q.ms/80)%2?'pedra':'verde',perto=hypot(q.p.x-q.x,q.p.y-q.y)<74,z=l.length-1;q.ergue=mist(q.ergue??0,perto?17:9,.15);
   for(let i=max(0,z-4);i<=z;i++)l[i][1]-=q.ergue*suave((i-z+4)/4);
   g.MXSerpe.corpo(c,l,{pele,px:PX});g.MXSerpe.cabeca(c,l[z][0],l[z][1]-1,q.ang,{pele,boca:q.cd>CFG.solta.entre-260||perto&&F(q.ms/150)%2?2:F(q.ms/240)%3===0?1:0,esc:PX});
  }
  if(!b)return;const m=b.ms,s=b.subMs,y=b.y+CFG.pe;sombra(c,b.x,y+2,62,13,.34);
  switch(b.est){
   case 'martelo':{const q=CFG.martelo;if(!b.feito)K.leque(c,b.x,b.y+8,b.ang,q.abre,0,q.raio,m/q.arma);else if(b.feito===1&&b.alvo)K.elipse(c,b.alvo.x,b.alvo.y,q.rx,q.ry,u01((m-q.arma)/q.entre));else if(b.alvo)rachadura(c,b.alvo.x,b.alvo.y,u01(1-(m-q.arma-q.entre)/q.volta));break}
   case 'gira':{const q=CFG.gira;if(b.sub==='')K.leque(c,b.x,b.y+10,b.ang,q.abre,q.de,q.len,s/q.arma);else if(b.sub==='meio')K.leque(c,b.x,b.y+10,b.ang+PI,q.abre,q.de,q.len,s/q.entre);break}
   case 'arpao':{const q=CFG.arpao;if(b.sub==='')K.faixa(c,b.x,b.y+8,b.ang,b.len||0,q.larg,s/q.arma);else if(b.sub==='prende')K.faixa(c,b.x,b.y+8,b.ang,b.len,q.largo,s/q.prende);break}
   case 'espelhos':if(b.rota)pintaLuz(c,b,t);break;
   case 'aperta':if(b.anel)for(const parte of arcos(b.anel))rente(c,parte.l,.3,9);if(b.anel&&m<CFG.aperta.arma){const q=b.anel,k=m/CFG.aperta.arma;c.globalAlpha=.4+.5*k;for(let i=0;i<54;i++){const a=i/54*PI*2;if(A(virar(a-q.vao))<CFG.aperta.vao)continue;box(c,q.x+cos(a)*q.r-3,q.y+sin(a)*q.r*.76-2,7,4,TOM(k))}c.globalAlpha=1}if(b.anel){cova(c,...raiz(b.anel));saida(c,b.anel,t)}break;
   case 'vira':if(b.sub==='urra'&&s<430)K.elipse(c,b.x,y,CFG.vira.raio*.7,CFG.vira.raio*.5,s/430);
  }
 }
 /* Buraco de onde o bloco sai: laje erguida em volta. */
 function buraco(c,x,y,k){if(k<=0)return;c.globalAlpha=min(1,k*2);for(let i=0;i<12;i++){const a=i*.5236,s=5+i%3*2;box(c,x+cos(a)*36-s/2,y+4+sin(a)*13-s/2,s+3,s,MARMORE[1+i%3])}c.globalAlpha=1}
 /* Marca miúda de onde cada cobra do pente vai sair. */
 function cova(c,x,y,k){
  const q=TOM(k),{rx,ry}=CFG.pente;c.globalAlpha=.45+.5*k;for(const u of [-1,1])for(const v of [-1,1]){box(c,x+u*rx*.8-(u>0?7:0),y+v*ry*.8-1,7,3,q);box(c,x+u*rx*.8-(u>0?2:0),y+v*ry*.8-(v>0?5:0),2,6,q)}
  const r=R(k*9);c.globalAlpha=.7;box(c,x-r,y-r*.35,r*2,max(2,r*.7),'#160a1c');c.globalAlpha=1;
 }
 function rachadura(c,x,y,k){c.save();c.globalAlpha=k*.9;for(let i=0;i<9;i++){let a=i*.698+.2,u=x,v=y;for(let d=0;d<9;d++){const w=max(2,6-d*.5);box(c,u-w/2,v-w/2,w+2,w,d<3?'#1c0f24':'#3a2440');u+=cos(a)*8;v+=sin(a)*5.6;a+=((i*7+d*5)%5-2)*.16}}c.restore()}
 /* Seta que mostra a fresta do anel. */
 function saida(c,q,t){const p=sin(t*.012)*5;for(const o of [0,13]){const X=q.x+cos(q.vao)*(q.r+8+o+p),Y=q.y+sin(q.vao)*(q.r+8+o+p)*.76;for(let i=-3;i<=3;i++){const k=(3-A(i))*3;box(c,X+cos(q.vao)*k-sin(q.vao)*i*4-2,Y+sin(q.vao)*k*.76+cos(q.vao)*i*4*.76-2,5,4,'#7fe8ff')}}}
 /* O olhar quicando: pontilhado no aviso, feixe grosso na hora. */
 function pintaLuz(c,b,t){
  const l=b.rota,q=CFG.espelhos,u=(b.ms-q.solta-q.voa)%(q.mira+q.brilha),k=u01(u/q.mira);
  if(!b.fogo){c.globalAlpha=.45+.5*k;for(let i=1;i<l.length;i++)pingos(c,l[i-1],l[i],k,i===3?7:5);c.globalAlpha=1;return}
  const f=1-u01((u-q.mira-q.brilha*.7)/(q.brilha*.3));c.save();for(let i=1;i<l.length;i++){const a=l[i-1],z=l[i],n=hypot(z.x-a.x,z.y-a.y),v=A(z.x-a.x)>A(z.y-a.y);for(let d=0;d<n;d+=6){const x=mist(a.x,z.x,d/n),y=mist(a.y,z.y,d/n),w=R((q.larg+3*sin(d*.12-t*.04))*f);for(const [e,p,o] of [[w,'#8a3fd6',.5],[w*.62,'#d79bff',.85],[w*.3,'#ffffff',1]]){c.globalAlpha=o;const h=max(2,e);v?box(c,x-3,y-h,7,h*2,p):box(c,x-h,y-3,h*2,7,p)}}}c.restore();
  const e=l.at(-1);for(let i=0;i<6;i++)box(c,e.x+rnd(-16,16),e.y+rnd(-12,12),4,4,LUZ[i%4]);
 }
 function ents(c,t){
  const l=[];
  for(const q of blocos)l.push({y:q.y+8,fn(){const sobe=q.est==='sobe',tr=sobe&&q.toque>1?sin(q.ms*.09)*1.5:0;c.save();if(sobe){c.beginPath();c.rect(q.x-60,q.y-160,120,170);c.clip()}peca(c,P.bloco,sobe?q.toque-1:2,q.x+tr,q.y+8+(sobe?(1-q.alto)*88:-A(sin(q.d*.04))*5),{esc:1.5,pe:60,vira:cos(q.a)>0});c.restore()}});
  for(const q of cacos)l.push({y:q.y+sin(q.a)*q.d,fn(){peca(c,P.lasca,q.ms/45+q.i,q.x+cos(q.a)*q.d,q.y+sin(q.a)*q.d*.86-14,{esc:1.5})}});
  for(const q of cinzeis)if(q.ms>-300)l.push({y:q.y+3,fn(){const z=q.foi?0:(-q.ms/300)*330;peca(c,P.cinzel,q.foi?1:0,q.x,q.y+4-z,{esc:1.5,pe:q.foi?52:50,alfa:q.foi?1-u01((q.ms-560)/340):1})}});
  for(const q of espelhos)l.push({y:q.y+2,fn(){if(q.ms<0){const k=1+q.ms/CFG.espelhos.voa;peca(c,P.lasca,k*14+q.i,mist(q.de.x,q.x,k),mist(q.de.y,q.y-14,k)-sin(k*PI)*90,{esc:2})}else peca(c,P.espelho,q.luz?3:t/220+q.i,q.x,q.y+4,{esc:1.4*min(1,.5+q.ms/160),pe:47})}});
  for(const q of dentes)if(q.ms>=0)l.push({y:q.y+4,fn(){const z=CFG.pente,i=q.ms<130?q.ms/44:q.ms<z.vive-120?3+(q.ms/80+q.i)%3:6+(q.ms-z.vive+120)/61;peca(c,P.dente,min(7.9,i),q.x,q.y+6,{esc:1.5,pe:62,vira:q.vira})}});
  for(const q of pedras)if(q.ms>-340)l.push({y:q.y+6,fn(){const z=(-q.ms/340)*430;q.fica?peca(c,P.bloco,0,q.x,q.y+8-z,{esc:1.5,pe:60}):peca(c,P.busto,q.gira+q.ms/60,q.x,q.y-22-z,{esc:1.5})}});
  for(const e of cobertura())l.push({y:e.y+8,fn(){peca(c,P.bloco,e.golpes?2:3,e.x,e.y+8,{esc:1.5,pe:60})}});
  for(const q of trancas)if(q.est==='voa')l.push({y:max(q.y,q.dono.y)+2,fn(){pintaVoo(c,q)}});
  for(const q of copias)l.push({y:q.y,fn(){pintaCopia(c,q)}});
  const b=viva();if(b?.anel)for(const parte of arcos(b.anel))l.push({y:parte.y,fn(){g.MXSerpe.corpo(c,parte.l,{pele:'alva',cresce:parte.s,emenda:parte.e,px:PX});if(parte.ponta)g.MXSerpe.ponta(c,'ferrao',...parte.ponta,{esc:PX})}});
  // As duas voltas da língua passam por cima de quem foi fisgado.
  if(b?.est==='arpao'&&b.sub==='puxa'&&b.preso){const p=b.preso;l.push({y:p.y+1,fn(){for(const [h,w] of [[-20,15],[-9,13]])g.MXSerpe.corpo(c,g.MXSerpe.curva(u=>[p.x+(u*2-1)*w,p.y+h+sin(u*PI)*7+(u-.5)*5,4.2-A(u-.5)*2],8),{pele:'lingua',px:PX,brilho:b.t*.05})}})}
  if(b?.anel){const [x,y]=raiz(b.anel);l.push({y:(y<b.anel.y?b.anel.y-b.anel.r*.4:b.anel.y+b.anel.r*.6)+.1,fn(){cova(c,x,y,true)}})}
  return l;
 }
 /* A cauda sai de um buraco na laje: fundo escuro atrás, cacos do piso na frente. */
 const raiz=q=>{const a=q.vao+CFG.aperta.vao;return [R(q.x+cos(a)*q.r),R(q.y+sin(a)*q.r*.76)]};
 function cova(c,x,y,frente){
  if(!frente){for(const [w,h,p] of [[62,14,'#1b1230'],[50,22,'#1b1230'],[52,10,'#0b0614'],[40,18,'#0b0614']])box(c,x-w/2,y+4-h/2,w,h,p);return}
  for(let i=0;i<9;i++){const u=i/4-1,h=6+(i*5%4);box(c,x+u*27-5,y+16-A(u)*11-h,10,h+2,'#1b1230');box(c,x+u*27-4,y+16-A(u)*11-h+1,8,h,'#4b3f6c');box(c,x+u*27-4,y+16-A(u)*11-h+1,i%2?5:8,2,'#8576a8')}
 }
 /* O anel vira pedaços ordenados pela altura na tela: quem está dentro fica entre a frente e o fundo. */
 function arcos(q){
  const z=CFG.aperta,n=44,todos=[],ate=q.k>=1?1:suave(q.k);for(let i=0;i<=n*ate;i++){const u=i/n,a=q.vao+z.vao+u*(PI*2-z.vao*2);const e=i/max(1,n*ate),w=q.r+sin(a*5+q.vao*9)*4*u,sobe=16*u01((e-.86)/.14)**1.6;todos.push([q.x+cos(a)*w,q.y+sin(a)*w*.76-sobe,mist(z.grosso,6.4,e**2.2)*min(1,.6+u*12),sin(a)])}
  const l=[];let at=[],s=(CFG.aperta.raio-q.r)*2.4,ini=s;for(let i=0;i<todos.length;i++){const p=todos[i],ant=todos[i-1];if(ant&&(ant[3]<0)!==(p[3]<0)&&at.length>1){at.push(p);l.push({l:at,y:ant[3]<0?q.y-q.r*.4:q.y+q.r*.6,s:ini,e:(l.length?1:0)|2});at=[ant];ini=s}if(ant)s+=hypot(p[0]-ant[0],p[1]-ant[1]);at.push(p)}
  if(at.length>1)l.push({l:at,y:at[at.length>>1][3]<0?q.y-q.r*.4:q.y+q.r*.6,s:ini,e:l.length?1:0});
  if(l.length&&todos.length>3){const [a,b]=todos.slice(-2),t=atan2(b[1]-a[1],b[0]-a[0]);l.at(-1).ponta=[b[0]+cos(t)*3,b[1]+sin(t)*3,t]}return l;
 }
 /* O herói em mármore. Cada quadro é pintado uma vez e guardado. */
 const moldes=new Map();
 function molde(im,n){
  let q=moldes.get(im);if(q)return q;if(typeof document==='undefined')return null;if(moldes.size>80)moldes.clear();
  const f=o=>{const t=document.createElement('canvas');t.width=t.height=n;const k=t.getContext('2d');k.imageSmoothingEnabled=false;o(k);return t};
  q=f(k=>{k.drawImage(im,0,0,n,n);k.globalCompositeOperation='saturation';k.fillStyle='#808080';k.fillRect(0,0,n,n);k.globalCompositeOperation='destination-in';k.drawImage(im,0,0,n,n);k.globalCompositeOperation='source-atop';const u=k.createLinearGradient(0,0,0,n);u.addColorStop(0,'rgba(255,250,240,.42)');u.addColorStop(1,'rgba(150,130,176,.3)');k.fillStyle=u;k.fillRect(0,0,n,n);k.globalCompositeOperation='overlay';k.fillStyle='#d8ccd6';k.fillRect(0,0,n,n);k.globalCompositeOperation='destination-in';k.drawImage(im,0,0,n,n)});
  // Fio escuro em volta, para a estátua não sumir na laje.
  const s=f(k=>{k.drawImage(q,0,0);k.globalCompositeOperation='source-in';k.fillStyle='#1c1226';k.fillRect(0,0,n,n)}),v=f(k=>{for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]])k.drawImage(s,x,y);k.drawImage(q,0,0)});q=v;
  moldes.set(im,q);return q;
 }
 function pintaCopia(c,q){
  const cls=q.p.classId||'mage',lado=q.dir==='left'||q.dir==='right',im=typeof heroImg==='function'?heroImg(cls,lado?'side':q.dir,F(q.anda/11),q.anda>3?'walkFrame':'idle'):null,conf=typeof HERO_IMG_SETS!=='undefined'&&HERO_IMG_SETS[cls]||{},n=conf.frame||48,pe=conf.feet||n-6,k=1.15,t=im&&molde(im,n);if(!t)return;
  const nasce=q.est==='nasce'?u01(q.ms/260):1,vira=q.dir==='right'?-1:1,fim=q.est==='viva'&&q.ms>CFG.esculpe.dura,tr=fim?sin(q.ms*.11)*2:0,x=R(q.x-n*k/2+tr),y=R(q.y+13-pe*k),h=n*nasce;
  c.save();c.imageSmoothingEnabled=false;c.translate(x+n*k/2,y);c.scale(vira,1);c.drawImage(t,0,n-h,n,h,-n*k/2,(n-h)*k,n*k,h*k);if(fim&&F(q.ms/90)%2){c.globalAlpha=.5;c.globalCompositeOperation='lighter';c.drawImage(t,-n*k/2,0,n*k,n*k)}c.restore();
  if(nasce<1)for(let i=0;i<5;i++)box(c,q.x-12+i*6,y+(n-h)*k-2-(i%2)*3,4,4,i%2?'#ffffff':'#fbcf6a');
 }
 const over=c=>faiscas.pinta(c);
 function limpa(){for(const l of LISTAS)l.length=0;cobertura().length=0;passo.clear()}
 function reset(){limpa();faiscas.l.length=0;moldes.clear();Z.fecha()}
 // Curtas de propósito: no celular cabem duas linhas.
 const DICA={conta:'Bata agora, mas prepare a freada.',solta:'Não cruze o seu próprio rastro.',gira:'Vá para trás dela, depois volte.',esculpe:'Faça uma cópia bater na outra.',bloco:'Fuja do bloco e das lascas.',arpao:'Saia da faixa da língua!',espelhos:'Saia de cima do pontilhado.',pente:'Passe pela falha das cobras.',aperta:'Saia pela fresta azul!',obra:'Decore onde ficou cada pedra.'};
 function hud(){
  const b=viva();if(!b)return null;
  const txt=b.aberto?'Agora! Ela não reage!':b.est==='conta'&&b.sub==='olha'?'NÃO SE MEXA com ela olhando!':b.est==='obra'&&['encolhe','clarao'].includes(b.sub)?'Para trás de uma pedra, já!':DICA[b.est]||(b.phase2?'Sem máscara, ela é mais rápida.':'Fique perto das estátuas.');
  return {detail:txt,progress:1-b.hp/b.maxHp};
 }
 /* Menus e conversa de entrada. `fase` escolhe o rosto e `esc`, o tamanho. */
 function retrato(c,x,y,t,{golpe=0,chega=1,fase=1,esc=CFG.esc}={}){
  const f=fase===2?'2':'';if(!img(f?'corpo_furia':'corpo')||!Z.D())return false;
  if(chega<1)return quadro(c,'walk'+f,t*9,'side',false,x+(1-chega)*150,y,{esc});
  return golpe>0?quadro(c,f?'vira2':'chega',mist(f?2:1,f?11.9:10.9,golpe),'side',false,x,y,{esc}):quadro(c,'idle'+f,t*7,'side',false,x,y,{esc});
 }
 g.BossMedusa=BossMedusa;
 g.MXMedusa={CFG,UM,DOIS,tick,under,ents,over,reset,hud,retrato,quadro,peca,ponto,img,Z,trilhaDeLuz,blocos,cacos,cinzeis,copias,trancas,espelhos,dentes,pedras,lascas:faiscas.l};
})(globalThis);
