import { readFileSync,statSync } from 'node:fs';
import {strict as assert} from 'node:assert';
import {description} from './dist/facts.js';
const read=name=>JSON.parse(readFileSync('dist/data/'+name+'.json'));
const index=read('index'),details=read('details'),systems=read('systems'),motion=read('motion'),credits=read('credits');
const exists=f=>assert(statSync('dist/'+f).size>0, 'Missing '+f);
const counts={standard:[1664,464,840,544,306,613,316,510,130,71,250,249,204,178],female:[836,407,1022,474,256,538,396,498,132,77,253,301,213,168]};
for(const ref of Object.keys(index)){
 const ids=new Set(index[ref].map(r=>r[0]));
 assert.equal(ids.size,index[ref].length);assert.equal(systems[ref].length,14);
 assert.deepEqual(systems[ref].map((_,i)=>index[ref].filter(row=>row[3]===i).length),counts[ref]);
 exists('assets/'+ref+'/body.webp');
 for(const s of systems[ref]){
  exists('assets/icons/'+s.icon);exists('assets/'+ref+'/'+s.id+'.webp');
  assert.ok(details[ref+'/'+s.cta[0]]);
  assert.ok(description(s.id,s.title,s,ref)[0]);
  for(const [id,label,icon] of s.items){
   assert(label&&ids.has(id)&&details[ref+'/'+id],ref+'/'+id);
   if(icon)exists('assets/icons/'+icon);
  }
  const menu=s.items.map(a=>a[0]);
  if(s.groups.length)assert.deepEqual(s.groups.flatMap(g=>g[2]).sort(),menu.sort());
 }
 for(const [key,d] of Object.entries(details)){
  if(!key.startsWith(ref+'/'))continue;
  const id=key.split('/')[1],s=systems[ref].find(x=>x.id===d.system);
  exists('assets/'+key+'.webp');
  assert.ok(s&&ids.has(id)&&d.name,key);
  assert.ok(description(id,d.name,s,ref)[0],key);
  assert.notEqual(description(id,d.name,s,ref)[0],description(s.id,s.title,s,ref)[0],key);
  if(d.action)assert(ids.has(d.action),key);
  for(const [target,label] of d.related)assert(ids.has(target)&&label,key);
  d.sources.forEach(([name,url])=>assert(name&&new URL(url).protocol==='https:',key));
 }
}
for(const m of motion)exists('assets/'+m+'.webm');
assert.equal(credits.tables.length,34);assert.equal(credits.records.length,242);assert.equal(motion.length,10);
console.log('Verified',index.female.length+index.standard.length,'entries,',Object.keys(details).length,'close-ups,',motion.length,'recordings and all 28 system menus.');
