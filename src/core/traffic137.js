// Traffic is simulated at full physics frequency; broad-phase rejects distant
// candidates, not nearby contacts. Store references so reads see live poses.
export const trafficBudget137=(base,mobile,scale=1)=>Math.min(Math.max(0,Math.round(base*2.95)),mobile?(scale<.78?27:34):52);
export class TrafficGrid137{
 constructor(cell=24){this.cell=cell;this.bins=new Map();this.order=new Map();this.scratch=[];this.bucketPool146=[];}
 rebuild(actors){
  for(const b of this.bins.values()){b.length=0;this.bucketPool146.push(b);}this.bins.clear();this.order.clear();
  for(let i=0;i<actors.length;i++){const a=actors[i],k=Math.floor(a.z/this.cell);let b=this.bins.get(k);if(!b)this.bins.set(k,b=this.bucketPool146.pop()??[]);b.push(a);this.order.set(a,i);}
 }
 remove(a){this.order.delete(a);}
 near(z,r=100){
  const out=this.scratch;out.length=0;
  // Padding covers movement within the current simulation step and bin boundaries.
  for(let k=Math.floor((z-r-12)/this.cell);k<=Math.floor((z+r+12)/this.cell);k++){
   const b=this.bins.get(k);if(b)for(const a of b)if(this.order.has(a)&&Math.abs(a.z-z)<=r)out.push(a);
  }
  out.sort((a,b)=>this.order.get(a)-this.order.get(b));return out;
 }
}
