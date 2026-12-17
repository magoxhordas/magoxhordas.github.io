// Secondary hits never emit a weapon event. Each reaction consumes both marks.
(function(g){
 const w=g.MXWorld;
 const reactions={
   'fire+wind':['Ciclone de fogo','#ffa24e',62,.49],
   'ice+physical':['Estilhaço','#b8ecff',0,.92],
   'fire+poison':['Combustão tóxica','#c7fa59',66,.52],
   'arcane+shadow':['Colapso','#cd91ff',60,.58],
   'electric+ice':['Ruptura','#74efff',54,.68],
   'fire+ice':['Choque térmico','#ffb687',48,.72]
 };
 const color={fire:'#ff973e',ice:'#9deafa',electric:'#fbdd62',shadow:'#ae81ff',arcane:'#d69bff',poison:'#89df56',wind:'#88eac1'};
 const element=(owner,weapon)=>weapon?campaignWeaponElement(weapon.type):({mage:'arcane',necromancer:'shadow',archer:'wind'}[owner?.classId]||'physical');
 function extra(owner,e,amount,name){
   if(!e||e.dead||e.hp<=0||e.objectiveTarget||typeof e.takeDmg!=='function')return;
   const before=e.hp;
   e._lastDamageOwner=owner;e._lastDamageSource='resonance';
   e.takeDmg(Math.max(1,Math.round(amount)));
   RunStats.recordDamage({playerIndex:owner.idx||0,hpBefore:before,hpAfter:e.hp||0,amount,sourceType:'ability',sourceId:'resonance',sourceName:name,targetType:e.type||'enemy'});
 }
 function burst(owner,center,damage,radius,name,tint,cap=4){
   const hits=[center,...enemies.filter(e=>e!==center&&!e.dead&&w.dist(e,center)<radius)].slice(0,cap);
   for(const e of hits)extra(owner,e,damage,name);
   api.rings.push({x:center.x,y:center.y,r:radius||29,col:tint,life:.35});
   spawnParts(center.x,center.y,tint,7,45);
 }
 const api={reactions,color,element,
   reset(){
     this.rings=[];this.summary={reactions:0,dodges:0,breaks:0,treasures:0,relic:null,path:null,damage:0};
     this.bonusAt=0;this.marks=new WeakMap();this.floors=[];
   },
   cast(p,tgt){
     if(tgt._manualAim||p.classId!=='mage')return;
     p._arc=(p._arc||0)+1;
     if(p._arc>=5){
       p._arc=0;
       burst(p,tgt,p.dmg*.72,79,'Sobrecarga','#bc91ff');
       spawnLevelUpNotice(p.x,p.y-41,'SOBRECARGA',p.idx);Audio.reforged('pulse',w.arena);
     }
   },
   dash(p){
     if(this.summary.relic==='Maré de vidro'&&p._rvTide!==p._rvDash){
       const center=enemies.find(e=>!e.dead&&w.dist(p,e)<84);
       if(center){p._rvTide=p._rvDash;burst(p,center,p.dmg*.6,55,'Maré de vidro','#a1e6ff');this.mark(p,center,'ice',p.dmg)}
     }
     for(const o of w.props){
       if(o.type!=='ruin'||o.dead||w.dist(o,p)>o.radius+23||o.lastDash?.[p.idx]===p._rvDash)continue;
       (o.lastDash??={})[p.idx]=p._rvDash;o.hp--;
       if(!o.hp){o.dead=true;g.MXFootfalls.split(o);spawnCoin(o.x,o.y,3)}
       spawnParts(o.x,o.y,'#d1b283',8,47);
     }
   },
   dodge(p){
     if(!p._dashActive||p._dashTimer<48||p._perfect===p._rvDash)return;
     p._perfect=p._rvDash;p._dashCd=Math.max(0,p._dashCd-p._dashMaxCd*.23);
     this.summary.dodges++;Audio.reforged('pulse',w.arena);
     spawnLevelUpNotice(p.x,p.y-35,'ESQUIVA PERFEITA',p.idx);
   },
   mark(p,e,el,dmg){
     const prev=this.marks.get(e);
     if(prev?.cd>w.elapsed)return;
     if(!prev||prev.until<w.elapsed){this.marks.set(e,{el,until:w.elapsed+2.3});return}
     const combo=reactions[[el,prev.el].sort().join('+')];
     if(!combo){this.marks.set(e,{el,until:w.elapsed+2.3});return}
     this.marks.set(e,{until:0,cd:w.elapsed+1.25});
     this.summary.reactions++;
     const [label,tint,r,mult]=combo;
     spawnLevelUpNotice(e.x,e.y-36,label,p.idx);Audio.reforged('reaction',w.arena);
     burst(p,e,Math.min(p.dmg*1.65,dmg*mult),r,label,tint);
   },
   impact(p,e,weapon,dmg,event){
     if(!p||!e||!(dmg>0)||e.objectiveTarget||!this.summary)return;
     e._rvImpact=w.elapsed;this.summary.damage+=dmg;
     if(e.dead||e.hp<=0)return;
     const el=element(p,weapon),t=w.elapsed;
     if((e===bossMajor||e.isElite)&&!(e._rvRecover>t)){
       e._rvGuard=(e._rvGuard||0)+Math.min(.16,dmg/e.maxHp*2.1)+(['warrior','viking'].includes(p.classId)?.05:.014);
       if(e._rvGuard>=1){
         e._rvGuard=0;e._rvBroken=t+1.55;e._rvRecover=t+7;
         spawnLevelUpNotice(e.x,e.y-48,'POSTURA ROMPIDA',p.idx);this.summary.breaks++;
       }
     }
     if(g.MXDuels?.counter(e,p)){
       extra(p,e,dmg*.25,'Contra-ataque');
       spawnLevelUpNotice(e.x,e.y-64,'CONTRA-ATAQUE',p.idx);
       Audio.reforged('critical',w.arena);
     }
     if(e._rvBroken>t)extra(p,e,dmg*.22,'Postura rompida');
     if(p.classId==='archer'&&w.dist(p,e)>225)extra(p,e,dmg*.1,'Precisão');
     if(p.classId==='viking'&&MXDirector.near>=4)extra(p,e,dmg*.12,'Fúria');
     if(p.classId==='warrior'&&p._rvHurt)extra(p,e,dmg*.23,'Resposta');
     if(p.classId==='necromancer'&&p._rvSoulUntil>t)extra(p,e,dmg*.1,'Pacto');
     this.mark(p,e,el,dmg);
     if(t<this.bonusAt||!weapon||e.dead)return;
     if(this.summary.path==='Eco'&&el==='fire'){
       this.bonusAt=t+1.1;burst(p,e,dmg*.32,75,'Eco','#ff944f',3);
     }else if(this.summary.path==='Brasas'&&el==='fire'){
       this.bonusAt=t+1.1;this.floors.push({x:e.x,y:e.y,p,until:t+2.4,next:t+.4,dmg:dmg*.15});
     }
   },
   tick(dt){
     this.rings=this.rings.filter(r=>(r.life-=dt)>0);
     this.floors=this.floors.filter(f=>f.until>w.elapsed);
     for(const f of this.floors)if(f.next<=w.elapsed){
       f.next+=.5;let left=4;
       for(const e of enemies)if(!e.dead&&w.dist(f,e)<47&&left-->0)extra(f.p,e,f.dmg,'Brasas');
     }
   }
 };
 api.reset();g.MXCombat=api;
})(globalThis);
