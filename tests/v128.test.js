import test from 'node:test';
import assert from 'node:assert/strict';
import {isLandscape128,requestPortrait128} from '../src/core/portrait128.js';

test('V128 prefers upright mobile play and preserves desktop display',()=>{
 assert.equal(isLandscape128({mobile:true,width:390,height:844,type:'portrait-primary'}),false);
 assert.equal(isLandscape128({mobile:true,width:844,height:390,type:'landscape-primary'}),true);
 assert.equal(isLandscape128({mobile:true,width:844,height:390}),true);
 assert.equal(isLandscape128({mobile:true,width:390,height:844}),false);
 assert.equal(isLandscape128({mobile:false,width:1920,height:1080,type:'landscape-primary'}),false);
 // The screen orientation event can arrive before the viewport resizes.
 assert.equal(isLandscape128({mobile:true,width:390,height:844,type:'landscape-secondary'}),true);
 assert.equal(isLandscape128({mobile:true,width:844,height:390,type:'portrait-primary'}),true);
});

test('V128 avoids interrupting typing in an upright soft-keyboard viewport',()=>{
 assert.equal(isLandscape128({mobile:true,width:390,height:250,type:'portrait-primary',editing:true}),false);
 assert.equal(isLandscape128({mobile:true,width:390,height:250,editing:true}),false);
 assert.equal(isLandscape128({mobile:true,width:844,height:390,type:'landscape-primary',editing:true}),true);
});

test('V128 requests only a portrait lock and handles unsupported or denied locks',async()=>{
 const calls=[];
 const orientation={lock:async type=>calls.push(type)};
 assert.equal(await requestPortrait128({mobile:true,installed:true,orientation}),true);
 assert.deepEqual(calls,['portrait-primary']);
 assert.equal(await requestPortrait128({mobile:true,installed:false,orientation}),false);
 assert.equal(await requestPortrait128({mobile:false,installed:true,orientation}),false);
 assert.deepEqual(calls,['portrait-primary']);
 assert.equal(await requestPortrait128({mobile:true,installed:true}),false);
 assert.equal(await requestPortrait128({mobile:true,installed:true,orientation:{lock:async()=>{throw new Error('Not supported')}}}),false);
});
