// Preserve overlapping world slots, regardless of direction or long-distance
// repositioning. Only outgoing instances may be recycled into missing cells.
export function stableSlots155(items,wanted,get){
 const missing=new Set(wanted),spare=[],pairs=[];
 for(const item of items){const z=get(item);if(missing.delete(z))pairs.push([item,z]);else spare.push(item);}
 let i=0;for(const z of missing){if(i>=spare.length)break;pairs.push([spare[i++],z]);}
 return pairs;
}
export const slots155=(high,count,step)=>Array.from({length:count},(_,i)=>high-i*step);
export const worldTop155=z=>Math.floor((z+240)/60)*60;
