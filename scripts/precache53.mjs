import {readdirSync,writeFileSync,statSync,rmSync} from 'node:fs';
import {resolve,relative} from 'node:path';
const root=resolve('dist');
// Remove obsolete tracks even when a GitHub overlay retains their public files.
for(let i=2;i<=5;i++)rmSync(resolve(root,'audio/dhoom-0'+i+'.mp3'),{force:true});
function walk(dir){return readdirSync(dir).flatMap(name=>{const p=resolve(dir,name);return statSync(p).isDirectory()?walk(p):[relative(root,p).split('\\').join('/')];});}
const files=walk(root).filter(p=>!['sw.js','precache53.json'].includes(p)).sort();
writeFileSync(resolve(root,'precache53.json'),JSON.stringify(['./',...files.map(p=>'./'+p)]));
console.log('Offline precache:',files.length,'files');
