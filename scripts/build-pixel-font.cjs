// Gera assets/fonts/vigil-pixel.ttf: fonte em pixel art feita para o jogo,
// com acentos do português. Cada glifo é desenhado numa grade; o contorno
// de cada bloco de pixels vira um contorno TrueType (sem curvas).
//
// Grade: 1 pixel = 100 unidades, em = 800 (8 px). Maiúsculas têm 7 px,
// minúsculas 5 px, descendentes 2 px e acentos de maiúscula sobem até 10 px.
// Para ficar nítida, use font-size em múltiplos de 8 px.
//
//   node scripts/build-pixel-font.cjs
const fs=require('node:fs'),path=require('node:path');
const out=path.join(__dirname,'..','assets','fonts','vigil-pixel.ttf');

// Linhas a partir do topo da maiúscula (linha 2). '#' = pixel.
const G={
 A:'.###. #...# #...# ##### #...# #...# #...#',B:'####. #...# #...# ####. #...# #...# ####.',
 C:'.###. #...# #.... #.... #.... #...# .###.',D:'####. #...# #...# #...# #...# #...# ####.',
 E:'##### #.... #.... ####. #.... #.... #####',F:'##### #.... #.... ####. #.... #.... #....',
 G:'.###. #...# #.... #.### #...# #...# .####',H:'#...# #...# #...# ##### #...# #...# #...#',
 I:'### .#. .#. .#. .#. .#. ###',J:'...# ...# ...# ...# #..# #..# .##.',
 K:'#...# #..#. #.#.. ##... #.#.. #..#. #...#',L:'#.... #.... #.... #.... #.... #.... #####',
 M:'#...# ##.## #.#.# #.#.# #...# #...# #...#',N:'#...# ##..# #.#.# #..## #...# #...# #...#',
 O:'.###. #...# #...# #...# #...# #...# .###.',P:'####. #...# #...# ####. #.... #.... #....',
 Q:'.###. #...# #...# #...# #.#.# #..#. .##.#',R:'####. #...# #...# ####. #.#.. #..#. #...#',
 S:'.###. #...# #.... .###. ....# #...# .###.',T:'##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
 U:'#...# #...# #...# #...# #...# #...# .###.',V:'#...# #...# #...# #...# .#.#. .#.#. ..#..',
 W:'#...# #...# #...# #.#.# #.#.# ##.## #...#',X:'#...# #...# .#.#. ..#.. .#.#. #...# #...#',
 Y:'#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..',Z:'##### ....# ...#. ..#.. .#... #.... #####',
 a:'..... ..... .###. ....# .#### #...# .####',b:'#.... #.... ####. #...# #...# #...# ####.',
 c:'.... .... .### #... #... #... .###',d:'....# ....# .#### #...# #...# #...# .####',
 e:'..... ..... .###. #...# ##### #.... .###.',f:'..## .#.. #### .#.. .#.. .#.. .#..',
 g:'..... ..... .#### #...# #...# #...# .#### ....# .###.',h:'#.... #.... ####. #...# #...# #...# #...#',
 i:'# . # # # # #',j:'..# ... ..# ..# ..# ..# ..# #.# .#.',
 k:'#... #... #..# #.#. ##.. #.#. #..#',l:'# # # # # # #',
 m:'..... ..... ##.#. #.#.# #.#.# #.#.# #.#.#',n:'..... ..... ####. #...# #...# #...# #...#',
 o:'..... ..... .###. #...# #...# #...# .###.',p:'..... ..... ####. #...# #...# #...# ####. #.... #....',
 q:'..... ..... .#### #...# #...# #...# .#### ....# ....#',r:'.... .... #.## ##.. #... #... #...',
 s:'..... ..... .#### #.... .###. ....# ####.',t:'.#.. .#.. #### .#.. .#.. .#.. ..##',
 u:'..... ..... #...# #...# #...# #...# .####',v:'..... ..... #...# #...# #...# .#.#. ..#..',
 w:'..... ..... #...# #...# #.#.# #.#.# .#.#.',x:'..... ..... #...# .#.#. ..#.. .#.#. #...#',
 y:'..... ..... #...# #...# #...# #...# .#### ....# .###.',z:'..... ..... ##### ...#. ..#.. .#... #####',
 0:'.###. #...# #..## #.#.# ##..# #...# .###.',1:'..#.. .##.. ..#.. ..#.. ..#.. ..#.. .###.',
 2:'.###. #...# ....# ...#. ..#.. .#... #####',3:'.###. #...# ....# ..##. ....# #...# .###.',
 4:'...#. ..##. .#.#. #..#. ##### ...#. ...#.',5:'##### #.... ####. ....# ....# #...# .###.',
 6:'..##. .#... #.... ####. #...# #...# .###.',7:'##### ....# ...#. ..#.. ..#.. ..#.. ..#..',
 8:'.###. #...# #...# .###. #...# #...# .###.',9:'.###. #...# #...# .#### ....# ...#. .##..',
 '.':'. . . . . . #',',':'.. .. .. .. .. .# .# #.',':':'. . . # . . #',';':'.. .. .. .# .. .# .# #.',
 '!':'# # # # # . #','?':'.###. #...# ....# ...#. ..#.. ..... ..#..',
 '-':'.... .... .... #### .... .... ....','+':'..... ..#.. ..#.. ##### ..#.. ..#.. .....',
 '=':'.... .... #### .... #### .... ....','/':'....# ....# ...#. ..#.. .#... #.... #....',
 '\\':'#.... #.... .#... ..#.. ...#. ....# ....#','%':'##..# ##..# ...#. ..#.. .#... #..## #..##',
 '(':'.# #. #. #. #. #. .#',')':'#. .# .# .# .# .# #.','[':'## #. #. #. #. #. ##',']':'## .# .# .# .# .# ##',
 '{':'..# .#. .#. #.. .#. .#. ..#','}':'#.. .#. .#. ..# .#. .#. #..',
 "'":'# # . . . . .','"':'#.# #.# ... ... ... ... ...','`':'#. .# .. .. .. .. ..','^':'.#. #.# ... ... ... ... ...',
 '#':'..... .#.#. ##### .#.#. ##### .#.#. .....','&':'.##.. #..#. #.#.. .#... #.#.# #..#. .##.#',
 '*':'..... #.#.# .###. ##### .###. #.#.# .....','_':'..... ..... ..... ..... ..... ..... ..... #####',
 '<':'... ..# .#. #.. .#. ..# ...','>':'... #.. .#. ..# .#. #.. ...','|':'# # # # # # # # #',
 '~':'..... ..... .##.# #..#. ..... ..... .....','@':'.###. #...# #.### #.#.# #.### #.... .###.',
 '$':'..#.. .#### #.#.. .###. ..#.# ####. ..#..',
 '·':'. . . # . . .','×':'..... #...# .#.#. ..#.. .#.#. #...# .....','°':'.#. #.# .#. ... ... ... ...',
 'º':'.#. #.# .#. ### ... ... ...','ª':'.## #.# .## ### ... ... ...',
 '–':'..... ..... ..... ##### ..... ..... .....','—':'....... ....... ....... ####### ....... ....... .......',
 '…':'..... ..... ..... ..... ..... ..... #.#.#','‘':'.# #. .. .. .. .. ..','’':'.# #. .. .. .. .. ..',
 '“':'.#.# #.#. .... .... .... .... ....','”':'.#.# #.#. .... .... .... .... ....',
 '«':'.... .... .#.# #.#. .#.# .... ....','»':'.... .... #.#. .#.# #.#. .... ....',
 '‹':'... ... .#. #.. .#. ... ...','›':'... ... #.. .#. #.. ... ...','−':'..... ..... ..... ##### ..... ..... .....',
 '◆':'..... ..#.. .###. ##### .###. ..#.. .....','◇':'..... ..#.. .#.#. #...# .#.#. ..#.. .....','◈':'..... ..#.. .#.#. #.#.# .#.#. ..#.. .....','✧':'..... ..#.. ..#.. ##.## ..#.. ..#.. .....',
 '→':'..... ..#.. ...#. ##### ...#. ..#.. .....','←':'..... ..#.. .#... ##### .#... ..#.. .....',
 '↑':'..#.. .###. #.#.# ..#.. ..#.. ..#.. .....','↓':'..... ..#.. ..#.. ..#.. #.#.# .###. ..#..',
 '♥':'..... .#.#. ##### ##### .###. ..#.. .....','★':'..#.. ..#.. ##### .###. .###. ##.## #...#',
 '✦':'..... ..#.. .###. ##### .###. ..#.. .....','☠':'.###. #####  #.#.# ##### .###. .#.#. .....',
 '•':'... ... .#. ### .#. ... ...','✓':'..... ....# ...#. #.#.. .#... ..... .....','✕':'..... #...# .#.#. ..#.. .#.#. #...# .....',
};
G['☠']='.###. ##### #.#.# ##### .###. .#.#. .....';
// Acentos: duas linhas, centradas sobre a letra.
const MARK={acute:['...#.','..#..'],grave:['.#...','..#..'],circ:['..#..','.#.#.'],tilde:['.##.#','#..#.'],diaer:['.....','.#.#.']};
const MARK3={acute:['..#','.#.'],grave:['#..','.#.'],circ:['.#.','#.#'],tilde:['##.','..#'],diaer:['...','#.#']};
const ACC={'À':['A','grave'],'Á':['A','acute'],'Â':['A','circ'],'Ã':['A','tilde'],'Ä':['A','diaer'],
 'È':['E','grave'],'É':['E','acute'],'Ê':['E','circ'],'Ë':['E','diaer'],'Ì':['I','grave'],'Í':['I','acute'],'Î':['I','circ'],'Ï':['I','diaer'],
 'Ò':['O','grave'],'Ó':['O','acute'],'Ô':['O','circ'],'Õ':['O','tilde'],'Ö':['O','diaer'],'Ù':['U','grave'],'Ú':['U','acute'],'Û':['U','circ'],'Ü':['U','diaer'],
 'Ñ':['N','tilde'],'à':['a','grave'],'á':['a','acute'],'â':['a','circ'],'ã':['a','tilde'],'ä':['a','diaer'],
 'è':['e','grave'],'é':['e','acute'],'ê':['e','circ'],'ë':['e','diaer'],'ò':['o','grave'],'ó':['o','acute'],'ô':['o','circ'],'õ':['o','tilde'],'ö':['o','diaer'],
 'ù':['u','grave'],'ú':['u','acute'],'û':['u','circ'],'ü':['u','diaer'],'ñ':['n','tilde']};

