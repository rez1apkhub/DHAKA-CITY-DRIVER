// Foreground recovery is independent of driving simulation and of browser
// WebGL context events: Android can discard graphics without emitting one.
export class ResumeGate237 {
 constructor(){this.blocks=new Set();this.pending=false;this.lost=false;this.fresh=false;this.requested=false;this.failures=0;this.retryAt=0;}
 suspend(reason,fresh=false){
  if(this.blocks.has(reason))return false;
  const first=!this.blocks.size;this.blocks.add(reason);this.pending=true;this.fresh||=fresh;this.requested=false;
  if(first){this.failures=0;this.retryAt=0;}return first;
 }
 wake(reason){this.blocks.delete(reason);}
 contextLost(){this.lost=true;this.pending=true;this.requested=false;this.fresh=true;this.failures=0;this.retryAt=0;}
 contextRestored(){this.lost=false;this.pending=true;this.failures=0;this.retryAt=0;}
 request(fresh=true){this.pending=true;this.fresh||=fresh;this.failures=0;this.retryAt=0;}
 blocked(hidden=false){return hidden||this.blocks.size>0;}
 canRun(hidden=false){return !this.blocked(hidden)&&!this.lost&&!this.pending;}
 ready(now,hidden=false){return !this.blocked(hidden)&&this.pending&&this.failures<3&&now>=this.retryAt;}
 failed(now){this.failures++;this.retryAt=now+Math.min(5000,500*this.failures);this.pending=true;}
 complete(){const resume=this.requested;this.pending=this.lost=this.fresh=this.requested=false;this.failures=0;this.retryAt=0;return resume;}
}
// Retain CPU-side scene, geometry, vehicle/passenger state. Refresh shared
// textures once, including hidden LOD variants, maps and shadow resources.
export function refreshGraphics237(roots,{releaseMaterials=false}={}){
 const materials=new Set(),textures=new Set(),nodes=new Set(),shadows=new Set();
 const texture=t=>{if(t?.isTexture&&!textures.has(t)){textures.add(t);t.needsUpdate=true;}};
 const material=m=>{if(!m||materials.has(m))return;materials.add(m);if(releaseMaterials)m.dispose?.();for(const v of Object.values(m))texture(v);for(const u of Object.values(m.uniforms??{}))texture(u?.value);m.needsUpdate=true;};
 const visit=o=>{if(!o||nodes.has(o))return;nodes.add(o);for(const m of [].concat(o.material??[]))material(m);texture(o.background);texture(o.environment);if(o.shadow&&!shadows.has(o.shadow)){shadows.add(o.shadow);for(const key of ['map','mapPass']){o.shadow[key]?.dispose?.();o.shadow[key]=null;}o.shadow.needsUpdate=true;}for(const c of o.children??[])visit(c);visit(o.userData?.proxy50);for(const c of o.userData?.full50??[])visit(c);visit(o.userData?.crowd61?.group);for(const c of o.userData?.crowd61?.full??[])visit(c);};
 for(const root of roots)visit(root);
 return {materials:materials.size,textures:textures.size,shadows:shadows.size};
}
