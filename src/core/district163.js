import {BYPASS_X} from './roadDimensions161.js';
import {LOCATIONS} from '../data/locations.js';
import {center,yaw,localX65} from './roadplay.js';
import {flyoverAt136,groundLanes138} from './flyover130.js';
// An authored virtual city index. Locations have distinct world coordinates and
// road styles; they are not a surveyed/satellite-accurate recreation of Dhaka.
const rows=[
 ['uttara',-2160,'modern','main'],['pallabi',-1980,'residential','local'],
 ['mirpur-10',-1800,'transit','parallel'],['banani',-1620,'modern','local'],
 ['gulshan-1',-1440,'modern','main'],['mohakhali',-1260,'transit','parallel'],
 ['agargaon',-1080,'civic','main'],['farmgate',-900,'transit','main'],
 ['karwan-bazar',-720,'market','parallel'],['bashundhara-city',-540,'commercial','main'],
 ['sangsad-bhaban',-360,'civic','main'],['asad-gate',-180,'commercial','main'],
 ['shyamoli',0,'mixed','main'],['mohammadpur',180,'residential','local'],
 ['dhanmondi',360,'residential','local'],['dhanmondi-15',540,'residential','parallel'],
 ['new-eskaton',720,'mixed','local'],['shahbag',900,'civic','main'],
 ['nilkhet',1080,'market','parallel'],['new-market',1260,'market','main'],
 ['motijheel',1440,'commercial','main'],['gulistan',1620,'market','parallel'],
 ['sayedabad',1800,'transit','main'],['jatrabari',1980,'mixed','parallel'],
 ['sadarghat',2160,'heritage','local']
];
export const DISTRICTS163=Object.freeze(rows.map(([id,z,profile,road])=>Object.freeze({id,z,profile,road})));
const byId=new Map(DISTRICTS163.map(d=>[d.id,d]));
// Vary the distance to the nearest turn instead of making every junction
// exactly the same distance from the starting camera.
const spawnOffset163=[-14,18,28,-18,22,36,-8,-16,25,8,-12,18,0,21,-5,32,-17,40,12,-20,25,34,-18,14,6];
export const district163=id=>byId.get(id)??byId.get('shyamoli');
export function districtAt163(z){
 const i=Math.max(0,Math.min(DISTRICTS163.length-1,Math.round(z/180)+12));
 return DISTRICTS163[i];
}
export const locationAt163=z=>LOCATIONS.find(l=>l.id===districtAt163(z).id);
export function spawn163(id,free=true){
 const d=district163(id),z=d.z+spawnOffset163[DISTRICTS163.indexOf(d)],f=flyoverAt136(z);
 // Trips start in a through lane to preserve their existing route/fare measures;
 // free exploration also begins on a variety of actual connected roads.
 const road=free?d.road:'main';
 const x=road==='local'?localX65(z)-1.85:road==='parallel'?BYPASS_X-1.5:f?groundLanes138(-1)[0]:(d.profile==='commercial'||d.profile==='modern'?-9.05:-6.15);
 const a=road==='local'?Math.atan((center(z+.1)+localX65(z+.1)-center(z-.1)-localX65(z-.1))/.2)-yaw(z):0;
 return {x,z,yaw:a,road,profile:d.profile,id:d.id};
}
export function skylineHeight163(z,h,n){
 const p=districtAt163(z).profile;
 if(p==='residential'||p==='heritage')return h*.70+(Math.abs(n)%3)*.6;
 if(p==='modern'||p==='commercial')return h*1.2;
 if(p==='market')return h*.83;
 if(p==='civic')return h*.88;
 return h;
}
