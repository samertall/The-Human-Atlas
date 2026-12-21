import {entry,search} from './search.js';
const lang=window.atlasLanguage,t=lang.text;
const homeWord=()=>t('Whole body','الجسم كاملًا'),backWord=()=>t('Back','رجوع');
let micro={},dictionary,notes,citations,plates={};
const ar=name=>String(name||'').split('\n').map(x=>dictionary[x.trim()]||x).join('\n');
const local=name=>lang.arabic?ar(name):name;
import {description} from './facts.js';
import {initializeMap} from './map.js';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const icons={
 search:'<circle cx="10" cy="10" r="7.1"/><path d="m15.4 15.4 6 6"/>',
 help:'<circle cx="12" cy="12" r="10"/><path d="M9.3 9a2.75 2.75 0 1 1 4.45 2.1C12.4 12 12 12.2 12 14m0 3h.01"/>',
 screen:'<path d="M3 8V5q0-2 2-2h3m8 0h3q2 0 2 2v3M3 16v3q0 2 2 2h3m8 0h3q2 0 2-2v-3"/><rect x="7.5" y="8.5" width="9" height="7" rx="1.5"/>',
 shrink:'<path d="M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>',reset:'<path d="M4 4v6h6M4 10a8 8 0 1 1 .8 6.4"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 fold:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 4v16"/>',
 back:'<path d="M21 12H3m8 8-8-8 8-8"/>', next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 down:'<path d="m5 9 7 7 7-7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 layers:'<path d="m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
 external:'<path d="M5 19 18 6M7 6h11v11"/>'
};
const svg=key=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`;
$$('[data-icon]').forEach(el=>el.innerHTML=svg(el.dataset.icon));
if(/iPhone|iPad|Mac/.test(navigator.platform))$$('kbd:not(:first-child), #search kbd').forEach(el=>el.textContent='⌘ K');
const data=async name=>{const res=await fetch(`data/${name}.json`);if(!res.ok)throw Error('Unable to load '+name);return res.json()};
const main=$('#atlas'), finder=$('#finder'), guide=$('#guide'), searchBox=$('#query'),results=$('#results'),navHost=$('#navHost'),cardHost=$('#cardHost');
const compact=matchMedia('(max-width:900px),(max-height:520px)');
const motionOff=matchMedia('(prefers-reduced-motion: reduce)');
let systems,index,details,motion,lookups={},catalog,model,scene,system,detail,folded=compact.matches,cardOpen=true,scope=null,matches=[],focusRow=-1,shown=0;
let lastOrder=0;
const title=t=>t?.split('\n')[0]||'';
const other=r=>r==='standard'?'female':'standard';
const modelName=r=>r==='standard'?t('Male','ذكر'):t('Female','أنثى');
const route=lang.path,live=(r,id)=>(Object.hasOwn(micro,id)?'micro.html':'live.html')+route(r,id);
const currentName=id=>title(local(lookups[model].get(id)?.[1]||systems[model].find(s=>s.id===id)?.label||homeWord()));
const fullName=(name)=>name.split('\n').map((s,i)=>i?'<small>'+esc(s)+'</small>':esc(s)).join('');
const viewName=()=>local(detail?.name||system?.title||homeWord());
const illustration=()=>detail?.plate||scene;
const nameOfPlate=()=>illustration()==='body'?homeWord():local(details[model+'/'+illustration()]?.name||systems[model].find(x=>x.id===illustration())?.title||currentName(illustration()));
const altText=()=>nameOfPlate().replaceAll('\n',' · ')+t(' · Atlas illustration',' · رسم تشريحي');
const foldedInitially=()=>compact.matches;
const map=initializeMap({onPick:id=>visit(id),label:currentName});
function menu(names,isList=false){
 return names.map(([key,name,icon])=>`<button data-go="${esc(key)}">${icon?`<img src="assets/icons/${esc(icon)}" alt="">`:isList?'<i class="navSpacer"></i>':''}<span>${fullName(local(name))}</span></button>`).join('');
}
function navigation(){
 const home=scene==='body';
 const back=home?'':detail?`<button data-do="back">${svg('back')}${backWord()}</button><button data-do="home">${homeWord()}</button>`:`<button data-do="home">${svg('back')}${homeWord()}</button>`;
 const label=home?t('Systems','أجهزة الجسم'):detail?t('Related structures','تراكيب ذات صلة'):local(system.label);
 const a11y=home?t('Body systems','أجهزة الجسم'):t('Explore ','استكشف ')+title(viewName());
 if(folded){
  navHost.innerHTML=`<div class="compact">${home?'':`<button data-do="${detail?'back':'home'}" class="chip">${svg('back')}${detail?backWord():homeWord()}</button>`}<button class="chip" aria-label="${t('Show ','إظهار ')+esc(label)}" data-do="fold" aria-expanded="false">${svg('layers')}${esc(label)}${svg('down')}</button></div>`;
  return;
 }
 let head=`<div class="navHead">${home?'<span class="eyebrow">'+label+'</span>':back}<button class="fold" aria-label="${t('Hide navigation','إخفاء القائمة')}" aria-expanded="true" data-do="fold">${svg('fold')}</button></div>`;
 let inside='';
 if(home)inside=`<div class="scrollList">${menu(systems[model].map(s=>[s.id,s.label,s.icon]))}</div>`;
 else if(detail){
  const more=[...detail.related];
  if(!more.length)more.push(...system.items.filter(y=>y[0]!==scene).slice(0,8).map(y=>y.slice(0,2)));
  inside=`<div class="label">${label}</div><div class="scrollList">${menu(more.slice(0,8))}${more.length>8?`<details><summary>${t('More structures','المزيد من التراكيب')} ${svg('down')}</summary>${menu(more.slice(8))}</details>`:''}</div>
   <button class="parentLink" data-go="${system.id}">${svg('down')}${esc(local(system.label))}</button>`;
 }else{
  let rows=system.groups.length?system.groups.map(([name,open,ids])=>{
   const choices=ids.map(id=>system.items.find(x=>x[0]===id)).filter(Boolean);
   return `<details ${open?'open':''}><summary>${esc(local(name))} ${svg('down')}</summary>${menu(choices,true)}</details>`;
  }).join(''):menu(system.items,true);
  inside=`<h2>${esc(label)}</h2><div class="scrollList">${rows}</div><button class="browse" data-do="browse" aria-haspopup="dialog" aria-label="${t('Browse all structures in this system','تصفح جميع تراكيب هذا الجهاز')}">${svg('search')}${t('Browse all structures','تصفح جميع التراكيب')}</button>`;
 }
 navHost.innerHTML=`<nav aria-label="${esc(a11y)}">${head}${inside}</nav>`;
}
function renderFacts(){
 const home=scene==='body';
 main.classList.toggle('hasCard',!home&&cardOpen);
 if(home){cardHost.innerHTML='';return}
 const name=viewName();
 if(!cardOpen){
  cardHost.innerHTML=`<div class="cardButton"><button class="chip" aria-label="${t('Show details for ','إظهار تفاصيل ')+esc(title(name))}" data-do="facts">${svg('info')}${esc(title(name))}</button></div>`;return
 }
 const [summary,more]=detail?.extra?['','']:description(scene,detail?.name||system.title,system,model).map(p=>lang.arabic?notes[p]:p);
 let [key,text]=system.cta;
 let moreHTML='',body=`<p>${esc(summary)}</p>`;
 text=local(text);
 if(detail?.extra){
  const picture=title(nameOfPlate());
  body=`<div class="context"><div><small>${t('Atlas section','القسم في الأطلس')}</small>${esc(local(detail.parent))}</div><div><small>${t('Context illustration','الرسم التوضيحي للسياق')}</small><button data-go="${detail.plate}">${esc(picture)}</button></div></div>`;
  if(detail.explanation)body+=`<details class="contextNote"><summary>${t('About ','نبذة عن ')+esc(picture)} ${svg('down')}</summary><p>${esc(lang.arabic?notes[detail.explanation]:detail.explanation)}</p></details>`;
 }else if(detail){
  key=detail.action||detail.related[0]?.[0]||system.id;
  text=title(local(detail.related.find(item=>item[0]===key)?.[1]))||currentName(key);
  const urls=detail.sources.map(([label,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" dir="auto" title="${esc(label)}">${esc(t(label,citations[label]||label))}</a>`).join('');
  moreHTML=`<div class="moreInfo">${more?`<details><summary>${t('Read more','اقرأ المزيد')} ${svg('down')}</summary><p>${esc(more)}</p></details>`:''}<details><summary>${t('Sources','المصادر')} ${svg('down')}</summary>${urls}<a href="credits.html?lang=${lang.code}" target="_blank" rel="noopener">${t('Atlas credits and licenses','حقوق الأطلس وتراخيصه')}</a><a href="${live(model,scene)}">${t('Explore in 3D','استكشف بالأبعاد الثلاثة')}</a></details></div>`;
 }
 cardHost.innerHTML=`<aside class="card" aria-label="${t('Key facts','معلومات أساسية')}"><div class="cardHead"><span class="eyebrow">${detail?esc(local(system.label)):t('Body system','أحد أجهزة الجسم')}</span><button class="round" aria-label="${t('Hide details','إخفاء التفاصيل')}" data-do="facts">${svg('close')}</button></div>
 <h1 class="${title(name).length>13?'long':''}">${fullName(name)}</h1>${body}${moreHTML}${detail?.extra?`<a class="cta" href="${live(model,scene)}">${t('Explore in 3D','استكشف بالأبعاد الثلاثة')} ${svg('external')}</a>`:`<button class="cta" data-go="${esc(key)}">${esc(text)} ${svg('next')}</button>`}</aside>`;
}
function artwork(){
 const art=illustration(),key=model+'/'+art, layer=$('#plate'),imageDetail=details[key],imageSystem=systems[model].find(s=>s.id===(imageDetail?.system||art));
 const stamp=++lastOrder;
 const img=new Image();img.alt=altText();
 img.decoding='async';img.src=`assets/${key}.webp`;
 const frame=document.createDocumentFragment();frame.append(img);
 const house=motion.includes(key)&&!motionOff.matches;
 if(house){
  const video=document.createElement('video');
  video.muted=true;video.playsInline=true;video.loop=true;video.autoplay=true;video.setAttribute('aria-hidden','true');
  video.addEventListener('playing',()=>video.classList.add('playing'),{once:true});
  video.src=`assets/${key}.webm`;frame.append(video);
 }
 const load=()=>{
  if(stamp!==lastOrder)return;
  layer.replaceChildren(frame);img.alt=altText();layer.style.aspectRatio=imageDetail?img.naturalWidth+'/'+img.naturalHeight:'';
  map.setScene(art,model,imageSystem?.items||[],imageDetail,lookups[model]);
  if(house)layer.querySelector('video').play().catch(()=>{});
  $('#splash')?.remove();
 };
 img.decode().then(load).catch(()=>{if(img.naturalWidth)load();else if(stamp===lastOrder){layer.replaceChildren();$('#splash')?.remove()}});
}
// Indexed entries stay in the translated reader. The context image is clearly
// distinguished from the selected study, shown in anatomical context.
function indexedStudy([id,name,parent,idx]){
 const models=systems[model];
 const section=models[idx]||{id:'body',label:'Human body',items:[],cta:[]};
 let plate=section.id;
 const related=[],included=new Set([id]),add=(key,label)=>{
  if(!key||included.has(key))return;
  included.add(key);related.push([key,label]);
 };
 const register=plates[model];
 let context=parent;
 for(let depth=0;depth<8;depth++){
  const list=register.get(context);
  const p=list?.find(x=>x[3]===idx&&!included.has(x[0]))||list?.find(x=>!included.has(x[0]));
  if(!p)break;
  add(p[0],p[1]);
  if(details[model+'/'+p[0]]){plate=p[0];break}
  context=p[2];
 }
 for(const [key,label,group,sys] of index[model])if(group===name&&sys===idx)add(key,label);
 for(const [key,label,group,sys] of index[model])if(group===parent&&sys===idx&&related.length<14)add(key,label);
 for(const [key,label] of section.items)if(related.length<8)add(key,label);
 const d=details[model+'/'+plate],s=d?models.find(ss=>ss.id===d.system):section;
 const explanation=plate==='body'?'':description(plate,d?.name||s.title,s,model)[0];
 system=section;
 return {name,parent,extra:true,plate,related,explanation};
}
function labels(){
 const name=title(viewName());
 $('#status').textContent=name+' · '+t(modelName(model)+' reference','نموذج '+modelName(model));
 $('#field').setAttribute('aria-label',title(nameOfPlate())+t('. Zoom and drag to explore. Select a structure for a closer look.','. كبّر الرسم واسحبه للاستكشاف، واختر جزءًا لرؤيته عن قرب.'));
 $('#enter3d').href=$('#originalLink').href=live(model,scene);
 $('#enter3d span').textContent=t('3D','٣د');
 $('#microHome').href='micro.html'+route(model,Object.hasOwn(micro,scene)?scene:'h01-capillary');
 $('#microHome').title=t('Microscope','المجهر');$('#microHome').setAttribute('aria-label',$('#microHome').title);
 document.title=(scene==='body'?'':name+' · ')+t('The Human Atlas','أطلس جسم الإنسان');
 const img=$('#plate img');if(img)img.alt=altText();
}
function switchLanguage(){
 if(!scene)return;
 const state=$$('nav details,.card details').map(d=>d.open);
 const top=$('.scrollList')?.scrollTop||0,cardTop=$('.card')?.scrollTop||0;
 lang.flip();window.setInterface();labels();navigation();renderFacts();
 $('#hoverLabel').hidden=true;
 screenIcon(!!document.fullscreenElement||main.classList.contains('focusMode'));
 $$('nav details,.card details').forEach((d,i)=>d.open=state[i]);
 if($('.scrollList'))$('.scrollList').scrollTop=top;
 if($('.card'))$('.card').scrollTop=cardTop;
 if(finder.open){updateSearch();searchBox.focus()}
 else $('.tools .language').focus({preventScroll:true});
}

