// Relógio de quadros e ciclo de vida da partida (FrameClock, GameLoop, GameRuntime). Pausa quando a janela perde o foco.
(function(global){
  'use strict';

  /* Relógio da partida, em ms: só anda enquanto a luta anda. Recargas e efeitos com duração leem daqui.
     Com o relógio do computador, pausar, abrir a loja ou ouvir o chefe gastava o efeito parado. */
  let partida=1;
  global.MXTempo=Object.freeze({agora:()=>partida,passa(ms){partida+=Math.max(0,Number(ms)||0);}});

  class FrameClock {
    constructor(maxDeltaMs){
      this.maxDeltaMs=Math.max(1,Number(maxDeltaMs)||50);
      this.lastTimestamp=0;
    }

    reset(timestamp){ this.lastTimestamp=Number(timestamp)||0; }

    step(timestamp){
      const now=Number(timestamp)||performance.now();
      if(!this.lastTimestamp){
        this.lastTimestamp=now;
        return {seconds:0,milliseconds:0,timestamp:now};
      }
      let milliseconds=now-this.lastTimestamp;
      this.lastTimestamp=now;
      if(!Number.isFinite(milliseconds)||milliseconds<0) milliseconds=0;
      milliseconds=Math.min(milliseconds,this.maxDeltaMs);
      return {seconds:milliseconds/1000,milliseconds,timestamp:now};
    }
  }

  class GameLoop {
    constructor(options){
      const opts=options||{};
      this.clock=new FrameClock(opts.maxDeltaMs||50);
      this.update=typeof opts.update==='function'?opts.update:function(){};
      this.render=typeof opts.render==='function'?opts.render:function(){};
      this.running=false;
      this.paused=false;
      this.raf=0;
      this._boundTick=this._tick.bind(this);
    }

    start(){
      if(this.running) return;
      this.running=true;
      this.paused=false;
      this.clock.reset();
      this.raf=requestAnimationFrame(this._boundTick);
    }

    stop(){
      this.running=false;
      this.paused=false;
      if(this.raf) cancelAnimationFrame(this.raf);
      this.raf=0;
      this.clock.reset();
    }

    pause(){ this.paused=true; this.clock.reset(); }
    resume(){ this.paused=false; this.clock.reset(); }

    _tick(timestamp){
      if(!this.running) return;
      const frame=this.clock.step(timestamp);
      if(!this.paused){ this.update(frame.seconds,frame.milliseconds,timestamp); this.render(frame.seconds,frame.milliseconds,timestamp); }
      this.raf=requestAnimationFrame(this._boundTick);
    }
  }

  const lifecycleHandlers=new Set();
  let lifecycleBound=false;

  function suspend(reason){
    if(global.InputManager) global.InputManager.releaseAll(reason||'suspend');
    lifecycleHandlers.forEach(handler=>{
      try{ handler(reason||'suspend'); }catch(error){ console.error(error); }
    });
    if(global.GameEvents) global.GameEvents.emit('runtime:suspend',{reason:reason||'suspend'});
  }

  function bindLifecycle(){
    if(lifecycleBound) return;
    lifecycleBound=true;
    global.addEventListener('blur',()=>suspend('blur'));
    global.addEventListener('pagehide',()=>suspend('pagehide'));
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden) suspend('hidden');
      else if(global.GameEvents) global.GameEvents.emit('runtime:resume',{reason:'visible'});
    });
  }

  global.FrameClock=FrameClock;
  global.GameLoop=GameLoop;
  global.GameRuntime={
    bindLifecycle,
    onSuspend(handler){ lifecycleHandlers.add(handler); bindLifecycle(); return ()=>lifecycleHandlers.delete(handler); },
    suspend
  };
  bindLifecycle();
})(window);
