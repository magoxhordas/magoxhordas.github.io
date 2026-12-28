(function(g){
 'use strict';
 const {names,phases,destinations}=CampResidents;
 const coin='#ffcf79',frost='#a7dcfc',milk='#fff3dc';
 const toque=typeof g.matchMedia==='function'&&g.matchMedia('(pointer:coarse)').matches;
 const el=(tag,cls,text)=>{
   const node=document.createElement(tag);
   node.className=cls;
   if(text)node.textContent=text;
   return node;
 };
 function btn(label,click,cls=''){
   const b=el('button',cls,label);b.type='button';b.onclick=click;return b;
 }
 function create(data){
   const {S,m,points,people,neighbors,paths,size,station,request,round,finish,chat,pause,resume,stop,interact,go}=data;
   const B=CampBonds;
   const modal=el('dialog','village-modal'),quick=document.getElementById('camp-shortcuts');
   modal.id='village-dialog';modal.setAttribute('aria-labelledby','village-title');
   document.body.append(modal);
   const pitch=btn('Conversar',()=>chat(m.near),'vill-talk');
   const meet=btn('Reunir a vila',round,'vill-meet');
   const action=btn('Interagir',()=>{if(S.ativo)interact()},'vill-act');
   document.getElementById('camp2-palco').append(pitch,action,meet);
   const {journal,training,fieldGuide}=CampJournal.create(data,{show,close,modal,btn,el,portrait});
   const book=btn('Missões',()=>journal(),'vale-book');book.dataset.glyph='diario';quick.prepend(book);
   const guide=btn('Mapa',map,'vill-guide');
   guide.dataset.glyph='mapa';quick.prepend(guide);
   let closing=false;
   function show(kind,label){
     stop();pause();S.voltarAoFechar=false;
     modal.className='village-modal '+kind;
     const head=el('header','vill-head'),title=el('h2','',label);
     title.id='village-title';
     const x=btn('×',()=>close(),'vill-close');x.setAttribute('aria-label','Voltar ao acampamento');
     head.append(title,x);
     modal.replaceChildren(head);modal.scrollTop=0;
     if(!modal.open)modal.showModal();
     Audio.reforged('select');
   }
   function close(next){
     if(closing||!modal.open)return;
     closing=true;modal.close();modal.replaceChildren();
     S.teclas={};resume();closing=false;
     if(next)next();else Audio.reforged('back');
   }
   modal.addEventListener('cancel',e=>{e.preventDefault();close()});
   modal.addEventListener('click',e=>{
     const r=modal.getBoundingClientRect();
     if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close();
   });
   window.addEventListener('keydown',e=>{
     if(!modal.open)return;
     if(e.key==='Escape'||e.key.toLowerCase()==='j'&&modal.classList.contains('vale-journal')||e.key.toLowerCase()==='m'&&modal.classList.contains('vill-map')){
       e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)close();return;
     }
     if(e.key!=='Tab')e.stopPropagation();
   },true);
   function details(){
     const ready=farmCells.filter(x=>x.state==='ready').length,n=ContractsSystem.estado();
     const captured=Object.values(capturedPets).filter(Boolean).length;
     const count=Object.values(workshopUpgrades).reduce((a,b)=>a+Number(b),0);
     const echoes=META_UPGRADE_DEFS.reduce((a,d)=>a+Number(metaUpgrades[d.id]||0),0);
     return {treino:'Atributos',fazenda:ready?ready+' para colher':farmCells.filter(v=>v.state!=='empty').length+' canteiros em uso',
       cozinha:activeCookingBuffs.length+' bônus ativos',merlin:echoes+' melhorias',oficina:count+' melhorias',
       santuario:captured+' de 5 pets',portal:'Escolher expedição',lago:'Pescar',fogueira:'Consultar o Códex',
       arqueiro:'Dicas de viagem',contratos:n.concluidos.length?n.concluidos.length+' para resgatar':n.ativos.length+' ativos',guerreiro:'Relato da guarda'};
   }
   function map(){
     if(!S.ativo)return;
     show('vill-map','Mapa do acampamento');
     const field=btn('Coleta e pesca',fieldGuide,'vale-guide-btn');
     modal.querySelector('header').insertBefore(field,modal.querySelector('.vill-close'));
     const circle=btn(m.round?'Encerrar a roda':'Roda na fogueira',()=>close(round),'vill-circle');
     circle.title='Caminhar até a fogueira e chamar os moradores';
     modal.querySelector('header').insertBefore(circle,modal.querySelector('.vill-close'));
     const wrap=el('div','vill-spread'),left=el('div','vill-chart'),board=el('div','vill-terrain');
     const cv=el('canvas','');cv.width=CampValley.width/2;cv.height=CampValley.height/2;
     const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(CampValleyScene.vista(),0,0);MXLife.fogo(c,0);board.append(cv);
     const status=details(),list=el('div','vill-stops');
     const [W,H]=size();
     for(const [i,p] of points.entries()){
       const id=p.id,[x,y]=id==='portal'?[749,992]:destinations[id];
       const travel=()=>close(()=>request(id));
       const pin=btn(String(i+1),travel,'vill-pin');
       pin.style.left=(x/W*100+(id==='contratos'?-3:id==='guerreiro'?4:0))+'%';
       pin.style.top=(y/H*100+(id==='contratos'?-3:id==='guerreiro'?2:0))+'%';
       pin.title=names[id];pin.setAttribute('aria-label','Ir até '+names[id]);
       if(id==='portal')pin.classList.add('gate');
       const link=btn('',travel);
       link.dataset.waypoint=id;
       link.append(el('i','',String(i+1)),el('strong','',names[id]),el('small','',status[id]));
       board.append(pin);list.append(link);
     }
     for(const [id,[name,x,y]] of Object.entries(B.zones)){
       if(!['bosque','campina','pedreira'].includes(id))continue;
       const k=btn(name,()=>close(()=>go({x,y})),'vale-place');
       k.style.left=x/W*100+'%';k.style.top=y/H*100+'%';k.dataset.zone=id;board.append(k);
     }
     const mark=el('b','vill-here');mark.title='Você está aqui';mark.style.pointerEvents='none';
     mark.style.left=S.x/W*100+'%';mark.style.top=S.y/H*100+'%';board.append(mark);
     left.append(board,el('p','vill-tip','Escolha um destino para caminhar até ele. Mover o herói cancela a rota.'));
     const row=el('div','vill-faces');
     for(const p of neighbors){
       const icon=btn('',()=>close(()=>chat(p)));
       icon.title=p.task;icon.dataset.visit=p.id;icon.style.setProperty('--tint',p.color);
       icon.append(portrait(p),el('span','',p.name));row.append(icon);
     }
     left.append(el('h3','','Encontrar um morador'),row);wrap.append(left,list);modal.append(wrap);
   }
   function portrait(p){
     const im=el('span','vill-portrait');
     if(p.hero){
       im.classList.add('vale-guard');
       im.style.backgroundImage='url("assets/heroes/'+p.hero+'/idle_south.png")';return im;
     }
     im.style.backgroundImage='url("assets/camp/residents/'+p.id+'.png")';
     return im;
   }
   function greeting(p){
     const old=m.visits[p.id],run=m.latest;
     if(old?.run===m.returnId){
       const last=p.topics[(old.scene+2)%3];
       return '“'+last[old.choice===1?3:1]+'” '+last[old.choice===1?4:2];
     }
     if(p.id==='fazenda'&&farmCells.some(b=>b.state==='ready'))return 'A colheita está pronta. Trouxe sua cesta?';
     if(p.id==='santuario'&&S.pet)return PET_DEFS[S.pet.id].name+' ouviu você chegar antes de mim.';
     if(p.id==='merlin'&&ContractsSystem.estado().concluidos.length)return 'O quadro está brilhando. Há recompensa esperando por você.';
     if(run&&p.id==='cozinha')return run.result==='victory'?'Hoje é dia de banquete. A vitória é sua!':
       'Chegou até a onda '+(Number(run.wave)||1)+' e ainda está de pé. Senta um pouco.';
     if(run&&p.id==='oficina')return 'Ouvi contar que derrotou '+(Number(run.kills)||0)+' inimigos. Ainda sente os braços?';
     return old?p.answer:p.hello;
   }
   function talk(p){
     if(!S.ativo)return;
     show('vill-story',p.name);Audio.reforged('neighbor',p.id);
     modal.style.setProperty('--tint',p.color);
     const aside=el('aside',''),body=el('div','vill-words'),wrap=el('div','vill-scene');
     const hearts=el('div','vill-bond'),message=el('p',''),actions=el('div','vill-choices');
     const update=()=>{
       const n=B.level(p.id);
       hearts.textContent=CampJournal.hearts(p.id);
       hearts.setAttribute('aria-label','Vínculo '+n+' de 5');
       hearts.title='Uma nova conversa após cada expedição.';
     };
     update();
     aside.append(portrait(p),hearts);
     const intro=el('small','',p.trade+'  ·  '+p.task);
     body.append(intro,message,actions);wrap.append(aside,body);modal.append(wrap);
     const leave=()=>btn('Até logo',()=>close());
     const quest=()=>btn(B.ready(p.id)?'Receber prêmio':'Missões e amizade',()=>journal(p.id,p),'vale-quest-btn');
     const service=()=>btn(p.id==='merlin'?'Ver melhorias':station(p.id).rotulo,()=>close(()=>{
       S.alvo=station(p.id);interact();
     }),'vill-service');
     const old=m.visits[p.id];
     const topic=p.topics[old?.scene||0];
     function choose(way){
       finish(p,way);update();
       message.textContent=topic[way===0?2:4];
       intro.textContent=p.trade+'  ·  '+(old?.level>=3?'Amizade':'Vínculo fortalecido');
       actions.replaceChildren(quest(),service(),leave());
       actions.firstChild.focus();
     }
     function question(){
       message.textContent=topic[0];
       actions.replaceChildren(btn(topic[1],()=>choose(0)),btn(topic[3],()=>choose(1)),leave());
       actions.firstChild.focus();
     }
     message.textContent=greeting(p);
     if(old?.run!==m.returnId)actions.append(btn('Conversar',question,'vill-story-next'));
     else intro.textContent=p.trade+'  ·  Nova conversa após a próxima expedição';
     actions.append(quest(),service(),leave());
     actions.firstChild.focus();
   }
   function hud(c,W,H,t,seed){
     // tiny: tela estreita ou toque. Sem teclado, [E] [F] [R] [Q] não querem dizer nada.
     const tiny=W*(S.zoom||1)<620||toque;
     // Letra de pixel sempre num múltiplo de 8 pixels reais da tela: fora disso ela sai borrada.
     const real=c.getTransform().a||1,pf=t=>Math.max(1,Math.round(t*real/8))*8/real,LETRA='px "Vigil Pixel","Segoe UI",monospace';
     const fs=pf(tiny?12:13);
     const now=MXWorld.cfg.motion?0:m.time;
     function panel(x,y,w,h,col='#5b86b8'){
       x=Math.round(x);y=Math.round(y);w=Math.round(w);
       c.fillStyle='#081021f2';c.fillRect(x,y,w,h);
       c.strokeStyle='#03060c';c.lineWidth=3;c.strokeRect(x,y,w,h);
       c.strokeStyle=col;c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1);
       c.fillStyle=col;
       for(const a of [x-1,x+w-3])for(const b of [y-1,y+h-3])c.fillRect(a,b,4,4);
     }
     function text(msg,x,y,col,sz=fs){
       c.textAlign='center';c.textBaseline='middle';
       c.font=pf(sz)+LETRA;c.fillStyle=col;c.fillText(msg,x,y);
     }
     function label(msg,x,y,color){
       c.font=pf(12)+LETRA;
       const w=Math.min(W-18,c.measureText(msg).width+21);
       x=Math.max(w/2+8,Math.min(W-w/2-8,x));
       panel(x-w/2,y-11,w,22,color);
       c.textBaseline='middle';c.textAlign='center';c.fillStyle=color;c.fillText(msg,x,y,w-14);
     }
     let caixa=null;                                       // onde ficou o último balão, para nenhum botão cobrir a fala
     // Balão de fala: o texto quebra em linhas curtas e a ponta aponta para quem está falando.
     // `lado` põe a fala ao lado da cabeça, quando em cima há algo que não pode sumir.
     function balao({nome,texto,cor,x,y,lado}){
       c.font=fs+LETRA;
       const linhas=[''];
       for(const w of texto.split(' ')){
         const l=linhas.at(-1),nova=l?l+' '+w:w;
         if(l&&c.measureText(nova).width>(tiny?190:220))linhas.push(w);else linhas[linhas.length-1]=nova;
       }
       const larg=Math.ceil(Math.max(nome?c.measureText(nome).width+4:0,...linhas.map(l=>c.measureText(l).width)))+22,alto=linhas.length*(fs+4)+(nome?fs+3:0)+13;
       // fica do lado oposto ao do pet, se couber na tela
       const petE=S.pet&&S.pet.x<S.x,cabeE=x-44-larg>8,cabeD=x+44+larg<W-8,naE=petE?!cabeD:cabeE;
       const vao=S.pet&&naE===petE?86:44,folga=lado?(naE?-1:1)*(vao+larg/2):0;
       const px=Math.max(larg/2+8,Math.min(W-larg/2-8,x+folga)),topo=Math.max(48,Math.min(H-alto-60,lado?y+20:y-alto-8)),ponta=Math.max(px-larg/2+8,Math.min(px+larg/2-8,x));
       panel(px-larg/2,topo,larg,alto,cor);caixa=[px-larg/2,topo,px+larg/2,topo+alto];
       if(lado){c.fillStyle=cor;const s=Math.sign(folga),b=x+s*(vao-1);for(let i=0;i<4;i++)c.fillRect(Math.round(b)-(s>0?i*2:0),topo+9+i,i*2+1,1),c.fillRect(Math.round(b)-(s>0?i*2:0),topo+15-i,i*2+1,1)}
       else if(topo+alto<y){c.fillStyle=cor;for(let i=0;i<4;i++)c.fillRect(Math.round(ponta)-4+i,topo+alto+i*2-1,9-i*2,2)}
       c.textAlign='left';c.textBaseline='middle';let ly=topo+7+(fs+4)/2;
       if(nome){c.fillStyle=cor;c.fillText(nome,px-larg/2+11,ly);ly+=fs+3}
       c.fillStyle=milk;for(const l of linhas){c.fillText(l,px-larg/2+11,ly);ly+=fs+4}
     }
     // No PC os botões acompanham o herói; no toque ficam parados no canto, ao alcance do polegar.
     // Embaixo dele de preferência; em cima quando falta tela ou quando ali está passando uma fala.
     function ancorar(b,linha){
       if(b.hidden)return;
       if(tiny){if(b.style.transform){b.style.transform='';b.classList.remove('junto')}return}
       const k=S.zoom||1,baixo=(S.y+20-S.camY)*k+linha*42;
       const x=Math.max(110,Math.min(W*k-110,(S.x-S.camX)*k)),meio=b.textContent.length*6+16;
       const cobre=caixa&&x+meio>caixa[0]*k&&x-meio<caixa[2]*k&&baixo+40>caixa[1]*k&&baixo<caixa[3]*k;
       const y=baixo>H*k-104||cobre?(S.y-(S.sentado?74:66)-S.camY)*k-40-linha*42:baixo;
       const v='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translateX(-50%)';
       if(b.style.transform!==v){b.style.transform=v;b.classList.add('junto')}
     }
     c.save();
     const n=farmCells.filter(x=>x.state==='ready').length;
     const stats=[['coin',String(campCoins),coin],['tree',n+(tiny?'':n===1?' pronta':' prontas'),n?'#b0f99b':frost],
       ['goblet',activeCookingBuffs.length+(tiny?'':' bônus'),milk]];
     let left=13;
     const widths=stats.map(([,msg])=>{c.font=fs+LETRA;return Math.ceil(c.measureText(msg).width)+36});
     const width=widths.reduce((a,b)=>a+b,0)+6;
     panel(10,10,width,30);
     stats.forEach(([ic,msg,col],i)=>{
       LunarArt.paint(c,ic,left+6,20,col);
       text(msg,left+widths[i]/2+9,25,col);left+=widths[i];
       if(i<2){c.fillStyle='#2c4468';c.fillRect(left,17,1,16)}
     });
     const span=tiny?Math.ceil(52+c.measureText(phases[m.phase]).width):157;
     panel(W-span-10,10,span,30);
     const night=m.phase<2;
     const cx=W-span+6;
     c.fillStyle=night?frost:coin;c.beginPath();c.arc(cx,25,7,0,Math.PI*2);c.fill();
     if(night){c.fillStyle='#111020';c.beginPath();c.arc(cx+3,22,6,0,Math.PI*2);c.fill()}
     text(phases[m.phase],W-span/2+(tiny?2:-2),25,night?frost:coin,tiny?11:14);
     if(!tiny&&m.trip)label(m.trip.person?'Encontrar '+m.trip.person.name:m.trip.id?names[m.trip.id]:'A caminho',W/2,25,coin);
     const pinned=B.data.pin;
     if(pinned&&!m.round&&!m.trip&&!S.canteiro){
       const a=B.task(pinned),v=B.data.friends[pinned];
       if(a&&v.active)label(B.ready(pinned)?'✓ Voltar a '+B.friends.find(p=>p.id===pinned).name:
         a[0]+'  ·  '+v.progress+'/'+a[3],W/2,60,B.ready(pinned)?'#a1ef9e':coin);
     }
     if(m.round&&m.pop){
       const {p,text:line}=m.pop;
       const w=Math.min(W-24,370),x=(W-w)/2,y=H<350?50:H-132;
       panel(x,y,w,56,p.color);
       c.imageSmoothingEnabled=false;
       const im=CampVillageArt.atlas[p.id];
       if(im.naturalWidth)c.drawImage(im,48*(Math.floor(now*8)%8),0,48,56,x+5,y,48,56);
       c.textAlign='left';c.textBaseline='middle';c.fillStyle=p.color;c.font=pf(14)+LETRA;
       c.fillText(p.name,x+58,y+16);
       c.fillStyle=milk;c.font=pf(13)+LETRA;c.fillText(line,x+58,y+36,w-69);
       for(let j=0;j<6;j++){
         c.fillStyle=j<=m.round.beat?p.color:'#544764';
         c.fillRect(x+w-72+j*10,y+13,6,3);
       }
     }
     const fala=data.jogos.balao(),placar=data.jogos.placar();
     for(const p of people){
       const x=p.x-S.camX,y=p.y-S.camY-57;
       if(fala?.p===p)continue;
       if(m.round){
         if(m.pop?.p===p&&y>34)text('◆',x,y+3,p.color,14);
         continue;
       }
       if(x<16||x>W-16||y<52||y>H-8)continue;
       if(m.pop?.p===p&&!tiny&&H>=450)label(m.pop.text,x,y,p.color);
       else if(p===m.near||paths.distance(p,S)<150)label(p.name,x,y,p.color);
       else if(!m.round&&(B.ready(p.id)||m.visits[p.id]?.run!==m.returnId)){
         const v=y+Math.round(1.8*Math.sin(now*3+p.index));
         c.fillStyle='#100e24';c.fillRect(x-7,v-9,15,17);text(B.ready(p.id)?'✓':'!',x+1,v,B.ready(p.id)?'#a1ef9e':coin,14,true);
       }
     }
     if(!m.round&&m.pop&&(tiny||H<450))label(m.pop.p.name+' · '+m.pop.text,W/2,69,m.pop.p.color);
     meet.hidden=!m.round&&S.alvo?.id!=='fogueira';
     if(!meet.hidden){
       const title=(tiny?'':'[R] ')+(m.round?'Encerrar roda':'Reunir a vila');
       if(meet.textContent!==title)meet.textContent=title;
     }
     if(m.near&&S.alvo?.id!=='resident'&&meet.hidden){
       if(pitch.hidden||pitch.dataset.id!==m.near.id){
         pitch.hidden=false;pitch.dataset.id=m.near.id;pitch.textContent=(tiny?'':'[F] ')+m.near.name;
       }
     }else pitch.hidden=true;
     action.hidden=!S.alvo||!!m.trip;
     if(!action.hidden){
       const msg=(tiny?'':'[E] ')+S.alvo.rotulo;
       if(action.textContent!==msg)action.textContent=msg;
       action.style.setProperty('--tint',S.alvo.cor);
     }
     if(S.canteiro){
       label(seed?CampFarmingData.NOME_SEM[seed]+' × '+(globalInventory[seed]||0)+' [Q]':'[Q] Trocar semente',W/2,63,coin);
     }
     if(placar){
       const x=placar.x-S.camX,y=placar.y-S.camY;
       label(placar.texto,x,y<56?placar.baixo-S.camY:y,placar.cor);          // sem espaço em cima, vai para baixo do objeto
       if(placar.frase)balao({nome:'Arqueiro',texto:placar.frase,cor:placar.cor,x:S.x-S.camX,y:S.y-S.camY-58,lado:true});
     }
     if(fala&&!m.round)balao({...fala,x:fala.x-S.camX,y:fala.y-S.camY});
     ancorar(action,0);ancorar(pitch,1);ancorar(meet,1);
     if(!(m.round&&m.pop)&&S.aviso&&performance.now()<S.avisoAte)label(S.aviso,W/2,H-98,milk);
     c.restore();
   }
   return {active:()=>modal.open,close,talk,map,journal,training,fieldGuide,hud,hide:()=>{pitch.hidden=action.hidden=meet.hidden=true}};
 }
 g.CampVillageUI={create};
})(globalThis);
