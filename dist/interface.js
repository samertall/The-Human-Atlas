(()=>{
const L=window.atlasLanguage;
const translations={
 'The Human Atlas':'أطلس جسم الإنسان',
 'The Human Atlas, whole body':'أطلس جسم الإنسان، الجسم كاملًا',
 'Return to the whole body':'العودة إلى عرض الجسم كاملًا',
 'Anatomy illustration':'رسم تشريحي',
 'Adult reference body':'نموذج جسم الإنسان البالغ',
 'Male':'ذكر','Female':'أنثى','Search anatomy':'البحث في الأطلس',
 'How to explore':'كيف تستكشف الأطلس؟','Full screen':'ملء الشاشة','Exit full screen':'الخروج من ملء الشاشة',
 'Click a part to explore':'اختر جزءًا لاستكشافه','Zoom in for a closer look':'كبّر الصورة لرؤية التفاصيل',
 'Zoom out':'تصغير','Zoom in':'تكبير','Recenter this view':'إعادة العرض إلى المركز',
 'Close search':'إغلاق البحث','Close help':'إغلاق المساعدة',
 'Choose a system, then select a structure on the body or in the list to see it up close.':'اختر أحد أجهزة الجسم، ثم اختر جزءًا من الرسم أو القائمة لرؤيته عن قرب.',
 'Zoom':'التكبير','Move':'التحريك','Search':'البحث','Back':'الرجوع',
 'Pinch, turn the mouse wheel, or use the + and − buttons.':'باعد بين إصبعين أو قرّبهما، أو أدر عجلة الفأرة، أو استخدم زرّي التكبير والتصغير.',
 'Drag a magnified illustration to bring another area into view.':'اسحب الرسم بعد تكبيره لرؤية منطقة أخرى.',
 'Press':'اضغط على','or':'أو','to search both reference bodies.':'للبحث في نموذجي الجسم.',
 'Use Backspace for the previous view. Select the Atlas title to return to the whole body.':'استخدم مفتاح الحذف للرجوع إلى العرض السابق. واضغط على اسم الأطلس لعرض الجسم كاملًا.',
 'Switch languages in the top bar. Search in English or Arabic in either language.':'بدّل اللغة من الشريط العلوي. يمكنك البحث بالعربية أو الإنجليزية في كلتا الواجهتين.',
 'Open the original viewer (English)':'فتح العارض الأصلي بالإنجليزية',
 'Sources and credits':'المصادر وحقوق النشر',
 'Preparing the anatomy':'جارٍ تحميل الأطلس…',
 'Open original viewer (English)':'فتح العارض الأصلي بالإنجليزية'
};
const assign=[];
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while(walker.nextNode()){
 const item=walker.currentNode,text=item.nodeValue,key=text.trim();
 if(Object.hasOwn(translations,key))assign.push(()=>item.nodeValue=L.arabic?text.replace(key,translations[key]):text);
}
for(const el of document.querySelectorAll('[title],[placeholder],[aria-label]')){
 for(const attr of ['title','placeholder','aria-label']){
  const key=el.getAttribute(attr);
  if(Object.hasOwn(translations,key))assign.push(()=>el.setAttribute(attr,L.arabic?translations[key]:key));
 }
}
window.setInterface=()=>{
 assign.forEach(fn=>fn());L.switches();
 document.querySelector('#query').placeholder=L.text('Search in English or Arabic','ابحث بالعربية أو الإنجليزية');
 document.querySelector('#guide a[href^="credits"]').href='credits.html?lang='+L.code;
 document.querySelector('#splash a')?.setAttribute('href','live.html?lang='+L.code+'#body');
 document.querySelector('meta[name=description]').content=L.text('Explore the human body through illustrated anatomical systems, structures, cells and molecules.','استكشف جسم الإنسان عبر رسوم تشريحية لأجهزته وأعضائه وخلاياه وجزيئاته.');
 document.title=L.text('The Human Atlas','أطلس جسم الإنسان');
};
window.setInterface();
})();
