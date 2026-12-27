// Terrenos das Travessias. Um pixel de cenário ocupa duas unidades de jogo.
(function(g){
 'use strict';
 const {round:R,floor:F,abs:A,min,max,sin,cos,PI}=Math;
 const themes={
  crypt:{ground:['#101528','#151e36','#192741','#1f3049','#273a53','#314660','#436179'],edge:['#080c1e','#192039','#344561','#698ba1'],sigil:'#83e3d8',dust:'#a0ffe3',flame:['#07a988','#42f9ce','#efffe1']},
  forest:{ground:['#15313b','#1a4246','#255651','#32675a','#3b7762','#518760','#609865'],edge:['#0b1b2c','#173436','#40534d','#91c683'],sigil:'#c3ffe0',dust:'#fff3a3',flame:['#cb4a42','#ff9860','#fff8bd']},
  snow:{ground:['#10193a','#162651','#1b3564','#224675','#295784','#3a6c98','#578cb3'],edge:['#0c1635','#1b2b5b','#466797','#a9edff'],sigil:'#99eaff',dust:'#e4fcff',flame:['#3277ee','#47e9ff','#f0fff9']},
  desert:{ground:['#4c2236','#693039','#813f40','#994d42','#ae6044','#c17147','#df9050'],edge:['#27142b','#592239','#9b483d','#f3a552'],sigil:'#ffe59e',dust:'#ffde97',flame:['#ee661c','#ffc345','#fffbcb']},
  volcano:{ground:['#100d22','#1b1128','#26162f','#311e37','#402439','#522d40','#763244'],edge:['#0e0a1b','#26112c','#5f2037','#ca4a34'],sigil:'#ff9856',dust:'#ff9c43',flame:['#f52815','#ff7824','#ffeb78']},
  ship:{ground:['#120c17','#241720','#3b2529','#543630','#6d4a38','#8a6245','#ae8257'],edge:['#0b0913','#241720','#543630','#cf9d63'],sigil:'#84e6e4',dust:'#cdf4f2',flame:['#e8641c','#ffb43c','#fff4bb']},
  greece:{ground:['#0c0918','#171329','#231e3b','#322b50','#443c67','#5c5381','#7f75a4'],edge:['#0b0817','#1a1530','#4c4366','#d2c6cb'],sigil:'#b86cff',dust:'#c9b6e8',flame:['#e0561c','#ffa83c','#fff0b8']}
 };
 const skies={};
 function skyFor(id){
  if(!skies[id]){
   const im=new Image();im.src='assets/horizons/'+id+'.png';skies[id]=im;
  }
  return skies[id];
 }
 Object.keys(themes).forEach(skyFor);
 function ground(p){
  if(p.arena==='ship')return g.MXShipGround.ground(p);
  if(p.arena==='greece')return g.MXGreciaChao.ground(p);
  const {world,c,W,H,T,B,L,X,seed,arena,rand,int,pick,box,poly,line,oval,stroke,ring,grad,halo,gem,block,crystal}=p;
  const {ground:pal,edge,sigil}=themes[arena];
  const forest=arena==='forest',sand=arena==='desert',ice=arena==='snow',lava=arena==='volcano',crypt=arena==='crypt';
  const origin=R(world.origin.y/2)+6;
  const sky=skyFor(arena);
  grad(0,T,[edge[0],edge[2],edge[1]]);
  if(sky.naturalWidth){
   // O horizonte do deserto desce nove pixels para os chifres passarem sob a HUD.
   const y=T-sky.naturalHeight+(sand?9:0);
   c.drawImage(sky,X-sky.naturalWidth/2,y);
  }
  else p.pending=sky;
  // Uma sequência de ruído exclusiva da arte preserva o sorteio da partida.
  const hash=new Uint8Array(65536),gen=world.random(seed^0x593af1);
  for(let j=0;j<65536;j++)hash[j]=F(gen()*256);
  const at=(x,y)=>hash[(x&255)+((y&255)<<8)];
  function noise(x,y,k){
   x/=k;y/=k;
   const i=F(x),j=F(y),u=x-i,v=y-j;
   return ((at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v)/255;
  }
  const rgb=a=>a.map(v=>parseInt(v.slice(1),16));
  const base=rgb(pal),trail=rgb(['#403c44','#515056','#646058','#75695b','#82755c','#958358','#ad9965']);
  const frost=rgb(['#2a4777','#375687','#41699c','#5886ae','#76a8c9','#91c7db','#c4ecff']);
  const lake=rgb(['#07162c','#0b2036','#0f2c41','#153c51','#1d4c5c','#245d69','#34747b']);
  const road=(y)=>X+sin((y-T)*.034)*14;
  const layer=c.createImageData(W,H-T),data=layer.data;
  for(let y=T;y<H;y++)for(let x=0;x<W;x++){
   const j=((y-T)*W+x)*4,n=noise(x,y*1.34,42),m=noise(x,y*1.54,12),k=noise(x,y*1.5,3);
   const d=min(x-L,W-x-L,y-T,B-y),v=n*.54+m*.3+k*.16;
   const path=min(A(x-road(y))*.68,A(y-(B-53+15*sin(x*.023))),A(y-origin-.16*A(x-X)+10*sin(x*.034)));
   let idx=F(v*6.6+.31+at(x,y)/530-max(0,18-d)*.09);
   let color=base;
   if(forest){
    // A clareira tem luz difusa e menos ruído nas rotas de esquiva.
    const beam=.5+.5*sin(x*.048+y*.033+3*n);
    idx=F(1.67+v*3.4+(beam-.5)*1.7+at(x,y)/810-max(0,18-d)*.077);
    if(path<16+(m-.5)*10+(k-.5)*5)color=trail;
   }
   if(crypt&&v<.33&&path>10&&d<78)color=lake;
   if(ice&&d>-1&&(v+max(0,28-d)*.012>.705||v<.26))color=frost;
   if(sand)idx+=R(.86*sin(y*.53+3*noise(x,y,38)+x*.046));
   const col=color[max(0,min(6,idx))];
   data[j]=col>>16;data[j+1]=(col>>8)&255;data[j+2]=col&255;data[j+3]=255;
  }
  c.putImageData(layer,0,T);
  c.save();c.beginPath();c.rect(0,T,W,B-T+1);c.clip();
  function chip(x,y,len,dark,lit){
   const a=rand()*2*PI;
   for(let j=0;j<len;j++){
    const u=x+R(cos(a)*5)+int(-3,3),v=y+R(sin(a)*4)+int(-2,2);
    if(lit)line(x,y+1,u,v+1,lit);
    line(x,y,u,v,dark);
    if(rand()<.3)line(u,v,u+int(-8,8),v+int(-4,4),dark);
    x=u;y=v;
   }
  }
  // Lajes de pedra úmida na cripta e ruínas semienterradas no deserto.
  if(crypt||sand){
   for(let y=T-2;y<=B;){
    const h=int(10,16);
    for(let x=-int(0,28);x<W;){
     const w=int(13,29),a=int(1,3),b=int(1,3);
     const path=sand?min(A(x+w/2-X),A(y-origin-26*sin(x*.02))):A(x+w/2-X);
     if(sand?path<int(13,43)&&rand()>.11:noise(x+w/2,y*1.34,42)>.16||path<47){
      const outline=sand?'#36102968':'#050c1d93',rim=sand?'#ffd18553':'#83b4c33b';
      poly([x,y+a,x+a,y,x+w-2,y,x+w,y+2,x+w,y+h-b,x+w-b,y+h,x+1,y+h,x,y+h-1],pick(['#14132424','#baa7b318','#14223620','#ead6bf08']));
      stroke([x,y+h-b,x,y+a,x+a,y,x+w-b,y,x+w-1,y+b-1],outline);
      box(x+a,y+1,w-a-b-1,1,rim);box(x+1,y+a,1,int(1,h-5),rim);
      if(rand()<.24)chip(x+w/2,y,int(2,5),outline,rim);
      if(rand()<.06)stroke([x+4,y+6,x+7,y+3,x+10,y+6,x+7,y+9,x+4,y+6],sigil+'40');
     }
     x+=w;
    }
    y+=h;
   }
  }
  if(sand){
   // Pedras inscritas e rastros de costelas semiocultas pela areia.
   for(let j=0;j<world.area*4;j++){
    const x=int(26,W-28),y=int(T+17,B-7);
    if(A(x-X)<88&&A(y-origin)<54)continue;
    if(j%3===0){
     poly([x-13,y-6,x+10,y-8,x+15,y+4,x-10,y+7],'#51233770');
     poly([x-12,y-6,x+9,y-8,x+14,y+2,x-9,y+5],'#b775505e');
     line(x-11,y-6,x+9,y-8,'#ffaa6a88');
     for(let i=-1;i<=1;i++){
      const u=x+i*6,v=y-i;
      stroke([u-2,v-3,u,v-1,u+2,v-3,u,v-1,u,v+1],'#58283a99');
     }
    }else for(let i=-3;i<=3;i++){
     const u=x+i*6,v=y+2*sin(j+i*.5);
     box(u-2,v,8,2,'#63233888');
     stroke([u-1,v,u+2,v-3,u+1,v-6+i%2,u-1,v-7],'#7132398f',2);
     stroke([u-2,v,u+1,v-3,u,v-6+i%2,u-1,v-7],'#f4b66d96');
    }
    for(let i=0;i<18;i++)box(x+int(-24,17),y+int(0,7),int(2,9),1,i%3?'#e991515c':'#64233962');
   }
  }
  if(ice){
   // Banquisas quebradas sob o gelo e reflexos azuis nos cortes.
   for(let i=0;i<W*(B-T)/1870;i++){
    const x=int(0,W),y=int(T,B),w=int(12,45),h=int(9,29);
    const a=[x-w,y+5,x-w*.35,y-h*.7,x+6,y-h,x+w,y-h*.3,x+w*.75,y+8,x+4,y+h,x-w,y+5];
    poly(a,pick(['#94eafe19','#10335847','#205c8a35','#a0f1ff0e']));
    stroke(a.slice(0,8),'#9be9ff64');stroke(a.slice(6,12),'#0c284980');
    if(i%3)chip(x,y,int(4,11),'#091e4ca6','#b1fcff8a');
    for(let k=0;k<10;k++)box(x+int(-w,w),y+int(-12,12),int(1,9),1,'#a4f7ff34');
    p.motion.push({kind:'ice',x,y});
   }
  }
  if(lava){
   // Basalto colunar com crosta e fraturas finas preenchidas por magma.
   for(let y=T,j=0;y<B+12;y+=12,j++){
    for(let x=(j%2)*10;x<W+10;x+=20){
     const a=[x-10,y-4,x,y-8,x+10,y-4,x+10,y+4,x,y+8,x-10,y+4,x-10,y-4];
     poly(a,pick(['#af839313','#0e0c2429','#65537210','#100e224a']));
     stroke(a.slice(4,12),'#0b081c97');
     if(rand()<.65)stroke([x-9,y-3,x,y-7,x+8,y-4],'#dc7a5235');
     if(rand()<.16)chip(x,y,int(1,4),'#0e091ee0','#de563d55');
    }
   }
   for(let i=0;i<W*(B-T)/4800;i++){
    let x=int(0,W),y=int(T,B);
    if(A(x-X)<58&&A(y-origin)<38)continue;
    halo(x,y,24,13,'#fb3c13',.23);
    for(let j=0;j<5;j++){
     const u=x+int(-5,11),v=y+int(-7,6);
     line(x,y,u,v,'#220d1e',3);line(x+1,y+1,u+1,v+1,j%3?'#df472d':'#ff802e');
     if(j===3)p.motion.push({kind:'vein',x:u,y:v});
     x=u;y=v;
    }
   }
  }
  if(forest){
   // Raízes próximas das bordas e pedras planas ao longo da trilha.
   for(const s of [-1,1])for(let j=0;j<9;j++){
    let x=s<0?W:0,y=int(T,B);
    for(let k=0;k<8;k++){
     const u=x+s*int(3,12),v=y+int(-6,6),w=max(1,7-F(k*.9));
     line(x,y,u,v,'#102334af',w);line(x,y,u,v,'#514047',max(1,w-2));line(x,y,u,v,'#af886687');
     if(k%2)chip(u,v,2,'#0f243499','#789355');
     x=u;y=v;
    }
   }
   for(let i=0;i<W*(B-T)/162;i++){
    const x=int(0,W),y=int(T,B);
    const path=min(A(x-road(y))*.68,A(y-(B-53+15*sin(x*.023))),A(y-origin-.16*A(x-X)+10*sin(x*.034)));
    if(path<16){
     if(i%3)continue;
     const w=int(3,7);
     oval(x,y,w,2,'#36354652');oval(x,y-1,w-1,2,'#b7956e66');
     box(x-2,y-3,w-1,1,'#ffe8ba57');continue;
    }
    if(noise(x,y,26)<.38)continue;
    oval(x,y,5,2,'#112f384d');
    for(let j=0;j<6;j++)line(x,y,x+int(-4,5),y-int(1,5),pick(['#75a358','#538954','#174944']));
    if(i%5===0){box(x-2,y-3,2,1,'#e2e997');box(x+2,y-5,2,2,'#fd9c88')}
   }
   for(let i=0;i<world.area*3;i++){
    const x=int(0,W),y=int(T,B);
    halo(x,y,int(22,55),int(14,31),'#d7ff94',.12);
   }
  }

  for(let i=0;i<W*(B-T)/27;i++){
   const x=int(0,W),y=int(T,B);
   if(sand&&i%9===0){
    const n=int(6,22);box(x,y,n,1,'#521b304f');box(x+3,y+1,n,1,'#ffd08942');
   }else if(i%21===0){
    const w=int(2,4);box(x,y,w,2,edge[0]+'a8');box(x,y-1,w-1,2,edge[2]);box(x,y-1,w-2,1,edge[3]);
   }else box(x,y,int(1,sand?4:2),1,i%2?'#100d203b':'#ffe3bc20');
  }
  // Um caminho liga o brasão central ao altar do juramento.
  for(const s of [-1,1]){
   for(let y=T;y<=B;y+=5){
    const x=(forest?road(y):X)+s*(forest?18:35);
    if(A(y-origin)<20||rand()<.22)continue;
    box(x,y,1,4,sigil+'40');box(x+s*3,y,1,5,sigil+'2e');
    if(y%4===1)poly([x,y-3,x+3,y,x,y+3,x-3,y],sigil+'63');
   }
  }
  halo(X,origin,71,46,edge[0],forest?.34:.76);
  c.save();c.globalAlpha=.52;
  const floorMark=(x,y,r,col)=>{
   ring(x,y,r,R(r*.55),col);ring(x,y,r-3,R(r*.55)-2,col);
   for(let j=0;j<16;j++){
    const a=j*PI/8,u=R(x+cos(a)*r),v=R(y+sin(a)*r*.55);
    if(!(j%2))poly([u-3,v,u,v-2,u+3,v,u,v+2],col);
    else box(u,v,2,1,col);
   }
  };
  floorMark(X,origin,43,sigil);
  if(sand)for(const s of [-1,1]){
   for(let i=0;i<5;i++){
    const x=X+s*(24+i*3),y=origin-6-i;
    stroke([x,y,x+s*(14-i),y-2,x+s*19,y-7],sigil);
   }
   stroke([X+s*10,origin-2,X+s*17,origin-6,X+s*25,origin-4,X+s*22,origin+4,X+s*12,origin+5],sigil);
  }
  const rays=forest?8:ice?6:sand?4:crypt?5:3;
  for(let j=0;j<rays;j++){
   const a=j*PI*2/rays-PI/2;
   const ray=(r,angle=a)=>[X+cos(angle)*r,origin+sin(angle)*r*.55];
   stroke([...ray(12,a-.4),...ray(36),...ray(12,a+.4)],sigil);
   if(forest)for(const r of [15,24,32])stroke([...ray(r),...ray(r*.8,a+PI/rays),...ray(r,a+PI*2/rays)],sigil);
   if(ice||lava)line(X,origin,...ray(32),sigil);
  }
  ring(X,origin,12,6,sigil);p.motion.push({kind:'seal',x:X,y:origin});
  for(const o of world.props){
   const x=R(o.x/2),y=R(o.y/2);
   if(!['torch','ruin'].includes(o.type))floorMark(x,y+1,20,sigil);
   for(let i=0;i<11;i++){
    const a=x+int(-14,14),b=y+int(-5,5);
    box(a,b,3,2,edge[0]);box(a,b-1,2,1,edge[3]);
   }
  }
  // Motivos discretos sob as armadilhas. O contorno vivo só surge no aviso.
  for(const o of world.zones){
   const x=R(o.x/2),y=R(o.y/2);
   for(let j=0;j<8;j++){
    const a=j*PI/4;
    stroke([x+16*cos(a-.11),y+16*sin(a-.11),x+18*cos(a),y+18*sin(a),x+16*cos(a+.11),y+16*sin(a+.11)],sigil);
   }
  }
  c.restore();c.restore();
  grad(T,forest?11:20,[forest?'#071b2989':'#080617b8','#08061700']);
  for(let x=0;x<W;x+=2){
   const y=T+int(-3,1);
   box(x,y,2,3,edge[0]);box(x,y,2,1,edge[2]);
   if(ice)box(x,y,2,1,'#d9fbff');
  }
  // A margem sul fica abaixo do último ponto de colisão.
  grad(B,H-B,[edge[1],edge[0],'#080716']);
  for(const s of [0,W-1]){
   for(let y=T;y<B+6;y+=5){
    const a=int(6,L-2);
    oval(s,y,a,7,edge[0]);oval(s,y-2,a-2,6,edge[1]);box(s===0?a-4:W-a,y-5,4,1,edge[3]);
   }
  }
  for(let x=0;x<W;x+=int(6,13)){
   const y=B+int(-3,6),w=int(7,14);
   if(lava){
    box(x,y,w,22,'#ac2831');box(x,y+2,w,2,'#ff8529');box(x,y+4,w,3,'#f0491e');
    p.motion.push({kind:'vein',x,y:y+3});
   }else if(crypt||sand)block(x,y,w,15,edge);
   else{
    oval(x,y+4,w,7,edge[0]);oval(x,y,w-1,5,edge[1]);box(x-2,y-5,6,1,ice?'#c2f3ff':edge[3]);
   }
  }
  g.MXRegionArt.frame(p);
  grad(B+4,H-B-4,['#06051a00','#06051ad0','#06051afc']);
  for(let i=0;i<17;i++){
   c.save();c.globalAlpha=(17-i)*.024;
   box(i,T,1,H-T,'#06091b');box(W-i-1,T,1,H-T,'#06091b');c.restore();
  }
 }
 g.MXGround={ground,themes,sky:skyFor};
})(globalThis);
