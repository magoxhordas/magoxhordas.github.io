(function(g){
 const colors={mage:'#c494ff',warrior:'#ffe0a3',archer:'#85edb3',viking:'#ff8561',necromancer:'#55edbb'};
 const poses=new WeakMap();
 function pose(p){return poses.get(p)||{state:'idle',frame:0,age:0}}
 const CICLO=64;                                 // pixels de chão por ciclo de oito quadros
 function step(p,dt){
   const q=pose(p),mx=p.x-(q.x??p.x),my=p.y-(q.y??p.y),d=Math.hypot(mx,my),antes=p._rvHurt||0;
   p._rvHurt=Math.max(0,antes-dt);
   q.dor=antes>(q.doeu||0)?.2:Math.max(0,(q.dor||0)-dt);q.doeu=p._rvHurt;
   const next=p.dead?'death':p._dashActive?'dash':q.dor?'hurt':p.isCasting?
     ({mage:'cast',necromancer:'summon'}[p.classId]||'attack'):p.isMoving&&d>.01?'walk':'idle';
   const change=next!==q.state;
   q.land=change&&q.state==='dash' ? .18 : Math.max(0,(q.land||0)-dt);
   if(change&&next==='dash')Audio.reforged('dash',currentArena);
   if(next==='dash')q.dashAngle=Math.atan2(p._dashVy||0,p._dashVx||0);
   const free=next==='idle'||next==='walk';
   q.recover=free?(q.casting ? .115:Math.max(0,(q.recover||0)-dt)):0;
   q.prepare=free&&Number.isFinite(p._rvReady)&&!q.recover ? .135-p.atkTimer/1000 : 0;
   // Cada disparo usa o próximo dos três golpes da classe, o mesmo que já estava sendo armado.
   if(p.isCasting&&(!q.casting||p.castTimer>q.resta+1)){q.golpe=q.prox||0;q.prox=(q.golpe+1)%3}
   q.casting=p.isCasting;q.resta=p.castTimer||0;
   q.age=change?0:q.age+dt;q.state=next;
   // As pernas andam também durante o golpe.
   q.anda=Boolean(p.isMoving)&&d>.01;q.mx=mx;q.my=my;
   if(q.anda){
     const previous=q.passo||0;
     q.travel=((q.travel||0)+Math.min(18,d))%CICLO;
     q.passo=Math.floor(q.travel/(CICLO/8));
     if(q.passo!==previous&&q.passo%4===0&&next==='walk')Audio.reforged('step',currentArena);
   }
   q.passo=q.passo||0;q.frame=next==='walk'?q.passo:0;
   if(change&&['cast','attack','summon'].includes(next))Audio.reforged('cast',currentArena);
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
 /* A folha do heroi comeca a baixar junto com o jogo. Antes ela so era pedida no
    primeiro desenho, que e a propria tela de capitulo: com a rede lenta a cena
    passava vazia, e se o download falhasse ninguem tentava de novo. */
 const folhas={};
 function folha(id){
   let f=folhas[id];
   if(f&&!(f.erro&&performance.now()>=f.volta))return f.img;
   const vez=f?f.vez+1:0,v=g.MXAtlas?.[id]?.v,img=new Image();
   f=folhas[id]={img,vez,erro:false,volta:0};
   img.fetchPriority='high';
   img.onerror=()=>{f.erro=true;f.volta=performance.now()+Math.min(8000,600*2**vez)};
   img.src='assets/atlases/'+id+'.png'+(v?'?v='+v:'')+(vez?(v?'&':'?')+'r='+vez:'');
   return img;
 }
 if(typeof Image!=='undefined')for(const id in colors)if(g.MXAtlas?.[id])folha(id);
 function draw(c,p,y,q,t,flip,dir,progress){
   const key=p.classId,roupa=g.MXRoupa?.de(p),spec=roupa?roupa.spec:g.MXAtlas?.[key];
   if(!spec)return false;
   const sheet=roupa?roupa.sheet:folha(key);
   if(!roupa&&!sheet.naturalWidth)return false;
   c.save();c.translate(Math.round(p.x),Math.round(y));if(flip)c.scale(-1,1);
   c.imageSmoothingEnabled=false;
   g.MXActors.hero(c,p,q,t,dir,flip,progress,sheet,spec);
   c.restore();return true;
 }
 // `golpe` (0 a 1) mostra o ataque da classe na direção `angulo`, para o boneco, o alvo e a bigorna do acampamento.
 // O primeiro terço arma o golpe e o resto solta; a cada volta entra o golpe seguinte.
 const treino={};
 // `itens` são os efeitos da loja de quem está em cena (MXRoupa.viva); sem eles o herói aparece como no começo.
 function camp(c,classId,dir,flip,x,y,walking,t,golpe=null,angulo,itens=null){
   const p={x,classId,shopEffects:itens},q={state:walking?'walk':'idle',frame:Math.floor(t/90)%8,age:t/1000};
   let k=golpe||0;
   if(golpe!=null){
     const v=treino[classId]||(treino[classId]={n:0,k:0});if(golpe<v.k)v.n=(v.n+1)%3;v.k=golpe;
     p.lastAngle=angulo;q.golpe=q.prox=v.n;
     if(golpe<.3){q.state='prepare';q.age=golpe/.3*.135}else{p.isCasting=true;q.state='attack';k=(golpe-.3)/.7}
   }
   return draw(c,p,y,q,t,flip,dir,k)||reserva(c,classId,dir,flip,x,y,walking,q.frame);
 }
 // Herói pescando, virado para a direita e com o pé em (x,y). Devolve onde a mão segura a vara.
 function pesca(c,classId,i,x,y,escala){
   const spec=g.MXAtlas?.[classId],f=spec?.pesca?.[i],sheet=f&&folha(classId);
   if(!sheet?.naturalWidth)return null;
   const [a,b,w,h,dx,dy]=spec.quadros[f[0]];
   c.save();c.translate(Math.round(x),Math.round(y));c.scale(-escala,escala);c.imageSmoothingEnabled=false;
   c.drawImage(sheet,a,b,w,h,dx,dy,w,h);c.restore();
   return {x:x-f[1]*escala,y:y+f[2]*escala};
 }
 /* Um quadro da cena de morte ou de volta, com o pé em (x,y). k corre de 0 a 1. Quem é de lado olha
    para onde olhava: conta a última direção andada e, de frente ou de costas, o último golpe. */
 function cena(c,p,nome,k,x,y){
   const roupa=g.MXRoupa?.de(p),spec=roupa?roupa.spec:g.MXAtlas?.[p.classId],l=spec?.clips[nome],sheet=l&&(roupa?roupa.sheet:folha(p.classId));
   if(!sheet||!roupa&&!sheet.naturalWidth)return false;
   const q=spec.quadros[l[Math.max(0,Math.min(l.length-1,Math.floor(k*l.length)))]];if(!q)return true;
   const vira=spec.vista==='side'&&(p.dir==='right'||p.dir!=='left'&&Math.cos(p.lastAngle??Math.PI)>.1);
   c.save();c.translate(Math.round(x),Math.round(y));if(vira)c.scale(-1,1);c.imageSmoothingEnabled=false;
   c.drawImage(sheet,q[0],q[1],q[2],q[3],q[4],q[5],q[2],q[3]);c.restore();return true;
 }
 /* Um quadro do golpe final na Medusa, com o pé em (x,y). O desenho olha para a esquerda. Devolve as duas mãos. */
 function final(c,p,i,x,y,vira){
   const roupa=g.MXRoupa?.de(p),spec=roupa?roupa.spec:g.MXAtlas?.[p.classId],f=spec?.final?.[i],sheet=f&&(roupa?roupa.sheet:folha(p.classId)),q=f&&spec.quadros[f[0]],s=vira?-1:1;
   if(!q||!sheet||!roupa&&!sheet.naturalWidth)return null;
   x=Math.round(x);y=Math.round(y);c.save();c.translate(x,y);if(vira)c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(sheet,q[0],q[1],q[2],q[3],q[4],q[5],q[2],q[3]);c.restore();
   return {pega:{x:x+f[1]*s,y:y+f[2]},arma:{x:x+f[3]*s,y:y+f[4]}};
 }
 // Retrato atacando de frente, com o pé em (0,0): os três golpes em fila, onze quadros cada.
 function retrato(c,classId,n){
   const spec=g.MXAtlas?.[classId],sheet=spec&&folha(classId);
   if(!sheet?.naturalWidth)return false;
   const v=Math.floor(n/11)%3,i=n%11,nome=i<3?'prep'+v:'atk'+v,k=i<3?i:i-3;
   for(const parte of ['down_base_','down_']){
     const q=spec.quadros[spec.clips[parte+nome][k]];
     if(q)c.drawImage(sheet,q[0],q[1],q[2],q[3],q[4],q[5],q[2],q[3]);
   }
   return true;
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
 g.MXAnimation={folha,step,pose,colors,aura,draw,camp,pesca,retrato,cena,final};
})(globalThis);
