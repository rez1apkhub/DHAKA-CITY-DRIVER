// Static obstacles remain authoritative. Populate only buckets affected by
// vehicles this tick. Other lookups return the original immutable bucket.
export class WalkOverlay140{
 constructor(){this.base=null;this.dynamic=new Map();this.pool=[];}
 reset(base){
  for(const b of this.dynamic.values()){b.length=0;this.pool.push(b);}
  this.dynamic.clear();this.base=base;
 }
 get(k){return this.dynamic.get(k)??this.base?.get(k);}
 add(o){
  for(let k=Math.floor((o.z-o.hz-1)/5);k<=Math.floor((o.z+o.hz+1)/5);k++){
   let b=this.dynamic.get(k);if(!b){b=this.pool.pop()??[];const source=this.base?.get(k);if(source)for(const a of source)b.push(a);this.dynamic.set(k,b);}
   b.push(o);
  }
 }
}
// Separate transparent background from opaque navigation marks.
export const mapInk140=Object.freeze({background:'rgba(231,235,223,0.43)',roadBorder:'rgba(159,177,174,0.66)',road:'rgba(255,255,255,0.66)'});