// Cada glifo vira {w, px:Set("x,y")} com y = linha (−1 a 10); a base fica entre as linhas 8 e 9.
const glyphs={};
function parse(src,top=2){const rows=src.trim().split(/\s+/);const w=Math.max(...rows.map(r=>r.length));const px=new Set();
 rows.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='#')px.add(x+','+(y+top))}));return {w,px}}
for(const [ch,src] of Object.entries(G))glyphs[ch]=parse(src);
for(const [ch,[base,mark]] of Object.entries(ACC)){
 const b=glyphs[base],px=new Set(b.px),upper=base===base.toUpperCase(),m=(b.w===3?MARK3:MARK)[mark];
 const off=Math.floor((b.w-m[0].length)/2),top=upper?-1:1;
 m.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='#')px.add((x+off)+','+(y+top))}));
 glyphs[ch]={w:b.w,px};
}
// i acentuado usa a haste sem pingo.
const stem=(rows,w)=>{const g=parse(rows,1);g.w=w;return g};
glyphs['í']=stem('.# #. .. #. #. #. #. #.',2);glyphs['ì']=stem('#. .# .. .# .# .# .# .#',2);
glyphs['î']=stem('.#. #.# ... .#. .#. .#. .#. .#.',3);glyphs['ï']=stem('... #.# ... .#. .#. .#. .#. .#.',3);
{const c=glyphs.C,px=new Set(c.px);px.add('2,9');px.add('1,10');px.add('2,10');glyphs['Ç']={w:5,px}}
{const c=glyphs.c,px=new Set(c.px);px.add('2,9');px.add('1,10');px.add('2,10');glyphs['ç']={w:4,px}}
glyphs[' ']={w:3,px:new Set()};glyphs[' ']=glyphs[' '];

