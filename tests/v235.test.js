import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';

const source=readFileSync(new URL('../src/style.css',import.meta.url),'utf8');
const css=source.slice(source.indexOf('/* V235:'));
const root=postcss.parse(css);
const selector='#hud[data-size][data-steering=arrows]';
const declarations=(rule)=>Object.fromEntries(rule.nodes.filter(n=>n.type==='decl').map(n=>[n.prop,n.value]));
const find=(container,s)=>container.nodes.find(n=>n.type==='rule'&&n.selector===s);
const media=(query)=>root.nodes.find(n=>n.type==='atrule'&&n.params===query);
const clamp=(a,b,c)=>Math.min(c,Math.max(a,b));

test('V235 clear glass preserves solid text / icons, distinct hue, and steady pressed hit targets',()=>{
 const glass=root.nodes.find(n=>n.type==='rule'&&n.selector.includes('.indicator-row button')&&n.nodes.some(d=>d.prop==='--tint235'));
 const g=declarations(glass);
 assert.equal(g.background,'linear-gradient(160deg,rgba(var(--tint235),.22),rgba(var(--tint235),.42))');
 assert.equal(g.opacity,'1');assert.equal(g.color,'#fff');assert.equal(g.transform,'none');
 assert.match(g['text-shadow'],/#000/);
 const active=root.nodes.find(n=>n.type==='rule'&&n.selector.includes('.ctl.on')&&n.nodes.some(d=>d.prop==='background'));
 assert.equal(declarations(active).transform,'none');assert.match(declarations(active).background,/\.46.*\.65/);
 for(const action of ['horn','rev','brake','gas','turbo']){
  const tint=root.nodes.find(n=>n.type==='rule'&&n.selector.includes('[data-ctl='+action+']')&&n.nodes.some(d=>d.prop==='--rim235'));
  assert.ok(tint,action);
 }
 assert.doesNotMatch(css,/backdrop-filter\s*:/);
});

test('V235 portrait five primary buttons fit safe width in both layouts and the normal height increases',()=>{
 const p=media('(orientation:portrait)');
 const base=declarations(find(root,selector));
 const portrait=declarations(find(p,selector));
 assert.equal(base['--safe-width235'],'calc(100vw - var(--edge-left235) - var(--edge-right235) - 8px)');
 assert.equal(portrait['--left235'],'min(240px,calc(.41 * var(--safe-width235)))');
 assert.equal(portrait['--right235'],'min(350px,calc(.59 * var(--safe-width235)))');
 assert.equal(portrait['--key92'],'clamp(64px,min(22vw,15vh),110px)');
 assert.equal(base['--gap92'],'4px');
 for(const [w,h] of [[280,500],[320,568],[360,640],[393,851],[430,932],[480,800],[600,900]]){
  for(const [l,r] of [[8,8],[20,8],[8,20]]){
   const usable=w-l-r-8,L=Math.min(240,.41*usable),R=Math.min(350,.59*usable);
   const arrow=(L-4)/2,pedal=(R-8)/3;
   assert.ok(L+R+l+r+8<=w+.001);
   assert.ok(arrow>=44&&pedal>=44 || w===280,'touch width '+w);
   const key=clamp(64,Math.min(.22*w,.15*h),110);
   const old=clamp(58,.168*w,86);
   assert.ok(key>old,'taller actual touch box '+w);
   assert.ok(key+clamp(44,Math.min(.13*w,.10*h),62)+clamp(36,Math.min(.11*w,.08*h),50)+28+8<h/2);
  }
 }
 for(const side of ['left','right']){
  const rule=find(root,selector+'[data-layout=mirrored] .ctl-'+side);
  assert.ok(rule);assert.equal(declarations(rule)[side],'auto');
 }
 const sizing=root.nodes.find(n=>n.type==='rule'&&n.selector.includes('.ctl-right>.ctl[data-ctl]')&&n.selector.includes('.ctl-left'));
 assert.equal(declarations(sizing).height,'var(--key92)');
 assert.equal(declarations(sizing).width,'100%');
});

test('V235 landscape keeps room between control columns and repairs stay above portrait right controls',()=>{
 const base=declarations(find(root,selector));
 assert.equal(base['--left235'],'min(calc(2.28 * var(--key92) + var(--gap92)),calc(.41 * var(--safe-width235)))');
 assert.equal(base['--right235'],'min(calc(3 * var(--key92) + 2 * var(--gap92)),calc(.59 * var(--safe-width235)))');
 for(const [w,h] of [[480,280],[568,320],[640,360],[851,393],[960,540],[1280,720]]){
  const key=h<=320?44:clamp(44,.14*h,76),usable=w-24;
  const L=Math.min(2.28*key+4,.41*usable),R=Math.min(3*key+8,.59*usable);
  assert.ok(L+R+24<=w+.001);assert.ok((L-4)/2>=44);assert.ok((R-8)/3>=44);
 }
 const p=media('(orientation:portrait)');
 assert.equal(declarations(find(p,selector+' .service-controls')).bottom,'calc(var(--lift235) + var(--key92) + var(--utility92) + 12px)');
});
