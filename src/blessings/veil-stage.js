// Teatro do Véu e efeitos no espaço do mundo. Só há um palco animado por vez.
(function(g){
 'use strict';
 const {DEITIES}=g.MagoBlessingData;
 const still=()=>document.body.classList.contains('rv-still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const $=q=>document.querySelector(q),tau=2*Math.PI,sheets=new Map();
 let raf,flash=-2000,selection='',demo=null;
 function ring(c,x,y,r,col,s=0,end=tau){
  c.strokeStyle=col;c.beginPath();c.arc(x,y,r,s,end);c.stroke();
 }
 // No mundo, o anel é feito de blocos e fica deitado no chão.
 const floorRing=(c,x,y,r,col,w,gap,spin,n)=>g.MXPixelFx.ring(c,x,y,r,r*.45,col,w,gap,spin,n);
 function jewel(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.moveTo(x,y-r*1.55);c.lineTo(x+r,y);
  c.lineTo(x,y+r*1.55);c.lineTo(x-r,y);c.closePath();c.fill();
 }
 function halo(c,x,y,r,col){
  const light=c.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,col);light.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=light;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function show(screen,d,deck,affinity){
  if(!screen||!d)return;
  const voice=screen.id==='deity-intro-screen',asc=!!deck?.isAscension;
  screen.style.setProperty('--divine',d.color);
  if(!voice)screen.querySelector('.v-thumbnail').src=d.image;
  screen.classList.toggle('v-asc',asc);
  if(voice){
   if(demo)screen.querySelector('.v-tour').hidden=asc||affinity>0;
   screen.querySelector('.v-stamp').textContent=asc?'Ascensão  ·  III':'Corte do Véu';
   screen.querySelector('.deity-dialogue-continue').innerHTML=(asc?'Escolher legado':'Ouvir o chamado')+' <span>›</span>';
  }else{
   screen.querySelector('#card-deity-label').innerHTML=d.name+'<em>◆</em>Afinidade '+affinity+'/3';
   if(demo)screen.querySelector('#card-wave-label').textContent='Treino no Véu';
   const skip=screen.querySelector('.card-skip-btn');
   if(demo&&!asc)skip.textContent='Lutar agora';
  }
  const canvas=screen.querySelector('canvas'),c=canvas.getContext('2d');
  let sheet=sheets.get(d.id);
  if(!sheet){sheet=new Image();sheet.src=d.image.replace('.png','-poses.png');sheets.set(d.id,sheet);}
  const start=performance.now(),tint=d.color,seed=DEITIES.indexOf(d);
  let last=0;
  selection='';flash=-2000;cancelAnimationFrame(raf);
  function frame(now){
   if(!screen.classList.contains('open'))return;
   raf=requestAnimationFrame(frame);
   const quiet=still();
   if(now-last<(quiet?250:32))return;
   last=now;
   const t=quiet?0:(now-start)/1000,p=quiet?0:Math.max(0,1-(now-flash)/540);
   c.clearRect(0,0,320,380);
   c.save();c.translate(160,148);
   halo(c,0,0,158,tint+'9c');
   c.fillStyle='#060b20ce';c.beginPath();c.arc(0,0,111,0,tau);c.fill();
   c.save();c.rotate(t*.035);
   for(const r of [91,108,112,133])ring(c,0,0,r,(asc?'#ffcf70':tint)+(r===112?'cb':'65'));
   for(let i=0;i<48;i++){
    c.rotate(tau/48);
    c.fillStyle=i%4?tint+'b0':'#ffe3aa';
    c.fillRect(-.5,112,1,i%4?4:17);
    if(i%4===0){
     jewel(c,0,124,4,'#e6c78a');jewel(c,0,124,2,'#0a1022');
     ring(c,0,0,120,tint+'8c',-1.47,-1.16);
    }else{
     const rune=(i*17+seed*3)%9;
     c.fillRect(-2,97,1,7);c.fillRect(2,98,1,rune%4+4);c.fillRect(-1,98+rune%5,3,1);
    }
   }
   c.restore();
   for(let j=0;j<8;j++){
    c.save();c.rotate(j*tau/8-.05*t);
    jewel(c,0,133,3+Math.sin(t+j),tint);c.restore();
   }
   c.restore();
   if(sheet.naturalWidth){
    c.imageSmoothingEnabled=false;
    const f=Math.floor(t*7)%12;
    c.drawImage(sheet,0,190*f,160,190,0,0,320,380);
    c.globalCompositeOperation='lighter';
    for(const x of [142,178])halo(c,x,124,15+2*Math.sin(t*4),tint+'57');
    halo(c,160,221,26+4*Math.sin(t*4),tint+'52');
    if(p)halo(c,160,218,126*p+1,selection+'bd');
    c.globalCompositeOperation='source-over';
   }
   for(let i=0;i<56;i++){
    const y=360-((i*37+t*(9+i%6*3))%360),x=(i*97+Math.sin(i+t)*6+320)%320;
    c.globalAlpha=.57+.4*Math.sin(i+t*2);
    if(i%9===0)jewel(c,x,y,2,i%2?tint:'#ffe9bf');
    else{c.fillStyle=tint;c.fillRect(x|0,y|0,1+i%2,2);}
   }
   c.globalAlpha=1;
  }
  raf=requestAnimationFrame(frame);
 }
 function pick(card){
  flash=performance.now();selection=g.MagoBlessingData.RARITY_META[card.rarity].color;
  Audio.reforged('seal',card.deityId);
 }
 function confirm(card){
  flash=performance.now();selection=DEITIES.find(d=>d.id===card.deityId).color;
  Audio.reforged(card.isAscension?'ascend':'pact',card.deityId);
 }
 // Brilhos, traços de impacto e selos têm duração limitada pelo relógio da partida.
 // Um carimbo por patrono. Cada poder herda a cor e o símbolo do seu portador.
 const sigils=new Map();
 function sigil(c,x,y,d,size){
  if(!sigils.has(d.id)){
   const seal=document.createElement('canvas');seal.width=seal.height=24;
   const brush=seal.getContext('2d');
   if(!g.VigilIcons?.paintMask(brush,d.glyph,0,0,1,d.color)){
    const strokes=LunarArt.icon(d.glyph,22).match(/<path d="([^"]+)"/)?.[1];
    if(strokes){brush.fillStyle=d.color;brush.scale(2,2);brush.fill(new Path2D(strokes))}
   }
   sigils.set(d.id,seal);
  }
  c.drawImage(sigils.get(d.id),Math.round(x-size/2),Math.round(y-size/2),size,size);
 }
 function draw(c,pl){
  const s=pl?.cardEffects?.veil;if(!s||pl.dead)return;
  const motion=g.MXWorld?.cfg?.particles!==false&&!document.body.classList.contains('rv-still');
  c.save();
  c.lineWidth=1.4;c.imageSmoothingEnabled=false;
  for(const m of s.marks){
   jewel(c,m.target.x,m.target.y-25,4,m.color);
   jewel(c,m.target.x,m.target.y-25,2,'#171127');
  }
  if(s.buffs.length){
   // Um selo por bênção ativa, acima da cabeça, com o tempo escorrendo embaixo.
   // O texto do efeito fica na carta: aqui ele tampava a luta.
   const show=s.buffs.slice(0,4),lado=15,x0=Math.round(pl.x-(show.length*(lado+2)-2)/2),y0=Math.round(pl.y-66);
   floorRing(c,pl.x,pl.y+13,25,show[0].color,2,.55,motion?s.t*1.6:0,8);
   show.forEach((b,i)=>{
    const x=x0+i*(lado+2),vida=Math.max(0,Math.min(1,(b.until-s.t)/(b.key==='ward'?4:3)));
    c.fillStyle='#03060c';c.fillRect(x,y0,lado,lado+4);
    c.fillStyle=b.color;c.fillRect(x+1,y0+1,lado-2,lado-2);
    c.fillStyle='#0d1730';c.fillRect(x+2,y0+2,lado-4,lado-4);
    sigil(c,x+lado/2,y0+lado/2,DEITIES.find(d=>d.id===b.card.deityId),11);
    c.fillStyle=b.color;c.fillRect(x+1,y0+lado+1,Math.round((lado-2)*vida),2);
   });
  }
  for(const f of s.fx){
   const a=Math.max(0,(s.t-f.t)/.56),t=motion?a:.65,col=f.color,x=f.x,y=f.y;
   c.globalAlpha=Math.max(0,1-a*a);
   if(f.x2!=null){
    const dx=f.x2-x,dy=f.y2-y;
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));const len=Math.hypot(dx,dy);
    if(f.kind==='arc')g.MXPixelFx.bolt(c,0,0,len,0,Math.floor(t*9)+f.seed,col,'#fffef0',3);
    else for(let i=0,n=Math.ceil(len/5);i<=n;i++){
     // Traço em blocos, com o miolo claro correndo na frente.
     const u=i/n,v=f.kind==='echo'?-40*(1-t)*4*u*(1-u)*.5:0,k=2+Math.round(2*(1-t));
     c.fillStyle=Math.abs(u-t)<.16?'#fffef0':col;c.fillRect(Math.round(len*u),Math.round(v-k/2),3,k);
    }
    jewel(c,len*(f.kind==='drain'?1-t:t),0,4,'#ffebce');c.restore();
    g.MXPixelFx.star(c,f.x2,f.y2,10,Math.min(.99,t),col);continue;
   }
   const r=f.r*(f.kind==='well'?1-t*.8:.45+.55*(1-(1-t)**3));
   if(f.kind==='well'||f.kind==='nova'||f.kind==='thorn'||f.kind==='seal'){
    const P=g.MXPixelFx,base=y+10,giro=f.seed+(f.kind==='well'?t*3:t*.6);
    floorRing(c,x,base,r,col,3,.3+.4*t,giro);
    floorRing(c,x,base,r*.72,'#fffdf0',2,.6,-giro,10);
    if(motion)sigil(c,x,y-18-t*16,DEITIES[f.seed],f.asc?29:20);
    for(let i=0;i<10;i++){
     const a=i*tau/10+giro,px=x+r*Math.cos(a),py=base+r*.45*Math.sin(a),sobe=Math.sin(Math.PI*Math.min(1,t*1.25));
     if(f.kind==='thorn')P.crystal(c,px,py,8+20*sobe,4,-Math.cos(a)*7,['#14210f',col,col,'#fffdf0']);
     else if(f.kind==='well')P.box(c,px,py-12*sobe,2,5,i%2?col:'#fffdf0');
     else P.diamond(c,px,py-22*sobe,3,col,'#fffdf0');
    }
   }else if(motion){
    sigil(c,x,y-26-t*28,DEITIES[f.seed],f.asc?24:16);
    for(let i=0;i<8;i++){
     const rot=i*tau/8+t;
     jewel(c,x+Math.cos(rot)*r*.7,y+Math.sin(rot)*r*.4-t*38,2.3,col);
    }
   }
  }
  c.restore();
 }
 document.addEventListener('keydown',event=>{
  const frame=$('#card-screen');
  if(!frame.classList.contains('open')){
   if(demo&&$('.v-tour:not([hidden])')&&['ArrowLeft','ArrowRight'].includes(event.key)){
    event.preventDefault();event.stopPropagation();demo.visit(event.key==='ArrowRight'?1:-1);
   }
   return;
  }
  const buttons=[...frame.querySelectorAll('.bless-card')];
  const index=buttons.findIndex(b=>b.classList.contains('selected'));
  let next=Number(event.key)-1;
  if(['ArrowUp','ArrowLeft'].includes(event.key))next=index<1?buttons.length-1:index-1;
  if(['ArrowDown','ArrowRight'].includes(event.key))next=(index+1)%buttons.length;
  if(!buttons[next])return;
  event.preventDefault();event.stopPropagation();buttons[next].click();
 },true);
 // O treino usa o save isolado do laboratório. A campanha mantém o sorteio ponderado.
 function practice(){
  if(new URLSearchParams(location.search).get('lab')!=='1')return;
  demo={index:0};
  const nav=document.createElement('nav');nav.className='v-tour';
  nav.innerHTML='<button aria-label="Anterior">‹</button><span></span><button aria-label="Próximo">›</button>';
  $('.v-voice').prepend(nav);
  const visit=delta=>{
   if(delta&&deityIntroTransitioning)return;
   demo.index=(demo.index+delta+DEITIES.length)%DEITIES.length;
   const d=DEITIES[demo.index],owned=activeCardBlessings.map(b=>b.id);
   nav.querySelector('span').textContent='Treino   '+(demo.index+1)+' / '+DEITIES.length;
   const deck=d.boons.filter(b=>!owned.includes(b.id)).slice(0,3)
    .map((b,i)=>g.makeVeilCard(d,b,['rara','epica','lendaria'][i]));
   deck.deityId=d.id;cardOfferOpen=true;state='shop';hideAllScreens();openDeityIntro(d.id,deck);
  };
  nav.firstChild.onclick=()=>visit(-1);nav.lastChild.onclick=()=>visit(1);
  demo.visit=visit;visit(0);
 }
 function resume(chosen){
  if(!demo)return false;
  if(chosen&&activeCardBlessings.length<3){demo.visit(0);return true;}
  demo=null;$('.v-tour')?.remove();state='playing';Audio.playCombatMusic(campaignArenaForWave(wave));return true;
 }
 g.VeilStage={show,pick,confirm,draw,practice,resume};
})(window);
