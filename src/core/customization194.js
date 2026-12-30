// Cosmetic purchases unlock across the garage. Equipped looks are independent
// for the electric-rickshaw family, CNG, and each owned private car.
import {CUSTOMS} from '../data/vehicleData.js';
import {activeCar160} from './business160.js';
const stock='stock194';
export function customKey194(d){const id=d.career?.active;return id==='cng'?'cng':id==='car'?'car:'+(activeCar160(d)?.id??0):'rickshaw';}
export function customCategories194(key){
 const car=key.startsWith('car:');
 return Object.keys(CUSTOMS).filter(k=>!car||!['seat','roof'].includes(k));
}
export function customItems194(key,cat){
 if(!customCategories194(key).includes(cat))return [];
 const items=CUSTOMS[cat].items;
 if(key.startsWith('car:')&&cat==='acc')return items.filter(i=>['chrome','piping147','badges147','stepGlow194','rearReflect194','bumper194'].includes(i.id));
 return items;
}
export function defaultCustom194(key='rickshaw'){
 return {body:key==='rickshaw'?'lime':stock,seat:'black',roof:key==='rickshaw'?'green':stock,finish:stock,trim:stock,wheels:stock,decal:stock,acc:[]};
}
export function normalizeCustom194(raw,key='rickshaw'){
 const out=defaultCustom194(key);
 for(const cat of customCategories194(key)){
  const items=customItems194(key,cat);
  if(cat==='acc'){out.acc=Array.isArray(raw?.acc)?[...new Set(raw.acc)].filter(id=>items.some(i=>i.id===id)):[];}
  else if(items.some(i=>i.id===raw?.[cat]))out[cat]=raw[cat];
 }
 return out;
}
export function equippedCustom194(d,key=customKey194(d)){
 return normalizeCustom194(key==='rickshaw'?d.custom:d.vehicleCustom194?.[key],key);
}
export function setCustom194(d,key,profile){
 if(key==='rickshaw')d.custom=normalizeCustom194(profile,key);
 else {d.vehicleCustom194??={};d.vehicleCustom194[key]=normalizeCustom194(profile,key);}
}
export function initCustomization194(d,legacy=false){
 const old=d.vehicleCustom194&&typeof d.vehicleCustom194==='object'?d.vehicleCustom194:{};
 d.custom=normalizeCustom194(d.custom,'rickshaw');
 const next={};
 if(d.career?.owned?.includes('cng')||d.career?.active==='cng'){
  // Old CNG choices were written to the electric rickshaw's shared fields.
  // Recover them for the active CNG once, preserving the old rickshaw look.
  const prior=legacy&&d.career.active==='cng'?{...d.custom,roof:d.custom.roof==='green'?stock:d.custom.roof}:undefined;
  next.cng=normalizeCustom194(old.cng??prior,'cng');
 }
 for(const car of d.business160?.cars??[]){const key='car:'+car.id;if(old[key])next[key]=normalizeCustom194(old[key],key);}
 d.vehicleCustom194=next;
 if(!Array.isArray(d.owned))d.owned=[];
 d.owned=[...new Set(d.owned.filter(v=>typeof v==='string'))];
}
export function customItem194(cat,id){return CUSTOMS[cat]?.items.find(i=>i.id===id);}
export function chosenColor194(cat,id,fallback){return customItem194(cat,id)?.color??fallback;}
