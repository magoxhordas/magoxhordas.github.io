// SpatialHash: grade espacial para achar entidades próximas sem percorrer todas.
(function(global){
  'use strict';

  class SpatialHash {
    constructor(cellSize){
      this.cellSize=Math.max(16,Number(cellSize)||64);
      this.cells=new Map();
      this._queryId=0;
    }

    clear(){ this.cells.clear(); }
    _key(x,y){ return x+','+y; }

    insert(item,x,y,radius){
      const r=Math.max(0,Number(radius)||0);
      const minX=Math.floor((x-r)/this.cellSize), maxX=Math.floor((x+r)/this.cellSize);
      const minY=Math.floor((y-r)/this.cellSize), maxY=Math.floor((y+r)/this.cellSize);
      for(let cy=minY;cy<=maxY;cy++) for(let cx=minX;cx<=maxX;cx++){
        const key=this._key(cx,cy);
        let bucket=this.cells.get(key);
        if(!bucket){ bucket=[]; this.cells.set(key,bucket); }
        bucket.push(item);
      }
    }

    rebuild(items,getX,getY,getRadius){
      this.clear();
      for(let i=0;i<items.length;i++){
        const item=items[i];
        if(!item||item.dead) continue;
        this.insert(item,getX(item),getY(item),getRadius?getRadius(item):0);
      }
    }

    queryRange(x,y,radius,out){
      const result=out||[];
      result.length=0;
      const minX=Math.floor((x-radius)/this.cellSize), maxX=Math.floor((x+radius)/this.cellSize);
      const minY=Math.floor((y-radius)/this.cellSize), maxY=Math.floor((y+radius)/this.cellSize);
      const marker=++this._queryId;
      for(let cy=minY;cy<=maxY;cy++) for(let cx=minX;cx<=maxX;cx++){
        const bucket=this.cells.get(this._key(cx,cy));
        if(!bucket) continue;
        for(let i=0;i<bucket.length;i++){
          const item=bucket[i];
          if(item.__spatialQueryId===marker) continue;
          item.__spatialQueryId=marker;
          result.push(item);
        }
      }
      return result;
    }
  }

  global.SpatialHash=SpatialHash;
})(window);
