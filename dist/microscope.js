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
const keys=Object.keys(catalog),types=[['All studies','جميع الدراسات'],['Molecular coordinates','إحداثيات جزيئية'],['Microscopy','الفحص المجهري'],['Protein surfaces','أسطح البروتينات'],['Teaching models','نماذج تعليمية']];
const type=k=>catalog[k].length===3?1:catalog[k][0].startsWith('H01')?2:catalog[k][0]==='surface'?3:4;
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
 tr('credits','Credits','المصادر');id('credits').href='credits.html?lang='+L.code;
 tr('guideText','Drag to rotate · Scroll or pinch to zoom','اسحب للتدوير · باعد بين إصبعين للتكبير');
 hint('minus','Zoom out','تصغير');hint('plus','Zoom in','تكبير');hint('reset','Reset view','إعادة ضبط العرض');hint('turn','Auto rotate','تدوير تلقائي');
 hint('systems','Microscope gallery','معرض المجهر');hint('find','Search microscopic models','ابحث في النماذج المجهرية');find.placeholder=find.title;
 canvas.setAttribute('aria-label',t('Rotate with arrow keys','استخدم الأسهم للتدوير'));
 const index=select.value||'0';select.replaceChildren(...types.map((x,j)=>new Option(t(...x),j)));select.value=index;
 renderList();panel()
}
function renderList(){
 const q=normalize(find.value),lang=/[ء-ي]/.test(q),collate=new Intl.Collator(L.code);
 const options=keys.filter(k=>(!+select.value||type(k)===+select.value)&&(!q||[title(k,true),title(k,false),k,catalog[k][0]].some(s=>normalize(s).includes(q))));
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
 const info=molecular?t('Rotate to compare the positions of atoms. Switch colors to distinguish structural groups.','دوّر النموذج لمقارنة مواضع الذرات. بدّل الألوان لتمييز المجموعات البنيوية.'):type(current)===2?t('Reconstructed from serial electron microscopy. Fine boundaries are simplified.','أُعيد بناء السطح من صور مجهر إلكتروني متسلسلة مع تبسيط الحدود الدقيقة.'):type(current)===3?t('A simplified molecular surface derived from structural data.','سطح جزيئي مبسّط مستمد من بيانات البنية.'):t('Schematic model. Sizes and spacing are illustrative.','نموذج توضيحي بأحجام ومسافات تقريبية.');
 id('caption').textContent=t(...types[type(current)])+(molecular?' · '+entry[0]+' · '+L.number(entry[1])+t(' sites',' موقعًا'):type(current)===2?' · H01':'');
 $('h1').textContent=title(current);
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
 const pick=id('pick');pick.textContent=selected?title(selected):'';
 if(molecular&&group){
  const raw=group.children[0].userData.raw,unique=new Set();
  for(let i=6;i<raw.length;i+=8)unique.add(raw[i]);
  const chips=[...unique].map(i=>{const el=document.createElement('span');el.textContent=elements[i];el.style.color='#'+elementColors[i].toString(16).padStart(6,'0');return el});
  if(chemical)pick.replaceChildren(...chips);else pick.textContent=t('Colored by structural group','التلوين حسب المجموعة البنيوية')
 }
 for(const el of list.children)el.setAttribute('aria-pressed',String(current===el.dataset.key))
}
function go(k){
 if(!keys.includes(k))return;
 if(location.hash.slice(1)!==k)history.pushState(null,'','micro.html'+L.path(ref,k));
 load(k)
}
function reset(){
 angle=0;pitch=0;zoom=1;origin.set(0,0,0);toggle(false);selected='';isolated=false;
 for(const m of group?.children||[]){m.visible=true;m.userData.hidden=false;m.material.emissive.set(0)}
 panel();paint()
}
async function load(k){
 const stamp=++token;tr('busy','Loading model…','جارٍ تحميل النموذج…');
 try{
  const fresh=await specimen(k,catalog);
  if(stamp!==token){dispose(fresh);return}
  if(group){root.remove(group);dispose(group)}
  group=fresh;current=k;root.add(group);chemical=true;
  reset();labels();id('busy').textContent='';
  list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
 }catch(e){console.error(e);tr('busy','Unable to load this model','تعذّر تحميل هذا النموذج')}
}
function dispose(g){for(const m of g.children){m.geometry.dispose();m.material.dispose();m.dispose?.()}}
function choose(key){
 selected=key;isolated=false;
 for(const m of group.children){m.visible=!m.userData.hidden;m.material.emissive.set(m.name===key?0x663415:0)}
 panel();paint()
}
function hit(e){
 if(!group||type(current)===1)return null;
 const b=canvas.getBoundingClientRect();
 ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
 const results=ray.intersectObjects(group.children.filter(m=>m.visible),false);
 return (results.find(r=>!r.object.material.transparent)||results[0])?.object
}
function scale(k){zoom=T.MathUtils.clamp(zoom*k,.02,150);paint()}
function rotate(dx,dy){angle+=dx;pitch=T.MathUtils.clamp(pitch+dy,-1.56,1.56);paint()}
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
canvas.onpointerup=e=>{pointers.delete(e.pointerId);if(moved<5){const m=hit(e);if(m&&!(isolated&&selected===m.name))choose(m.name,false)}};
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0014))};
canvas.onkeydown=e=>{const delta={ArrowUp:[0,-.12],ArrowDown:[0,.12],ArrowLeft:[-.12,0],ArrowRight:[.12,0]}[e.key];if(delta)rotate(...delta);if(e.key==='+')scale(1.2);if(e.key==='-')scale(.83);if(e.key==='0')reset()};
id('turn').onclick=()=>toggle(!turn);id('plus').onclick=()=>scale(1.3);id('minus').onclick=()=>scale(1/1.3);
id('reset').onclick=()=>{toggle(false);reset()};id('restore').onclick=reset;
id('isolate').onclick=()=>{isolated=!isolated;for(const m of group.children)m.visible=!m.userData.hidden&&(!isolated||m.name===selected);panel();paint()};
id('hide').onclick=()=>{for(const m of group.children)if(m.name===selected)m.userData.hidden=true;choose('');if(!group.children.some(m=>m.visible))reset()};
id('skin').onclick=()=>{chemical=!chemical;recolor(group.children[0],chemical);panel();paint()};
$('.language').onclick=()=>{L.flip();labels()};
select.onchange=()=>{find.value='';renderList();const k=list.firstElementChild?.dataset.key;if(k)go(k)};
find.oninput=renderList;find.onkeydown=e=>{if(e.key==='Enter')list.firstElementChild?.click()};
window.onpopstate=()=>{select.value='0';find.value='';load(keys.includes(location.hash.slice(1))?location.hash.slice(1):'h01-capillary')};
resize();new ResizeObserver(resize).observe(stage);window.onpopstate();
