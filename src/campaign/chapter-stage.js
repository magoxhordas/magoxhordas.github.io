// Travessias do Véu. Cenários em três planos, com a mesma animação de heróis e pets da arena.
(function(g){
'use strict';
const {CAMPAIGN_CHAPTERS:chapters,CAMPAIGN_CHAPTER_DURATION:duration}=g.MagoCampaignChapterData;
const all=Object.values(chapters),screen=document.getElementById('campaign-chapter-screen');
const $=selector=>screen.querySelector(selector),canvas=$('.cross-view'),c=canvas.getContext('2d');
const {sin,cos,PI,round,floor,min,max,abs}=Math;
const cache=new Map();
const still=()=>document.body.classList.contains('rv-still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=t=>min(1,max(0,t));
let show=null,raf=0;
// Capítulos com cena própria: céu vivo, peças soltas, tremor e o que passa na frente.
const arte=n=>n===6?g.MXTravessiaNavio:n===7?g.MXTravessiaArena:null;
function pictures(number){
 if(!cache.has(number))cache.set(number,['sky','realm','cliff'].map(layer=>{
  const image=new Image();image.src='assets/crossings/'+number+'-'+layer+'.png';return image;
 }));
 arte(number)?.preparar();
 return cache.get(number);
}
pictures(1);
function rect(x,y,w,h,col){
 c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h));
}
function beam(x,y,u,v,col){
 const n=Math.ceil(max(1,abs(x-u),abs(y-v)));
 for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,1,1,col);
}
function glow(x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g);
}
function sparkle(x,y,n,col){
 beam(x-n,y,x+n,y,col);beam(x,y-n-1,x,y+n+1,col);
 rect(x,y,1,1,'#fffde0');
}
function wind(x,y,w,h,t,col){
 rect(x,y-1,1,h+1,'#090c1e');
 for(let k=0;k<w;k++){
  const v=y+(1-Math.cos(k*2.4/w))*1.5+sin(t*3-k*.35)*k*.13;
  const length=h*(1-.37*k/w)-(k>w-4?k%3:0);
  rect(x+k+1,v,1,length,col);rect(x+k+1,v,1,1,'#fcc871');
  if(sin(k*.4-t*3)>.55)rect(x+k+1,v+1,1,length-1,'#090c1e77');
 }
}
function moth(x,y,t,size,col){
 const q=abs(sin(t*7))*size;
 for(const s of [-1,1]){
  beam(x,y,x+q*s,y-q*.6,col);
  beam(x+q*s,y-q*.6,x+q*.4*s,y-q*.7,col);
  beam(x,y+1,x+q*s,y-q*.6,col);
 }
}
function lantern(x,y,t,scale){
 const u=x+sin(t*1.8+x)*scale*3,v=y+scale*36;
 beam(x,y,u,v,'#a05c63');
 rect(u-4*scale,v,scale*9,scale*13,'#35152a');
 rect(u-3*scale,v+scale*2,scale*7,scale*8,'#fa4756');
 rect(u-scale,v+scale*3,scale*3,scale*6,'#ffe695');
 glow(u,v+scale*5,22*scale,'#ff633d9c');
 for(let i=0;i<4;i++)beam(u-2+i,v+scale*13,u-3+i+sin(t*2)*3,v+scale*18,'#f04a59');
}
function weather(ch,t){
 const n=ch.number,k=ch.tint;
 // Os pontos de luz acompanham as coordenadas do plano intermediário.
 const light=(x,y,r,col,a)=>{c.save();c.globalAlpha*=a;glow(x,y,r,col+'ed');c.restore()};
 if(n===1){
  for(const [x,y] of [[504,21],[421,42],[587,42],[448,70],[560,70]])wind(x,y,17,6,t+x,'#ad3358');
  g.MXWilds.haunt(c,t,504,0,true,light,1);
 }else if(n===2){
  g.MXWilds.grove(c,t,504,0,true,light,1);
  const a=clamp((t-1.4)/1.5);
  for(const s of [-1,1]){
   for(const [u,y,size] of [[7,126,6],[20,121,4],[25,112,2],[13,114,2]]){
    const x=512+s*u;
    glow(x,y,8+6*a,'#ff1e3696');
    rect(x-1,y-size*.7,2,size*1.35,'#fff5ae');
   }
  }
  lantern(364,83,t,.88);lantern(647,64,t,1);lantern(452,79,t,.74);
  for(let j=0;j<3;j++){
   const x=452+56*j+sin(t+j)*25,y=197+10*cos(t*2+3*j);
   glow(x,y,13,'#ff7990a2');moth(x,y,t+j,5,'#ffecbd');
  }
 }else if(n===3){
  const pulse=3+2*sin(t*3);
  glow(505,136,23+pulse*3,'#8ffffecf');sparkle(505,136,pulse,'#ecfeff');
  for(let i=0;i<16;i++){
   const x=426+((29*i)%157),y=145+((28*i)%77)+sin(t*1.6+i)*7;
   c.globalAlpha=.4+.5*(1+sin(4*t+i))*.5;
   for(let j=-4;j<=4;j++){
    const w=(1-abs(j)/4)*(1+cos(i+t*2));
    rect(x-w,y+j,w+1,1,j>0?'#57c8fa':'#dafbff');
   }
  }
  c.globalAlpha=1;
 }else if(n===4){
  const awaken=clamp((t-1.5)*1.25),breath=.5+.5*sin(2.75*t);
  for(const dir of [-1,1]){
   const x=504+dir*32;
   c.globalAlpha=awaken;
   glow(x,163,26+breath*7,'#ff3214ef');
   for(let j=-6;j<=6;j++){
    const h=(1-abs(j)/7)*(7+3*breath);
    rect(x+j,163-h-dir*j*.25,1,2*h,'#ff8626');
   }
   rect(x-1,156,3,14,'#fff9c4');
   sparkle(x,163,2,'#ffeb92');
  }
  glow(504,152,10+4*breath,'#fff9adac');
  c.globalAlpha=1;
  for(let j=0;j<15;j++){
   const x=311+((t*32+j*93)%358),y=254+j*2+sin(j+t)*5;
   glow(x,y,18+j,'#ffbd595a');
  }
  for(let j=0;j<22;j++){
   const age=(t*.52+j*.173)%1;
   const x=504+sin(j*2.54)*(13+age*76)+age*26;
   c.globalAlpha=breath*(1-age)*awaken;
   rect(x,237+age*40,2,1+j%3,'#ffca58');
  }
  c.globalAlpha=1;
 }else if(n>5){
  arte(n)?.cena(c,t,glow,still());
 }else{
  glow(504,88,67+11*sin(t*3),'#ff8124ac');
  // Projeções da caldeira em trajetórias balísticas.
  for(let i=0;i<56;i++){
   const q=(t*.65+i*.179)%1,u=(i%2?-1:1)*(15+i%9*9);
   const x=505+u*q,y=88-q*(110+i%7*8)+186*q*q;
   rect(x,y,2,2,i%3?'#ffab41':'#fff6af');
   beam(x,y,x-u*.05,y+(110+i%7*8-372*q)*.05,'#ff741d90');
  }
  for(let j=0;j<25;j++){
   const y=109+((t*66+j*37)%122),x=502+sin(j*81)*(y-92)*.4+sin(y*.4)*3;
   glow(x,y,10,'#ff9018bc');rect(x,y,1,3,'#ffd975');
  }
 }
 for(let i=0;i<82;i++){
  const phase=(i*.817+t*.29)%1,x=320+i*53%345,y=254+(i*7)%48;
  const v=sin(phase*PI);
  if(n===4)rect(x+phase*28,y,round(1+v*7),1,'#ffb95666');
  else rect(x+phase*9,y,round(1+v*11),1,n===5?'#ffad426e':k+'4f');
 }
}
function particles(ch,t){
 const n=ch.number;
 if(g.MXWorld?.cfg?.particles===false)return;
 const snow=n===3,desert=n===4,fire=n===5;
 if(n===6){
  // Chuva inclinada no lugar das partículas soltas.
  for(let j=0;j<120;j++){
   const v=300+j%5*46,x=(j*127-v*.32*t+90000)%720,y=(j*43+v*t)%404;
   c.globalAlpha=.16+j%4*.06;for(let k=0;k<4;k++)rect(x-k,y+k*3,1,3,'#cdf3f2');
  }
  c.globalAlpha=1;return;
 }
 const wind=desert?68:snow?-24:8;
 for(let j=0;j<(snow?158:87);j++){
  const rate=1+(j%5)*.23;
  const x=(j*127+wind*rate*t+sin(t*1.2+j)*9+7000)%700;
  const y=(j*43+(snow?33:desert?-3:fire?-30:-12)*rate*t+sin(j+t)*4+40000)%400;
  c.globalAlpha=.24+.62*(.5+.5*sin(j+t*rate));
  if(j%7===0&&!snow&&!desert)glow(x,y,9,ch.tint+'ba');
  if(j%11===0) sparkle(x,y,1,ch.tint);
  else rect(x,y,desert?4:j%5?1:2,fire?2:1,snow?'#efffff':desert?'#ffe8af':ch.tint);
 }
 c.globalAlpha=1;
}
function party(people,pet,pet2,t,tint,gallery){
 const progress=clamp(t/1.36),walk=progress<1;
 for(const [j,id] of people.entries()){
  const x=round(408-42*j-22*(1-progress)),y=round(314-8*(1-progress));
  glow(x,y-18,41,tint+'52');
  rect(x-15,y-1,31,3,'#08081b');
  c.save();c.translate(x,y);c.scale(1.22,1.22);
  g.MXAnimation.camp(c,id,'up',false,0,0,walk,t*1000,null,0,gallery?null:g.MXRoupa?.viva(id));
  c.restore();
  if(id==='mage'||id==='necromancer'){
   const u=x+21+3*sin(t),v=y-33+2*cos(t*3);
   glow(u,v,13,tint+'cc');sparkle(u,v,2,tint);
  }
 }
 const bicho=(id,x,y,fase)=>g.MXFamiliars?.sprite(c,id,g.MXFamiliars.evoluiu(id)&&'evo',x-18*(1-progress),y-petLift(id,t),false,walk?10:9,t*7+fase,40);
 if(pet)bicho(pet,434,313,0);
 if(pet2)bicho(pet2,366-42*(people.length-1),311,3);
}
function petLift(id,t){return id==='zefiro'?16+sin(4*t)*3:0;}
function paint(scene,t){
 const {ch,layers,people,pet,pet2}=scene;
 const mobile=matchMedia('(max-aspect-ratio: 11/10)').matches;
 const aspect=canvas.clientWidth/max(1,canvas.clientHeight);
 const h=mobile?350:Math.min(384,Math.max(332,640/aspect));
 const w=mobile?min(568,h*aspect):min(684,max(560,h*aspect));
 const W=round(w),H=round(h);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
 // No retrato, o herói e o horizonte dividem o mesmo enquadramento.
 const x0=mobile?round((people.length===2?465:491)-W/2):round(502-W*.735),y0=min(21,round(181-H*.46));
 const travel=clamp(t*1000/duration)-.5;
 c.imageSmoothingEnabled=false;c.clearRect(0,0,W,H);
 for(const [i,im] of layers.entries()){
  if(!im.naturalWidth)continue;
  c.save();
  const x=round(min(704-W,max(0,x0+travel*[3,12,27][i])));
  const y=round(max(0,min(396-H,y0+travel*[2,4,8][i])));
  c.translate(-x,-y+(arte(ch.number)?.tremor(t,still())||0));
  c.drawImage(im,0,0);
  if(i===0)arte(ch.number)?.ceu(c,t,still(),glow);
  if(i===1)weather(ch,t);
  if(i===2){
   arte(ch.number)?.frente?.(c,t,glow);
   if(ch.number===1){
    for(const [u,v] of [[324,233],[352,273],[593,244]]){
     const a=sin(t*3+u),x=u+2*a,y=v+sin(t*4+u)*2;
     glow(x,y,18+3*a,'#42ffe2aa');
     for(let j=0;j<8;j++){
      const width=Math.ceil((8-j)/3);
      rect(x+sin(t*4+j*.5)*j*.35-width,y-j,width*2,1,j<3?'#d9fff2':'#48efcf');
     }
    }
   }
   party(people,pet,pet2,t,ch.tint,scene.gallery);
   particles(ch,t);
  }
  c.restore();
 }
}
// O alfabeto do menu recebe acentos e um relevo de três tons.
function lettering(title,tint){
 const labels=title.map(s=>[...s.toUpperCase()].map(ch=>{
  if(ch===' ')return {w:5,rows:[]};
  const key=ch.normalize('NFD')[0];
  const rows=g.MXLunarLetters[key].split(' ').map(v=>parseInt(v,16));
  return {ch,rows,w:max(...rows.map(v=>v.toString(2).length))};
 }));
 const widths=labels.map(line=>line.reduce((n,l)=>n+l.w+2,0)-2);
 const stamp=$('.cross-lettering'),ctx=stamp.getContext('2d');
 stamp.width=max(132,...widths)+5;stamp.height=44;
 const tones=['#fffde7','#fff0c6','#f5d496','#c69663'];
 function glyph(x,y,w,char,i){
  ctx.fillStyle='#100c20';ctx.fillRect(x,y+1,w,2);
  ctx.fillStyle=i===0?tones[3]:'#173049';ctx.fillRect(x,y+1,w,1);
  ctx.fillStyle=char<4?tones[0]:char<8?i?tint:tones[1]:i?tint:tones[2];
  ctx.fillRect(x,y,w,1);
 }
 labels.forEach((line,i)=>{
  let x=floor((stamp.width-widths[i])/2);
  const y=5+21*i;
  for(const {ch,w,rows} of line){
   const mid=x+floor(w/2);
   if(ch==='Ã'||ch==='Õ'){
    glyph(mid-3,y-3,3,2,i);glyph(mid,y-2,3,2,i);glyph(mid+3,y-3,1,2,i);
   }else if(ch==='É'||ch==='Ó'){
    for(let j=0;j<3;j++)glyph(mid+2-j,y-4+j,2,2,i);
   }
   rows.forEach((v,k)=>{
    for(let u=0;u<w;u++)if(v&(1<<u))glyph(x+w-u-1,y+k,1,k,i);
   });
   if(ch==='Ç'){glyph(mid,y+14,2,10,i);glyph(mid-2,y+15,3,10,i);}
   x+=w+2;
  }
 });
 stamp.parentElement.setAttribute('aria-label',title.join(' '));
}
function paintInscription(ch){
 const patron=g.MagoBlessingData.DEITIES.find(d=>d.id===ch.patron);
 screen.dataset.chapter=String(ch.number);
 screen.style.setProperty('--cross-tint',ch.tint);
 $('.cross-number').textContent='Capítulo '+ch.roman;
 $('.cross-line').textContent='“'+ch.line+'”';
 $('.cross-speaker b').textContent=patron.name;
 $('.cross-speaker img').src=patron.image;
 $('.cross-speaker span').textContent=patron.title;
 $('.cross-track').innerHTML=all.map(d=>'<span class="'+(d===ch?'here':d.number<ch.number?'visited':'')+'">'+g.LunarArt.icon(d.glyph,19)+'</span>').join('');
 $('.cross-trim').innerHTML=g.LunarArt.trim();
 lettering(ch.title,ch.tint);
}
function close(){
 cancelAnimationFrame(raf);show=null;
 if(screen.contains(document.activeElement))document.activeElement.blur();
 screen.classList.remove('active','cross-gallery','cross-still');
 screen.setAttribute('aria-hidden','true');
 document.body.classList.remove('campaign-chapter-active');
}
function open(ch,{people,pet,pet2,skip,gallery=false}){
 close();
 paintInscription(ch);
 const scene=show={ch,people,pet,pet2,skip,gallery,layers:pictures(ch.number),start:performance.now()};
 screen.classList.toggle('cross-gallery',gallery);
 screen.classList.toggle('cross-still',still());
 screen.setAttribute('aria-hidden','false');
 document.body.classList.add('campaign-chapter-active');
 void screen.offsetWidth;
 screen.classList.add('active');
 screen.focus({preventScroll:true});
 let last=-1e3;
 function tick(now){
  if(show!==scene)return;
  raf=requestAnimationFrame(tick);
  const reduced=still();
  if(now-last<(reduced?280:32))return;
  last=now;
  paint(scene,reduced?2.5:(now-scene.start)/1000);
 }
 tick(scene.start);
 if(ch.number<all.length)pictures(ch.number+1);
}
function advance(){
 if(show&&performance.now()-show.start>300)show.skip();
}
$('.cross-skip').onclick=advance;
function gallery(index){
 const ch=all[(index+all.length)%all.length];
 open(ch,{people:['mage'],pet:'umbra',skip:()=>gallery(ch.number),gallery:true});
 $('.cross-prev').onclick=()=>gallery(ch.number-2);
 $('.cross-next').onclick=()=>gallery(ch.number);
 $('.cross-repeat').onclick=()=>gallery(ch.number-1);
 Audio.init();GameSettings.applyAudio();Audio.playChapterIntro(ch.number);
}
function leaveGallery(){
 close();Audio.playMenuMusic();
 const url=new URL(location.href);url.searchParams.delete('capitulos');
 history.replaceState(null,'',url);
}
$('.cross-leave').onclick=leaveGallery;
window.addEventListener('keydown',e=>{
 if(!show)return;
 if(e.key==='Tab'){
  e.preventDefault();e.stopImmediatePropagation();
  const buttons=Array.from(screen.querySelectorAll(show.gallery?'.cross-controls button':'.cross-skip'));
  const i=buttons.indexOf(document.activeElement),step=e.shiftKey?-1:1;
  buttons[i===-1?(e.shiftKey?buttons.length-1:0):(i+buttons.length+step)%buttons.length].focus();
  return;
 }
 if(show.gallery&&['Enter',' '].includes(e.key)&&e.target.closest?.('.cross-controls')){
  e.stopImmediatePropagation();return;
 }
 if(['Enter',' ','Escape','ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;
  if(show.gallery&&e.key==='Escape')leaveGallery();
  else if(show.gallery&&e.key==='ArrowLeft')gallery(show.ch.number-2);
  else if(show.gallery||e.key!=='ArrowLeft'&&e.key!=='ArrowRight')advance();
 }else if(show.gallery)e.stopImmediatePropagation();
},true);
g.MXChapters=Object.freeze({open,close});
const tour=Number(new URLSearchParams(location.search).get('capitulos'));
if(Number.isInteger(tour)&&tour>=1&&tour<=all.length)window.addEventListener('load',()=>gallery(tour-1),{once:true});
})(window);
