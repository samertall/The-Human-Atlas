import * as T from './three.js';
let cached;
export async function volume(key,entry,bytes){
 const [,code,dims,,offset,size,,file]=entry;
 if(cached?.file!==file)cached={file,data:bytes(file+'.gz',entry[8]||'scans').then(b=>new Uint8Array(b))};
 const data=await cached.data;
 if(data.length!==dims[0]*dims[1]*dims[2])throw Error(file);
 const [w,h,d]=size,[x,y,z]=offset;
 const crop=new Uint8Array(w*h*d);
 for(let k=0;k<d;k++)for(let j=0;j<h;j++){
  const from=((k+z)*dims[1]+y+j)*dims[0]+x;
  crop.set(data.subarray(from,from+w),(k*h+j)*w)
 }
 if(entry[8]){
  for(let k=0;k<d;k++)for(let j=0;j<h/2-.1;j++){
   const start=(k*h+j)*w,end=(k*h+h-j-1)*w;
   const tmp=crop.slice(start,start+w);crop.copyWithin(start,end,end+w);crop.set(tmp,end)
  }
 }
 const tex=new T.Data3DTexture(crop,w,h,d);
 tex.format=T.RedFormat;tex.minFilter=tex.magFilter=T.LinearFilter;tex.unpackAlignment=1;tex.needsUpdate=true;
 const dims3=new T.Vector3(w,h,d);
 if(Array.isArray(entry[6]))dims3.multiply(new T.Vector3(...entry[6])).divideScalar(entry[6][0]);
 const uniforms={kind:{value:code==='EMD-32220'?1:entry[8]?2:0},field:{value:tex},section:{value:-1},axis:{value:2},level:{value:.5},dims:{value:dims3},cell:{value:code==='EMD-6948'}};
 const material=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms,
 vertexShader:`
 out vec3 start;
 flat out vec3 direction;
 uniform vec3 dims;
 void main(){
  start=position/dims+0.5;
  direction=normalize((inverse(modelViewMatrix)*vec4(0.,0.,-1.,0.)).xyz)/dims;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 precision highp sampler3D;
 uniform sampler3D field;
 uniform vec3 dims;
 uniform float section,level;
 uniform bool cell;
 uniform int axis,kind;
 in vec3 start;
 flat in vec3 direction;
 out vec4 result;
 void main(){
  vec3 dir=direction+vec3(1e-9);
  vec3 edge=max((1.-start)/dir,-start/dir);
  float span=min(min(edge.x,edge.y),edge.z);
  if(section>=0.){
   float t=(section-start[axis])/dir[axis];
   if(t<0.||t>span)discard;
   vec3 p=start+t*dir;
   float v=texture(field,p).r;
   if(cell){
    vec3 h=vec3(0.);h[axis]=1./dims[axis];
    v=(texture(field,p-h).r+2.*v+texture(field,p+h).r)*.25;
    v=(v-.504)*(1.0+level*4.)+.5;
   }else if(kind==1)v=(v-.3)*(.9+level*3.);
   else if(kind==2)v=(v-.45)*(.4+level*1.6)+.45;
   else v=(v-.12)*(.75+level*2.);
   result=vec4(vec3(clamp(v,0.,1.)),1.);
   return;
  }
  float stepSize=max(1.,span/128.);
  vec4 sum=vec4(0.);
  for(int i=0;i<128;i++){
   float t=(float(i)+.5)*stepSize;
   if(t>span||sum.a>.98)break;
   float v=texture(field,start+t*dir).r;
   float s=cell?(.53-v)*1.75:kind==1?(v-.33)*2.:v;
   float low=kind==2?.12+.74*level:.05+.38*level;
   float opacity=smoothstep(low,low+.24,s)*.34;
   vec3 col=mix(vec3(.14,.58,.64),vec3(1.,.81,.56),clamp(s*1.28,0.,1.));
   sum+=(1.-sum.a)*opacity*vec4(col*(1.-.5*t/max(span,1.)),1.);
  }
  result=vec4(sum.rgb+vec3(.03,.045,.06)*(1.-sum.a),1.);
 }`});
 const mesh=new T.Mesh(new T.BoxGeometry(...dims3.toArray()),material);mesh.name=key;
 mesh.dispose=()=>tex.dispose();
 mesh.userData.update=(axis,depth,level)=>{
  uniforms.axis.value=axis;uniforms.section.value=depth<0?-1:(depth+.5)/size[axis];uniforms.level.value=level
 };
 return mesh
}
