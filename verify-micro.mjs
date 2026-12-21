import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {specimen} from './dist/specimens.js';
global.fetch=async path=>new Response(readFileSync('dist/'+path));
const data=k=>JSON.parse(readFileSync('dist/data/'+k+'.json')),catalog=data('micro'),dict=data('arabic'),idx=data('index'),entries=new Map([...idx.standard,...idx.female].map(r=>[r[0],r]));
function label(k){const r=entries.get(k);assert(r,k);assert(dict[r[1].split('\n')[0].trim()],r[1])}
for(const k of Object.keys(catalog)){
 label(k);
 const g=await specimen(k,catalog);
 assert(g.children.length&&Number.isFinite(g.scale.x)&&g.scale.x>0,k);
 for(const m of g.children){
 label(m.name);const geo=m.geometry;
 if(m.isInstancedMesh)assert(m.count===catalog[k][1],k);
 if(geo.index)assert(geo.index.array.every(v=>v<geo.attributes.position.count),k);
 assert(geo.attributes.position.array.every(Number.isFinite),k)
 }
}
console.log('Validated '+Object.keys(catalog).length+' microscopic views, bilingual names and geometry.');
