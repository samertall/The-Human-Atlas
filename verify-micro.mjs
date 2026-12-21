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
 if(catalog[k][0]==="oct"){const view=g.children[0],count=catalog[k][2];view.userData.show(0);const start=view.material.map.image.data.slice();for(let i=1;i<count;i++)view.userData.show(i);assert.notDeepEqual(view.material.map.image.data,start,k);const alt=await specimen(k,{[k]:["illustration"]});assert(alt.children.length>1,k)}
 if(catalog[k][0]==="scan"){const e=catalog[k],m=g.children[0];assert.equal(m.material.uniforms.field.value.image.data.length,e[5].reduce((a,b)=>a*b));for(let axis=0;axis<3;axis++){assert(e[4][axis]+e[5][axis]<=e[2][axis]);m.userData.update(axis,e[5][axis]-1,.5);assert(m.material.uniforms.section.value<1)}}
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
const {createHash}=await import('node:crypto');
const {gunzipSync}=await import('node:zlib');
for(const [file,hash] of Object.entries({
 'scans/6948':'308a04f7652e59dc8793d8c769ef10f1b80a1be2710710a2e7d0ad4ffeee616b',
 'retina/oct':'2979ed3e0c78d9540a952c78a3496ebf00b45b898b03cdc1e6955ffe05acf2de',
 'retina/ao':'a0df58458ba42bc885e14b37e2639b34dc5ea05f060dffa3a16e9c8026212603'
}))assert.equal(createHash('sha256').update(gunzipSync(readFileSync('dist/'+file+'.gz'))).digest('hex'),hash,file);
