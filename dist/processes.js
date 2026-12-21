// Serhat et al., 10.17617/3.LF8H2Q. Force (N) and mean real areas in mm².
const contact=[[0.025, 1.28366, 1.16069, 4.1882], [0.05, 3.69942, 6.5486, 14.19137], [0.075, 6.17469, 10.16939, 20.69206], [0.1, 8.12258, 13.01665, 27.93946], [0.125, 10.33235, 15.77625, 34.02902], [0.15, 12.37292, 17.78986, 38.83838], [0.175, 14.23941, 20.03796, 42.53246], [0.2, 15.79846, 21.84474, 45.92968], [0.225, 17.1438, 23.60662, 49.56104], [0.25, 18.7363, 25.53941, 52.36613], [0.275, 20.26188, 27.28273, 55.49625], [0.3, 21.76661, 28.82915, 58.42052], [0.325, 23.08422, 30.42902, 61.22223], [0.35, 24.33747, 31.95764, 63.69766], [0.375, 25.63152, 33.63189, 66.32251], [0.4, 26.88143, 34.95446, 68.85982], [0.425, 28.23606, 36.173, 71.32306], [0.45, 29.67304, 37.38543, 73.40098], [0.475, 31.03027, 38.53549, 75.35394], [0.5, 32.37687, 39.60972, 77.00056], [0.525, 33.76454, 40.94225, 78.59803], [0.55, 34.9133, 42.31725, 80.00878], [0.575, 35.84613, 43.61383, 81.34719], [0.6, 36.83143, 44.79603, 82.55903], [0.625, 37.82752, 45.79139, 84.00082], [0.65, 38.80602, 46.75145, 85.26056], [0.675, 39.96288, 47.65783, 86.58941], [0.7, 41.15232, 48.82972, 87.85392], [0.725, 42.12775, 49.84134, 89.02], [0.75, 43.08834, 50.85768, 90.28361], [0.775, 43.9994, 51.72281, 91.35545], [0.8, 44.89505, 52.39556, 92.46817], [0.825, 45.72986, 53.20127, 93.44835], [0.85, 46.65762, 53.94084, 94.3367], [0.875, 47.52773, 54.5938, 95.36652], [0.9, 48.44042, 55.40597, 96.36106], [0.925, 49.21841, 56.16781, 97.26867], [0.95, 49.95039, 57.2769, 98.17223]];
export const contactAt=u=>contact[Math.round(u*(contact.length-1))];
// Teaching cycles. The slider represents phase, not elapsed physiological time.
const processes=[
 ['capillary capillary-wall endothelial-shear','Capillary flow','تدفق الدم في الشعيرات'],
 ['sarcomere myofibril skeletal-myofibrils','Sliding filaments','انزلاق الخيوط العضلية'],
 ['axonal-transport transport-vesicle','Axonal transport','النقل المحوري'],
 ['glutamate-release cortical-synapse axon-bouton synaptic-cleft','Glutamate release','إفراز الغلوتامات'],
 ['sperm-cell sperm-flagellum sperm-midpiece sperm-nucleus','Flagellar beat','حركة السوط'],
 ['alveolus alveolar-sac alveolar-duct','Alveolar expansion','تمدّد الحويصلات الهوائية'],
 ['bronchial-motile-cilia nasal-cilia ependymal-cilia','Ciliary beat','حركة الأهداب'],
 ['nuclear-pore pore-cargo pore-basket pore-filaments','Nuclear import','النقل إلى النواة'],
 ['exocytosis','Insulin release','إفراز الإنسولين'],
 ['surfactant-release lamellar-body','Surfactant release','إفراز المادة الخافضة للتوتر السطحي'],
 ['endocytic-carrier endothelial-microtubule','Vesicle transport','نقل الحويصلات'],
 ['cardiac-dyad calcium-spark','Calcium spark','شرارة الكالسيوم'],
["action-potential node-of-ranvier myelinated-axon", "Nerve impulse", "السيال العصبي"],
["neuromuscular-junction motor-endplate junctional-folds motor-synaptic-cleft motor-synaptic-vesicle", "Motor endplate", "اللوحة المحركة"],
["peristalsis ureteric-wave", "Peristaltic wave", "الحركة الدودية"],
["filtration-barrier glomerular-sieving glomerular-fenestra slit-diaphragm glomerular-basement-membrane", "Filtration", "الترشيح"],
["duct-transport sweat-pore sweat-duct-mouth sweat-duct-lumen", "Sweat flow", "تدفّق العرق"],
["friction-ridge", "Finger contact", "تلامس الإصبع"],
["rapid-afferent meissner-corpuscle meissner-ending meissner-capsule meissner-lamellar-cell", "Rapid touch response", "الاستجابة السريعة للمس"],
["sustained-afferent merkel-cell merkel-disc merkel-granule merkel-nucleus merkel-villus", "Sustained touch response", "الاستجابة المستمرة للمس"]
];
export function processFor(k){return processes.find(r=>r[0].split(' ').includes(k))}
export function phase(k,g,u){
 const mode=processes.indexOf(processFor(k));
 if(mode<0)return;
 const a=u*2*Math.PI,f=.5-.5*Math.cos(a);
 for(const m of g.children){
  const d=m.userData,p=m.position,n=m.name;
  d.home??=p.clone();const h=d.home;
  if(mode===17&&d.condition){
   const r=Math.sqrt(contactAt(u)[d.condition]/Math.PI)*.148;
   m.scale.set(r,r,1)
  }
  if(mode===18||mode===19){
   const hold=Math.max(0,Math.min(1,(u-.1)*7,(.9-u)*7));
   if(d.press){p.y=h.y-.19*hold;m.scale.y=d.press*(1-.09*hold)}
   if(d.pulse!==undefined){
    const active=mode===18?(u>.1&&u<.27||u>.75&&u<.92):u>.1&&u<.9;
    m.scale.setScalar(active?.062:0);
    p.y=-.44-1.04*((u*4+d.pulse)%1)
   }
  }
  if(mode===6&&d.wave!==undefined){
   const attr=m.geometry.attributes.position;
   d.xyz??=attr.array.slice();
   for(let j=0;j<attr.count;j++){
    const w=Math.max(0,(d.xyz[j*3+1]+.3)/1.19),b=a-d.wave-w*.9;
    attr.setX(j,d.xyz[j*3]+.46*w*Math.sin(b));
    attr.setY(j,d.xyz[j*3+1]-.22*w*w*(1-Math.cos(b)))
   }
   attr.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere()
  }
  if(mode===7&&n==='pore-cargo')p.z=1.1-2.37*u;
  if(mode===8||mode===9){
   const travel=Math.min(1,u*2.6);
   if(d.carrier){p.y=h.y+.45*travel;m.scale.copy(d.size??=m.scale.clone()).multiplyScalar(1-.98*Math.max(0,Math.min(1,(u-.38)*5)))}
   if(d.release!==undefined){
    const v=Math.max(0,Math.min(1,(u-.38-.15*d.release)*2.1));
    p.x=h.x*(1+4*v*v);p.y=h.y+.45*travel+v*(.82+.52*d.release)
   }
  }
  if(mode===10&&n!=='endothelial-microtubule')p.x=h.x+2.48*(u-.5);
  if(mode===11&&n==='calcium-spark'){
   const v=Math.max(0,(u-.4*d.ion)*1.55);
   p.y=h.y+Math.min(.4,v)+.15*Math.sin(6*d.ion)*v;
   p.z=h.z+v*(.45+d.ion);p.x=h.x*(1+v)
  }
  if(mode===12&&d.node!==undefined){
   const f=Math.exp(-((u*4.6-.8-d.node)**2)*6);
   m.material.emissive.setRGB(f,.62*f,.08*f);m.scale.copy(d.size??=m.scale.clone()).multiplyScalar(1+.38*f)
  }
  if(mode===13&&d.transmit!==undefined){
   const v=Math.max(0,Math.min(1,(u-d.transmit*.38)*1.8));p.y=.16-.368*v;m.scale.setScalar(.026*Math.min(1,v*8,(1-v)*12))
  }
  if(mode===14){
   let x=u*3.16-1.58;
   if(d.bolus)p.x=x;
   if(d.wall){let r=1-.56*Math.exp(-(((h.x-x+.58)*3)**2));m.scale.set(r,r,1)}
  }
  if(mode===15){
   if(d.pass!==undefined)p.y=1.18-2.36*((u+d.pass)%1);
   if(n==='erythrocyte')p.x=2*u-1
  }
  if(mode===16&&d.flow!==undefined){
   let i=((d.flow+u)%1)*119;p.set(.28*Math.cos(i*.19),i*.022-1.32,.28*Math.sin(i*.19))
  }
  if(mode===0&&n==='erythrocyte'){
   p.x=((h.x+1.845+3.69*u)%3.69)-1.845;p.y=.07*Math.sin(3*p.x);m.rotation.z=1.15+.18*Math.sin(p.x*4)
  }
  if(mode===1&&d.slide){
   const [i,s]=d.slide;
   p.x=-.2*f*(2*(i-(k==='sarcomere'?0:1))+s)
  }
  if(mode===2&&!n.startsWith('tubulin')){
   const step=Math.cos(8*a),x=3.2*(u-.5);
   p.x=h.x+x;
   if(d.foot){p.x=x+.1*d.foot*step;p.y=h.y+.113*Math.max(0,d.foot*Math.sin(8*a))}
   if(d.arm){m.scale.x=step;m.scale.y=1-.6*Math.max(0,d.arm*Math.sin(8*a));p.y=.035*(1-m.scale.y)}
  }
  if(mode===3){
   if(n==='synaptic-vesicle'&&m===g.children[2])p.set(0,.45*(1-Math.min(1,4*u))+.025,0);
   if(n==='glutamate'){
    const v=Math.min(1,Math.max(0,(u-.24-Math.abs(h.x)*.19)*2));
    p.set(h.x*v,-.056-.125*v,h.z*v);
    m.scale.setScalar(.023*Math.min(1,v*10,(1-v)*8))
   }
  }
  if(mode===4&&n==='sperm-flagellum'){
   const attr=m.geometry.attributes.position;
   d.xyz??=attr.array.slice();
   for(let i=0;i<attr.count;i++){
    const w=(d.xyz[i*3]+.7)/2.94;
    attr.setY(i,d.xyz[i*3+1]+.39*w*(Math.sin(9.31*w-a)-Math.sin(9.31*w)))
   }
   attr.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere()
  }
  if(mode===5&&n==='alveolus'){
   p.copy(h).multiplyScalar(1+.077*f);m.scale.copy(d.size??=m.scale.clone()).multiplyScalar(1+.16*f)
  }
 }
}