/* ── contornos: arestas de cada pixel, sem as internas, encadeadas ── */
const U=100,BASE=9; // linha r ocupa y de (8-r)*U a (9-r)*U
function contours(px){
 const edges=new Map(),key=(a,b)=>a+'|'+b;
 const add=(x0,y0,x1,y1)=>{const k=key(x1+','+y1,x0+','+y0);if(edges.has(k)){edges.delete(k);return}edges.set(key(x0+','+y0,x1+','+y1),[x0,y0,x1,y1])};
 for(const p of px){const [c,r]=p.split(',').map(Number);const x0=c*U,x1=(c+1)*U,y0=(8-r)*U,y1=(9-r)*U;
  // sentido horário com y para cima: sobe pela esquerda, vai pela de cima, desce pela direita
  add(x0,y0,x0,y1);add(x0,y1,x1,y1);add(x1,y1,x1,y0);add(x1,y0,x0,y0)}
 const from=new Map();for(const e of edges.values()){const k=e[0]+','+e[1];(from.get(k)||from.set(k,[]).get(k)).push(e)}
 const used=new Set(),loops=[];
 for(const e of edges.values()){
  if(used.has(e))continue;const loop=[];let cur=e;
  while(cur&&!used.has(cur)){used.add(cur);loop.push([cur[0],cur[1]]);
   const nx=(from.get(cur[2]+','+cur[3])||[]).filter(n=>!used.has(n));
   if(nx.length>1){// vértice em diagonal: vira à direita para manter os blocos separados
    const dx=cur[2]-cur[0],dy=cur[3]-cur[1];nx.sort((a,b)=>turn(dx,dy,a)-turn(dx,dy,b))}
   cur=nx[0]}
  // tira pontos no meio de retas
  const s=loop.filter((p,i)=>{const a=loop[(i-1+loop.length)%loop.length],b=loop[(i+1)%loop.length];return !((a[0]===p[0]&&p[0]===b[0])||(a[1]===p[1]&&p[1]===b[1]))});
  loops.push(s)}
 return loops;
}
function turn(dx,dy,n){const ex=n[2]-n[0],ey=n[3]-n[1];const cross=dx*ey-dy*ex;return cross<0?0:cross===0?1:2} // direita primeiro (y para cima: cross<0 = direita)

