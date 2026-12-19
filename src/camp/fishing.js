// Pescaria no vale. A paisagem é composta uma vez para cada enquadramento.
(function(g){
 'use strict';
 let backdrop,tag;
 // Em pé, a cena fica em cima e o painel embaixo; deitada, o painel ocupa a direita.
 const retrato=(w,h)=>w<901&&h>w;
 // Até onde vai o píer, em fração da largura.
 const cais=(w,h)=>w>=901?.33:retrato(w,h)?.36:.25;
 // Onde a boia cai: na água livre entre o píer e o painel, mais longe com mais força.
 function alvo(power){
   const w=innerWidth,h=innerHeight,caixa=document.getElementById('fish-panel-wrap')?.getBoundingClientRect();
   const perto=w*cais(w,h)+30,longe=retrato(w,h)||!caixa?w-40:caixa.left-40;
   return {x:Math.round(perto+Math.max(0,longe-perto)*power),y:Math.round(h*(retrato(w,h)?.33:.68))};
 }
 function build(w,h,location){
   const p=MXPixel.make({w,h,bounds:{t:0,b:h,l:0},seed:822,arena:'lake',names:{lake:1},random:MXWorld.random},0,0);
   const {W,H,box,grad,int,pick,polygon,poly,oval,halo,line,block}=p;
   const R=Math.round,bank=R(H*(retrato(w,h)?.29:.62)),water=R(bank*.77),pier=cais(w,h);
   const pal=({rio:['#18253e','#956080','#ffb176','#437f9b'],lago:['#171636','#78447c','#faa590','#36759a'],
      noite:['#0d1028','#30326e','#748ecc','#324776'],abismo:['#110c23','#552266','#d25c96','#583677']})[location];
   grad(0,water,pal.slice(0,3));
   for(let i=0;i<140;i++)box(int(0,W),int(0,water*.6),i%4?1:2,1,'#fff0b887');
   const u=R(W*.38),v=R(water*.51),r=Math.min(29,R(water*.21));
   halo(u,v,r*4,r*4,'#ffd9aa',.34);
   if(location!=='noite')oval(u,v,r,r,'#fff4bc');
   else for(let y=-r;y<=r;y++){                  // minguante: só a parte acesa, sem disco escuro no céu
     const a=R(Math.sqrt(r*r-y*y)),q=r*r*.74-(y+r*.22)**2,b=q>0?R(r*.46-Math.sqrt(q)):a;
     const fim=Math.min(a,b);if(fim>-a)box(u-a,v+y,fim+a,1,'#fff4bc');
   }
   for(let i=0;i<64;i++)box(int(0,W),int(water*.3,water*.8),int(8,85),int(1,3),'#ffe1bf36');
   for(let j=0;j<3;j++){
     const z=['#654574','#413565','#1c234a'][j];
     for(let a=-55;a<W+80;a+=int(30,78)){
       const y=water-int(16,Math.max(21,R(water*.6)))*(1-.29*j);
       poly([a-105,water,a-16,y+11,a,y,a+32,y+21,a+106,water],z);
       poly([a-105,water,a-16,y+11,a,y,a-21,y+26,a-28,y+24,a-52,water],'#ffad9d21');
     }
   }
   const pine=(x,y,height,col)=>{
     box(x-1,y-height,3,height,col);
     for(let j=0;j<4;j++){
       const w=R((4+j*1.7)*height/42),b=R(y-height+j*height*.19);
       poly([x,b,x-w,b+height*.35,x,b+height*.32,x+w,b+height*.35],col);
     }
   };
   for(let x=0;x<W;x+=int(3,8))pine(x,water,int(7,25),'#151c38');
   for(let i=0;i<14;i++){
     const x=int(0,W);box(x,water-6,7,6,'#10142b');poly([x-2,water-5,x+3,water-11,x+9,water-5],'#130e25');
     box(x+2,water-4,2,2,'#ffd385');halo(x+2,water-4,7,7,'#ff9333',.55);
   }
   grad(water,H-water,[pal[3],'#192e53','#090d20']);
   for(let i=0;i<1100;i++){
     const y=int(water,H),x=int(-12,W);
     box(x,y,int(2,18),1,pick(['#8fa5da30','#1017323d','#fbd3e528']));
   }
   for(let i=0;i<60;i++)box(u+int(-24,20),int(water,bank+30),int(2,20),1,'#ffcca777');
   for(let x=-10;x<W*pier*.52;x+=int(8,17))pine(x,bank-6,int(50,Math.max(57,bank)),'#11142b');
   const edge=R(W*pier),wood=['#120f22','#39223a','#744137','#ce8851'];
   for(let x=0;x<edge;x+=38){
     block(x,bank-12,8,48,wood);block(x-1,bank-14,10,5,wood);
     for(let j=0;j<14;j++)box(x+int(-4,6),bank+int(21,51),int(3,9),1,'#5385b1');
   }
   block(0,bank,edge,11,wood);
   for(let x=0;x<edge;x+=12)block(x,bank-4,13,7,wood);
   for(const x of [R(W*pier*.21),edge-9]){
     block(x,bank-37,4,40,wood);block(x-4,bank-41,12,16,wood);box(x-2,bank-38,8,10,'#ffb442');
     box(x,bank-37,4,8,'#fff3a2');halo(x,bank-32,37,36,'#ff892e',.7);
   }
   for(let x=0;x<W;x+=int(3,11)){
     const y=H-int(5,24)-R((1-Math.sin(Math.PI*x/W))*60);
     line(x,H,x+int(-12,10),y,'#10172a',3);
     if(x<W*.13||x>W*.92)oval(x,y,6,3,pick(['#122544','#101729','#223755']));
   }
   return {surface:p.surface,bank:bank*2,water:water*2};
 }
 function scene(c,w,h,t,location='lago'){
   const key=w+'-'+h+location;
   if(key!==tag){backdrop=build(w,h,location);tag=key}
   c.imageSmoothingEnabled=false;
   c.drawImage(backdrop.surface,0,0,w,h);
   if(!MXWorld.cfg.motion)for(let i=0;i<90;i++){
     const x=(123*i+t*.012)%w,y=backdrop.water+((i*67)%(h-backdrop.water));
     if(x<w*(cais(w,h)+.02)&&y>backdrop.bank-32)continue;
     c.fillStyle=i%4?'#b7edff47':'#ffd28f63';
     c.fillRect(Math.round(x),Math.round(y+2*Math.sin(t*.002+i)),6+Math.round(5*Math.cos(t*.003+i)),2);
   }
   return backdrop.bank;
 }
 // Uma ação para travar a força. Teclado, mouse e toque usam a mesma janela.
 function aim(location){
   if(fishingState?.phase!=='idle')return;
   const trip=fishingState;trip.phase='aim';trip.location=location;
   _fishSceneState.region=location;_fishSceneState.phase='aim';
   _setFishPhase('aim');
   _setFishStatus('<div class="fish-power"><span>Força do lançamento</span><div class="fp-forca"><i></i></div><small>Na ponta dourada, os peixes raros mordem mais.</small><div class="fp-acoes"><button type="button" class="fp-btn ouro" data-lancar><span>Lançar</span><kbd>Espaço</kbd></button><button type="button" class="fp-btn" data-voltar>Trocar de água</button></div></div>');
   const strip=document.querySelector('.fish-power i'),button=document.querySelector('[data-lancar]');
   const start=performance.now();let frame,power=.2;
   function tick(now){
     power=.16+.84*(1-Math.abs(1-((now-start)/1100)%2));
     strip.style.width=(100*power)+'%';strip.classList.toggle('ouro',power>=.8);frame=requestAnimationFrame(tick);
   }
   function release(){
     if(trip!==fishingState||trip.phase!=='aim')return;
     trip.off();trip.power=power;trip.phase='idle';Audio.reforged('select');
     _startFishCast(location);
   }
   function key(e){if(e.code==='Space'){e.preventDefault();if(!e.repeat)release()}}
   trip.off=()=>{cancelAnimationFrame(frame);document.removeEventListener('keydown',key);button.onclick=null};
   document.querySelector('[data-voltar]').onclick=()=>{if(trip===fishingState&&trip.phase==='aim'){trip.off();_fishIdle()}};
   button.onclick=release;document.addEventListener('keydown',key);
   frame=requestAnimationFrame(tick);
 }
 function escape(){
   fishingState.off();
   _fishIdle('O peixe escapou. Segure para subir, solte para descer.');
   Audio.reforged('back');
 }
 function move(mg,fish,dt,h,rod){
   mg.elapsed+=dt;mg.targetTimer-=dt;
   if(mg.targetTimer<=0){
     const {targetMin,targetMax}=mg.difficulty;
     mg.targetTimer=targetMin+Math.random()*(targetMax-targetMin);
     const reach=fish.rarity==='comum'?.26:.55;
     const y=mg.fishY/h+(Math.random()-.5)*2*reach;
     const lo=fish.id==='bagre'?.34:.045,hi=fish.id==='truta'?.7:.955;
     mg.fishTarget=h*Math.max(lo,Math.min(hi,y));
     if(fish.id==='enguia'||fish.id==='dragao')mg.fishVY=Math.sign(mg.fishTarget-mg.fishY)*2;
   }
   const k=dt/16.667;
   mg.fishVY=(mg.fishVY+(mg.fishTarget-mg.fishY)*.012*mg.fishSpd*k)*Math.pow(.84,k);
   mg.fishY=Math.max(6,Math.min(h-6,mg.fishY+mg.fishVY*k));
   const accel=mg.pressing?-.56:.47,cap=4.2+rod*.15;
   mg.velocity=Math.max(-cap,Math.min(cap,(mg.velocity+accel*k)*Math.pow(.94,k)));
   mg.barY+=mg.velocity*k;
   const edge=mg.barH/2+2;
   if(mg.barY<edge||mg.barY>h-edge){
     mg.barY=Math.max(edge,Math.min(h-edge,mg.barY));mg.velocity*=-.23;
   }
   const inside=Math.abs(mg.barY-mg.fishY)<=mg.barH/2;
   if(inside)mg.inside+=dt;
   mg.progress=Math.min(1,Math.max(0,mg.progress+(inside?mg.difficulty.gain*.19:-mg.difficulty.loss*.58)*dt));
   return inside;
 }
 g.ValleyFishing={scene,aim,move,escape,cais,alvo};
})(globalThis);
