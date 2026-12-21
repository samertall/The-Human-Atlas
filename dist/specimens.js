import * as T from './three.js';
const tau=2*Math.PI,cos=Math.cos,sin=Math.sin,V=T.Vector3;
const palette=[0x51c9c6,0xf5bd79,0xb5a3fa,0xe4716f,0x87b9f6,0xd272ac,0xe4d8ad,0x85d79f];
export const elements=['C','N','O','S','P','H','Fe','Zn','Mg','Ca','Na','Cl','K','F','•'];
export const colors=[0x9cb9cc,0x4984ff,0xf04c45,0xffda45,0xff9134,0xfaffff,0xe68038,0xaf9be0,0x85e385,0x56e85a,0xa472dc,0x7ae059,0xcc7fff,0xa8ef99,0xe8a3bd];
async function bytes(file){
 const r=await fetch('micro/'+file);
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
async function molecule(key,entry){
 const b=await bytes(key+'.mol'),raw=new Uint8Array(b),dv=new DataView(b),count=b.byteLength/8;
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,count>85000?0:count>5000?1:count>500?2:3),mat(0xffffff),count);
 const m=new T.Matrix4();
 for(let i=0;i<count;i++){
  const p=i*8,rad=entry[2]*([1.08,1,.95,1.16,1.16,.68][raw[p+6]]||1);
  mesh.setMatrixAt(i,m.makeScale(rad,rad,rad).setPosition(dv.getInt16(p,true)/1000,dv.getInt16(p+2,true)/1000,dv.getInt16(p+4,true)/1000))
 }
 mesh.name=key;mesh.userData.raw=raw;recolor(mesh,true);return mesh
}
async function surface(key,j,ghost){
 const b=await bytes(key+'.mesh'),n=new DataView(b).getUint32(0,true),bounds=new Float32Array(b,4,6),v=new Uint16Array(b,28,3*n);
 const g=new T.BufferGeometry(),coords=Float32Array.from(v,(x,i)=>bounds[i%3]+x/65535*bounds[i%3+3]);
 g.setAttribute('position',new T.BufferAttribute(coords,3));g.setIndex(new T.BufferAttribute(new Uint16Array(b,28+6*n),1));g.computeVertexNormals();
 const obj=new T.Mesh(g,mat(palette[j%8],ghost?.18:1));obj.name=key;return obj
}
export async function specimen(key,catalog){
 const group=new T.Group(),entry=catalog[key];
 if(entry[0]==='illustration')draw(key,group);
 else if(entry[0]==='H01-group'){
  const layers=['h01-basal-lamina','h01-endothelium','h01-pericyte','h01-lumen','h01-endothelial-nucleus','h01-pericyte-nucleus','h01-endothelial-mito','h01-pericyte-mito'];
  group.add(...await Promise.all(layers.map((x,j)=>surface(x,j,j<3))))
 }else if(entry.length===3)group.add(await molecule(key,entry));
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
 if(k==='erythrocyte'||k==='red-membrane'){redcell(0,0,0).name=k;return}
 if(k==='capillary'||k==='capillary-wall'||k==='plasma'){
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
 if(k==='nuclear-pore'){
  for(let i=0;i<8;i++){const a=i*tau/8;for(let z of [-.19,.19])ball(k,.72*cos(a),.72*sin(a),z,.29,.28,.15,gold);
  line(k,[.72*cos(a),.72*sin(a),-.21],[.72*cos(a),.72*sin(a),.21],.11,aqua)}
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
 if(['cortical-synapse','synaptic-cleft','axon-bouton'].includes(k)){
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
   for(let s of [-1,1])line('alpha-actinin',[x+1.22*s,-.72,0],[x+1.22*s,.72,0],.046,gold);
   for(let j=-3;j<=3;j++){
    let y=j*.2;line('thick-filament',[x-.75,y,0],[x+.75,y,0],.055,pink);
    for(let s of [-1,1])line('actin',[x+1.22*s,y+.09,0],[x+.22*s,y+.09,0],.025,aqua)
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