/* ── tabelas TrueType ── */
const chars=Object.keys(glyphs).filter(c=>c.length===1).sort((a,b)=>a.codePointAt(0)-b.codePointAt(0));
const list=[{name:'.notdef',w:5,loops:contours(new Set(['0,2','1,2','2,2','3,2','0,3','3,3','0,4','3,4','0,5','3,5','0,6','3,6','0,7','3,7','0,8','1,8','2,8','3,8'])),adv:5}];
for(const ch of chars){const g=glyphs[ch];list.push({ch,loops:contours(g.px),adv:g.w+1})}
const be=n=>{const b=Buffer.alloc(n);return b};
function u16(v){const b=be(2);b.writeUInt16BE(v&0xffff);return b}function i16(v){const b=be(2);b.writeInt16BE(v);return b}
function u32(v){const b=be(4);b.writeUInt32BE(v>>>0);return b}
const cat=a=>Buffer.concat(a);
let maxPts=0,maxCont=0,xMin=0,yMin=0,xMax=0,yMax=0;
const glyf=[],loca=[0];let pos=0;
for(const g of list){
 if(!g.loops.length){g.bbox=[0,0,0,0];loca.push(pos);continue}
 const pts=g.loops.flat();const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
 const bb=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];g.bbox=bb;
 xMin=Math.min(xMin,bb[0]);yMin=Math.min(yMin,bb[1]);xMax=Math.max(xMax,bb[2]);yMax=Math.max(yMax,bb[3]);
 maxPts=Math.max(maxPts,pts.length);maxCont=Math.max(maxCont,g.loops.length);
 const parts=[i16(g.loops.length),i16(bb[0]),i16(bb[1]),i16(bb[2]),i16(bb[3])];
 let n=0;for(const l of g.loops){n+=l.length;parts.push(u16(n-1))}
 parts.push(u16(0)); // sem instruções
 parts.push(Buffer.alloc(pts.length,1)); // todos no traço
 let px=0;for(const p of pts){parts.push(i16(p[0]-px));px=p[0]}
 let py=0;for(const p of pts){parts.push(i16(p[1]-py));py=p[1]}
 let buf=cat(parts);if(buf.length%4)buf=cat([buf,Buffer.alloc(4-buf.length%4)]);
 glyf.push(buf);pos+=buf.length;loca.push(pos);
}
const tGlyf=cat(glyf),tLoca=cat(loca.map(u32));
const advMax=Math.max(...list.map(g=>g.adv*U));
const tHmtx=cat(list.flatMap(g=>[u16(g.adv*U),i16(g.bbox[0])]));
const ASC=1000,DESC=-200;
const tHhea=cat([u32(0x00010000),i16(ASC),i16(DESC),i16(0),u16(advMax),i16(0),i16(Math.min(...list.map(g=>g.adv*U-g.bbox[2]))),i16(xMax),i16(1),i16(0),i16(0),i16(0),i16(0),i16(0),i16(0),i16(0),u16(list.length)]);
const tMaxp=cat([u32(0x00010000),u16(list.length),u16(maxPts),u16(maxCont),u16(0),u16(0),u16(2),u16(0),u16(0),u16(0),u16(0),u16(0),u16(0),u16(0),u16(0)]);
const tHead=cat([u32(0x00010000),u32(0x00010000),u32(0),u32(0x5F0F3CF5),u16(0x0009),u16(800),u32(0),u32(0xE0000000),u32(0),u32(0xE0000000),i16(xMin),i16(yMin),i16(xMax),i16(yMax),u16(0),u16(8),i16(2),i16(1),i16(0)]);
const tPost=cat([u32(0x00030000),u32(0),i16(-100),i16(100),u32(0),u32(0),u32(0),u32(0),u32(0)]);
// cmap formato 4, um segmento por caractere
const cps=list.map((g,i)=>[g.ch?g.ch.codePointAt(0):-1,i]).filter(([c])=>c>=0&&c<0xffff);
const segs=[...cps.map(([c,i])=>[c,c,(i-c)&0xffff]),[0xffff,0xffff,1]];
const sc=segs.length,sr=2*2**Math.floor(Math.log2(sc));
const f4=cat([u16(4),u16(0),u16(0),u16(sc*2),u16(sr),u16(Math.log2(sr/2)),u16(sc*2-sr),...segs.map(s=>u16(s[1])),u16(0),...segs.map(s=>u16(s[0])),...segs.map(s=>u16(s[2])),...segs.map(()=>u16(0))]);
f4.writeUInt16BE(f4.length,2);
const tCmap=cat([u16(0),u16(1),u16(3),u16(1),u32(12),f4]);
const names={1:'Vigil Pixel',2:'Regular',3:'Vigil Pixel Regular 1.0',4:'Vigil Pixel',5:'Version 1.0',6:'VigilPixel-Regular'};
const strs=Object.entries(names).map(([id,s])=>[+id,Buffer.from(s,'utf16le').swap16()]);
let off=0;const recs=strs.map(([id,b])=>{const r=cat([u16(3),u16(1),u16(0x409),u16(id),u16(b.length),u16(off)]);off+=b.length;return r});
const tName=cat([u16(0),u16(strs.length),u16(6+12*strs.length),...recs,...strs.map(s=>s[1])]);
const first=cps[0][0],last=cps[cps.length-1][0];
const tOS2=cat([u16(4),i16(600),u16(400),u16(5),u16(0),i16(400),i16(400),i16(0),i16(100),i16(400),i16(400),i16(0),i16(400),i16(100),i16(300),i16(0),Buffer.alloc(10),
 u32(3),u32(0),u32(0),u32(0),Buffer.from('VGIL'),u16(0x40),u16(first),u16(Math.min(last,0xffff)),i16(ASC),i16(DESC),i16(0),u16(ASC),u16(-DESC),u32(1),u32(0),i16(500),i16(700),u16(0),u16(32),u16(1)]);
