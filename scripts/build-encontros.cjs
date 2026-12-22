/* Quem aparece entre as ondas: o Mercador Perdido e o Espírito Errante, com animação.
   Quadros de 64×72, pé na linha 66. Uso: node scripts/build-encontros.cjs */
const path=require('node:path'),{Tela,TRAMA}=require('./lib/escultor.cjs');
const {floor:F,round:R,sqrt,sin,cos,hypot,min,max,abs,PI}=Math;
const DIR=path.join(__dirname,'..','assets','objects'),TINTA='#0e0a16',N=64,H=72,PE=66;
const lim=(v,n)=>max(0,min(n,v)),tr=(x,y)=>TRAMA[(R(y)&3)*4+(R(x)&3)];
const vol=(cs,claro=0,grao=.1)=>(x,y,nx,ny)=>{const nz=sqrt(max(0,1-nx*nx-ny*ny));return cs[lim(F((.34+(-nx*.52-ny*.66+nz*.5)*.52+claro+tr(x,y)*grao)*cs.length),cs.length-1)]};

/* ═══ Mercador Perdido ═══ */
const C={
 couro:['#1d100f','#3b2018','#643824','#965b35','#bd7f45','#e2ae69'].map(c=>c.slice(0,7)),lona:['#2b2030','#4d3a44','#7a6257','#ab9170','#dcc795','#f7ebc4'],
 casaco:['#0b1230','#152357','#23418a','#3a6cba','#6aa3e0','#b4dbf6'],vinho:['#260a18','#4e1326','#862338','#c03d49','#e8736a'],ouro:['#5a3210','#9a611b','#d99c30','#ffd76a','#fff4bf'],
 pele:['#5d2d23','#99553a','#cf8457','#f0b383','#ffdcb0'],barba:['#5f5a68','#9a97a0','#d3d2cf','#f8f6ea'],ferro:['#1b2232','#3c4a62','#74879f','#b9cad8','#f1fafc'],
 verde:['#0d3b2c','#1c7a4c','#52cc6a','#c9ffb0'],roxo:['#2d1150','#5e2a9c','#a864e6','#ebc8ff'],tapete:['#3a0d1c','#7d1e2c','#c23e3a','#f08a4c']
};
/* o: respira 0/1, balanco da lanterna, aceno 0..1 (braço erguido), abana -1..1, pisca. */
function mercador(o){
 const t=new Tela(N,H),b=R(o.respira),cx=30,pend=o.balanco;
 // ── Mochila: armação, fardo de couro, tapetes e a bugiganga toda ──
 t.peca(TINTA,q=>{q.linha(10,14-b*.5,11,57,C.couro[4],2);q.linha(49,14-b*.5,48,57,C.couro[3],2)});
 // Espada, luneta e pergaminhos espetados para fora.
 t.peca(TINTA,q=>{q.linha(51,1,46,22,C.ferro[3],2);q.linha(51,1,46,22,C.ferro[4]);q.linha(42.6,14.4,51,17,C.ouro[3],2)});
 t.peca(TINTA,q=>{q.tubo([[11,4,2.3],[14,18,2.3]],vol(C.lona,.08));q.linha(9,4,13,3.4,C.lona[1])});t.peca(TINTA,q=>{q.tubo([[20.4,1.6,1.9],[21.4,16,1.9]],vol(C.lona));q.linha(19.4,8,23,8,C.vinho[3])});
 // Tapetes enrolados.
 const rolo=(x0,x1,y,r,cs,faixa)=>t.peca(TINTA,q=>{q.tubo([[x0,y,r],[x1,y,r]],(x,v,nx,ny)=>{const k=lim(F((.5-ny*.42+tr(x,v)*.1)*cs.length),cs.length-1);return (R(x-x0)%faixa)<2?C.ouro[lim(k,3)]:cs[k]});q.bola(x1,y,r*.62,r,(x,v,nx,ny)=>hypot(nx,ny)>.72||hypot(nx,ny)<.32?cs[3]:cs[1]);for(const s of [0,1])for(let i=-r+1;i<r;i+=2)if(!s)q.ponto(x0-r-1,y+i,C.lona[4])});
 rolo(11,48,18.5-b*.5,4.4,C.tapete,7);rolo(15,44,10.6-b*.5,3.5,C.casaco.slice(1,5),6);
 t.peca(TINTA,q=>q.bola(cx,38,22,19,vol(C.couro,.06)));
 for(const x of [14,46]){t.peca(TINTA,q=>{q.caixa(x-2,24,4,28,C.vinho[2]);q.caixa(x-2,24,1,28,C.vinho[3]);q.caixa(x-3,33,6,4,C.ouro[2]);q.caixa(x-3,33,5,1,C.ouro[4]);q.caixa(x-1,34,2,2,TINTA)})}
 // Bolso de trás com um mapa saindo.
 t.peca(TINTA,q=>{q.caixa(47,45,6,8,C.couro[3]);q.caixa(47,45,6,2,C.couro[5])});
 // Panela, frascos e amuleto pendurados: balançam com o corpo.
 const p=R(pend*1.6);
 t.linha(7,30,7+p*.5,35,C.lona[2]);t.peca(TINTA,q=>{q.bola(6.6+p,40,4.6,4.8,vol(C.ferro,-.02));q.bola(6.6+p,40,2.8,3,(x,y,nx,ny)=>C.ferro[ny>.2?1:0]);q.linha(6.6+p,34,7+p,36,C.ferro[3])});
 const frasco=(x,y,cs)=>{t.linha(x-p*.5,y-6,x,y-3,C.lona[2]);t.peca(TINTA,q=>{q.caixa(R(x-1),R(y-4),2,3,C.lona[4]);q.bola(x,y+1,3,3.2,(a,v,nx,ny)=>cs[lim(F((.62-ny*.1-nx*.3+(ny>-.15?.16:-.28))*4),3)])});t.ponto(x-1,y,'#ffffff')};
 frasco(54+p,40,C.verde);frasco(55+p,50,C.roxo);
 // ── Pernas e botas ──
 for(const s of [-1,1])t.peca(TINTA,q=>{q.caixa(cx+s*5-3,55,6,7,C.couro[1]);q.bola(cx+s*5.4,64,4.4,2.5,vol(C.couro,-.04));q.caixa(R(cx+s*5-3),59,6,2,C.couro[3])});
 // ── Casaco azul com barra dourada ──
 t.peca(TINTA,q=>q.poli([cx-8,34-b,cx+8,34-b,cx+12.6,60,cx+3,61.6,cx,60,cx-3,61.6,cx-12.6,60],(x,y)=>{const u=(x-cx)/(8+(y-34)*.18),k=F((.62-abs(u+.36)*.42-(y-34)*.006+(R(x*1.1)%6===0?-.12:0)+tr(x,y)*.09)*6);return y>57?C.ouro[lim(k,4)]:C.casaco[lim(k,5)]}));
 t.peca(TINTA,q=>q.poli([cx-3.4,40-b,cx+3.4,40-b,cx+2.6,58,cx-2.6,58],(x,y)=>C.lona[lim(F(4.4-abs(x-cx+1)*.5-(R(y)%5===0?1.2:0)),5)]));
 t.peca(TINTA,q=>{q.caixa(cx-10,48-b,21,3,C.couro[2]);q.caixa(cx-10,48-b,21,1,C.couro[4]);q.caixa(cx-2,47-b,5,5,C.ouro[2]);q.caixa(cx-2,47-b,5,1,C.ouro[4]);q.caixa(cx,49-b,1,1,TINTA)});
 t.peca(TINTA,q=>{q.bola(cx-9,53-b,3.6,3.4,vol(C.vinho));q.caixa(cx-11,50-b,4,1,C.ouro[3])});t.ponto(cx-9,52-b,C.ouro[3]);t.ponto(cx-8,53-b,C.ouro[3]);
 // ── Braço da lanterna (direita da tela) ──
 t.peca(TINTA,q=>q.tubo([[cx+9,37-b,3.6],[cx+14,41-b,3.4],[cx+18,37-b,3]],vol(C.casaco)));t.peca(TINTA,q=>{q.tubo([[cx+18,37-b,3.2],[cx+19,35.6-b,3]],vol(C.ouro,-.1));q.bola(cx+20,33-b,2.8,2.6,vol(C.pele))});
 t.peca(TINTA,q=>{q.linha(cx+20,34-b,cx+22,17-b,C.couro[4],2);q.linha(cx+22,17-b,cx+27,15-b,C.couro[4],2)});
 const lx=cx+27+R(pend*2),ly=22-b;t.linha(cx+27,16-b,lx,ly-4,C.ferro[3]);
 t.peca(TINTA,q=>{q.poli([lx-2,ly-4,lx+3,ly-4,lx+4,ly-1,lx-3,ly-1],C.ouro[2]);q.caixa(lx-3,ly-1,7,8,'#ffb43a');q.caixa(lx-1,ly+1,3,5,'#fff3bd');q.caixa(lx-3,ly-1,1,8,C.ouro[1]);q.caixa(lx+3,ly-1,1,8,C.ouro[1]);q.caixa(lx-3,ly+7,7,2,C.ouro[2]);q.caixa(lx-2,ly-4,3,1,C.ouro[4])});
 // ── Cachecol, barba e rosto ──
 t.peca(TINTA,q=>{q.bola(cx,36-b,9.4,4,vol(C.vinho,.03));q.tubo([[cx-6,38-b,2.6],[cx-8+pend,45-b,2.4],[cx-7+pend*2,49-b,1.8]],vol(C.vinho,.03));q.linha(cx-9+pend*2,50-b,cx-5+pend*2,50-b,C.ouro[3])});
 t.peca(TINTA,q=>q.bola(cx,29-b,7.6,7,vol(C.pele,-.02)));
 t.peca(TINTA,q=>{q.tubo([[cx-5.6,31-b,2.6],[cx-4,37-b,3.4],[cx,42-b,2.6]],vol(C.barba,.08));q.tubo([[cx+5.6,31-b,2.6],[cx+4,37-b,3.4],[cx,42-b,2.6]],vol(C.barba,.02));q.bola(cx,36-b,5,5.6,(x,y,nx,ny)=>C.barba[lim(F((.74-ny*.16-abs(sin(x*1.4+y*.2))*.22)*4),3)])});
 t.peca(C.barba[0],q=>{q.tubo([[cx,33-b,1.7],[cx-4,33-b,1.8],[cx-7.4,30.6-b,.9]],vol(C.barba,.2));q.tubo([[cx,33-b,1.7],[cx+4,33-b,1.8],[cx+7.4,30.6-b,.9]],vol(C.barba,.14))});
 t.peca(C.pele[0],q=>q.bola(cx,30.6-b,2.4,2,vol(C.pele,.12)));t.ponto(cx-1,30-b,'#fff0d8');
 for(const s of [-1,1]){if(o.pisca)t.caixa(cx+s*4-1,27-b,2,1,C.pele[0]);else{t.caixa(cx+s*4-1,26-b,2,2,'#fff8e8');t.caixa(cx+s*4-(s<0?0:1),26-b,1,2,'#1a1020')}t.linha(cx+s*2.4,25-b,cx+s*6,24.4-b,C.barba[2])}
 // ── Chapéu de aba larga, copa mole e pena ──
 t.peca(TINTA,q=>q.tubo([[cx+6,19-b,1.7],[cx+12,11-b+o.abana,2.2],[cx+17,7-b+o.abana*2,1.4],[cx+19,8.6-b+o.abana*2.6,.5]],['#0c4a4c','#1f8e86','#59d3bb','#c5fff0']));
 t.peca(TINTA,q=>q.bola(cx,22.6-b,15,3.9,(x,y,nx,ny)=>C.vinho[lim(F((.56-ny*.36-nx*.2+tr(x,y)*.1)*5),4)]));
 t.peca(TINTA,q=>{q.tubo([[cx-1,19-b,8],[cx-2,13-b,6.6],[cx-5,8.6-b,3.6],[cx-9,8-b,1.6]],vol(C.vinho,.02))});
 for(let i=-8;i<=8;i++){const y=19.4-b+(1-(i/8)**2)*1.6;t.ponto(cx-1+i,y,C.ouro[lim(F(3.4-abs(i+3)*.22),4)]);t.ponto(cx-1+i,y+1,C.ouro[lim(F(2.4-abs(i+3)*.2),4)])}
 t.peca(TINTA,q=>{q.caixa(cx+4,18-b,4,4,C.ouro[3]);q.caixa(cx+5,19-b,2,2,'#5ff0d8')});
 // ── Braço livre: descansa na barriga ou acena ──
 const a=o.aceno;
 if(a>.02){const ang=-PI*.5-.75+o.abana*.34*a,x0=cx-9,y0=37-b,x1=x0-6,y1=y0+4-a*7,x2=x1+cos(ang)*10*a-(1-a)*-3,y2=y1+sin(ang)*10*a+(1-a)*5;
  t.peca(TINTA,q=>q.tubo([[x0,y0,3.6],[x1,y1,3.3],[(x1+x2)/2,(y1+y2)/2,3]],vol(C.casaco,.03)));t.peca(TINTA,q=>{q.bola((x1+x2*2)/3,(y1+y2*2)/3,2.9,2.7,vol(C.ouro,-.1))});
  t.peca(TINTA,q=>{q.bola(x2,y2,2.9,2.9,vol(C.pele,.05));for(const k of [-1.1,0,1.1])q.linha(x2+k*1.6,y2-1,x2+k*2.6+cos(ang)*2,y2-4.6,C.pele[3],1)})}
 else{t.peca(TINTA,q=>q.tubo([[cx-9,37-b,3.6],[cx-12,43-b,3.3],[cx-7,46.4-b,2.9]],vol(C.casaco,.03)));t.peca(TINTA,q=>{q.bola(cx-6,46.4-b,2.6,2.5,vol(C.ouro,-.1));q.bola(cx-3.6,46-b,2.6,2.3,vol(C.pele,.03))})}
 return t;
}

