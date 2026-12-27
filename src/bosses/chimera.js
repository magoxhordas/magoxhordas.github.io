/* Quimera: mini-chefe da onda 33 e chefe do Modo Chefão. Três cabeças no mesmo corpo de quatro patas:
   o leão se exibe, o bode resolve no chifre e no grito, e a serpente sai para trabalhar sozinha.
   Olhar qual cabeça acordou diz qual golpe vem. Quando o golpe termina, elas brigam entre si, e é
   a hora de bater. Com metade da vida a juba pega fogo, a plateia pede bis e as três atacam juntas.
   Arte: scripts/lib/quimera.cjs · medidas: chimera-frames.js (gerado). */
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,hypot,atan2,sqrt,PI}=Math,PLANO=.8;
 const {u01,mist,rnd,box,dentro,limites,mundo,herois,fere,empurra,virar,ateBorda,quadroEm,tira,sombra,lascas,atlas}=g.MXArena;
 const CFG=Object.freeze({
  esc:1.5,pe:22,vira:.5,perto:96,
  garra:{arma:440,golpes:[[0,.95,108,.34],[400,.95,108,.34],[1060,.72,152,.5]],volta:520,joga:76,descanso:3400,passo:150},
  coice:{arma:400,meio:.85,raio:138,dano:.44,joga:140,volta:440,descanso:2800,costas:230},
  arcos:{arma:900,arma2:520,voa:460,pousa:200,vezes:3,vezesF:4,min:130,max:330,zig:.5,alto:34,raio:68,dano:.42,joga:84,anel:[70,92],barra:176,reverencia:1700},
  voluta:{arma:980,passo:35,folga:106,ini:8,ate:272,cada:22,sobe:150,fica:480,dano:.46,perto:17,joga:30,bis:520,solta:460},
  bola:{arma:760,arma2:460,vai:640,raio:58,dano:.42,joga:60,barra:150,volta:460},
  berro:{arma:880,linhas:5,linhasF:7,vao:.37,letras:4,cada:150,vel:275,onda:16,dano:.24,joga:58,largo:19,bis:820,zonzo:1500},
  laco:{arma:820,rx:172,ry:112,dura:1700,corpo:250,dano:.36,joga:40,enche:680,cheio:420,danoP:.42,veneno:2600,volta:420},
  final:{arma:1080,passos:7,cada:680,gira:.36,de:62,ate:330,curva:1.05,largo:23,dano:.44,joga:44,dura:430,folego:1900},
  urro:{solta:760,volta:760,raio:190,empurra:100},
  barra:{vel:430,dano:.28,larg:20,dura:950},
  chama:{max:110,dura:1500},brasa:{dano:.055,cada:430},poca:{max:90,dura:3200,dano:.05,veneno:900},
 });
 const NOMES={garra:'PATADAS!',coice:'COICE!',arcos:'O LEÃO · PELOS ARCOS DE FOGO!',voluta:'O BODE · CHIFRES EM ESPIRAL!',bola:'TABELINHA DAS TRÊS!',berro:'O BODE · BÉÉÉÉÉ!',laco:'A SERPENTE · LAÇO DUPLO!',final:'GRANDE FINAL!'};
 const BRASA=['#ff8a24','#ffc247','#d9421c','#fff0a8','#8a1c18'],VENENO=['#58b03a','#a6e650','#2a6a2c','#eaffb0'],LAJE=['#736989','#a197ab','#4c4366','#2f2849','#d2c6cb'],OSSO=['#cbb088','#efe0b8','#927659','#736989'],POEIRA=['#8a80a4','#5f5580','#b4a8c8'];
 const FOGO=0,CHIFRE=1,GOTA=2,CHISPA=3,BOLA=4,LETRA=5,POCA=6,JORRO=7;
 const Z=atlas('chimera','MXQuimeraFolhas',['corpo','pecas'],CFG.esc),{quadro,peca,ponto,img}=Z;
 const chamas=[],barras=[],argolas=[],chifres=[],letras=[],pocas=[],gotas=[],bolas=[],fendas=[],jorros=[],cinzas=lascas(),queimado=new WeakMap(),espetado=new WeakMap();
 const listas=[chamas,barras,argolas,chifres,letras,pocas,gotas,bolas,fendas,jorros];let relogio=0;
 const S=()=>g.MXSinais,som=n=>g.Audio?.reforged?.(n,'boss_chimera'),arena=n=>g.Audio?.reforged?.('grecia',n),plateia=n=>g.Audio?.reforged?.('plateia',n);
 const grita=(b,txt)=>spawnLevelUpNotice(b.x,b.y-190,txt,0),espalha=cinzas.solta,torcida=n=>g.MXGreciaChao?.vibra?.(n),treme=(n,ms)=>triggerScreenShake(n,ms);
 const chama=(b,x,y,dura=CFG.chama.dura,k=1)=>{if(chamas.length>=CFG.chama.max)chamas.shift();chamas.push({x,y,ms:0,dura,k,dono:b,i:F(rnd(0,8))})};
 const poca=(b,x,y,dura=CFG.poca.dura,fere_=true)=>{if(pocas.length>=CFG.poca.max)pocas.shift();pocas.push({x,y,ms:0,dura,dono:b,fere:fere_,i:F(rnd(0,6)),vira:Math.random()<.5})};
 /* Linha de fogo que corre pelo chão até o fim marcado. */
 const barra=(b,x,y,a,n)=>barras.push({x,y,a,n,d:0,ms:0,dono:b,posto:26,pegos:new Set()});
 const envenena=(p,ms)=>{p.venenoT=max(p.venenoT||0,ms);if(typeof marcarElemento==='function')marcarElemento(p,'poison',ms)};
 const alvoEm=(q,r)=>herois().filter(p=>!p._dashActive&&hypot(p.x-q.x,(p.y+6-q.y)/PLANO)<r+(p.radius||16)*.35);
 /* O mesmo golpe não pega duas vezes no mesmo instante. */
 const livre=(p,ms=460)=>{if((espetado.get(p)||0)>relogio)return false;espetado.set(p,relogio+ms);return true};

 /* ═══ Desenhos no chão ═══ */
 /* Voluta grega: uma espiral de dentro para fora. `meia` gira a segunda para o vão da primeira. */
 function espiral(cx,cy,a0,giro,meia){
  const c=CFG.voluta,l=[];let q=0;for(let i=0;i<120;i++){const r=c.ini+c.folga*q/(PI*2);if(r>c.ate)break;const a=a0+giro*q+(meia?PI:0);l.push({x:cx+cos(a)*r,y:cy+sin(a)*r*PLANO,a});q+=c.passo/max(17,r)}
  return l;
 }
 /* O oito deitado da serpente. u vai de 0 a 1 e passa pelo meio em 1/4 e em 3/4. */
 const oito=(q,u)=>{const s=q.ini+u*PI*2*q.giro,c=CFG.laco;return {x:q.x+sin(s)*c.rx,y:q.y+sin(s*2)*c.ry}};
 const OITO=(()=>{const c=CFG.laco;let n=0,a=[0,0];for(let i=1;i<=80;i++){const s=i/80*PI*2,b=[sin(s)*c.rx,sin(s*2)*c.ry];n+=hypot(b[0]-a[0],b[1]-a[1]);a=b}return n})();
 const noLaco=(q,lado,p,m=0)=>{const c=CFG.laco,k=(p.x-q.x)/c.rx*lado;return k>.02&&k<1+m/c.rx&&A(p.y+6-q.y)<c.ry*2*k*sqrt(max(0,1-k*k))+m};
 /* Um braço do cata-vento do grande final. */
 function braco(b,passo,i){const c=CFG.final,l=[],a=b.a0+b.giro*passo*c.gira+i*PI*2/3;for(let r=c.de;r<=c.ate;r+=33){const k=(r-c.de)/(c.ate-c.de),t=a-b.giro*k*c.curva;l.push({x:b.x+cos(t)*r,y:b.y+10+sin(t)*r*PLANO,a:t,r})}return l}

 class BossChimera{
  constructor(wave){
   const {w}=mundo();this.x=w/2;this.y=280;this.wave=wave;
   this.hp=this.maxHp=3300+wave*138;this.speed=66+wave*.6;this.damage=44+wave*2.5;
   this.radius=33;this.xpVal=190+wave*24;this.dead=false;this.type='boss_chimera';this.flashTimer=0;
   this.scale=CFG.esc;this.phase=Math.random()*6;this.facing=-1;this.facingY=1;this.dir='down';this.moveDx=0;this.moveDy=1;
   this.phase2=false;this.est='chega';this.ms=0;this.t=0;this.vez=0;this.golpeTimer=900;this.golpeCd=1150;this.sub='';this.subMs=0;
   this.ang=0;this.z=0;this.anda_=0;this.dor=0;this.dorCd=0;this.garraCd=1800;this.coiceCd=1200;this.atras=0;
   Z.carrega();
  }
  troca(e){this.est=e;this.ms=0;this.feito=0;this.z=0;this.atras=0;this.parte('')}
  parte(s){this.sub=s;this.subMs=0}
  /* As brechas: brigando, agradecendo ao público ou com os chifres do bode presos no chão. */
  get aberto(){return this.est==='tonto'||this.est==='arcos'&&this.sub==='agradece'||this.est==='voluta'&&this.sub==='preso'}
  olha(dx,dy){this.moveDx=dx;this.moveDy=dy;this.facing=dx<0?-1:1;this.facingY=dy<0?-1:1;this.dir=A(dx)>A(dy)*.75?(dx<0?'left':'right'):dy<0?'up':'down'}
  folga(dx,dy,n){return dy<0&&-dy>A(dx)*.7?max(n,104):n}
  update(dt,px,py){
   const ms=dt*1000;
   if(this.hp<=0){pagarAmeacaDoChefe(this);this.dead=true;this._dropLoot();return}
   if(this.est==='urro'){this.frozen=this.slowed=false;this.flashTimer=max(0,this.flashTimer-ms)}
   else if(g.MXKraken?.efeitos(this,dt))return;
   const dx=px-this.x,dy=py-this.y,d=hypot(dx,dy)||1;
   this.t+=ms;this.ms+=ms;this.subMs+=ms;this.golpeTimer-=ms*(this.slowed?.6:1);this.garraCd-=ms;this.coiceCd-=ms;this.dor=max(0,this.dor-ms);this.dorCd=max(0,this.dorCd-ms);
   if(!this.adiantou&&this.hp<this.maxHp*.75){this.adiantou=true;Z.abre('corpo_furia')}
   if(!this.phase2&&this.hp<=this.maxHp*CFG.vira&&['anda','tonto'].includes(this.est)){this.phase2=true;this.troca('urro');som('windup');grita(this,'A JUBA PEGOU FOGO!')}
   this[this.est]?.(dt,px,py,dx,dy,d);
  }
  get ritmo(){return this.speed*(this.slowed?.62:1)*(this.phase2?1.2:1)}
  chega(dt,px,py,dx,dy){this.olha(dx,dy);if(this.ms>760)this.troca('anda')}
  anda(dt,px,py,dx,dy,d){
   // Leva um instante para se virar: quem corre para trás dela ganha tempo, e um coice.
   const costas=(dx*this.moveDx+dy*this.moveDy)/(d*(hypot(this.moveDx,this.moveDy)||1))<-.25&&d<CFG.coice.raio+20;
   this.atras=costas?this.atras+dt*1000:0;
   if(costas&&this.atras>CFG.coice.costas&&this.coiceCd<=0)return this.comeca('coice',dx,dy,d);
   if(!costas||this.atras>CFG.coice.costas+160)this.olha(dx,dy);
   const v=this.ritmo;this.parado=costas||d<=this.folga(dx,dy,82);
   if(!this.parado){this.x+=dx/d*v*dt;this.y+=dy/d*v*dt;this.anda_+=v*dt;const p=F(this.anda_/38);if(p!==this.pisada){this.pisada=p;espalha(this.x+(p%2?-26:26),this.y+CFG.pe,2,18,POEIRA);if(this.phase2&&p%3===0)chama(this,this.x,this.y+CFG.pe,900,.7)}}
   if(this.golpeTimer>0)return;
   if(d<this.folga(dx,dy,CFG.perto)+16&&this.garraCd<=0)return this.comeca('garra',dx,dy,d);
   const seq=this.phase2?['final','arcos','laco','voluta','bola','berro']:['arcos','voluta','bola','laco','berro'];
   this.comeca(seq[this.vez++%seq.length],dx,dy,d);
  }
  comeca(q,dx,dy,d=hypot(dx,dy)){
   this.troca(q);this.ang=atan2(dy,dx);this.olha(dx,dy);som('windup');this.lado=Math.random()<.5?-1:1;this.giro=Math.random()<.5?-1:1;
   if(q==='garra')this.garraCd=CFG.garra.descanso;
   if(q==='coice'){this.coiceCd=CFG.coice.descanso;this.olha(-dx,-dy)}
   if(q==='arcos'){this.vezes=this.phase2?CFG.arcos.vezesF:CFG.arcos.vezes;this.pegou=false;this.arma=CFG.arcos.arma;this.parte('sopra');this.armarArco(dx,dy,d)}
   if(q==='voluta')this.plantar(this.x+dx,this.y+dy+6,false,CFG.voluta.arma);
   if(q==='bola'){this.vezes=0;this.total=this.phase2?4:3;this.arma=CFG.bola.arma;this.parte('toma')}
   if(q==='laco'){const c=CFG.laco,b=limites(),k=(v,a,z)=>a>z?(a+z)/2:max(a,min(z,v));const x=k(this.x+dx,b.l+c.rx+14,b.r-c.rx-14),y=k(this.y+dy+6,b.t+c.ry+8,b.b-c.ry-8);this.rota={x,y,ini:this.x>x?PI/2:-PI/2,giro:this.giro};this.enchida=[];this.posta=0;this.pegos=new Map()}
   if(q==='final'){this.a0=this.ang;this.passo=0}
   grita(this,NOMES[q]);
  }
  fim(k=1){this.troca('anda');this.golpeTimer=this.golpeCd*(this.phase2?.78:1)*k*rnd(.85,1.15)}
  /* As cabeças brigam: a brecha de quase todo golpe. */
  cansa(ms,aviso){this.troca('tonto');this.tontoAte=ms;torcida(.4);plateia('vaia');if(aviso)grita(this,aviso)}
  tonto(dt){const b=F((this.ms-300)/600);if(this.ms>300&&b!==this.feito-1){this.feito=b+1;g.Audio?.reforged?.('queda','bonk');const o=this.boca('leao');espalha(o.x,o.y-30,5,34,['#fff2a8','#ffc247','#ffffff'])}if(this.ms>=this.tontoAte)this.fim(.5)}

  /* ── Patadas: direita, esquerda, e empina para descer com as duas. O chão racha à frente ── */
  garra(dt,px,py,dx,dy,d){
   const c=CFG.garra,m=this.ms-c.arma,n=this.feito,q=c.golpes[n];
   if(q&&m<q[0]-120){this.ang=atan2(dy,dx);this.olha(dx,dy)}
   if(q&&m>q[0]-120&&d>64){this.x+=cos(this.ang)*c.passo*dt;this.y+=sin(this.ang)*c.passo*dt}
   if(q&&m>=q[0]){
    this.feito++;som('hit');treme(n===2?11:4,n===2?300:140);espalha(this.x+cos(this.ang)*66,this.y+16+sin(this.ang)*46,n===2?22:8,n===2?96:50,n===2?LAJE:POEIRA);
    for(const p of herois())if(!p._dashActive&&S().noLeque(p,this.x,this.y+6,this.ang,q[1],0,q[2])){fere(this,p,q[3]);empurra(p,cos(this.ang),sin(this.ang),n===2?c.joga:18)}
    if(n===2)for(const s of [-1,0,1]){fendas.push({x:this.x+cos(this.ang)*44,y:this.y+18+sin(this.ang)*30,a:this.ang+s*.48,n:112,ms:0,i:s+2});if(this.phase2)barra(this,this.x+cos(this.ang)*40,this.y+18+sin(this.ang)*28,this.ang+s*.48,150)}
   }
   if(m>c.golpes[2][0]+c.volta)this.fim(.8);
  }
  /* ── Coice: quem fica atrás leva os dois cascos ── */
  coice(){
   const c=CFG.coice;if(!this.feito&&this.ms>=c.arma){
    this.feito=1;som('hit');treme(8,220);espalha(this.x+cos(this.ang)*70,this.y+8+sin(this.ang)*46,16,86,[...POEIRA,...LAJE]);
    for(const p of herois())if(!p._dashActive&&S().noLeque(p,this.x,this.y+6,this.ang,c.meio,0,c.raio)){fere(this,p,c.dano);empurra(p,cos(this.ang),sin(this.ang),c.joga)}
   }
   if(this.ms>=c.arma+c.volta)this.fim(.7);
  }
  /* ── Arcos: cospe uma argola de fogo e salta por dentro, em zigue-zague até o herói. Cada
        passagem solta fogo para os dois lados. Se não acertar ninguém, agradece mesmo assim ── */
  armarArco(dx,dy,d){
   const c=CFG.arcos,fim=this.vezes===1;let a=atan2(dy,dx);if(!fim){a+=this.lado*c.zig;this.lado*=-1}
   const y=this.y+CFG.pe;let n=min(c.max,max(c.min,fim?d:d*.75));n=max(96,min(n,ateBorda(this.x,y,a,n,46)));this.ang=a;this.olha(cos(a),sin(a));
   this.de={x:this.x,y:this.y};this.ate={x:this.x+cos(a)*n,y:this.y+sin(a)*n};
   this.arco={x:this.x+cos(a)*n*.5,y:y+sin(a)*n*.5,a,ms:-this.arma,arma:this.arma,dono:this};argolas.push(this.arco);
  }
  arcos(dt,px,py,dx,dy,d){
   const c=CFG.arcos,m=this.subMs;
   if(this.sub==='sopra'){
    if(m>this.arma*.4&&m<this.arma*.72&&F(m/45)!==F((m-dt*1000)/45)){if(!this.feito){this.feito=1;som('cast')}const o=this.boca('leao');espalha(o.x+cos(this.ang)*16,o.y+16,3,46,BRASA)}
    if(m>=this.arma){this.parte('voa');this.feito=0;som('dash');espalha(this.x,this.y+CFG.pe,12,70,POEIRA)}return;
   }
   if(this.sub==='voa'){
    const k=u01(m/c.voa);this.x=mist(this.de.x,this.ate.x,k);this.y=mist(this.de.y,this.ate.y,k);this.z=sin(k*PI)*c.alto;
    if(k>=.5&&!this.arco.passou){const q=this.arco;q.passou=true;q.ms=0;som('rupture');torcida(.5);espalha(q.x,q.y-60,26,110,BRASA,1.2);for(const s of [-1,1])barra(this,q.x,q.y-6,q.a+s*PI/2,c.barra);for(const p of alvoEm({x:q.x,y:q.y-CFG.pe+6},44))this.pisa(p,c)}
    if(k<1)return;
    this.z=0;treme(9,240);som('hit');espalha(this.x,this.y+CFG.pe,18,96,[...BRASA,...LAJE]);
    for(const p of herois())if(!p._dashActive&&S().noElipse(p,this.x,this.y+12,c.raio,c.raio*.74))this.pisa(p,c);
    this.vezes--;this.parte('pousa');return;
   }
   if(this.sub==='pousa'){
    if(m<c.pousa)return;
    if(this.vezes>0){if(this.phase2&&this.vezes===1){grita(this,'A PLATEIA PEDE BIS!');plateia('viva')}this.arma=c.arma2;this.parte('sopra');this.armarArco(dx,dy,d);return}
    if(this.pegou)return void this.fim(.9);
    this.parte('agradece');this.olha(dx,dy);plateia('viva');torcida(.8);grita(this,'AGRADECENDO · BATA NELA!');return;
   }
   if(m>=c.reverencia)this.fim(.6);
  }
  pisa(p,c){if(!livre(p,300))return;this.pegou=true;fere(this,p,c.dano);const a=atan2(p.y-this.y,p.x-this.x);empurra(p,cos(a),sin(a),c.joga)}
  /* ── Voluta: o bode crava os chifres e outros brotam em espiral. O seguro é ficar entre os braços ── */
  plantar(x,y,meia,espera){
   const c=CFG.voluta,b=limites(),l=espiral(x,y,this.ang+PI,this.giro,meia);if(meia)l.reverse();
   l.forEach((q,i)=>{if(q.x<b.l+6||q.x>b.r-6||q.y<b.t+10||q.y>b.b-2||A(q.x-this.x)<58&&q.y>this.y-24&&q.y<this.y+CFG.pe+16)return;chifres.push({x:q.x,y:q.y,ms:-espera-i*c.cada,vira:cos(q.a)<0,dono:this,bis:meia,fica:c.fica,i})});
   this.prende=espera+l.length*c.cada+(meia?300:0);this.meio={x,y};
  }
  voluta(){
   const c=CFG.voluta,m=this.subMs;
   if(this.sub===''){if(this.ms<c.arma)return;this.parte('preso');som('rupture');treme(12,420);torcida(.3);const o=this.boca('bode');espalha(o.x,this.y+CFG.pe,24,100,LAJE);grita(this,'CHIFRES PRESOS · BATA NELA!');this.solta=this.prende-c.arma+420;return}
   if(this.sub==='preso'){
    if(this.phase2&&!this.feito&&m>=this.solta-420){this.feito=1;this.plantar(this.meio.x,this.meio.y,true,c.bis);this.solta=m+this.prende+200;grita(this,'BIS!');plateia('viva')}
    if(m>=this.solta){this.parte('sai');espalha(this.x,this.y+CFG.pe,14,80,LAJE);som('hit')}return;
   }
   if(m>=c.solta)this.fim(.7);
  }
  /* ── Tabelinha: o leão joga a bola de fogo, o bode cabeceia, a serpente rebate. A cada quique o
        fogo abre num desenho diferente: em cruz, em xis e em estrela ── */
  bola(dt,px,py,dx,dy){
   const c=CFG.bola,m=this.subMs,quem=['leao','bode','cobra','bode'][this.vezes];
   if(this.sub==='toma'){
    this.olha(dx,dy);const k=u01(m/this.arma),o=this.boca(quem),y=this.y+CFG.pe;
    if(!this.vezes){if(k>.35){let q=bolas[0];if(!q){q={ms:0,dono:this};bolas.push(q);som('cast')}Object.assign(q,{x:o.x,y,z:y-o.y+14,k:u01((k-.35)/.4)})}}
    else{const q=bolas[0];if(q){q.x=mist(this.quique.x,o.x,k);q.y=mist(this.quique.y,y,k);q.z=mist(8,y-o.y+22,k)+sin(k*PI)*70}}
    if(m<this.arma)return;
    const q=bolas[0]||(bolas[0]={ms:0,dono:this,k:1,x:o.x,y,z:y-o.y+14});q.k=1;this.saida={x:q.x,y:q.y,z:q.z};const p=dentro(px,py,34);this.quique={x:p.x,y:p.y+8,ms:0,tipo:min(2,this.vezes===3?2:this.vezes)};som(this.vezes?'hit':'dash');treme(3,100);if(this.vezes)espalha(o.x,o.y,8,50,BRASA);this.parte('vai');return;
   }
   if(this.sub==='vai'){
    const k=u01(m/c.vai),q=bolas[0],s=this.saida,p=this.quique;if(q){q.x=mist(s.x,p.x,k);q.y=mist(s.y,p.y,k);q.z=mist(s.z,8,k*k)+sin(k*PI)*96}if(k<1)return;
    const n=[4,4,8][p.tipo],a0=p.tipo===1?PI/4:0;treme(9,220);som('rupture');espalha(p.x,p.y,22,110,[...BRASA,...LAJE]);chama(this,p.x,p.y,1100,1);
    for(const h of herois())if(!h._dashActive&&S().noElipse(h,p.x,p.y-6,c.raio,c.raio*.74)&&livre(h,300)){fere(this,h,c.dano);const a=atan2(h.y-p.y,h.x-p.x);empurra(h,cos(a),sin(a),c.joga)}
    for(let i=0;i<n;i++)barra(this,p.x,p.y,a0+i*PI*2/n,c.barra);
    this.vezes++;if(this.vezes>=this.total){bolas.length=0;this.parte('volta');return}
    if(this.vezes===3){grita(this,'A PLATEIA PEDE BIS!');plateia('viva')}this.arma=c.arma2;this.parte('toma');return;
   }
   if(m>=c.volta)this.fim();
  }
  /* ── Berro: a palavra inteira atravessa a arena em pedra, em leque. Para a direita o B sai por
        último, senão a palavra anda ao contrário ── */
  berro(dt,px,py,dx,dy){
   const c=CFG.berro,m=this.ms-c.arma,n=this.phase2?c.linhasF:c.linhas;
   if(m<-c.arma*.4){this.ang=atan2(dy,dx);this.olha(dx,dy)}
   if(m<0)return;
   const leva=this.phase2&&m>=c.bis?1:0,j=F((m-leva*c.bis)/c.cada);if(leva!==this.leva_){this.leva_=leva;arena('balido');som('rupture');treme(8,420);torcida(.3)}
   const id=leva*c.letras+j;if(j<c.letras&&id>=this.feito){
    this.feito=id+1;const o=this.boca('bode'),l=n-leva;for(let i=0;i<l;i++){const a=this.ang+(i-(l-1)/2)*c.vao;letras.push({x:this.x+cos(a)*30,y:this.y+12+sin(a)*24,X:0,Y:0,z:max(26,this.y-o.y-20),a,ms:0,i:j===(cos(this.ang)>0?c.letras-1:0)?0:1,f:i+leva,dono:this})}
   }
   if(m>=(this.phase2?c.bis:0)+c.letras*c.cada+260){this.leva_=-1;this.cansa(c.zonzo,'O LEÃO FICOU SURDO · BATA NELA!')}
  }
  /* ── Laço duplo: a serpente mergulha no chão, desenha um oito em volta do herói e enche um laço de
        cada vez. Fique no laço que não está borbulhando, ou fora dos dois ── */
  laco(dt){
   const c=CFG.laco,m=this.ms-c.arma,q=this.rota;
   if(!this.feito&&this.ms>c.arma*.5){this.feito=1;arena('sibilo');som('hit');const o=this.boca('rabo');espalha(o.x,this.y+CFG.pe-10,16,64,[...LAJE,...VENENO])}
   if(m<0)return;
   if(this.feito===1){this.feito=2;som('rupture');const o=oito(q,0);espalha(o.x,o.y,16,70,LAJE)}
   const u=m/c.dura;
   if(u<1){
    const o=oito(q,u);for(;this.posta<=u;this.posta+=26/OITO){const p=oito(q,this.posta);poca(this,p.x,p.y,c.dura*(1-this.posta)+c.enche*2+500)}
    for(const p of alvoEm(o,25))if((this.pegos.get(p)||0)<this.ms){this.pegos.set(p,this.ms+700);fere(this,p,c.dano);envenena(p,c.veneno);const a=atan2(p.y-o.y,p.x-o.x);empurra(p,cos(a),sin(a),c.joga)}
    return;
   }
   const vezes=this.phase2?3:2,n=F((m-c.dura)/c.enche);if(n!==this.enche_&&n<vezes){this.enche_=n;som('windup')}
   const ok=this.enchida.length;if(ok<vezes&&m-c.dura>=(ok+1)*c.enche-60){
    const lado=ok%2?-this.lado:this.lado;this.enchida.push({lado,ms:0});som('rupture');arena('sibilo');treme(8,260);
    for(let i=0;i<4;i++)for(let j=0,k=.26+i*.2,h=c.ry*2*k*sqrt(1-k*k),n=max(1,R(h/52));j<n;j++){const x=q.x+lado*k*c.rx+rnd(-7,7),y=q.y+(n>1?mist(-h,h,(j+.5)/n):0)*.86+rnd(-6,6);poca(this,x,y,c.cheio+rnd(0,120),false);jorros.push({x,y,ms:-rnd(0,130),dono:this,vira:(i+j)%2>0});gotas.push({x:x+rnd(-20,20),y,z:0,v:rnd(200,320),ms:-rnd(60,180),dono:this,i:i+j})}
    for(const p of herois())if(!p._dashActive&&noLaco(q,lado,p,10)){fere(this,p,c.danoP);envenena(p,c.veneno)}
   }
   for(const e of this.enchida)e.ms+=dt*1000;
   if(m>c.dura+vezes*c.enche+c.volta){this.enche_=-1;this.fim()}
  }
  /* ── Grande final (fúria): três braços de fogo, chifre e veneno giram aos trancos em volta dela.
        A próxima posição sempre aparece antes. Ande junto com o giro ── */
  final(){
   const c=CFG.final,m=this.ms-c.arma-this.passo*c.cada;if(m<0)return;
   const n=this.passo++;som(n?'hit':'rupture');treme(6,170);torcida(.25);
   for(let i=0;i<3;i++){
    const l=braco(this,n,i),b=limites();for(const q of l){if(q.x<b.l||q.x>b.r||q.y<b.t||q.y>b.b+6)continue;if(i===0)chama(this,q.x,q.y,c.dura,.95);else if(i===1)chifres.push({x:q.x,y:q.y,ms:0,vira:cos(q.a)<0,dono:this,fica:c.dura-240,solto:true,i:0});else{poca(this,q.x,q.y,c.dura,false);jorros.push({x:q.x,y:q.y,ms:-rnd(0,60),dono:this,vira:F(q.r)%2>0})}}
    for(const p of herois())if(!p._dashActive&&l.some(q=>hypot(p.x-q.x,(p.y+6-q.y)/PLANO)<c.largo+(p.radius||16)*.3)&&livre(p,400)){fere(this,p,c.dano);if(i===2)envenena(p,2200);const a=atan2(p.y-this.y,p.x-this.x);empurra(p,cos(a),sin(a),c.joga)}
   }
   if(this.passo>=c.passos)this.cansa(c.folego,'SEM FÔLEGO · BATA NELA!');
  }
  urro(){
   const c=CFG.urro,m=this.ms;
   if(!this.feito&&m>=c.solta){this.feito=1;som('rupture');arena('balido');plateia('susto');torcida(1);treme(14,800);espalha(this.x,this.y-60,46,170,BRASA,1.4);for(const p of herois()){const a=atan2(p.y-this.y,p.x-this.x);if(hypot(p.x-this.x,p.y-this.y)<c.raio)empurra(p,cos(a),sin(a),c.empurra)}for(let i=0;i<8;i++)barra(this,this.x+cos(i*PI/4)*46,this.y+CFG.pe+sin(i*PI/4)*32,i*PI/4,110)}
   if(m>c.solta+c.volta){this.vez=0;this.fim(.4)}
  }
  takeDmg(a){
   if(this.est==='urro'){if(!(this._avisou>performance.now())){this._avisou=performance.now()+260;espalha(this.x,this.y-20,5,40,BRASA)}return 0}
   if(typeof BossModifierSystem!=='undefined')a=BossModifierSystem.levouDano(this,a);
   if(this.aberto)a*=1.25;
   this.hp-=a;this.flashTimer=110;spawnParts(this.x,this.y-34-this.z,this.phase2?'#ffb13c':'#e8bf67',4,38);
   if(a>this.maxHp*.02&&this.dorCd<=0){this.dorCd=1400;this.dor=200;espalha(this.x,this.y-40-this.z,6,44,this.phase2?BRASA:POEIRA)}
   if(this.hp<=0&&typeof BossModifierSystem!=='undefined')BossModifierSystem.pagarBonus(this.xpVal,this.x,this.y);
   return a;
  }
  _dropLoot(){for(const l of listas)l.length=0;espalha(this.x,this.y,36,120,BRASA);torcida(1);g.MXKraken?.espolio(this,'chimera','Quimera','#ef7a28',14,undefined,'derrotada')}
  /* ── Desenho ── */
  lado_(){const l=this.dir==='left'||this.dir==='right';return {dir:l?'side':this.dir==='up'?'north':'south',vira:l&&this.facing>0}}
  pose(){
   const m=this.ms,s=this.subMs,t=this.t;if(this.frozen)return ['briga',0];
   switch(this.est){
    case 'chega':return ['urro',quadroEm(m,[[0,3],[500,8],[760,10.9]])];
    case 'anda':return this.parado?['idle',t/130]:['walk',this.anda_/12];
    case 'garra':{const c=CFG.garra,a=c.arma,G=c.golpes;return ['garra',quadroEm(m,[[0,0],[a-70,2.4],[a,3],[a+140,4.6],[a+G[1][0]-70,6.6],[a+G[1][0],7],[a+G[1][0]+160,8.8],[a+G[2][0]-330,9.6],[a+G[2][0]-60,10.9],[a+G[2][0],11],[a+G[2][0]+260,12.6],[a+G[2][0]+c.volta,13.9]])]}
    case 'coice':{const c=CFG.coice;return ['coice',quadroEm(m,[[0,0],[c.arma-60,2.6],[c.arma,3],[c.arma+190,5.6],[c.arma+c.volta,7.9]])]}
    case 'arcos':{const c=CFG.arcos,a=this.arma;if(this.sub==='sopra')return s<a*.78?['sopro',quadroEm(s,[[0,0],[a*.36,4.6],[a*.4,5],[a*.72,7.9],[a*.78,8.9]])]:['salta',quadroEm(s,[[a*.78,.4],[a,2.9]])];if(this.sub==='voa')return ['salta',quadroEm(s,[[0,3],[c.voa*.55,4.6],[c.voa,6.9]])];if(this.sub==='pousa')return ['salta',quadroEm(s,[[0,7],[c.pousa,8.9]])];return ['agradece',quadroEm(s,[[0,0],[280,2.4],[c.reverencia-260,7.9],[c.reverencia,9.9]])]}
    case 'voluta':{const c=CFG.voluta;return this.sub==='preso'?['chifre',s<120?5:6+s/90%4]:this.sub==='sai'?['chifre',quadroEm(s,[[0,10],[c.solta,11.9]])]:['chifre',quadroEm(m,[[0,0],[c.arma*.6,3.4],[c.arma-70,4.6],[c.arma,5]])]}
    case 'bola':{const c=CFG.bola,b=[0,4,8,4][min(3,this.vezes)];return this.sub==='toma'?['bola',b+quadroEm(s,[[0,0],[this.arma,1.95]])]:this.sub==='vai'?['bola',b+quadroEm(s,[[0,2],[260,3.9]])]:['idle',t/130]}
    case 'berro':{const c=CFG.berro;return ['berro',m<c.arma?quadroEm(m,[[0,0],[c.arma-60,3.9]]):4+(m-c.arma)/80%5]}
    case 'laco':{const c=CFG.laco;return m<c.arma*.5?['coice',quadroEm(m,[[0,0],[c.arma*.5,2.4]])]:['laco',t/130]}
    case 'final':{const c=CFG.final;return m<c.arma-160?['urro',quadroEm(m,[[0,0],[c.arma*.5,3],[c.arma-160,6]])]:['final',m/75]}
    case 'tonto':return ['briga',m/150];
    case 'urro':{const c=CFG.urro;return ['urro',quadroEm(m,[[0,0],[c.solta-120,3],[c.solta,4.4],[c.solta+460,8.9],[c.solta+c.volta,10.9]])]}
   }
   return ['idle',t/130];
  }
  boca(n){const [e,i]=this._pose||this.pose(),{dir,vira}=this.lado_();return ponto(n,e,i,dir,vira,this.x,this.y+CFG.pe-this.z)}
  pinta(c){const [e,i]=this._pose,{dir,vira}=this.lado_(),furia=this.phase2&&!(this.est==='urro'&&this.ms<CFG.urro.solta-120);quadro(c,e,i,dir,vira,this.x+(this.dor>0?sin(this.t*.09)*3:0),this.y+CFG.pe-this.z,{furia})}
  draw(t){
   const c=ctx;this._pose=this.pose();const f=q=>this.pinta(q);
   if(g.MXBodyFx)g.MXBodyFx.paint(this,c,t,f,{lado:150,cima:240,baixo:60,pe:CFG.pe});else f(c);
   if(this.phase2&&this.est!=='urro')juba(c,this,t);
   const alto=['garra','urro','final'].includes(this.est)?196:178;this.topo=mist(this.topo??178,alto+this.z*.8,.12);const y=this.y-this.topo;
   drawHPBar(this.x,y,this.hp/this.maxHp,104);if(typeof BossHUD!=='undefined')BossHUD.ancorar(this,this.x,y-8);
   if(typeof bossHudCobrindo==='undefined'||!bossHudCobrindo){c.save();c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle='#ffd79a';c.fillText('QUIMERA',this.x,y-10);c.restore()}
  }
 }
 /* Faíscas que sobem da juba acesa, presas ao tamanho da cabeça. */
 function juba(c,b,t){
  if(g.MXWorld?.cfg?.particles===false)return;const o=b.boca('leao'),s=b.dir==='left'?1:b.dir==='right'?-1:0;
  for(let i=0;i<12;i++){const k=(t*.0012+i*.083)%1,x=o.x+s*34+sin(i*2.4)*28+sin(t*.006+i)*5*k,y=o.y-22-k*44-(i%3)*8,n=i%4?4:6;c.globalAlpha=1-k;box(c,R(x/2)*2,R(y/2)*2,n,n,BRASA[k<.35?3:k<.6?1:0])}c.globalAlpha=1;
 }

 function queima(b,p,agora){if(!b||b.dead||(queimado.get(p)||0)>agora)return;queimado.set(p,agora+CFG.brasa.cada);fere(b,p,CFG.brasa.dano,true);if(typeof marcarElemento==='function')marcarElemento(p,'fire',380)}
 function tick(dt){
  const ms=dt*1000,b=limites();relogio+=ms;for(const l of listas)for(const q of l)q.ms+=ms;cinzas.anda(ms);
  for(const q of chamas)if(q.ms>150&&q.ms<q.dura)for(const p of herois())if(!p._dashActive&&hypot(p.x-q.x,(p.y+8-q.y)*1.4)<19*q.k+(p.radius||16)*.35)queima(q.dono,p,relogio);
  tira(chamas,q=>q.ms>q.dura+240);
  // A frente do fogo corre e vai deixando labaredas.
  for(const q of barras){
   const c=CFG.barra;q.d=min(q.n,q.d+c.vel*dt);const x=q.x+cos(q.a)*q.d,y=q.y+sin(q.a)*q.d*PLANO;if(x<b.l||x>b.r||y<b.t||y>b.b+6)q.n=q.d;
   for(;q.posto<=q.d;q.posto+=31)chama(q.dono,q.x+cos(q.a)*q.posto,q.y+sin(q.a)*q.posto*PLANO,c.dura,.72+.2*(1-q.posto/max(1,q.n)));
   if(!q.dono.dead)for(const p of alvoEm({x,y},c.larg))if(!q.pegos.has(p)&&livre(p,300)){q.pegos.add(p);fere(q.dono,p,c.dano)}
  }
  tira(barras,q=>q.dono.dead||q.d>=q.n);
  tira(argolas,q=>q.dono.dead||q.passou&&q.ms>420||!q.passou&&q.dono.arco!==q||q.dono.est!=='arcos'&&!q.passou);
  for(const q of chifres)if(!q.subiu&&q.ms>=0){
   q.subiu=true;if(q.solto)continue;const c=CFG.voluta;if(q.i%4===0){som('hit');treme(3,90)}espalha(q.x,q.y,2,34,OSSO);
   if(!q.dono.dead)for(const p of alvoEm(q,c.perto))if(livre(p)){fere(q.dono,p,c.dano);empurra(p,p.x<q.x?-1:1,p.y+6<q.y?-.4:.4,c.joga)}
  }
  tira(chifres,q=>q.dono.dead&&q.ms<0||q.ms>CFG.voluta.sobe*2+q.fica);
  for(const q of letras){
   const c=CFG.berro;q.x+=cos(q.a)*c.vel*dt;q.y+=sin(q.a)*c.vel*PLANO*dt;q.z=max(16,q.z-ms*.12);const o=sin(q.ms*.0062+q.f*1.3)*c.onda;q.X=q.x-sin(q.a)*o;q.Y=q.y+cos(q.a)*o*PLANO;
   if(q.dono.dead){q.fim=true;continue}
   for(const p of alvoEm({x:q.X,y:q.Y},c.largo))if(livre(p,360)){q.fim=true;fere(q.dono,p,c.dano);empurra(p,cos(q.a),sin(q.a),c.joga);som('hit')}
   if(q.X<b.l||q.X>b.r||q.Y<b.t-6||q.Y>b.b+10)q.fim=true;if(q.fim)espalha(q.X,q.Y-14,9,52,LAJE);
  }
  tira(letras,q=>q.fim);
  for(const q of pocas)if(q.fere&&q.ms>120&&q.ms<q.dura&&!q.dono.dead)for(const p of alvoEm(q,15))if((queimado.get(p)||0)<=relogio){queimado.set(p,relogio+CFG.brasa.cada);fere(q.dono,p,CFG.poca.dano,true);envenena(p,CFG.poca.veneno)}
  tira(pocas,q=>q.ms>q.dura+260||q.dono.dead);
  for(const q of gotas)if(q.ms>0){q.z+=q.v*dt;q.v-=760*dt}
  tira(gotas,q=>q.ms>0&&q.z<0||q.dono.dead);tira(bolas,q=>q.dono.dead||q.dono.est!=='bola');tira(fendas,q=>q.ms>1300);tira(jorros,q=>q.ms>470||q.dono.dead);
 }
 const viva=()=>typeof bossMajor!=='undefined'&&bossMajor?.type==='boss_chimera'&&!bossMajor.dead?bossMajor:null;
 const TOM=k=>k>.72&&F(performance.now()/70)%2?'#fff0c8':'#ff6f58';
 /* Linha tracejada que vai enchendo até a hora do golpe. */
 function risco(c,x,y,a,n,k,ini=24){const cor=TOM(k),ca=cos(a),sa=sin(a)*PLANO;for(let d=ini;d<n;d+=14){const cheio=d<ini+(n-ini)*k*1.08,s=cheio?8:4;c.globalAlpha=cheio?.95:.42;box(c,x+ca*d-s/2,y+sa*d-s/2+1,s,s-2,cor)}c.globalAlpha=1}
 const pinga=(c,x,y,k,cheio,cor=TOM(k))=>{const s=cheio?8:4;c.globalAlpha=cheio?.95:.45;box(c,x-s/2,y-s/2+1,s,s-2,cor);c.globalAlpha=1};

 function under(c,t){
  const K=S(),b=viva();if(!K)return;
  for(const q of fendas){const f=u01((1300-q.ms)/500),n=q.n*u01(q.ms/110);c.globalAlpha=.9*f;let x=q.x,y=q.y;for(let d=0,i=0;d<n;d+=9,i++){const a=q.a+sin(i*2.7+q.i*4)*.7;x+=cos(a)*9;y+=sin(a)*9*PLANO;const w=max(3,9-d/n*6);box(c,x-w/2,y-2,w+3,5,'#12091a');box(c,x-w/2,y-4,w,2,'#a197ab');if(b?.phase2)box(c,x-1,y-1,3,2,'#ff8a24')}}c.globalAlpha=1;
  for(const p of [0,6])for(const q of pocas){const k=min(1,q.ms/130)*u01((q.dura+260-q.ms)/260);if(k>.05)peca(c,POCA,p+(F(q.ms/120)+q.i)%6,q.x,q.y+4,{esc:1.5*k,vira:q.vira})}
  for(const q of chamas){const f=u01((q.dura+240-q.ms)/500);c.globalAlpha=.42*f;box(c,q.x-20*q.k,q.y-4,40*q.k,10,'#1c0810');box(c,q.x-14*q.k,q.y-7,28*q.k,16,'#1c0810')}c.globalAlpha=1;
  // Argola: para onde ela vai saltar e para onde o fogo vai correr.
  for(const q of argolas)if(!q.passou&&q.dono.est==='arcos'){
   const d=q.dono,a=CFG.arcos,k=d.sub==='voa'?1:u01(1+q.ms/q.arma);for(const s of [-1,1])risco(c,q.x,q.y-6,q.a+s*PI/2,a.barra,k,30);K.elipse(c,d.ate.x,d.ate.y+12,a.raio,a.raio*.74,k);sombra(c,q.x,q.y,30,7,.3);
  }
  for(const q of chifres){if(q.ms>=0||q.solto)continue;const c2=CFG.voluta,espera=-q.i*c2.cada-q.ms,k=u01(1-espera/(q.bis?c2.bis:c2.arma)),cheio=k>=q.i/60||espera<=0,agora=q.ms>-300;c.globalAlpha=.3;box(c,q.x-9,q.y-4,18,9,'#1c0810');pinga(c,q.x,q.y,agora?1:.5,cheio)}
  for(const q of letras){c.globalAlpha=.32;box(c,q.X-16,q.Y+4,32,7,'#0e0a1c')}c.globalAlpha=1;
  for(const q of bolas){const k=1-min(.6,q.z/320);c.globalAlpha=.36;box(c,q.x-22*k,q.y-3,44*k,9,'#1c0810');box(c,q.x-14*k,q.y-6,28*k,15,'#1c0810')}c.globalAlpha=1;
  if(!b)return;const m=b.ms,s=b.subMs,y=b.y+CFG.pe,lado=b.dir==='left'||b.dir==='right';sombra(c,b.x+(lado?-b.facing*2:0),y+3,(lado?76:46)-b.z*.2,lado?12:14,.36);
  switch(b.est){
   case 'garra':{const q=CFG.garra,n=b.feito,h=q.golpes[n];if(h){const de=n?q.arma+q.golpes[n-1][0]:0,ate=q.arma+h[0];K.leque(c,b.x,b.y+6,b.ang,h[1],24,h[2],u01((m-de)/(ate-de)))}break}
   case 'coice':{const q=CFG.coice;if(m<q.arma)K.leque(c,b.x,b.y+6,b.ang,q.meio,24,q.raio,u01(m/q.arma));break}
   case 'bola':if(b.sub==='vai'){const q=CFG.bola,p=b.quique,k=u01(s/q.vai),n=[4,4,8][p.tipo];K.elipse(c,p.x,p.y-6,q.raio,q.raio*.74,k);for(let i=0;i<n;i++)risco(c,p.x,p.y,(p.tipo===1?PI/4:0)+i*PI*2/n,q.barra,k,48)}break;
   case 'berro':{const q=CFG.berro,k=u01(m/q.arma),f=m-q.arma;for(let v=0;v<2;v++){if(v?!b.phase2||f<0||f>q.bis:f>=0)continue;const n=(b.phase2?q.linhasF:q.linhas)-v,z=v?u01(f/q.bis):k;for(let i=0;i<n;i++)risco(c,b.x,b.y+12,b.ang+(i-(n-1)/2)*q.vao,380,z,52)}break}
   case 'laco':pintaOito(c,b,m);break;
   case 'final':{const q=CFG.final,k=b.passo?u01((m-q.arma-(b.passo-1)*q.cada)/q.cada):u01(m/q.arma);if(b.passo<q.passos)for(let i=0;i<3;i++)braco(b,b.passo,i).forEach((p,n,l)=>{const cheio=n<l.length*k*1.15,cor=k>.74&&F(performance.now()/70)%2?'#ffffff':['#ff8a24','#efe0b8','#8ee04a'][i];pinga(c,p.x,p.y,k,cheio,cor);if(n){const a=l[n-1];pinga(c,(p.x+a.x)/2,(p.y+a.y)/2,k,cheio,cor)}});break}
   case 'urro':if(m<CFG.urro.solta)K.elipse(c,b.x,y,CFG.urro.raio*.7,CFG.urro.raio*.5,m/CFG.urro.solta);
  }
 }
 /* O oito marcado no chão, o buraco por onde a serpente some e o laço que está borbulhando. */
 function pintaOito(c,b,m){
  const q=b.rota,z=CFG.laco,k=u01(m/z.arma),n=m-z.arma,u=n/z.dura;
  if(u<1)for(let i=0;i<64;i++){const v=i/64;if(v<u)continue;const p=oito(q,v);pinga(c,p.x,p.y,k,v<k*1.05)}
  if(m>z.arma*.5){const a=u01((m-z.arma*.5)/160)*u01((z.dura*1.2-n)/200),o=oito(q,0);if(a>0){c.globalAlpha=a;const r=b.boca('rabo');for(const [x,y] of [[r.x,b.y+CFG.pe-8],[o.x,o.y]]){sombra(c,x,y,20,8,.85*a,'#0c0614');for(let i=0;i<7;i++){const g_=i/7*PI*2;box(c,x+cos(g_)*21-4,y+sin(g_)*8-3,8,6,LAJE[i%3])}}c.globalAlpha=1}}
  const vezes=b.phase2?3:2,e=n-z.dura,i=F(e/z.enche);if(e>=0&&i<vezes){const lado=i%2?-b.lado:b.lado,f=u01((e-i*z.enche)/z.enche),cor=TOM(f);for(let x=14;x<z.rx;x+=18){const v=x/z.rx,h=z.ry*2*v*sqrt(1-v*v);for(let y=-h+8;y<h-4;y+=16){const cheio=((R(x*7+y*13)%17)+17)%17/17<f*1.1,w=cheio?8:3;c.globalAlpha=cheio?.8:.4;box(c,q.x+lado*x-w/2,q.y+y-w/2,w,max(2,w-2),cheio?(f>.72?cor:'#a6e650'):cor)}}c.globalAlpha=1}
  // A serpente inteira, colada no chão: nasce do buraco e mergulha no fim do desenho.
  if(n>0&&u<1+z.corpo/OITO&&g.MXSerpe){
   const a=max(0,u-z.corpo/OITO),f=min(1,u),P=[];if(f>a+.01){for(let j=0;j<=20;j++){const v=mist(a,f,j/20),p=oito(q,v),w=(u-v)*OITO/z.corpo;P.push([p.x,p.y-6-sin(v*46-u*20)*3,mist(12,4,u01(w*1.05)**2.2)])}
    c.globalAlpha=.32;for(let j=0;j<=20;j+=2)box(c,P[j][0]-11,P[j][1]+9,22,8,'#120816');c.globalAlpha=1;g.MXSerpe.corpo(c,P,{pele:'verde'})}
  }
 }
 /* Argola em pé: as labaredas ficam presas a um aro, metade atrás e metade na frente do salto. */
 function argola(c,q,frente,t){
  const [w,h]=CFG.arcos.anel,k=q.passou?1+q.ms/420*.5:u01((1+q.ms/q.arma-.38)/.34),alfa=q.passou?1-q.ms/420:1;if(k<=.02)return;
  const px=-sin(q.a),py=cos(q.a),N=32,em=a=>{const l=cos(a)*w*k,fy=py*l;return [q.x+px*l-fy*.36,q.y-20-h-sin(a)*h*k+fy*.62,fy>0]};c.save();c.globalAlpha*=alfa;
  // O aro em brasa por baixo das labaredas.
  for(let i=0;i<96;i++){const [x,y,f]=em(i/96*PI*2);if(f===frente){box(c,R(x/2)*2-4,R(y/2)*2-4,8,8,'#4a0c14')}}for(let i=0;i<96;i++){const [x,y,f]=em(i/96*PI*2);if(f===frente)box(c,R(x/2)*2-2,R(y/2)*2-2,4,4,(i+F(t/90))%6<2?'#fff0a8':'#ff8a24')}
  for(let i=0;i<N;i++){const [x,y,f]=em(i/N*PI*2+(q.passou?0:t*.0011));if(f===frente)peca(c,CHISPA,t/70+i*2,x,y+8,{esc:1.6,pe:17})}
  c.restore();
 }
 function ents(c,t){
  const l=[],b=viva();
  for(const q of chamas){const f=u01((q.dura+240-q.ms)/320),k=min(1,q.ms/140)*(.35+.65*f)*q.k;l.push({y:q.y,fn(){peca(c,FOGO,q.ms/80+q.i,q.x,q.y+8,{esc:1.6*k,pe:48})}})}
  for(const q of argolas)for(const f of [false,true])l.push({y:q.y-CFG.pe+(f?1:-1)*max(2,A(cos(q.a))*CFG.arcos.anel[0]*.5),fn(){argola(c,q,f,t)}});
  for(const q of chifres)if(q.ms>=0){const z=CFG.voluta,i=q.ms<z.sobe?q.ms/z.sobe*3:q.ms<z.sobe+q.fica?3+q.ms/140%3:min(7.9,6+(q.ms-z.sobe-q.fica)/z.sobe*2);
   // Quem foi pego aparece na frente do chifre, nunca escondido por ele.
   const perto=herois().some(p=>A(p.x-q.x)<26&&A(p.y-q.y)<30);l.push({y:q.y-(perto?34:0),fn(){peca(c,CHIFRE,i,q.x+(q.vira?4:-4),q.y+6,{esc:1.6,pe:49,vira:q.vira})}})}
  for(const q of letras)l.push({y:q.Y,fn(){const u=min(1,q.ms/160);peca(c,LETRA,q.i,q.X,q.Y+6-q.z*.5-A(sin(q.ms*.011+q.f))*9,{esc:1.5*(.5+.5*u),pe:41})}});
  for(const q of gotas)if(q.ms>0)l.push({y:q.y,fn(){peca(c,GOTA,q.ms/70+q.i,q.x,q.y-q.z,{esc:1.4})}});
  for(const q of jorros)if(q.ms>0)l.push({y:q.y,fn(){peca(c,JORRO,min(7,q.ms/58),q.x,q.y+7,{esc:1.6,pe:42,vira:q.vira})}});
  for(const q of bolas)l.push({y:q.y,fn(){peca(c,BOLA,q.ms/60,q.x,q.y-q.z,{esc:1.7*q.k});if(g.MXWorld?.cfg?.particles!==false&&q.k===1&&F(q.ms/34)%2)espalha(q.x,q.y-q.z,1,12,BRASA)}});
  if(b?.est==='laco'){const z=CFG.laco,u=(b.ms-z.arma)/z.dura;if(u>0&&u<1.02&&g.MXSerpe){const p=oito(b.rota,min(1,u)),a=oito(b.rota,max(0,u-.02));l.push({y:p.y,fn(){g.MXSerpe.cabeca(c,p.x,p.y-12,atan2(p.y-a.y,p.x-a.x),{boca:2,esc:2})}})}}
  return l;
 }
 const over=c=>cinzas.pinta(c);
 function reset(){for(const l of listas)l.length=0;cinzas.l.length=0;Z.fecha()}
 /* Menus e conversa de entrada: chega galopando e termina empinada, com as três bocas abertas. */
 function retrato(c,x,y,t,{golpe=0,chega=1,esc=CFG.esc}={}){
  if(!img('corpo')||!Z.D())return false;
  if(chega<1)return quadro(c,'corre',t*14,'side',false,x+(1-chega)*150,y,{esc});
  return golpe>0?quadro(c,'urro',mist(2,10.9,golpe),'side',false,x,y,{esc}):quadro(c,'idle',t*7,'side',false,x,y,{esc});
 }
 g.BossChimera=BossChimera;
 g.MXQuimera={CFG,tick,under,ents,over,reset,retrato,quadro,ponto,espiral,oito,noLaco,braco,chamas,barras,argolas,chifres,letras,pocas,gotas,bolas,fendas,jorros,lascas:cinzas.l};
})(globalThis);
