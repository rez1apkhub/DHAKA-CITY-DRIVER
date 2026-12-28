// Fixed, original three-wheeler designs. All use the existing traffic physics.
const entries=[
 ['cng-classic','cng',0x16894b,0x222a28,0xb5d5ac,0x303637,'classic','সিএনজি'],
 ['cng-forest','cng',0x0b6b38,0x252926,0xc7b565,0x383735,'grille','সিএনজি'],
 ['cng-city','cng',0x17865e,0x263334,0xc9decc,0x233b3c,'modern','সিএনজি'],
 ['cng-emerald','cng',0x1b9c53,0x232b2b,0xf3db94,0x333638,'grille','সিএনজি'],
 ['auto-gold','erickshaw',0x303332,0xf1b52b,0xa82d37,0x74443b,'covered','অটো রিকশা'],
 ['auto-green','erickshaw',0x278846,0x146240,0xf3bd43,0x262f2d,'open','অটো রিকশা'],
 ['auto-blue','erickshaw',0x2867aa,0x233d69,0xf3d56b,0x384457,'covered','অটো রিকশা'],
 ['auto-red','erickshaw',0xb62b38,0x26694b,0xf3c949,0x493237,'open','অটো রিকশা'],
];
export const THREE_FLEET154=Object.freeze(entries.map(([id,kind,paint,roof,trim,seat,style,label])=>Object.freeze({id,kind,paint,roof,trim,seat,style,label})));
const byKind={cng:THREE_FLEET154.filter(d=>d.kind==='cng'),erickshaw:THREE_FLEET154.filter(d=>d.kind==='erickshaw')};
export function threeDesign154(kind,id,random=Math.random){
 const list=byKind[kind];if(!list)return null;
 if(id!=null)return list.find(d=>d.id===id)??list[0];
 return list[Math.max(0,Math.min(list.length-1,Math.floor(random()*list.length)))];
}
export const THREE_WHEELS154=Object.freeze({
 cng:Object.freeze([Object.freeze([0,.31,-1.03,.31,.15]),Object.freeze([-.57,.33,.74,.33,.15]),Object.freeze([.57,.33,.74,.33,.15])]),
 erickshaw:Object.freeze([Object.freeze([0,.34,-1.00,.34,.12]),Object.freeze([-.55,.35,.77,.35,.13]),Object.freeze([.55,.35,.77,.35,.13])]),
 // Existing pedal rickshaw wheel locations (for the LOD only).
 rickshaw:Object.freeze([Object.freeze([0,.36,-.98,.36,.095]),Object.freeze([-.55,.36,.73,.36,.095]),Object.freeze([.55,.36,.73,.36,.095])]),
});
