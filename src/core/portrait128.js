// A physical landscape orientation blocks play on mobile only. If the
// orientation API is absent, use viewport geometry. A soft keyboard can make
// a portrait viewport temporarily wider than tall, so don't interrupt typing.
export function isLandscape128({mobile,width,height,type='',editing=false}){
 if(!mobile)return false;
 if(typeof type==='string'&&type.startsWith('landscape'))return true;
 if(editing)return false;
 return width>height;
}
// Normal browser tabs may refuse orientation locking. Never force fullscreen,
// and never throw or show an error when the platform declines the request.
export async function requestPortrait128({mobile,installed,orientation}){
 if(!mobile||!installed||typeof orientation?.lock!=='function')return false;
 try{await orientation.lock('portrait-primary');return true;}catch(_){return false;}
}
