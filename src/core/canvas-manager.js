// CanvasManager: ajusta a escala dos canvas à densidade de pixels da tela.
(function(global){
  'use strict';

  const entries=new Map();

  function boundedScale(requested){
    const device=Math.max(1,Number(global.devicePixelRatio)||1);
    const wanted=Math.max(1,Number(requested)||device);
    return Math.min(2,wanted,device>1?device:wanted);
  }

  function configure(id,canvas,context,logicalWidth,logicalHeight,options){
    if(!canvas||!context) return 1;
    const opts=options||{};
    // 'exata' é a conta de MXView.medir, que já considera a densidade da tela.
    const scale=opts.exata?Math.max(1,Number(opts.scale)||1):boundedScale(opts.scale);
    const width=Math.max(1,Math.round(logicalWidth));
    const height=Math.max(1,Math.round(logicalHeight));
    const pixelWidth=Math.round(width*scale);
    const pixelHeight=Math.round(height*scale);
    if(canvas.width!==pixelWidth) canvas.width=pixelWidth;
    if(canvas.height!==pixelHeight) canvas.height=pixelHeight;
    context.setTransform(scale,0,0,scale,0,0);
    context.imageSmoothingEnabled=false;
    if(opts.cssWidth) canvas.style.width=Math.round(opts.cssWidth)+'px';
    if(opts.cssHeight) canvas.style.height=Math.round(opts.cssHeight)+'px';
    entries.set(id,{canvas,context,width,height,scale});
    return scale;
  }

  function reset(id){
    const entry=entries.get(id);
    if(entry) entry.context.setTransform(entry.scale,0,0,entry.scale,0,0);
  }

  global.CanvasManager={configure,reset,boundedScale,get(id){ return entries.get(id)||null; }};
})(window);
