/* Gera assets/weapons/<id>.png (320×320) a partir das armas em pixel art de
   src/ui/vigil-weapons.js, para o PNG de reserva ter o mesmo desenho da tela.
   Cada pixel da arte 24×24 vira um bloco de 13×13 (312 px), com 4 px de folga.
   Uso: node scripts/build-weapon-icons.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib');

const root=path.resolve(__dirname,'..');
const box={console};box.globalThis=box;box.window=box;
vm.createContext(box);
for(const f of ['src/ui/vigil-icons.js','src/ui/vigil-weapons.js'])
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),box,{filename:f});
const V=box.VigilIcons;
if(!V||!V.weapons||!V.weapons.length)throw new Error('VigilIcons.weapons não carregou');

const SIZE=320,K=13,PAD=4;
function rgba(c,a=255){
  let h=String(c).replace('#','');
  if(h.length===3)h=h.split('').map(x=>x+x).join('');
  const n=parseInt(h.slice(0,6),16);
  return [n>>16&255,n>>8&255,n&255,h.length===8?parseInt(h.slice(6),16):a];
}
const CRC=new Int32Array(256).map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c});
function crc(buf){let c=-1;for(const b of buf)c=CRC[(c^b)&255]^(c>>>8);return (c^-1)>>>0}
function chunk(type,data){
  const len=Buffer.alloc(4);len.writeUInt32BE(data.length);
  const td=Buffer.concat([Buffer.from(type),data]);
  const c=Buffer.alloc(4);c.writeUInt32BE(crc(td));
  return Buffer.concat([len,td,c]);
}
function png(pix){
  const raw=Buffer.alloc((SIZE*4+1)*SIZE);
  for(let y=0;y<SIZE;y++){raw[y*(SIZE*4+1)]=0;pix.copy(raw,y*(SIZE*4+1)+1,y*SIZE*4,(y+1)*SIZE*4)}
  const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(SIZE,0);ihdr.writeUInt32BE(SIZE,4);ihdr[8]=8;ihdr[9]=6;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);
}

const out=path.join(root,'assets','weapons');
let n=0;
for(const id of V.weapons){
  const g=V.grid(id);if(!g)throw new Error('sem desenho: '+id);
  const pix=Buffer.alloc(SIZE*SIZE*4);
  const put=(x,y,[r,gg,b,a])=>{
    for(let j=0;j<K;j++)for(let i=0;i<K;i++){
      const o=((PAD+y*K+j)*SIZE+PAD+x*K+i)*4;pix[o]=r;pix[o+1]=gg;pix[o+2]=b;pix[o+3]=a;
    }
  };
  for(const [x,y,c] of g.halo)put(x,y,rgba(c,77));
  for(const [x,y] of g.out)put(x,y,rgba(V.OUT));
  g.px.forEach((c,i)=>{if(c)put(i%V.N,(i/V.N)|0,rgba(c))});
  fs.writeFileSync(path.join(out,id+'.png'),png(pix));n++;
}
console.log(n+' ícones de arma gravados em assets/weapons');
