// Elliptical selection regions use percentages of the unscaled illustration.
// In a frontal plate the subject's left is on the viewer's right.
function regions(scene,ref,items,detail,lookup){
 const female=ref==='female', list=[];
 const byName=new Map(Array.from(lookup.values(),row=>[row[1].toLowerCase(),row[0]]));
 const add=(tag,x,y,w,h)=>{
  let id=typeof tag==='number'?items[tag]?.[0]:tag;
  if(!id)return;
  if(!lookup.has(id)&&!id.startsWith('system-'))id=byName.get(id.toLowerCase());
  if(id)list.push({id,x,y,w,h});
 };
 const addAll=entries=>entries.forEach(row=>add(...row));
 const both=(tag,x,y,w,h)=>{add(tag,50-x,y,w,h);add(tag,50+x,y,w,h)};
 const line=(tag,x,y,x2,y2,r)=>{let n=Math.ceil(Math.hypot(x2-x,y2-y)/r);for(let i=0;i<=n;i++)add(tag,x+(x2-x)*i/n,y+(y2-y)*i/n,r,r*.84)};
 const arms=(tag)=>{for(let s of [-1,1]){line(tag,50+s*12,24,50+s*(female?24:16),39,2.3);line(tag,50+s*(female?24:16),39,50+s*(female?28:18),49,2.2);add(tag,50+s*(female?28:18),50,3.5,5)}};
 const legs=tag=>{for(let s of [-1,1]){line(tag,50+s*5,49,50+s*5.5,69,4.2);line(tag,50+s*5.5,69,50+s*(female?6:5.1),86,3.2);add(tag,50+s*7,88,4.5,2.4)}};
 switch(scene){
 case 'body':
  add('brain',50,10.1,5.3,3.5);add('eye',48,13.1,1.85,1.18);add('left-eye',52,13.1,1.85,1.18);
  add('nose',50,14.4,1.4,1);add('face',50,14,5.2,4.35);add('thyroid',50,18.9,2.1,1.05);
  add('trachea',50,20.5,1.35,2.2);
  add('heart',51.5,female?28.3:27.3,2.7,2.3);
  both('lung',4.5,female?26:25.5,3.7,4.65);
  add('aorta',50,23.5,1.6,2.45);
  add('liver',47,female?33.3:32.4,5.8,3.75);
  add('stomach',53.1,female?35.8:34.7,3.8,2.15);
  add('spleen',56.7,33.1,1.25,2.6);
  add('large-intestine',50,female?39.9:38.25,7.7,1.85);
  both('large-intestine',6.7,female?43:40.4,1.76,4);
  add('small-intestine',50,female?44.1:42.7,6.4,4.5);
  add('bladder',50,female?48.5:47.1,2.4,1.63);
  add('pelvic-cavity',50,49.5,4,2.5);
  for(let s of [-1,1]){
   add('fingertip',50+s*(female?28:18.3),52.8,3.5,2.25);
   add('digital-artery',50+s*(female?26:17.7),49.3,3.1,3.35);
   add('system-muscular',50+s*12,24.5,3.3,4);
   add('system-skeletal',50+s*5.15,66,2.8,2.8);
  }
  line('Left femoral artery',54,49,55.5,64,2.1);
  arms('system-nervous');legs('system-cardiovascular');break;
 case 'system-cardiovascular':
  add(0,51.5,27.3,3.75,3.4);add(4,48.9,22,1.26,3.14);
  add(5,45.8,25.4,2.3,1.8);add(6,55.1,25.4,2.3,1.8);add(7,54.7,28,2.2,1.75);
  add(1,51,24,1.9,2.7);add(8,47.4,35,3.5,3.4);
  add(2,48.85,39.6,1.45,9);add(1,51,37,1.5,9);
  add(3,55,56,3.7,10);both(9,female?28:18.3,51,3.25,3);arms(9);break;
 case 'system-respiratory':
  add(4,50,22.5,6.9,4.2);add(5,50,30,5.2,7);
  add(1,50,42,3.1,9);add(2,50,57,8.6,7);
  both(0,12.5,61.5,10.7,16);add(3,50,80,24.1,11.7);break;
 case 'system-nervous':
  add(0,50,11.6,5.7,4.7);add(6,50,14.8,3.5,1.62);
  add(1,52,21,1.6,5);add(2,48,21,1.6,5);add(3,50,29,1.75,17);
  add(4,55,57,3.8,13);add('Right sciatic nerve',45,57,3.7,12);add(5,44,77,3.6,11);
  both(9,female?28:18.2,51,3.7,3);arms(8);break;
 case 'system-muscular':
  add(0,50,14,5.5,5.7);add(1,55.6,75,3.7,9.5);add(2,37.5,24.4,3.2,4);
  add(3,35.4,31.4,3,5);add(4,50,31,8,2.6);
  add('Left rectus femoris',55.5,56,4,10);add('Right rectus femoris',44.5,56,4,10);break;
 case 'system-skeletal':
  add('Left clavicle',55,21.2,6,1.5);add('Right clavicle',45,21.2,6,1.5);add('Right sixth rib',45.8,28,5.1,4.75);
  add('Sacrum',50,43,3.2,3.6);add('Left femur',55,55,3.5,11);add('Right femur',45,55,3.5,11);
  add('knee',55.8,65.5,3.2,3.37);add('Left tibia',55,76,3.3,9);add('Right tibia',45,76,3.3,9);add('ankle',55.4,86,3.1,3.3);
  add('wrist',female?24:33.1,47.2,2.45,2.65);add('Left humerus',female?66:63.4,28.9,4.25,7);add('Right humerus',female?34:36.6,28.9,4.25,7);break;
 case 'system-digestive':
  add('tongue',50,16.7,3.5,1.8);add('oral-cavity',50,16.5,6.4,3.1);add('esophagus',50,29,2.3,12.5);
  add('liver',46,44.7,11,6.4);add('stomach',55.8,50,8.8,5.4);add('gallbladder',44.5,50,2,2);
  add('pancreas',50,53,6.8,2);add('large-intestine',50,56.3,13,3.5);both('large-intestine',11.3,61.5,2.8,7);
  add('appendix',39,68,2.6,2.8);add('small-intestine',50,63,10.6,8);break;
 case 'system-urinary':
  add(0,61.5,30,7.6,8.7);add(1,38.75,31.8,7.55,9);add(4,50,63.5,7.4,4.7);add(5,50,75.7,2,9);add(2,56,49,2.65,12.5);add(3,44.4,49,2.65,12.5);break;
 case 'system-sensory':
  if(female)addAll([['eye',46,47,6,3.7],['left-eye',69,46.7,5,3.5],['ear',21,54,5,8],['nose',58.8,55.9,5,6],['tongue',61,64,9.1,3.8]]);
  else addAll([['eye',36,47,6.8,3.85],['left-eye',58,47,6.8,3.85],['ear',23,51,4.2,8.9],['left-ear',75,51,4,9],['nose',45.5,54.5,6,6],['tongue',47,64,9,3.15]]);
  break;
 case 'system-endocrine':
  add(2,50,21.5,3.3,2.9);add(0,50,40.5,6.5,3.9);add(4,53,81,10,6.7);both(3,7.8,76.3,4.65,3.2);break;
 case 'system-lymphatic':
  add('spleen',56,34,2.3,2.9);add('thymus',50,29,1.65,2.3);add('thoracic-duct',50,32,1.9,13);both(0,4.6,20.5,3.1,2.36);both(0,9,27,2.7,4);both(0,4.7,46.7,2.9,4.1);legs('lymph-capillary');arms('lymph-capillary');break;
 case 'system-immune':
  add(0,58,42,4.5,4.5);add(1,50,28,4.7,5);
  both(2,12,30,2.8,4.5);both(2,4.5,48.4,2.5,4);both(2,5,62.5,3.1,4.15);both(3,10,70,5.3,8);break;
 case 'system-reproductive':
  if(female){add('uterus',50,45,14.1,10.8);add('cervix',50,57,7,5.4);add('vagina',50,65.9,10,7.1);add('ovary',72,49,9,7);add('right-ovary',28,49,9,7);add('uterine-tube',81,36,10,9);add('right-uterine-tube',19,36,10,9)}
  else{add('prostate',50,69,18,9.9);add('seminal-vesicle',71,48,15,11);add('bp-fj3137',29,48,15,11);both('male-reproductive-tract',18,36,15,9);add('male-urethra',50,86,5.7,13)}
  break;
 case 'system-connective':
  add('mesentery',50,42,7,6.6);add('renal-fascia',56,36,3.3,5);add('renal-capsule',56,36,3.3,5);add('right-renal-capsule',44,36,3.3,5);
  add('achilles-tendon',55.2,82,2.9,6);add('right-achilles-tendon',44.8,82,2.9,6);both('fascia',5.6,67,3.6,4.1);break;
 case 'system-integumentary':
  add('scalp',50,9.5,5.9,2.8);add('face',50,14,5.5,4.7);both('fingertip',female?28:18.2,52.7,3.25,2.7);arms('skin');legs('skin');break;
 case 'heart':addAll([['aorta',51,20,7,11],['right-atrium',39,48,6,11],['right-ventricle',46,65,8,14],['left-ventricle',60,68,7,17],['myocardium',51,59,18,26]]);break;
 case 'eye':case 'left-eye':add('iris',50,50,12,18);add('eyeball',50,50,27,37);break;
 default:break;
 }
 return list;
}

