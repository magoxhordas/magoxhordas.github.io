/* O que dá para fazer à toa no vale: sentar, provar o caldo, bater o ferro, treinar no boneco,
   atirar no alvo, ouvir o cristal, provocar o espantalho e fazer carinho nos pets.
   Nada aqui abre janela: tudo acontece na própria cena, com E, clique ou o botão de toque.
   Um passatempo só vira alvo quando não há serviço, canteiro ou recurso por perto. */
(function(g){
 'use strict';
 const {round:R,sin,cos,PI,min,max,abs,hypot,random}=Math;
 const CHAVE='mvh_camp_passatempos_v1',ink='#100e21',gold='#ffc862',ivory='#fff4bb',honey='#ce8042',wood='#693936';
 const GOLPE=.34,VOO=.24,RAIO=26,LINHA={x:1938,y:738};
 // rótulo, cor, alcance em volta do objeto e o deslocamento do ponto onde se fica de pé
 const TIPOS={
   banco:{rotulo:'Sentar perto do fogo',cor:'#ffb347',raio:46,dy:-2},
   caldeirao:{rotulo:'Provar o caldo',cor:'#ff9a5a',raio:48,dy:0,falas:'caldo'},
   bigorna:{rotulo:'Bater o ferro',cor:'#ffbe74',raio:54,dy:-4,falas:'ferro'},
   boneco:{rotulo:'Treinar no boneco',cor:'#ffd486',raio:46,dy:0,falas:'boneco'},
   alvo:{rotulo:'Atirar no alvo',cor:'#9fe08a',raio:40,fixo:LINHA},
   pedestal:{rotulo:'Ouvir o cristal',cor:'#c598ff',raio:48,dy:0,falas:'cristal'},
   espantalho:{rotulo:'Falar com o espantalho',cor:'#ffc862',raio:48,dy:0,falas:'espantalho'}
 };
 // Quanto vale cada distância do centro, em unidades de mundo.
 const pontos=d=>d<5?10:d<9?8:d<13?6:d<17?4:d<=RAIO-3?2:0;
 function create({S,m,people,dist,notify,classe,fogo}){
   const F=g.CampPassatemposFalas,ordem={};
   const coisas=CampValley.objetos.filter(o=>TIPOS[o.nome]).map(o=>{
     const t=TIPOS[o.nome];return {...t,o,x:t.fixo?.x??o.x,y:t.fixo?.y??o.y+t.dy};
   });
   let marcas=SaveSystem.readJSON(CHAVE,{});
   if(!marcas||typeof marcas!=='object')marcas={};
   const som=(...a)=>g.Audio?.reforged?.(...a);
   function recorde(k,v){
     if(!(v>(Number(marcas[k])||0)))return false;
     marcas={...marcas,[k]:v};SaveSystem.writeJSON(CHAVE,marcas);return true;
   }
   // Sorteia sem repetir: só volta a uma cena depois de passar por todas.
   function sortear(k,lista){
     let fila=ordem[k];
     if(!fila?.length){
       fila=lista.map((_,i)=>i).sort(()=>random()-.5);
       if(fila.length>1&&fila[0]===ordem[k+'-'])fila.push(fila.shift());
       ordem[k]=fila;
     }
     return lista[ordem[k+'-']=fila.shift()];
   }
   // ── Conversa em cena ──
   function falar(linhas,onde,raio=150){
     m.fala={linhas,i:0,ate:0,onde,raio,x:raio>150?onde.x:S.x,y:raio>150?onde.y:S.y};proxima(true);
   }
   function dizer(k,lista,onde){falar(sortear(k,lista),onde)}
   function proxima(primeira){
     const f=m.fala;if(!f)return;
     if(!primeira)f.i++;
     if(f.i>=f.linhas.length){m.fala=null;return}
     const [quem,texto]=f.linhas[f.i],p=people.find(p=>p.name===quem);
     f.ate=m.time+1.25+texto.length*.05;
     if(p){p.wave=1.04;som('neighbor',p.id)}else som('hover');
     f.ate+=fogo?.quem(quem)?.35:0;
   }
   function conversar(tipo,onde){
     const b=F.FALAS[tipo],id=classe();
     dizer(tipo+id,[...b.todos,...(b[id]||[])],onde);
   }
   // Balão pronto para a interface: quem fala, o texto e o ponto do mundo sobre a cabeça.
   function balao(){
     const f=m.fala;if(!f)return null;
     const [quem,texto]=f.linhas[f.i];
     if(quem==='H')return {texto,cor:MXAnimation.colors[classe()]||ivory,x:S.x,y:S.y-(S.sentado?76:58),lado:!!f.onde.alto};
     const p=people.find(p=>p.name===quem);
     const h=fogo?.quem(quem);
     if(h)return {nome:quem,texto,cor:h.cor||gold,x:h.x,y:h.y-(quem==='Arqueiro'?52:76)};
     if(p)return {nome:quem,texto,cor:p.color,x:p.x,y:p.y-57,p};
     return {nome:quem,texto,cor:f.onde.cor||gold,x:f.onde.x,y:f.onde.y-(f.onde.alto||72)};
   }
   // ── Ações ──
   function virar(x,y){const dx=x-S.x,dy=y-S.y;S.dir=abs(dx)>abs(dy)*1.1?(dx<0?'left':'right'):dy<0?'up':'down'}
   function golpear(o){virar(o.x,o.y-20);S.golpe={t:m.time,ang:Math.atan2(o.y-20-S.y,o.x-S.x)}}
   function sentar(o){
     const lado=fogo?fogo.lugar(o):S.x<o.x?-13:13;
     if(lado===null){fogo.ouvir();return}
     S.sentado={x:o.x+lado,desde:m.time,prosa:m.time+1.6};S.x=o.x+lado;S.y=o.y+16;S.dir='down';som('back');
   }
   function levantar(){if(S.sentado){S.sentado=null;m.fala=null}}
   function pancada(o){
     if(S.golpe&&m.time-S.golpe.t<GOLPE*.7)return;
     golpear(o);
     m.serie=m.time-(m.pancada??-9)<1.15?(m.serie||0)+1:1;m.pancada=m.time+GOLPE*.45;
     // A cada cinco seguidos, o golpe cruza como um crítico.
     m.acerto=globalThis.MXAcertos?.doHeroi(classe(),S.golpe.ang,{golpe:m.serie%3,critico:m.serie%5===0});
     som('hit');
     if(recorde('boneco',m.serie)&&m.serie>5&&m.serie%5===0)som('level');
     if(!m.fala&&(m.serie===1&&random()<.4||m.serie%6===0))conversar('boneco',{x:o.x,y:o.y,alto:88,cor:'#ffd486'});
   }
   function malhar(o){
     if(S.golpe&&m.time-S.golpe.t<GOLPE)return;
     golpear(o);m.malhada=m.time+GOLPE*.45;m.malhadas=(m.malhadas||0)+1;som('hit');som('coin');
     if(!m.fala&&m.malhadas%3===0)conversar('ferro',{x:o.x,y:o.y,alto:70});
   }
   function carinho(p){
     virar(p.x,p.y);m.afago={id:p.id,t:m.time};som('familiar',p.id);
     dizer('pet'+p.id,F.PETS[p.id]||[[['H','Quem é a coisa mais linda deste vale?']]],{x:p.x,y:p.y,alto:52,cor:PET_DEFS[p.id]?.color});
   }
   // ── Tiro ao alvo: uma linha trava o lado, outra trava a altura ──
   const alvo=coisas.find(k=>k.o.nome==='alvo').o,cristal=coisas.find(k=>k.o.nome==='pedestal').o;
   // A mira sai da borda e vai e volta sempre na mesma velocidade: no centro ela não foge do dedo.
   const varre=(vel,t)=>{const u=(m.time-t)*vel/(2*PI)%1;return (4*abs(u-.5)-1)*-(RAIO+4)};
   function atirar(){
     const k=m.mira;
     if(!k){
       m.fala=null;m.flechas=[];m.mira={fase:0,t:m.time,soma:0,vel:2.7,fim:0};S.dir='up';som('select');return;
     }
     if(k.fim){if(k.fim-m.time<2.8){m.mira=null;som('back')}return}     // um respiro para ler a nota
     if(k.voo)return;
     if(k.fase===0){k.x=varre(k.vel,k.t);k.fase=1;k.t=m.time;som('hover');return}
     k.y=varre(k.vel*1.12,k.t);k.voo=m.time;S.golpe={t:m.time,ang:-PI/2};som('cast');
   }
   function flecha(){
     const k=m.mira;
     if(!k)return;
     if(k.fim){if(m.time>k.fim)m.mira=null;return}
     if(!k.voo||m.time-k.voo<VOO)return;
     const d=hypot(k.x,k.y),v=pontos(d);
     // quem erra o alvo acerta a grama ao lado dele
     const n=m.flechas.length;
     k.voo=0;k.soma+=v;m.flechas.push(v?{x:2*R(k.x/2),y:2*R(k.y/2),v}:{x:(k.x<0?-1:1)*(32+n*8),y:36+n%2*4,v});k.ultimo={v,t:m.time};
     som(v>=8?'critical':v?'hit':'back');
     if(m.flechas.length<3){k.fase=0;k.t=m.time;k.vel+=.75;return}
     k.fim=m.time+3.4;k.novo=recorde('alvo',k.soma);
     if(k.novo)som('level');
     k.frase=F.PLACAR.find(([n])=>k.soma>=n)[1];
   }
   // ── O que está ao alcance ──
   const ocupado=()=>!!(m.mira||S.sentado);
   function alvoDe(k){
     const o=k.o,cheio=o.nome==='banco'&&fogo?.lugar(o)===null;
     return {id:'passatempo',vivo:true,rotulo:cheio?'Ouvir a conversa':k.rotulo,cor:k.cor,abrir(){
       if(o.nome==='alvo'){atirar();return}
       if(o.nome==='boneco'){pancada(o);return}
       if(o.nome==='bigorna'){malhar(o);return}
       if(m.fala){proxima();return}
       if(k.abrir){virar(o.x,o.y-10);k.abrir();return}
       if(o.nome==='banco'){sentar(o);return}
       virar(o.x,o.y-10);
       if(o.nome==='caldeirao')m.provou=m.time;
       if(o.nome==='pedestal')m.eco=m.time;
       conversar(k.falas,{x:o.x,y:o.y,alto:o.nome==='espantalho'?96:78,cor:k.cor});
     }};
   }
   const todas=()=>fogo?[...coisas,...fogo.coisas()]:coisas;
   function perto(){
     let melhor=null,menor=Infinity;
     for(const k of todas()){const d=hypot(S.x-k.x,S.y-k.y);if(d<k.raio&&d<menor){menor=d;melhor=alvoDe(k)}}
     for(const p of m.soltos||[]){
       const d=hypot(S.x-p.x,S.y-p.y);
       if(d<44&&d<menor){menor=d;melhor={id:'passatempo',vivo:true,rotulo:'Carinho em '+PET_DEFS[p.id].name,cor:PET_DEFS[p.id].color,abrir:()=>m.fala?proxima():carinho(p)}}
     }
     if(melhor&&m.fala&&!/boneco|ferro/i.test(melhor.rotulo)&&!m.mira)melhor.rotulo='Continuar';
     return melhor&&{alvo:melhor,d:menor};
   }
   // Sentado ou mirando, a ação da vez manda em tudo que estiver em volta.
   function preso(){
     if(S.sentado)return {id:'passatempo',vivo:true,rotulo:m.fala?'Continuar':'Levantar',cor:'#ffb347',abrir:()=>m.fala?proxima():levantar()};
     const k=m.mira;if(!k)return null;
     return {id:'passatempo',vivo:true,rotulo:k.fim?(k.soma>=18?'Boa!':k.soma?'Tá bom':'Droga!'):k.fase?'Soltar a flecha':'Travar o lado',cor:'#9fe08a',abrir:atirar};
   }
   function passo(dt,andou){
     if(andou){levantar();if(m.mira&&!m.mira.fim)m.mira=null}
     flecha();
     if(S.golpe&&m.time-S.golpe.t>GOLPE)S.golpe=null;
     const f=m.fala;
     if(f){
       if(hypot(S.x-f.x,S.y-f.y)>(f.raio||150))m.fala=null;
       else if(m.time>f.ate)proxima();
     }else if(S.sentado&&m.time>S.sentado.prosa&&!m.round){
       // No banco, os heróis falam da última partida; de vez em quando a vila também puxa assunto.
       S.sentado.vez=(S.sentado.vez||0)+1;
       if(S.sentado.vez%4===0||!fogo?.ouvir())conversar('banco',{x:S.x,y:S.y});
       S.sentado.prosa=m.time+22;
     }else if(!m.round&&!m.mira){const c=fogo?.estreia();if(c)falar(c,g.MXFogueira.FOGO,260)}
   }
   function sair(){levantar();m.mira=null;m.fala=null;S.golpe=null}
   // ── Desenho em cima da cena, em coordenadas do mundo ──
   function desenhar(c,quieto){
     const box=(x,y,w,h,cor)=>{c.fillStyle=cor;c.fillRect(R(x),R(y),w,h)};
     const k=m.mira,cx=alvo.x,cy=alvo.y-40;
     if(k&&!k.fim){
       const v=k.voo?(m.time-k.voo)/VOO:0;
       const x=k.fase||k.voo?k.x:varre(k.vel,k.t),y=k.voo?k.y:k.fase?varre(k.vel*1.12,k.t):0;
       if(!k.voo){
         for(let j=-34;j<=34;j+=4)box(cx+x-1,cy+j,2,2,k.fase?'#8a8f6a':ivory);
         if(k.fase){for(let j=-34;j<=34;j+=4)box(cx+j,cy+y-1,2,2,ivory);box(cx+x-3,cy+y-3,6,6,ink);box(cx+x-2,cy+y-2,4,4,gold)}
         box(cx+x-3,cy-42,6,3,gold);box(cx+x-1,cy-39,2,2,gold);
       }else{
         const u=min(1,v),fx=S.x+(cx+x-S.x)*u,fy=S.y-22+(cy+y-S.y+22)*u;
         box(fx-1,fy,2,14,honey);box(fx-1,fy-4,2,4,ivory);box(fx-3,fy+10,6,3,'#a83b48');
       }
     }
     for(const [t0,cor,x,y] of [[m.provou,'#fff2be',S.x,S.y-46],[m.eco,'#c598ff',cristal.x,cristal.y-68]]){
       const u=(m.time-(t0??-9))/1.5;if(u<0||u>1||quieto)continue;
       c.globalAlpha=1-u;
       for(let i=0;i<7;i++)box(x-9+i*3+sin(i*3+u*6)*4,y-u*(16+i%3*9),4,4-(i%2)*2,cor);
       c.globalAlpha=1;
     }
     const h=m.malhada,b=h!=null&&(m.time-h)/.55;
     if(h!=null&&b>=0&&b<1&&!quieto){
       const o=coisas.find(k=>k.o.nome==='bigorna').o;
       ForgeView.faiscas(ForgeView.pincel(c,o.x,o.y-1,2),0,-24,b,15,1.35);
     }
     const a=m.afago,z=a&&(m.time-a.t)/1.6,p=a&&(m.soltos||[]).find(p=>p.id===a.id);
     if(p&&z<1)for(let i=0;i<3;i++){
       const u=z*1.3-i*.16;if(u<0||u>1)continue;
       const x=p.x-14+i*14+R(sin(u*7+i)*2)*2,y=p.y-34-u*26;c.globalAlpha=1-u*.7;
       box(x-4,y-4,4,2,'#ff5267');box(x+2,y-4,4,2,'#ff5267');box(x-6,y-2,14,4,'#ff5267');box(x-4,y+2,10,2,'#ff5267');box(x-2,y+4,6,2,'#c63552');box(x-4,y-2,2,2,'#fff0cc');c.globalAlpha=1;
     }
   }
   // Risca de giz de onde se atira, com a marca dos dois pés.
   function chao(c){
     const {x,y}=LINHA;
     c.fillStyle='#d8c9a08c';for(let i=-22;i<22;i+=6)c.fillRect(x+i,y-6,4,2);
     c.fillStyle='#120f1e66';c.fillRect(x-9,y+4,6,8);c.fillRect(x+3,y+4,6,8);
   }
   // Placares curtos que a interface escreve por cima do objeto.
   function placar(){
     const k=m.mira;
     if(k)return {x:alvo.x,y:alvo.y-94,baixo:alvo.y+20,cor:'#9fe08a',texto:k.fim?k.soma+' de 30'+(k.novo?' · NOVO RECORDE!':' · recorde '+(marcas.alvo||0)):
       'Flecha '+(m.flechas.length+1)+' de 3 · '+k.soma+' pontos',frase:k.fim?k.frase:''};
     if(m.serie>1&&m.time-m.pancada<1.3){const o=coisas.find(k=>k.o.nome==='boneco').o;
       return {x:o.x,y:o.y-94,baixo:o.y+20,cor:'#ffd486',texto:m.serie+' golpes seguidos · recorde '+marcas.boneco}}
     return null;
   }
   m.jogos={falar,dizer};
   return {todas,perto,preso,passo,sair,ocupado,mirando:()=>!!m.mira,falando:()=>m.fala?.linhas[m.fala.i]?.[0]==='H',agir:atirar,desenhar,chao,balao,placar,coisas,pontos,progresso:()=>S.golpe?min(.99,(m.time-S.golpe.t)/GOLPE):null};
 }
 g.CampPassatempos={create,TIPOS,LINHA};
})(globalThis);