/* ═══ Espírito Errante: uma noiva afogada, com véu de luar e uma chama nas mãos ═══ */
const E={luz:['#2b2a8c','#4a4cc0','#7480e6','#a4b8fb','#d3e4ff','#ffffff'],cabelo:['#1b1a66','#33319a','#5654cf','#8b8df2'],chama:['#1a8fc0','#4fe0ee','#c4fdff','#ffffff']};
const alfa=(c,a)=>[...[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),R(max(0,min(1,a))*255)];
function espirito(f,n,olha){
 const t=new Tela(N,H),q=f/n*PI*2,cx=32,on=(k,a=1)=>sin(q-k)*a,b=R(sin(q)*1.2);
 const some=y=>y<40?.97:.97-(y-40)/(H-40)*.8;
 // ── Véu de trás: cai dos ombros e esvoaça para os lados ──
 for(let y=8+b;y<60;y++){
  const k=(y-8-b)/50,l=(k<.2?7.2+k*22:11.6+(k-.2)*9)+on(k*4,.8*k*2),des=on(k*3.6,k*3);
  for(let i=-l;i<=l;i+=.5){const u=i/l,x=cx+i+des,franja=52+4*sin(x*.8+q)+3*sin(x*1.7-q);if(y>franja||(y>44&&tr(x,y)>.34))continue;
   const v=.3+(abs(u)>.86?.3:0)+(abs(sin(u*7+k*2+sin(q)*.4))>.86?.2:0)-(u>.3?.1:0)+tr(x,y)*.1;t.ponto(x,y,alfa(E.luz[lim(F(v*5),4)],.52*(1-k*.45)))}
 }
 // ── Cabelo comprido, colado ao pescoço ──
 for(const s of [-1,1])t.peca(null,g=>g.tubo([[cx+s*2,12+b,5],[cx+s*6,19+b,3.4],[cx+s*7+on(1,.5),28+b,2.7],[cx+s*7.6+on(1.8+s*.3,1.3),38+b,1.9],[cx+s*8+on(2.4+s*.3,2),46+b,.7]],(x,y,nx,ny)=>alfa(E.cabelo[lim(F((.5-nx*.34-ny*.2+tr(x,y)*.12)*4),3)],.96)));
 // ── Vestido: cintura fina, saia que abre e termina em farrapos ──
 const barra=x=>61+4.5*sin(x*.7+q)+3*sin(x*1.5-q*2);
 for(let y=26+b;y<H;y++){
  const k=(y-26-b)/42,l=y<37+b?7.6-(y-26-b)*.32:4.2+((y-37-b)/30)**1.05*13.5,ond=on(k*3.6,k*k*4.4);
  for(let i=-l;i<=l;i+=.5){
   const x=cx+i+ond,u=i/l;if(y>barra(R(x))||(y>48&&tr(x,y)>.5-(y-48)*.036))continue;
   const v=.74-abs(u+.3)*.42+sin(u*6+k*1.6+sin(q)*.4)*.15+tr(x,y)*.12-max(0,k-.45)*.42;
   t.ponto(x,y,alfa(E.luz[lim(F(v*6),5)],some(y)));
  }
 }
 for(let i=0;i<5;i++){const x0=cx-8+i*4+on(2.2,2);t.peca(null,g=>g.tubo(Array.from({length:6},(_,j)=>{const k=j/5;return [x0+(i-2)*k*1.6+on(k*3+i*.9+2.2,k*3.2),58+k*(12-abs(i-2)*1.6),1.7*(1-k)+.4]}),(x,y)=>alfa(E.luz[tr(x,y)>0?2:1],some(y)*.9)))}
 // Faixa na cintura com contas de luz.
 for(let i=-4;i<=4;i++){const y=36.6+b+(1-(i/4)**2)*1.4;t.ponto(cx+i,y,'#ffffff');t.ponto(cx+i,y+1,E.chama[i%2?1:0])}
 // ── Rosto: pálido, traços finos ──
 t.caixa(cx-1,22+b,3,5,E.luz[2]);
 t.peca(E.cabelo[0],g=>g.bola(cx,16+b,5.6,6.8,(x,y,nx,ny)=>E.luz[lim(F((.98-max(0,nx+.1)*.34-(ny>.5?.16:0))*6),5)]));
 for(const s of [-1,1])t.peca(null,g=>g.tubo([[cx+s*.4,9.6+b,2],[cx+s*4.6,11+b,2.2],[cx+s*6.2,16+b,1.6],[cx+s*6.4,22+b,1.1]],vol(E.cabelo,.12)));
 // Véu da frente: arco claro sobre a testa, preso por uma lua.
 for(let i=-7;i<=7;i++){const y=9+b+(i/7)**2*3.4;t.ponto(cx+i,y-2,E.luz[4]);t.ponto(cx+i,y-1,E.luz[3])}
 for(const s of [-1,1])for(let j=0;j<18;j++)t.ponto(cx+s*(7.6+j*.17+on(j*.2,j*.05)),11+b+j,alfa(j%2?E.luz[4]:E.luz[3],.9-j*.03));
 t.caixa(cx-1,5+b,3,3,'#ffffff');t.ponto(cx,5+b,E.luz[2]);t.caixa(cx-2,4+b,1,2,'#ffffff');t.caixa(cx+2,4+b,1,2,'#ffffff');
 // Olhos: baixos quando está só, acesos quando alguém chega.
 for(const s of [-1,1]){const x=cx+s*2.6;if(olha){t.caixa(R(x-1),15+b,2,3,'#0f1b5c');t.caixa(R(x-1),16+b,2,1,'#7ffcff')}else{t.caixa(R(x-1),17+b,2,1,'#2b2a8c');t.ponto(R(x-1)+(s<0?-1:2),16+b,'#4a4cc0')}}
 t.ponto(cx,20+b,E.luz[2]);t.ponto(cx-3,19+b,'#8fd8ff');t.ponto(cx-3,20+b,'#c4fdff');
 // ── Mangas largas; as mãos em concha seguram a chama ──
 for(const s of [-1,1])t.peca(E.cabelo[1],g=>{g.poli([cx+s*9.6,33+b,cx+s*12.4+on(1.2,1.6),48+b,cx+s*9+on(1.6,1.4),46+b,cx+s*7+on(1.4,1),49+b,cx+s*4.4,39+b],(x,y)=>E.luz[lim(F(3.6-(y-33-b)*.16+tr(x,y)),5)]);g.tubo([[cx+s*6.6,28.6+b,2.9],[cx+s*9,34+b,2.8],[cx+s*3.6,38+b,2]],(x,y,nx,ny)=>E.luz[lim(F((.72-nx*.24-ny*.3+tr(x,y)*.12)*6),5)])});
 for(let j=0;j<12;j++){const k=j/11,l=(1-k)**.75*3.2*(.88+.2*sin(q*2+j)),x=cx+on(k*3+1,k*1.8);for(let i=-l;i<=l;i++)t.ponto(x+i,36+b-j*(olha?1.2:.92),E.chama[lim(F((1-abs(i)/(l+.6))*2.7+(1-k)*.8),3)])}
 for(const s of [-1,1])t.peca(E.cabelo[1],g=>g.bola(cx+s*2.4,38.4+b,1.9,1.4,()=>'#ffffff'));
 // Contorno de luz fria, no lugar da linha preta dos vivos.
 const linha=[];for(let y=0;y<H;y++)for(let x=0;x<N;x++)if(!t.cheio(x,y)&&(t.cheio(x-1,y)||t.cheio(x+1,y)||t.cheio(x,y-1)||t.cheio(x,y+1)))linha.push([x,y]);
 for(const [x,y] of linha)t.ponto(x,y,alfa('#2b2a8c',some(y)*.7));
 return t;
}
const guarda=(pasta,nome,t)=>t.salvar(path.join(DIR,pasta,nome+'.png'));let n=0;
for(let i=0;i<8;i++){
 const q=i/8*PI*2;
 guarda('mercador','parado_'+i,mercador({respira:sin(q)>.2?1:0,balanco:sin(q-.8),aceno:0,abana:sin(q+.5)*.8,pisca:i===6}));
 guarda('mercador','acena_'+i,mercador({respira:sin(q)>.2?1:0,balanco:sin(q-.8),aceno:1,abana:sin(q*2),pisca:false}));
 guarda('espirito','parado_'+i,espirito(i,8,false));guarda('espirito','olha_'+i,espirito(i,8,true));n+=4;
}
console.log(n+' quadros gravados em assets/objects/{mercador,espirito}');
