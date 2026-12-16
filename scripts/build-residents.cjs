// Pixel art em coordenadas locais. A origem horizontal é o centro do corpo.
// 8 colunas por 8 linhas, 48 x 56 px. Os pés repousam em (24,51).
const sharp=require('sharp'),path=require('node:path'),fs=require('node:fs');
const {sin,cos,PI,abs,round:R}=Math;
const roles={
  cozinha:'4d1e34 a33546 e75a42 ffab5c 5b2738 963e37 e77145 fbd69b fff6da',
  fazenda:'143644 236254 41a75a acdf61 722c37 c44a32 f08831 ffd871 fdf7bb',
  lago:'182653 214983 2686bb 64dcf2 202244 354573 5484ac e6f9ff 9bffe6',
  oficina:'30223f 654052 a45638 e08a4d 6e2a2a cb4328 ff9335 fff2ac ffd65d',
  merlin:'211944 443285 855bcc d5a9ff 3c3762 9188bb d0daf6 ffffff 72ffea',
  santuario:'163746 1c655f 38a989 9df8a0 482044 9b3763 ed6490 ffb79a fff09b'
};
const ink='100d20',brown='582943',gold='d98b36',sun='ffe079',snow='fff3df',iron='494066',steel='9eacc6';
function sprite(id,row,q){
 const [dark,mid,base,light,h0,h1,h2,h3,gem]=roles[id].split(' ');
 const out=Buffer.alloc(48*56*4);
 const side=row===1||row===4,back=row===2||row===5,move=row>=3&&row<=5,job=row===6,hi=row===7;
 const baker=id==='cozinha',sage=id==='merlin',smith=id==='oficina',farmer=id==='fazenda',keeper=id==='santuario',fish=id==='lago';
 const t=q*PI/4,beat=job?[0,-1,-2,-1,2,2,1,0][q]:0;
 const step=move?sin(t):0,bob=R((move?-abs(cos(t))*2:sin(t)*.8)+beat);
 const head=bob+(job&&q===4?1:0),j=side?3:0,D=smith?1:0;
 const dot=(x,y,c)=>{x=R(x)+24;y=R(y);if(x>=0&&x<48&&y>=0&&y<56)out.writeUInt32BE(parseInt(c,16)*256+255,4*(y*48+x))};
 function box(x,y,w,h,c){for(let i=0;i<h;i++)for(let a=0;a<w;a++)dot(x+a,y+i,c)}
 function oval(x,y,w,h,c){for(let i=-h;i<=h;i++){const a=R(w*Math.sqrt(1-i*i/((h+.22)**2)));box(x-a,y+i,2*a+1,1,c)}}
 function stroke(x,y,u,v,w,c){
   const n=Math.max(1,abs(R(x-u)),abs(R(y-v)));
   for(let i=0;i<=n;i++)box(x+(u-x)*i/n-(w>>1),y+(v-y)*i/n-(w>>1),w,w,c);
 }
 function jewel(x,y,col){oval(x,y,3,4,ink);oval(x,y,2,3,gold);oval(x,y,1,2,col);box(x-1,y-1,2,1,snow)}
 const sway=R(sin(t)*1.6);
 // Capa, mechas e pernas em planos separados.
 if(keeper||sage||fish){
   for(let y=28;y<47;y++){
     const width=6+((y-28)>>2),off=R(sin(t-y*.24)*(y-28)*.095)-(side?3:0);
     box(-width+off,y+bob,width*2,1,y===46?gold:dark);
     dot(width+off-1,y+bob,mid);
   }
 }
 for(const s of [-1,1]){
   const a=s*(side?2:5)+R(4*s*step),b=48-(move?R(Math.max(0,-cos(t)*s)*4):0);
   stroke(s*4,37+bob,a,b-1,6,dark);
   box(a-3,b-3,6,4,brown);box(a-3,b-3,6,1,gold);
   box(a-3+(side?1:0),b,7,3,ink);box(a-2+(side?1:0),b,5,2,iron);box(a-1,b,2,1,steel);
 }
 const y=32+bob;
 oval(0,y+2,8+2*D,9,ink);oval(0,y+2,7+2*D,8,mid);
 box(-5,y-4,10,12,base);box(-5,y-3,2,9,light);
 box(-8-D,y+3,17+D*2,3,brown);box(-8-D,y+3,17+2*D,1,gold);
 if(baker||smith||farmer){
   box(j-5,y-3,10,12,baker?h3:smith?h0:mid);
   box(j-4,y-3,8,10,baker?snow:smith?brown:base);
   box(j-3,y+3,6,1,smith?gold:dark);box(j-2,y+4,4,2,baker?'f29665':mid);
 }else jewel(j,y+3,gem);
 if(back){box(-6,y-6,13,12,mid);box(-5,y-3,2,9,base);jewel(0,y-1,gem)}
 for(const s of [-1,1]){
   const x=s*(8+2*D),swing=R(step*s*4);
   let handY=y+5+swing,handX=x+s*2;
   if(hi&&s===1){handY=y-10+R(sin(t*2)*2);handX=15+sway}
   if(job){handX=s*7;handY=y+(s>0?beat*2:-1)}
   if(sage&&s===1&&!hi){handX=13;handY=y+1}
   stroke(x,y-2,handX,handY,6,ink);stroke(x,y-2,handX,handY,4,mid);
   oval(x,y-2,4+D,4,smith?iron:dark);oval(x,y-3,3+D,3,smith?steel:base);
   box(x-2,y-5,4,1,smith?snow:light);box(handX-2,handY-3,5,2,gold);
   oval(handX,handY,2,2,brown);box(handX-1,handY-1,3,2,'f2a65e');
 }
 if(sage){
   // O manto abre na passada. Filetes de ouro emolduram a faixa central.
   for(let i=0;i<10;i++){
     const w=7+R(i*.47),a=R(i*sway*.08),v=y+4+i;
     box(a-w,v,2*w+1,1,i===9?gold:dark);
     box(a-w+2,v,w-3,1,i===8?sun:mid);box(a+2,v,w-3,1,i===8?sun:mid);
     box(a-2,v,5,1,i===9?sun:base);
     for(const s of [-1,1])dot(a+3*s,v,i<8?gold:sun);
   }
   for(const s of [-1,1]){
     box(8*s-2,y-7,5,3,gold);box(8*s-2,y-7,4,1,sun);dot(8*s,y-5,gem);
     dot(7*s,y+9,sun);dot(7*s,y+10,light);
   }
   jewel(0,y+6,gem);
 }
 // A máscara de sombra e os olhos luminosos seguem a escala dos heróis.
 const h=20+head;
 oval(0,h,11+D,10,h0);oval(0,h-1,10+D,9,h1);
 for(const s of [-1,1]){
   const x=s*9;
   stroke(x,h-3,x+s*(1+sway),h+(keeper?15:10),4,h0);
   stroke(x,h-2,x+s*(1+sway),h+(keeper?14:8),2,h2);
 }
 if(!back){
   oval(j,h+2,8,7,ink);box(j-6,h-1,13,3,'291827');
   for(const s of [-1,1]){
     if(side&&s===1)continue;
     const x=side?6:s*4;
     if(!move&&q===6&&!job)box(x-1,h+3,3,1,gem);
     else{box(x-1,h+1,3,4,gem);box(x-1,h+1,2,2,snow)}
     box(x-2,h-1,4,1,h2);
   }
   for(let i=-1;i<=1;i++)stroke(j+i*4-3,h-5,j+i*4-2,h-2-abs(i),3,h2);
   if(sage||smith){
     for(let i=-6;i<=6;i++){
       const H=(sage?14:8)-abs(i)-(sage&&abs(i)===2?2:0);
       box(j+i,h+6,1,H,h1);box(j+i,h+6,1,H-(i%3===0?1:3),h2);
       if(sage&&i%3===0)box(j+i,h+8,1,H-6,h3);
     }
     for(const s of [-1,1])stroke(j+s*2,h+5,j+s*7,h+7,2,h3);
   }else{
     box(j-6,h+7,13,3,mid);box(j-5,h+7,10,1,light);box(j-2,h+8,3,2,gold);
   }
 }else{
   for(let i=-8;i<=8;i+=4)stroke(i,h-3,i+1,h+7+R(cos(i)*2),2,h2);
 }
 if(farmer){
   oval(0,h-8,11,6,gold);box(-9,h-11,19,5,'efb64c');box(-7,h-12,13,1,sun);
   box(-10,h-7,21,3,mid);oval(0,h-4,16,2,'9d5128');box(-15,h-5,31,2,sun);
   oval(-8,h-8,3,3,'ed4550');box(-9,h-9,3,3,snow);dot(-8,h-8,gold);
   stroke(-10,h-8,-13,h-12,2,light);
 }else if(baker){
   box(-9,h-10,19,7,h3);box(-9,h-6,19,3,mid);box(-8,h-6,15,1,base);
   for(let i=-1;i<=1;i++){oval(i*6,h-11-2*(i===0),5,5,'df995d');oval(i*6,h-12-2*(i===0),5,4,snow)}
   box(-4,h-15,4,6,'ffe2ae');
 }else if(fish){
   oval(0,h-7,10,7,mid);oval(-1,h-8,9,5,base);
   for(let i=-6;i<=6;i+=4)box(i,h-11,1,5,light);
   box(-11,h-7,22,4,dark);box(-10,h-7,20,2,h3);
   box(-1,h-15,5,3,gem);jewel(side?7:0,h-5,light);
 }else if(smith){
   oval(0,h-8,11,6,h1);
   for(let i=-2;i<3;i++)stroke(i*4,h-10,i*4-2,h-13-abs(i%2),3,h2);
   box(-11,h-7,23,4,brown);
   for(const s of [-1,1]){oval(j+s*5,h-6,5,4,iron);oval(j+s*5,h-6,4,3,gold);oval(j+s*5,h-6,3,2,'aa3928');box(j+s*5-2,h-7,4,1,sun)}
 }else if(keeper){
   for(const s of [-1,1]){
     for(let n=0;n<9;n++){
       box(s*(10-R(n*.36))-R(n*.34),h-16+n,1+R(n*.72),1,h1);
       if(n>2)box(s*(10-R(n*.36))-1,h-15+n,2,1,h3);
     }
     oval(s*8,h-7,4,4,h2);
   }
   box(-9,h-6,18,2,gold);jewel(j,h-5,light);
 }else{
   for(let i=0;i<15;i++){
     const w=R(i*.76)+1;
     box(-w,h-18+i,2*w+1,1,dark);box(-w+1,h-18+i,Math.max(1,w),1,base);
     if(w>3)box(-w+2,h-18+i,2,1,light);
     if(i===6||i===8)dot(2,h-18+i,sun);
   }
      box(-11,h-7,23,3,gold);oval(0,h-4,15,2,dark);box(-15,h-5,31,1,base);box(-12,h-4,25,1,light);jewel(side?5:0,h-6,gem);
 }
 // Ferramentas com arcos independentes do movimento do tronco.
 if(!back&&!hi){
   const a=job?sin(t-PI*.5):0;
   if(sage){
     const k=job?R(-a*4):sway;
     stroke(14,47+k,16,19+k,2,gold);oval(16,18+k,4,4,gold);jewel(16,17+k,gem);
     dot(16,10+k,gem);box(14,13+k,2,2,snow);
     if(job){
       const b=34+R(cos(t)*2);
       for(const s of [-1,1]){
         stroke(-12,b,-12+s*6,b-2,6,brown);
         stroke(-12,b-1,-12+s*6,b-3,4,'f5dfa5');
         stroke(-12+s,b-1,-12+s*5,b-2,1,'955d61');
       }
       for(let j=0;j<3;j++)dot(-12+R(sin(t+j*2)*5),b-6-((q+j*3)%8),gem);
     }
   }else if(baker){
     oval(1,y+5,9,4,ink);box(-7,y+4,16,3,iron);box(-6,y+4,13,1,sun);
     stroke(5,y+4,11+R(5*a),y-5,2,gold);oval(11+R(5*a),y-6,2,2,sun);
   }else if(smith){
     const x=job?R(11-9*a):14,v=job?R(y-5+10*a):y-2;
     stroke(9,y+5,x,v,3,brown);stroke(9,y+5,x,v,1,gold);
     box(x-3,v-3,7,6,ink);box(x-2,v-2,5,4,steel);box(x-2,v-2,5,1,snow);
     if(job&&q===4)for(const i of [-4,0,4])box(i,y+1-abs(i),1,3,sun);
   }else if(farmer){
     oval(2,y+3,8,5,gold);box(-5,y+2,14,2,'ae542d');
     for(let i=-1;i<=1;i++){oval(i*4+1,y-1+i,2,2,i?'ef5937':'ffdb6c');box(i*4,y-4+i,2,2,light)}
   }else if(keeper){
     oval(2,y+3,6,5,dark);box(-3,y+2,10,3,light);
     for(const i of [-1,1])oval(2+i*3,y,2,2,gem);
   }else{
     stroke(9,y+6,17,y-13+R(a*6),2,gold);stroke(17,y-13+R(a*6),20,y+4,1,steel);
     box(19,y+3,3,4,'ff684e');box(19,y+3,3,1,snow);
   }
 }
 const original=Buffer.from(out);
 for(let i=0;i<48*56;i++)if(!original[4*i+3]&&[i-48,i+48,i%48?i-1:-1,i%48!==47?i+1:-1].some(j=>original[j*4+3]))dot(i%48-24,Math.floor(i/48),ink);
 return out;
}
async function build(){
 const dir=path.resolve(__dirname,'../assets/camp/residents');
 fs.mkdirSync(dir,{recursive:true});
 for(const id of Object.keys(roles)){
   const data=Buffer.alloc(384*448*4);
   for(let r=0;r<8;r++)for(let f=0;f<8;f++){
     const im=sprite(id,r,f);
     for(let y=0;y<56;y++)im.copy(data,4*((r*56+y)*384+f*48),192*y,192*(y+1));
   }
   await sharp(data,{raw:{width:384,height:448,channels:4}}).png().toFile(path.join(dir,id+'.png'));
 }
}
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1});
module.exports={sprite,roles};