function render(reset=true){
 const params=new URLSearchParams(location.search);
 model=params.get('model')==='female'?'female':'standard';
 let wanted=location.hash.slice(1)||'body';
 if(!/^[a-zA-Z0-9_-]+$/.test(wanted))wanted='body';
 if(!lookups[model].has(wanted)&&lookups[other(model)].has(wanted)){
  model=other(model);history.replaceState(history.state,'',location.pathname+route(model,wanted));
 }
 detail=details[model+'/'+wanted];
 system=systems[model].find(s=>s.id===(detail?.system||wanted));
 if(!system&&wanted!=='body'){
  if(lookups[model].has(wanted))detail=indexedStudy(lookups[model].get(wanted));
  else {wanted='body';history.replaceState(history.state,'',location.pathname+route(model,wanted))}
 }
 scene=wanted;
 if(reset){folded=foldedInitially();cardOpen=true}
 const home=scene==='body';
 const closeup=!!details[model+'/'+illustration()];
 if(main.classList.contains('detail')!==closeup)$('#plate').replaceChildren();
 main.className=home?'home':closeup?'detail':illustration()==='body'?'reference':'system';
 $('#hint').hidden=!home;
 $$('[data-model]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.model===model)));
 main.dataset.scene=illustration();
 labels();
 navigation();renderFacts();artwork();
 if(finder.open)finder.close();if(guide.open)guide.close();
}
function visit(id,ref=model,replace=false){
 if(!id)return;
 if(id===scene&&model===ref){map.reset();if(compact.matches){folded=true;navigation()}return}

 const state={steps:(history.state?.steps||0)+(replace?0:1)};
 history[replace?'replaceState':'pushState'](state,'',location.pathname+route(ref,id));render();
}
function switchReference(ref){
 if(ref===model)return;
 let id=scene;
 if(detail&&!lookups[ref].has(id)){
  const corresponding=index[ref].find(x=>title(x[1])===title(detail.name)&&x[3]===systems[model].indexOf(system));
  id=corresponding?.[0]||system.id;
 }
 visit(id,ref,true);
}
function back(){
 if(history.state?.steps>0)history.back();
 else if(detail)visit(system.id,model,true);
 else if(system)visit('body',model,true);
}
const featured=['heart','lung','brain','eye','kidney','small-intestine','villus','erythrocyte','dna'];
function prepareCatalog(){
 lookups={};catalog={};
 for(const ref of Object.keys(systems)){
  lookups[ref]=new Map(index[ref].map(row=>[row[0],row]));
  plates[ref]=new Map();
  for(const row of index[ref]){
   if(!plates[ref].has(row[1]))plates[ref].set(row[1],[]);
   plates[ref].get(row[1]).push(row);
  }
  catalog[ref]=index[ref].map(([id,label,parent,system])=>entry({id,label,parent,ref,system,saved:!!details[ref+'/'+id]},ar));
  systems[ref].forEach(s=>catalog[ref].push(entry({id:s.id,label:s.label,parent:'Body system',ref,system:-2,saved:true},ar,s.title)));
 }
}
function openSearch(inSystem=false){
 scope=inSystem?systems[model].indexOf(system):null;
 searchBox.value='';updateSearch();finder.showModal();searchBox.focus();
}
function updateSearch(){
 const q=searchBox.value.trim();focusRow=-1;shown=0;
 let status='';
 if(scope===null&&!q){
  matches=featured.map(id=>catalog[model].find(x=>x.id===id)).filter(Boolean);
  status=t('Explore anatomy','استكشف تشريح الجسم');
 }else if(scope!==null&&!q){
  matches=catalog[model].filter(x=>x.system===scope);
  status=local(system.label)+' · '+t(matches.length.toLocaleString('en-US')+' entries','عدد التراكيب '+lang.number(matches.length));
 }else{
  matches=search(catalog,scope===null?[model,other(model)]:[model],scope,q);
  status=(scope===null?'':local(system.label)+' · ')+t(lang.number(matches.length)+(matches.length===1?' result':' results'),'عدد النتائج '+lang.number(matches.length));
 }
 $('#searchStatus').textContent=status;results.innerHTML='';results.scrollTop=0;
 if(!matches.length)results.innerHTML='<p class="noresults">'+t('Try another name or a shorter search.','جرّب اسمًا آخر أو عبارة أقصر.')+'</p>';
 else addResults();
}
function addResults(){
 results.querySelector('.loadMore')?.remove();
 const finish=Math.min(shown+32,matches.length);
 let rows='';
 for(;shown<finish;shown++){
  const {id,label,parent,ref}=matches[shown];
  rows+=`<button class="result" data-go="${esc(id)}" data-ref="${ref}"><span>${esc(title(local(label)))}<small>${esc(local(parent))}${ref!==model?' · '+modelName(ref):''}</small></span>${svg('right')}</button>`;
 }
 if(shown<matches.length)rows+='<button class="loadMore" data-do="next">'+t('More results','المزيد من النتائج')+'</button>';
 results.insertAdjacentHTML('beforeend',rows);
}
function fullScreen(){
 if(document.fullscreenElement){document.exitFullscreen();return}
 if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>toggleFocus());
 else toggleFocus();
}
function toggleFocus(){
 const all=main.classList.toggle('focusMode');folded=all||compact.matches;cardOpen=!all;navigation();renderFacts();screenIcon(all);
}
function screenIcon(all){
 const el=$('[data-do=screen]');el.innerHTML=svg(all?'shrink':'screen');el.title=all?t('Exit full screen','الخروج من ملء الشاشة'):t('Full screen','ملء الشاشة');el.setAttribute('aria-label',el.title);
}
document.addEventListener('fullscreenchange',()=>screenIcon(!!document.fullscreenElement));
const actions={
 language:switchLanguage,
 home:()=>visit('body'),back,screen:fullScreen,search:()=>openSearch(),browse:()=>openSearch(true),
 fold:()=>{folded=!folded;navigation()},facts:()=>{cardOpen=!cardOpen;renderFacts()},
 help:()=>guide.showModal(),close:()=>document.querySelector('dialog[open]')?.close(),
 in:()=>map.zoom(1.35),out:()=>map.zoom(1/1.35),reset:()=>map.reset(),next:addResults
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b){
  if(e.target===navHost&&compact.matches){folded=true;navigation()}
  if(e.target.matches('dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)e.target.close()}
  return;
 }
 const {go,model:ref,do:act}=b.dataset;
 if(go){if(finder.open)finder.close();visit(go,b.dataset.ref||model)}
 else if(ref)switchReference(ref);
 else if(act)actions[act]?.();
});
searchBox.addEventListener('input',updateSearch);
searchBox.addEventListener('keydown',e=>{
 if(e.key==='Enter'){e.preventDefault();results.querySelectorAll('.result')[Math.max(focusRow,0)]?.click();return}
 if(!['ArrowDown','ArrowUp'].includes(e.key)||!matches.length)return;
 e.preventDefault();
 focusRow=Math.min(matches.length-1,Math.max(0,focusRow+(e.key==='ArrowDown'?1:-1)));
 if(focusRow>=shown)addResults();
 results.querySelector('.active')?.classList.remove('active');const active=results.querySelectorAll('.result')[focusRow];active.classList.add('active');active.scrollIntoView({block:'nearest'});
});
document.addEventListener('keydown',e=>{
 if(finder.open||guide.open||e.altKey||!scene)return;
 if((e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))||e.key==='/'){e.preventDefault();openSearch();return}
 if(e.ctrlKey||e.metaKey)return;
 if(e.key==='Backspace'){e.preventDefault();back()}
 else if(e.key==='Escape'){if(compact.matches&&!folded){folded=true;navigation()}else if(main.classList.contains('focusMode'))toggleFocus();else map.reset()}
 else if(['+','='].includes(e.key))map.zoom(1.35);
 else if(e.key==='-')map.zoom(1/1.35);
 else if(e.key==='0')map.reset();
 else if(e.key==='?')guide.showModal();
});
window.addEventListener('popstate',()=>{
 const url=new URL(location.href);url.searchParams.set('lang',lang.code);
 history.replaceState(history.state,'',url);render();
});
window.addEventListener('hashchange',()=>{if((location.hash.slice(1)||'body')!==scene)render()});
compact.addEventListener('change',()=>{folded=compact.matches;navigation();map.reset()});
motionOff.addEventListener('change',artwork);
try{
 [systems,index,details,motion,dictionary,notes,citations,micro]=await Promise.all(['systems','index','details','motion','arabic','notes-ar','titles-ar','micro'].map(data));
 dictionary['Body system']='أحد أجهزة الجسم';
 prepareCatalog();render();
}catch(err){
 $('#splash p').textContent=t('The saved atlas could not be loaded. Try refreshing this page.','تعذّر تحميل الأطلس. حاول تحديث الصفحة.');
 $('#splash a').style.visibility='visible';console.error(err);
}
