// Stored preference is independent of PWA installation identity.
export const normalizeOrientation134=value=>['portrait','landscape','auto'].includes(value)?value:'portrait';
export const viewportOrientation134=(width,height)=>width>height?'landscape':'portrait';
export function orientationBlocked134({mobile,width,height,type='',preference}){
 const mode=normalizeOrientation134(preference);
 if(!mobile||mode==='auto')return false;
 const physical=typeof type==='string'&&/^(portrait|landscape)/.test(type)?type.split('-')[0]:null;
 // Both viewport and physical sensor must agree after a rotation.
 return viewportOrientation134(width,height)!==mode||(physical!==null&&physical!==mode);
}
export async function applyOrientation134({mobile,installed,orientation,native,preference}){
 if(!mobile)return false;
 const mode=normalizeOrientation134(preference);
 if(typeof native?.setOrientation==='function'){
  try{native.setOrientation(mode);return true;}catch(_){/* try web API */}
 }
 if(mode==='auto'){try{orientation?.unlock?.();return true;}catch(_){return false;}}
 if(!installed||typeof orientation?.lock!=='function')return false;
 try{await orientation.lock(mode);return true;}catch(_){return false;}
}
export const showroomScene134=name=>name==='menu'||name==='garage';
export function showroomFit134(width,height,name='menu'){
 const w=Math.max(1,width),h=Math.max(1,height),a=w/h,split=showroomScene134(name)&&w>=680&&a>1;
 if(name==='menu'&&!split)return {aspect:a,distance:a<1?Math.max(9.3,6.8/a):9.5,offsetX:0,offsetY:h*.19,height:2.4};
 if(split)return {aspect:a,distance:Math.max(8.2,18.5/a),offsetX:w*.27,offsetY:h*.025,height:2.1};
 return {aspect:a,distance:a<1?8.5/Math.max(.55,a)*.75:6.4,offsetX:0,offsetY:h*(a<1?.14:.06),height:1.9+(a<1?.6:0)};
}
