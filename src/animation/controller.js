(function(g){
 const colors={mage:'#c494ff',warrior:'#ffe0a3',archer:'#85edb3',viking:'#ff8561',necromancer:'#55edbb'};
 const poses=new WeakMap();
 function pose(p){return poses.get(p)||{state:'idle',frame:0,age:0}}
 function step(p,dt){
   const q=pose(p),d=Math.hypot(p.x-(q.x??p.x),p.y-(q.y??p.y));
   p._rvHurt=Math.max(0,(p._rvHurt||0)-dt);
   const next=p.dead?'death':p._dashActive?'dash':p._rvHurt?'hurt':p.isCasting?
     ({mage:'cast',necromancer:'summon'}[p.classId]||'attack'):p.isMoving&&d>.01?'walk':'idle';
   const change=next!==q.state;
   q.land=change&&q.state==='dash' ? .18 : Math.max(0,(q.land||0)-dt);
   if(change&&next==='dash')Audio.reforged('dash',currentArena);
   if(next==='dash')q.dashAngle=Math.atan2(p._dashVy||0,p._dashVx||0);
   const free=next==='idle'||next==='walk';
   q.recover=free?(q.casting ? .115:Math.max(0,(q.recover||0)-dt)):0;
   q.prepare=free&&Number.isFinite(p._rvReady)&&!q.recover ? .135-p.atkTimer/1000 : 0;
   q.casting=p.isCasting;
   q.age=change?0:q.age+dt;q.state=next;
   if(next==='walk'){
     const previous=q.frame;
     q.travel=((q.travel||0)+Math.min(18,d))%78;
     q.frame=Math.floor(q.travel/13);
     if(q.frame!==previous&&q.frame%3===0)Audio.reforged('step',currentArena);
   }else{
     q.frame=0;
     if(change&&['cast','attack','summon'].includes(next))Audio.reforged('cast',currentArena);
   }
   q.x=p.x;q.y=p.y;poses.set(p,q);
 }
 function aura(c,p,t,q){
   const col=colors[p.classId],charge=p._arc||0;
   c.save();c.translate(p.x,p.y+12);
   c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1;
   c.globalAlpha=.64;c.beginPath();c.ellipse(0,0,19,6,0,0,Math.PI*2);c.stroke();
   c.globalAlpha=.18;c.fill();
   if(p.isCasting||p._dashActive){
     c.globalAlpha=.66;c.beginPath();c.ellipse(0,0,25,9,0,0,Math.PI*2);c.stroke();
     for(let i=0;i<8;i++){
       const a=i*Math.PI/4+q.age*3;
       c.fillRect(Math.round(Math.cos(a)*23),Math.round(Math.sin(a)*8),2,2);
     }
   }
   if(p.classId==='mage'){
     for(let i=0;i<charge;i++){
       const a=i*1.2566+t*.0019;
       c.globalAlpha=.95;c.fillStyle='#fff1af';c.fillRect(Math.round(Math.cos(a)*21)-1,-24+Math.round(Math.sin(a)*8),3,3);
     }
   }
   if(p.idx===0){c.globalAlpha=.92;c.fillStyle='#fff3c0';for(let i=0;i<4;i++)c.fillRect(i-4,-51+i,8-i*2,1)}
   c.restore();
 }
 // Behind the held sprite, draw two folded strips. Gold edging and a clasp
 // are separate foreground details. All offsets use the original foot pivot.
 function mantle(c,p,y,q,t,flip,front){
   const mage=p.classId==='mage';
   const cloth={mage:['#2b164b','#542480','#9850c0'],warrior:['#551f2c','#95333d','#e86f53'],archer:['#153030','#246047','#82cc70'],viking:['#49221b','#ad512c','#dfa657'],necromancer:['#092434','#155044','#56d7a6']}[p.classId];
   if(!cloth)return;
   const side=p.dir==='left'||p.dir==='right',walking=q.state==='walk';
   c.save();c.translate(Math.round(p.x),Math.round(y));if(flip)c.scale(-1,1);
   if(!front){
     const folds=side?[1]:[-1,1];
     for(const s of folds){
       for(let j=0;j<17;j++){
         const wave=Math.round((walking?2:1)*Math.sin(t*.007-j*.38));
         const wide=Math.floor(j*.46),x=s*(6+wide+(side?Math.round(j*.45):0)+wave);
         const py=-20+j+(side?Math.round(Math.sin(j*.4)):0);
         const width=4+Math.floor(j/6);
         const xx=s===1?x:x-width;
         c.fillStyle='#100b20';c.fillRect(xx-1,py,width+2,2);
         c.fillStyle=cloth[j<4?0:1];c.fillRect(xx,py,width,1);
         c.fillStyle=j===14?'#ecc277':cloth[2];c.fillRect(s===1?xx+width-2:xx+1,py,j===14?2:1,1);
       }
     }
   }else if(mage&&!p.isCasting){
     c.fillStyle='#553223';c.fillRect(-5,-29,11,2);c.fillStyle='#e1af58';c.fillRect(-5,-30,11,1);
     c.fillStyle='#ffe4a0';c.fillRect(-1,-32,2,5);c.fillRect(-2,-31,4,2);
     c.fillStyle='#f2ffff';c.fillRect(0,-31,1,2);
     if(p.dir==='up'){c.fillStyle='#e7b766';c.fillRect(-3,-13,7,1);c.fillRect(0,-16,1,7);c.fillStyle='#ffedc3';c.fillRect(-1,-14,3,3)}
   }
   c.restore();
 }
 /* A folha do heroi comeca a baixar junto com o jogo. Antes ela so era pedida no
    primeiro desenho, que e a propria tela de capitulo: com a rede lenta a cena
    passava vazia, e se o download falhasse ninguem tentava de novo. */
 const folhas={};
 function folha(id){
   let f=folhas[id];
   if(f&&!(f.erro&&performance.now()>=f.volta))return f.img;
   const vez=f?f.vez+1:0,img=new Image();
   f=folhas[id]={img,vez,erro:false,volta:0};
   img.fetchPriority='high';
   img.onerror=()=>{f.erro=true;f.volta=performance.now()+Math.min(8000,600*2**vez)};
   img.src='assets/atlases/'+id+'.png'+(vez?'?r='+vez:'');
   return img;
 }
 if(typeof Image!=='undefined')for(const id in colors)if(g.MXAtlas?.[id])folha(id);
 function draw(c,p,y,q,t,flip,dir,progress){
   const key=p.classId,spec=g.MXAtlas?.[key];
   if(!spec)return false;
   const sheet=folha(key);
   if(!sheet.naturalWidth)return false;
   const dash=q.state==='dash';
   const state=dash?'walk':p.isCasting?'atk':q.state==='walk'?'walk':'idle';
   const clip=spec.clips[dir+'_'+state],size=spec.cell;
   const frame=state==='atk'?Math.min(clip.count-1,Math.floor(progress*clip.count)):
     dash?[1,2,2,4,5][Math.min(4,Math.floor(q.age*35))]:
     state==='walk'?q.frame%clip.count:Math.floor(t/165)%clip.count;
   c.save();c.translate(Math.round(p.x),Math.round(y));if(flip)c.scale(-1,1);
   c.imageSmoothingEnabled=false;
   g.MXActors.hero(c,p,q,t,dir,flip,progress,sheet,spec,clip,frame);
   c.restore();return true;
 }
 // `golpe` (0 a 1) mostra o ataque da classe na direção `angulo`, para o boneco, o alvo e a bigorna do acampamento.
 function camp(c,classId,dir,flip,x,y,walking,t,golpe=null,angulo){
   const p={x,classId},q={state:walking?'walk':'idle',frame:Math.floor(t/110)%6,age:t/1000};
   if(golpe!=null){p.isCasting=true;p.lastAngle=angulo;q.state='attack'}
   return draw(c,p,y,q,t,flip,dir,golpe||0)||reserva(c,classId,dir,flip,x,y,walking,q.frame);
 }
 // Enquanto a folha nao chega, o heroi aparece pelos quadros avulsos da arena.
 function reserva(c,id,dir,flip,x,y,walking,frame){
   const set=typeof HERO_IMG_SETS==='undefined'?null:HERO_IMG_SETS[id];
   const im=set&&heroImg(id,dir,frame,walking?'walkFrame':'idle');
   if(!im)return false;
   const w=set.frame;
   c.save();c.translate(Math.round(x),Math.round(y));if(flip)c.scale(-1,1);
   c.imageSmoothingEnabled=false;c.drawImage(im,-Math.round(w/2),-set.feet,w,w);
   c.restore();return true;
 }
 g.MXAnimation={step,pose,colors,aura,mantle,draw,camp};
})(globalThis);
