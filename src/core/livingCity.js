import { LOCATIONS, distanceKm, interpolate } from '../data/locations.js';
export const bnNames = {'nilkhet':'নীলক্ষেত','shyamoli':'শ্যামলী','mohammadpur':'মোহাম্মদপুর','asad-gate':'আসাদ গেট','sangsad-bhaban':'সংসদ ভবন','dhanmondi':'ধানমন্ডি','new-market':'নিউ মার্কেট','bashundhara-city':'বসুন্ধরা সিটি','mirpur-10':'মিরপুর দশ','farmgate':'ফার্মগেট','shahbag':'শাহবাগ','gulistan':'গুলিস্তান','sadarghat':'সদরঘাট','uttara':'উত্তরা','banani':'বনানী','mohakhali':'মহাখালী','karwan-bazar':'কারওয়ান বাজার','jatrabari':'যাত্রাবাড়ী','sayedabad':'সায়েদাবাদ','dhanmondi-15':'ধানমন্ডি পনেরো','motijheel':'মতিঝিল','gulshan-1':'গুলশান এক','agargaon':'আগারগাঁও','pallabi':'পল্লবী','new-eskaton':'নিউ ইস্কাটন'};
export const banglaName = l => bnNames[l.id] || l.name;
// Geographic approximation only: project nearby landmarks onto the trip's coordinate segment.
export function routeLandmarks(a,b,meters){
 const dx=b.lng-a.lng,dy=b.lat-a.lat, den=dx*dx+dy*dy;
 if(!den)return [];
 return LOCATIONS.filter(l=>l.id!==a.id&&l.id!==b.id).map(l=>({l,t:((l.lng-a.lng)*dx+(l.lat-a.lat)*dy)/den})).filter(v=>v.t>.12&&v.t<.88&&distanceKm(v.l,interpolate(a,b,v.t))<.45).sort((x,y)=>x.t-y.t).filter((v,i,arr)=>!i||(v.t-arr[i-1].t)*meters>90);
}
export function bargain(p,quote,round=0){
 if(quote<=p.offer)return {kind:'accept',fare:quote,line:'আচ্ছা মামা, চলেন।'};
 if(round>=3&&quote>p.maxPay)return {kind:'leave',line:'না মামা, অন্য রিকশা দেখি।'};
 if(round>0&&quote<=p.maxPay)return {kind:'accept',fare:quote,line:'আচ্ছা মামা, চলেন।'};
 const offer=round===0?p.offer:Math.min(Math.floor(p.maxPay/5)*5,p.offer+20);
 return {kind:'counter',fare:offer,line:round===0?`এটা তো অনেক বেশি হয়ে গেল, ${offer} টাকা দিব।`:`আচ্ছা, ${offer} টাকা দিব, চলেন।`};
}
export const trackPose=(center,z,length)=>{const a=z-length/2,b=z+length/2;return {x:(center(a)+center(b))/2,z,yaw:Math.atan2(center(b)-center(a),length),length:Math.hypot(center(b)-center(a),length)};};
