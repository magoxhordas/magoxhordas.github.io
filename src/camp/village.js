// A mesma simulação alimenta a cena, o mapa e a conversa. Nenhum intervalo
// próprio continua andando quando se abre uma loja ou se sai do acampamento.
(function(g){
 'use strict';
 const {cast,names,banter,phases,destinations,circle,stories}=CampResidents;
 const B=CampBonds;
 const key='mvh_camp_friends_v1';
 const point=([x,y])=>({x,y});
 const routeOrder=[0,1,2,3,2,1,0];
 function create({S,points,size,free,notify,pause,resume,interact,bedAt}){
   const paths=CampPaths.create(free,size),dist=paths.distance;
   const station=id=>points.find(p=>p.id===id);
   const people=cast.map((d,i)=>({...d,...point(d.gather===0?d.seat:d.stops[0]),index:i,route:[],
     walk:0,facing:'front',moving:false,hold:0,task:'',wave:0}));
   const m={time:0,phase:0,phaseTime:0,people,trip:null,near:null,visits:{},pop:null,latest:null,round:null,tales:0};
   const neighbors=[...people,...B.guards.map(p=>({...p,...point(destinations[p.id])}))];
   const data={S,m,points,paths,size,station,people,neighbors,go,arrived,chat,request,round,stop,notify,finish,pause,resume,interact,gather};
   const classe=()=>typeof selectedClass!=='undefined'&&selectedClass.p1||'mage',fogo=data.fogo=MXFogueira.create({S,m,classe});
   const jogos=data.jogos=CampPassatempos.create({S,m,people,classe,fogo});
   const ui=CampVillageUI.create(data),art=CampVillageArt.create(data);
   ui.hide();
   function enter(){
     const saved=SaveSystem.readJSON(key,{});
     for(const p of people)p.wasNear=false;
     m.visits={};
     for(const p of neighbors){
       const old=saved?.[p.id];
       if(!old||!Number.isInteger(old.level)||old.level<1||old.level>3||!p.topics[old.scene])continue;
       m.visits[p.id]=old;
     }
     const runs=SaveSystem.readJSON(RunStats.HISTORY_KEY,[]);
     const todas=Array.isArray(runs)?runs.filter(r=>r?.mode==='campaign'):[],history=todas.filter(r=>['victory','defeat'].includes(r.result));
     m.latest=history[0]||null;
     m.returnId=m.latest?.id||m.latest?.date||'first';
     B.enter(m,history,todas);
     if(fogo.enter())paths.refaz();
     stop();jogos.sair();S.voltarAoFechar=false;
     m.pop=null;m.near=null;m.round=null;
     const last=m.latest;
     if(last&&last.id!==m.welcomed){
       m.welcomed=last.id;
       notify(last.result==='victory'?'Vitória! A vila celebra sua volta.':'De volta à vila · Onda '+(Number(last.wave)||1));
     }
   }
   function stop(){
     if(m.trip?.person)m.trip.person.hold=0;
     m.trip=null;m.harvesting=null;
   }
   function go(target,opts={}){
     if(!S.ativo)return;
     stop();jogos.sair();
     const route=paths.path(S,target);
     if(!route.length||dist(route.at(-1),target)>85){notify('Escolha um ponto mais perto da trilha.');return}
     m.trip={route,...opts};
     if(opts.person)opts.person.hold=22;
     Audio.reforged('select');
   }
   function request(id,open=false){
     go(point(destinations[id]),{id,open});
   }
   function round(){
     if(!S.ativo)return;
     if(m.round||m.trip?.round){
       stop();m.round=null;m.pop=null;Audio.reforged('back');return;
     }
     if(dist(S,point(destinations.fogueira))>36){
       go(point(destinations.fogueira),{id:'fogueira',round:true});return;
     }
     stop();
     const script=stories[(m.tales++ + Number(m.latest?.wave||0))%stories.length];
     m.round={script,start:m.time,beat:-1};
     Audio.reforged('bless');notify('Os moradores estão a caminho da fogueira.');
   }
   function conversation(){
     const r=m.round;
     if(!r)return;
     if(dist(S,point(destinations.fogueira))>225){m.round=null;return}
     if(!r.ready){
       if(!people.every(p=>p.byFire)&&m.time-r.start<13)return;
       r.ready=m.time;
     }
     const line=Math.floor((m.time-r.ready)/3);
     if(line>=r.script.length){m.round=null;B.event('roda');B.save();Audio.reforged('level');return}
     const [idx,text]=r.script[line],p=people[idx];
     if(r.beat!==line){
       r.beat=line;p.wave=1.04;Audio.reforged('neighbor',p.id);
     }
     m.pop={p,text};
   }
   function reached(person){
     return person&&dist(S,person)<73&&paths.clear(S,person);
   }
   function chat(p){
     if(!p||!S.ativo)return;
     if(reached(p)){stop();ui.talk(p);return}
     go(p,{person:p});
   }
   // O jogador escolhe uma resposta. Uma nova história desbloqueia após a
   // próxima campanha concluída, independentemente do resultado.
   function finish(p,choice){
     const old=m.visits[p.id];
     if(old?.run===m.returnId)return;
     m.visits[p.id]={level:Math.min(3,(Number(old?.level)||0)+1),
       scene:((Number(old?.scene)||0)+1)%p.topics.length,choice,run:m.returnId};
     if(!SaveSystem.writeJSON(key,m.visits))notify('Vínculo guardado só nesta sessão.');
     Audio.reforged('bless');
     p.wave=1.2;
   }
   function advance(p,dt){
     const near=reached(p)&&!m.round,was=p.moving;
     p.hold=Math.max(0,p.hold-dt);p.wave=Math.max(0,p.wave-dt);
     if(near&&!p.wasNear){p.wave=1.05;Audio.reforged('hover')}
     p.wasNear=near;
     const gather=m.round||p.gather===m.phase&&m.phaseTime<26;
     const n=routeOrder[Math.floor((m.time+7*p.index)/7)%routeOrder.length];
     const seat=m.round?'circle':gather?'fire':n;
     if(p.seat!==seat&&!p.hold&&!near){
       p.seat=seat;
       p.route=paths.path(p,point(m.round?circle[p.index]:gather?p.seatPos:p.stops[n]));
     }
     p.moving=false;
     if(!near&&!p.hold&&p.route.length&&dt>0){
       const v=paths.follow(p,p.route,(m.round?103:p.id==='merlin'?51:65)*dt);
       if(v){
         p.x=v.x;p.y=v.y;p.walk+=v.len;p.moving=true;
         p.facing=Math.abs(v.dx)>.5?(v.dx<0?'left':'right'):v.dy<0?'back':'front';
       }
     }
     // Em trilhas estreitas o morador dá passagem sem criar um muro móvel.
     if(near&&dist(p,S)<30&&!p.hold&&dt>0){
       const a=Math.atan2(p.y-S.y,p.x-S.x);
       for(const turn of [0,1.1,-1.1]){
         const d=Math.min(30-dist(p,S),dt*156);
         const q={x:p.x+Math.cos(a+turn)*d,y:p.y+Math.sin(a+turn)*d};
         if(!paths.clear(p,q))continue;
         p.x=q.x;p.y=q.y;p.walk+=d;p.moving=true;p.seat=null;p.route.length=0;
         break;
       }
     }
     if(!p.moving){
       if(was)p.facing='front';
       if(near)p.facing=S.x<p.x?'left':'right';
       else if(gather)p.facing=p.x<764?'right':'left';
       else p.facing='front';
     }
     p.byFire=(p.seat==='fire'||p.seat==='circle')&&!p.route.length;
     p.working=!near&&!p.moving&&!p.byFire&&!p.hold;
     p.task=p.moving?(gather?'A caminho da fogueira':'Em passeio'):p.byFire?'Junto à fogueira':p.working?p.chore:'À sua espera';
   }
   for(const p of people){p.seatPos=p.seat;p.seat=null}
   function accessible(n){
     const d=dist(S,n);
     if(d>50)return false;
     // Testa a linha até a borda da rocha ou do tronco, sem cruzar cercas.
     const u=Math.max(0,1-30/Math.max(d,1));
     return paths.clear(S,{x:S.x+(n.x-S.x)*u,y:S.y+(n.y-S.y)*u});
   }
   function gather(n){
     if(!S.ativo||!B.ripe(n)||m.harvesting)return;
     if(accessible(n)){
       stop();S.dir=n.x<S.x?'left':'right';
       m.harvesting={n,start:m.time};Audio.reforged('select');return;
     }
     // Procura uma face livre, inclusive em depósitos com colisão própria.
     for(const y of [32,-34,0]){
       for(const x of y?[0,-22,22]:[-35,35]){
         if(!free(n.x+x,n.y+y))continue;
         go({x:n.x+x,y:n.y+y},{node:n});if(m.trip)return;
       }
     }
     notify('Aproxime-se pela trilha.');
   }
   function step(dt,dx,dy){
     const reduced=MXWorld.cfg.motion;
     m.time+=dt;
     jogos.passo(dt,Math.hypot(dx,dy)>.01);
     m.phase=Math.floor(m.time/54)%4;m.phaseTime=m.time%54;
     if(Math.hypot(dx,dy)>.01)stop();
     if(m.harvesting&&m.time-m.harvesting.start>.46){
       const {n}=m.harvesting;m.harvesting=null;
       if(accessible(n))B.collect(n,m);
     }
     for(const [id,[,x,y]] of Object.entries(B.zones)){
       if(Math.hypot(x-S.x,y-S.y)<51&&B.friends.some(({id:k})=>B.data.friends[k].active&&!B.ready(k)&&B.task(k)[2]===id)){
         B.event(id);B.save();
       }
     }
     m.near=null;
     for(const p of people){
       advance(p,dt);
       if(reached(p)&&(!m.near||dist(p,S)<dist(m.near,S)))m.near=p;
     }
     for(const p of neighbors.slice(6))if(reached(p)&&(!m.near||dist(p,S)<dist(m.near,S)))m.near=p;
     const t=m.phaseTime;
     m.pop=null;
     if(m.round)conversation();
     else if(!reduced){
       const waiting=people.filter(p=>p.byFire);
       const line=t>5&&t<9?0:t>10&&t<14?1:-1;
       if(line>=0&&waiting[line]&&banter[m.phase][line])m.pop={p:waiting[line],text:banter[m.phase][line]};
     }
     if(m.fala)m.pop=null;                        // a conversa de quem está com o herói vem primeiro
     const trip=m.trip;
     if(!trip)return null;
     if(trip.person&&dist(S,trip.person)<48&&reached(trip.person))trip.route.length=0;
     return paths.follow(S,trip.route,dt*218);
   }
   function arrived(){
     const trip=m.trip;
     if(!trip||trip.route.length)return;
     stop();
     if(trip.node){if(accessible(trip.node))gather(trip.node);return}
     if(trip.bed){if(S.canteiro===trip.bed)interact();return}
     if(trip.round){round();return}
     if(trip.jogo){const p=jogos.perto();if(p){S.alvo=p.alvo;interact()}return}
     if(trip.person){if(reached(trip.person))ui.talk(trip.person);return}
     if(trip.id){
       const p=station(trip.id);
       if(CampInteractionData.alcance(p,S.x,S.y)===Infinity)return;
       S.alvo=p;
       if(trip.open)interact();
     }
   }
   function focus(){
     const n=CampValley.nodes.filter(n=>B.ripe(n)&&accessible(n)).sort((a,b)=>dist(S,a)-dist(S,b))[0];
     m.resource=n;
     const preso=jogos.preso();
     if(preso){S.alvo=preso;S.canteiro=null;return}
     if(n&&!S.canteiro&&(!S.alvo||dist(S,n)<35))S.alvo={id:'coleta',rotulo:'Coletar '+B.itemName(n.item),cor:'#b3ee95',abrir:()=>gather(n)};
     const jogo=S.alvo?null:jogos.perto();
     if(jogo&&!(m.near&&dist(m.near,S)<jogo.d))S.alvo=jogo.alvo;
     if(m.near&&!S.alvo){
       const p=m.near;
       S.alvo={id:'resident',rotulo:'Conversar com '+p.name,cor:p.color,abrir:()=>chat(p)};
     }
     arrived();
   }
   for(const b of document.querySelectorAll('#camp-shortcuts button')){
     b.title=b.textContent.trim();b.setAttribute('aria-label',b.title);
   }
   globalThis.MXCampUI?.marca?.();
   const canvas=document.getElementById('camp2-canvas');
   let toque=null;
   // Duplo clique no chão vale Enter. O primeiro já fez o herói sair andando, então
   // a ação é a que estava à mão antes dele. Em cima de uma casa, de um morador ou de
   // um recurso, o primeiro clique já leva até lá e interage.
   function dupla(e){
     const p=toque,agora=performance.now(),livre=!m.trip||!(m.trip.id||m.trip.person||m.trip.node||m.trip.bed);
     toque={t:agora,x:e.clientX,y:e.clientY,alvo:S.alvo};
     if(!p||agora-p.t>DUPLO_MS||Math.hypot(e.clientX-p.x,e.clientY-p.y)>30)return false;
     toque=null;
     if(!livre)return true;
     const alvo=p.alvo||S.alvo;
     if(!alvo)return false;
     stop();S.alvo=alvo;interact();return true;
   }
   function tap(e){
     if(!S.ativo||e.button!==0||ui.active())return;
     if(jogos.mirando()){jogos.agir();return}
     if(dupla(e))return;
     const box=canvas.getBoundingClientRect();
     const x=S.camX+(e.clientX-box.left)*canvas.width/box.width;
     const y=S.camY+(e.clientY-box.top)*canvas.height/box.height;
     const n=CampValley.nodes.find(n=>B.ripe(n)&&Math.abs(x-n.x)<22&&y>n.y-34&&y<n.y+9);
     if(n){gather(n);return}
     const person=neighbors.find(p=>Math.abs(x-p.x)<23&&y>p.y-53&&y<p.y+12);
     if(person){chat(person);return}
     const target=Object.entries(destinations).find(([id,[u,v]])=>Math.hypot(x-u,y-v)<(id==='contratos'||id==='guerreiro'?21:30));
     if(target){request(target[0],true);return}
     const jogo=brincadeira(x,y);
     if(jogo){
       if(!S.sentado&&Math.hypot(S.x-jogo.x,S.y-jogo.y)<(jogo.raio||44)){const p=jogos.perto();if(p){S.alvo=p.alvo;interact();return}}
       go(jogo.ir,{jogo:true});return;
     }
     // Um toque no prédio leva à entrada que pode ser alcançada a pé.
     const home=CampValley.homes.find(([,u,v,w,h])=>Math.abs(x-u)<w&&y>v-h&&y<v+10);
     if(home){request(home[0],true);return}
     const site=Object.entries({portal:[640,900,856,1050],fogueira:[700,494,830,594],
       lago:[877,110,1363,323],contratos:[661,194,723,271],arqueiro:[630,560,677,614],guerreiro:[683,271,730,315]})
       .find(([,r])=>x>=r[0]&&y>=r[1]&&x<=r[2]&&y<=r[3]);
     if(site){request(site[0],true);return}
     const bed=bedAt(x,y);
     if(bed){
       if(S.canteiro===bed)interact();
       else go({x:1447*(bed.fx+bed.fw/2),y:1087*(bed.fy+bed.fh/2)-6},{bed});
       return;
     }
     go({x,y});
   }
   // Objeto ou pet debaixo do toque, com o lugar de onde se mexe nele.
   function brincadeira(x,y){
     const k=jogos.todas().find(k=>Math.abs(x-k.o.x)<28&&y>k.o.y-72&&y<k.o.y+10);
     if(k)return {...k,ir:k.fixo||{x:k.o.x,y:k.o.y+(k.o.nome==='banco'?16:24)}};
     const p=(m.soltos||[]).find(p=>Math.abs(x-p.x)<24&&y>p.y-44&&y<p.y+10);
     return p&&{...p,ir:{x:p.x,y:p.y+26}};
   }
   canvas.addEventListener('click',tap);
   canvas.addEventListener('pointermove',e=>{
     if(e.pointerType!=='mouse'||!S.ativo)return;
     const b=canvas.getBoundingClientRect(),x=S.camX+(e.clientX-b.left)*canvas.width/b.width,y=S.camY+(e.clientY-b.top)*canvas.height/b.height;
     const p=neighbors.find(v=>Math.abs(x-v.x)<25&&y>v.y-61&&y<v.y+12);
     const n=CampValley.nodes.find(o=>Math.abs(x-o.x)<20&&y>o.y-31&&y<o.y+8);
     canvas.style.cursor=p||n||brincadeira(x,y)?'pointer':'crosshair';
     canvas.title=p?p.name+' · '+p.trade:n?B.itemName(n.item)+(B.ripe(n)?' · Coletar':(B.falta(n)>1?' · Volta em '+B.falta(n)+' expedições':' · Volta após a próxima expedição')):'';
   });
   function keydown(k){
     if(k==='j'){stop();ui.journal();return true}
     if(k==='m'){stop();ui.map();return true}
     if(k==='r'||k==='escape'&&m.round){round();return true}
     if(k==='f'&&m.near){chat(m.near);return true}
     if(k==='escape'&&m.trip){stop();return true}
     if(k==='escape'&&jogos.ocupado()){jogos.sair();return true}
     return false;
   }
   return {m,jogos,step,focus,enter,stop,ui,art,keydown,request,paths,chat,round,notify,go,gather,neighbors};
 }
 g.CampVillage={create};
})(globalThis);
