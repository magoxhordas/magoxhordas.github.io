// Hand-animated pixel details live in foot space. No simulation positions are changed.
(function(g){
 'use strict';
 const {sin,cos,PI,abs:A,floor:F,round:R,min,max}=Math;
 const sat=x=>max(0,min(1,x)),ink='#160d20',ivory='#ffedb2';
 function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(R(x),R(y),w,h)}
 function line(c,x,y,u,v,width,col){
   const n=max(1,R(max(A(x-u),A(y-v))));
   for(let i=0;i<=n;i++)box(c,x+(u-x)*i/n,y+(v-y)*i/n,width,width,col);
 }
 function glint(c,x,y,r,col){
   box(c,x-r,y,r*2+1,1,col);box(c,x,y-r,1,r*2+1,col);box(c,x,y,1,1,'#ffffdd');
 }
 function jewel(c,x,y,k,col){
   for(let j=-k;j<=k;j++){
     const a=F((k-A(j))*.7);
     box(c,x-a,y+j,a*2+1,1,col);
     if(a>0)box(c,x-a,y+j,1,1,'#fff5c8');
   }
 }
 function skull(c,x,y,f,col){
   box(c,x-4,y-3,9,6,ink);box(c,x-3,y-4,7,7,col);
   box(c,x-2,y+2,5,2+R(sin(f)*1.4),col);
   box(c,x-3,y-1,2,2,ink);box(c,x+1,y-1,2,2,ink);box(c,x-1,y+1,1,1,ink);
   box(c,x-2,y-4,4,1,'#e7ffee');
 }
 // O grimório, o falcão e a alma vêm prontos em folha (scripts/build-companheiros.cjs):
 // oito quadros soltos e oito de ataque, numa célula de 44.
 const LADO=44,FILA={mage:[0,175],archer:[1,78],necromancer:[2,104]};
 const companheiros=new Image();companheiros.src='assets/heroes/companheiros.png';
 function companheiro(c,id,f,x,y,ataque){
   if(!companheiros.naturalWidth)return;
   const [linha,ritmo]=FILA[id],n=ataque===null?F(f/.003/ritmo)%8:8+min(7,F(ataque*8));
   c.drawImage(companheiros,n*LADO,linha*LADO,LADO,LADO,R(x)-22,R(y)-22,LADO,LADO);
 }
 // O que acompanha cada classe por fora do corpo.
 function accessory(c,id,f,side,power,walk,col,ataque=null){
   const d=sin(f),x=23+2*d+power*4,y=-27+sin(f*1.6)*2-power*6;
   if(FILA[id])companheiro(c,id,f,x+(id==='archer'?sin(f*1.3)*3:0),y-(id==='archer'?5:0),ataque);
   else if(id==='warrior'&&d>.76&&ataque===null&&!walk)glint(c,side?-5:3,-32,R((d-.76)*15),ivory);
 }
 /* Sopro curto na saída do feitiço: três riscos para a frente, sem nada girando em volta. */
 function sopro(c,u,a,col){
   const k=min(1,u/.4),ca=cos(a),sa=sin(a);if(u>.4)return;
   for(let i=-1;i<2;i++){
     const x=ca*18-sa*i*(5+k*4),y=-19+sa*14+ca*i*(5+k*4),r=k*18,n=(i?5:9)*(1-k*.7);
     line(c,x+ca*r,y+sa*r,x+ca*(r+n),y+sa*(r+n),i?1:2,i?col:ivory);
   }
 }
 const peca=(c,sheet,q,dy)=>{if(q)c.drawImage(sheet,q[0],q[1],q[2],q[3],q[4],q[5]+dy,q[2],q[3])};
 function corpo(c,sheet,spec,e){peca(c,sheet,spec.quadros[e.pernas],0);peca(c,sheet,spec.quadros[e.corpo],e.sobe)}
 function hero(c,p,q,ms,dir,flip,progress,sheet,spec){
   const id=p.classId,col=g.MXAnimation.colors[id],cfg=g.MXWorld.cfg,d=dir==='side';
   const e=g.MXPoses.escolhe(spec,p,q,dir,flip,progress,ms);
   if(cfg.motion||p.frozen){corpo(c,sheet,spec,e);if(!p.frozen)accessory(c,id,0,d,0,false,col);return}
   const walk=q.state==='walk',f=ms*.003+(p.idx||0)*1.78,power=p.isCasting?sin(PI*progress):0;
   if(q.state==='dash'){
     // Rastro da esquiva: o próprio corpo, duas vezes, ficando para trás.
     const n=(p._dashVx||0)*(flip?-1:1),m=p._dashVy||0,len=Math.hypot(n,m)||1,longe=min(1,.35+(q.age||0)*9);
     for(let i=2;i;i--){
       c.globalAlpha=i>1?.2:.42;c.save();c.translate(-R(n/len*i*11*longe),-R(m/len*i*11*longe));corpo(c,sheet,spec,e);c.restore();
     }
     c.globalAlpha=1;
   }
   const settle=q.land>0?sin(PI*q.land/.18):0;
   if(cfg.particles&&(settle>0||walk)){
     for(let i=0;i<4;i++){
       const u=settle||(((q.age||0)*3+i*.23)%1);
       c.globalAlpha=.63*(1-u*.6);
       box(c,(i%2?1:-1)*(7+u*(settle?16:6)),2-u*(i+1),i%2+1,2,settle?col:'#c9b298');
     }
     c.globalAlpha=1;
   }
   corpo(c,sheet,spec,e);
   if(spec.nobres&&cfg.particles)g.MXRoupa.cintila(c,spec,e.corpo,e.sobe||0,ms);
   accessory(c,id,f,d,q.state==='dash'?1:power,walk,col,p.isCasting?progress:null);
   if(p.isCasting&&(id==='mage'||id==='necromancer')){
     const aim=p.lastAngle??(d?PI:dir==='up'?-PI/2:PI/2);sopro(c,progress,flip?PI-aim:aim,col);
   }
 }
 /* No cooperativo, quem cai com o outro ainda de pé toca a própria morte sem parar o jogo,
    e o que sobrou dele fica no chão. */
 function fallen(c,p,q){if(q)g.MXAnimation.cena(c,p,'morte',(q.age||0)/g.MXQueda.T.morte,p.x,p.y+14)}
 // Normal creatures. The feet are the origin for the silhouettes. Keep
 // the world shadow, hit points and freeze overlay outside these transforms.
 const offsets=new WeakMap();
 function legs(c,r,f,k){
   for(const s of [-1,1]){
     const v=sin(f+s*2),a=s*r*(1.34+.17*v),b=-r*(1.6+k+.2*v);
     const x=s*r*(1.68+.14*v+.2*k),y=-r*(.22+max(0,v)*.4+k*.85);
     for(let j=0;j<2;j++){
       const col=j?'#85426a':'#190f25',size=j?1:3;
       line(c,s*r*.6,-r,a,b,size,col);line(c,a,b,x,y,size,col);
     }
     box(c,a-1,b,3,2,'#e2a374');
   }
 }
 /* Quem tem folha própria (scripts/build-bonecos.cjs) já respira, pisa, arma o
    golpe e cai no desenho. O balanço daqui é só do caranguejo e dos antigos. */
 function monster(c,e,t,fi,fl,sc){
   const w=g.MXWorld,draw=()=>e._drawSprite(t,fi,fl,sc);
   if(w.cfg.motion||e.frozen||g.InimigosNormais?.DEFS[e.type]?.nIdle)return draw();
   if(!offsets.has(e))offsets.set(e,(e.x*1.34+e.y*.092)%6.28);
   const f=t*.005+offsets.get(e),foot=e.y+e.radius,u=e.golpeAnim>0?sat(1-e.golpeAnim/(g.InimigosNormais?.duracaoGolpe(e.type)||520)):0;
   const aim=e.dir==='right'?1:e.dir==='left'?-1:0,lunge=sin(PI*2*u)*-3*sin(u*PI);
   c.save();c.translate(R(e.x+aim*lunge),R(foot+sin(f)*.83));c.rotate((aim||1)*.025*lunge);
   c.translate(-R(e.x),-R(foot));draw();c.restore();
 }
 function death(c,e,k){
   const w=g.MXWorld;if(w.cfg.motion||!w.cfg.particles)return;
   const col=e.iceTouch||e.crystalSplit?'#8fedff':e.isSpecter||e.isCultist?'#cfa9ff':
     e.isFlyer||e.isKamikaze?'#ff9c42':e.isEnt||e.isSpitter?'#c1ef6c':'#f5c88a';
   const air=e.isSpecter||e.isFlyer||e.isKamikaze;
   for(let i=0;i<7;i++){
     const a=i*2.4,u=1-k;
     const y=air?-u*40:u*u*42-u*(36+i*2);
     box(c,e.x+cos(a)*u*24,e.y+y+sin(a)*7,1+R(2*k),1+R(k*3),col);
   }
 }
 // A crown, skull, articulated arms and loose ribs rebuild the king from
 // the feet up. Nothing in this choreography changes his invulnerability.
 function rise(c,b){
   const im=g.SkelKingSprites?.quadro('idle','down',0);
   if(!im)return false;
   const u=sat(1-b.resurrectAnim/1200);
   if(u>.91)return false;
   const lift=sat((u-.19)/.56),ease=lift*lift*(3-2*lift),a=R(18*ease);
   const y=R(-3-a-2*sin(lift*PI)),x=R(4*(1-ease));
   c.save();c.imageSmoothingEnabled=false;
   c.translate(R(b.x),R(b.y+b.radius*.82+3));c.scale(b.skingEscala,b.skingEscala);
   for(const s of [-1,1]){
     for(let j=0;j<13;j++){
       const xx=s*(j+2),h=max(1,R((a+3)*(1-j*.039)));
       box(c,xx,-h,2,h,ink);box(c,xx,-h+1,1,h-1,j%4?'#7d1124':'#be2932');
     }
     const foot=s*(10-4*ease);
     line(c,0,-a*.48,foot,-3,4,ink);line(c,0,-a*.48,foot,-3,2,'#564351');
     box(c,foot-2,-2,6,3,ink);box(c,foot-1,-2,3,1,'#c6c3ad');
     const elbow=s*(15-4*ease),wrist=s*(19-3*ease),v=R(-2-23*ease*ease);
     for(const [width,col] of [[4,ink],[2,'#a9917a'],[1,ivory]]){
       line(c,s*7,y+3,elbow,y+6,width,col);line(c,elbow,y+6,wrist,v,width,col);
     }
     for(let j=-1;j<2;j++)line(c,wrist+j,v,wrist+j*2,v-3,1,ivory);
     if(ease>.4)for(let j=0;j<3;j++)jewel(c,wrist+j*2-2,v-4+sin(u*24+j)*2,2,'#66ec9a');
   }
   box(c,-2,y,5,-y,'#352534');
   for(let j=0;j<4;j++){
     const k=sat((u-.08*j)/.35),w=7-j;
     box(c,-w,y+3+R(k*j*3),w*2,2,ink);box(c,-w+1,y+3+R(k*j*3),w*2-2,1,ivory);
   }
   box(c,x-8,y-12,16,5,ink);box(c,x-7,y-11,14,3,'#dfceae');
   box(c,x-5,y-12,9,1,ivory);c.drawImage(im,24,25,20,10,x-10,y-8,20,10);
   const crown=R(9*sin(PI*sat(u/.78)));
   c.drawImage(im,22,11,24,13,x-12,y-22-crown,24,13);
   c.restore();return true;
 }
 // Offset only the body during stance changes. Projectiles and attack markers
 // are drawn in world coordinates, outside the pose.
 function body(c,b,t,paint){
   const w=g.MXWorld;
   if(g.MXDuels?.pose(c,b))return true;
   if(w.cfg.motion||b.frozen||b.jumpState==='jumping'||b.leapState==='air')return paint();
   if(b.type==='boss_skel_king'&&b.resurrectAnim>0&&rise(c,b))return true;
   const stagger=b._rvBroken>w.elapsed;
   // O tranco de apanhar vem de body-fx.js. Aqui fica só a pose do próprio golpe.
   // Os quadros já incluem braços, mandíbulas e asas. Mantenha o apoio dos pés.
   const wind=b.jumpState==='jumpWind'?1-b.jumpWindTimer/300:
     b.leapState==='wind'?1-b.leapWind/b.leapWindMax:b.spinWarning?1-b.spinWarnTimer/1200:0;
   const settle=b.impactTimer>0?sin(PI*sat(1-b.impactTimer/650)):0;
   const height=R(stagger?5:wind*5+settle*3);
   if(!height)return paint();
   c.save();
   try{
     const anchor=R(b.y+b.radius*.75);
     c.translate(0,anchor);c.scale(1,1-height/(b.radius*2.6));c.translate(0,-anchor);
     return paint();
   }finally{c.restore()}
 }
 function boss(c,b,t){
   const w=g.MXWorld;
   if(w.cfg.motion||b.frozen||b.tamed||b.jumpState==='jumping'||b.leapState==='air')return;
   g.MXDuelFX?.charge(c,b);
   if(!w.cfg.particles)return;
   const f=t*.004+(b.phase||0),r=b.radius,id=b.type,fx=w.cfg.particles;
   const entry=sat((w.elapsed-(b._rvArrival??-2))/.85);
   c.save();c.translate(b.x,b.y);
   if(entry<1&&fx){
     c.globalAlpha=1-entry;
     for(let i=0;i<14;i++){
       const a=i*PI/7;
       jewel(c,cos(a)*(r+entry*56),r*.65+sin(a)*(r+entry*41)*.45-sin(entry*PI)*18,4,ivory);
     }
     c.globalAlpha=1;
   }
   if((id==='boss_skel_king'||id==='boss_skel')&&(b.summonAnim>0||b.spinWarning||b.isSpinning||b.resurrectAnim>0)){
     const cast=b.summonAnim>0||b.resurrectAnim>0,spin=b.isSpinning||b.spinWarning;
     for(let i=0;i<3;i++){
       const a=(spin?f*2:f*.67)+i*PI*2/3,R0=spin?75:r*(cast?1.8:1.38);
       const x=cos(a)*R0,y=-27+sin(a)*22+sin(f+i)*5-(cast?20:0);
       if(fx)for(let j=0;j<7;j++)box(c,x+sin(a)*j*2,y+sin(f+j*.6)*3,3,2,'#b57bff94');
       skull(c,x,y,f*2,b.resurrected?'#ff998a':'#d4b6ff');
     }
   }else if(id==='boss_aracne'||b.constructor.name==='BossSpider'){
     const k=b.jumpState==='jumpWind'?1:b.isConing ? .8 : b.jumpState==='landing'?-.54:.12;
     if(id!=='boss_aracne'){c.save();c.translate(0,r*.62);legs(c,r*1.09,f*1.82,k);c.restore()}
     if(b.isConing)for(let i=-2;i<=2;i++){
       const a=b.coneAngle+i*.23;
       line(c,0,0,cos(a)*64,sin(a)*64,1,'#edfab4');
     }
   }else if(id==='boss_frost'){
     // Shards orbit with the intact barrier, collapse into the fists on release.
     const k=b.shieldActive?1:sat((b.eruptionAnim||0)/1200);
     if(k||b.blizzardActive)for(let i=0;i<6;i++){
       const a=i*PI/3+f*(b.blizzardActive?1.6:.49),x=cos(a)*(r+24*k),y=sin(a)*(r+10)-24;
       jewel(c,x,y,4+R(k*6),'#59cfff');
       if(fx)glint(c,x,y-6,2,'#cefaff');
     }
   }else if(id==='boss_balrog'){
     const flare=b.phase2||b.lavaAnim>0||b.roarTimer>0;
     for(let i=0;i<(flare?18:7);i++){
       const u=(f*.29+i*.37)%1;
       box(c,cos(i*2.42)*r*1.22+sin(f+u*6)*5,r*.5-u*(flare?136:68),3,5, u<.5?'#ffd055':'#ff6530');
     }
   }else if(id==='boss_brute'||id==='boss_orc'){
     const wind=b.leapState==='wind'||b.rockWind>0||b.isCharging;
     for(const s of [-1,1]){
       if(wind||b.impactTimer>0)for(let i=0;i<6;i++)jewel(c,s*(r+i*6),r*.6-A(sin(f+i))*14,4,'#c88760');
     }
   }
   c.restore();
 }
 function companion(c,x,y,ms,attack,col='#90ffbd'){
   const cfg=g.MXWorld.cfg;if(cfg.motion||!cfg.particles)return;
   const t=ms*.006;
   for(let j=0;j<3;j++){
     const f=t+j*2.094,r=attack?19:12;
     glint(c,x+cos(f)*r,y+sin(f)*6-(attack?9:1),attack?2:1,col);
   }
 }
 g.MXActors={hero,fallen,monster,death,body,boss,companion};
})(globalThis);
