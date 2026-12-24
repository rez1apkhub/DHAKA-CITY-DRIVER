// Map coordinates are logical 150px units, independent of canvas pixel density.
export function pickMap114(pins,clientX,clientY,rect){
 if(!rect||rect.width<=0||rect.height<=0||!Number.isFinite(clientX)||!Number.isFinite(clientY))return null;
 const x=(clientX-rect.left)*150/rect.width,y=(clientY-rect.top)*150/rect.height;
 let best=null,d=11;for(const pin of pins??[]){const n=Math.hypot(x-pin.px,y-pin.py);if(n<d){best=pin;d=n;}}return best;
}
