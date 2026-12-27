/* Desenha a tela de abertura (lua, mago na ponte e o título do menu) e guarda dentro de src/ui/abertura.css.
   Uso: node scripts/build-abertura.cjs [conferência.png] */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {Tela,TRAMA,folha}=require('./lib/escultor.cjs'),{round:R,floor:F,hypot,sin,abs,min,max}=Math;
const RAIZ=path.join(__dirname,'..'),W=144,H=96,t=new Tela(W,H),LX=72,LY=26;
let n=74089;const r=()=>(n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
// Estrelas e o clarão da lua, em pontinhos.
for(let i=0;i<46;i++)t.ponto(F(r()*W),F(r()*54),['#2a4766','#4a7694','#a3d6ff'][F(r()*3)]);
for(let y=0;y<56;y++)for(let x=0;x<W;x++){const d=hypot(x-LX,y-LY),k=(1-(d-21)/24)*min(1,(y+1)/12)*min(1,(56-y)/10);if(d<21||k<=0)continue;if(TRAMA[(y&3)*4+(x&3)]+.5<k*1.05)t.ponto(x,y,k>.62?'#1f4a6e':k>.3?'#14304e':'#0d2038')}
// Lua cheia com mares e fiapos de nuvem.
for(let y=-21;y<=21;y++)for(let x=-21;x<=21;x++)if(x*x+y*y<=21*21+8)t.ponto(LX+x,LY+y,x*x+y*y>19.6**2?'#a1e7ff':'#e1ffff');
for(const [x,y,a,b] of [[-8,-7,5,3],[6,-11,4,2],[9,2,5,4],[-11,6,3,2],[-2,10,6,3],[1,-1,3,2]])for(let j=-b;j<=b;j++)for(let i=-a;i<=a;i++)if((i/a)**2+(j/b)**2<=1)t.ponto(LX+x+i,LY+y+j,'#b9e6f2');
for(const [x,y,w] of [[34,17,40],[78,32,34],[28,36,26],[92,12,24]])for(let i=0;i<w;i++){const f=sin(i/w*Math.PI);t.ponto(x+i,y,'#23486b');if(f>.45)t.ponto(x+i,y+1,'#1a3553');if(f>.75)t.ponto(x+i,y-1,'#2f5c82')}
// Ponte: parapeito com ameias que se perde na noite.
const pedra=['#060c1d','#0b1830','#152a48','#294869'];
for(let x=18;x<W-18;x++){const f=min(1,(min(x-18,W-19-x))/26),dente=(x-LX+160)%8<5?0:2;for(let y=45+dente;y<53;y++){if(TRAMA[(y&3)*4+(x&3)]+.5>f*1.3)continue;t.ponto(x,y,y===45+dente?pedra[3]:(y===49||(x+(y>49?4:0))%9===0)?pedra[0]:pedra[1+((x*7+y)%5===0)])}}
// O mago de costas para nós, com o cajado aceso.
const mago=['......#.......','.....##.....o.','....###.....|.','....####....|.','...#####....|.','.##########.|.','...#####....|.','...#####...#|.','..########## .','..#######...|.','..#######...|.','.########...|.','.#########..|.','##########..|.'];
mago.forEach((l,j)=>[...l].forEach((q,i)=>{const x=LX-7+i,y=31+j;if(q==='#')t.ponto(x,y,l[i-1]!=='#'?'#3a6288':'#070f22');else if(q==='|')t.ponto(x,y,'#0b1830');else if(q==='o'){for(const [a,b,c] of [[0,0,'#fff6d8'],[1,0,'#ffb35e'],[-1,0,'#ffb35e'],[0,-1,'#ffd08a'],[0,1,'#ffb35e']])t.ponto(x+a,y+b,c)}}));
// O título usa as mesmas letras do menu.
const fonte=fs.readFileSync(path.join(RAIZ,'src/ui/lunar.js'),'utf8'),letras=Object.fromEntries([...fonte.matchAll(/^ ([A-Z]):'([0-9a-f ]+)'/gm)].map(m=>[m[1],m[2].split(' ').map(v=>parseInt(v,16))]));
function palavra(txt,y,vao){
 const l=[...txt].map(q=>({q,rows:letras[q],w:max(...letras[q].map(v=>v.toString(2).length))}));let x=F((W-l.reduce((a,b)=>a+b.w,0)-vao*(txt.length-1))/2);
 for(const {q,rows,w} of l){for(let s=1;s>=0;s--)rows.forEach((v,k)=>{for(let j=0;j<w;j++)if(v&(1<<j))t.ponto(x+w-j-1+s,y+k+s,s?'#294869':q==='X'?'#f9c787':k<5?'#f7ffff':k<9?'#d7edfe':k<12?'#b2d9ec':'#93c4da')});x+=w+vao}
}
palavra('MAGO',59,5);palavra('XHORDAS',79,3);
const temp=path.join(os.tmpdir(),'mx-abertura-'+process.pid+'.png');t.salvar(temp);const png=fs.readFileSync(temp);fs.unlinkSync(temp);
const css=path.join(RAIZ,'src/ui/abertura.css'),antes=fs.readFileSync(css,'utf8'),depois=antes.replace(/url\("data:[^"]*"\)/,`url("data:image/png;base64,${png.toString('base64')}")`);
if(antes!==depois)fs.writeFileSync(css,depois);console.log('Abertura gravada em src/ui/abertura.css ('+png.length+' bytes).');
if(process.argv[2]){const f=new Tela(W,H);f.caixa(0,0,W,H,'#060c1d');f.colar(t,0,0);folha([f],1,6).salvar(process.argv[2])}