const tables={'OS/2':tOS2,cmap:tCmap,glyf:tGlyf,head:tHead,hhea:tHhea,hmtx:tHmtx,loca:tLoca,maxp:tMaxp,name:tName,post:tPost};
const tags=Object.keys(tables).sort();
const sum=b=>{const p=b.length%4?cat([b,Buffer.alloc(4-b.length%4)]):b;let s=0;for(let i=0;i<p.length;i+=4)s=(s+p.readUInt32BE(i))>>>0;return s};
const n=tags.length,es=Math.floor(Math.log2(n)),srch=16*2**es;
let dir=[u32(0x00010000),u16(n),u16(srch),u16(es),u16(n*16-srch)],body=[];let at=12+16*n;
for(const t of tags){const b=tables[t];dir.push(Buffer.from(t.padEnd(4)),u32(sum(b)),u32(at),u32(b.length));const p=b.length%4?cat([b,Buffer.alloc(4-b.length%4)]):b;body.push(p);at+=p.length}
let font=cat([...dir,...body]);
const headAt=12+16*n+tags.slice(0,tags.indexOf('head')).reduce((a,t)=>a+Math.ceil(tables[t].length/4)*4,0);
font.writeUInt32BE((0xB1B0AFBA-sum(font))>>>0,headAt+8);
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,font);
console.log('vigil-pixel.ttf',list.length,'glifos',font.length,'bytes');
