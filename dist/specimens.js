import {recorded} from './fingertip.js';
import {volume} from './volume.js';
import * as T from './three.js';
const tau=2*Math.PI,cos=Math.cos,sin=Math.sin,V=T.Vector3;
const palette=[0x51c9c6,0xf5bd79,0xb5a3fa,0xe4716f,0x87b9f6,0xd272ac,0xe4d8ad,0x85d79f];
export const elements=['C','N','O','S','P','H','Fe','Zn','Mg','Ca','Na','Cl','K','F','•'];
export const colors=[0x9cb9cc,0x4984ff,0xf04c45,0xffda45,0xff9134,0xfaffff,0xe68038,0xaf9be0,0x85e385,0x56e85a,0xa472dc,0x7ae059,0xcc7fff,0xa8ef99,0xe8a3bd];
async function bytes(file,dir='micro'){
 const r=await fetch(dir+'/'+file);
 if(!r.ok)throw Error(file);
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
function mat(color,opacity=1){return new T.MeshStandardMaterial({color,roughness:.56,transparent:opacity<1,opacity,depthWrite:opacity===1,side:T.DoubleSide})}
export function recolor(obj,chemical){
 const {raw}=obj.userData;if(!raw)return;
 const c=new T.Color();
 for(let i=0;i<obj.count;i++)obj.setColorAt(i,c.set(chemical?colors[raw[i*8+6]]:palette[raw[i*8+7]%palette.length]));
 obj.instanceColor.needsUpdate=true
}
let lastSource,lastBuffer;
async function molecule(key,entry,catalog){
 const source=entry[3]||key;
 if(source!==lastSource){
  const fetched=await bytes(source+'.mol',catalog[source][5]);
  lastSource=source;lastBuffer=fetched
 }
 let b=lastBuffer;
 if(entry[4]){
  const ranges=entry[4],subset=new Uint8Array(entry[1]*8);
  let offset=0;
  for(let i=0;i<ranges.length;i+=2){
   const start=ranges[i]*8,end=ranges[i+1]*8;
   subset.set(new Uint8Array(b,start,end-start),offset);offset+=end-start
  }
  if(offset!==subset.length)throw Error(key);
  b=subset.buffer
 }

 const raw=new Uint8Array(b),dv=new DataView(b),count=b.byteLength/8;
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,count>85000?0:count>5000?1:count>500?2:3),mat(0xffffff),count);
 const m=new T.Matrix4();
 for(let i=0;i<count;i++){
  const p=i*8,rad=entry[2]*([1.08,1,.95,1.16,1.16,.68][raw[p+6]]||1);
  mesh.setMatrixAt(i,m.makeScale(rad,rad,rad).setPosition(dv.getInt16(p,true)/1000,dv.getInt16(p+2,true)/1000,dv.getInt16(p+4,true)/1000))
 }
 mesh.name=key;mesh.userData.raw=raw;recolor(mesh,true);return mesh
}
async function surface(key,j,ghost,dir){
 const b=await bytes(key+'.mesh',dir),n=new DataView(b).getUint32(0,true),bounds=new Float32Array(b,4,6),v=new Uint16Array(b,28,3*n);
 const g=new T.BufferGeometry(),coords=Float32Array.from(v,(x,i)=>bounds[i%3]+x/65535*bounds[i%3+3]);
 g.setAttribute('position',new T.BufferAttribute(coords,3));g.setIndex(new T.BufferAttribute(new Uint16Array(b,28+6*n),1));g.computeVertexNormals();
 const obj=new T.Mesh(g,mat(palette[j%8],ghost?.18:1));obj.name=key;return obj
}
export async function specimen(key,catalog){
 const group=new T.Group(),entry=catalog[key];
 if(entry[0]==='oct')group.add(await recorded(key,entry,bytes));else if(entry[0]==='scan')group.add(await volume(key,entry,bytes));else
 if(['density','trace'].includes(entry[0])){
  const mesh=await surface(key,0,false,'extra');group.add(mesh);
  if(entry[0]==='density'){
   const n=entry[2],voxels=new Uint8Array(await bytes(key+'.vol','extra'));
   if(voxels.length!==n**3)throw Error(key);
   const tex=new T.DataTexture(new Uint8Array(n*n*4),n,n);
   tex.magFilter=T.LinearFilter;
   const plane=new T.Mesh(new T.PlaneGeometry(n,n),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
   plane.name=key;plane.position.setScalar((n-1)/2);
   plane.userData.slice=i=>{
    for(let j=0;j<n*n;j++){
     const v=voxels[i*n*n+j],b=tex.image.data;
     b[j*4]=v;b[j*4+1]=v;b[j*4+2]=v;b[j*4+3]=255
    }
    tex.needsUpdate=true;plane.position.z=i
   };
   plane.userData.slice(n/2);group.add(plane);plane.visible=false
  }
 }else if(entry[0]==='illustration')draw(key,group);
 else if(entry[0]==='H01-group'){
  const layers=['h01-basal-lamina','h01-endothelium','h01-pericyte','h01-lumen','h01-endothelial-nucleus','h01-pericyte-nucleus','h01-endothelial-mito','h01-pericyte-mito'];
  group.add(...await Promise.all(layers.map((x,j)=>surface(x,j,j<3))))
 }else if(entry.length>=3)group.add(await molecule(key,entry,catalog));
 else group.add(await surface(key,0,false));
 const box=new T.Box3().setFromObject(group),center=box.getCenter(new V()),extent=box.getSize(new V());
 group.scale.setScalar(1/Math.max(extent.x,extent.y,extent.z));group.position.copy(center).multiplyScalar(-group.scale.x);
 return group
}
function draw(k,root){
 const pink=0xd7817c,gold=0xf2b674,blue=0x729fd9,purple=0x9073be,red=0xce3b45,aqua=0x66c6c3;
 let seed=12345;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function add(id,g,c,x,y,z,alpha=1){
  const o=new T.Mesh(g,mat(c,alpha));o.name=id;o.position.set(x,y,z);root.add(o);return o
 }
 function ball(id,x,y,z,a,b,d,c,alpha=1){
  const o=add(id,new T.SphereGeometry(1,a<.12?10:32,a<.12?7:22),c,x,y,z,alpha);o.scale.set(a,b,d);return o
 }
 function path(id,pts,w,c){
  return add(id,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new V(...p))),Math.max(10,pts.length*2),w,8,false),c,0,0,0)
 }
 const line=(id,a,b,w,c)=>path(id,[a,a.map((x,i)=>(x+b[i])/2),b],w,c);
 function ring(id,x,y,z,r,w,c){return add(id,new T.TorusGeometry(r,w,10,52),c,x,y,z)}
 function redcell(x,y,z,scale=1){
  const g=new T.SphereGeometry(1,60,42),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const h=p.getY(i),r=1-h*h;p.setY(i,h*(.207+2.003*r-1.123*r*r)*.52)}
  g.computeVertexNormals();const o=add('erythrocyte',g,red,x,y,z);o.scale.setScalar(scale);o.rotation.x=.68;return o
 }
 function granules(id,num,r,c){
  for(let i=0;i<num;i++){const a=rand()*tau,y=rand()*1.8-.9,h=Math.sqrt(1-y*y)*.85;ball(id,h*cos(a),y,h*sin(a),r,r,r,c)}
 }
 if(['major-groove','minor-groove'].includes(k)){
  const pts=(a,r)=>Array.from({length:110},(_,i)=>[r*cos(i*.1+a),i*.052-2.83,r*sin(i*.1+a)]);
  for(const a of [0,2.32])path('dna',pts(a,1),.105,blue);
  for(let i=0;i<18;i++)line('base-pair',pts(0,1)[i*6],pts(2.32,1)[i*6],.051,aqua);
  path(k,pts(k==='minor-groove'?1.16:1.16+Math.PI,1.05),k==='minor-groove'?.12:.24,gold);
  return
 }
 if(["action-potential", "node-of-ranvier", "myelinated-axon"].includes(k)){
  line('axolemma',[-2,0,0],[2,0,0],.11,gold);
  for(let i=-2;i<=2;i++){
   line('myelin',[i*.8-.32,0,0],[i*.8+.32,0,0],.21,blue);
   if(i<2)ball('node-of-ranvier',i*.8+.4,0,0,.088,.14,.14,aqua).userData.node=i+2
  }return
 }
 if(["neuromuscular-junction", "motor-endplate", "junctional-folds", "motor-synaptic-cleft", "motor-synaptic-vesicle"].includes(k)){
  ball('motor-axon',0,.72,0,1.18,.59,.66,blue,.38);
  for(let i=-3;i<=3;i++){
   ball('motor-synaptic-vesicle',i*.245,.48+.016*i*i,0,.108,.108,.108,gold);
   for(let j=0;j<6;j++)ball('acetylcholine',i*.245+.08*(rand()-.5),.15,.27*(rand()-.5),.026,.026,.026,aqua).userData.transmit=rand();
  }
  for(let i=-5;i<=5;i++){
   const x=i*.245;ball('junctional-folds',x,-.67,0,.103,.42,.49,pink);
   for(let j=-2;j<=2;j++)ring('muscle-achr',x,-.225,j*.115,.037,.014,aqua).rotation.x=Math.PI/2
  }
  ball('motor-endplate',0,-1.02,0,1.55,.24,.65,pink);return
 }
 if(["peristalsis", "ureteric-wave"].includes(k)){
  const gut=k==='peristalsis';
  for(let i=0;i<=40;i++){
   const o=ring(gut?'esophageal-muscle':'ureter-muscle',-2+i*.1,0,0,.43,.048,i%2?pink:red);
   o.rotation.y=Math.PI/2;o.material.transparent=true;o.material.opacity=.52;o.userData.wall=true
  }
  ball(gut?'food-bolus':'urine-bolus',0,0,0,.41,.35,.35,gold).userData.bolus=true;return
 }
 if(["filtration-barrier", "glomerular-sieving", "glomerular-fenestra", "slit-diaphragm", "glomerular-basement-membrane"].includes(k)){
  redcell(0,.91,0,.44);
  ball('glomerular-basement-membrane',0,0,0,1.54,.115,.68,gold,.55);
  for(let i=-4;i<=4;i++){
   let x=i*.31;ball('glomerular-endothelium',x,.26,0,.124,.119,.52,pink);
   ball('foot-process',x,-.29,0,.128,.14,.52,blue);
   if(i===4)break;
   line('slit-diaphragm',[x+.119,-.28,0],[x+.19,-.28,0],.013,aqua);
   ring('glomerular-fenestra',x+.155,.26,0,.044,.012,pink).rotation.x=Math.PI/2;
   for(let j=0;j<5;j++)ball('filtered-water',x+.155,.8,.04,.024,.024,.024,aqua).userData.pass=rand()
  }return
 }
 if(["duct-transport", "sweat-pore", "sweat-duct-mouth", "sweat-duct-lumen"].includes(k)){
  const curve=Array.from({length:120},(_,i)=>[.28*cos(i*.19),i*.022-1.32,.28*sin(i*.19)]);
  const tube=path('sweat-duct-lumen',curve,.093,aqua);tube.material.transparent=true;tube.material.opacity=.33;
  for(let i=0;i<20;i++)ball('duct-transport',0,0,0,.05,.05,.05,blue).userData.flow=i/20;
  for(let j=-6;j<=6;j++)ball('epidermis',j*.16,1.26,-.37,.13,.11,.35,pink,.57);
  ring('sweat-pore',...curve[119],.103,.025,gold).rotation.x=Math.PI/2;return
 }
 if(k==='friction-ridge'){
  for(let i=0;i<3;i++){
   const disk=add(k,new T.CircleGeometry(1,64),[gold,aqua,purple][i],(i-1)*1.86,0,0);
   disk.userData.condition=i+1;
   ring(k,(i-1)*1.86,0,0,.86,.009,blue)
  }
  return
 }
 if(k.startsWith('merkel-')||k.startsWith('meissner-')||['rapid-afferent','sustained-afferent'].includes(k)){
  const fast=k.startsWith('meissner-')||k==='rapid-afferent';
  const nerve=fast?'rapid-afferent':'sustained-afferent';
  line(nerve,[0,-1.51,0],[0,-.28,0],.087,gold);
  for(let i=0;i<3;i++)ball(nerve,0,-.6,.1,.062,.062,.062,aqua).userData.pulse=i/3;
  const pad=ball('epidermis',0,1.18,0,1.22,.32,.63,pink,.58);pad.userData.press=.32;
  if(fast){
   ball('meissner-capsule',0,.085,0,.43,.658,.39,blue,.15);
   for(let i=0;i<9;i++)ball('meissner-lamellar-cell',.046*(i%2?1:-1),-.36+i*.109,0,.307,.041,.23,pink,.83);
   path('meissner-ending',Array.from({length:94},(_,j)=>[.245*sin(j*.264),-.45+.011*j,.222*cos(j*.264)]),.033,gold)
  }else{
   ball('merkel-cell',0,.16,0,.588,.55,.44,pink,.42);
   ball('merkel-nucleus',-.106,.2,0,.29,.237,.22,purple);
   ball('merkel-disc',0,-.375,0,.38,.09,.33,gold);
   for(let j=-3;j<=3;j++)line('merkel-villus',[j*.083,.61,0],[j*.09,.79-.009*j*j,0],.018,pink);
   for(let i=0;i<20;i++)ball('merkel-granule',rand()*.49-.245,-.14-rand()*.142,rand()*.31-.155,.033,.033,.033,aqua)
  }return
 }
 if(k.startsWith('skin-scan')){
  const thin=k==='skin-scan-plane',outer=k==='skin-scan-layer',under=k==='skin-scan-trough',duct=k==='skin-scan-spiral';
  const thick=thin?.036:.78;
  const edge=(x,j)=>[.58+.11*cos(x*7),.36+.105*cos(x*7),-.26-.19*cos(x*14),-.97][j];
  for(let j=0;j<(outer?1:under?2:3);j++){
   const geo=new T.BoxGeometry(3.62,1,thick,142,1,4),pos=geo.attributes.position;
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)+.04*sin(4*pos.getZ(i));
    pos.setY(i,edge(x,pos.getY(i)>0?j:j+1))
   }
   geo.computeVertexNormals();
   add(['stratum-corneum','epidermis','dermis'][j],geo,[gold,pink,purple][j],0,0,0,duct?.14:1)
  }
  if(!under){
   const z=thin?.041:.402;
   path('sweat-duct-lumen',Array.from({length:110},(_,i)=>[.067*sin(i*.21),-.94+i*.015,z+.052*cos(i*.21)]),.027,aqua);
   ring('sweat-pore',0,.7,z,.054,.021,aqua).rotation.x=Math.PI/2
  }return
 }
 if(k==='erythrocyte'||k==='red-membrane'){redcell(0,0,0).name=k;return}
 if(k==='endothelial-shear'||k==='capillary'||k==='capillary-wall'||k==='plasma'){
  const o=add('capillary-wall',new T.CylinderGeometry(.79,.79,4,40,1,true),pink,0,0,0,.29);o.rotation.z=Math.PI/2;
  for(let i=-1;i<2;i++)redcell(i*1.23,.06*i,0,.6).rotation.z=1.15;
  for(let i=0;i<8;i++)ball('endothelial-cell',-1.75+i*.5,.78*cos(i*2),.78*sin(i*2),.28,.07,.08,purple);return
 }
 if(k==='mitochondrion'||k==='crista'||k==='cardiac-mitochondrion'){
  ball('mitochondrion',0,0,0,1.5,.69,.65,pink,.28);
  for(let i=-5;i<=5;i++){
   const h=Math.sqrt(1-i*i/36)*.61,s=i%2?1:-1;
   path('crista',[[-.095,s*h,0],[-.08,-.48*s*h,.1],[0,-.62*s*h,.1],[.09,-.48*s*h,.1],[.095,s*h,0]],.042,gold).position.x=i*.248
  }return
 }
 if(['bronchial-motile-cilia','nasal-cilia','ependymal-cilia'].includes(k)){
  for(let i=-5;i<=5;i++){
   ball(k,i*.32,-.65,0,.162,.39,.34,blue,.7);
   for(let j=-1;j<=1;j++){
    const x=i*.32+j*.097;
    const o=path(k,[[x,-.3,j*.12],[x,.2,j*.12],[x,.6,j*.12],[x,.89,j*.12]],.029,aqua);
    o.userData.wave=i*.69+j*.23
   }
  }return
 }
 if(['exocytosis','surfactant-release','lamellar-body'].includes(k)){
  const insulin=k==='exocytosis',cargo=insulin?'insulin':'surfactant',shell=insulin?'insulin-granule':'lamellar-body';
  for(let s of [-1,1])for(let i=0;i<12;i++)ball(k,s*(.25+.12*i),0,0,.065,.09,.19,blue);
  ball(shell,0,-.82,0,.42,.42,.42,gold,.37).userData.carrier=true;
  if(!insulin)for(let i=1;i<=5;i++)ring(shell,0,-.82,0,i*.069,.017,pink).userData.carrier=true;
  for(let i=0;i<40;i++)ball(cargo,rand()*.48-.24,-.82+rand()*.42-.21,rand()*.42-.21,.037,.037,.037,aqua).userData.release=i/40;
  return
 }
 if(['endocytic-carrier','endothelial-microtubule'].includes(k)){
  for(let i=-12;i<=12;i++)for(let j=0;j<8;j++){
   const a=j*tau/8;
   ball('endothelial-microtubule',i*.13,-.54+.16*cos(a),.16*sin(a),.068,.066,.066,i%2?purple:blue)
  }
  ball('endocytic-carrier',0,.08,0,.43,.43,.43,aqua,.4);
  for(let i=0;i<17;i++)ball('albumin',rand()*.46-.23,rand()*.4-.12,rand()*.42-.21,.075,.044,.055,gold);
  return
 }
 if(['cardiac-dyad','calcium-spark'].includes(k)){
  line('t-tubule',[-1.26,.52,0],[1.26,.52,0],.24,blue);
  ball('sarcoplasmic-reticulum',0,-.48,0,1.38,.47,.55,pink,.54);
  for(let j=-2;j<=2;j++)for(let i of [-1,1])for(let z of [-1,1])
   ball('cardiac-ryr2',j*.31+i*.064,.06-j*j*.016,z*.064,.068,.105,.068,gold);
  for(let i=0;i<58;i++)ball('calcium-spark',rand()*1.3-.65,-.26+rand()*.15,rand()*.35-.175,.025,.025,.025,aqua).userData.ion=rand();
  return
 }
 if(['nuclear-pore','pore-basket','pore-filaments','pore-cargo'].includes(k)){
  ball('pore-cargo',0,0,.95,.21,.17,.19,pink);
  ring('pore-basket',0,-.01,-.98,.39,.042,blue);
  for(let j=0;j<8;j++){
   const a=tau*j/8,x=cos(a),y=sin(a);
   line('pore-basket',[.7*x,.7*y,-.19],[.39*x,.39*y,-.98],.029,aqua);
   path('pore-filaments',[[.7*x,.7*y,.19],[.83*x,.83*y,.48],[.71*x,.71*y,.92]],.026,blue)
  }
  for(let i=0;i<8;i++){const a=i*tau/8;for(let z of [-.19,.19])ball('nuclear-pore',.72*cos(a),.72*sin(a),z,.29,.28,.15,gold);
  line('nuclear-pore',[.72*cos(a),.72*sin(a),-.21],[.72*cos(a),.72*sin(a),.21],.11,aqua)}
  return
 }
 if(k==='chromatin'){
  const pts=[];
  for(let j=0;j<5;j++){
   const x=(j-2)*1.25,y=j%2?.32:-.32;ball('histone',x,y,0,.43,.41,.34,purple);
   for(let i=0;i<=34;i++){let a=i*.3;pts.push([x+.5*cos(a),y+.5*sin(a),i*.016-.26])}
  }path('dna',pts,.04,gold);return
 }
 if(['golgi-apparatus','endoplasmic-reticulum','rough-cisternae'].includes(k)){
  for(let i=0;i<6;i++){
   const y=(i-2.5)*.26;
   for(let j=0;j<6;j++)path(k,[[-1,y+.21,j*.14],[-.55,y,j*.14],[.35,y-.08,j*.14],[1,y+.18,j*.14]],.092,i%2?blue:aqua);
   for(let j=0;j<13;j++){
    if(k==='golgi-apparatus'){if(j<3)ball(k,1.15+rand()*.43,y+rand()*.25,rand()*.6,.088,.088,.088,gold)}
    else ball('ribosome',rand()*1.7-.85,y+.08,.84,.045,.045,.045,gold)
   }
  }return
 }
 if(['nucleus','nucleolus','endothelial-nuclear-envelope'].includes(k)){
  ball('endothelial-nuclear-envelope',0,0,0,1,1,1,blue,.23);ball('nucleolus',-.25,.12,.12,.35,.34,.35,purple);
  for(let i=0;i<8;i++)path('chromatin',Array.from({length:24},(_,j)=>[.59*cos(i+j*.32),.52*sin(i*4+j*.41),.37*cos(j*.84+i)]),.022,i%2?gold:pink);return
 }
 if(k==='vesicle'){
  const profile=[[.002,-1],[.4,-.91],[.68,-.65],[.8,-.25],[.73,.1],[.42,.43],[.32,.61],[.38,.76],[.53,.8],[1.5,.8]];
  const o=add(k,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),60,Math.PI*.32,Math.PI*1.36),aqua,0,0,0);
  o.material.side=T.DoubleSide;
  return root
 }
 if(['lysosome','synaptic-vesicle','insulin-granule','mast-granule'].includes(k)){
  ball(k,0,0,0,1,1,1,aqua,.27);granules(k,62,.075,gold);return
 }
 if(['neuron','cortical-axon','apical-dendrite','basal-dendrite'].includes(k)){
  ball('neuron',0,0,0,.38,.46,.34,gold);ball('nucleus',0,0,.25,.16,.16,.14,purple);
  function branch(start,a,l,d,id){
   const end=[start[0]+l*cos(a),start[1]+l*sin(a),start[2]+(rand()-.5)*l];
   path(id,[start,[(start[0]+end[0])/2+.04,(start[1]+end[1])/2,start[2]],end],.012*(d+1),gold);
   if(d)for(let s of [-1,1])branch(end,a+s*(.2+rand()*.5),l*.64,d-1,id)
  }
  branch([0,0,0],1.57,.97,4,'apical-dendrite');for(let j of [0,3.14,3.7,5.7])branch([0,0,0],j,.7,3,'basal-dendrite');
  path('cortical-axon',[[0,0,0],[.1,-.8,0],[-.05,-1.5,.13],[.12,-2.1,.1]],.044,aqua);return
 }
 if(['myelinated-axon','cns-myelin','schwann-cell','axolemma'].includes(k)){
  line('axolemma',[-2,0,0],[2,0,0],.13,gold);
  for(let x of [-1.25,0,1.25]){
   line(k,[x-.55,0,0],[x+.55,0,0],.29,blue);
   if(k==='schwann-cell')ball('nucleus',x,.29,0,.24,.1,.11,purple)
  }return
 }
 if(['axonal-transport','transport-vesicle'].includes(k)){
  for(let i=0;i<22;i++)for(let j=0;j<10;j++){
   let a=j*tau/10;
   ball(i%2?'tubulin-beta':'tubulin-alpha',-2.1+i*.2,-.65+.32*cos(a),.32*sin(a),.103,.105,.105,i%2?blue:aqua)
  }
  ball('transport-vesicle',0,.81,0,.48,.48,.48,gold,.8);
  line('kinesin',[0,.34,0],[0,.035,0],.05,pink);
  for(let side of [-1,1]){
   ball('kinesin',side*.1,-.142,0,.095,.087,.1,pink).userData.foot=side;
   line('kinesin-linker',[0,.035,0],[side*.1,-.142,0],.035,pink).userData.arm=side
  }
  return
 }
 if(['glutamate-release','cortical-synapse','synaptic-cleft','axon-bouton'].includes(k)){
  ball('axon-bouton',0,.6,0,.87,.68,.75,gold,.38);ball('basal-dendrite',0,-.58,0,1.16,.39,.77,blue);
  for(let i=0;i<22;i++)ball('synaptic-vesicle',rand()-.5,.15+rand()*.65,rand()*.7-.35,.093,.093,.093,pink);
  for(let i=0;i<20;i++)ball('glutamate',rand()-.5,-.12,rand()*.58,.023,.023,.023,aqua);return
 }
 if(k==='respiratory-doublet'){
  for(let i=0;i<13;i++){
   let a=tau*i/13,x=.5*cos(a),z=.5*sin(a);
   line('ciliary-a-tubule',[x-.43,-1.35,z],[x-.43,1.35,z],.118,aqua);
   if(i<5||i>8)line('ciliary-b-tubule',[x+.43,-1.35,z],[x+.43,.9,z],.118,gold)
  }
  return root
 }
 if(['motile-axoneme','sperm-axoneme','nasal-cilium','axonal-microtubule'].includes(k)){
  const single=k==='axonal-microtubule',n=single?13:9;
  for(let i=0;i<n;i++){
   const a=i*tau/n;
   for(let j of single?[0]:[0,.24]){
    let x=cos(a+j),z=sin(a+j);line(single?k:j?'ciliary-b-tubule':'ciliary-a-tubule',[x,-1.4,z],[x,1.4,z],single?.226:.121,j?gold:aqua)
   }
  }if(!single)for(let x of [-.16,.16])line(k,[x,-1.4,0],[x,1.4,0],.135,purple);
  root.rotation.x=.82;return
 }
 if(['sperm-cell','sperm-flagellum','sperm-midpiece','sperm-nucleus'].includes(k)){
  ball('sperm-nucleus',-1.7,0,0,.35,.23,.15,blue);line('sperm-midpiece',[-1.39,0,0],[-.7,0,0],.075,pink);
  path('sperm-flagellum',Array.from({length:50},(_,i)=>[-.7+.06*i,sin(i*.19)*.008*i,.06*cos(i*.16)]),.022,aqua);return
 }
 if(['sarcomere','myofibril','muscle-fiber','skeletal-myofibrils'].includes(k)){
  const repeats=k==='sarcomere'?1:3;
  for(let i=0;i<repeats;i++){
   const x=i*2.5;
   for(let s of [-1,1])line('alpha-actinin',[x+1.22*s,-.72,0],[x+1.22*s,.72,0],.046,gold).userData.slide=[i,s];
   for(let j=-3;j<=3;j++){
    let y=j*.2;line('thick-filament',[x-.75,y,0],[x+.75,y,0],.055,pink).userData.slide=[i,0];
    for(let s of [-1,1])line('actin',[x+1.22*s,y+.09,0],[x+.22*s,y+.09,0],.025,aqua).userData.slide=[i,s]
   }
  }return
 }
 if(['osteon','cortical-bone','osteocyte'].includes(k)){
  for(let i=0;i<7;i++){const r=.35+.14*i;ring('osteon',0,0,0,r,.068,i%2?gold:0xead7a8);
   for(let a=i;a<i+6;a+=.83)ball('osteocyte',r*cos(a),r*sin(a),.07,.047,.024,.022,purple).rotation.z=a+1.57
  }redcell(0,0,0,.23);return
 }
 if(['collagen','corneal-fibril'].includes(k)){
  for(let j=0;j<3;j++)path(k,Array.from({length:150},(_,i)=>[i/40,.12*sin(i*.24+j*tau/3),.12*cos(i*.24+j*tau/3)]),.09,[pink,aqua,gold][j]);return
 }
 if(['renal-corpuscle','glomerulus','glomerular-capillary','podocyte','foot-process'].includes(k)){
  for(let j=0;j<5;j++)path('glomerular-capillary',Array.from({length:38},(_,i)=>[.43*cos(j*1.25)+.33*sin(i*.4),.43*sin(j*1.25)+.33*cos(i*.4),.37*sin(i*.2+j)]),.073,red);
  if(k==='renal-corpuscle')ball(k,0,0,0,1,1,.88,gold,.19);
  if(k==='podocyte'||k==='foot-process'){
   ball('podocyte-soma',0,0,.72,.29,.24,.19,blue);
   for(let j=0;j<9;j++){let a=j*tau/9;line('foot-process',[0,0,.7],[.68*cos(a),.68*sin(a),.38],.04,aqua)}
  }return
 }
 if(['alveolar-sac','alveolus','alveolar-duct'].includes(k)){
  line('alveolar-duct',[0,.3,0],[0,1.5,0],.26,gold);
  for(let i=0;i<12;i++){let a=i*tau/12;ball('alveolus',.61*cos(a),.61*sin(a),.28*cos(3*a),.31,.33,.32,pink,.72)}
  path('pulmonary-capillary',Array.from({length:80},(_,i)=>[.85*cos(i*.08),.85*sin(i*.08),.3*cos(i*.24)+.24]),.04,red);return
 }
 if(['villus','microvillus','enterocyte','goblet-cell','brush-border'].includes(k)){
  if(k==='villus'){
   ball(k,0,0,0,.58,1.52,.6,pink,.34);
   for(let i=0;i<5;i++){let a=i*tau/5;path('villus-capillary',[[.35*cos(a),-1,.32*sin(a)],[.4*cos(a),.46,.4*sin(a)],[0,1.29,0],[-.3*cos(a),.5,-.3*sin(a)],[-.25*cos(a),-1,-.25*sin(a)]],.035,i%2?blue:red)}
  }else{
   ball(k==='goblet-cell'?k:'enterocyte',0,-.35,0,.63,.97,.55,pink,.43);ball('enterocyte-nucleus',0,-.73,0,.29,.32,.27,purple);
   for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){let x=i*.13,z=j*.13;line('microvillus',[x,.27,z],[x,1.13,z],.053,gold)}
  }return
 }
 if(['islet','thyroid-follicle','hepatic-lobule'].includes(k)){
  if(k==='thyroid-follicle')ball(k,0,0,0,.84,.84,.84,gold,.72);
  for(let i=0;i<52;i++){const a=i*2.4,y=(i+.5)/26-1,h=Math.sqrt(1-y*y);
   ball(k==='hepatic-lobule'?'hepatocyte':k,h*cos(a),y,h*sin(a),.245,.245,.245,i%3?pink:aqua)}
  return
 }
 const lobes={neutrophil:4,eosinophil:2,basophil:2,monocyte:3},n=lobes[k]||1;
 const flat=k==='platelet'||k==='endothelial-cell'||k==='keratinocyte';
 ball(k,0,0,0,1,flat?.46:1,.84,aqua,.23);
 if(k==='platelet'){for(let j=0;j<22;j++)ball(j%3?'platelet-alpha':'platelet-dense',rand()*1.4-.7,rand()*.46-.23,rand()-.5,.074,.064,.076,j%3?gold:purple);return}
 if(k==='adipocyte')ball(k,0,0,0,.85,.84,.72,gold);
 for(let i=0;i<n;i++){
  const a=i*2.7/(n-1||1),r=n>1?.31:k==='lymphocyte'?.75:k==='adipocyte'?.13:.38;
  ball(k==='oocyte'?'germinal-vesicle':'nucleus',n>1?.48*cos(a):k==='adipocyte'?.86:-.12,n>1?.5*sin(a)-.15:0,0,r,flat?r*.55:r,r,purple)
 }
 if(['eosinophil','basophil','mast-cell','beta-cell','neutrophil','macrophage'].includes(k))granules(k,85,.075,k==='eosinophil'?red:k==='basophil'?purple:gold);
 else if(!['adipocyte','lymphocyte'].includes(k))for(let i=0;i<10;i++){let a=i*tau/10;ball('mitochondrion',.65*cos(a),(flat?.28:.63)*sin(a),.24*cos(3*a),.15,.055,.061,pink).rotation.z=a+1.57}
}
