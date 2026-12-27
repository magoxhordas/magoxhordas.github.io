/* A cena da morte e a da volta. O mundo para, a câmera chega perto e o herói tem a tela só para ele:
     morre(p,fim)   toca a morte da classe e só então chama fim() (a tela de fim de partida)
     volta(p,op)    cai, o bônus o busca e ele levanta. op: {cor, fio} (fio = Fio do Destino)
   As regras não mudam: vida, proteção e bônus gastos já foram acertados por quem chamou. Os quadros vêm
   prontos da folha do herói (scripts/lib/herois-cenas.cjs) e o laço do jogo chama passo() e sobre(). */
(function(g){
 'use strict';
 const {max,min,sin,cos,PI,round:R}=Math,faixa=(k,a,b)=>max(0,min(1,(k-a)/(b-a))),suave=k=>k*k*(3-2*k);
 // Segundos de cada parte.
 const T={morte:1.95,luto:.6,queda:.8,chao:.24,volta:1.35},VOLTA=T.queda+T.chao;
 // Quando o corpo (ou a espada, ou o orbe) bate: momento da cena, timbre e força do tremor.
 const BAQUE={warrior:[.29,'aegis',6],viking:[.76,'boss_brute',11],archer:[.66,'zefiro',7],mage:[.33,'ignis',12],necromancer:[.58,'umbra',5]};
 let cena=null;
 const ativa=()=>Boolean(cena&&(cena.p===player||gameMode===2&&cena.p===player2));
 const claro=(c,k)=>'#'+[1,3,5].map(i=>R(parseInt(c.slice(i,i+2),16)*(1-k)+255*k).toString(16).padStart(2,'0')).join('');
 function comeca(p,dados){
   limpa();const cam=g.MXCamera;
   cena={p,t:0,feito:0,hp:p.hp,parado:Date.now(),de:{x:cam.x,y:cam.y,z:cam.z},...dados};
 }
 function morre(p,fim){
   if(cena?.tipo==='morte'&&ativa())return;
   comeca(p,{tipo:'morte',dura:T.morte+T.luto,fim});g.Audio?.stopMusic?.(.5);
 }
 function volta(p,{cor='#77ffbb',fio=false}={}){
   if(cena?.tipo==='morte'&&ativa())return;
   comeca(p,{tipo:'volta',dura:VOLTA+T.volta,cor,claro:claro(cor,.6),fio});
 }
 /* Interrompe sem chamar o fim: quem saiu da partida não quer a tela de derrota. */
 function limpa(){if(cena?.tipo==='volta'&&cena.t>0)cena.p.hp=cena.hp;cena=null}
 // De 0 a 1 dentro da animação que está tocando.
 const quadro=s=>s.tipo==='morte'?['morte',min(1,s.t/T.morte)]:s.t<VOLTA?['morte',min(1,s.t/T.queda)]:['volta',min(1,(s.t-VOLTA)/T.volta)];
 function camera(s){
   const cfg=g.MXWorld.cfg;if(cfg.motion)return;
   const V=g.MXView,w=g.MXWorld,cam=g.MXCamera,k=suave(faixa(s.t,0,.55))*(s.tipo==='volta'?1-.6*suave(faixa(s.t,s.dura-.5,s.dura)):1);
   const z=s.de.z+(max(s.de.z,min(2,s.de.z*1.75))-s.de.z)*k,mira=(de,centro,tam,lim)=>{
     const meio=de+tam/s.de.z/2,span=tam/z,pos=meio+(centro-meio)*k-span/2;
     return max(0,min(lim-span,R(pos*V.s)/V.s));
   };
   cam.z=z;cam.x=mira(s.de.x,s.p.x,V.w,w.w);cam.y=mira(s.de.y,s.p.y-16,V.h,w.h+56);
 }
 function marcos(s,nome,k){
   const [hora,som,forca]=BAQUE[s.p.classId]||BAQUE.warrior;
   if(!s.feito&&nome==='morte'&&k>=hora){s.feito=1;g.Audio?.reforged?.('rupture',som);triggerScreenShake(forca,300)}
   if(s.tipo!=='volta')return;
   if(s.feito<2&&s.t>=T.queda){s.feito=2;g.Audio?.reforged?.('ascend',s.p.cardEffects?.veil?s.p._voltaDe:undefined)}
   if(s.feito<3&&nome==='volta'&&k>=.7){s.feito=3;triggerScreenShake(6,240);g.Audio?.reforged?.('level')}
 }
 /* Um quadro da cena, no lugar da atualização do mundo. dt em segundos. */
 function passo(dt){
   const s=cena;if(!s)return;
   s.t+=dt;const [nome,k]=quadro(s);
   camera(s);marcos(s,nome,k);
   // A barra esvazia na queda e enche enquanto ele levanta.
   if(s.tipo==='volta')s.p.hp=s.hp*suave(faixa(s.t,VOLTA+T.volta*.2,VOLTA+T.volta*.75));
   for(const q of parts)q.update();releaseDeadParts();
   updateScreenShake(dt);
   if(typeof CombatJuiceSystem!=='undefined')CombatJuiceSystem.atualizar(dt);
   // No cooperativo, quem caiu antes continua a própria queda.
   if(gameMode===2)for(const p of [player,player2])if(p?.dead&&p!==s.p)g.MXAnimation.step(p,dt);
   if(s.t>=s.dura){const fim=s.fim;limpa();updateUI();fim?.();return}
   updateUI();
 }
 /* O relógio do cenário fica quase parado: folhas, água e bichos respiram em câmera lenta. */
 const relogio=t=>ativa()?cena.parado+(t-cena.parado)*.12:t;
 function traco(c,x,y,w,h,cor){c.fillStyle=cor;c.fillRect(R(x),R(y),w,h)}
 /* O fio desce do alto, prende no peito, puxa o corpo e se recolhe. */
 function fio(c,s,x,y,topo){
   const desce=suave(faixa(s.t,T.queda*.62,VOLTA)),solta=faixa(s.t,VOLTA+T.volta*.62,VOLTA+T.volta*.9);
   if(desce<=0||solta>=1)return;
   const k=faixa(s.t,VOLTA,VOLTA+T.volta*.5),peito=y-8-20*suave(k),fim=topo+(peito-topo)*desce*(1-solta),folga=(1-k)*(1-solta);
   // Frouxo, ele balança; esticado, treme de leve. Contas de luz descem por dentro.
   const onda=v=>{const u=min(1,(v-topo)/(peito-topo||1));return R(sin(u*7+s.t*5)*6*folga*sin(PI*u)+sin(s.t*48+u*9)*.8*k*(1-solta)*sin(PI*u))};
   for(let v=R(topo);v<fim;v+=2){
     const d=onda(v),conta=(((v-topo)/46-s.t*3.2)%1+1)%1<.13;
     traco(c,x+d-(conta?1:0),v,conta?3:2,2,s.cor);traco(c,x+d,v,1,2,conta?'#ffffff':s.claro);
   }
   // O nó, enquanto o corpo ainda está no chão.
   if(k<.2){traco(c,x-3,fim-1,7,3,s.cor);traco(c,x-1,fim-3,3,7,s.cor);traco(c,x-1,fim-1,3,3,'#ffffff')}
 }
 /* A bênção cai em riscos de luz da cor do patrono, que entram no corpo. */
 function chuva(c,s,x,y,topo){
   const forca=faixa(s.t,T.queda*.6,VOLTA)*(1-faixa(s.t,VOLTA+T.volta*.5,VOLTA+T.volta*.8));if(forca<=0)return;
   for(let i=0;i<26;i++){
     const a=sin(i*12.9898)*43758.5453,z=a-Math.floor(a),u=(s.t*(1.1+z*.7)+i*.37)%1;if(z>forca)continue;
     const lado=(i%2?1:-1)*(4+(i*7%23)),n=6+(i%4)*4,v=topo+(y-10-topo)*u;
     traco(c,x+lado*(1-u*u*.75),v-n,i%3?1:2,n,i%3?s.cor:s.claro);
   }
   for(let i=0;i<10;i++){const u=(s.t*1.4+i*.1)%1;traco(c,x+sin(i*2.4)*20*(1-u*.4),y-u*46*forca,1+(i%2),2,i%2?s.cor:s.claro)}
 }
 /* Por cima do mundo, ainda no espaço da câmera: escurece tudo e desenha só o herói. */
 function sobre(c){
   if(!ativa())return;
   const s=cena,p=s.p,cam=g.MXCamera,V=g.MXView;
   c.save();
   c.globalAlpha=.62*suave(faixa(s.t,0,.35))*(s.tipo==='volta'?1-faixa(s.t,s.dura-.3,s.dura):1);
   c.fillStyle='#060912';c.fillRect(cam.x-24,cam.y-24,V.w/cam.z+48,V.h/cam.z+48);
   c.globalAlpha=1;pinta(c,s,p,R(p.x),R(p.y+14),cam.y-30);
   c.restore();
 }
 /* O herói da cena, com sombra e com o que veio buscá-lo. A Masmorra usa isto com a própria tela. */
 function pinta(c,s,p,x,y,topo){
   const [nome,k]=quadro(s),emPe=nome==='morte'?1-faixa(k,.3,.6):faixa(k,.4,.7),porte=g.MXUlt?.escala(p)||1;
   if(emPe>0){c.globalAlpha=.3*emPe;c.fillStyle='#000000';c.beginPath();c.ellipse(x,y,16*porte,5*porte,0,0,PI*2);c.fill();c.globalAlpha=1}
   if(s.tipo==='volta')(s.fio?fio:chuva)(c,s,x,y,topo);
   if(porte===1)return g.MXAnimation.cena(c,p,nome,k,x,y);
   // O Viking gigante cai e levanta do tamanho que estava.
   c.save();c.translate(x,y);c.scale(porte,porte);const ok=g.MXAnimation.cena(c,p,nome,k,0,0);c.restore();return ok;
 }
 /* Cena avulsa, para quem tem o próprio laço: soma o tempo em s.t até s.dura. */
 const avulsa=(tipo,cor='#77ffbb')=>({tipo,t:0,cor,claro:claro(cor,.6),fio:true,dura:tipo==='morte'?T.morte+T.luto:VOLTA+T.volta});
 g.MXQueda={morre,volta,ativa,passo,relogio,sobre,limpa,avulsa,pinta,de:p=>ativa()&&cena.p===p,T,get cena(){return cena}};
})(globalThis);
