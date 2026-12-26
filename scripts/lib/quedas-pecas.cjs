/* Miudezas das cenas feitas pelo jogo: o que o Verme engoliu (seis coisas em oito giros) e a
   chaminha que sobra do Borralho (dezesseis poses em laranja e em azul). Um quadro por segundo. */
const Q=require('./quedas.cjs'),{sin,cos,PI,round:R,max,min,abs:A,floor:F}=Math,{CX,CHAO,nova,poe,pedaco,fumaca}=Q,T='#0b0508';
const METAL=['#2b3142','#565f76','#8b96ad','#c6d0de','#f3f7ff'],OSSO=['#5b4b4d','#a49078','#d8c8a4','#f2e9cd','#fffdf2'],PAU=['#2f1a10','#5d3720','#8f5a30','#c18a4e'],OURO=['#7a4312','#c27d1c','#f0b93a','#ffe58a'];
const peca=f=>{const q=nova(40,40);f(q);return pedaco(q)};
const COISAS=[
 // fêmur
 peca(q=>q.peca(T,t=>{t.tubo([[10,20,2.2],[20,20.6,1.7],[30,20,2.2]],OSSO);for(const [x,y] of [[8,17.6],[8,22.4],[32,17.6],[32,22.4]])t.bola(x,y,3,2.8,OSSO)})),
 // escudo redondo, com uma flecha partida
 peca(q=>{q.peca(T,t=>t.bola(20,20,11.6,11.6,(x,y,nx,ny)=>{const r=Math.hypot(nx,ny),a=Math.atan2(ny,nx);if(r>.82)return METAL[ny<-.2?3:ny>.4?1:2];if(r<.26)return METAL[nx+ny<0?4:2];return (F((a+PI)/(PI/2))%2?['#5d1420','#8f2030','#c63c44']:['#8f8468','#c9bd97','#efe6c8'])[ny<-.3?2:ny<.4?1:0]}));q.peca(T,t=>{t.linha(24,14,31,6,PAU[2]);t.linha(25,14,32,6,PAU[3]);for(let i=0;i<3;i++)t.ponto(31+i,7-i,'#f3f7ff')})}),
 // elmo de viking
 peca(q=>{q.peca(T,t=>{for(const s of [-1,1])t.tubo([[20+s*9,20,2.8],[20+s*14,16,2.2],[20+s*15,9,.6]],OSSO)});q.peca(T,t=>{t.bola(20,20,10,10,(x,y,nx,ny)=>y>22?null:METAL[max(0,min(4,F((.62-nx*.4-ny*.5)*4.4)))]);t.caixa(10,20,21,4,METAL[1]);t.caixa(10,20,21,1,METAL[3]);t.caixa(19,12,3,16,METAL[2]);t.caixa(19,12,1,16,METAL[4]);for(const x of [12,16,24,28])t.ponto(x,22,OURO[3])})}),
 // bauzinho
 peca(q=>q.peca(T,t=>{t.caixa(9,18,23,12,PAU[1]);t.caixa(9,11,23,8,PAU[2]);t.caixa(11,10,19,1,PAU[3]);t.caixa(9,13,23,1,PAU[1]);for(const y of [22,26])t.caixa(9,y,23,1,PAU[0]);for(const x of [11,28]){t.caixa(x,10,2,20,OURO[1]);t.caixa(x,10,1,20,OURO[2])}t.caixa(9,18,23,1,PAU[0]);t.caixa(18,16,5,6,OURO[2]);t.caixa(18,16,5,1,OURO[3]);t.caixa(20,18,1,2,T)})),
 // caveira
 peca(q=>{q.peca(T,t=>{t.bola(20,17,8.4,7.8,OSSO);t.caixa(15,22,11,6,OSSO[2]);t.caixa(15,22,4,6,OSSO[3])});q.bola(16.6,18,2.4,2.6,()=>'#1c1018');q.bola(24,18,2.4,2.6,()=>'#1c1018');q.caixa(19,21,2,2,'#1c1018');for(const x of [17,20,23])q.caixa(x,25,1,3,'#5b4b4d')}),
 // bota
 peca(q=>q.peca(T,t=>{t.caixa(14,9,9,16,'#6b4326');t.caixa(14,9,3,16,'#94633a');t.tubo([[18,25,4.6],[25,26,3.8],[29,27,2.8]],['#4a2c18','#6b4326','#94633a','#b98350']);t.caixa(13,8,11,4,'#c9b48a');t.caixa(13,8,11,1,'#efe0bb');t.caixa(13,29,19,2,'#2b1710');t.caixa(14,19,9,2,'#2b1710');t.caixa(18,19,2,2,OURO[2])})),
];
const engolidos={passo:1,dura:47,quadro(t){const i=R(t),q=nova();return poe(q,COISAS[i>>3],CX,CHAO,(i&7)*PI/4,{contorno:(i&7)%2?T:null})}};

const FOGO=[['#fff6c0','#ffd24a','#ff962a','#e8501c','#8f1f1a'],['#f4feff','#a8ecff','#4fb8ff','#2a6fe0','#1a2f86']];
/* pose: 0-3 parada · 4-5 olha à esquerda · 6-7 à direita · 8-9 percebe quem está olhando · 10-11 encolhe · 12-15 fumaça */
const chaminha={passo:1,dura:31,quadro(t){
 const i=R(t),p=i%16,c=FOGO[i>>4],q=nova();
 if(p>11){fumaca(q,CX,CHAO-3,[.2,.42,.64,.84][p-12],{n:4,alto:20,larg:4,raio:2.6,s:1});return q}
 const h=p===10?12:p===11?6:p>7?21:18,g=p===11?.45:p===10?.75:p>7?1.12:1,f=p*1.9;
 q.peca('#3a0c14',o=>{for(let j=0;j<h;j++){const u=j/h,w=(u<.3?4.6+u*6:6.4*(1-(u-.3)/.7)**.8)*g,dx=sin(f+u*3.6)*u*u*3;for(let k=-w;k<=w;k++)o.ponto(CX+dx+k,CHAO-j,A(k)<w*.42&&u<.55?c[0]:A(k)<w*.72&&u<.72?c[1]:A(k)<w*.88?c[2]:c[3])}
  // uma língua de fogo solta de cada lado
  if(p<10)for(const s of [-1,1]){const a=sin(f*1.3+s)>0?4:2;for(let j=0;j<a;j++)o.ponto(CX+s*(6.4-j*.4),CHAO-7-j,c[2])}});
 if(p<11){const olha=p===4||p===5?-1:p===6||p===7?1:0,Y=CHAO-R(7*g);for(const s of [-1,1]){const X=CX+s*3+olha;if(p>7&&p<10){q.caixa(X-1,Y-2,3,5,'#ffffff');q.caixa(X,Y,1,2,'#1a0a12')}else if(p===10){q.caixa(X-1,Y,3,1,'#1a0a12')}else{q.caixa(X-(s<0?1:0),Y-1,2,p===2?1:4,'#1a0a12');if(p!==2)q.ponto(X-(s<0?1:0),Y-1,'#ffffff')}}
  if(p>7&&p<10)q.caixa(CX-1,Y+4,3,2,'#1a0a12');else if(p<8)q.caixa(CX-1+olha,Y+4,2,1,'#1a0a12')}
 return q;
}};
module.exports={engolidos,chaminha};
