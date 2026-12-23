// Objetos desenhados em uma grade de dois pixels, como o terreno do Reforged.
(function(g){
 'use strict';
 const {round:R,sin,cos,PI,abs,max}=Math;
 const ink='#100e21',wood='#693936',bark='#3b2532',honey='#ce8042',gold='#ffc862',ivory='#fff4bb';
 const cloth=['#a83b48','#347b8c','#84509b','#478567'];
 const atlas={};
 for(const p of CampResidents.cast){
   const img=new Image();img.src='assets/camp/residents/'+p.id+'.png';atlas[p.id]=img;
 }
 function resident(c,p,x,y,ms){
   const im=atlas[p.id];if(!im?.naturalWidth)return;
   let row=p.facing==='front'?0:p.facing==='back'?2:1;
   const low=MXWorld.cfg.motion;
   let q=Math.floor(ms/146+p.index);
   if(p.moving){row+=3;q=Math.floor(p.walk/5.5)}
   else if(!low&&p.wave>0){row=7;q=Math.floor((1.2-p.wave)*8)}
   else if(p.working&&!low){row=6;q=Math.floor(ms/(p.id==='oficina'?121:181)+p.index)}
   else if(p.byFire&&!low)q=Math.floor(ms/166+p.index);
   c.save();c.translate(R(x),R(y));
   if(p.facing==='left'&&row!==6)c.scale(-1,1);
   c.drawImage(im,(q&7)*48,row*56,48,56,-24,-44,48,56);
   c.restore();
 }
 function create(data){
   const {S,m,people}=data;
   const {cfg}=MXWorld;
   let c,t,phase=0;
   const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(R(x),R(y),w,h)};
   function shadow(x,y,rx=17,ry=5){
     if(!cfg.shadows)return;
     c.fillStyle='#09071e8f';c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);c.fill();
   }
   // O halo de cada cor é pintado uma vez e depois só esticado.
   const halos=new Map();
   function glow(x,y,r,color,a){
     if(!cfg.lights||x+r<S.camX||y+r<S.camY||x-r>S.camX+c.canvas.width||y-r>S.camY+c.canvas.height)return;
     let halo=halos.get(color);
     if(!halo){
       halo=document.createElement('canvas');halo.width=halo.height=128;
       const h=halo.getContext('2d'),grad=h.createRadialGradient(64,64,0,64,64,64);
       grad.addColorStop(0,color);grad.addColorStop(1,color+'00');h.fillStyle=grad;h.fillRect(0,0,128,128);halos.set(color,halo);
     }
     c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=a;c.imageSmoothingEnabled=true;
     c.drawImage(halo,x-r,y-r,2*r,2*r);c.restore();
   }
   function gem(x,y,r,col){
     for(let j=-r;j<=r;j++){const w=R((r-abs(j))*.6);rect(x-w,y+j,2*w+1,1,col)}
     rect(x-1,y-1,2,3,ivory);
   }
   function post(x,y,h){
     rect(x-4,y-h,10,h,ink);rect(x-2,y-h,6,h-3,wood);rect(x-2,y-h,2,h-4,honey);
     for(const z of [y-h+7,y-9]){rect(x-5,z,12,5,bark);rect(x-4,z,10,2,gold)}
   }
   function lantern(x,y,col=gold){
     const k=.85+.13*sin(5*t+x);
     glow(x,y,41,col,.26*k);
     rect(x-7,y-10,14,19,ink);rect(x-5,y-7,10,12,honey);rect(x-3,y-6,6,10,col);
     rect(x-2,y-5,4,8,ivory);rect(x-8,y-10,16,3,wood);rect(x-6,y-12,12,2,gold);
     rect(x-5,y+8,10,2,gold);rect(x-2,y+10,4,4,honey);
     glow(x,y,18,col,.34*k);
   }
   function festoon(x,y,w){
     for(let i=0;i<=w;i+=2){
       const yy=y+R(sin(i/w*PI)*18);
       rect(x+i,yy,2,2,bark);rect(x+i,yy,2,1,honey);
       if(i%26!==14)continue;
       const n=(i-14)/26;
       if(n%3===1){rect(x+i,yy,2,9,bark);lantern(x+i,yy+18);continue}
       const shade=cloth[n%4];
       for(let j=0;j<13;j++){
         const left=x+i-6+R(j*.18*sin(t*2+n));
         rect(left+R(j/2),yy+j+2,14-R(j/2)*2,2,ink);
         rect(left+1+R(j/2),yy+j+1,12-R(j/2)*2,1,j===0?gold:shade);
       }
       rect(x+i,yy+3,2,4,ivory);
     }
   }
   function standard(x,y,col){
     post(x,y,83);rect(x-14,y-80,30,4,honey);rect(x-15,y-81,32,2,gold);
     for(let j=0;j<22;j++){
       const w=j<17?12:12-(j-17)*2,dx=R(sin(j*.15-t*2)*j*.14);
       rect(x+dx-w,y-76+j*2,w*2+1,2,ink);
       rect(x+dx-w+2,y-76+j*2,w*2-3,2,j===1||j===16?gold:col);
     }
     gem(x+1,y-58,8,gold);gem(x+1,y-88,5,'#74e9ff');
   }
   function cauldron(x,y){
     shadow(x,y,24,6);
     for(const s of [-1,1])rect(x+s*12-2,y-10,5,10,bark);
     MXLandscape.fire(c,x,y-3,t*1000,1,['#f9482e','#ff9a24','#ffe789'],1.3);
     for(let j=0;j<17;j++){
       const w=j<11?16:16-R((j-10)*1.5);
       rect(x-w,y-26+j,w*2,1,ink);rect(x-w+2,y-26+j,w*2-5,1,j<4?'#7c839f':'#393050');
       rect(x-w+3,y-26+j,2,1,j<10?'#b1aacc':'#7f5665');
     }
     rect(x-16,y-27,32,3,'#d16026');rect(x-11,y-27,17,2,'#ffe062');
     for(let i=0;i<4;i++){
       const k=(t*.65+i*.25)%1;
       c.globalAlpha=(1-k)*.72;
       rect(x-9+i*5+sin(k*6+i)*4,y-28-k*33,4+R(k*4),4+R(k*7),'#fff2be');
     }
     c.globalAlpha=1;
   }
   // Espantalho da horta: o pano e o chapéu acompanham o vento.
   function scarecrow(x,y){
     const v=R(sin(t*1.7)*1.4)*2;
     shadow(x+1,y+1,15,5);
     rect(x-4,y-58,8,60,ink);rect(x-2,y-56,4,56,wood);rect(x-2,y-56,2,56,honey);
     rect(x-28,y-44,56,8,ink);rect(x-26,y-42,52,4,wood);rect(x-26,y-42,52,2,honey);
     for(const s of [-1,1]){
       rect(x+s*28-4,y-46,8,12,gold);rect(x+s*28-(s<0?6:-2),y-42,4,2,ivory);rect(x+s*28-2,y-34,2,4,gold);
     }
     // Camisa remendada, com a barra rasgada.
     for(let j=0;j<13;j++){
       const w=R(14-abs(j-4)*.5),d=j>7?R(v*(j-7)/6/2)*2:0;
       rect(x-w+d-2,y-46+j*2,2*w+4,2,ink);rect(x-w+d,y-46+j*2,2*w,2,j%6===5?'#2b5f78':cloth[1]);
       rect(x-w+d,y-46+j*2,4,2,'#6fb7bd');
     }
     for(let i=-2;i<=2;i++)rect(x+i*6-2+v,y-20,4,i%2?6:3,cloth[1]);
     rect(x-8,y-38,8,8,'#c58347');rect(x-6,y-36,4,4,gold);rect(x+4,y-30,6,6,cloth[0]);
     rect(x-14,y-26,28,3,bark);rect(x-2,y-27,5,5,gold);
     // Cabeça de saco, olhos de botão e chapéu de palha.
     rect(x-10,y-66,20,20,ink);rect(x-8,y-66,16,18,'#d9a866');rect(x-8,y-66,4,16,'#f3cf8e');rect(x+4,y-62,4,14,'#a8743f');
     rect(x-6,y-60,4,4,ink);rect(x+2,y-60,4,4,ink);rect(x-4,y-60,2,2,ivory);
     rect(x-6,y-53,12,2,bark);for(const i of [-4,0,4])rect(x+i-1,y-54,2,4,bark);
     rect(x-8,y-48,16,4,cloth[0]);rect(x-8,y-48,16,2,'#e0685a');
     rect(x-18+v/2,y-70,36,6,ink);rect(x-16+v/2,y-70,32,4,'#c58a3a');rect(x-16+v/2,y-70,32,2,gold);
     rect(x-10+v/2,y-82,20,12,ink);rect(x-8+v/2,y-80,16,10,'#c58a3a');rect(x-8+v/2,y-80,6,10,gold);
     rect(x-8+v/2,y-73,16,3,cloth[0]);rect(x+8+v/2,y-84,4,10,cloth[3]);
   }
   function greenery(x,y,count){
     // Touceiras assimétricas com uma pequena onda de vento.
     for(let i=0;i<count;i++){
       const z=i*11,wind=sin(t*1.64+z+x);
       const h=R(6+abs(sin(z*.65+x))*11),X=x+z,Y=y+R(cos(z*1.84)*5);
       rect(X-6,Y-4,14,7,'#10242c');
       for(let j=0;j<4;j++){
         const w=R(6-j*1.2);
         rect(X-w+wind*j*.63,Y-h*j*.25-4,w*2,5,['#154344','#236157','#409062','#68ad72'][j]);
       }
       if((i+x)%4===1){rect(X-3+wind*2,Y-h,7,4,'#e396ab');rect(X-1+wind*2,Y-h-2,3,6,ivory)}
     }
   }
   // Meio tronco sobre dois tocos, virado para o fogo.
   function banco(x,y){
     shadow(x,y+1,30,6);
     for(const s of [-1,1]){rect(x+s*18-5,y-10,10,11,ink);rect(x+s*18-3,y-10,6,9,wood);rect(x+s*18-3,y-10,2,9,honey)}
     rect(x-28,y-18,56,10,ink);rect(x-26,y-16,52,6,wood);rect(x-26,y-18,52,4,honey);rect(x-24,y-18,48,2,gold);
     for(const u of [-16,2,14])rect(x+u,y-12,8,2,bark);
     rect(x+22,y-18,6,10,ink);rect(x+22,y-16,4,6,gold);rect(x+22,y-14,2,2,honey);
   }
   // Boneco de treino: saco de palha num poste, que balança quando leva um golpe.
   function boneco(x,y){
     const p=m.pancada,k=p&&m.time>=p?max(0,1-(m.time-p)/1.1):0,v=2*R(sin((m.time-(p||0))*17)*5*k);
     shadow(x+1,y+1,16,5);rect(x-4,y-30,8,31,ink);rect(x-2,y-30,4,29,wood);rect(x-2,y-30,2,29,honey);
     rect(x-24+v,y-46,48,8,ink);rect(x-22+v,y-44,44,4,wood);rect(x-22+v,y-44,44,2,honey);
     rect(x-14+v/2,y-50,28,30,ink);rect(x-12+v/2,y-48,24,26,'#c58a3a');rect(x-12+v/2,y-48,6,24,gold);rect(x+6+v/2,y-46,6,24,'#8f5a2c');
     for(const q of [-42,-32]){rect(x-12+v/2,y+q,24,4,bark);rect(x-12+v/2,y+q,24,2,cloth[0])}
     rect(x-10+v,y-70,20,20,ink);rect(x-8+v,y-68,16,16,'#d9a866');rect(x-8+v,y-68,4,16,'#f3cf8e');
     rect(x-6+v,y-62,4,4,ink);rect(x+2+v,y-62,4,4,ink);rect(x-4+v,y-56,8,2,bark);
     rect(x-12+v,y-72,24,6,ink);rect(x-10+v,y-72,20,4,'#77819c');rect(x-10+v,y-72,20,2,'#daece6');
     if(k>.3)for(let i=0;i<7;i++){const u=(1-k)*46;rect(x+cos(i*2.4)*u,y-40+sin(i*2.4)*u*.5+u*.5,4,2,i%2?gold:honey)}
   }
   // Alvo de palha no cavalete; as flechas da rodada ficam cravadas nele.
   function alvo(x,y){
     shadow(x,y+1,24,6);
     for(const s of [-1,1])for(let j=0;j<27;j++)rect(x+s*(6+R(j*.55))-2,y-54+j*2,6,2,j%9===0?gold:s<0?honey:wood);
     for(const [r,cor] of [[24,ink],[22,'#d9a866'],[20,ivory],[16,cloth[0]],[12,ivory],[8,'#347b8c'],[4,gold]])
       for(let j=-r;j<r;j+=2){const w=2*R(Math.sqrt(r*r-(j+1)*(j+1))/2);rect(x-w,y-40+j,2*w,2,cor)}
     for(const f of m.flechas||[]){rect(x+f.x-2,y-40+f.y-2,4,4,ink);rect(x+f.x,y-40+f.y,8,2,honey);rect(x+f.x+6,y-42+f.y,6,2,ivory);rect(x+f.x+6,y-38+f.y,6,2,cloth[0])}
   }
   function pedestal(x,y){
     post(x,y,22);rect(x-13,y-24,28,5,honey);rect(x-9,y-27,21,4,gold);
     gem(x,y-47+3*sin(t*2),13,'#c598ff');glow(x,y-47,46,'#c88bff',.26);
   }
   function forja(x,y){
     // a bigorna do ferreiro: a mesma da tela da Oficina, com o ferro em brasa e o martelo ao lado
     const p=ForgeView.pincel(c,x,y-1,2),h=(t*.62)%1,bate=h<.5&&cfg.particles;
     shadow(x,y,30,7);ForgeView.martelo(p,14,0,'encostado');ForgeView.bigorna(p,h<.6?1:.4);
     if(bate)ForgeView.faiscas(p,0,-24,h*2,9,.8);
     glow(x,y-47,38,'#ff732c',h<.6?.34:.22);
   }
   const LADO={poste:(o)=>{
       if(!o.v){post(o.x,o.y,88);return}
       post(o.x,o.y,39);lantern(o.x+1,o.y-42,phase>.8?'#ffad60':gold);
     },estandarte:(o,i)=>standard(o.x,o.y,cloth[[1,1,3][i]||1]),espantalho:o=>scarecrow(o.x,o.y),
     caldeirao:o=>cauldron(o.x,o.y),bigorna:o=>forja(o.x,o.y),pedestal:o=>pedestal(o.x,o.y),
     banco:o=>banco(o.x,o.y),boneco:o=>boneco(o.x,o.y),alvo:o=>alvo(o.x,o.y)};
   const miudos=CampValley.objetos.filter(o=>LADO[o.nome]),mastros=miudos.filter(o=>o.nome==='poste'&&!o.v);
   const estandartes=miudos.filter(o=>o.nome==='estandarte');
   function props(add){
     for(const o of miudos){
       if(abs(o.x-S.camX-c.canvas.width/2)>c.canvas.width/2+90||o.y<S.camY-20||o.y>S.camY+c.canvas.height+100)continue;
       add(CampValleyScene.fundo(o),()=>LADO[o.nome](o,estandartes.indexOf(o)));
     }
     for(let i=0;i<mastros.length;i+=2){
       const [a,b]=[mastros[i],mastros[i+1]];
       add(a.y-5,()=>festoon(a.x,a.y-83,b.x-a.x));
     }
     const pets=Object.keys(PET_DEFS).filter(id=>capturedPets[id]&&!petMissions[id]&&S.pet?.id!==id);
     m.soltos=pets.map((id,i)=>{
       const [u,v]=CampValley.ninhos[i%CampValley.ninhos.length],x=u+R(sin(t*.99+i)*8),y=v;
       add(y-8,()=>{shadow(x,y);MXFamiliars.camp(c,id,x,y-(id==='zefiro'?10:0),false,false,t*1000+i*433,'south')});
       return {id,x,y};
     });
   }
   function world(ctx){
     c=ctx;t=cfg.motion?0:m.time;phase=.5+.5*cos((t/216-.28)*2*PI);
     c.save();c.translate(-R(S.camX),-R(S.camY));
   }
   function resource(n){
     const {x,y,item}=n,lit=CampBonds.ripe(n),wind=R(sin(t*2+x));
     shadow(x,y,15,5);
     if(item==='madeira'){
       rect(x-12,y-7,24,9,bark);rect(x-11,y-9,22,6,honey);rect(x-6,y-8,12,3,wood);
       if(lit)for(const [a,b] of [[-5,0],[5,-2],[0,-10]]){
         rect(x+a-12,y+b-11,23,10,ink);rect(x+a-10,y+b-10,19,7,wood);
         rect(x+a-10,y+b-10,18,2,honey);rect(x+a+5,y+b-10,6,7,gold);rect(x+a+7,y+b-9,3,4,honey);
       }
     }else if(item==='pedra'){
       for(const [a,b,r] of [[-8,0,6],[6,0,9],[0,-5,9]]){
         const h=lit?2*r:r;
         rect(x+a-r,y+b-h,2*r,h,ink);rect(x+a-r+2,y+b-h+2,2*r-4,h-3,'#55536e');
         rect(x+a-r+2,y+b-h+2,r,3,'#a9acc2');
       }
       if(lit)for(const i of [-1,0,1])gem(x+i*8,y-18+5*i,6,'#87ddff');
     }else{
       if(!lit){rect(x-6,y-3,11,3,'#467554');return}
       for(let i=-1;i<=1;i++){
         const u=x+i*8+wind,v=y-18+4*abs(i);
         rect(u-2,v,4,y-v,'#195143');rect(u-1,v,2,y-v-1,'#7fbb64');
         rect(u-5,y-9,6,4,'#42945a');rect(u+1,y-7,7,4,'#559741');
         if(item==='trigo'){
           rect(u-2,v-6,4,13,'#db872e');
           for(let k=0;k<3;k++)rect(u-4+k%2*3,v-7+4*k,6,3,k?gold:ivory);
         }else if(item==='cogumelo_lua'){
           rect(u-2,v,4,10,'#ffe3c9');rect(u-6,v-3,12,6,'#9761ed');rect(u-4,v-6,8,4,'#c0a0ff');rect(u-3,v-4,3,3,ivory);
           if(m.phase===1)glow(u,v,24,'#b277ff',.4);
         }else if(item==='erva'){
           for(let j=0;j<3;j++)rect(u-6+j*3,v+j*3,7,6,['#b2fd87','#57e494','#249773'][j]);
         }else{
           const root=item==='raiz_sangue';
           rect(u-5,v-1,10,10,root?'#ae1c64':'#a72c36');rect(u-5,v,9,6,root?'#ff62ac':'#ff5640');
           rect(u-4,v,3,2,ivory);rect(u-3,v-3,6,3,'#8fde62');
           if(root)gem(u,v+9,5,'#fc498c');
         }
       }
     }
     if(!lit)return;
     const active=m.resource===n;
     if(active||m.harvesting?.n===n)glow(x,y-11,41,'#ffc960',.42);
     if(active||sin(t*2.8+y)>.1){
       const a=x+11,b=y-30+wind;
       rect(a-1,b-4,2,10,ivory);rect(a-4,b,8,2,gold);
     }
   }
   function harvest(){
     if(m.harvesting){
       const {n,start}=m.harvesting,u=Math.min(1,(m.time-start)/.46);
       const s=n.x<S.x?-1:1,a=(-1.7+2.4*u)*s;
       c.save();c.translate(R(S.x+s*8),R(S.y-12));c.rotate(a);
       rect(0,-2,s*24,4,bark);rect(0,-1,s*24,2,honey);
       rect(s*21,-9,s*5,17,'#77819c');rect(s*23,-8,s*3,13,'#daece6');c.restore();
       rect(n.x-18,n.y-43,36,5,ink);rect(n.x-17,n.y-42,R(u*34),3,gold);
     }
     if(!m.pickup)return;
     const {n,start,rare}=m.pickup,u=(m.time-start)/.72;
     if(u>=1){m.pickup=null;return}
     c.globalAlpha=1-u;
     for(let i=0;i<9;i++)gem(n.x+sin(i*7)*u*34,n.y-12-45*u+cos(i*8)*u*23,3,rare?gold:'#a4ffd5');
     c.globalAlpha=1;
   }
   function ground(ctx){
     world(ctx);
     for(const [x,y,n] of [[392,712,9],[902,797,5],[402,770,6],[1040,378,6],[713,186,6],[1110,770,7],[338,1040,6]])greenery(x,y,n);
     // Uma pedra rente à estrada para cada laço de amizade.
     people.forEach((p,i)=>{
       const x=i<3?690:818,y=858+(i%3)*22,lv=CampBonds.level(p.id);
       rect(x-7,y-3,14,8,ink);rect(x-5,y-3,10,5,lv?p.color:'#525269');rect(x-5,y-3,6,2,lv?ivory:'#77779a');
       if(lv)glow(x,y,lv*9,p.color,.45);
     });
     for(const n of CampValley.nodes)if(n.x>S.camX-32&&n.x<S.camX+c.canvas.width+30&&n.y>S.camY-8&&n.y<S.camY+c.canvas.height+45)resource(n);
     for(const y of CampValley.bridges)for(const s of [-1,1])glow(CampValley.river(y)+s*82,y-56,57,gold,.27);
     if(S.camX+c.canvas.width>1410)for(let i=0;i<105;i++){
       const y=(17*i+22*t)%1512;if(CampValley.bridges.some(b=>abs(y-b)<56))continue;
       rect(CampValley.river(y)+sin(i*23)*37,y,5+i%11,2,'#62c8dd69');
     }
     data.jogos.chao(c);
     // Pontos de luz em pares acompanham o caminho real, inclusive nas curvas.
     if(m.trip){
       let origin=S;
       for(const p of m.trip.route){
         const dx=p.x-origin.x,dy=p.y-origin.y,d=Math.hypot(dx,dy);
         for(let j=7;j<d;j+=16)gem(origin.x+dx*j/d,origin.y+dy*j/d+7,2,'#ffe197');
         origin=p;
       }
       if(origin!==S){c.strokeStyle='#ffdb85';c.lineWidth=2;c.beginPath();c.ellipse(origin.x,origin.y+8,12,5,0,0,PI*2);c.stroke()}
     }
     c.restore();
   }
   function actors(ctx,extra){
     world(ctx);
     const entries=[...extra];
     const add=(y,draw)=>entries.push({y,draw,local:true});
     for(const o of CampValleyScene.camadas(c,t,S,cfg.motion))add(o.y,o.draw);
     props(add);
     for(const p of people){
       add(p.y,()=>{
         shadow(p.x,p.y+7);
         resident(c,p,p.x,p.y,t*1000);
         if(p.working&&cfg.particles&&p.id==='merlin'){
           for(let i=0;i<3;i++)gem(p.x+17+8*sin(i*4+t),p.y-42-7*cos(t*2+i),2,'#c498ff');
         }
       });
     }
     if(m.harvesting||m.pickup)add(S.y+25,harvest);
     for(const entry of entries.sort((a,b)=>a.y-b.y)){
       c.save();if(!entry.local)c.translate(R(S.camX),R(S.camY));entry.draw();c.restore();
     }
     data.jogos.desenhar(c,cfg.motion);
     c.restore();
   }
   function light(ctx){
     world(ctx);
     if(cfg.lights){
       rect(S.camX,S.camY,c.canvas.width,c.canvas.height,'rgba(22,14,70,'+(.045+.195*phase)+')');
       const dusk=.5+.5*cos(t*PI/108);
       glow(764,553,232,'#ff7923',.14+.19*dusk);
       glow(748,992,152,'#3285ff',.25);
       glow(270,500,145,'#ff9527',.18);glow(1262,500,150,'#a875ff',.16);
       glow(374,890,136,'#ff702a',.19);glow(1180,860,175,'#52ec99',.15);
       glow(1788,486,228,'#ffa052',.18);glow(920,198,267,'#60bdff',.11);
       if(phase<.43)glow(S.camX+125,S.camY+6,538,'#ffe795',(.43-phase)*.32);
     }
     if(!cfg.motion&&cfg.particles){
       for(let i=0;i<42;i++){
         const x=(i*197+22*t+R(sin(i*3+t)*20))%2070,y=90+(i*131+t*28)%1340;
         c.globalAlpha=.32+.31*sin(t*2+i);
         rect(x,y,5,2,i%2?'#ffb450':'#ffa5c5');rect(x+2,y+2,3,2,'#ffc392');
       }
     }
     c.restore();
   }
   return {ground,actors,light};
 }
 g.CampVillageArt={create,atlas,resident};
})(globalThis);
