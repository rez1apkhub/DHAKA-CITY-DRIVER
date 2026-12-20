import {readdirSync,writeFileSync,statSync} from 'node:fs';
import {resolve,relative} from 'node:path';
const root=resolve('dist');
function walk(dir){return readdirSync(dir).flatMap(name=>{const p=resolve(dir,name);return statSync(p).isDirectory()?walk(p):[relative(root,p).split('\\').join('/')];});}
const files=walk(root).filter(p=>!['sw.js','precache53.json'].includes(p)).sort();
writeFileSync(resolve(root,'precache53.json'),JSON.stringify(['./',...files.map(p=>'./'+p)]));
console.log('Offline precache:',files.length,'files');
