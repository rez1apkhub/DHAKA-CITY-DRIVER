// Traffic is simulated at full physics frequency; broad-phase rejects distant
// candidates, not nearby contacts. Store references so reads see live poses.
export const trafficBudget137=(base,mobile,scale=1)=>Math.min(Math.max(0,Math.round(base*2.95)),mobile?(scale<.78?27:34):52);
export class TrafficGrid137{
 constructor(cell=24){this.cell=cell;this.bins=new Map();this.order=new Map();this.scratch=[];this.bucketPool146=[];this.ranges152=new Map();this.rangePool152=[];this.compare152=(a,b)=>this.order.get(a)-this.order.get(b);}
 rebuild(actors){
  for(const b of this.ranges152.values()){b.length=0;if(this.rangePool152.length<48)this.rangePool152.push(b);}this.ranges152.clear();
  for(const b of this.bins.values()){b.length=0;this.bucketPool146.push(b);}this.bins.clear();this.order.clear();
  for(let i=0;i<actors.length;i++){const a=actors[i],k=Math.floor(a.z/this.cell);let b=this.bins.get(k);if(!b)this.bins.set(k,b=this.bucketPool146.pop()??[]);b.push(a);this.order.set(a,i);}
 }
 remove(a){this.order.delete(a);}
 near(z,r=100){
  const out=this.scratch;out.length=0;
  // Padding covers movement within the current simulation step and bin boundaries.
  const lo=Math.floor((z-r-12)/this.cell),hi=Math.floor((z+r+12)/this.cell),key=lo+':'+hi;
  // Actors can move or be removed mid-step. Cache only the cell-range
  // superset, filter live distance and membership on each query.
  let range=this.ranges152.get(key);
  if(!range){range=this.rangePool152.pop()??[];for(let k=lo;k<=hi;k++){const b=this.bins.get(k);if(b)for(const a of b)if(this.order.has(a))range.push(a);}
   range.sort(this.compare152);this.ranges152.set(key,range);}
  for(const a of range)if(this.order.has(a)&&Math.abs(a.z-z)<=r)out.push(a);
  return out;
 }
}
