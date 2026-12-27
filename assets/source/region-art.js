// Objetos da arena. A decoração alta fica no contorno, fora do retângulo jogável.
// Os demais sprites usam o mesmo ponto de apoio e profundidade das colisões da partida.
(function(g){
 'use strict';
 const {round:R,floor:F,sin,cos,abs:A,PI}=Math,tiles=new Map();
 const gold=['#291425','#794032','#ce8649','#ffe599'];
 const bone=['#2b172c','#834439','#d68c55','#ffe2a3'];
 function tools(p){
  const {arena,box,line,poly,stroke,oval,gem,block,crystal,ring,halo,int,pick}=p;
  const {edge:e,flame:f,sigil}=g.MXGround.themes[arena];
  const ink=e[0],hot=[ink,f[0],f[1],f[2]],ice=arena==='snow';
  function skull(x,y,u){
   const b=(i,j,w,h,col)=>box(x+i*u,y+j*u,w*u,h*u,col);
   b(-4,-4,9,7,ink);b(-3,-5,7,10,ink);b(-3,-3,7,5,e[3]);b(-2,-4,5,2,sigil);
   b(-2,2,5,2,e[3]);b(-3,-1,2,2,ink);b(2,-1,2,2,ink);b(0,1,1,1,ink);
   for(const j of [-1,1]){b(j,3,1,1,ink);b(j*2,0,1,1,f[1]);}
  }
  function fungus(x,y,h){
   const w=R(h*.54);
   box(x-2,y-h,5,h,ink);box(x-1,y-h,3,h-1,'#aa5165');box(x,y-h,1,h-2,'#ffbf9f');
   oval(x,y-h,w+1,F(h*.33)+1,ink);
   oval(x,y-h,w,F(h*.33),'#9d234f');
   box(x-w,y-h,2*w,2,'#ffb785');box(x-w+2,y-h+1,2*w-4,1,'#ff5479');
   oval(x,y-h-F(h*.18),w-2,F(h*.21),'#f35077');
   box(x-w+3,y-h-F(h*.26),3,1,'#ffe3aa');box(x+2,y-h-2,1,1,'#ffcf9e');
   halo(x,y-h,1.5*w,w,'#ff4688',.3);
  }
  function cocoon(x,y,h){
   line(x,y-h,x,y,'#c691b3');
   oval(x,y,4,8,ink);oval(x,y,3,7,'#9d647d');oval(x-1,y-2,2,5,'#ffe1da');
   for(let j=-4;j<5;j+=3)line(x-2,y+j,x+2,y+j-2,'#ffc7ca');
  }
  // Pilares quadrados do desfiladeiro. Os degraus de arenito recebem luz da esquerda.
  function sandstone(x,y,h,w){
   const top=y-h;
   box(x-w-1,top,2*w+3,h+2,'#28132b');
   box(x-w,top,2*w+1,h,'#713439');
   box(x-w,top,w+1,h,'#bb583a');box(x-w,top,2,h,'#ffa655');
   for(let j=top+6;j<y;j+=9){box(x-w,j,2*w+1,1,'#461b2e');box(x-w,j+1,w,1,'#db7242')}
   box(x-w+3,top+7,2*w-5,h-13,'#35152e');
   box(x-w+4,top+8,2*w-7,h-15,'#652639');
   if(h>24){
    gem(x,top+14,3,5,[ink,'#dd622f','#ffb84f','#fff0a7']);
    for(let i=top+21;i<y-7;i+=5){
     stroke([x-2,i,x,i+2,x+2,i],gold[2]);
    }
   }else gem(x,top+12,3,5,[ink,gold[1],gold[2],gold[3]]);
   for(const [v,a] of [[y-6,2],[y-2,4],[top+3,1],[top-3,3]]){
    box(x-w-a,v,2*(w+a)+1,5,'#341225');
    box(x-w-a+1,v+1,2*(w+a)-1,2,'#b25037');
    box(x-w-a+1,v+1,w+a+1,2,'#d37045');
    box(x-w-a+1,v,2*(w+a)-1,1,'#ffb462');
   }
  }
  function ribs(x,y,s,h){
   for(let j=0;j<5;j++){
    const col=[ink,bone[1],bone[2],bone[3],bone[1]][j];
    for(let i=0;i<=h;i++){
     const a=i/h,dx=(j-2)*(1-a*.83)+h*(.43*sin(a*2.9)-a*.24);
     box(x+s*dx,y-i,2,1,col);
    }
   }
   box(x-3,y-2,7,3,bone[1]);box(x-2,y-3,5,1,bone[3]);
  }
  function column(x,y,h,w,brass=false){
   block(x-w+2,y-h,w*2-3,h,e);
   for(let i=0;i<h-4;i+=7)box(x-w+3,y-i,w*2-6,1,e[1]);
   block(x-w,y-5,w*2+1,6,e);block(x-w,y-h-2,w*2+1,5,e);
   if(brass){
    for(const j of [y-h+1,y-4])box(x-w+1,j,w*2-2,1,gold[2]);
    box(x-3,y-h+4,7,h-10,ink);
    for(let j=y-10;j>y-h+4;j-=5)stroke([x-2,j-2,x,j,x+2,j-2],e[3]);
   }
  }
  function shrine(x,y,kind){
   const isRune=kind==='rune',accent=isRune?'#ffe294':'#72ffc1';
   const jewel=[ink,isRune?'#c25924':'#117993',accent,'#fffee3'];
   for(const s of [-1,1]){
    const u=x+8*s;
    if(arena==='desert')ribs(u-s*4,y-2,s,15);
    else if(ice)gem(u,y-9,4,11,[ink,e[2],e[3],'#efffff'],s*4);
    else if(arena==='forest')fungus(u,y,8);
    else if(arena==='volcano')gem(u,y-10,3,12,[ink,e[1],e[2],f[1]],s*5);
    else column(u,y-2,15,4);
   }
   block(x-11,y-4,23,6,e);block(x-9,y-8,19,5,gold);
   block(x-6,y-13,13,6,e);box(x-6,y-13,13,1,accent);
   ring(x,y-22,9,9,gold[2]);ring(x,y-22,7,7,accent);
   if(isRune){gem(x,y-22,4,8,jewel);box(x-1,y-25,2,6,ink);box(x,y-24,1,4,accent);}
   else{
    box(x-2,y-28,5,13,ink);box(x-6,y-24,13,5,ink);
    box(x-1,y-27,3,11,accent);box(x-5,y-23,11,3,accent);
    box(x,y-26,1,9,'#f9ffdf');box(x-4,y-22,9,1,'#f9ffdf');
   }
   for(const s of [-1,1])gem(x+s*9,y-7,2,4,jewel);
  }
  function vault(x,y){
   if(ice)crystal(x,y-3,17,[ink,e[2],e[3],'#efffff']);
   if(arena==='forest'){fungus(x-9,y-2,11);fungus(x+10,y-2,8)}
   if(arena==='desert')ribs(x-6,y,1,14);
   block(x-11,y-12,23,13,gold);block(x-10,y-16,21,7,e);
   box(x-9,y-10,19,3,ink);box(x-9,y-9,19,1,'#ffd977');
   for(const s of [-1,1]){
    block(x+s*7-1,y-16,3,16,gold);box(x+s*7,y-13,1,12,gold[3]);
    box(x+s*7-2,y-2,5,2,gold[1]);
   }
   gem(x,y-9,3,4,hot);
  }
  function relic(x,y,kind,n){
   if(kind==='vault')return vault(x,y);
   if(kind==='shrine'||kind==='rune')return shrine(x,y,kind);
   if(kind==='torch'){
    column(x,y,14,5,true);
    if(arena==='forest'){
     box(x-6,y-21,13,10,ink);box(x-5,y-22,11,11,f[0]);box(x-3,y-21,7,9,f[1]);
     box(x-1,y-20,3,7,f[2]);block(x-6,y-24,13,3,gold);
    }else if(ice)gem(x,y-17,6,9,hot);
    else{
     poly([x-9,y-18,x+10,y-18,x+4,y-11,x-4,y-11],ink);
     box(x-8,y-18,17,2,gold[2]);box(x-6,y-18,13,1,f[1]);
     for(const s of [-1,1])line(x+s*6,y-16,x+s*3,y-12,gold[3]);
    }
    return;
   }
   if(arena==='crypt'){
    if(n===1){
     block(x-9,y-6,18,8,e);block(x-3,y-25,7,24,e);block(x-9,y-20,19,6,e);
     box(x,y-23,1,18,gold[2]);box(x-6,y-18,13,1,gold[2]);
    }else{
     block(x-8,y-18,17,18,e);block(x-6,y-21,13,5,e);block(x-10,y-4,21,6,e);
     if(n===2){gem(x,y-17,4,9,[ink,e[2],e[3],sigil]);box(x-4,y-6,8,1,gold[2])}
     else skull(x,y-12,1);
    }
    for(let j=0;j<3;j++){
     const u=x+8-j*3,h=3+j%2*3;
     box(u,y-h,2,h,'#d9aa74');box(u,y-h-3,1,3,'#ffed90');
    }
   }else if(arena==='forest'){
    if(n===1){
     stroke([x-6,y-1,x-7,y-16,x-3,y-24,x+7,y-22],ink,4);
     stroke([x-5,y-1,x-6,y-16,x-2,y-23,x+7,y-21],e[3]);
     cocoon(x+4,y-10,12);fungus(x-5,y,6);
    }else if(n===2){
     // Uma sentinela menor brota nas ruínas quebráveis.
     poly([x-13,y,x-8,y-7,x-9,y-21,x-12,y-28,x-2,y-25,x+7,y-29,x+10,y-26,x+8,y-8,x+13,y],ink);
     for(let j=-6;j<=6;j+=3)stroke([x+j,y-24,x+j-1,y-9,x+j*1.6,y-3],j%2?'#734840':'#4c3a43',2);
     oval(x,y-13,6,9,'#070d20');
     for(const j of [-1,1])box(x+j*3-1,y-14,2,2,'#ffe078');
     for(let j=0;j<12;j++){const u=x+int(-9,9),v=y-int(24,29);oval(u,v,4,3,e[1]);box(u-1,v-2,3,1,e[3]);}
     fungus(x-8,y,6);
    }else{
     fungus(x-2,y,14);fungus(x+7,y,7);fungus(x-8,y+1,5);
    }
   }else if(ice){
    if(n===1){column(x,y,18,8);gem(x,y-18,5,9,hot)}
    else crystal(x,y+1,19+n*3,[ink,'#225995','#52b5e2','#e2ffff']);
    box(x-7,y,15,2,'#96ccec');box(x-4,y-1,6,1,'#f2ffff');
   }else if(arena==='desert'){
    if(n===0)sandstone(x,y,23,7);
    else if(n===1){ribs(x-6,y,1,22);ribs(x+4,y,1,14)}
    else{
     oval(x,y-9,9,10,ink);oval(x,y-9,8,9,'#bd653f');oval(x+2,y-10,5,8,'#7d3338');
     block(x-5,y-21,11,5,gold);box(x-8,y-11,17,2,gold[3]);gem(x,y-10,2,4,hot);
    }
   }else{
    const rock=[ink,'#501c36','#8a2932','#ff6827'];
    if(n===1){column(x,y,17,8,true);skull(x,y-11,1)}
    else{
     gem(x,y-11,6,13,rock,n===2?5:-2);
     gem(x-7,y-5,3,8,rock,-3);gem(x+6,y-6,4,7,rock,3);
     stroke([x-3,y-3,x-1,y-8,x-2,y-10,x+1,y-15],f[1]);
    }
   }
  }
  return {skull,fungus,cocoon,ribs,column,relic,sandstone};
 }

 function frame(p){
  const {W,H,T,X,B,arena,poly,gem,block,line,box,halo,light,spark,stroke,int,pick,oval,chain,crystal}=p;
  const {edge:e,sigil,flame:f}=g.MXGround.themes[arena],ink=e[0];
  const {column,skull,ribs,cocoon,fungus,sandstone}=tools(p);
  const banner=(x,y,n)=>{
   const color=[ink,'#872443','#bd3545','#ffcb7d'];
   p.motion.push({kind:'banner',x,y,n,color,hem:Array.from({length:13},()=>n-int(0,3))});
   box(x-9,y,19,2,gold[2]);box(x-7,y,15,1,gold[3]);
  };
  function lantern(x,y,h){
   line(x,y-h,x,y-6,ink);
   p.motion.push({x,y,kind:'lamp',h});
   light(x,y,29,f[1],.35);
  }
  // Velhos vigias do bosque. A base do tronco permanece acima da área de combate.
  function watcher(x,y,n){
   const bark=['#080f23','#202032','#393041','#593a42','#805147','#bc8057'];
   const lean=x<X?1:-1;
   const bend=n%2?lean*int(7,13):-lean*int(3,7);
   const lift=n%2?int(7,14):int(-4,3);
   const limb=(path,w)=>{
    for(const [d,k] of [[0,0],[2,2],[4,4]]){
     if(d>=w)break;
     stroke(path.map((p,i)=>p+(i%2?0:d/2)),bark[k],w-d);
    }
    if(w>=6)stroke(path.map((p,i)=>p+(i%2?0:3)),bark[5]);
   };
   function leaves(u,v,n){
    for(let i=0;i<n;i++){
     const a=u+int(-17,17),b=v+int(-7,7),w=int(5,12);
     oval(a,b,w,6,'#091b2b');oval(a,b-2,w-1,5,'#113e42');
     oval(a-2,b-4,w-3,4,'#266258');
     for(let k=0;k<10;k++){
      const xx=a+int(-w,w),yy=b+int(-7,-2);
      box(xx,yy,int(1,4),2,pick(['#17454a','#32765b','#68a963']));
      if(k%4===0)box(xx,yy-1,2,1,'#a2c465');
     }
    }
   }
   for(const s of [-1,1]){
    const reach=int(27,37);
    limb([x-4,y-26,x+s*16-3,y-44,x+s*reach-3,y-51-lift,x+s*44,y-71-lift],7);
    limb([x+s*20,y-46,x+s*21,y-64,x+s*32,y-72],4);
    for(let j=0;j<4;j++){
     const a=x+s*int(22,39);
     limb([x-3,y-27,x+s*9-3,y-11,a-s*8,y-6,a,y-2],6-j);
    }
   }
   const u=x+bend;
   poly([x-18,y,x-12,y-16,x-14,y-36,u-10,y-53,u-15,y-79,u+12,y-76,u+9,y-53,x+14,y-40,x+11,y-16,x+17,y],bark[0]);
   for(let j=-10;j<=10;j+=2){
    const dx=int(-3,3);
    stroke([u+j-2,y-70,u+j+dx,y-51,x+j,y-37,x+j+dx,y-24,x+j,y-12,x+j*1.6,y-5],pick(bark.slice(1,5)),2);
   }
   for(const s of [-1,1]){
    stroke([x+s*16,y-4,x+s*10,y-16,x+s*12,y-34,x+s*7,y-45],bark[5]);
    leaves(x+s*int(27,37),y-62-lift+int(-4,4),15);
    if(n%2&&s===lean)leaves(x+25*s,y-43,8);
    for(let k=0;k<4;k++){
     const v=x+s*int(17,43),h=int(11,27);
     line(v,y-60,v,y-60+h,'#669354');
     for(let j=0;j<h;j+=4)box(v+(j%8?-2:0),y-60+j,3,2,'#84bd5e');
    }
    if(s===lean&&!(n%2))lantern(x+26*s,y-28,20);
    else if(s!==lean||n%3===2)cocoon(x+int(23,31)*s,y-int(18,31),25);
   }
   leaves(u,y-73-lift*.5,24);
   const cy=y-26-int(-3,4);
   oval(x,cy,10,17,bark[0]);oval(x,cy,9,16,bark[4]);oval(x,cy,8,14,bark[1]);oval(x,cy+1,7,12,'#040c1c');
   for(const s of [-1,1]){
    stroke([x+s*11,cy-11,x+s*5,cy-7,x,cy-4],bark[0],2);
    stroke([x+s*11,cy-12,x+s*5,cy-8,x,cy-5],bark[5]);
    box(x+s*4-1,cy,3,2,'#ffb55a');
   }
   p.motion.push({kind:'eyes',x,y:cy});
   light(x,cy,14,'#ff8930',.29);
   for(let j=0;j<7;j++)fungus(x+int(-25,25),y+int(-3,2),int(4,9));
  }
  function post(x,y,n,main=false){
   const h=main?int(50,64):int(22,38);
   if(arena==='forest'){
    watcher(x,y,n);
   }else if(arena==='crypt'){
    column(x,y,h,9,true);
    const top=y-h,peak=top-(main?23:16);
    // Arco ogival e agulhas de ferro sobre o brasão do barão.
    poly([x-13,top,x,peak,x+14,top],ink);
    for(const s of [-1,1]){
     stroke([x+s*12,top-1,x+s*5,top-10,x,peak],e[2]);
     stroke([x+s*8,top,x+s*8,top-11,x+s*10,top-6],ink,2);
     for(let j=0;j<3;j++){
      const a=x+s*(8-j*2);
      box(a-1,top-j*4-4,3,1,e[2]);box(a,top-j*4-4,1,1,e[3]);
     }
     stroke([x+s*7,top+14,x+s*7,top+8,x,top+3],gold[1]);
     box(x+s*7,top+11,1,3,gold[2]);
    }
    for(let i=0;i<3;i++)box(x-11+i,top+i,23-2*i,1,i===1?gold[2]:e[2]);
    skull(x,top+10,1);
    gem(x,top-6,3,6,[ink,'#522484','#b285ff','#f7e3ff']);
    p.motion.push({kind:'spire',x,y:top-6});
    if(main)banner(x,top+16,27);
   }else if(arena==='snow'){
    if(main){
     column(x,y,h,10,true);
     gem(x,y-h,8,19,[ink,'#284782','#63bef9','#edffff']);
     for(let j=-9;j<=9;j+=3)box(x+j,y-h+2,2,int(3,12),'#9cdeff');
     p.motion.push({kind:'ice',x:x-4,y:y-h-5});
    }
    crystal(x,y,main?19:h,[ink,'#244887','#509bcd','#d9ffff'],f[1]);
   }else if(arena==='desert'){
    const dir=x<X?-1:1;
    if(main){
     sandstone(x+dir*20,y-3,33,6);sandstone(x,y,45,8);
     for(let j=0;j<10;j++)block(x+int(-16,17),y-int(3,6),int(3,8),int(3,6),e);
     light(x,y-31,15,f[1],.27);
    }else if(n%4===1)for(let j=0;j<4;j++)ribs(x-16+j*10,y,dir,21-j*3);
    else sandstone(x,y,h,7);
   }else{
    column(x,y,h,10,true);
    for(const s of [-1,1])gem(x+s*6,y-h,5,14,[ink,e[1],e[2],f[1]],s*7);
    skull(x,y-h+11,1);spark(x,y-h-5,f[0],'flame');light(x,y-h-8,33,f[1],.39);
    for(let i=-2;i<=2;i++)box(x+i*3,y-12,2,9,i%2?f[0]:f[1]);
   }
  }
  // Balizas, pequenos grupos entre colunas e um vão central para o horizonte.
  for(const s of [-1,1]){
   let prev=null;
   for(let d=arena==='forest'?99:111,n=0;d<X+24;d+=arena==='forest'?int(78,101):int(72,97),n++){
    const x=X+s*d,y=T+int(-3,1),h=n%2===0;
    if(prev&&['crypt','volcano'].includes(arena))chain(prev,T-28,x,T-28,16,ink,e[3]);
    if(prev&&arena==='forest')for(let i=0;i<3;i++){
     const a=prev+s*14,b=x-s*9;
     stroke([a,T-29-i*3,(a+b)*.5,T-15-i*3,b,T-32-i*3],'#d9a7d362');
    }
    post(x,y,n,h);prev=x;
    for(let j=0;j<9;j++){
     const u=x+int(-36,34),v=y+int(-3,3);
     oval(u,v,int(4,10),3,ink);box(u-4,v-2,int(3,6),1,e[2]);
    }
   }
   for(let j=0;j<4;j++){
    const x=X+s*(53+j*13),y=T+int(-4,1);
    if(arena==='crypt'){
     block(x-4,y-10,9,12,e);box(x-5,y-11,11,2,e[3]);box(x,y-8,1,6,gold[2]);box(x-2,y-7,5,1,gold[2]);
    }else if(arena==='forest')fungus(x,y,int(6,16));
    else if(arena==='snow')crystal(x,y,int(10,22),[ink,e[2],e[3],'#ffffff']);
    else if(arena==='desert'){
     const a=X+s*(55+j*11);
     block(a-5,y-5,11,5,e);
     for(let i=0;i<7;i++)box(a+int(-6,4),y-int(0,4),int(2,6),1,i%2?'#8d3f38':'#c77044');
     if(j===2)ribs(a,y-1,s,11);
    }
    else gem(x,y-6,5,int(7,14),[ink,e[1],e[2],f[1]],s*3);
   }
   for(let y=T+37;y<=B;y+=int(23,41)){
    const x=s<0?6:W-6;
    if(arena==='forest')fungus(x,y,int(6,15));
    else if(arena==='desert')ribs(x,y,-s,13);
    else if(arena==='snow'||arena==='volcano')gem(x,y-6,5,int(8,13),[ink,e[2],f[0],f[2]],-s*3);
    else column(x,y,15,6);
    if(int(0,2)===0){spark(x,y-15,f[1],'flame');light(x,y-15,25,f[1],.28)}
   }
  }
  for(let x=8;x<W;x+=int(29,53)){
   const y=B+int(15,23);
   if(arena==='crypt'){column(x,y,14,8);skull(x,y-8,1)}
   else if(arena==='forest')for(let i=0;i<5;i++)fungus(x+int(-15,15),y,int(6,15));
   else if(arena==='snow')crystal(x,y,24,[ink,e[2],e[3],'#ffffff']);
   else if(arena==='desert'){
    if(int(0,3)===0)ribs(x,y,x<X?-1:1,int(13,22));
    else{block(x-9,y-13,19,14,e);gem(x,y-8,3,6,gold);box(x-7,y-4,15,1,bone[2]);}
   }
   else gem(x,y-3,7,16,[ink,e[1],e[2],f[1]],int(-4,4));
  }
  // Píer de entrada acima do brasão.
  for(let i=0;i<4;i++){
   const w=21+i*3,y=T-9+i*3;
   box(X-w,y,2*w,4,ink);box(X-w+1,y,2*w-2,2,e[2]);box(X-w+3,y,2*w-6,1,e[3]);
   for(let j=0;j<7;j++)box(X+int(-w,w),y,1,2,e[1]);
  }
  for(const s of [-1,1]){
   const x=X+s*34;
   column(x,T+1,12,6);spark(x,T-13,f[1],'flame');light(x,T-16,25,f[1],.49);
  }
 }
 function tile(arena,type,n){
  if(arena==='ship')return g.MXShipGround.tile(type,n);
  if(arena==='greece')return g.MXGreciaChao.tile(type,n);
  const key=arena+'/'+type+'/'+n;
  if(!tiles.has(key)){
   const w={arena,w:72,h:88,bounds:{l:0,t:0,b:88},seed:175+n,names:g.MXWorld.names,random:g.MXWorld.random};
   const p=g.MXPixel.make(w,0,0,true);
   tools(p).relic(18,39,type,n);
   tiles.set(key,p.surface);
  }
  return tiles.get(key);
 }
 g.MXRegionArt={frame,tile};
})(globalThis);
