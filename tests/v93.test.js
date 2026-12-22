import test from 'node:test';
import assert from 'node:assert/strict';
import {AdaptiveBudget93,frameCeiling93,poseDue93,effectiveQuality93,shadowInterval93,mirrorPlan93} from '../src/core/performance93.js';
import {laneClear,chooseLane} from '../src/core/laneAI.js';

test('Adaptive budget reduces overloaded rendering then recovers gradually without thrashing',()=>{
 const g=new AdaptiveBudget93();
 for(let i=0;i<30;i++)g.sample(40,24,16.7);
 assert.equal(g.scale,.91);
 for(let i=0;i<300;i++)g.sample(40,24,16.7);
 assert.equal(g.scale,.58);
 for(let i=0;i<179;i++)g.sample(16.7,5,16.7);
 assert.equal(g.scale,.58);
 g.sample(16.7,5,16.7);assert.equal(g.scale,.62);
 g.reset();assert.equal(g.scale,1);
});
test('Stable display cadence does not trigger quality downgrade; invalid background intervals ignored',()=>{
 const g=new AdaptiveBudget93();
 for(let i=0;i<500;i++)g.sample(16.7,6,16.7);
 g.sample(400,200,16.7);
 assert.equal(g.scale,1);assert.equal(frameCeiling93(90,false),60);assert.equal(frameCeiling93(120,true),120);
});
test('Distant crowd animation decreases without freezing near driver',()=>{
 const near={},far={};let n=0,f=0;
 for(let i=0;i<120;i++){n+=Number(poseDue93(near,1/60,8,.7));f+=Number(poseDue93(far,1/60,100,.7));}
 assert.ok(n>=50&&f<=8&&f>0);
 assert.equal(effectiveQuality93('medium',.6),'low');
 assert.equal(effectiveQuality93('ultra',1),'ultra');
 assert.ok(shadowInterval93(.6,false)>shadowInterval93(1,false));
});
test('Mirrors alternate and continue refreshing under GPU pressure',()=>{
 const a=mirrorPlan93(0,null,'medium',.6,true);assert.equal(a.index,0);
 assert.equal(mirrorPlan93(200,a.state,'medium',.6,true).index,null);
 const b=mirrorPlan93(300,a.state,'medium',.6,true);assert.equal(b.index,1);
 assert.equal(mirrorPlan93(500,b.state,'medium',.6,false).index,null);
});
test('Allocation-free lane logic matches previous algorithm across seeded scenes',()=>{
 let seed=42;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const oldClear=(e,x,actors,p)=>[...actors,{...p,w:p.width||1.3,l:p.length||2.6}].every(o=>{
 if(o===e||(o.type==='obs'&&!o.solid))return true;
 const d=(o.z-e.z)*e.dir,buffer=(e.l+(o.l||.6))/2+(d>=0?Math.max(5,e.speed*1.5):Math.max(6,(o.speed||0)*1.5));
 return Math.abs(o.x-x)>(e.w+(o.w||.6))/2+.5||Math.abs(d)>buffer;});
 const oldChoose=(e,actors,p,jd,gap,ls)=>{
 if(e.x<-18||jd<30||gap>Math.max(12,e.speed*2)||ls>=e.cruise-1)return null;
 const lanes=e.dir<0?[-4.5,-1.5]:[1.5,4.5,7.5];
 const ahead=x=>Math.min(80,...[...actors,{...p,w:p.width||1.3,l:p.length||2.6}].filter(o=>o!==e&&!(o.type==='obs'&&!o.solid)&&Math.abs(o.x-x)<(e.w+(o.w||.6))/2+.3&&(o.z-e.z)*e.dir>0).map(o=>(o.z-e.z)*e.dir-(e.l+(o.l||.6))/2));
 return lanes.filter(x=>Math.abs(x-e.x)>1&&Math.abs(x-e.x)<=3.1&&oldClear(e,x,actors,p)).map(x=>({x,gap:ahead(x)})).filter(v=>v.gap>gap+3).sort((a,b)=>b.gap-a.gap)[0]?.x??null;};
 for(let i=0;i<1000;i++){
 const dir=r()<.5?-1:1,e={x:dir*(r()<.5?1.5:4.5),z:0,dir,w:1.7,l:4,speed:6+r()*10,cruise:15};
 const actors=[e,...Array.from({length:20},()=>({x:(r()-.5)*15,z:(r()-.5)*160,w:1+r()*2,l:1+r()*8,speed:r()*20,type:r()<.2?'obs':'veh',solid:r()<.5}))],p={x:r()*10-5,z:r()*40-20,speed:r()*20};
 const x=dir*4.5,gap=r()*16,ls=r()*14,jd=r()*100;
 assert.equal(laneClear(e,x,actors,p),oldClear(e,x,actors,p));
 assert.equal(chooseLane(e,actors,p,jd,gap,ls),oldChoose(e,actors,p,jd,gap,ls));
 }
});
