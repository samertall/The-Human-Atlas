import * as T from './three.js';
import {anatomy} from './geometry.js';
import {normalize} from './search.js';
import {description} from './facts.js';
const $=s=>document.querySelector(s),L=window.atlasLanguage,t=L.text;
const id=s=>document.getElementById(s),canvas=$('canvas'),stage=id('stage'),find=id('find'),select=id('systems');
const query=new URLSearchParams(location.search),ref=query.get('model')==='female'?'female':'standard',start=location.hash.slice(1)||'body';
const label=(el,en,ar)=>el.textContent=t(en,ar);
const hint=(el,en,ar)=>el.setAttribute('aria-label',el.title=t(en,ar));
const data=name=>fetch('data/'+name+'.json').then(r=>r.json());
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,20),root=new T.Group(),ray=new T.Raycaster();
const origin=new T.Vector3(),pointers=new Map(),cache=new Map();
let gl,base,systems,rows,ar,notes,details,sys,selected,angle=0,pitch=0,height=2,zoom=1,skin=true,turn=false,objects=[],serial=0,context='',isolated=false;
const systemKey=()=>sys?.id.slice(7)||'all',home=()=>sys?.id||'body';
const tr=name=>name.split('\n').map(x=>L.arabic?ar[x.trim()]||x:x).join(' · ');
const name=key=>tr(rows.get(key)?.[1]||systems.find(s=>s.id===key)?.label||t('Whole body','الجسم كاملًا'));
const surface=m=>m.userData.skin;
const paint=()=>{
 const aspect=stage.clientWidth/Math.max(1,stage.clientHeight),y=height/(2*zoom);
 camera.left=-aspect*y;camera.right=aspect*y;camera.top=y;camera.bottom=-y;camera.updateProjectionMatrix();
 root.rotation.set(pitch,angle,0,'YXZ');root.position.copy(origin).negate().applyQuaternion(root.quaternion);
 gl.render(scene,camera)
};
function fit(group){
 const box=new T.Box3();
 for(const m of group)box.union(m.geometry.boundingBox);
 if(box.isEmpty())return;
 box.getCenter(origin);const v=box.getSize(new T.Vector3());
 height=Math.max(.005,v.y,Math.max(v.x,v.z)*stage.clientHeight/Math.max(1,stage.clientWidth))*1.24;
 zoom=1;paint()
}
function resize(){gl.setSize(stage.clientWidth,stage.clientHeight,false);paint()}
function material(m){
 const active=selected===m.name,ghost=surface(m)&&systemKey()!=='integumentary'&&!isolated;
 m.visible=!m.userData.hidden&&(!isolated||active)&&(!ghost||skin);
 const a=m.material;a.transparent=ghost;a.opacity=ghost?.135:1;a.depthWrite=!ghost;
 a.emissive.set(active?0x9f5521:0);a.color.copy(m.userData.tint);
 if(active)a.color.lerp(new T.Color(0xffc285),.55);
}
function renderList(){
 const q=normalize(find.value),list=id('list');list.replaceChildren();list.classList.toggle('searching',!!q);
 const unique=new Set(objects.filter(m=>!surface(m)||!sys||sys.id==='system-integumentary').map(m=>m.name));
 const keys=[...unique].filter(k=>!q||[name(k),rows.get(k)[1],trArabic(rows.get(k)[1])].some(n=>normalize(n).includes(q)));
 const collator=new Intl.Collator(L.code);keys.sort((a,b)=>collator.compare(name(a),name(b)));
 for(const k of keys){
  const b=document.createElement('button');b.textContent=name(k);b.dataset.key=k;b.setAttribute('aria-pressed',String(selected===k));
  b.onclick=()=>{choose(k,true);find.blur()};list.append(b)
 }
 if(!keys.length)label(list,'No match in this layer. Try another system.','لا توجد نتائج في هذه الطبقة. جرّب جهازًا آخر.');
}
const trArabic=s=>s.split('\n').map(x=>ar[x.trim()]||x).join(' ');
function panel(){
 const key=selected||home(),row=rows.get(key),section=sys||systems[row?.[3]];
 id('caption').textContent=context?t('3D context for ','سياق ثلاثي الأبعاد لـ ')+name(context):selected?(section?tr(section.label):t('Structure','تركيب تشريحي')):t('3D anatomy','التشريح ثلاثي الأبعاد');
 $('h1').textContent=name(key);
 const study=details[ref+'/'+(context||key)];
 const topic=study?systems.find(s=>s.id===study.system):section;
 const explanation=topic?description(study?context||key:topic.id,study?.name||topic.title,topic,ref)[0]:'';
 $('section p').textContent=explanation?t(explanation,notes[explanation]):t('Pick a structure or choose a body system to explore its layers.','اختر تركيبًا تشريحيًا أو أحد أجهزة الجسم لاستكشاف طبقاته.');
 id('read').href='./'+L.path(ref,context||key);
 label(id('read'),'Open illustrated details','عرض الشرح المصوّر');
 id('back').href='./'+L.path(ref,context||home());
 id('credits').href='credits.html?lang='+L.code;
 id('isolate').disabled=id('hide').disabled=!selected;
 id('skin').hidden=systemKey()==='integumentary';
 label(id('skin'),skin?'Hide skin':'Show skin',skin?'إخفاء الجلد':'إظهار الجلد');
 label(id('isolate'),isolated?'Exit isolation':'Isolate',isolated?'إنهاء العزل':'عزل');
 for(const m of objects)material(m);
 for(const el of id('list').children)el.setAttribute('aria-pressed',String(el.dataset.key===selected));
 paint()
}
function choose(k,focus){
 context='';selected=k;isolated=false;
 for(const m of objects)if(m.name===k){m.userData.hidden=false;if(surface(m))skin=true}
 panel();if(focus)fit(objects.filter(m=>m.name===k));
 else id('list').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function language(){
 L.switches();label(id('microLink'),'Microscope','المجهر');id('microLink').href='micro.html'+L.path(ref,'h01-capillary');document.title=t('3D anatomy · The Human Atlas','التشريح ثلاثي الأبعاد · أطلس جسم الإنسان');
 label($('#back span'),'Atlas','الأطلس');label(id('male'),'Male','ذكر');label(id('female'),'Female','أنثى');
 for(const [k,r] of [['male','standard'],['female','female']]){
  id(k).setAttribute('aria-pressed',String(ref===r));id(k).onclick=()=>{if(ref!==r)location.href='live.html'+L.path(r,home())}
 }
 label(id('hide'),'Hide','إخفاء');label(id('restore'),'Show all','إظهار الكل');
 label(id('credits'),'Credits','المصادر');label(id('guideText'),'Drag to rotate · Pinch or scroll to zoom · Tap to select','اسحب للتدوير · باعد بين إصبعين للتكبير · اضغط للتحديد');
 hint(canvas,'3D anatomy. Rotate with arrow keys.','التشريح ثلاثي الأبعاد. استخدم الأسهم للتدوير.');
 hint(id('plus'),'Zoom in','تكبير');hint(id('minus'),'Zoom out','تصغير');hint(id('reset'),'Reset view','إعادة ضبط العرض');
 hint(id('turn'),'Auto rotate','تدوير تلقائي');hint(select,'Body systems','أجهزة الجسم');
 find.placeholder=t('Search this layer','ابحث في هذه الطبقة');find.setAttribute('aria-label',find.placeholder);
 select.replaceChildren(...['body',...systems.map(s=>s.id)].map(k=>new Option(name(k),k)));
 select.value=home();renderList();panel()
}
function reset(){
 selected=null;isolated=false;context='';pitch=angle=0;
 for(const m of objects)m.userData.hidden=false;
 panel();fit(objects.filter(m=>m.visible&&(!sys||!surface(m)||systemKey()==='integumentary')))
}
async function show(key,target){
 const token=++serial;sys=systems.find(s=>s.id===key);const layer=systemKey();
 label(id('busy'),'Loading anatomy…','جارٍ تحميل التراكيب…');
 if(!cache.has(layer))cache.set(layer,anatomy(ref,layer,base));
 let parts=await cache.get(layer);if(token!==serial)return;
 if(!parts.length)parts=base.filter(p=>rows.get(p.id)?.[3]===systems.indexOf(sys));
 for(const m of objects)m.material.dispose();root.clear();objects=[];
 const coat=base.find(p=>/^(bp-fj2810|hra-vh-f-skin)$/.test(p.id));
 skin=!sys;toggle(false);
 for(const p of new Set([...parts,coat])){
  if(!p||!rows.has(p.id))continue;
  const m=new T.Mesh(p.g,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.62}));
  m.name=p.id;m.userData={skin:p===coat||p.id===coat.id,tint:new T.Color(...p.color).multiplyScalar(1.24)};
  root.add(m);objects.push(m)
 }
 find.value='';selected=null;context='';isolated=false;id('busy').textContent='';
 language();reset();
 if(target&&target!=='body'&&!target.startsWith('system-')){
  if(objects.some(m=>m.name===target)){choose(target,true);isolated=true;panel()}
  else{
   context=target;panel();
   const tags={heart:/ventricular walls|heart .*ventricle|heart .*atrium|myocardium/i,lung:/lobe of .*lung|lung .*lobe/i,kidney:/^(left|right) kidney$/i,brain:/cerebr|thalamus|midbrain/i,eye:/sclera|choroid|ciliary body/i,liver:/lobe of liver/i};
   const near=objects.filter(m=>tags[target]?.test(rows.get(m.name)[1]));
   if(near.length){fit(near);scale(.63)}
  }
 }
}
function hit(e){
 const b=canvas.getBoundingClientRect();
 ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
 return ray.intersectObjects(objects.filter(m=>m.visible&&!m.material.transparent),false)[0]?.object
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
  if(m){tip.textContent=name(m.name);tip.style.left=Math.max(0,Math.min(stage.clientWidth-tip.offsetWidth,e.offsetX+10))+'px';tip.style.top=Math.max(0,e.offsetY-42)+'px'}
  return
 }
 const dx=e.clientX-p.clientX,dy=e.clientY-p.clientY; moved+=Math.abs(dx)+Math.abs(dy);
 const before=pointers.size===2?distance():0;pointers.set(e.pointerId,e);
 if(before)scale(distance()/before);
 else if(e.shiftKey||e.buttons===2){origin.add(new T.Vector3(-dx,dy,0).multiplyScalar(height/zoom/stage.clientHeight).applyQuaternion(root.quaternion.clone().invert()));paint()}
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
id('isolate').onclick=()=>{isolated=!isolated;panel();fit(objects.filter(m=>m.visible))};
id('hide').onclick=()=>{for(const m of objects)if(m.name===selected)m.userData.hidden=true;selected=null;isolated=false;panel();if(!objects.some(m=>m.visible&&!m.material.transparent))reset()};
id('skin').onclick=()=>{skin=!skin;panel()};
function failed(e){console.error(e);label(id('busy'),'Could not load 3D. Check WebGL and reload.','تعذّر تحميل العرض ثلاثي الأبعاد. تحقّق من دعم WebGL وأعد التحميل.')}
if(Object.hasOwn(await data('micro'),start)){location.replace('micro.html'+L.path(ref,start))}else try{
 label(id('busy'),'Loading anatomy…','جارٍ تحميل التراكيب…');
 gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true});gl.setPixelRatio(Math.min(devicePixelRatio,2));
 camera.position.z=4;scene.add(root,new T.HemisphereLight(0xfff9ee,0xb5c5e4,1.32));
 for(const [x,y,z,power,color] of [[3,5,4,2.15,0xffede1],[-4,1,-3,3,0xa8d6ff],[-2,1,3,.8,0xffffff]]){
  const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light)
 }
 const [s,r,a,n,d,b]=await Promise.all(['systems','index','arabic','notes-ar','details'].map(data).concat(anatomy(ref,'all')));
 systems=s[ref];rows=new Map(r[ref].map(q=>[q[0],q]));ar=a;notes=n;details=d;base=b;cache.set('all',b);
 $('.language').onclick=()=>{L.flip();language()};
 select.onchange=()=>{history.replaceState(null,'',L.path(ref,select.value));show(select.value).catch(failed)};
 find.oninput=renderList;find.onkeydown=e=>{if(e.key==='Enter')id('list').firstElementChild?.click()};
 resize();new ResizeObserver(resize).observe(stage);
 const key=details[ref+'/'+start]?.system||systems[rows.get(start)?.[3]]?.id||start;
 await show(key,start)
}catch(e){failed(e)}
