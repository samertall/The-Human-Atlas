import {readFileSync} from 'node:fs';
import {anatomy} from './dist/geometry.js';
const data=n=>JSON.parse(readFileSync('dist/data/'+n+'.json'));
global.fetch=async name=>new Response(readFileSync('dist/'+name));
for(const [ref,systems] of Object.entries(data('systems'))){
 const dictionary=data('arabic');
 const all=await anatomy(ref,'all'),entries=new Map(data('index')[ref].map(x=>[x[0],x]));
 for(const s of systems){
 const key=s.id.slice(7),parts=await anatomy(ref,key,all);
 const selected=parts.length?parts:all.filter(p=>entries.get(p.id)?.[3]===systems.indexOf(s));
 for(const p of [...all,...selected]){
  const row=entries.get(p.id);
  if(!row||!row[1].split('\n').every(label=>dictionary[label.trim()]))throw Error('Missing label '+p.id);
  if(!Number.isFinite(p.g.boundingBox.max.x)||!p.g.index.count)throw Error('Missing geometry '+p.id)
 }
 console.log(ref,key,selected.length,'surfaces');
 if(!selected.length||selected.some(p=>!entries.has(p.id)))throw Error('Empty system');
 }
}