export function initializeMap({onPick,label}){
 const field=document.getElementById('field'),plate=document.getElementById('plate'),bubble=document.getElementById('hoverLabel');
 const min=document.querySelector('[data-do=out]'),max=document.querySelector('[data-do=in]');
 const bound=(x,a,b)=>Math.max(a,Math.min(x,b));
 const points=new Map();let z=1,x=0,y=0,hot=[],drag=null,start=null,pinch=null,moved=false;
 const paint=()=>{
  const left=(plate.offsetWidth*(z-1))*.5,top=(plate.offsetHeight*(z-1))*.5;
  x=bound(x,-left,left);y=bound(y,-top,top);
  plate.style.transform=`translate3d(${x}px,${y}px,0) scale(${z})`;
  min.disabled=z<1.001;max.disabled=z>=7.99;
  field.style.cursor=z>1?'grab':'default';bubble.hidden=true;
 };
 function zoom(factor,cx=plate.offsetLeft,cy=plate.offsetTop){
  const target=bound(z*factor,1,8);
  x=(x+plate.offsetLeft-cx)*target/z+cx-plate.offsetLeft;
  y=(y+plate.offsetTop-cy)*target/z+cy-plate.offsetTop;z=target;paint()
 }
 function reset(){x=y=0;z=1;paint()}
 function hit(px,py){
  const r=plate.getBoundingClientRect(),a=100*(px-r.left)/r.width,b=100*(py-r.top)/r.height;
  return hot.find(o=>((a-o.x)/o.w)**2+((b-o.y)/o.h)**2<=1);
 }
 function hover(e){
  const target=hit(e.clientX,e.clientY);
  bubble.hidden=!target;field.style.cursor=target?'pointer':z>1?'grab':'default';
  if(!target)return;
  bubble.textContent=label(target.id);const {offsetWidth:w,offsetHeight:h}=bubble;
  bubble.style.left=bound(e.clientX>w+30?e.clientX-w-14:e.clientX+14,6,innerWidth-w-6)+'px';
  bubble.style.top=bound(e.clientY-h*.5,6,innerHeight-h-6)+'px';
 }
 function gesture(){
  const [a,b]=points.values();
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:Math.max(2,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 field.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  field.setPointerCapture(e.pointerId);bubble.hidden=true;
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(points.size===1){start=drag={x:e.clientX,y:e.clientY};moved=false}
  else{pinch=gesture();moved=true}
 });
 field.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId)){if(e.pointerType==='mouse')hover(e);return}
  const p={x:e.clientX,y:e.clientY};points.set(e.pointerId,p);
  if(points.size>=2&&pinch){
   const g=gesture();x+=g.x-pinch.x;y+=g.y-pinch.y;zoom(g.r/pinch.r,g.x,g.y);pinch=g;return
  }
  if(!drag)return;
  if(Math.hypot(start.x-p.x,start.y-p.y)>5)moved=true;
  if(moved&&z>1){x+=p.x-drag.x;y+=p.y-drag.y;paint();field.style.cursor='grabbing'}
  drag=p;
 });
 function end(e){
  if(!points.has(e.pointerId))return;
  points.delete(e.pointerId);
  if(points.size===1)drag=[...points.values()][0];
  if(points.size<2)pinch=null;
  if(points.size)return;
  drag=null;field.style.cursor=z>1?'grab':'default';
  if(!moved&&e.type==='pointerup'){
   const target=hit(e.clientX,e.clientY);
   if(target)onPick(target.id);
   else if(e.detail===2)zoom(1.6,e.clientX,e.clientY);
  }
 }
 ['pointerup','pointercancel','lostpointercapture'].forEach(t=>field.addEventListener(t,end));
 field.addEventListener('pointerleave',()=>bubble.hidden=true);
 field.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-bound(e.deltaY*(e.deltaMode===1?16:1),-140,140)*.0025),e.clientX,e.clientY)},{passive:false});
 window.addEventListener('resize',paint);
 return {reset,zoom,setScene(scene,ref,items,detail,lookup){
  hot=regions(scene,ref,items,detail,lookup);points.clear();drag=pinch=null;reset()
 }};
}
