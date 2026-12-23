/* O herói no alto da loja, vestido com o que já comprou. Passar por uma oferta mostra a peça nele antes da
   compra, girando para aparecer de todos os lados. Só anima com a loja aberta. */
(function(g){
 const H=64,PE=58,VISTAS=[['down',0],['side',0],['up',0],['side',1]];
 let tela=null,c=null,raf=0,oferta=null,desde=0,festa=-9,quem=-1,antes='';
 const herois=()=>[player,...(gameMode===2&&player2?[player2]:[])].filter(Boolean);
 const serve=(o,i)=>o&&!o.wtype&&(o.isUniversal||(o.pidx||0)===i);
 function pinta(agora){
  raf=0;if(state!=='shop'||!tela.isConnected)return;
  const l=herois(),t=agora/1000,k=Math.floor(t*7),deFesta=Math.max(0,t-festa),passo=oferta?Math.floor(Math.max(0,t-desde)/.95)%4:deFesta<1.3?Math.floor(deFesta/.16)%4:0;
  const jeito=[l.length,passo,k%8,oferta?.id,deFesta<1.3?Math.floor(deFesta*20):''].join();
  if(jeito!==antes){
   const W=l.length>1?54:72,larga=W*l.length;if(tela.width!==larga){tela.width=larga;tela.height=H;tela.classList.toggle('dupla',l.length>1)}
   c.imageSmoothingEnabled=false;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,larga,H);let ok=true;
   l.forEach((p,i)=>{
    const itens=MXRoupa.itens(p),nele=serve(oferta,i),x=W/2+i*W,[lado,vira]=VISTAS[nele||deFesta<1.3&&(quem<0||quem===i)?passo:0];
    if(nele)itens.add(oferta.id);
    c.fillStyle='#02081499';c.fillRect(x-17,PE-1,34,3);c.fillRect(x-13,PE-2,26,5);
    c.save();c.translate(x,PE);if(vira)c.scale(-1,1);ok=MXRoupa.prova(c,p.classId,itens,lado+'_idle',k)&&ok;c.restore();
    // Comprou: faíscas em cruz saem do corpo e somem.
    if(deFesta<.8&&(quem<0||quem===i))for(let j=0;j<9;j++){
     const a=j*2.4+i,r=8+deFesta*34*(.6+j%3*.25),u=Math.round(x+Math.cos(a)*r),v=Math.round(PE-24+Math.sin(a)*r*.8),n=deFesta<.45?2:1;
     c.fillStyle=j%2?'#ffe27a':'#8fdcff';c.fillRect(u-n+1,v,n*2-1,1);c.fillRect(u,v-n+1,1,n*2-1);
    }
   });
   if(ok&&l.every(p=>MXRoupa.pede(p.classId)))antes=jeito;
  }
  raf=requestAnimationFrame(pinta);
 }
 function abre(){
  tela||=document.getElementById('shop-heroi');c||=tela?.getContext?.('2d');if(!c||!g.MXRoupa)return;
  // Com os itens no corpo desligados, a loja fica como era, sem o herói.
  tela.hidden=!MXRoupa.ligado();tela.parentElement.classList.toggle('sem-heroi',tela.hidden);if(tela.hidden)return;
  oferta=null;antes='';if(!raf)raf=requestAnimationFrame(pinta);
  const grade=document.getElementById('shop-grid');if(grade.dataset.provador)return;grade.dataset.provador=1;
  const olha=e=>{const n=e.target.closest?.('.s-card')?.dataset.idx,o=n==null?null:shopPool[n];if(o!==oferta){oferta=o&&!o.wtype&&o.unique?o:null;desde=performance.now()/1000}};
  grade.addEventListener('pointerover',olha);grade.addEventListener('focusin',olha);
  // No toque o dedo sempre sai da tela: a peça continua no herói até outra oferta ser tocada.
  grade.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')oferta=null});
 }
 function comprou(item){if(item?.wtype||!item?.unique)return;oferta=null;festa=performance.now()/1000;quem=item.isUniversal?-1:item.pidx||0;antes=''}
 g.MXProvador={abre,comprou};
})(globalThis);
