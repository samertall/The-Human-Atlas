import {phase,processFor} from './dist/processes.js';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {specimen} from './dist/specimens.js';
global.fetch=async path=>new Response(readFileSync('dist/'+path));
const data=k=>JSON.parse(readFileSync('dist/data/'+k+'.json')),catalog=data('micro'),dict=data('arabic'),idx=data('index'),entries=new Map([...idx.standard,...idx.female].map(r=>[r[0],r]));
function label(k){const r=entries.get(k);assert(r,k);assert(dict[r[1].split('\n')[0].trim()],r[1])}
for(const k of Object.keys(catalog)){
 label(k);
 const context=entries.get(k)[2].split('\n')[0];assert(dict[context],context);
 const g=await specimen(k,catalog);
 if(processFor(k))for(const u of [0,.25,.5,.75,1]){phase(k,g,u);g.updateMatrixWorld();assert(g.children.every(m=>m.matrixWorld.elements.every(Number.isFinite)&&m.geometry.attributes.position.array.every(Number.isFinite)),k)}
 if(catalog[k][0]==="density"){const plane=g.children[1];for(const i of [0,catalog[k][2]-1]){plane.userData.slice(i);assert.equal(plane.position.z,i)}}
 assert(g.children.length&&Number.isFinite(g.scale.x)&&g.scale.x>0,k);
 for(const m of g.children){
 label(m.name);const geo=m.geometry;
 if(m.isInstancedMesh)assert(m.count===catalog[k][1],k);
 if(geo.index)assert(geo.index.array.every(v=>v<geo.attributes.position.count),k);
 assert(geo.attributes.position.array.every(Number.isFinite),k)
 }
}
console.log('Validated '+Object.keys(catalog).length+' microscopic views, bilingual names and geometry.');
