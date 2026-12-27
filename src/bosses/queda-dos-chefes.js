/* A queda de cada chefe. O mundo para, a câmera chega perto e a cena é só dele; depois disso a partida
   segue do ponto em que estava. Recompensa, dano e fim de onda não moram aqui: quem chama passa `fim`.
     prepara(b)          adianta o desenho enquanto a luta acontece
     toca(b,fim,vale?)   começa a cena; false = não há cena e quem chamou segue direto
     cenas[tipo]         {dura, zoom, alto, marcos, pode(b), monta(b), passo(o,dt,t), pinta(c,o,t)}
                         o.zoom, o.alto e o.mx mudam a câmera no meio da cena; o.heroi some do mundo
   Tempo em segundos. As cenas moram em quedas-cenas.js; as desenhadas quadro a quadro vêm de
   scripts/build-quedas.cjs. O laço do jogo chama passo() e sobre(). */
(function(g){
 'use strict';
 const {max,min,round:R,floor:F}=Math,faixa=(k,a,b)=>max(0,min(1,(k-a)/(b-a))),suave=k=>k*k*(3-2*k);
 // Segundos para a câmera chegar e para ela voltar ao jogo.
 const ENTRA=.42,SAI=.46,ESCURO=.5;
 const cenas={},folhas={};let cena=null;
 const tipo=b=>b?.petId?'fera_'+b.petId:cenas[b?.type]?b.type:b?.kind;
 const ativa=()=>Boolean(cena&&cena.vale());
 /* Folha desenhada: baixa quando a luta começa e sai da memória quando a cena acaba. */
 function folha(id){
   if(typeof Image==='undefined'||!g.MXQuedasFolhas?.[id])return null;
   const im=folhas[id]??=Object.assign(new Image(),{src:'assets/bosses/quedas/'+id+'.png'});return im.complete&&im.naturalWidth?im:null;
 }
 /* Um quadro da folha com o chão em (x,y). */
 function quadro(c,id,t,x,y,esc,{vira=false,alfa=1}={}){
   const im=folha(id),m=g.MXQuedasFolhas?.[id];if(!im||alfa<=0)return false;
   const [w,h,cx,ch,n,cols,ms]=m,i=max(0,min(n-1,F(t*1000/ms+.001)));
   c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=alfa;c.translate(R(x),R(y));if(vira)c.scale(-1,1);
   c.drawImage(im,(i%cols)*w,F(i/cols)*h,w,h,R(-(cx+.5)*esc),R(-(ch+1)*esc),R(w*esc),R(h*esc));c.restore();return true;
 }
 function prepara(b){const d=cenas[tipo(b)];if(d?.folhas&&b&&!b._quedaPronta){b._quedaPronta=true;d.folhas.forEach(folha)}}
 function toca(b,fim,vale){
   const d=cenas[tipo(b)];if(!d||ativa()||g.MXQueda?.ativa()||d.pode&&!d.pode(b))return false;
   // Sem o desenho em mãos não há cena: melhor seguir do que segurar o jogo. Onde a folha é só enfeite, a cena toca sem ela.
   if(d.folhas&&d.folhas.filter(folha).length<d.folhas.length&&!d.enfeite)return false;
   const cam=g.MXCamera;
   cena={b,d,t:0,i:0,fim,vale:vale||(()=>typeof bossMajor!=='undefined'&&bossMajor===b),o:d.monta?d.monta(b):{x:b.x,y:b.y},parado:Date.now(),de:{x:cam.x,y:cam.y,z:cam.z},dura:d.dura+SAI};
   return true;
 }
 /* Interrompe sem chamar o fim: quem saiu da partida não quer a onda encerrada. */
 function limpa(){if(!cena)return;for(const id of cena.d.folhas||[])delete folhas[id];cena=null}
 function camera(s){
   if(g.MXWorld.cfg.motion)return;
   const V=g.MXView,w=g.MXWorld,cam=g.MXCamera,k=suave(faixa(s.t,0,ENTRA))*(1-suave(faixa(s.t,s.d.dura,s.dura)));
   const z=s.de.z+(max(s.de.z,min(1.9,s.de.z*(s.o.zoom||s.d.zoom||1.45)))-s.de.z)*k,mira=(de,centro,tam,lim)=>{
     const meio=de+tam/s.de.z/2,span=tam/z,pos=meio+(centro-meio)*k-span/2;return max(0,min(max(0,lim-span),R(pos*V.s)/V.s));
   };
   cam.z=z;cam.x=mira(s.de.x,s.o.mx??s.o.x,V.w,w.w);cam.y=mira(s.de.y,s.o.y-(s.o.alto||s.d.alto||46),V.h,w.h+56);
 }
 /* Um quadro da cena, no lugar da atualização do mundo. */
 function passo(dt){
   const s=cena;if(!s)return;
   s.t+=dt;camera(s);
   // [segundo, som, timbre, força do tremor]
   for(const m=s.d.marcos||[];s.i<m.length&&s.t>=m[s.i][0];s.i++){const [,som,timbre,forca]=m[s.i];if(som)g.Audio?.reforged?.(som,timbre);if(forca)triggerScreenShake(forca,120+forca*22)}
   s.d.passo?.(s.o,dt,s.t);
   for(const q of parts)q.update();releaseDeadParts();updateScreenShake(dt);
   if(typeof CombatJuiceSystem!=='undefined')CombatJuiceSystem.atualizar(dt);
   if(s.t>=s.dura){const fim=s.fim;limpa();updateUI();fim?.();return}
   updateUI();
 }
 /* O cenário respira em câmera lenta enquanto isso. */
 const relogio=t=>ativa()?cena.parado+(t-cena.parado)*.12:t;
 /* Por cima do mundo, ainda no espaço da câmera. */
 function sobre(c){
   if(!ativa())return;
   const s=cena,cam=g.MXCamera,V=g.MXView,fora=1-faixa(s.t,s.d.dura,s.dura);
   c.save();c.globalAlpha=ESCURO*suave(faixa(s.t,0,.3))*fora;c.fillStyle='#060912';c.fillRect(cam.x-24,cam.y-24,V.w/cam.z+48,V.h/cam.z+48);
   c.globalAlpha=fora;s.d.pinta(c,s.o,min(s.t,s.d.dura),s);c.restore();
 }
 // Quem participa da cena não é desenhado de novo pelo mundo.
 const esconde=p=>Boolean(cena?.o.heroi)&&cena.o.heroi===p&&ativa();
 g.MXDerrota={cenas,esconde,prepara,toca,ativa,passo,relogio,sobre,limpa,quadro,folha,tipo,ENTRA,SAI,get cena(){return cena}};
})(globalThis);
