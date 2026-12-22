import {junctionAt} from './junctions.js';
import { LOCATIONS, byId, distanceKm } from '../data/locations.js';
export const bnNames = {'nilkhet':'নীলক্ষেত','shyamoli':'শ্যামলী','mohammadpur':'মোহাম্মদপুর','asad-gate':'আসাদ গেট','sangsad-bhaban':'সংসদ ভবন','dhanmondi':'ধানমন্ডি','new-market':'নিউ মার্কেট','bashundhara-city':'বসুন্ধরা সিটি','mirpur-10':'মিরপুর দশ','farmgate':'ফার্মগেট','shahbag':'শাহবাগ','gulistan':'গুলিস্তান','sadarghat':'সদরঘাট','uttara':'উত্তরা','banani':'বনানী','mohakhali':'মহাখালী','karwan-bazar':'কারওয়ান বাজার','jatrabari':'যাত্রাবাড়ী','sayedabad':'সায়েদাবাদ','dhanmondi-15':'ধানমন্ডি পনেরো','motijheel':'মতিঝিল','gulshan-1':'গুলশান এক','agargaon':'আগারগাঁও','pallabi':'পল্লবী','new-eskaton':'নিউ ইস্কাটন'};
export const banglaName = l => bnNames[l.id] || l.name;
// Curated district connectivity, not a surveyed street network.
const chains=['uttara pallabi mirpur-10 agargaon farmgate karwan-bazar shahbag motijheel',
'shyamoli asad-gate sangsad-bhaban farmgate','shyamoli mohammadpur dhanmondi-15 dhanmondi new-market nilkhet shahbag',
'mirpur-10 shyamoli asad-gate dhanmondi new-market nilkhet','agargaon sangsad-bhaban farmgate','asad-gate dhanmondi','agargaon shyamoli','sangsad-bhaban dhanmondi','farmgate bashundhara-city karwan-bazar',
'mohakhali banani uttara','mohakhali gulshan-1 banani','farmgate mohakhali','karwan-bazar new-eskaton shahbag',
'new-eskaton motijheel','motijheel gulistan sadarghat','gulistan sayedabad jatrabari','motijheel sayedabad','nilkhet gulistan'];
const graph=new Map(LOCATIONS.map(l=>[l.id,new Map()]));
for(const chain of chains){const ids=chain.split(' ');for(let i=1;i<ids.length;i++){const a=ids[i-1],b=ids[i],d=distanceKm(byId[a],byId[b]);graph.get(a).set(b,d);graph.get(b).set(a,d);}}
export function areaRoute56(a,b){
 if(!a||!b||!graph.has(a.id)||!graph.has(b.id))return [];
 const dist=new Map([[a.id,0]]),prev=new Map(),pending=new Set(graph.keys());
 while(pending.size){let u=null,min=Infinity;for(const k of pending){const d=dist.get(k)??Infinity;if(d<min){min=d;u=k;}}if(u===null)break;pending.delete(u);if(u===b.id)break;
 for(const [v,w] of graph.get(u)){if(!pending.has(v))continue;const d=min+w;if(d<(dist.get(v)??Infinity)){dist.set(v,d);prev.set(v,u);}}}
 if(!dist.has(b.id))return [];
 const ids=[b.id];while(ids[0]!==a.id)ids.unshift(prev.get(ids[0]));
 const total=dist.get(b.id);return ids.map(id=>({l:byId[id],t:total?dist.get(id)/total:0}));
}
export function areaProgress56(route,start,target,z){
 const fraction=start===target?1:Math.max(0,Math.min(1,(z-start)/(target-start)));
 let i=0;while(i+1<route.length&&route[i+1].t<=fraction)i++;
 return {fraction,current:route[i]?.l,next:route[i+1]?.l};
}
export function routeLandmarks(a,b){return areaRoute56(a,b).slice(1,-1);}
export function metroSupportAllowed56(z,layout){
 return Math.abs(z-junctionAt(z).z)>8 && Math.abs(z-(Math.round((z+160)/360)*360-160))>4 &&
 !(layout?.places??[]).some(p=>p.type==='bridge'&&Math.abs(z-p.z)<p.length/2+1);
}
export function bargain(p,quote,round=0){
 if(quote<=p.offer)return {kind:'accept',fare:quote,line:'আচ্ছা মামা, চলেন।'};
 if(round>=3&&quote>p.maxPay)return {kind:'leave',line:'না মামা, অন্য রিকশা দেখি।'};
 if(round>0&&quote<=p.maxPay)return {kind:'accept',fare:quote,line:'আচ্ছা মামা, চলেন।'};
 const offer=round===0?p.offer:Math.min(Math.floor(p.maxPay/5)*5,p.offer+20);
 return {kind:'counter',fare:offer,line:round===0?`এটা তো অনেক বেশি হয়ে গেল, ${offer} টাকা দিব।`:`আচ্ছা, ${offer} টাকা দিব, চলেন।`};
}
export const trackPose=(center,z,length)=>{const a=z-length/2,b=z+length/2;return {x:(center(a)+center(b))/2,z,yaw:Math.atan2(center(b)-center(a),length),length:Math.hypot(center(b)-center(a),length)};};

// Free-roam district transitions use the curated adjacency graph, not GPS.
export function nextFreeDistrict78(origin,dir,sideRoad,previous){
 const neighbors=[...(graph.get(origin.id)?.keys()??[])].map(id=>byId[id]);
 const choices=neighbors.filter(l=>l.id!==previous?.id);
 const pool=choices.length?choices:neighbors;
 if(!pool.length)return origin;
 pool.sort((a,b)=>a.id.localeCompare(b.id));
 return pool[sideRoad?0:dir<0?pool.length-1:Math.floor(pool.length/2)];
}
