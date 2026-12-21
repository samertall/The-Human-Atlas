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
 ['cardiac-dyad calcium-spark','Calcium spark','شرارة الكالسيوم']
];
export function processFor(k){return processes.find(r=>r[0].split(' ').includes(k))}
export function phase(k,g,u){
 const mode=processes.indexOf(processFor(k));
 if(mode<0)return;
 const a=u*2*Math.PI,f=.5-.5*Math.cos(a);
 for(const m of g.children){
  const d=m.userData,p=m.position,n=m.name;
  d.home??=p.clone();const h=d.home;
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
 ['Calcium ions leave a local store through release channels and spread into the cell.','تخرج أيونات الكالسيوم من مخزنها عبر قنوات الإطلاق وتنتشر داخل الخلية.']
];
export const explanation=k=>captions[processes.indexOf(processFor(k))];
