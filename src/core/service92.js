// Independent ambulance scheduler: no random ambient spawns and no immediate retry storms.
export const ambulanceDelay92=(random=Math.random())=>180+Math.max(0,Math.min(1,random))*120;
export function ambulanceDue92(now,next,active,enabled=true){
 return enabled&&!active&&now>=next;
}
export function ambulanceNext92(now,spawned,random=Math.random()){
 return now+(spawned?ambulanceDelay92(random):5);
}
