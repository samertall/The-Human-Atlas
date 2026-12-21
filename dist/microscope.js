import {observations} from './fingertip.js';
import {phase,processFor,explanation,contactAt} from './processes.js';
import {colors as elementColors} from './specimens.js';
import * as T from './three.js';
import {specimen,elements,recolor} from './specimens.js';
import {normalize} from './search.js';
import {description} from './facts.js';
const L=window.atlasLanguage,t=L.text,$=s=>document.querySelector(s),id=k=>document.getElementById(k);
const [catalog,index,dict,details,systems,notes]=await Promise.all(['micro','index','arabic','details','systems','notes-ar'].map(x=>fetch('data/'+x+'.json').then(r=>r.json())));
const query=new URLSearchParams(location.search),ref=query.get('model')==='female'?'female':'standard';
const rows=new Map([...index.standard,...index.female,...index[ref]].map(r=>[r[0],r]));
const title=(k,arabic=L.arabic)=>{const s=rows.get(k)?.[1]?.split('\n')[0]||'';return arabic?dict[s]||s:s};
const keys=Object.keys(catalog),types=[['All studies','جميع الدراسات'],['Molecular coordinates','إحداثيات جزيئية'],['Microscopy','الفحص المجهري'],['Protein surfaces','أسطح البروتينات'],['Teaching models','نماذج تعليمية'],['Simulations','المحاكاة'],['Scan volumes','المسح الحجمي'],['Fingertip OCT','التصوير المقطعي لطرف الإصبع']];
const type=k=>['density','trace','scan','oct'].includes(catalog[k][0])?2:catalog[k].length>=3?1:catalog[k][0].startsWith('H01')?2:catalog[k][0]==='surface'?3:4;
const canvas=$('canvas'),stage=id('stage'),find=id('find'),select=id('systems'),list=id('list'),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,20),root=new T.Group(),ray=new T.Raycaster();
const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true});gl.setPixelRatio(Math.min(devicePixelRatio,2));
scene.add(root,new T.HemisphereLight(0xfff3e6,0x99b5dd,1.33));camera.position.z=4;
for(const [x,y,z,w,c] of [[2,4,4,2.3,0xffeee4],[-4,1,-3,3,0x98d6ff],[-2,0,3,.7,0xffffff]]){
 const light=new T.DirectionalLight(c,w);light.position.set(x,y,z);scene.add(light)
}
let current='',group,token=0,angle=0,pitch=0,zoom=1,turn=false,selected='',chemical=true,cut=false,isolated=false;
const origin=new T.Vector3(),pointers=new Map();
const tr=(k,en,ar)=>id(k).textContent=t(en,ar);
const hint=(k,en,ar)=>id(k).setAttribute('aria-label',id(k).title=t(en,ar));
gl.localClippingEnabled=true;
const plane=new T.Plane(new T.Vector3(0,0,-1),0);
let picked=-1;
const families=[
 ['friction-ridge','rapid-afferent','sustained-afferent','skin-scan','skin-scan-layer','skin-scan-spiral','skin-scan-plane','skin-scan-trough'],['fovea-scan','aoslo-scan'],['hemoglobin','deoxy-hemoglobin'],['sglt1-outward','sglt1-closed','sglt1-inward'],
 ['sglt2','sglt2-releasing','sglt2-inward'],['abca3','abca3-bound'],['albumin','albumin-apo'],
 ['sodium-potassium-pump','sodium-pump-outward','sodium-pump-k'],['olfactory-cng','olfactory-closed-channel'],
 ['short-linker','long-linker'],['cem-nucleosome','cem-linker','cem-core']
];
function inspectSite(e){
 const mesh=group.children[0],b=canvas.getBoundingClientRect();
 ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
 const local=ray.ray.clone().applyMatrix4(mesh.matrixWorld.clone().invert());
 const data=mesh.instanceMatrix.array,p=new T.Vector3(),world=new T.Vector3();
 let nearest=Infinity;picked=-1;
 for(let i=0;i<mesh.count;i++){
  const j=i*16,r=data[j];
  p.fromArray(data,j+12);
  const ds=local.distanceSqToPoint(p);if(ds>r*r)continue;
  const distance=local.origin.distanceTo(p)-Math.sqrt(r*r-ds);
  if(distance>=nearest)continue;
  if(cut&&plane.distanceToPoint(world.copy(p).applyMatrix4(mesh.matrixWorld))<0)continue;
  nearest=distance;picked=i
 }
 tint();panel();paint()
}
function tint(){
 const mesh=group.children[0];recolor(mesh,chemical);
 if(picked>=0)mesh.setColorAt(picked,new T.Color(0x33ffbc))
}
let playing=false,frame=0,elapsed=0,last=0;
let axis=2;
let diagram=false;
const finger=()=>catalog[current]?.[0]==='oct';
const film=()=>finger()&&!diagram;
const angular=()=>catalog[current]?.[1]==='vienna';
function showFrame(){
 const count=catalog[current][2],i=Math.round(elapsed*(count-1));
 group.children[0].userData.show(i);
 id('pick').textContent=(angular()?t('View ','زاوية '):t('Frame ','إطار '))+L.number(i+1)+' / '+L.number(count)
}
const scanning=()=>catalog[current]?.[0]==='scan';
id('axis').onclick=()=>{
 axis=(axis+1)%3;cut=true;play(false);seek(.5);
 angle=axis===0?-Math.PI/2:0;pitch=axis===1?Math.PI/2:0;paint()
};
id('level').oninput=clip;
function tools(){
 const proc=processFor(current);
 id('motion').hidden=!proc;
 if(proc){
  tr('play',(playing?'Ⅱ Pause':'▶ Play')+' · '+proc[1],(playing?'Ⅱ إيقاف مؤقت':'▶ تشغيل')+' · '+proc[2]);
  if(current==='friction-ridge')hint('phase','Contact force','قوة التلامس');else hint('phase','Teaching cycle position','موضع العرض التوضيحي')
 }
 const density=catalog[current]?.[0]==='density';
 id('depth').min=density?0:-55;id('depth').max=density?catalog[current][2]-1:55;
 tr('slice',cut?'Full view':'Section',cut?'عرض كامل':'مقطع');
 hint('depth','Section depth','عمق المقطع');
 if(density){
  tr('slice',cut?'3D surface':'View slices',cut?'السطح ثلاثي الأبعاد':'عرض الشرائح');
  hint('depth','Density map slice','شريحة من خريطة الكثافة')
 }
 id('scanTools').hidden=!scanning();
 if(scanning()){
  id('motion').hidden=false;
  tr('play',(playing?'Ⅱ Pause':'▶ Scan'),(playing?'Ⅱ إيقاف مؤقت':'▶ مسح'));
  hint('phase','Scan depth','عمق المسح');hint('axis','Change slice axis','تغيير محور الشريحة');
  hint('level',cut?'Slice contrast':'Density threshold',cut?'تباين الشريحة':'عتبة الكثافة');
  id('axis').textContent='XYZ'[axis];
  tr('slice',cut?'3D volume':'View slices',cut?'عرض حجمي':'عرض الشرائح')
 }
 if(scanning()&&current==='aoslo-scan'){
  id('motion').hidden=true;id('tools').style.display='none';id('axis').hidden=true;
 }else{id('tools').style.display='';id('axis').hidden=false}
 id('turn').hidden=film();
 if(film()){
  id('motion').hidden=false;
  tr('play',playing?'Ⅱ Pause':angular()?'▶ Rotate':'▶ Play',playing?'Ⅱ إيقاف مؤقت':angular()?'▶ تدوير':'▶ تشغيل');
  tr('slice','3D illustration','رسم ثلاثي الأبعاد');
  hint('phase',angular()?'Recorded viewing angle':'Recording position',angular()?'زاوية العرض المسجّلة':'موضع التسجيل')
 }else if(finger())tr('slice','Real OCT','التصوير الحقيقي');
 id('depth').hidden=!cut||scanning()||finger();
 const related=id('related');related.replaceChildren();
 const parent=catalog[current]?.[3],family=families.find(a=>a.includes(current))||[];
 for(const key of keys){
  if(key===current||key!==parent&&catalog[key][3]!==current&&!family.includes(key)&&!(scanning()&&catalog[key][0]==='scan'&&catalog[key][1]===catalog[current][1]&&catalog[current][1]!=='HiP-CT'))continue;
  const button=document.createElement('button');
  button.textContent=(key===parent?'↑ ':'')+title(key);
  button.onclick=()=>{select.value='0';find.value='';go(key)};
  related.append(button)
 }
}
function clip(){
 if(film()){showFrame();paint();return}
 if(scanning()){
  const entry=catalog[current],n=entry[5][axis],i=Math.round(elapsed*(n-1));
  group.children[0].userData.update(axis,cut?i:-1,+id('level').value/100);
  if(current==='aoslo-scan'){id('pick').textContent=t('Reflectance · 0.503 µm per pixel','الانعكاس · ٠٫٥٠٣ ميكرومتر لكل بكسل');paint();return}
  id('pick').textContent=(cut?'XYZ'[axis]+' · '+L.number(i+1)+' / '+L.number(n):t('Volume','حجم'))+' · '+(Array.isArray(entry[6])?entry[6].map(x=>L.number(x)).join(' × '):L.number(entry[6]))+t(' nm spacing',' نانومتر بين العينات');
  paint();return
 }
 if(catalog[current]?.[0]==='density'){
  const [mesh,planeMesh]=group.children;
  mesh.visible=!cut;planeMesh.visible=cut;
  if(cut){
   planeMesh.userData.slice(+id('depth').value);
   id('pick').textContent=t('Slice ','الشريحة ')+L.number(+id('depth').value+1)+' / '+L.number(catalog[current][2])
  }else id('pick').textContent='';
  paint();return
 }
 plane.constant=Number(id('depth').value)/100;
 for(const m of group.children){m.material.clippingPlanes=cut?[plane]:null;m.material.needsUpdate=true}
 paint()
}
id('slice').onclick=()=>{if(finger())return load(current,!diagram);if(group){cut=!cut;if(scanning())play(false);else tools();clip()}};
id('depth').oninput=clip;
function pressure(){
 if(current!=='friction-ridge')return;
 const [force,...areas]=contactAt(elapsed),names=[t('Dry','جاف'),t('Water','ماء'),t('Glycerin','غليسرين')];
 const line=document.createElement('strong');
 line.textContent=L.number(force)+t(' N',' نيوتن');
 id('pick').replaceChildren(line,...areas.map((v,i)=>{
  const el=document.createElement('span');
  el.style.color=['#f5bd79','#51c9c6','#b5a3fa'][i];el.textContent=names[i]+' '+L.number(+v.toFixed(2))+t(' mm²',' مم²');return el
 }))
}
function seek(u){
 elapsed=u;id('phase').value=Math.round(1000*u);if(film()){showFrame();paint();return}if(scanning()){if(!cut){cut=true;tools()}clip();return}phase(current,group,u);pressure();paint()
}
function tick(now){
 if(!playing)return;
 const step=Math.min(80,now-last);last=now;
 seek((elapsed+step/(film()?catalog[current][2]*100:5500))%1);frame=requestAnimationFrame(tick)
}
function play(on){
 cancelAnimationFrame(frame);playing=on;tools();
 if(on){last=performance.now();frame=requestAnimationFrame(tick)}
}
id('play').onclick=()=>play(!playing);
id('phase').oninput=()=>{play(false);seek(+id('phase').value/1000)};
function paint(){
 const a=stage.clientWidth/Math.max(stage.clientHeight,1),v=.64*Math.max(1,1/a)/zoom;
 camera.left=-v*a;camera.right=v*a;camera.top=v;camera.bottom=-v;camera.updateProjectionMatrix();
 root.rotation.set(pitch,angle,0,'YXZ');root.position.copy(origin).negate().applyQuaternion(root.quaternion);
 gl.render(scene,camera)
}
function resize(){gl.setSize(stage.clientWidth,stage.clientHeight,false);paint()}
function labels(){
 L.switches();document.title=title(current)+' · '+t('Microscope','المجهر');
 $('#back span').textContent=t('Atlas','الأطلس');tr('bodyLink','Body in 3D','الجسم ثلاثي الأبعاد');id('bodyLink').href='live.html'+L.path(ref,'body');
 tr('credits','Credits','المصادر');id('credits').href='credits.html?lang='+L.code+(finger()||current==='friction-ridge'?'#fingertip-sources':'');
 if(film())tr('guideText','Drag to scrub · Pinch or scroll to zoom','اسحب للتنقل · باعد بين إصبعين للتكبير');else if(type(current)===1)tr('guideText','Tap a site to inspect · Drag to rotate','اضغط لفحص موقع · اسحب للتدوير');else tr('guideText','Drag to rotate · Scroll or pinch to zoom','اسحب للتدوير · باعد بين إصبعين للتكبير');
 hint('minus','Zoom out','تصغير');hint('plus','Zoom in','تكبير');hint('reset','Reset view','إعادة ضبط العرض');hint('turn','Auto rotate','تدوير تلقائي');
 hint('systems','Microscope gallery','معرض المجهر');hint('find','Search microscopic models','ابحث في النماذج المجهرية');find.placeholder=find.title;
 canvas.setAttribute('aria-label',t('Rotate with arrow keys','استخدم الأسهم للتدوير'));
 const index=select.value||'0';select.replaceChildren(...types.map((x,j)=>new Option(t(...x),j)));select.value=index;
 if(film())canvas.setAttribute('aria-label',t('Arrow keys change the frame','استخدم الأسهم لتغيير الإطار'));
 renderList();panel();tools();if(cut||scanning()||film())clip()
}
function renderList(){
 const q=normalize(find.value),lang=/[ء-ي]/.test(q),collate=new Intl.Collator(L.code);
 const options=keys.filter(k=>(!+select.value||(+select.value===7?catalog[k][0]==='oct':+select.value===6?catalog[k][0]==='scan':+select.value===5?processFor(k):type(k)===+select.value))&&(!q||[title(k,true),title(k,false),k,catalog[k][0],String(catalog[k][1]),...(observations[k]||[])].some(s=>normalize(s).includes(q))));
 options.sort((a,b)=>Number(normalize(title(b,lang))===q)-Number(normalize(title(a,lang))===q)||collate.compare(title(a),title(b)));
 list.replaceChildren();list.classList.toggle('searching',!!q);
 for(const k of options){
  const el=document.createElement('button');el.textContent=title(k);el.dataset.key=k;el.setAttribute('aria-pressed',String(current===k));
  el.onclick=()=>{find.blur();go(k)};list.append(el)
 }
 if(!options.length)tr('list','No matches in this collection','لا توجد نتائج في هذه المجموعة');
}
function panel(){
 if(!current)return;
 const entry=catalog[current],molecular=type(current)===1,model=index[ref].some(x=>x[0]===current)?ref:ref==='female'?'standard':'female';
 const detail=details[model+'/'+current],system=systems[model].find(x=>x.id===detail?.system);
 const fact=system?description(current,detail.name,system,model)[0]:null;
 const groupLabel=rows.get(current)[2].split('\n')[0];
 const info=film()?t(...observations[current]):diagram?t('Schematic anatomy. Switch to Real OCT for the recorded image.','رسم تشريحي تقريبي. اختر التصوير الحقيقي لمشاهدة التسجيل.'):current==='aoslo-scan'?t('A single reflectance image of the fovea. Zoom to inspect the cone mosaic.','صورة انعكاسية مفردة للنقرة المركزية. كبّر الصورة لاستكشاف توزيع المخاريط.'):current==='fovea-scan'?t('Registered optical coherence tomography of the right fovea. Each section shows retinal layers.','تصوير مقطعي بالتماسك البصري للنقرة المركزية اليمنى. يُظهر كل مقطع طبقات الشبكية.'):entry[8]==='tissue'?(
 entry[1]==='H01'?t('Serial electron microscopy from the H01 human cortex dataset. Adjacent pixels were averaged in the image plane.','مقاطع مجهر إلكتروني متسلسلة من القشرة المخية البشرية. حُسب متوسط البكسلات المتجاورة في مستوى الصورة.'):
 entry[1]==='SBF-SEM'?t('Serial sections from Arkill et al. The branch, lumen and space views use approximate masks from the color annotations.','مقاطع متسلسلة من دراسة أركيل وزملائه. تستند حدود الفرع واللمعة والحيّز إلى تقديرات من العلامات الملونة.'):
 t('Human Organ Atlas phase-contrast tomography. Regions are approximate. Adjust the threshold to explore tissue boundaries.','تصوير مقطعي بتباين الطور من أطلس الأعضاء البشرية. المناطق تقريبية. اضبط العتبة لاستكشاف حدود الأنسجة.')):scanning()?(entry[1]==='EMD-6948'?t('HeLa cell tomogram. Regions are approximate. Slice contrast averages adjacent planes. The 3D view highlights darker material.','تصوير مقطعي لخلية هيلا. حدود المناطق تقريبية. يُحسب التباين من شرائح متجاورة ويُبرز العرض الحجمي المناطق الداكنة.'):t('Cryo-EM density. Scrub through slices or adjust the threshold in the 3D view. Colors indicate relative intensity.','خريطة كثافة بالمجهر الإلكتروني بالتبريد. تنقّل بين الشرائح أو اضبط عتبة الكثافة في العرض الحجمي. تعبّر الألوان عن الشدة النسبية.')):entry[0]==='density'?t('Electron density surface. View slices to move through the map along its Z axis.','سطح خريطة الكثافة. اختر عرض الشرائح للتنقل عبر الخريطة على المحور الرأسي Z.'):entry[0]==='trace'?t('Estimated nuclear envelope surface with a modeled pore opening.','سطح تقريبي للغلاف النووي مع فتحة مسام ممثّلة بنموذج.'):processFor(current)?t(...explanation(current))+t(' Schematic timing and scale.',' الزمن والمقياس تقريبيان.'):molecular?t('Rotate to compare the positions of atoms. Switch colors to distinguish structural groups.','دوّر النموذج لمقارنة مواضع الذرات. بدّل الألوان لتمييز المجموعات البنيوية.'):type(current)===2?t('Reconstructed from serial electron microscopy. Fine boundaries are simplified.','أُعيد بناء السطح من صور مجهر إلكتروني متسلسلة مع تبسيط الحدود الدقيقة.'):type(current)===3?t('A simplified molecular surface derived from structural data.','سطح جزيئي مبسّط مستمد من بيانات البنية.'):t('Schematic model. Sizes and spacing are illustrative.','نموذج توضيحي بأحجام ومسافات تقريبية.');
 id('caption').textContent=film()?t('Fingertip OCT','التصوير المقطعي لطرف الإصبع')+(angular()?' · medOCT':' · eLife'):diagram?t('Teaching model','نموذج تعليمي'):t(...types[type(current)])+(molecular?' · '+entry[0]+' · '+L.number(entry[1])+t(' sites',' موقعًا'):scanning()||entry[0]==='density'?' · '+entry[1]:entry[0]==='trace'?' · EMD-6948':type(current)===2?' · H01':'');
 $('h1').textContent=title(current)+(diagram?t(' · Illustration',' · رسم توضيحي'):'');
 $('section p').textContent=(fact?t(fact,notes[fact]):t('Context: ','السياق: ')+t(groupLabel,dict[groupLabel]||groupLabel))+ ' · '+info;
 const k=selected&&rows.has(selected)?selected:current;
 id('read').href='./'+L.path(model,k);id('back').href='./'+L.path(model,current);
 tr('read','Illustrated details','الشرح المصوّر');
 const split=group&&new Set(group.children.map(m=>m.name)).size>1;
 id('hide').hidden=id('isolate').hidden=!split;
 id('hide').disabled=id('isolate').disabled=!selected;
 tr('hide','Hide','إخفاء');tr('isolate',isolated?'Restore':'Isolate',isolated?'استعادة':'عزل');tr('restore','Reset','إعادة ضبط');
 id('skin').hidden=!molecular;
 tr('skin',chemical?'By group':'By element',chemical?'حسب المجموعة':'حسب العنصر');
 const pick=id('pick');pick.textContent=selected?title(selected):'';pressure();
 if(molecular&&group){
  const raw=group.children[0].userData.raw,unique=new Set();
  for(let i=6;i<raw.length;i+=8)unique.add(raw[i]);
  const chips=[...unique].map(i=>{const el=document.createElement('span');el.textContent=elements[i];el.style.color='#'+elementColors[i].toString(16).padStart(6,'0');return el});
  if(picked>=0){
   const p=picked*8;
   pick.textContent=elements[raw[p+6]]+' · '+t('Site ','الموقع ')+L.number(picked+1)+' · '+t('Group ','المجموعة ')+L.number(raw[p+7]+1)
  }else if(chemical)pick.replaceChildren(...chips);else pick.textContent=t('Colored by structural group','التلوين حسب المجموعة البنيوية')
 }
 for(const el of list.children)el.setAttribute('aria-pressed',String(current===el.dataset.key))
}
function go(k){
 if(!keys.includes(k))return;
 if(location.hash.slice(1)!==k)history.pushState(null,'','micro.html'+L.path(ref,k));
 load(k)
}
function reset(){
 if(!group)return;axis=2;id('level').value=catalog[current][7]==='rim'?18:catalog[current][8]?50:38;picked=-1;if(type(current)===1)tint();cut=false;play(false);id('depth').value=catalog[current][0]==='density'?catalog[current][2]/2:0;seek(scanning()?.5:0);clip();
 angle=0;pitch=diagram&&current==='skin-scan-trough'?-1.16:0;zoom=1;origin.set(0,0,0);toggle(false);selected='';isolated=false;
 for(const m of group?.children||[]){m.visible=!m.userData.slice;m.userData.hidden=false;m.material.emissive?.set(0)}
 panel();if(scanning()||film())clip();paint()
}
async function load(k,illustrated=false){
 const stamp=++token;tr('busy','Loading model…','جارٍ تحميل النموذج…');
 try{
  const fresh=await specimen(k,illustrated?{[k]:['illustration']}:catalog);
  if(stamp!==token){dispose(fresh);return}
  if(group){root.remove(group);dispose(group)}
  group=fresh;current=k;diagram=illustrated;root.add(group);chemical=true;
  reset();labels();id('busy').textContent='';
  list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
 }catch(e){console.error(e);tr('busy','Unable to load this model','تعذّر تحميل هذا النموذج')}
}
function dispose(g){for(const m of g.children){m.material.map?.dispose();m.geometry.dispose();m.material.dispose();m.dispose?.()}}
function choose(key){
 selected=key;isolated=false;
 for(const m of group.children){m.visible=!m.userData.hidden;m.material.emissive?.set(m.name===key?0x663415:0)}
 panel();paint()
}
function hit(e){
 if(!group||film()||scanning()||type(current)===1||catalog[current][0]==='density')return null;
 const b=canvas.getBoundingClientRect();
 ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
 const results=ray.intersectObjects(group.children.filter(m=>m.visible),false).filter(r=>!cut||plane.distanceToPoint(r.point)>=0);
 return (results.find(r=>!r.object.material.transparent)||results[0])?.object
}
function scale(k){zoom=T.MathUtils.clamp(zoom*k,.02,150);paint()}
function rotate(dx,dy){if(film()){
  if(playing)play(false);
  const delta=Math.abs(dx)>Math.abs(dy)?dx:dy;
  const time=elapsed+delta/3;seek(angular()?((time%1)+1)%1:T.MathUtils.clamp(time,0,1));return
 }angle+=dx;pitch=T.MathUtils.clamp(pitch+dy,-1.56,1.56);paint()}
