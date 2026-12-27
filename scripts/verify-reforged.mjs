import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { readGameHtml } from './lib/game-html.cjs';
const ctx=vm.createContext({});
const read=f=>fs.readFileSync(f,'utf8');
for(const f of ['src/world/atlas.js','src/camera/controller.js','src/ai/director.js','src/world/arena-collision.js'])vm.runInContext(read(f),ctx);
const lado=vm.runInContext('ladoDoEspaco',ctx);
const w=ctx.MXWorld,cam=ctx.MXCamera,d=ctx.MXDirector;
const bounds=vm.runInNewContext('('+readGameHtml().match(/const CAMPAIGN_ARENA_BOUNDS=Object.freeze\(([\s\S]*?)\);/)[1]+')');
let worlds=0,spawns=0;
function reachable(){
 const {l,t,r,b}=w.bounds,step=12;
 const nx=Math.floor((r-l)/step)+1,ny=Math.floor((b-t)/step)+1,blocked=new Uint8Array(nx*ny);
 // O chão tomado por cada objeto é o mesmo que barra o herói no jogo (arena-collision.js).
 for(const o of w.props){
   const {x,y,ax,ay,n}=ctx.espacoDoCorpo({radius:17},o,true);
   for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++)if(lado((l+ix*step-x)/ax,(t+iy*step-y)/ay,n)<1)blocked[ix+nx*iy]=1;
 }
 const index=p=>Math.min(nx-1,Math.round((p.x-l)/step))+nx*Math.min(ny-1,Math.round((p.y-t)/step));
 const start=index(w.origin);assert.equal(blocked[start],0);
 const queue=[start];blocked[start]=2;
 for(let j=0;j<queue.length;j++){
   const i=queue[j];
   for(const k of [i%nx?i-1:-1,(i+1)%nx?i+1:-1,i-nx,i+nx])if(blocked[k]===0){blocked[k]=2;queue.push(k)}
 }
 const first=blocked.indexOf(0);
 if(first>=0){
   const p={x:l+(first%nx)*step,y:t+Math.floor(first/nx)*step};
   console.log(w.arena,w.area,w.seed,p,w.props.filter(o=>w.dist(o,p)<80));
   assert.fail('células livres isoladas');
 }
 for(const o of w.props.slice(0,3)){
   assert(queue.some(i=>w.alcanca(o,{x:l+(i%nx)*step,y:t+Math.floor(i/nx)*step})),'recompensa bloqueada');
 }
}
for(const [name,b] of Object.entries(bounds)){
 if(name==='castle')continue;
 for(const area of [2,4,6,9])for(const seed of [1,7,42,761,900,1234,22222,6701,40041,2026]){
   w.configure(name,b,area,seed);const line=JSON.stringify([w.props,w.zones]);w.configure(name,b,area,seed);
   assert.equal(line,JSON.stringify([w.props,w.zones]));
   const a=w.bounds;worlds++;
   assert(Math.abs((a.r-a.l)*(a.b-a.t)/(640-b.left-b.right)/(480-b.top-b.bottom)-area)<.015);
   reachable();d.reset();
   for(const p of [w.origin,{x:a.l,y:a.t},{x:a.r,y:a.b}]){
     for(const zoom of [.85,1,1.3]){
       w.cfg.zoom=zoom;cam.snap=true;cam.update(.02,[p]);
       assert(cam.visible(p)&&cam.x>=0&&cam.y>=0);
       assert(cam.x+640/cam.z<=w.w+.51&&cam.y+480/cam.z<=w.h+56.51);
       const screen=cam.screen(p);assert(w.dist(cam.point(screen.x,screen.y),p)<.001);
     }
     for(let j=0;j<7;j++){
       const q=d.position([p],w.props,[]);
       assert(w.dist(p,q)>=184&&q.x>=a.l&&q.x<=a.r&&q.y>=a.t&&q.y<=a.b);
       assert(!w.props.some(o=>w.dist(o,q)<(o.meia||o.radius)+22));spawns++;
     }
   }
 }
}
console.log('OK:',worlds,'mapas e',spawns,'spawns com seeds fixas. Área, caminho, recompensas, bordas e câmera.');

d.reset();d.phase=.38;
assert.equal(d.batch(1,2,0,'medium'),2);
assert.equal(d.batch(1,2,0,'easy'),1);
assert.equal(d.batch(1,2,5,'hard'),1);
assert.equal(d.batch(1,1,0,'medium'),1);
d.rest=1;assert.equal(d.batch(1,2,0,'medium'),1);
d.rest=0;d.phase=.6;assert.equal(d.batch(1,2,0,'medium'),1);
