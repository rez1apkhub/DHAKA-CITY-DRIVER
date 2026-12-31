// Consistent car-following: preserve a small bumper gap and respond to a
// moving queue smoothly. No extra vehicles or all-pairs pass required.
export function queuePace206(gap,lead,cruise,speed,heavy=false){
 if(!Number.isFinite(gap)||gap>200)return cruise;
 const stand=heavy?1.65:1.15,headway=heavy?.67:.49;
 if(gap<=stand)return 0;
 const margin=Math.max(0,gap-stand-Math.max(0,speed)*headway);
 return Math.min(cruise,Math.max(0,lead)+Math.sqrt(2*2.8*margin));
}
export function queueAdvance206(gap,speed,dt){
 const wanted=Math.max(0,speed)*Math.max(0,dt);
 return Math.min(wanted,Math.max(0,gap-.48));
}
// The first car moves as the light clears; subsequent cars start gently
// as space opens, with vehicle-dependent acceleration.
export function queueAcceleration206(kind,gap,speed){
 const heavy=kind==='bus'||kind==='truck';
 return (heavy?1.55:2.65)*(speed<1.2&&gap<12?.76:1);
}

// Redistribute the existing actor budget into the visible corridor during
// rush periods instead of increasing the total number of simulated cars.
export function corridorDistance206({near=false,behind=false,mobile=false,scale=1,rhythm,roll=.5}={}){
 const r=Math.max(0,Math.min(1,Number.isFinite(roll)?roll:.5));
 const rush=['morning','evening','market'].includes(rhythm?.id);
 if(near)return 30+r*(rush?56:79);
 if(behind)return 45+r*60;
 return (rush?(mobile?58:110):mobile?(scale<.32?70:100):170)+r*45;
}
