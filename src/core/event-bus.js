// Barramento de eventos do jogo (EventBus, GameEvents).
(function(global){
  'use strict';

  class EventBus {
    constructor(){ this._listeners=new Map(); }

    on(type,handler){
      if(typeof handler!=='function') return function(){};
      let listeners=this._listeners.get(type);
      if(!listeners){ listeners=new Set(); this._listeners.set(type,listeners); }
      listeners.add(handler);
      return ()=>this.off(type,handler);
    }

    once(type,handler){
      const off=this.on(type,(payload)=>{ off(); handler(payload); });
      return off;
    }

    off(type,handler){
      const listeners=this._listeners.get(type);
      if(!listeners) return;
      listeners.delete(handler);
      if(!listeners.size) this._listeners.delete(type);
    }

    emit(type,payload){
      const listeners=this._listeners.get(type);
      if(!listeners) return;
      [...listeners].forEach(handler=>{
        try{ handler(payload); }
        catch(error){ setTimeout(()=>{ throw error; },0); }
      });
    }

    clear(type){
      if(typeof type==='undefined') this._listeners.clear();
      else this._listeners.delete(type);
    }
  }

  global.EventBus=EventBus;
  global.GameEvents=global.GameEvents||new EventBus();
})(window);
