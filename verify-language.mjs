import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {description} from './dist/facts.js';
import {entry,normalize,search} from './dist/search.js';
const read=s=>JSON.parse(readFileSync('dist/data/'+s+'.json','utf8'));
const dict=read('arabic'),systems=read('systems'),index=read('index'),details=read('details'),citations=read('titles-ar'),notes=read('notes-ar'),credits=read('credits'),creditLabels=read('credits-ar');
const arabic=/[\u0621-\u064a]/;
const identifiers=new Set(['GLUT2','LYVE-1','MAP17','NEPH1','SGLT1','SGLT2']);
const all=new Set(),paragraphs=new Set(),sources=new Set(),catalog={};
function ar(label){
 if(label==='Body system')return 'أحد أجهزة الجسم';
 return label.split('\n').map(s=>{
  s=s.trim(); const a=dict[s];
  assert(a?.trim()&&(arabic.test(a)||identifiers.has(s)&&a===s),s);
  all.add(s);
  assert.equal(s.split(' · ').length,a.split(' · ').length,s);
  assert.deepEqual(s.match(/\d+/g),a.match(/\d+/g),s);
  if(/\bleft\b/i.test(s))assert(/يسر|يسار/.test(a),s+' '+a);
  if(/\bright\b/i.test(s))assert(/يمن|يمين/.test(a),s+' '+a);
  assert(!/undefined|null|FIXME|TODO|[{}]/.test(a),s);
  return a;
 }).join('\n');
}
function testFact(id,name,s,model){
 for(const p of description(id,name,s,model)){
  assert(notes[p]?.length>20&&arabic.test(notes[p]),p);
  paragraphs.add(p);
 }
}
for(const [ref,sys] of Object.entries(systems)){
 catalog[ref]=index[ref].map(([id,label,parent,system])=>entry({id,label,parent,system,ref,saved:!!details[ref+'/'+id]},ar));
 for(const s of sys){
  ar(s.title);ar(s.label);ar(s.cta[1]);
  s.groups.forEach(([n])=>ar(n));s.items.forEach(([,n])=>ar(n));
  testFact(s.id,s.title,s,ref);
  catalog[ref].push(entry({id:s.id,label:s.label,parent:'Body system',system:-2,ref,saved:true},ar,s.title));
 }
 for(const [k,d] of Object.entries(details)){
  if(!k.startsWith(ref+'/'))continue;
  ar(d.name);
  d.related.forEach(([,n])=>ar(n));
  testFact(k.split('/')[1],d.name,sys.find(s=>s.id===d.system),ref);
  for(const [name] of d.sources){
   assert(citations[name]?.trim(),name);sources.add(name);
  }
 }
}
for(const f of credits.families){
 assert(creditLabels[f.group]&&creditLabels[f.title],f.title);
}
for(const row of credits.tables)assert(creditLabels[row.name.split('table for ').pop()],row.name);
assert.equal(all.size,7313);assert.equal(paragraphs.size,214);assert.equal(sources.size,471);
const tests={'اَلْقَلْب':'heart','قـلب':'heart','HEART':'heart','الكلى':'kidney','العين':'eye','المخ':'brain','الدماغ':'brain','الرئتين':'lung','الرئة':'lung','الزغابات المعوية':'villus','الحمض النووي':'dna','DNA':'dna','الجلد':'skin','العمود الفقري':'system-skeletal','الجهاز الهضمي':'system-digestive','العظام':'system-skeletal','العضلات':'system-muscular','الكبد':'liver','Kidney':'kidney','كريات الدم الحمراء':'erythrocyte','الرحم':'uterus','القصبة الهوائية':'trachea'};
for(const refs of [['standard','female'],['female','standard']]){
 for(const [q,id] of Object.entries(tests)){
  const found=search(catalog,refs,null,q);
  assert.equal(found[0]?.id,id,q+' returned '+found[0]?.id);
 }
 const scoped=search(catalog,[refs[0]],0,'القلب');
 assert(scoped.length>0&&scoped.every(x=>x.system===0));
 assert.equal(search(catalog,refs,null,'بدوننتيجةغيرموجودة').length,0);
}
assert.equal(normalize('الشريان ١٢٣'),normalize('شريان 123'));
assert.equal(normalize('أُذُن'),normalize('اذن'));
assert.equal(normalize('الرِّئة'),normalize('رئه'));
console.log('Checked translations for',all.size,'labels and contexts,',paragraphs.size,'paragraphs,',sources.size,'citation titles,',credits.families.length,'reference groups and',credits.tables.length,'tables.');
console.log('Passed bilingual ranked search for both references, scoped lookup, empty results, spelling variants and Arabic-Indic digits.');
