// Original pixel animation source. No input bitmaps.
// Formas mansas e selvagens: node scripts/build-familiars.cjs (usa o pacote sharp).
// Forma evoluída, do nível 5: node scripts/build-evoluidos.cjs (só o Node).
// Local space in pixels, ground y = 0. Feet stay planted while shoulders and hips move.
const fs=require('node:fs'),path=require('node:path');
const sharp=(...a)=>require('sharp')(...a);
const dir=path.join(__dirname,'../assets/pets');
const {PI,round:R,abs:A,sin,cos,min,max,hypot}=Math;
const tau=PI*2,ink='0d0920',white='fffbe2';
const colors={
  ignis:'24152f 452139 763347 a84a45 fa6c35 b92b20 ff541c ffa42b ffff94',
  zefiro:'101835 233375 2462a2 5cadcf c4f8ff 3558d8 31d7ff a3ffff fffeca',
  aurora:'1a2763 34599c 689fcd b4dff8 fcfbff 4c6ce5 55eee9 cefff9 ffffff',
  umbra:'170f32 302259 4e3590 8662cb bd97fc 7438c5 dc62f6 ffa9fd 98fff9',
  aegis:'3b1828 783137 c15329 ee963a ffde7f a45525 ffa938 ffdb60 fff8b5'
};
// A forma evoluída fica entre a mansa e a selvagem: um quarto maior, com os enfeites da fera
// que ela foi, mas ainda de cabeça grande e cara de quem dorme no pé da cama.
const evoluidas={
  ignis:'1b0d22 3a1530 6d2440 a53a42 ff8a3c c42a1c ff5e16 ffb52e fff3a8',
  zefiro:'14123f 2b2f86 3a5fc4 6aa6f0 e2f2ff 6a45e0 4fe0ff c9fbff fff27a',
  aurora:'2a1f63 4b52a8 7d9ee0 cfe6ff ffffff 8a5cf0 62f7f0 dcfffb ffffff',
  umbra:'0d0a26 241a4a 3d2878 6e48b8 c9a2ff a02ccc ff4fd8 ffb8f4 8effea',
  aegis:'46181c 8d2f28 d8622c ffae3e ffeb9a b0301f ffb52a ffe873 ffffff'
};
function paint(id,form,row,f,view='side'){
  const evo=form==='evo',wild=form===true,rico=wild||evo;
  const size=wild?112:evo?72:56,scale=size/112,buf=Buffer.alloc(size*size*4);
  const [black,dark,mid,base,light,edge,glow,hot,spark]=(evo?evoluidas:colors)[id].split(' ');
  const raw=(x,y,col)=>{
    if(x<0||y<0||x>=size||y>=size)return;
    buf.writeUInt32BE(parseInt(col,16)*256+255,(y*size+x)*4);
  };
  let ox=0,oy=0,s=1;
  const X=x=>R((56+ox+s*x)*scale),Y=y=>R((94+oy+s*y)*scale);
  function at(x,y,k,draw){const a=ox,b=oy,t=s;ox+=x*s;oy+=y*s;s*=k;draw();ox=a;oy=b;s=t}
  function box(col,x,y,w,h){
    for(let v=Y(y);v<max(Y(y)+1,Y(y+h));v++)
      for(let u=X(x);u<max(X(x)+1,X(x+w));u++)raw(u,v,col);
  }
  function oval(col,x,y,w,h=w){
    const rx=max(.6,w*s*scale),ry=max(.6,h*s*scale),cx=X(x),cy=Y(y);
    for(let dy=-Math.floor(ry);dy<=ry;dy++){
      const span=R(rx*Math.sqrt(max(0,1-dy*dy/(ry*ry))));
      for(let i=-span;i<=span;i++)raw(cx+i,cy+dy,col);
    }
  }
  function stroke(col,width,...p){
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y,n=max(1,Math.ceil(hypot(dx,dy)*s*scale*1.4));
      for(let j=0;j<=n;j++)oval(col,x+dx*j/n,y+dy*j/n,width/2);
    }
  }
  function poly(col,...p){
    const a=[],b=[];
    for(let i=0;i<p.length;i+=2){a.push(X(p[i]));b.push(Y(p[i+1]))}
    for(let y=min(...b);y<=max(...b);y++){
      const xs=[];
      for(let i=0,j=a.length-1;i<a.length;j=i++)
        if((b[i]>y)!==(b[j]>y))xs.push(a[i]+(a[j]-a[i])*(y-b[i])/(b[j]-b[i]));
      xs.sort((x,y)=>x-y);
      for(let k=1;k<xs.length;k+=2)for(let x=R(xs[k-1]);x<=R(xs[k]);x++)raw(x,y,col);
    }
  }
  function jewel(x,y,r,color=spark){
    poly(ink,x,y-r-2,x+r+1,y,x,y+r+2,x-r-1,y);
    poly(edge,x,y-r,x+r,y,x,y+r,x-r,y);
    poly(color,x,y-r,x+r-1,y,x,y+r-1,x-r,y);
    box(white,x-1,y-2,2,2);
  }
  const t=f*tau/8,walk=row===1,attack=row>=2&&row<=4,leap=row===2,roar=row===3;
  const strike=attack?[0,0,0,.38,1,.83,.32,0][f]:0;
  const prep=attack?[0,.48,1,.6,0,0,0,0][f]:0;
  const hit=row===5?[0,1,.94,.68,.29,.14,0,0][f]:0;
  const bow=row===6?[0,.05,.18,.38,.72,.91,1,1][f]:0;
  const breath=walk?A(sin(t))*3:sin(t)*1.35;
  const shift=leap?7*strike-4*prep:roar?2*strike-3*prep:row===4?-4*strike:0;
  const headY=6*prep-(roar?14:row===4?11:3)*strike+8*bow+4*hit;
  const ground=4*bow+3*prep-2*strike;
  const front=view==='south',back=view==='north',vertical=front||back;
  const open=attack?strike:0;
  const blink=(row===0&&f===6)||hit>.6||bow>.7;
  function flame(x,y,h,w,seed=0){
    const d=sin(t+seed)*w*.58;
    for(const [k,col] of [[1,edge],[.77,glow],[.49,hot],[.26,spark]]){
      const r=k*w,H=k*h;
      poly(col,x-r,y,x-r*.93,y-H*.31,x-r*1.34+d,y-H*.73,x-r*.42,y-H*.54,
        x+d,y-H,x+r*.62,y-H*.45,x+r*1.24+d*.6,y-H*.63,x+r,y-H*.12,x,y+r*.34);
    }
  }
  function crystal(x,y,dx,dy,r){
    const a=Math.atan2(dy,dx),u=cos(a+PI/2)*r,v=sin(a+PI/2)*r;
    poly(edge,x-u,y-v,x+dx,y+dy,x+u,y+v,x-dx*.16,y-dy*.16);
    poly(glow,x,y,x+dx,y+dy,x+u,y+v);
    poly(light,x,y,x+dx,y+dy,x+u*.42,y+v*.42);
  }
  function halo(x,y,r){
    for(let i=0;i<32;i++){
      const a=i*PI/16+t*.025,l=i%4===0?8:3;
      stroke(i%4?edge:hot,1,x+cos(a)*r,y+sin(a)*r,x+cos(a)*(r+l),y+sin(a)*(r+l));
      stroke(glow,1,x+cos(a)*r,y+sin(a)*r,x+cos(a+.16)*r,y+sin(a+.16)*r);
    }
  }
  function mane(x,y,r){
    for(let i=0;i<16;i++){
      const a=tau*i/16,dd=(i%2?1:.86)+.05*sin(t+i)+.12*strike;
      const point=(angle,len)=>[x+cos(angle)*r*len,y+sin(angle)*r*len];
      poly(ink,...point(a-.34,.77),...point(a,1.29*dd),...point(a+.32,.8),x,y);
      poly(i%2?mid:dark,...point(a-.31,.73),...point(a,1.22*dd),...point(a+.31,.76),x,y);
      poly(i%2?base:glow,...point(a-.26,.68),...point(a,1.16*dd),...point(a+.05,.79),x,y);
      if(rico)stroke(hot,1,...point(a-.15,.75),...point(a,1.07*dd));
    }
    oval(dark,x,y,r*.85,r*.9);
  }
  function face(far=false){
    const lion=id==='aegis',cat=id==='umbra',ice=id==='aurora',hell=id==='ignis';
    const jaw=open*(cat?4:7),mask=hell?black:ice?light:lion?base:dark;
    const eye=hell?'ffac24':ice?'5ffaff':lion?'57f9ff':spark;

    if(lion)mane(0,0,rico?23:20);
    if(hell)for(let i=-2;i<3;i++)flame(i*5,-9,15+3*sin(t+i)+5*open,5,i);
    if(ice&&rico)for(let i=0;i<3;i++)crystal(-7+i*7,-10,(i-1)*8,-16-5*(i===1),5);
    for(const v of [-1,1]){
      if(lion){oval(ink,11*v,-9,5);oval(base,11*v,-9,4);oval(dark,11*v,-9,3)}
      else{
        const z=-20-(ice?5:cat?3:0)+prep*5+2*sin(t+v);
        poly(ink,v*3,-7,v*13,z-2,v*13,-4,v*7,0);
        poly(mask,v*5,-7,v*12,z,v*11,-5,v*8,-1);
        poly(hell?glow:ice?'759aee':hot,v*7,-8,v*11,z+5,v*10,-6);
      }
      if(hell&&rico){
        stroke(ink,5,v*10,-6,v*16,-12,v*15,-18);
        stroke('b98c74',3,v*10,-7,v*16,-12,v*15,-18);
        stroke('ffe8bb',1,v*15,-14,v*15,-19);
      }
    }
    oval(ink,0,0,15,13);oval(black,0,0,14,12);
    oval(mask,0,-2,13,11);
    poly(hell?mid:ice?white:base,-12,-4,-7,-12,3,-13,10,-10,2,-10,-3,-6);
    if(back){
      for(let i=-1;i<=1;i++)poly(mid,i*7-6,1,i*7+5,-3,i*7+2,10);
      return;
    }
    for(const v of [-1,1]){
      poly(ink,12*v,-2,18*v,4,13*v,4,16*v,10,6*v,9);
      poly(ice?base:hell?mid:lion?hot:base,10*v,-2,16*v,3,11*v,3,14*v,8,6*v,6);
    }
    const skew=front?0:4;
    for(const v of [-1,1]){
      const x=skew+v*(front?7:6),w=v===1&&!front?3:5;
      const Y=wild?-1:0;
      oval(ink,x,Y,w,4);
      if(!blink){
        oval(eye,x,Y+1,w-1,wild?2:3);
        if(!far)box(ink,x+(front?-v:1),Y,1,3);
        box(white,x-1,Y,2,1);
      }else stroke(light,1,x-w+1,Y+1,x+w-1,Y);
      if(rico||attack)stroke(ink,2,x-v*w,Y-1,x+v*(w+1),Y-5);
      stroke(cat?glow:hell?hot:ice?mid:light,1,x-v*w,Y-3,x+v*w,Y-6);
    }
    const snout=front?0:cat?6:9;
    const muzzle=ice?white:lion?'fff2b5':cat?'9970d1':'c46241';
    oval(ink,snout,8+jaw*.55,8,5+jaw*.5);
    if(jaw>1)oval(hell?hot:'e35575',snout,11+jaw*.58,4,1+jaw*.18);
    for(const m of [-1,1])if(jaw>0||wild||evo&&hell)poly(white,snout+m*6,7,snout+m*3,7,snout+m*5,11+jaw*.5);
    oval(muzzle,snout-3,6,5,3);oval(muzzle,snout+3,6,5,3);
    oval(ink,snout+(front?0:1),4,4,2);
    box(white,snout,3,2,1);
    if(cat||lion)for(const i of [0,3])stroke(light,1,snout-5,6+i,snout-15,4+i*2);
    if(lion&&rico){
      poly(ink,-15,-10,-16,-21,-7,-15,0,-23,8,-15,16,-20,15,-10,0,-4);
      poly(glow,-14,-11,-14,-18,-6,-13,0,-21,7,-13,14,-18,13,-11,0,-6);
      stroke(spark,1,-12,-12,0,-8,12,-12);jewel(0,-12,4,'87ffff');
    }else if(cat){
      oval(hot,skew,-8,4);oval(mask,skew+1,-10,3);
      if(rico)jewel(skew,-7,2,spark);
    }else if(ice)jewel(skew,-8,3,'50f7ff');
    else if(hell)poly(glow,skew-3,-12,skew+3,-12,skew,-5);
  }

  function limb(x,y,leg,far){
    const stride=walk?t+(leg?0:PI)+(far?PI:0):0;
    const rise=walk?max(0,sin(stride))*10:0;
    const offset=(walk?cos(stride)*9:0)+(far?-5:2)+(leg?strike*11:-prep*4);
    const toeX=x+(vertical?0:offset),toeY=-3-rise-(leap&&leg?strike*(far?5:14):0)-(far?3:0);
    const knee=vertical?x+(x<0?-2:2):x+(leg?-2:7)+offset*.32,hock=vertical?toeX:leg?toeX-1:toeX-6;
    const upper=y+(toeY-y)*.42,ankle=y+(toeY-y)*.73;
    const bones=[x,y,knee,upper,hock,ankle,toeX,toeY];
    stroke(ink,11,...bones);stroke(far?black:dark,9,...bones);
    oval(far?black:mid,x+1,y+1,7,9);
    if(!far){
      stroke(base,3,x+4,y,knee+3,upper,hock+3,ankle);
      stroke(dark,3,knee-3,upper,hock-3,ankle);
      if(rico){
        stroke(ink,4,hock-4,ankle-2,hock+5,ankle);
        stroke(id==='umbra'?glow:hot,2,hock-4,ankle-3,hock+5,ankle-1);
      }
    }
    oval(ink,toeX+1,toeY,7,3);oval(far?dark:mid,toeX+1,toeY-1,6,2);
    for(let i=0;i<3;i++)box(far?mid:light,toeX+1+i*2,toeY,1,2);
  }
  // Três curvas com bases próximas e pontas independentes. A cauda do centro
  // passa por cima das outras duas quando a gata vira de costas.
  function lunarTails(x,y){
    for(const i of [-1,1,0]){
      const pulse=t+.93*i,spread=1+.11*strike;
      const tipX=vertical?i*36*spread+(i?3:6)*sin(pulse):[-46,-34,-15][i+1]+cos(pulse)*3;
      const tipY=y-(vertical?(i?26:51):[3,29,49][i+1])-4*sin(pulse)-strike*3;
      const curve=[];
      for(let j=0;j<=20;j++){
        const u=j/20,arch=sin(PI*u);
        const a=x+(tipX-x)*u+(vertical?i*14:-7+8*i)*arch+sin(pulse-u*4)*arch*3;
        const b=y+(tipY-y)*u+(vertical?7:10+i*3)*arch;
        curve.push([a,b,2.8+1.55*sin(PI*u*.91)]);
      }
      for(const [a,b,w] of curve)oval(ink,a,b,w+1.3);
      curve.forEach(([a,b,w],j)=>{
        oval(j>=16?edge:dark,a,b,w);oval(j>=16?glow:mid,a,b-1,w*.75);
        if(j>12)oval(j===14?hot:light,a,b-2,1.2);
      });
      oval(ink,tipX,tipY,6);oval(glow,tipX,tipY,5);
      oval(hot,tipX-1,tipY-1,3);oval(white,tipX-1,tipY-2,1.5);
    }
  }
  function tail(x,y,i){
    if(id==='umbra'){lunarTails(x,y);return}
    const flameTail=id==='ignis',ice=id==='aurora';
    const wag=sin(t+i*.64)*5;
    const endX=vertical?x-22:x-20+3*cos(t+i)+i*2;
    const endY=y-(ice?26-14*i:16)-wag-strike*6;
    const nodes=[];
    for(let j=0;j<=12;j++){
      const u=j/12,v=1-u;
      const a=x*v+endX*u-9*sin(PI*u)+i*3*u;
      const b=y*v+endY*u+(ice?-3:7)*sin(PI*u*1.4)+sin(t-u*4)*2.6;
      const w=ice?2+7*sin(PI*u):3.2;
      nodes.push([a,b,w]);
    }
    if(ice)nodes.reverse();
    for(const [a,b,w] of nodes)oval(ink,a,b,w+1.5);
    for(const [a,b,w] of nodes){
      oval(ice?mid:dark,a,b,w);oval(ice?light:base,a,b-w*.37,w*.71);
      if(ice)oval(w<5?glow:white,a,b-w*.44,w*.46);
    }
    if(flameTail)flame(endX,endY+4,22+open*8,8);
    else if(ice)crystal(endX,endY+3,-5,-11,4);
    else{oval(ink,endX,endY,6,8);oval(mid,endX,endY,5,7);poly(hot,endX-4,endY,endX,endY-9,endX+2,endY+5)}
  }
  function beast(){
    const ice=id==='aurora',hell=id==='ignis',cat=id==='umbra',lion=id==='aegis';
    const h=cat?-22:lion?-29:-26;
    const y=h-breath+ground,dx=vertical?0:shift-hit*5-(lion&&leap?6*strike:0);
    const rear=vertical?0:-17+dx/3,fore=vertical?0:13+dx;
    const headX=vertical?0:18+dx;
    const head=y-(cat?8:hell&&wild?16:11)-(evo?2:0)+headY;
    const renderHead=()=>at(headX,head,wild?(lion?.97:1):evo?1.1:1.19,()=>face());
    if(lion&&wild)halo(headX-3,head-1,26+2*strike);
    if(!back){
      if(ice&&rico)for(const j of [0,1,2])tail(rear,y,j);
      else tail(rear,y,0);
    }
    if(hell){
      for(let j=0;j<6;j++)flame(rear+5*j,y-6,19+4*sin(t+j),5,j*.84);
    }
    if(ice&&rico)for(let j=0;j<5;j++)crystal(rear+j*7,y-7,-10+j,-13-sin(t+j)*4,6);
    if(cat&&rico){
      for(let j=0;j<6&&!vertical;j++){
        const x=rear+6*j;
        poly(mid,x,y,x-11,y-19-4*sin(t+j),x+9,y-8);
        poly(glow,x,y-7,x-8,y-17-4*sin(t+j),x+4,y-8);
      }
    }
    if(back)renderHead();
    limb(vertical?-13:rear,y,0,true);limb(vertical?13:fore,y,1,true);
    const torsoX=vertical?0:dx*.5-2,w=vertical?15:24;
    oval(ink,torsoX,y,w+1,15);
    oval(dark,torsoX,y,w,14);
    oval(mid,torsoX,y-3,w,10);
    oval(base,torsoX-1,y-8,w*.84,5);
    stroke(light,1,torsoX-w*.65,y-11,torsoX,y-13,torsoX+w*.72,y-10);
    if(!vertical){
      for(let j=0;j<4;j++){
        const a=torsoX-10+6*j;
        poly(black,a-3,y-11,a+3,y-12,a+1,y+3);
        poly(glow,a-2,y-11,a+1,y-11,a+1,y-3);
      }
    }
    limb(vertical?-8:rear,y+1,0,false);
    limb(vertical?8:fore,y+1,1,false);
    if(wild&&!vertical){
      for(let j=0;j<4;j++){
        const a=rear+8+j*4;
        poly(dark,a,y-4,a+3,y+5,a-2,y+10);
        box(base,a-1,y+2,1,2);
      }
    }
    if(rico&&!vertical){
      const x=fore-1;
      poly(ink,x-12,y-6,x,y-11,x+9,y-5,x+7,y+5,x-4,y+10,x-9,y+3);
      poly(dark,x-10,y-5,x,y-9,x+7,y-4,x+5,y+4,x-4,y+8,x-8,y+2);
      stroke(hot,1,x-8,y+2,x-4,y+7,x+6,y+2);
      jewel(x-3,y-1,4);
    }
    if(!back){
      if(hell&&wild){
        for(const [j,x,y0] of [[0,-23,0],[1,16,7]]){
          const Y=head+y0+sin(t+j*PI)*3+4;
          stroke(black,12,fore,y-4,headX+x,Y);
          at(headX+x,Y,.69,()=>face(true));
        }
      }
      if(ice||lion||cat){
        const x=headX-2,Y=head+9;
        for(const v of [-1,1])poly(mid,x+v*16,Y-8,x+v*11,Y+9,x+v*6,Y+6,x,Y+16,x,Y);
        stroke(ink,5,x-13,Y-2,x,Y+7,x+12,Y-1);
        stroke(hot,2,x-13,Y-3,x,Y+6,x+12,Y-2);
        jewel(x,Y+7,4);
      }
      if(hell&&wild){
        for(const v of [-1,1]){
          stroke(ink,6,headX+v*13,head+6,headX,head+22);
          stroke(mid,4,headX+v*13,head+6,headX,head+22);
          stroke(glow,1,headX+v*12,head+8,headX,head+21);
          for(let j=0;j<3;j++)box(hot,headX+v*(j*3+3),head+14-j*3,2,2);
        }
        jewel(headX,head+21,4);
      }
      renderHead();
    }else tail(-3,y+6,0);
  }
  function bird(){
    const y=-33+headY*.65+5*sin(t)-5*strike,dx=vertical?0:shift-2*hit;
    if(wild)halo(dx,y-6,26);
    const flap=attack?prep*.88-strike*.84:sin(t);
    function wing(side,far){
      const arm=dx+side*(far?15:18),elbow=y-13-flap*17;
      const tip=dx+side*(41-6*max(0,flap))-dx*.72,Y=y-9-flap*32;
      poly(ink,dx,y+10,arm,elbow-3,tip,Y-2,tip-side*9,Y+17,arm,y+20);
      poly(dark,dx,y,arm,elbow,tip,Y,tip-side*8,Y+16,arm,y+18);
      for(let i=7;i>=0;i--){
        const u=i/8,xx=tip+(arm-tip)*u,yy=Y+(elbow-Y)*u;
        const end=xx+side*(9-11*u),v=yy+(16+u*15)-flap*(5-u*2);
        poly(ink,xx-side*5,yy-4,xx+side*2,yy,end,v,end-side*8,v-7);
        poly(far?mid:base,xx-side*4,yy-2,xx,yy,end-side*1,v-2,end-side*7,v-8);
        poly(far?base:hot,xx-side*4,yy+6,end-side*1,v-3,end-side*6,v-9);
      }
      stroke(ink,5,dx+5*side,y-3,arm,elbow,tip,Y);
      stroke(glow,3,dx+4*side,y-4,arm,elbow,tip,Y);
      stroke(white,1,arm,elbow-1,tip,Y-1);
      for(let i=0;i<4;i++){
        const x=arm-side*i*3,v=elbow+i*4;
        poly(mid,x-side*4,v,x+side*6,v+2,x+side*3,v+11);
        stroke(light,1,x,v,x+side*4,v+3);
      }
      if(rico)jewel(arm,elbow+2,4);
      if(evo)stroke(spark,1.6,arm-side*6,elbow+1,arm+side*2,elbow+7,arm-side*1,elbow+9,arm+side*8,elbow+16);
    }
    for(let i=-2;i<=2;i++){
      const x=dx+i*6-(vertical?0:11);
      const c=evo?(i?6:13):0; // a cauda da águia crescida desce em ponta
      poly(ink,dx-9,y+6,x,y+32+c-A(i)*2,dx+9,y+6);
      poly(mid,dx-7,y+8,x,y+30+c-A(i)*2,dx+7,y+7);
      stroke(glow,2,x,y+26+c-A(i)*2,dx,y+11);
    }
    wing(1,!vertical);wing(-1,false);
    for(const i of [-1,1]){
      const x=dx+i*7+(vertical?0:6);
      stroke(ink,6,x,y+8,x+4*strike,y+19);
      for(let j=-1;j<=1;j++)stroke('ffb23f',2,x,y+14,x+j*4+6*strike,y+20,x+j*4+6*strike,y+23);
    }
    oval(ink,dx,y,14,17);oval(dark,dx,y,13,16);
    for(let i=0;i<3;i++){
      const w=12-i*2;
      poly([mid,base,light][i],dx-w,y-5-i*4,dx,y+15-i*4,dx+w,y-5-i*4);
    }
    if(!back)jewel(dx,y+8,5,'fff368');
    const hx=dx+(vertical?0:7),hy=y-12+headY*.4;
    at(hx,hy,wild?1:evo?1.08:1.17,()=>{
      if(evo)for(const v of [-1,0,1])crystal(v*4,-9,v*7,-20+9*strike+A(v)*3,4);
      for(const v of [-1,1])crystal(v*7,-6,v*(evo?16:11),-12-5*strike,5);
      oval(ink,0,0,14,13);oval(base,0,0,13,12);
      oval(light,0,-2,13,10);
      if(back)return;
      poly(white,-13,-3,-16,-10,0,-5,16,-10,10,-2,2,1);
      for(const v of [-1,1]){
        const x=v*6+(vertical?0:3);
        poly(black,x-v*5,-1,x+v*8,-5,x+v*3,6,x-v*4,5);
        if(!blink)box(hot,x-2,1,4,3);
      }
      const z=vertical?0:5;
      poly(ink,z-6,4,z,0,z+8,5,z+4,13+open*5,z-3,8);
      poly('ee9136',z-5,4,z,1,z+7,5,z+4,11,z+2,7);
      stroke('ffe985',1,z-3,4,z,2,z+5,5);
      if(rico)jewel(z,-8,4,'fff688');
    });
  }
  if(id==='zefiro')bird();else beast();
  // Outer ink joins independent pieces without adding a seam at the joints.
  const copy=Buffer.from(buf);
  for(let i=0;i<size*size;i++)if(!copy[i*4+3]&&[i%size?i-1:-1,i%size!==size-1?i+1:-1,i-size,i+size].some(j=>copy[j*4+3]))
    raw(i%size,Math.floor(i/size),ink);
  return buf;
}

