/* Os itens da loja no corpo dos heróis. Cada item troca ou acrescenta pixels nas peças do boneco
   (herois-boneco.cjs), então acompanha o passo, o golpe, a morte e a volta sem animação própria.
   As posições são do desenho parado de cada classe: assets/heroes/<classe>/idle_*.png. */
const {Tela,rgb}=require('./escultor.cjs'),B=require('./herois-boneco.cjs'),{usar,ARMA}=B,{sin,cos,PI,round:R,floor:F,min,max,abs,hypot}=Math;
/* Contorno quase preto, e não preto: assim a peça se distingue do contorno do próprio herói quando o
   gerador compara os dois desenhos. */
const NANQUIM='#020204';
const COR={k:NANQUIM,w:'#ffffff',W:'#fdfadf',v:'#cdbb9a',V:'#8d7760',o:'#ffe98a',O:'#e8a92f',q:'#93591c',r:'#ff6a55',R:'#d3202e',d:'#741026',
 g:'#b6ff8a',G:'#45c24f',h:'#1c6a3b',b:'#a5ecff',B:'#3f8fe8',n:'#21407f',p:'#f7c4ff',P:'#b54be8',u:'#5a2090',s:'#eef4f7',S:'#9fafba',t:'#5a6672',T:'#2b323c',
 m:'#c98a4b',M:'#874d28',x:'#4a271c',c:'#8ff5e0',C:'#2aa79b',e:'#125560',f:'#ff9d2e',y:'#fff6c4'};
