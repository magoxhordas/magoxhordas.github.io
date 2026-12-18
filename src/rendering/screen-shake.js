// SCREEN SHAKE — for axe heavy impact
// ═══════════════════════════════════════════════════════
let screenShake={x:0,y:0,t:0,dur:180,intensity:0};
function triggerScreenShake(intensity=5,duration=180){
  const pedido=Math.max(0,Number(intensity)||0);
  if(pedido<=0)return;
  const dur=Math.max(1,Number(duration)||180);
  const atual=screenShake.t>0?screenShake.intensity:0;
  const combinado=atual>0
    ?Math.max(atual,pedido)+Math.min(atual,pedido)*0.18
    :pedido;
  screenShake.intensity=Math.min(12,combinado);
  screenShake.t=Math.max(screenShake.t,dur);
  screenShake.dur=Math.max(screenShake.dur>0?screenShake.dur:dur,dur);
}
function updateScreenShake(dt){
  if(screenShake.t<=0){screenShake.x=0;screenShake.y=0;return;}
  screenShake.t-=dt*1000;
  const p=Math.max(0,screenShake.t/(screenShake.dur||180));
  screenShake.x=(Math.random()-0.5)*screenShake.intensity*p*2;
  screenShake.y=(Math.random()-0.5)*screenShake.intensity*p*2;
  if(screenShake.t<=0){screenShake.intensity=0;screenShake.dur=180;}
}
