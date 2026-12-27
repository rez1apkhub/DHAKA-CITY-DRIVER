// Retry on fresh canvases: context attributes cannot be changed after creation.
export function startRenderer135(original,Renderer,antialias){
 const attempts=[{antialias,powerPreference:'high-performance'},{antialias:false,powerPreference:'default'},{antialias:false,powerPreference:'low-power'}];
 const errors=[];
 for(const [i,options] of attempts.entries()){
  const canvas=original.cloneNode(false);
  let reason='';
  const onError=e=>{reason=e.statusMessage||'';};
  canvas.addEventListener('webglcontextcreationerror',onError);
  try{
   const renderer=new Renderer({canvas,...options,failIfMajorPerformanceCaveat:false});
   original.replaceWith(canvas);
   if(i)console.warn('DCD V135 graphics fallback',i,errors);
   return {renderer,canvas};
  }catch(e){errors.push(`${options.powerPreference}: ${e.message||String(e)}${reason?' ('+reason+')':''}`);}
  finally{canvas.removeEventListener('webglcontextcreationerror',onError);}
 }
 throw new Error(errors.join(' | '));
}
