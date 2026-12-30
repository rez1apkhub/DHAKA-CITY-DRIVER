import {blankService189,rank189} from '../core/service189.js';
import {record190,serviceDue190} from '../core/ownership190.js';
import {MILESTONES191} from '../core/passport191.js';
import {fmtMoney} from '../core/util.js';
const km=n=>(n/1000).toFixed(2)+' km';
export function serviceCard189(d){
 const s=d.service189??blankService189(),rank=rank189(s,d.stats.reputation),next=s.clean<5?5:s.clean<15?15:s.clean<35?35:35;
 return '<section class="card info progression192"><div class="progression-title192"><b>Local driver reputation</b><span>'+rank+'</span></div><div class="progression-track192"><i style="width:'+Math.min(100,s.clean/next*100)+'%"></i></div><div class="kv"><span>Clean local rides</span><b>'+s.clean+' / '+next+'</b></div><div class="kv"><span>Current / best streak</span><b>'+s.streak+' / '+s.best+'</b></div><div class="kv"><span>Regular passenger trips</span><b>'+s.premiumRides+'</b></div><small>At least 5 clean local rides, 80 reputation and 2 clean pickups in an area unlock occasional preferred requests there.</small></section>';
}
export function ownershipCard190(d){
 const r=record190(d),due=serviceDue190(r);
 return '<section class="card info progression192"><div class="progression-title192"><b>Vehicle logbook</b><span class="'+(due?'service-due192':'')+'">'+(due?'Service advised':'Service OK')+'</span></div><div class="kv"><span>Odometer</span><b>'+km(r.meters)+'</b></div><div class="kv"><span>Distance since service</span><b>'+km(r.sinceService)+'</b></div><div class="progression-track192"><i style="width:'+Math.min(100,r.sinceService/6000*100)+'%"></i></div><div class="kv"><span>Recorded services</span><b>'+r.services+'</b></div><div class="kv"><span>Workshop spending</span><b>'+fmtMoney(r.serviceSpend)+'</b></div><small>Service is advised every 6 virtual km. Repairs remain optional; no automatic charge. Mileage starts from V192.</small></section>';
}
export function passportCard191(d){
 const count=d.explorer170?.stamps?.length??0;
 return '<section class="card info progression192"><div class="progression-title192"><b>City exploration milestones</b><span>'+count+'/25</span></div>'+MILESTONES191.map(m=>'<div class="kv"><span>'+(count>=m.count?'✓ ':'')+m.title+' · '+m.count+' stamps</span><b>'+(count>=m.count?'Unlocked':'+'+m.xp+' XP')+'</b></div>').join('')+'<small>New milestones award career XP once. Existing stamps keep their titles; replaying tours does not generate cash.</small></section>';
}
