/* Lê um PNG simples (paleta, RGB ou RGBA, 8 bits ou menos) para uma Tela do escultor. */
const fs=require('node:fs'),zlib=require('node:zlib'),{Tela}=require('./escultor.cjs');
module.exports=function lePng(arquivo){
 const b=fs.readFileSync(arquivo),id=[];let p=8,w=0,h=0,bd=8,ct=6,pl=null,tr=null;
 while(p<b.length){
  const n=b.readUInt32BE(p),t=b.toString('latin1',p+4,p+8),d=b.subarray(p+8,p+8+n);p+=12+n;
  if(t==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);bd=d[8];ct=d[9]}else if(t==='PLTE')pl=d;else if(t==='tRNS')tr=d;else if(t==='IDAT')id.push(d);
 }
 const cru=zlib.inflateSync(Buffer.concat(id)),ch={0:1,2:3,3:1,4:2,6:4}[ct],bpp=Math.max(1,ch*bd/8),st=Math.ceil(w*ch*bd/8),q=new Tela(w,h);
 let ant=new Uint8Array(st),k=0;
 for(let y=0;y<h;y++){
  const f=cru[k++],l=new Uint8Array(cru.subarray(k,k+st));k+=st;
  for(let i=0;i<st;i++){
   const a=i>=bpp?l[i-bpp]:0,u=ant[i],c=i>=bpp?ant[i-bpp]:0;let v=0;
   if(f===1)v=a;else if(f===2)v=u;else if(f===3)v=(a+u)>>1;else if(f===4){const z=a+u-c,x=Math.abs(z-a),e=Math.abs(z-u),g=Math.abs(z-c);v=x<=e&&x<=g?a:e<=g?u:c}
   l[i]+=v;
  }
  ant=l;
  for(let x=0;x<w;x++){
   const o=(y*w+x)*4;
   if(ct===3){const i=bd===8?l[x]:l[x*bd>>3]>>(8-bd-(x*bd&7))&((1<<bd)-1);q.d.set([pl[i*3],pl[i*3+1],pl[i*3+2],tr&&i<tr.length?tr[i]:255],o)}
   else if(ct===6)q.d.set(l.subarray(x*4,x*4+4),o);
   else if(ct===2)q.d.set([l[x*3],l[x*3+1],l[x*3+2],255],o);
   else throw new Error('PNG sem suporte: '+arquivo);
  }
 }
 return q;
};