const raster=(buf,width,height=width)=>sharp(buf,{raw:{width,height,channels:4}});
function tiles(size,cols,rows,get){
  const out=Buffer.alloc(size*size*cols*rows*4);
  for(let row=0;row<rows;row++)for(let f=0;f<cols;f++){
    const im=get(row,f);
    for(let y=0;y<size;y++)im.copy(out,((row*size+y)*cols*size+f*size)*4,y*size*4,(y+1)*size*4);
  }
  return raster(out,size*cols,size*rows);
}
async function build(){
  const root=path.join(dir,'reforged');
  fs.mkdirSync(root,{recursive:true});
  for(const id of Object.keys(colors)){
    for(const wild of [false,true]){
      const size=wild?112:56;
      const grid=tiles(size,8,11,(r,f)=>paint(id,wild,r<7?r:(r-7)%2,f,r>=9?'north':r>=7?'south':'side'));
      await grid.png().toFile(path.join(root,id+(wild?'-wild':'')+'.png'));
    }
    const slots=tiles(112,4,3,(r,f)=>paint(id,true,r,f*2,r===0?'south':'side'));
    await slots.png().toFile(path.join(dir,'animated-v2',id+'.png'));
    const out=path.join(dir,id);
    await raster(paint(id,false,0,2,'south'),56).extract({left:8,top:10,width:40,height:40}).png().toFile(path.join(out,'icon.png'));
    for(const view of ['north','side','south']){
      const count=id==='zefiro'?9:8;
      for(let i=-1;i<count;i++){
        await raster(paint(id,false,i<0?0:1,i<0?1:i*8/count,view),56).png().toFile(path.join(out,i<0?'idle_'+view+'.png':'walk_'+view+'_'+i+'.png'));
      }
    }
  }
  await tiles(112,5,1,(_,i)=>paint(Object.keys(colors)[i],true,0,0,'south')).png().toFile(path.join(dir,'pet-bosses-sheet.png'));
}
module.exports={paint,ids:Object.keys(colors)};
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1});
module.exports={paint,tiles,ids:Object.keys(colors)};
