import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const root=resolve('dist');
for(const p of ['index.html','sw.js','manifest.webmanifest','audio/night-drive.mp3','audio/dhaka-cruise236.mp3','audio/dhoom-01.mp3','audio/dhaka-motion236.mp3','audio/dhaka-day243.mp3','audio/dhaka-evening243.mp3','icons/icon-192.png']) if(!existsSync(resolve(root,p))) throw Error('Missing '+p);
for(let i=2;i<=5;i++)if(existsSync(resolve(root,'audio/dhoom-0'+i+'.mp3')))throw Error('Unused turbo audio included');
const html=readFileSync(resolve(root,'index.html'),'utf8');
for(const [,p] of html.matchAll(/(?:src|href)="(\.\/[^"#?]+)"/g)) if(!existsSync(resolve(root,p))) throw Error('Missing HTML asset '+p);
if(!html.includes('./assets/')) throw Error('Expected relative bundled assets');
console.log('Build asset verification passed');
const precache=JSON.parse(readFileSync(resolve(root,'precache53.json'),'utf8'));
for(const p of precache)if(!existsSync(resolve(root,p)))throw Error('Missing offline asset '+p);
for(const [,p] of html.matchAll(/(?:src|href)="(\.\/[^"#?]+)"/g))if(!precache.includes(p))throw Error('HTML asset not precached '+p);
console.log('Offline precache verified:',precache.length,'entries');
const manifest=JSON.parse(readFileSync(resolve(root,'manifest.webmanifest'),'utf8'));
if(manifest.name!=='DHAKA CITY RIDER'||manifest.id!=='./')throw Error('DCR manifest identity mismatch');
for(const p of [...manifest.icons.map(i=>i.src),'icons/logo-384.png','icons/apple-touch-icon.png','icons/favicon-32.png','favicon.ico']){
 if(!existsSync(resolve(root,p))||!precache.includes('./'+p))throw Error('DCR icon not in offline build: '+p);
}
if(!html.includes('DHAKA CITY RIDER — V250'))throw Error('DCR title missing');
console.log('DCR branding and offline icons verified');
for(const p of ['audio/night-drive.mp3','audio/dhaka-cruise236.mp3','audio/dhoom-01.mp3','audio/dhaka-motion236.mp3','audio/dhaka-day243.mp3','audio/dhaka-evening243.mp3']){
 if(!precache.includes('./'+p))throw Error('Music missing from offline cache: '+p);
}
