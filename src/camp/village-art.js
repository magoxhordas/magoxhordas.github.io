/* Moradores, recursos e o que se mexe no vale: luz das lâmpadas, varal, panela, alvo e boneco.
   Os desenhos vêm de objetos.png por CampValleyScene.sprite, na grade de dois pixels do terreno. */
(function(g){
 'use strict';
 const {round:R,sin,cos,PI,abs,max}=Math;
 const ink='#100e21',bark='#3b2532',honey='#ce8042',gold='#ffc862',ivory='#fff4bb';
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
 /* Ferramentas, aparas e itens da coleta (scripts/build-bonus.cjs). */
 let folha=null,vez=0;
 function baixa(){
   if(folha||!g.MXColetaAtlas)return;
   const im=folha=new Image();im.onerror=()=>{folha=null;if(vez<6)g.setTimeout(baixa,Math.min(8000,600*2**vez++))};
   im.src='assets/effects/coleta.png'+(vez?'?r='+vez:'');
 }
 const GOLPE=[80,90,50,60,100,80],VOO=.95;                       // quadros do golpe (460 ms) e tempo do item até o herói
 const FERRAMENTA={madeira:'machado',pedra:'picareta'},APARA={madeira:'lasca_madeira',pedra:'lasca_pedra'};
 function create(data){
   baixa();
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
   const {sprite,nomeDe,fundo}=CampValleyScene,peca=(nome,x,y,q)=>sprite(c,nome,x,y,q);
   // Vidro aceso: um halo largo no ar, outro forte no lampião e um claro no chão, sob ele.
   function lume(x,y,chao){
     const k=.85+.13*sin(5*t+x),cor=phase>.8?'#ffad60':gold;
     glow(x,y,44,cor,.28*k);glow(x,y,17,cor,.36*k);if(chao)glow(x,chao-4,58,cor,.1*k);
   }
   const LAMPIOES=[[[28,-70]],[[-28,-70]],[[-28,-74],[28,-74]]];
   function poste(o){
     peca(nomeDe(o),o.x,o.y);
     for(const [a,b] of LAMPIOES[o.v])lume(o.x+a,o.y+b,o.y);
   }
   // Corda da praça: bandeirinhas de pano e, a cada três, uma luzinha.
   function festoon(x,y,w){
     const cai=i=>y+2*R(sin(i/w*PI)*13);
     for(let i=0;i<=w;i+=2){rect(x+i,cai(i),2,4,ink);rect(x+i,cai(i),2,2,honey)}
     for(let i=22,n=0;i<w-14;i+=24,n++){
       const u=x+i,v=cai(i)+2;
       if(n%3===2){rect(u-2,v,4,4,bark);rect(u-4,v+4,8,8,ink);rect(u-2,v+4,4,6,ivory);rect(u-2,v+8,4,2,gold);glow(u,v+7,20,gold,.4);continue}
       const pano=cloth[n%4],vai=2*R(sin(t*2+n)*.8);
       for(let j=0;j<8;j++){const m=2*(4-(j>>1)),d=j>4?vai:0;rect(u-m-2+d,v+j*2,2*m+4,2,ink);rect(u-m+d,v+j*2,2*m,2,j?pano:gold)}
       rect(u-4,v+2,2,4,'#ffffff55');
     }
   }
   function cauldron(x,y){
     peca('caldeirao',x,y);peca('chaminha',x,y-8,Math.floor(t*9));peca('panela',x,y-40);
     glow(x,y-14,40,'#ff8a2a',.3);
     for(let i=0;i<4;i++){
       const k=(t*.5+i*.25)%1;
       c.globalAlpha=(1-k)*.6;
       rect(x-10+2*R(i*3+sin(k*6+i)*2),y-62-2*R(k*17),4+2*R(k*2),4+2*R(k*3),'#fff2d8');
     }
     c.globalAlpha=1;
   }
   // Boneco de treino: o saco balança no poste quando leva um golpe.
   function boneco(x,y){
     const p=m.pancada,k=p&&m.time>=p?max(0,1-(m.time-p)/1.1):0,v=2*R(sin((m.time-(p||0))*17)*5*k);
     peca('boneco',x,y);peca('boneco_corpo',x+v,y-20);
     const a=m.acerto,q=a&&p?(m.time-p)*1000/a.dur:-1;
     if(q>=0&&q<1&&MXAcertos.pinta(c,a,'corpo',q,x+v,y-46)){MXAcertos.pinta(c,a,'fora',q,x+v,y-46);return}
     if(k>.3&&!a)for(let i=0;i<7;i++){const u=(1-k)*46;rect(x+cos(i*2.4)*u,y-40+sin(i*2.4)*u*.5+u*.5,4,2,i%2?gold:honey)}
   }
   // As flechas da rodada ficam cravadas no alvo.
   function alvo(x,y){
     peca('alvo',x,y);
     for(const f of m.flechas||[]){rect(x+f.x-2,y-40+f.y-2,4,4,ink);rect(x+f.x,y-40+f.y,8,2,honey);rect(x+f.x+6,y-42+f.y,6,2,ivory);rect(x+f.x+6,y-38+f.y,6,2,cloth[0])}
   }
   function pedestal(x,y){
     peca('pedestal',x,y);peca('pedraviva',x,y-46+2*R(1.5*sin(t*2)));glow(x,y-72,48,'#c88bff',.28);
   }
   function forja(x,y){
     // a bigorna do ferreiro: a mesma da tela da Oficina, com o ferro em brasa e o martelo ao lado
     const p=ForgeView.pincel(c,x,y-1,2),h=(t*.62)%1,bate=h<.5&&cfg.particles;
     shadow(x,y,30,7);ForgeView.martelo(p,14,0,'encostado');ForgeView.bigorna(p,h<.6?1:.4);
     if(bate)ForgeView.faiscas(p,0,-24,h*2,9,.8);
     glow(x,y-47,38,'#ff732c',h<.6?.34:.22);
   }
   const LADO={poste,varal:o=>peca('varal',o.x,o.y),
     espantalho:o=>peca('espantalho',o.x,o.y,[0,1,0,2][Math.floor(t*2)&3]),
     caldeirao:o=>cauldron(o.x,o.y),bigorna:o=>forja(o.x,o.y),pedestal:o=>pedestal(o.x,o.y),
     banco:o=>peca('banco',o.x,o.y),boneco:o=>boneco(o.x,o.y),alvo:o=>alvo(o.x,o.y)};
   const miudos=CampValley.objetos.filter(o=>LADO[o.nome]),mastros=miudos.filter(o=>o.nome==='varal');
   function props(add){
     for(const o of miudos){
       if(abs(o.x-S.camX-c.canvas.width/2)>c.canvas.width/2+90||o.y<S.camY-20||o.y>S.camY+c.canvas.height+130)continue;
       add(fundo(o),()=>LADO[o.nome](o));
     }
     for(let i=0;i<mastros.length;i+=2){
       const [a,b]=[mastros[i],mastros[i+1]];
       add(a.y-5,()=>festoon(a.x,a.y-98,b.x-a.x));
     }
     data.fogo.desenhar(add,{c,t,peca,sombra:shadow,brilho:glow,quieto:cfg.motion});
     const pets=Object.keys(PET_DEFS).filter(id=>capturedPets[id]&&!petMissions[id]&&S.pet?.id!==id&&S.pet2?.id!==id);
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
     // O tronco e a pedra sentem a pancada.
     const h=m.harvesting,bate=h?.n===n&&!cfg.motion?(m.time-h.start)*1000-GOLPE[0]-GOLPE[1]-GOLPE[2]:-1;
     peca('no_'+item,x+(bate>0&&bate<150?(Math.floor(bate/38)%2?-1:1)*(n.x<S.x?-1:1)*2:0),y,lit?0:1);
     if(lit&&item==='cogumelo_lua'&&m.phase===1)glow(x,y-16,34,'#b277ff',.4);
     if(!lit)return;
     const active=m.resource===n;
     if(active||m.harvesting?.n===n)glow(x,y-11,41,'#ffc960',.42);
     if(active||sin(t*2.8+y)>.1){
       const a=x+11,b=y-30+wind;
       rect(a-1,b-4,2,10,ivory);rect(a-4,b,8,2,gold);
     }
   }
   function solta(nome,i,x,y,lado=1){
     const q=g.MXColetaAtlas?.[nome];if(!q||!folha?.naturalWidth)return;
     const [sx,sy,w,h,ax,ay,n]=q;
     c.save();c.translate(R(x),R(y));if(lado<0)c.scale(-1,1);
     c.drawImage(folha,sx+(i%n)*(w+1),sy,w,h,-ax,-ay,w,h);c.restore();
   }
   const acaso=(i,s)=>{const x=sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x)};
   /* Ergue, puxa, desce de uma vez e volta com o coice; do ponto do golpe saltam aparas. */
   function harvest(){
     if(m.harvesting){
       const {n,start}=m.harvesting,ms=(m.time-start)*1000,s=n.x<S.x?-1:1;
       const nome=FERRAMENTA[n.item],nv=Math.max(0,Math.min(3,Number(workshopUpgrades.machado_picareta)||0));
       let i=0,k=ms;while(i<5&&k>=GOLPE[i])k-=GOLPE[i++];
       solta(nome?nome+nv:'foice',i,S.x+s*7,S.y-12,s);
       const depois=ms-GOLPE[0]-GOLPE[1]-GOLPE[2];
       if(depois>0&&cfg.particles)aparas(n,depois,s);
       const u=Math.min(1,ms/460);
       rect(n.x-18,n.y-43,36,5,ink);rect(n.x-17,n.y-42,R(u*34),3,gold);
     }
     if(m.pickup)entrega();
   }
   function aparas(n,ms,s){
     const x=n.x-s*6,y=n.y-15,tipo=APARA[n.item]||'lasca_folha';
     if(ms<90)for(let i=0;i<7;i++){const a=i*.9+.3,d=5+ms*.13;rect(x+cos(a)*d,y+sin(a)*d*.8,i%2?2:3,i%2?2:3,i%2?gold:ivory)}
     for(let i=0;i<9;i++){
       const k=ms/(330+150*acaso(i,2));if(k>1)continue;
       const vx=(-s*(.35+acaso(i,3))+(acaso(i,4)-.5)*.9)*34,alto=20+22*acaso(i,5);
       solta(tipo,Math.floor(ms/45)+i,x+vx*k,y-alto*4*k*(1-k)+k*k*17);
     }
   }
   /* Cada item salta do recurso, para um instante no ar e corre para o herói. */
   function entrega(){
     const {n,start,rare,q=1}=m.pickup,seg=m.time-start,qtd=Math.min(6,q);
     if(seg>=VOO+.05*qtd){m.pickup=null;return}
     if(seg<.3&&cfg.particles)aparas(n,240+seg*1000,n.x<S.x?-1:1);
     for(let i=0;i<qtd;i++){
       const u=(seg-i*.05)/VOO;if(u<=0||u>=1)continue;
       const x0=n.x+(i-(qtd-1)/2)*17,y0=n.y-42-(i%2)*7;let x,y;
       if(u<.32){const k=u/.32,e=1-(1-k)**2;x=n.x+(x0-n.x)*e;y=n.y-12+(y0-n.y+12)*e}
       else if(u<.5){x=x0;y=y0+R(sin(u*40))}
       else{const k=(u-.5)/.5,e=k*k;x=x0+(S.x-x0)*e;y=y0+(S.y-20-y0)*e-sin(k*PI)*12;if(cfg.particles)for(let j=1;j<4;j++){const z=Math.max(0,k-j*.09)**2;rect(x0+(S.x-x0)*z,y0+(S.y-20-y0)*z-sin(Math.max(0,k-j*.09)*PI)*12,4-j,4-j,rare?gold:'#a4ffd5')}}
       solta(n.item,0,x,y);
       if(rare&&u>.2&&u<.55)for(let j=0;j<4;j++){const a=j*PI/2+u*5;rect(x+cos(a)*11,y+sin(a)*11,2,2,j%2?ivory:gold)}
     }
     // O herói recebe: um brilho curto nos pés da mochila, um para cada item.
     const chegou=seg-VOO*.93;
     if(chegou>0)for(let j=0;j<6;j++){const a=j*PI/3+.4,d=6+chegou*70;rect(S.x+cos(a)*d,S.y-20+sin(a)*d,2,2,j%2?ivory:rare?gold:'#a4ffd5')}
   }
   function ground(ctx){
     world(ctx);
     // Uma pedra rente à estrada para cada laço de amizade.
     people.forEach((p,i)=>{
       const x=i<3?690:818,y=858+(i%3)*22,lv=CampBonds.level(p.id);
       rect(x-7,y-3,14,8,ink);rect(x-5,y-3,10,5,lv?p.color:'#525269');rect(x-5,y-3,6,2,lv?ivory:'#77779a');
       if(lv)glow(x,y,lv*9,p.color,.45);
     });
     for(const n of CampValley.nodes)if(n.x>S.camX-32&&n.x<S.camX+c.canvas.width+30&&n.y>S.camY-8&&n.y<S.camY+c.canvas.height+45)resource(n);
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
       glow(748,962,150,'#3285ff',.27);for(const s of [-1,1])glow(748+s*84,846,46,'#6fc4ff',.24);
       for(const [x,y] of CampValleyScene.lamparinas){glow(x,y,46,gold,.24);glow(x,y,16,gold,.3)}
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
