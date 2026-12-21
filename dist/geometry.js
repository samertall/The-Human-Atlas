// Local anatomy packets. Positions in metres. References in each layer point into the matching body.
import * as T from './three.js';
const json=b=>JSON.parse(new TextDecoder().decode(b));
async function bytes(name){
 const res=await fetch('mesh/'+name+'.bin');
 if(!res.ok)throw Error(name);
 let b=new Uint8Array(await res.arrayBuffer());
 if(b[0]===31&&b[1]===139)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 return b
}
function shape(pos,tri){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(new T.BufferAttribute(tri,1));
 g.computeVertexNormals();g.computeBoundingBox();return g
}
function surface(q,b){
 const n=q[3],count=q[4],xyz=new Float32Array(n*3),faces=new Uint32Array(count);
 for(let axis=0;axis<3;axis++){
  let v=0,base=2*n*axis;
  for(let i=0;i<n;i++){
   v=(v+b[base+i]+256*b[base+n+i])&65535;
   xyz[i*3+axis]=(v>=32768?v-65536:v)/32000
  }
 }
 let off=n*(q[5]?12:9),next=0;
 for(let i=0;i<count;i++){
  let code=0,mul=1,byte;
  do{byte=b[off++];code+=(byte&127)*mul;mul*=128}while(byte&128);
  if(code===0)faces[i]=next++;
  else if(code<11)faces[i]=faces[i-code];
  else{
   const delta=code-11,first=i-i%3;
   faces[i]=(i===first?(i?faces[i-3]:0):faces[first])+(delta%2?-(delta+1)/2:delta/2)
  }
  if(faces[i]>=n)throw Error(q[0]);
 }
 if(off!==b.length||next!==n)throw Error('Incomplete mesh '+q[0]);
 return shape(xyz,faces)
}
function pelvic(b){
 const view=new DataView(b.buffer),u=i=>view.getUint32(i,true),n=u(0),data=b.slice(4+20*n),out=[];
 for(let j=4;j<4+20*n;j+=20){
  const base=u(j),count=u(j+4),stride=u(j+12),src=data.slice(base,base+count*stride*2),dst=new Uint16Array(data.buffer,base,count*stride);
  if(u(j+8)!==2)throw Error('width');
  for(let a=0;a<stride;a++){
   let prev=0;
   for(let i=0;i<count;i++){
    const k=a*count+i,code=src[k]+256*src[k+count*stride];
    const v=(u(j+16)===2?prev-code:prev+code)&65535;
    dst[i*stride+a]=v;prev=u(j+16)===2?Math.max(prev,v+1):v;
   }
  }
 }
 const dv=new DataView(data.buffer),read=i=>dv.getUint32(i,true);
 for(let start=0;start<data.length;start+=read(start)){
  const nv=read(start+4),nt=read(start+8),len=read(start+12),offset=(start+43+len)&~3;
  const id=new TextDecoder().decode(data.slice(start+40,start+40+len)),xyz=new Float32Array(nv*3);
  for(let i=0;i<xyz.length;i++){
   const a=start+16+(i%3)*4,min=dv.getFloat32(a,true),max=dv.getFloat32(a+12,true);
   xyz[i]=min+(max-min)*dv.getUint16(offset+2*i,true)/65535
  }
  const tri=new Uint16Array(data.buffer,(offset+nv*10+3)&~3,nt);
  if(tri.some(x=>x>=nv))throw Error(id);
  out.push({id,g:shape(xyz,tri),color:[.51,.145,.12]})
 }
 return out
}
export async function anatomy(ref,system,base=[]){
 if(['sensory','integumentary'].includes(system))return [];
 const b=await bytes(ref+'-'+system);
 if(ref==='female'&&system==='reproductive')return pelvic(b);
 let at=new DataView(b.buffer).getUint32(0,true)+4;
 const h=json(b.slice(4,at));
 if(h.variant!==ref||h.system!==system)throw Error('packet');
 const result=h.parts.map(item=>{
  if(typeof item==='number')return base[item];
  if(item.length===2)return base[item[0]];
  const end=at+item[16],g=surface(item,b.subarray(at,end));at=end;
  return {id:mapped(item[0]),color:item[8],g}
 });
 if(at!==b.length)throw Error('size');
 return result
}
function mapped(id){
 if(!id.startsWith('lymph-fit-'))return id;
 const key=id.slice(10),special={cisterna:'cisterna-chyli',duct:'thoracic-duct',rightOutlet:'right-lymphatic-duct',intestinal:'intestinal-trunk'};
 if(special[key])return 'hra-sim-'+special[key];
 const [,side,part,num]=key.match(/(left|right)([A-Za-z]+)(\d*)/);
 const label={Marrow:'proximal-marrow',Arm:'arm-lymphatics',Leg:'leg-lymphatics',Jugular:'jugular-trunk',Iliac:'lumbar-trunk',Subclavian:'subclavian-trunk'}[part]||
 ({Cerv:'cervical',Ax:'axillary',Groin:'inguinal',Pop:'popliteal',Lum:'lumbar'}[part]+'-node-'+(Number(num)%3+1));
 return 'hra-sim-'+side+'-'+label
}
