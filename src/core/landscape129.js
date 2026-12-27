// Accept either landscape direction, but require a wide mobile viewport.
// The physical orientation event can precede the viewport resize: keep the
// pause guard up until both agree. Desktop browser layout stays flexible.
export function isPortrait129({mobile,width,height,type=''}){
 if(!mobile)return false;
 if(typeof type==='string'&&type.startsWith('portrait'))return true;
 return height>=width;
}
export async function requestLandscape129({mobile,installed,orientation}){
 if(!mobile||!installed||typeof orientation?.lock!=='function')return false;
 try{await orientation.lock('landscape');return true;}catch(_){return false;}
}
