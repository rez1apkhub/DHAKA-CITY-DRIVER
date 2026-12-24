// Local occupancy grid: bounded neighbor checks, no global pairwise crowd scan.
export function crowdGrid118(cell=0.8){
 const cells=new Map(); const key=(x,z)=>`${x}:${z}`;
 return {claim(x,z,gap=.65){const a=Math.floor(x/cell),b=Math.floor(z/cell),r=Math.ceil(gap/cell);for(let i=a-r;i<=a+r;i++)for(let j=b-r;j<=b+r;j++)for(const p of cells.get(key(i,j))||[])if((p.x-x)**2+(p.z-z)**2<gap*gap)return false;const k=key(a,b);if(!cells.has(k))cells.set(k,[]);cells.get(k).push({x,z});return true;}};
}
export function steeringResponse118(current,target,dt,response){return current+(target-current)*(1-Math.exp(-Math.max(0,dt)*response*(target?2:1.25)));}
