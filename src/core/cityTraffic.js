// Deterministic bus stops on main road, away from junctions.
export function nextBusStop(z,dir){const offset= -60, spacing=180;return offset+spacing*(dir<0?Math.floor((z-offset)/spacing):Math.ceil((z-offset)/spacing));}
export function busStopTarget(e,dt){
 if(e.kind!=='bus'||e.x < -18 || e.turn || e.laneTarget!=null)return Infinity;
 if(e.stopWait>0){e.stopWait=Math.max(0,e.stopWait-dt);return 0;}
 const z=nextBusStop(e.z,e.dir), d=(z-e.z)*e.dir;
 if(e.lastStop===z||d>30)return Infinity;
 if(d<1.2&&e.speed<.8){e.lastStop=z;e.stopWait=5;return 0;}
 return Math.sqrt(2*2.5*Math.max(0,d-.5));
}
export function crossingClear(e,actors,p){return [...actors,{...p,type:'veh',w:1.3,l:2.6,dir:-1}].every(o=>o===e||o.type!=='veh'||Math.abs(o.x-e.x)> (o.w||1.8)/2+2||Math.abs(o.z-e.z)> (o.l||4)/2+Math.max(5,Math.abs(o.speed||0)*2));}
export function turnBlocked(e,actors,p){return [...actors,{...p,w:1.3,l:2.6}].some(o=>o!==e&&!(o.type==='obs'&&!o.solid)&&Math.abs(o.z-e.z)<((o.l||.6)+e.w)/2+1&&Math.abs(o.x-e.x)<((o.w||.6)+e.l)/2+1);}
