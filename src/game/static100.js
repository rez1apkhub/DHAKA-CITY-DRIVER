// Freeze only explicitly static scene subtrees. The lot slot remains movable.
// Keep the geometry/material identities shared, never dispose cached shared assets.
export function freezeStatic100(group){
 group.traverse(node=>{node.updateMatrix();node.matrixAutoUpdate=false;});
 return group;
}
// Keep at most two LOD clones of the current variant per streamed lot.
// Switching back after a short detour reuses the exact existing model.
export function selectLot100(lot,variant,near,templates,farTemplates){
 if(lot.variant!==variant){
  if(lot.building)lot.slot.remove(lot.building);
  for(const g of Object.values(lot.lod100??{}))g.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
  lot.lod100={};lot.building=null;
 }
 lot.lod100??={};
 if(lot.near===near&&lot.variant===variant&&lot.building){if(lot.building.parent!==lot.slot)lot.slot.add(lot.building);return false;}
 if(lot.building)lot.slot.remove(lot.building);
 const key=near?'near':'far';
 lot.building=lot.lod100[key]??=freezeStatic100((near?templates:farTemplates)[variant].clone(true));
 lot.slot.add(lot.building);lot.variant=variant;lot.near=near;return true;
}
export function disposeLot100(lot){for(const g of Object.values(lot.lod100??{}))g.traverse(o=>{if(o.isInstancedMesh)o.dispose();});lot.lod100={};}

// Culled lots retain their bounded LOD cache, but skip scene graph traversal.
export function hideLot121(lot){if(lot.building?.parent===lot.slot)lot.slot.remove(lot.building);}
