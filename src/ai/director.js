(function(g){
 const w=g.MXWorld,{dist,clamp}=w;
 const groups={crypt:['runner_goblin','shield_orc','archer_skeleton'],forest:['hungry_wolf','corrupt_ent','spitting_spider'],snow:['wind_specter','crystal_golem','ice_zombie'],desert:['obsidian_scorpion','sand_worm_small','cultist'],volcano:['lava_bat','demon_knight','fire_imp'],ship:['grumete','caranguejo','pistoleiro'],greece:['hoplita','carpideira','argos']};
 const director={
   reset(){this.phase=0;this.pressure=0;this.attack=0;this.index=0;this.rest=0;this.near=0;this.lastKills=null;this.signals=[];this.elapsed=0;this.rand=w.random(w.seed+107)},
   tick(dt,list,players,kills,remaining,duration){
     this.elapsed+=dt;
     this.signals=this.signals.filter(s=>(s.life-=dt)>0);
     this.attack=this.attack*Math.exp(-dt*.7)+Math.max(0,kills-(this.lastKills??kills));this.lastKills=kills;
     if(!players.length)return;
     this.rest=Math.max(0,this.rest-dt);
     if(players.some(p=>p._rvLife>p.hp))this.rest=2.6;
     for(const p of players)p._rvLife=p.hp;
     this.near=0;
     for(const e of list)if(players.some(p=>dist(p,e)<135))this.near++;
     this.pressure=clamp(this.near/8+list.length/85+(this.rest?.24:0),0,1);
     this.phase=clamp(1-remaining/duration,0,1);
   },
   cadence(){
     const x=this.phase;
     let speed=x<.12?1.07:x<.34?.87:x<.54?.72:x<.64?1.52:x<.84?.88:.69;
     return clamp(speed*(1+this.pressure*.46+(this.rest?.3:0)-Math.min(this.attack*.044,.17)),.6,1.92);
   },
   batch(base,limit,count,difficulty){
     // Pair threats on quiet stretches, except during the planned breather.
     const active=this.phase>.12&&(this.phase<.54||this.phase>.64)&&this.phase<.97;
     const pair=active&&difficulty!=='easy'&&!this.rest&&this.near<2&&count<4&&this.pressure<.3;
     return Math.min(limit,pair?Math.max(base,2):base);
   },
   type(defaultType,level,pl,live){
     const pack=groups[w.arena];if(!pack||level<2)return defaultType;
     const i=++this.index%9;
     if(i===3&&this.phase>.18)return pack[1];
     if(i===4&&level>=3&&this.phase>.18&&live.filter(e=>e.type===pack[2]).length<4)return pack[2];
     if(i===7&&['mage','archer'].includes(pl.classId)&&this.near<2)return pack[0];
     return defaultType;
   },
   position(players,solids,enemies,preferred,min=184){
     const rand=this.rand,origin=players[this.index%players.length]||w.origin;
     const seedAngle=rand()*Math.PI*2;
     let best=null,score=-Infinity;
     for(let i=0;i<36;i++){
       const a=seedAngle+i*2.4, r=240+rand()*102;
       const p=w.confine(!i&&preferred?preferred:{x:origin.x+r*Math.cos(a),y:origin.y+r*Math.sin(a)},12);
       const d=Math.min(...players.map(pl=>dist(pl,p)));
       if(d<min||solids.some(o=>!o.dead&&dist(o,p)<(o.meia||o.radius)+26))continue;
       const near=enemies.some(e=>!e.dead&&dist(e,p)<34);
       const s=(near?-100:0)+(i===0&&preferred?75:0)-Math.abs(d-285)*.22;
       if(s>score){score=s;best=p}
       if(s>-2)break;
     }
     return best||w.free({x:origin.x<w.w/2?w.w-52:52,y:origin.y},solids,36);
   },
   // Local separation with bounded work even in dense synthetic crowds.
   separate(list,dt){
     const cells=new Map(),k=Math.min(.18,dt*7);
     for(const e of list){
       if(e.dead||e.phased||e.isBurrower)continue;
       const id=(e.x>>5)+(e.y>>5)*128;
       for(let j=-128;j<=128;j+=128)for(let i=-1;i<=1;i++){
         const bucket=cells.get(id+j+i);if(!bucket)continue;
         for(const o of bucket){
           const x=e.x-o.x||.1,y=e.y-o.y||.1,d2=x*x+y*y,r=(o.radius+e.radius)*.83;
           if(d2>=r*r)continue;
           const f=(r/Math.sqrt(d2)-1)*k;
           e.x+=x*f;e.y+=y*f;o.x-=x*f;o.y-=y*f;
         }
       }
       let cell=cells.get(id);if(!cell)cells.set(id,cell=[]);
       if(cell.length<5)cell.push(e);
     }
   },
   steer(e,p,rocks){
     if(e.phased||e.isBurrower||e.isArcher||e.isSpitter||e.isCultist||e.isFlyer||e.isPirateGunner&&(e._pir||e._gol))return p;
     const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;
     for(const o of rocks){
       // Objeto mais largo que fundo: a conta é feita com a largura encolhida até virar círculo.
       const k=o.meia?o.meia/o.radius:1,x=(o.x-e.x)/k,y=o.y-e.y,r=o.radius+e.radius+6;
       if(Math.abs(x)>r+45||Math.abs(y)>r+45)continue;
       const u=dx/k,l=k===1?d:Math.hypot(u,dy)||1,ahead=(x*u+y*dy)/l,side=(x*dy-y*u)/l;
       if(ahead>0&&ahead<Math.min(l,r+38)&&Math.abs(side)<r){
         const sign=side>=0?1:-1;return {x:o.x-sign*dy/l*(r+12)*k,y:o.y+sign*u/l*(r+12)};
       }
     }
     return p;
   }
 };
 director.reset();g.MXDirector=director;
})(globalThis);
