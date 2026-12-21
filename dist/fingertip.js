import * as T from './three.js';
// Recorded viewing angles and recorded time are different axes. Neither is a depth stack.
let previous;
export async function recorded(key,entry,read){
 const [,file,count,x,y,w,h]=entry;
 if(previous?.file!==file)previous={file,data:read(file+'.gz','oct')};
 const raw=new Uint8Array(await previous.data),rgb=file==='vienna';
 const width=rgb?209:512,height=rgb?218:286,channels=rgb?3:1;
 if(raw.length!==width*height*count*channels||x+w>width||y+h>height)throw Error(file);
 const pixels=new Uint8Array(w*h*4),tex=new T.DataTexture(pixels,w,h);
 tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;
 const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
 plane.name=key;
 plane.userData.show=i=>{
  const off=i*height*width;
  for(let row=0;row<h;row++){
   let p=(off+(row+y)*width+x)*channels,b=(h-row-1)*w*4;
   for(let col=0;col<w;col++,p+=channels){
    pixels[b++]=raw[p];pixels[b++]=raw[rgb?p+1:p];pixels[b++]=raw[rgb?p+2:p];pixels[b++]=255
   }
  }
  tex.needsUpdate=true
 };
 plane.userData.show(0);return plane
}
export const observations={
 'skin-scan':['Medical University of Vienna · Rotate through 71 recorded views of the fingertip. The curved bright lines are sweat ducts.','جامعة فيينا الطبية · تنقّل بين ٧١ زاوية مسجّلة لطرف الإصبع. الخطوط المضيئة المتعرجة هي قنوات العرق.'],
 'skin-scan-spiral':['Vienna OCT detail · Follow the winding ducts through the dark band near the surface as the viewing angle changes.','تفصيل من تصوير فيينا · تتبّع القنوات المتعرّجة عبر الشريط الداكن قرب السطح مع تغيّر زاوية الرؤية.'],
 'skin-scan-plane':['Corniani et al. · A fixed optical section during contact with a flat plate. The slider follows time, not depth.','كورنياني وزملاؤه · مقطع بصري ثابت أثناء ملامسة لوح مسطّح. يتتبّع المؤشر الزمن وليس العمق.'],
 'skin-scan-layer':['Corniani et al. · Watch the outer skin layer deform as an edge moves across it. This is a magnified recording.','كورنياني وزملاؤه · راقب تغيّر شكل الطبقة الخارجية للجلد أثناء مرور حافة فوقها في هذا التسجيل المكبّر.'],
 'skin-scan-trough':['Corniani et al. · Follow the underside of the fingerprint ridges as a groove passes over the skin.','كورنياني وزملاؤه · تتبّع الجانب السفلي لنتوءات البصمة أثناء مرور أخدود فوق الجلد.']
};
