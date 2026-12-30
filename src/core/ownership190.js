// Record actual virtual movement, not paid-route distance or stationary time.
const valid=/^(rickshaw|premium|cng|car:[1-9][0-9]{0,8})$/;
const finite=(v,max=1e9)=>Number.isFinite(v)?Math.max(0,Math.min(max,v)):0;
export const blankOwnership190=()=>({vehicles:{}});
export const ownershipKey190=d=>d.career?.active==='car'&&Number.isInteger(d.business160?.activeId)&&d.business160.activeId>0?'car:'+d.business160.activeId:['rickshaw','premium','cng'].includes(d.career?.active)?d.career.active:'rickshaw';
const blank=()=>({meters:0,sinceService:0,services:0,serviceSpend:0});
export function normalizeOwnership190(v){
 const result=blankOwnership190();for(const [k,r] of Object.entries(v?.vehicles??{}).slice(0,64)){
  if(!valid.test(k)||!r||typeof r!=='object')continue;
  const meters=finite(r.meters);result.vehicles[k]={meters,sinceService:finite(r.sinceService,meters),services:Math.floor(finite(r.services)),serviceSpend:Math.floor(finite(r.serviceSpend))};
 }return result;
}
export const record190=d=>d.ownership190?.vehicles?.[ownershipKey190(d)]??blank();
const ensure=(d,key=ownershipKey190(d))=>{d.ownership190??=blankOwnership190();return d.ownership190.vehicles[key]??=blank();};
export function validTravel190(distance,dt){return Number.isFinite(distance)&&Number.isFinite(dt)&&dt>0&&dt<=.075001&&distance>=dt*.25&&distance<=dt*40?distance:0;}
export function addMileage190(d,meters){
 if(!Number.isFinite(meters)||meters<=0||meters>500)return d.condition;
 const r=ensure(d);r.meters=finite(r.meters+meters);r.sinceService=finite(r.sinceService+meters,r.meters);
 if(d.condition>45)d.condition=Math.max(45,d.condition-meters*.00035);
 return d.condition;
}
export function markService190(d,cost,target,key=ownershipKey190(d)){
 if(!Number.isFinite(cost)||cost<=0||!valid.test(key))return;
 const r=ensure(d,key);r.services++;r.serviceSpend=finite(r.serviceSpend+cost);if(target>=95)r.sinceService=0;
}
export const serviceDue190=r=>r.sinceService>=6000;
export function forgetSold190(d,id){if(d.ownership190?.vehicles)delete d.ownership190.vehicles['car:'+id];}
