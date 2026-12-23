import test from 'node:test';
import assert from 'node:assert/strict';
import {createInstall108} from '../src/core/install108.js';
function fake({standalone=false,host='example.org',storage=new Map()}={}){const events={};return {location:{hostname:host},navigator:{standalone},matchMedia:()=>({matches:false}),localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},addEventListener:(k,v)=>events[k]=v,emit:(k,v)=>events[k]?.(v)};}
const event=outcome=>({preventDefault(){},async prompt(){},userChoice:Promise.resolve({outcome})});
test('install fallback visible on ordinary browser',async()=>{const c=createInstall108(fake());assert.equal(c.visible(),true);assert.equal(await c.install(),'help');});
test('installed standalone and native wrapper hide button',()=>{assert.equal(createInstall108(fake({standalone:true})).visible(),false);assert.equal(createInstall108(fake({host:'appassets.androidplatform.net'})).visible(),false);});
test('accepted install hides across reload, fresh prompt permits reinstall',async()=>{const storage=new Map(),w=fake({storage}),c=createInstall108(w);w.emit('beforeinstallprompt',event('accepted'));assert.equal(await c.install(),'accepted');assert.equal(c.visible(),false);const w2=fake({storage}),c2=createInstall108(w2);assert.equal(c2.visible(),false);w2.emit('beforeinstallprompt',event('dismissed'));assert.equal(c2.visible(),true);assert.equal(await c2.install(),'dismissed');assert.equal(c2.visible(),true);});
test('external install hides immediately',()=>{const w=fake(),c=createInstall108(w);w.emit('appinstalled');assert.equal(c.visible(),false);});
