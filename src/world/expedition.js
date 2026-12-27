(function(g){
 const w=g.MXWorld,cam=g.MXCamera,d=g.MXDirector,f=g.MXCombat;
 const hazard={crypt:'Selo antigo',forest:'Raízes',snow:'Geada',desert:'Areia movediça',volcano:'Erupção',ship:'Laço de corda',greece:'Selo de serpente'};
 function reward(o,p){
   o.dead=true;f.summary.treasures++;
   const notice=label=>spawnLevelUpNotice(p.x,p.y-40,label,p.idx);
   if(o.type==='vault'){
     totalCoins+=12;RunStats.recordCoins({amount:12,playerIndex:p.idx});notice('+12 OURO');
   }else if(o.type==='shrine'){
     for(const pl of campaignSharedPlayers())pl.hp=Math.min(pl.maxHp,pl.hp+Math.ceil(pl.maxHp*.18));
     notice('SANTUÁRIO · +18% VIDA');
   }else{
     const options=[{id:'tide',title:'Maré de vidro',detail:'Relíquia rara · a esquiva causa dano e marca um alvo próximo com gelo.',onChoose:()=>{f.summary.relic='Maré de vidro'}},
       {id:'gold',title:'Tributo',detail:'Receba 18 moedas para a próxima loja.',onChoose:()=>{totalCoins+=18;RunStats.recordCoins({amount:18,playerIndex:p.idx})}}];
     if(p.classId==='mage'&&!f.summary.path){
       const slots=p.idx?weaponSlots2:weaponSlots;
       if(slots.includes(null)||slots.some(s=>s?.type==='mage_fire_staff')){
         const add=path=>{if(!slots.some(s=>s?.type==='mage_fire_staff'))addWeapon('mage_fire_staff','common',p.idx);f.summary.path=path};
         options[1]={id:'echo',title:'Cajado · Eco',detail:'Receba o Cajado de Fogo. Explosão adicional a cada 1,1 s, até três alvos.',onChoose:()=>add('Eco')};
         options.push({id:'embers',title:'Cajado · Brasas',detail:'Receba o Cajado de Fogo. Suas chamas queimam o terreno por 2,4 s.',onChoose:()=>add('Brasas')});
       }
     }
     openCampaignSharedChoice({title:'O juramento das cinzas',body:'Escolha um legado para esta expedição.',options});
   }
   Audio.reforged('pulse',w.arena);spawnParts(o.x,o.y,'#f9c465',12,65);
 }
 const run={
   hazard,start(){w.arena=null;this.bosses=new WeakSet();f.reset();g.MXBestiario?.reset();g.MXGrecia?.reset();g.MXDevorador?.reset();g.MXLobo?.reset();g.MXRino?.reset();g.MXBorralho?.reset();g.MXDerrota?.limpa();this.deaths=[];this.time=0;this.ambience=0},
   enter(arena){
     if(w.arena===arena)return;
     w.configure(arena,CAMPAIGN_ARENA_BOUNDS[arena]||CAMPAIGN_ARENA_BOUNDS.castle);
     d.reset();g.MXBestiario?.reset();g.MXGrecia?.reset();g.MXDevorador?.reset();g.MXLobo?.reset();g.MXRino?.reset();g.MXBorralho?.reset();g.MXDerrota?.limpa();f.floors=[];f.rings=[];this.deaths=[];
     if(bossRushMode){w.props=[];w.zones=[]}
     const players=campaignSharedPlayers();
     players.forEach((p,i)=>{
       delete p._rvSnare;delete p._rvSoulUntil;delete p._rvLife;
       p.x=w.origin.x+(players.length===1?0:i?46:-46);p.y=w.origin.y});
     if(currentPet)Object.assign(currentPet,w.origin);
     if(currentPet2)Object.assign(currentPet2,w.origin);
     cam.snap=true;cam.update(0,players);
   },
   summon(e){
     Object.assign(e,d.position(campaignSharedPlayers(),corposDeCenario(),enemies,e,108));
     e._emergeUntil=w.elapsed+.43;
   },
   boss(b){
     if(!b||this.bosses.has(b))return;
     this.bosses.add(b);
     const group=campaignSharedPlayers(),hero=group[0]||player;
     const prefer={x:hero.x+(hero.x<w.w*.5?177:-177),y:hero.y-92};
     const q=d.position(group,corposDeCenario(),[],prefer,163);
     Object.assign(b,w.free(q,[...corposDeCenario(),...group.map(p=>({...p,radius:80}))],(b.radius||36)+8));
     b._rvArrival=w.elapsed;d.signals.push({...b,life:1.25});
     f.rings.push({x:b.x,y:b.y,r:92,col:'#ff9652',life:.65});
   },
   tick(dt){
     this.time+=dt;w.elapsed+=dt;
     this.ambience-=dt;
     if(this.ambience<=0){Audio.reforged('ambient',w.arena);this.ambience=5.4-d.pressure*1.3;}
     const heroes=campaignSharedPlayers();
     d.tick(dt,enemies,heroes,kills,waveTimer,(DIFF[difficulty]||DIFF.medium).waveLen);
     f.tick(dt);
     for(const b of [bossMajor,petBoss,bossOrc,bossSpider,bossSkel])if(b&&!b.dead)this.boss(b);
     this.deaths=this.deaths.filter(e=>(e.ttl-=dt)>0);
     if(campaignEvents.isActive()||bossRushMode)return;
     for(const z of w.zones){
       const a=(w.elapsed+z.phase)%6.8;
       z.hot=a>=5.95;z.warning=a>=4.35&&!z.hot;
       if(!z.hot){z.used=0;continue}
       for(const p of heroes){
         const bit=1<<p.idx;
         if(w.dist(p,z)>z.radius||z.used&bit)continue;
         z.used|=bit;
         if(p._dashActive){f.dodge(p);continue}
         if(['forest','snow','desert','ship','greece'].includes(w.arena))p._rvSnare=w.elapsed+1.25;
         else p.takeDmg(Math.max(4,p.maxHp*(w.arena==='volcano'?.09:.06)));
         spawnLevelUpNotice(p.x,p.y-38,hazard[w.arena],p.idx);
       }
     }
   },
   after(dt){
     if(gameMode===2)for(const p of [player,player2])if(p?.dead)MXAnimation.step(p,dt);
     const heroes=campaignSharedPlayers();
     for(const p of heroes){
       MXAnimation.step(p,dt);
       if(p._dashActive)f.dash(p);
       if(bossRushMode||campaignEvents.isActive())continue;
       for(const o of w.props){
         if(!o.dead&&['vault','shrine','rune'].includes(o.type)&&w.dist(o,p)<44){
           if(o.type==='shrine'&&heroes.every(h=>h.hp>=h.maxHp))continue;
           if(o.type==='rune'&&(bossMajor||state!=='playing'))continue;
           reward(o,p);
         }
       }
     }
     g.MXFootfalls.track(heroes);
     cam.update(dt,heroes,bossMajor||petBoss);
   }
 };
 g.MXRun=run;
})(globalThis);