const S={
 coracao:['rr.RR','rwRRR','RRRRd','.RRd.','..d..'],
 coracaozinho:['r.R','RRd','.d.'],
 gema:['.o.','ogO','oGO','.q.'],
 gemona:['.oOo.','OgGGO','OgGhO','.OhO.','..q..'],
 ima:['.rRR.','rRRRd','rR.Rd','R...d','w...s'],
 imazinho:['.rR.','R..d','w..s'],
 coxa:['..mmM.','.mmMMx','.mMMMx','..MMx.','.Wx...','WW....'],
 saco:['..M.x..','...o...','..mMx..','.mMMMx.','mMMoMMx','mMoOqMx','mMMqMxx','.MMMxx.'],
 trevo:['.o.O.','oOqOO','.qoq.','oOqOq','.O.q.','..q..'],
 asa:['s...','ws..','wws.','.wsS'],
 // Mago
 nucleo:['..p..','.pwP.','pwpPu','.PPu.','..u..'],
 ampulheta:['oOOOq','.smS.','..o..','.sOS.','oOOOq'],
 livro:['nBBBBW','nBoOBv','nBOqBv','nBBBBv','nBBBBv','nnnnnV'],
 cristais:['...w...','..bB.w.','..bB.bB','w.bBnbB','bBbBnBn','bBnBnnn'],
 cristalzinho:['..w.','w.bB','bBbn','Bnnn'],
 olho:['..oOO..','.owwwO.','owPpuwO','.OwuwO.','..OOq..'],
 // Guerreiro
 medalhao:['..ooO..','.oBBBO.','oBbwBnO','oBwwwnO','OBBwnnq','.OBnnq.','..Oqq..'],
 pedra:['..m..','sSSSt','SSSSt','tSStT'],
 brasao:['..s..','.sSt.','sSwSt','.SSt.','..t..','..t..'],
 brasaozao:['....s....','...sSt...','.s.sSt.s.','sSssSttSt','sSSSwSSSt','.t.SSt.t.','...SSt...','...SSt...','....t....'],
 // Arqueiro
 alvo:['.rRr.','RwwwR','RwrwR','RwwwR','.dRd.'],
 luneta:['.oOOq.','oRRrRO','ORrwRO','ORRRdq','.OOqq.'],
 bico:['..o..','.oOq.','.oOq.','..q..'],
 pontas:['r.r.r','R.R.R','d.d.d'],
 // Viking
 chifre:['.....OO','W...vVO','Wv.vvVO','WvvvVV.','.vvVV..','..VV...'],
 caneca:['wwWww.','mMmMxq','OOOOq.q','mMmMx.q','OOOOqq','mMmMx.'],
 runa:['r.r','rr.','r.r'],
 olhodouro:['..oOO..','.oyyyO.','oyOkOyq','.OyyyO.','..Oqq..'],
 // Necromante
 frasco:['.mMx.','.ooq.','.s.S.','sgGGS','gwGGh','gGGGh','.Ghh.'],
 caveira:['WWWWv','WkWkv','WWkWv','.vkv.'],
 ossos:['W......','vW.WWW.','.vWWWWv','.WWWWWv','.WkWkWv','.vWkWvV','..vWvV.','..V.V..'],
 coroa:['......W......','W..W..Wv..W..W','Wv.Wv.Wv.Wv.Wv','WvWWvWWvWWvWWv','oOoOoOgGOoOoOq'],
 pingos:['r..R.r','R..d.R','d....d']
};
const lum=(r,g,b)=>r*.3+g*.59+b*.11;
const pele=(x,y,[r,g])=>r>140&&r>g+22&&g>62;
/* As ferramentas de vestir, para uma vista de uma classe. */
function kit(cls,P,dir){
 const copia=t=>Object.assign(new Tela(t.w,t.h),{d:t.d.slice()}),Q={...P,extras:{costas:[],ombros:[]}};
 for(const n in P)if(P[n] instanceof Tela)Q[n]=copia(P[n]);
 const alvo=t=>typeof t==='string'?Q[t]:t,K={cls,dir,Q,down:dir==='down',up:dir==='up',side:dir==='side'};
 /* Cola um desenho com o contorno preto da arte. vira espelha; atras só pinta onde estava vazio. */
 K.poe=(t,nome,x,y,o={})=>{
  const l=typeof nome==='string'?S[nome]:nome,q=alvo(t),n=max(...l.map(s=>s.length)),em=(i,j)=>{const c=l[j]?.[o.vira?n-1-i:i];return c&&c!=='.'?c:null};
  const pinta=(a,b,c)=>{if(!(o.atras&&q.cheio(a,b)))q.ponto(a,b,c)};
  if(!o.liso)for(let j=-1;j<=l.length;j++)for(let i=-1;i<=n;i++)if(!em(i,j)&&(em(i-1,j)||em(i+1,j)||em(i,j-1)||em(i,j+1)))pinta(x+i,y+j,NANQUIM);
  for(let j=0;j<l.length;j++)for(let i=0;i<n;i++){const c=em(i,j);if(c)pinta(x+i,y+j,COR[c])}
  return K;
 };
 /* Troca a cor sem mudar o desenho: o claro e o escuro de cada pixel escolhem o tom da rampa nova. */
 K.tinge=(t,rampa,so=()=>true)=>{
  const q=alvo(t),l=[];
  for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++){const i=(y*q.w+x)*4;if(!q.d[i+3])continue;const c=[q.d[i],q.d[i+1],q.d[i+2]],v=lum(...c);if(v>13&&so(x,y,c,v))l.push([x,y,v])}
  const a=min(...l.map(p=>p[2])),b=max(...l.map(p=>p[2]));
  for(const [x,y,v] of l)q.ponto(x,y,rampa[min(rampa.length-1,F((v-a)/(b-a+1)*rampa.length))]);return K;
 };
 /* Peça nova, por fora do corpo: 'costas' ou 'ombros'. */
 K.nova=(onde,o={})=>{const t=new Tela(P.arte.w+16,P.arte.h);Q.extras[onde].push({...o,t});return t};
 K.atras=(nome,x,y,o)=>K.poe(K.nova('costas'),nome,x,y,o);
 K.fio=(t,p,cs=['#e8a92f','#93591c'])=>{const q=alvo(t);let n=0;for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],m=max(abs(c-a),abs(d-b));for(let k=0;k<=m;k++)q.ponto(a+(c-a)*k/(m||1),b+(d-b)*k/(m||1),cs[n++%2])}return K};
 /* Capa: um pano preso no ombro, com dobras e barra. */
 K.capa=(p,y0,rampa,{barra,estrelas,rasga}={})=>{
  const t=K.nova('costas',{pano:y0}),b0=max(...p.map(q=>q[1])),xs=p.map(q=>q[0]),e=min(...xs),d=max(...xs);
  t.peca(NANQUIM,q=>q.poli(p.flat(),(x,y)=>{
   const u=(x-e)/(d-e)*2-1,b=b0-(rasga?0:R(u*u*2.6+sin(x*1.15)*.5));if(y>b)return null;
   if(rasga&&y>b-5&&(x*7+3)%5>b-y)return null;
   if(barra&&!rasga&&y>=b-2)return barra[y>=b-1?1:0];
   if(estrelas&&(x*13+y*29)%37===0)return '#ffffff';if(estrelas&&(x*17+y*11)%43===5)return '#8ff5e0';
   return rampa[max(0,min(rampa.length-1,F((sin(x*1.15+y*.09)*.5+.5)*rampa.length)))];
  }));return t;
 };
 return K;
}
const LUVA={rampa:['#1f4f86','#4fa3df','#a5ecff','#ffffff'],m:['#3a82c4','#7cc6f2','#ffffff']};
const BOTA=['#0f3d47','#1f8f89','#8ff5e0'];
/* Onde cada item que serve para todos encaixa em cada herói. */
const LUGAR={
 mage:{pe:41,
  down:{corrente:[[20,26],[25,30],[30,26]],gema:[24,28],peito:['coracaozinho',29,28],fivela:[23,34],coxa:['tronco',29,35],saco:[9,34],trevo:['cab',28,11],asas:[[13,39],[34,39,1]]},
  side:{gema:[21,27],peito:['coracaozinho',24,27],fivela:[21,34],coxa:['tronco',27,34],saco:[31,33],trevo:['cab',27,11],asas:[[27,41,1]]},
  up:{coxa:['tronco',17,36],saco:[24,32],trevo:['cab',19,11],asas:[[13,40],[32,40,1]]}},
 warrior:{pe:50,
  down:{corrente:[[28,29],[34,32],[40,29]],gema:[33,30],peito:['coracao',38,33],fivela:[32,40],coxa:['tronco',38,42],saco:[48,43],trevo:['cab',27,16],asas:[[18,51],[46,51,1]]},
  side:{gema:[26,30],peito:['coracaozinho',27,35],fivela:[26,40],coxa:['tronco',30,43],saco:[41,40],trevo:['cab',33,17],asas:[[39,51,1]]},
  up:{coxa:['costas',14,45],saco:[42,42],trevo:['cab',27,16],asas:[[18,50],[46,50,1]]}},
 archer:{pe:46,
  down:{corrente:[[27,29],[32,32],[37,29]],gema:[31,30],peito:['coracaozinho',36,32],fivela:[30,37],coxa:['tronco',35,40],saco:[45,35],trevo:['cab',37,12],asas:[[20,45],[41,45,1]]},
  side:{gema:[22,30],peito:['coracaozinho',24,32],fivela:[22,38],coxa:['tronco',28,39],saco:[38,36],trevo:['cab',29,13],asas:[[33,45,1]]},
  up:{coxa:['tronco',18,35],saco:[34,34],trevo:['cab',22,13],asas:[[19,45],[37,45,1]]}},
 viking:{pe:51,
  down:{gema:[32,36],peito:['coracao',38,38],fivela:[31,41],coxa:['costas',50,42],saco:[11,41],trevo:['cab',37,18],asas:[[21,51],[44,51,1]]},
  side:{gema:[26,35],peito:['coracaozinho',29,39],fivela:[27,42],coxa:['tronco',30,44],saco:[40,42],trevo:['cab',34,20],asas:[[37,51,1]]},
  up:{coxa:['costas',14,45],saco:[31,41],trevo:['cab',27,18],asas:[[22,50],[43,50,1]]}},
 necromancer:{pe:50,
  down:{corrente:[[25,31],[32,33],[39,31]],gema:[31,31],peito:['coracaozinho',37,34],fivela:[30,43],coxa:['costas',45,42],saco:[13,43],trevo:['cab',23,17],asas:[[20,48],[40,48,1]]},
  side:{gema:[25,31],peito:['coracaozinho',29,35],fivela:[26,42],coxa:['tronco',32,42],saco:[36,40],trevo:['cab',32,15],asas:[[36,49,1]]},
  up:{coxa:['costas',13,43],saco:[29,41],trevo:['cab',24,17],asas:[[20,48],[40,48,1]]}}
};
/* A mão do desenho parado; a do golpe é a M de BRACO. */
const ehMao=cls=>cls==='warrior'?(x,y,c,v)=>y>=41&&v>40:cls==='mage'?(x,y,[r,g,b])=>r>b+30&&r>110:pele;
const TODOS={
 universal_light_boots:{veste(K,L){const y=LUGAR[K.cls].pe;for(const p of ['pD','pE']){K.tinge(p,BOTA,(a,b)=>b>=y);}for(const [x,j,v] of L.asas||[])K.poe(v||K.side?'pD':K.up?'pE':'pD','asa',x,j,{vira:v})}},
 universal_agile_gloves:{veste(K){for(const p of ['bD','bE'])K.tinge(p,LUVA.rampa,ehMao(K.cls))},braco:{m:LUVA.m}},
 universal_red_heart:{veste(K,L){if(L.peito)K.poe('tronco',...L.peito)}},
 universal_luck_amulet:{veste(K,L){const t=K.cls==='viking'?'cab':'tronco';if(L.corrente)K.fio(t,L.corrente);if(L.gema)K.poe(t,'gema',...L.gema)}},
 universal_runic_magnet:{veste(K,L){if(L.fivela)K.poe('tronco','ima',...L.fivela)}},
 universal_combat_ration:{veste(K,L){if(!L.coxa)return;const [t,x,y]=L.coxa;if(t==='costas')K.atras('coxa',x,y);else K.poe(t,'coxa',x,y)}},
 universal_merchant_bag:{veste(K,L){K.atras('saco',...L.saco)}},
 universal_golden_clover:{veste(K,L){K.poe(L.trevo[0],'trevo',L.trevo[1],L.trevo[2])}}
};
/* Duas metades: brasa de um lado, gelo do outro. */
const doisElementos=(q,x,y)=>{const fogo=x+sin(y*.9)*1.2<0;return q<.34?'#ffffff':fogo?(q<.62?'#ffe36c':q<.95?'#ff7a1f':'#c22a12'):(q<.62?'#c9f6ff':q<.95?'#3fa4f0':'#2257b0')};
const DOCLASSE={
 mage:{
  mage_arcane_core:{veste(K){
   // A fita do chapéu acende, com o núcleo na frente.
   K.tinge('cab',['#b54be8','#f7c4ff','#ffffff'],(x,y,[r,g,b])=>y>=11&&y<=16&&r>b+18&&x>16&&x<37);
   if(K.down)K.poe('cab','nucleo',22,12);if(K.side)K.poe('cab','nucleo',20,11)}},
  mage_spellbook:{veste(K){if(K.down)K.poe(K.nova('ombros'),'livro',34,33);if(K.side)K.poe('tronco','livro',25,34);if(K.up)K.atras('livro',11,33)}},
  mage_elemental_orb:{orbe:doisElementos,veste(K){const m=K.Q.orbe.limites(),cx=(m.l+m.r)/2,cy=(m.t+m.b)/2;for(let y=m.t;y<=m.b;y++)for(let x=m.l;x<=m.r;x++){const i=(y*K.Q.orbe.w+x)*4;if(K.Q.orbe.d[i+3]&&lum(K.Q.orbe.d[i],K.Q.orbe.d[i+1],K.Q.orbe.d[i+2])>30)K.Q.orbe.ponto(x,y,doisElementos(hypot(x-cx,y-cy)/((m.r-m.l)/2),x-cx,y-cy))}}},
  mage_arcane_hourglass:{veste(K){if(K.down)K.poe('tronco','ampulheta',17,34);if(K.side)K.poe('tronco','ampulheta',20,35)}},
  mage_astral_cloak:{veste(K){
   const c=['#141a4a','#1f2a70','#2f4199'],o={estrelas:1,barra:['#8ff5e0','#e8a92f']};
   if(K.down)K.capa([[17,25],[33,25],[38,34],[41,44],[9,44],[12,34]],27,c,o);
   if(K.side)K.capa([[25,25],[30,25],[35,33],[39,44],[25,44],[24,33]],27,c,o);
   if(K.up)K.capa([[17,24],[31,24],[36,34],[38,43],[10,43],[12,34]],27,c,o)}},
  mage_mana_fragment:{veste(K){const t=K.nova('ombros');if(K.down){K.poe(t,'cristais',32,22);K.poe(t,'cristalzinho',15,24)}if(K.side)K.poe(t,'cristais',25,22);if(K.up){K.poe(t,'cristais',11,23,{vira:1});K.poe(t,'cristalzinho',30,24)}}},
  mage_arcane_eye:{veste(K){if(K.down)K.poe('cab','olho',21,6);if(K.side)K.poe('cab','olho',23,6)}},
  mage_rune_circle:{veste(K){
   // Runas acesas na barra da túnica.
   const y0=K.down?39:40,g=['c.cc.','cc..c','.c.cc'];
   K.tinge('tronco',['#2aa79b','#8ff5e0','#ffffff'],(x,y,[r,g2,b])=>y>=35&&r>b+30);
   const m=K.Q.tronco.limites();for(let x=m.l+1;x<m.r;x++)for(let j=0;j<3;j++)if(g[j][(x-m.l)%5]==='c'){const i=((y0-3+j)*K.Q.tronco.w+x)*4;if(K.Q.tronco.d[i+3]&&lum(K.Q.tronco.d[i],K.Q.tronco.d[i+1],K.Q.tronco.d[i+2])>20)K.Q.tronco.ponto(x,y0-3+j,(x+j)%3?'#2aa79b':'#8ff5e0')}}}
 },
 warrior:{
  warrior_reinforced_plate:{veste(K){
   // As ombreiras e o peito viram ouro; o resto da armadura continua de aço.
   const a=K.down?[[16,21,29,34],[40,21,52,34],[28,30,40,33]]:K.side?[[30,24,43,36],[24,30,29,33]]:[[15,20,27,33],[41,20,52,33]];
   const ouro=['#5e3413','#a8671c','#e8a92f','#ffe98a','#fffbe0'];
   K.tinge('tronco',ouro,(x,y,[r,g])=>r<g+30&&a.some(q=>x>=q[0]&&x<=q[2]&&y>=q[1]&&y<=q[3]));
   K.tinge('cab',ouro,(x,y,[r,g],v)=>r<g+30&&(K.down?y>=14&&y<=20||abs(x-34)<=1:K.side?y>=13&&y<=20:y>=22))}},
  warrior_whetstone:{veste(K){if(K.down)K.poe('tronco','pedra',25,42);if(K.side)K.poe('tronco','pedra',33,44)},arma:c=>c==='#fbfef1'?'#ffffff':c==='#e3e6dd'?'#b9f1ff':c==='#9aa1a2'?'#3fa4f0':c},
  warrior_gauntlet:{braco:{b:['#4a0f1c','#a01f2c','#e0503f','#ffc09a'],chapa:1},veste(K){
   for(const p of ['bD','bE']){K.tinge(p,['#4a0f1c','#a01f2c','#e0503f','#ffc09a'],(x,y)=>y>=37&&y<43);const m=K.Q[p].limites();if(m.r<0||K.side)continue;const e=p==='bD'!==K.up?m.l:m.r;for(const y of [37,40])K.Q[p].ponto(e,y,'#fdfadf')}}},
  warrior_guardian_medallion:{veste(K){if(K.down)K.poe('tronco','medalhao',31,33);if(K.side)K.poe('tronco',['oO.','BBO','wBO','wwq','Bnq','Oq.'],25,33)}},
  warrior_broken_shield:{veste(K){
   const disco=(cx,cy,rx,ry)=>{const t=K.nova('costas');t.peca(NANQUIM,p=>{for(let y=F(cy-ry);y<=cy+ry;y++)for(let x=F(cx-rx);x<=cx+rx;x++){
    const u=(x-cx)/(rx+.3),v=(y-cy)/(ry+.3),q=hypot(u,v);if(q>1)continue;
    // Falta um naco em cima, e uma rachadura desce até o meio.
    const a=Math.atan2(v,u);if(q>.42+.1*((x+y)%2)&&a>-1.25&&a<-.45)continue;
    p.ponto(x,y,q>.84?(u+v<0?'#9fafba':'#5a6672'):q<.26?(u+v<0?'#eef4f7':'#9fafba'):abs(x-cx+(y-cy)*.4)<.6&&v>-.1&&v<.6?'#2b1610':F(x-cx+20)%4===0?'#4a271c':u+v<0?'#c98a4b':'#874d28')}})};
   if(K.down)disco(48,23,9,9);if(K.side)disco(44,33,4,10);if(K.up)disco(34,36,9.5,9.5)}},
  warrior_heavy_boots:{veste(K){for(const p of ['pD','pE']){K.tinge(p,['#3d2413','#7a4a1f','#c08a3a','#ffe9a8'],(x,y)=>y>=46);const m=K.Q[p].limites();if(m.r<0)continue;for(let x=m.l+1;x<m.r;x++)if(K.Q[p].cheio(x,m.b-1))K.Q[p].ponto(x,m.b-1,x%3?'#2b323c':'#9fafba')}}},
  warrior_iron_emblem:{veste(K){if(K.down)K.poe('tronco','brasao',32,44);if(K.side){K.poe('tronco',['.s','sS','wS','.t'],26,44)}if(K.up)K.poe('tronco','brasaozao',30,39)}},
  warrior_titan_heart:{veste(K){
   // Rachaduras em brasa entre as placas: o coração brilhando por dentro.
   const l=K.down?[[29,33],[30,34],[30,35],[29,36],[39,38],[40,39],[31,39],[32,40],[37,40],[25,45],[26,46],[26,47],[42,45],[41,46],[41,47],[24,30],[25,31],[44,30],[43,31]]:K.side?[[29,34],[30,35],[30,36],[29,37],[35,26],[36,27],[34,43],[35,44],[35,45],[38,31],[37,32],[29,39]]:[[19,24],[20,25],[20,26],[49,24],[48,25],[48,26],[23,30],[45,30]];
   l.forEach(([x,y],i)=>{K.Q.tronco.ponto(x,y,i%3===1?'#fff6c4':'#ff9d2e')});
   K.tinge('cab',['#ff9d2e','#fff6c4'],(x,y,[r,g])=>y>=20&&r>g+80);}}
 },
 archer:{
  archer_shooter_glove:{braco:{b:['#4a0f1c','#8f1d2c','#d9473a'],punho:'#ffe98a'},veste(K){for(const p of ['bD','bE'])K.tinge(p,['#4a0f1c','#8f1d2c','#d9473a','#ffe98a'],(x,y,c)=>y>=34&&y<=38&&!pele(x,y,c)||y>=34&&y<38)}},
  archer_eagle_eye:{veste(K){
   K.tinge('cab',['#ff9d2e','#fff6c4'],(x,y,[r,g,b])=>g>170&&r<150&&b<110&&y>=19);
   if(K.down){K.poe('cab','bico',30,13);K.poe('cab',['W..','vW.','VvW','.Vv'],25,12);K.poe('cab',['W..','vW.','VvW','.Vv'],37,12,{vira:1})}
   if(K.side){K.poe('cab',['oO.','oOO','.oq','.q.'],17,14);K.poe('cab',['..Wv','WWvV','.vV.'],21,12)}
   if(K.up)K.poe('cab',['W.W.W','vWvWv','.vVv.'],26,12)}},
  archer_reinforced_quiver:{veste(K){
   // Três flechas compridas em leque, saindo da boca da aljava.
   const leque=(x,y,a)=>{const t=new Tela(K.Q.tronco.w,K.Q.tronco.h);for(const [d,n] of [[-.62,10],[.62,10],[0,13]])t.peca(NANQUIM,p=>{const u=sin(a+d),v=-cos(a+d);for(let i=0;i<=n;i+=.5){const X=x+u*i,Y=y+v*i,pena=i>n-4.5;p.ponto(X,Y,pena?'#ffffff':'#c98a4b');if(pena&&i<n-.5){p.ponto(X-v,Y+u,'#ff6a55');p.ponto(X+v,Y-u,'#d3202e')}}});
    for(let j=0;j<t.h;j++)for(let i=0;i<t.w;i++)if(t.cheio(i,j)&&!K.Q.tronco.cheio(i,j)){const k=(j*t.w+i)*4;K.Q.tronco.ponto(i,j,[t.d[k],t.d[k+1],t.d[k+2],255])}};
   if(K.down){leque(18,21,-.55);K.poe('tronco',['oOq'],20,24)}
   if(K.side){leque(40,20,.42);K.tinge('tronco',['#93591c','#e8a92f','#ffe98a'],(x,y)=>x>=34&&(y===26||y===29))}
   if(K.up){leque(40,20,.5);for(const [x,y] of [[36,26],[31,33],[26,39]])K.poe('tronco',['oO','.Oq'],x,y,{liso:1})}}},
  archer_wind_feather:{veste(K){
   // Uma pena comprida presa no capuz, soprada para trás.
   const pena=(x0,y0,x1,y1,s)=>{const n=16,t=new Tela(K.Q.cab.w,K.Q.cab.h);t.peca(NANQUIM,p=>{for(let i=0;i<=n;i++){const k=i/n,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k-sin(k*PI)*3*s,l=sin(min(1,k*1.15)*PI)*2.4;for(let j=-R(l);j<=R(l);j++)p.ponto(x,y+j,j===0?'#2aa79b':k>.72?'#2aa79b':j<0?'#ffffff':'#8ff5e0')}});for(let i=0;i<t.d.length;i+=4)if(t.d[i+3]&&!K.Q.cab.d[i+3])for(let b=0;b<4;b++)K.Q.cab.d[i+b]=t.d[i+b]};
   if(K.down)pena(39,13,52,6,1);if(K.side)pena(24,13,33,1,-.6);if(K.up)pena(20,14,7,7,1)}},
  archer_hunter_sight:{veste(K){if(K.down)K.poe('cab','luneta',33,21);if(K.side){K.poe('cab',['oOq','rRO','wrO','oqq'],18,20)}if(K.up)K.fio('cab',[[20,23],[37,21]],['#4a271c','#874d28'])}},
  archer_serrated_tip:{arma:c=>c==='#fbcb8b'||c==='#fdfadf'?'#ff4a3d':c==='#c8da4b'?'#ff8a6b':c,veste(K){
   if(K.down)K.poe('tronco','pontas',25,40);if(K.side)K.poe('tronco',['r.r','R.R','d.d'],22,41);
   K.tinge('tronco',['#d3202e','#ff6a55','#ffd0c0'],K.down?(x,y,c,v)=>x<24&&y<22&&v>90:K.side?(x,y,c,v)=>x>37&&y<24&&v>90:(x,y,c,v)=>x>37&&y<23&&v>90)}},
  archer_precision_medallion:{veste(K){if(K.down)K.poe('tronco','alvo',30,33);if(K.side)K.poe('tronco',['rR','ww','rw','ww','dR'],22,34)}},
  archer_hunter_steps:{veste(K){for(const p of ['pD','pE']){const m=K.Q[p].limites();if(m.r<0)continue;const y=K.up?46:44;for(let x=m.l+1;x<m.r;x++){if(K.Q[p].cheio(x,y))K.Q[p].ponto(x,y,x%2?'#fdfadf':'#cdbb9a');if(K.Q[p].cheio(x,y+1))K.Q[p].ponto(x,y+1,x%2?'#cdbb9a':'#8d7760')}}}}
 },
 viking:{
  viking_war_horn:{veste(K){if(K.down)K.poe('tronco','chifre',23,42);if(K.side)K.poe(K.nova('ombros',{y:44}),'chifre',36,38,{vira:1});if(K.up)K.poe('tronco','chifre',36,42)}},
  viking_mead_mug:{veste(K){if(K.down)K.poe('tronco','caneca',38,42);if(K.side)K.poe('tronco','caneca',27,45);if(K.up)K.atras('caneca',46,46)}},
  viking_blood_rune:{veste(K){
   if(K.down){K.poe('tronco','runa',21,31,{liso:1});K.poe('tronco','runa',44,31,{liso:1,vira:1});K.poe('tronco','runa',32,46,{liso:1})}
   if(K.side)K.poe('tronco','runa',35,32,{liso:1});if(K.up){K.poe('tronco','runa',21,31,{liso:1});K.poe('tronco','runa',44,31,{liso:1,vira:1})}},
   arma:c=>c==='#5b6770'?'#a01f2c':c==='#9cafb5'?'#d3202e':c==='#cbd8d8'?'#ff8a6b':c},
  viking_odin_eye:{veste(K){if(K.down)K.poe('cab','olhodouro',31,16);if(K.side)K.poe('cab',['.oO','oyO','okO','oyq','.Oq'],25,17)}},
  viking_berserker_fury:{veste(K){
   // Olhos e pontas dos chifres em brasa, e pintura de guerra no rosto e nos braços.
   K.tinge('cab',['#ff9d2e','#fff6c4'],(x,y,c,v)=>K.down&&y>=26&&y<=28&&v>225||K.side&&y===27&&v>225);
   const m=K.Q.cab.limites();K.tinge('cab',['#a01f2c','#ff5a2e','#ffd98a'],(x,y,[r,g,b],v)=>y<=m.t+5&&v>110&&r>b+8);
   K.tinge('cab',['#a01f2c','#d3202e'],(x,y,c,v)=>pele(x,y,c)&&(K.down?y===29:y===30));
   for(const p of ['bD','bE'])K.tinge(p,['#a01f2c','#ff5a2e'],(x,y)=>y===40||y===42)}},
  viking_thor_totem:{veste(K){
   // Martelo de guerra preso nas costas, com o raio na cabeça dele.
   const t=K.nova('costas'),faz=(x,y,X,Y)=>{const n=hypot(X-x,Y-y),u=(X-x)/n,v=(Y-y)/n,em=(a,b)=>[x+u*a-v*b,y+v*a+u*b];
    t.peca(NANQUIM,p=>{p.linha(x,y,X,Y,'#874d28',2);p.linha(x,y,X,Y,'#c98a4b',1)});
    t.peca(NANQUIM,p=>p.poli([...em(-4,-6),...em(-4,6),...em(3,6),...em(3,-6)],(a,b)=>{const q=(a-x)*-v+(b-y)*u,r=(a-x)*u+(b-y)*v;return abs(q)>4.4?'#e8a92f':r<-1.6?'#eef4f7':r<1.2?'#9fafba':'#5a6672'}));
    // O raio gravado no aço.
    for(const [a,b,c] of [[-3,1,0],[-2,0,1],[-1,-1,0],[-1,0,1],[-1,1,0],[0,0,1],[1,-1,0],[2,0,1]])t.ponto(...em(a,b),c?'#ffffff':'#7cd8ff')};
   if(K.down)faz(17,24,30,46);if(K.side)faz(45,28,38,48);if(K.up)faz(47,24,26,46)}},
  viking_frozen_beard:{veste(K){
   K.tinge('cab',['#1d4f86','#3f8fd0','#8fdcff','#e6fbff'],(x,y,[r,g,b])=>y>=(K.up?26:25)&&r>b+40&&!(pele(x,y,[r,g,b])&&b>85));
   if(K.down)for(const [x,y,n] of [[29,37,3],[31,40,3],[34,41,4],[37,39,3],[39,36,2]])for(let j=0;j<n;j++)K.Q.cab.ponto(x,y+j,j===n-1?'#ffffff':'#8fdcff');
   if(K.side)for(const [x,y,n] of [[24,39,4],[26,38,3],[28,37,3]])for(let j=0;j<n;j++)K.Q.cab.ponto(x,y+j,j===n-1?'#ffffff':'#8fdcff')}},
  viking_valhalla_heart:{veste(K){
   const c=['#1c2f78','#2b4bb0','#4a78dd'],o={barra:['#ffe98a','#e8a92f']};
   if(K.down)K.capa([[21,31],[47,31],[53,42],[56,55],[12,55],[15,42]],34,c,o);
   if(K.side)K.capa([[36,31],[41,31],[46,42],[50,55],[33,55],[34,42]],34,c,o);
   if(K.up){K.capa([[20,32],[48,32],[52,43],[54,54],[14,54],[16,43]],34,c,o);K.poe(K.nova('costas'),['.OO.OO.','OrrORRO','OrwRRRO','.ORRdO.','..OdO..','...O...'],31,35)}
   if(K.down){K.poe('tronco','coracaozinho',24,34)}}}
 },
 necromancer:{
  necromancer_soul_reservoir:{veste(K){if(K.down)K.poe('tronco','frasco',23,41);if(K.side)K.poe(K.nova('ombros',{y:42}),'frasco',28,42);if(K.up)K.poe('tronco','frasco',36,41)}},
  necromancer_profane_army:{veste(K){
   // Estandarte rasgado nas costas.
   const t=K.nova('costas'),faz=(x,s,y0)=>{t.peca(NANQUIM,p=>{p.linha(x,y0,x,45,'#874d28',1);p.ponto(x,y0-1,'#ffe98a');p.ponto(x,y0-2,'#e8a92f')});
    t.peca(NANQUIM,p=>{for(let i=1;i<=11;i++)for(let j=0;j<11-(i>8?(i*5%4):0);j++)p.ponto(x+s*i,y0+1+j+R(sin(i*.7)*.8),j<1?'#e8a92f':sin(i*1.1)>.2?'#5a2090':'#7a34b8')});
    S.caveira.forEach((l,j)=>[...l].forEach((c,i)=>{if(c!=='.')t.ponto(x+s*6-2+i,y0+4+j,c==='k'?'#2a0d47':COR[c])}))};
   if(K.down)faz(45,1,6);if(K.side)faz(41,1,5);if(K.up)faz(19,-1,6)}},
  necromancer_reinforced_bones:{veste(K){const t=K.nova('ombros');if(K.down){K.poe(t,'ossos',15,28);K.poe(t,'ossos',42,28,{vira:1})}if(K.side)K.poe(t,'ossos',29,29,{vira:1});if(K.up){K.poe(t,['W......','vW.WWW.','.vWWWWv','.WWWWWv','.WWWWWv','.vWWWvV','..vVV..'],15,28);K.poe(t,['W......','vW.WWW.','.vWWWWv','.WWWWWv','.WWWWWv','.vWWWvV','..vVV..'],42,28,{vira:1})}}},
  necromancer_command_dead:{veste(K){K.poe('cab',K.up||K.side?S.coroa.map((l,j)=>j===4?K.up?'oOoOoOoOoOoOoq':'gGoOoOoOoOoOoq':l):S.coroa,K.side?26:25,K.side?8:9)}},
  necromancer_soul_harvest:{veste(K){
   // As costuras verdes acendem e soltam almas pequenas na barra.
   for(const p of ['tronco','bD','bE'])K.tinge(p,['#45c24f','#b6ff8a','#ffffff'],(x,y,[r,g,b])=>g>r+22&&g>b+12&&g>90);
   const l=K.down?[[25,46],[31,47],[38,46]]:K.side?[[29,46],[35,46]]:[[25,45],[32,46],[39,45]];for(const [x,y] of l){K.Q.tronco.ponto(x,y,'#ffffff');K.Q.tronco.ponto(x,y-1,'#b6ff8a');K.Q.tronco.ponto(x-1,y,'#45c24f');K.Q.tronco.ponto(x+1,y-2,'#45c24f')}}},
  necromancer_corpse_master:{veste(K){if(K.down){K.poe('tronco','caveira',36,41);K.poe('tronco','caveira',38,45)}if(K.side)K.poe('tronco','caveira',26,44);if(K.up){K.poe('tronco','caveira',24,41);K.poe('tronco','caveira',30,42)}}},
  necromancer_blood_pact:{veste(K){
   K.tinge('tronco',['#5a0c1c','#a3182a','#e8413c'],(x,y,[r,g,b])=>y>=27&&y<=36&&r>g+18&&b>g+18);
   if(K.down){K.poe('tronco','pingos',22,34,{liso:1});K.poe('tronco','pingos',36,34,{liso:1,vira:1})}if(K.side)K.poe('tronco','pingos',31,34,{liso:1});if(K.up)K.poe('tronco','pingos',29,36,{liso:1})}},
  necromancer_last_breath:{veste(K){
   const c=['#2a1240','#43206a','#6a3a9c'],o={rasga:1};
   if(K.down)K.capa([[22,31],[42,31],[49,42],[52,53],[12,53],[15,42]],34,c,o);
   if(K.side)K.capa([[34,31],[40,31],[45,42],[49,53],[32,53],[32,42]],34,c,o);
   if(K.up)K.capa([[21,31],[43,31],[48,42],[50,51],[14,51],[16,42]],34,c,o)}}
 }
};
/* Do que fica mais fundo ao que fica por cima. É também a ordem em que o jogo cola as peças. */
const CLASSES=['mage','warrior','archer','viking','necromancer'];
const FUNDO=['mage_astral_cloak','viking_valhalla_heart','necromancer_last_breath','necromancer_profane_army','viking_thor_totem','warrior_iron_emblem','warrior_broken_shield','universal_merchant_bag','universal_light_boots','universal_agile_gloves'];
const TARDE=['universal_luck_amulet','universal_runic_magnet','universal_golden_clover'];
function ordem(cls){
 const l=[...Object.keys(DOCLASSE[cls]),...Object.keys(TODOS)],peso=i=>FUNDO.includes(i)?FUNDO.indexOf(i)-99:TARDE.includes(i)?99+TARDE.indexOf(i):0;
 return l.map((id,n)=>[id,peso(id),n]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(q=>q[0]);
}
/* Desenha com um item (ou vários) no corpo e depois devolve o herói ao normal. */
function vestindo(cls,ids,fn){
 const l=[].concat(ids).map(id=>[TODOS[id],DOCLASSE[cls][id]].find(Boolean)),guarda=ARMA[cls],roupa={pecas:{},orbe:l.find(i=>i.orbe)?.orbe,braco:l.some(i=>i.braco)?Object.assign({},...l.map(i=>i.braco||{})):null,
  veste(P,dir){const K=kit(cls,P,dir),L=LUGAR[cls][dir];for(const i of l)i.veste?.(K,L);return K.Q}};
 const tons=l.map(i=>i.arma).filter(Boolean);
 if(tons.length)ARMA[cls]=(t,...a)=>{const q=new Tela(t.w,t.h);guarda(q,...a);
  for(let i=0;i<q.d.length;i+=4)if(q.d[i+3]){let c='#'+[0,1,2].map(k=>q.d[i+k].toString(16).padStart(2,'0')).join('');const n=tons.reduce((v,f)=>f(v),c);if(n!==c){const [r,g,b]=rgb(n);q.d[i]=r;q.d[i+1]=g;q.d[i+2]=b}}t.colar(q)};
 usar(roupa);try{return fn()}finally{usar(null);ARMA[cls]=guarda}
}
module.exports={CLASSES,TODOS,DOCLASSE,LUGAR,ordem,vestindo};
