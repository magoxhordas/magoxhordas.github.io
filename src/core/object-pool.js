// ObjectPool: reaproveita objetos de vida curta em vez de criar novos a cada quadro.
(function(global){
  'use strict';

  class ObjectPool {
    constructor(factory,reset,onRelease,maxSize){
      this.factory=factory;
      this.reset=typeof reset==='function'?reset:function(){};
      this.onRelease=typeof onRelease==='function'?onRelease:function(){};
      this.maxSize=Math.max(0,Number(maxSize)||512);
      this.available=[];
    }

    acquire(){
      const item=this.available.pop()||this.factory();
      this.reset.apply(null,[item].concat([].slice.call(arguments)));
      return item;
    }

    release(item){
      if(!item) return;
      this.onRelease(item);
      if(this.available.length<this.maxSize) this.available.push(item);
    }

    releaseAll(items){
      if(!Array.isArray(items)) return;
      while(items.length) this.release(items.pop());
    }
  }

  global.ObjectPool=ObjectPool;
})(window);