function spin(){if(turn){rotate(.006,0);requestAnimationFrame(spin)}}
function toggle(v){if(turn===v)return;turn=v;id('turn').setAttribute('aria-pressed',String(turn));if(v)spin()}
let moved=0;
const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
canvas.onpointerdown=e=>{toggle(false);id('tip').hidden=true;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);moved=pointers.size>1?10:0};
canvas.onpointermove=e=>{
 const p=pointers.get(e.pointerId);
 if(!p){
  if(e.pointerType!=='mouse')return;
  const m=hit(e),tip=id('tip');tip.hidden=!m;
  if(m){tip.textContent=title(m.name);tip.style.left=Math.max(0,Math.min(stage.clientWidth-tip.offsetWidth,e.offsetX+10))+'px';tip.style.top=Math.max(0,e.offsetY-42)+'px'}
  return
 }
 const dx=e.clientX-p.clientX,dy=e.clientY-p.clientY; moved+=Math.abs(dx)+Math.abs(dy);
 const before=pointers.size===2?distance():0;pointers.set(e.pointerId,e);
 if(before)scale(distance()/before);
 else if(e.shiftKey||e.buttons===2){origin.add(new T.Vector3(-dx,dy,0).multiplyScalar(1.28/zoom/stage.clientHeight).applyQuaternion(root.quaternion.clone().invert()));paint()}
 else rotate(dx*.009,dy*.009)
};
canvas.onpointerleave=()=>id('tip').hidden=true;
canvas.onpointercancel=e=>pointers.delete(e.pointerId);
canvas.onpointerup=e=>{pointers.delete(e.pointerId);if(moved<5){if(group&&type(current)===1)return inspectSite(e);const m=hit(e);if(m&&!(isolated&&selected===m.name))choose(m.name,false)}};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0014))};
canvas.onkeydown=e=>{if(film()&&e.key.startsWith('Arrow')){
 e.preventDefault();play(false);
 const step=['ArrowLeft','ArrowDown'].includes(e.key)?-1:1;
 seek(T.MathUtils.clamp(elapsed+step/(catalog[current][2]-1),0,1));return
}const delta={ArrowUp:[0,-.12],ArrowDown:[0,.12],ArrowLeft:[-.12,0],ArrowRight:[.12,0]}[e.key];if(delta)rotate(...delta);if(e.key==='+')scale(1.2);if(e.key==='-')scale(.83);if(e.key==='0')reset()};
id('turn').onclick=()=>toggle(!turn);id('plus').onclick=()=>scale(1.3);id('minus').onclick=()=>scale(1/1.3);
id('reset').onclick=()=>{toggle(false);reset()};id('restore').onclick=reset;
id('isolate').onclick=()=>{isolated=!isolated;for(const m of group.children)m.visible=!m.userData.hidden&&(!isolated||m.name===selected);panel();paint()};
id('hide').onclick=()=>{for(const m of group.children)if(m.name===selected)m.userData.hidden=true;choose('');if(!group.children.some(m=>m.visible))reset()};
id('skin').onclick=()=>{chemical=!chemical;tint();panel();paint()};
$('.language').onclick=()=>{L.flip();labels()};
select.onchange=()=>{find.value='';renderList();const k=list.firstElementChild?.dataset.key;if(k)go(k)};
find.oninput=renderList;find.onkeydown=e=>{if(e.key==='Enter')list.firstElementChild?.click()};
window.onpopstate=()=>{select.value='0';find.value='';load(keys.includes(location.hash.slice(1))?location.hash.slice(1):'h01-capillary')};
resize();new ResizeObserver(resize).observe(stage);window.onpopstate();
