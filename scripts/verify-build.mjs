import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
const root=resolve('dist');
for(const p of ['index.html','sw.js','manifest.webmanifest','audio/night-drive.mp3',...Array.from({length:5},(_,i)=>'audio/dhoom-0'+(i+1)+'.mp3'),'icons/icon-192.png']) if(!existsSync(resolve(root,p))) throw Error('Missing '+p);
const html=readFileSync(resolve(root,'index.html'),'utf8');
for(const [,p] of html.matchAll(/(?:src|href)="(\.\/[^"#?]+)"/g)) if(!existsSync(resolve(root,p))) throw Error('Missing HTML asset '+p);
if(!html.includes('./assets/')) throw Error('Expected relative bundled assets');
console.log('Build asset verification passed');