const captions=[
 ['Follow the red cells as they pass through a narrow capillary.','تتبّع كريات الدم الحمراء أثناء مرورها في شعيرة دموية ضيقة.'],
 ['The thin filaments slide past the thick ones, drawing the two ends of each sarcomere together.','تنزلق الخيوط الرفيعة بمحاذاة الخيوط السميكة فيتقارب طرفا كل قسيم عضلي.'],
 ['Kinesin carries a vesicle along a microtubule. Watch the two motor heads alternate.','ينقل الكينيسين حويصلة على طول أنيبوب دقيق. راقب تعاقب حركة رأسي البروتين.'],
 ['A vesicle releases glutamate into the gap between two neurons.','تُطلق حويصلة الغلوتامات في الشق بين عصبونين.'],
 ['A wave of bending travels from the base of the tail to its tip.','تنتقل موجة انحناء من قاعدة الذيل إلى طرفه.'],
 ['Watch the air spaces expand and relax around the alveolar duct.','راقب تمدّد الفراغات الهوائية وانكماشها حول القناة السنخية.'],
 ['Adjacent cilia bend in sequence. Slow the motion with the slider to see the wave.','تنحني الأهداب المتجاورة بالتتابع. حرّك المؤشر ببطء لمتابعة الموجة.'],
 ['Rotate sideways to follow cargo through the pore toward the nuclear basket.','دوّر النموذج جانبياً لتتبّع مرور الجزيء عبر المسام باتجاه السلة النووية.'],
 ['A granule reaches the cell membrane and releases insulin outside the cell.','تصل الحبيبة إلى غشاء الخلية وتُطلق الإنسولين خارجها.'],
 ['A lamellar body releases surfactant onto the alveolar lining.','يُفرز الجسم الصفائحي مادة خافضة للتوتر السطحي على بطانة الحويصلة الهوائية.'],
 ['The membrane carrier moves along a microtubule inside the endothelial cell.','تتحرك الحويصلة الناقلة على طول أنيبوب دقيق داخل الخلية البطانية.'],
 ['Calcium ions leave a local store through release channels and spread into the cell.','تخرج أيونات الكالسيوم من مخزنها عبر قنوات الإطلاق وتنتشر داخل الخلية.'],
["Light marks the successive activation of nodes between segments of myelin.", "يوضّح الضوء تعاقب تنشيط العقد بين أجزاء غمد الميالين."],
["A nerve ending releases acetylcholine across the gap toward receptors on a muscle fiber.", "تُطلق النهاية العصبية الأستيل كولين عبر الشق نحو مستقبلات الليف العضلي."],
["The wall contracts behind the moving contents and relaxes ahead of them.", "ينقبض الجدار خلف المحتويات المتحركة ويرتخي أمامها."],
["Small markers pass through the barrier while the red cell stays in the capillary.", "تعبر الجسيمات الصغيرة الحاجز بينما تبقى كرية الدم الحمراء داخل الشعيرة الدموية."],
["Follow the fluid through the spiral duct to the surface of the skin.", "تتبّع السائل عبر القناة الحلزونية حتى سطح الجلد."],
["Slide to change the applied force. Circles represent mean real contact areas measured in two participants, not the shape of their prints.", "حرّك المؤشر لتغيير القوة. تُمثّل الدوائر متوسط مساحة التلامس الفعلية المقاسة لدى مشاركين اثنين ولا تُمثّل شكل بصمتيهما."],
["The ending responds most strongly as pressure begins and ends. A steady indentation produces less activity.", "تكون الاستجابة أقوى عند بدء الضغط ورفعه، وينخفض النشاط عند ثبات الضغط."],
["The nerve continues to signal while the skin is indented. Light pulses are schematic.", "يستمر العصب في إرسال الإشارات أثناء انضغاط الجلد. النبضات الضوئية توضيحية."]
];
export const explanation=k=>captions[processes.indexOf(processFor(k))];
