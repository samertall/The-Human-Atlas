// Local, bilingual lookup. Keep original spellings in the presentation data.
const synonyms={
 'system-cardiovascular':['الجهاز الدوري','جهاز الدوران','الجهاز القلبي الوعائي','الدورة الدموية','جهاز القلب والأوعية الدموية','circulatory system'],
 'system-skeletal':['العظام','الهيكل العظمي','العمود الفقري','bones','spine','vertebral column'],
 'system-muscular':['العضلات','عضلات الجسم','muscles'],
 'system-endocrine':['جهاز الغدد الصماء','الهرمونات','hormones'],
 'system-immune':['المناعة','جهاز المناعة','immune system'],
 'system-integumentary':['الجهاز اللحافي','الجهاز الجلدي','الشعر','hair','integumentary'],
 'system-sensory':['الحواس الخمس','الجهاز الحسي','أعضاء الحس','sensory'],
 'system-lymphatic':['الجهاز اللمفي','جهاز اللمف'],
 'system-connective':['الأنسجة الضامة','النسيج الرابط','connective tissues'],
 'system-reproductive':['التكاثر','جهاز التكاثر','الجهاز التناسلي الأنثوي','الجهاز التناسلي الذكري'],
 'system-nervous':['الأعصاب','الجهاز العصبي المركزي','nerves'],
 'system-respiratory':['التنفس','جهاز التنفس','مجرى التنفس','breathing'],
 'system-urinary':['الجهاز الإخراجي','جهاز الإخراج','المسالك البولية'],
 'system-digestive':['الهضم','جهاز الهضم','القناة الهضمية','digestive system'],
 heart:['cardiac','القلب البشري','قلبي','فؤاد'],myocardium:['heart muscle','عضلة القلب'],
 lung:['lungs','breathing','pulmonary','lung','الرئة','رئتين','الرئتين','الرئات'],
 brain:['cerebrum','neurological','المخ','دماغ الإنسان','مخ الإنسان'],
 kidney:['kidney','renal','kidneys','الكلى','الكليتين','الكليتان','الكُلية','الكلية اليسار'],
 'right-kidney':['الكلية اليمين','الكلية اليمنى'],eye:['eyes','eyeball','vision','العين','عيون','العينان','العينين','البصر','النظر','العين اليمين'],
 ear:['الأذن','الأذنين','السمع','الأذنان','ears','auditory','hearing'],
 erythrocyte:['red blood cell','rbc','erythrocytes','كريات الدم الحمراء','كرات الدم الحمراء','خلايا الدم الحمراء','خلية دم حمراء','كرية الدم الحمراء','الدم'],
 villus:['intestinal villi','villi','الزغابات','الخملات','الزغابات المعوية','الزغابة'],
 trachea:['windpipe','الرغامى','قصبه هوائيه'],bladder:['urinary bladder','المثانة'],
 pharynx:['throat','البلعوم','الحلق'],dna:['deoxyribonucleic acid','genetics','دنا','دي ان اي','دي إن إيه','الحمض النووي','المادة الوراثية','الحمض النووي الريبوزي منقوص الأكسجين'],
 stomach:['gastric','معده'],marrow:['bone marrow','نقي العظم','نخاع العظم'],face:['وجه الإنسان'],
 ovary:['ovaries','المبايض','المبيضان','المبيضين'],uterus:['womb'],testis:['testes','testicles','الخصيتان','الخصيتين'],
 skin:['integumentary','البشرة'],aorta:['اورطى','الشريان الأورطي','الأبهر','الأورطي'],
 'spinal-cord':['النخاع الشوكي','الحبل الشوكي','spinal cord'], 'small-intestine':['الأمعاء','المعي الدقيق','الأمعاء الدقيقة'],
 'large-intestine':['الأمعاء الغليظة','المعي الغليظ','colon'],thyroid:['الدرقية'],spleen:['طحال'],
 'lymph-node':['العقد اللمفاوية','عقدة لمفية','الغدد الليمفاوية','lymph nodes'],
 'pelvic-cavity':['الحوض','تجويف الحوض','pelvis']
};
export function normalize(s){
 return s.toLowerCase().normalize('NFD').replace(/\p{M}|\u0640/gu,'')
 .replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[ىئ]/g,'ي').replace(/ؤ/g,'و').replace(/ة/g,'ه')
 .replace(/[^a-z0-9ء-ي]+/gu,' ').trim().replace(/(^| )و?ال(?=[ء-ي]{2,})/g,'$1')
 .replace(/ليمفاو/g,'لمفاو');
}
export function entry(row,ar,extra=''){
 const {label,parent,id}=row;
 const labels=[label,ar(label),extra,extra&&ar(extra)].filter(Boolean).map(normalize);
 const tags=(synonyms[id]||[]).map(normalize);
 return {...row,labels,tags,alt:normalize(id),context:[normalize(parent),normalize(ar(parent))]};
}
export function search(catalog,refs,scope,input){
 const q=normalize(input),tokens=q.split(' '),rows=[],arabic=/[ء-ي]/.test(q);
 if(!q)return [];
 for(const ref of refs){
  for(const r of catalog[ref]){
   if(scope!==null&&r.system!==scope)continue;
   const labels=r.labels;
   const rank=labels.includes(q)?0:r.tags.includes(q)?1:
      labels.some(x=>x.startsWith(q+' '))?2:labels.some(x=>x.startsWith(q))?3:
      labels.some(x=>x.includes(' '+q))?4:labels.some(x=>x.includes(q))?5:
      r.alt===q?6:r.tags.some(x=>x.includes(q))?7:
      tokens.every(t=>labels.some(x=>x.includes(t))||r.tags.some(x=>x.includes(t))||r.alt.includes(t))?8:
      r.context.some(x=>x.includes(q))?9:
      tokens.length>1&&tokens.every(t=>r.context.some(x=>x.includes(t))||labels.some(x=>x.includes(t)))?10:99;
   if(rank<99)rows.push([rank,ref===refs[0]?0:1,r.saved?0:1,r]);
  }
 }
 const k=arabic?1:0,seen=new Set(),result=[];
 rows.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]||a[3].labels[k].length-b[3].labels[k].length||a[3].label.localeCompare(b[3].label));
 for(const [,,,r] of rows){
  if(seen.has(r.id))continue;
  seen.add(r.id); result.push(r);
 }
 return result
}
