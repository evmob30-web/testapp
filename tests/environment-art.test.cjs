const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),T=require('../vendor/three.min.js');
const code=fs.readFileSync(require('node:path').join(__dirname,'../js/environment-art.js'),'utf8');
function make(full=true){
 const canvas=()=>({width:0,height:0,getContext:()=>new Proxy({},{get:()=>()=>{}})}),sandbox={document:{createElement:canvas}};vm.createContext(sandbox);vm.runInContext(code,sandbox);
 const scene=new T.Scene(),colliders=[],cameraMeshes=[],art=sandbox.EmberEnvironmentArt.create(T,scene,colliders,cameraMeshes);
 if(full){for(let i=0;i<32;i++)art.tree((i%8)*8-28,-12-Math.floor(i/8)*12,.8+(i%3)*.2);art.horizon();art.ruin();art.groundcover([{x:0,z:22},{x:-3,z:17},{x:8,z:19}]);}
 art.village();art.finish();scene.updateMatrixWorld(true);return {scene,colliders,cameraMeshes,art};
}
function instances(root,fn){root.traverse(m=>{if(!m.isInstancedMesh||m.name==='ChimneySmoke')return;for(let i=0;i<m.count;i++){const matrix=new T.Matrix4();m.getMatrixAt(i,matrix);fn(m,matrix,i);}});}
test('procedural scenery is deterministic, finite and bounded to a small set of instanced draws',()=>{
 const a=make(),b=make(),signature=root=>{const values=[];instances(root,(m,matrix)=>values.push(m.name,...matrix.elements));return values;};
 assert.deepEqual(signature(a.art.root),signature(b.art.root));assert.equal(a.art.stats.houses.length,3);assert.equal(a.art.stats.trees,32);
 assert.ok(a.art.stats.batches<=24);assert.ok(a.art.stats.instances>1000&&a.art.stats.instances<5000);assert.ok(a.art.stats.triangles<90000);
 instances(a.art.root,(m,matrix)=>{assert.ok(matrix.elements.every(Number.isFinite));assert.ok(matrix.determinant()>0);assert.ok(Array.from(m.geometry.attributes.position.array).every(Number.isFinite));assert.equal(m.material.depthWrite,true);assert.equal(m.material.polygonOffset,false);});
 const materials=new Set();a.art.root.traverse(m=>{if(m.isInstancedMesh&&m.material.map)materials.add(m.material);});assert.equal(materials.size,4,'painted textures are shared instead of copied for each cottage');
});
test('solid village details at character height fit inside their real collision footprints',()=>{
 const {art,colliders}=make(false);assert.equal(colliders.length,8);
 const v=new T.Vector3();instances(art.root,(m,matrix)=>{
  if(m.name.includes('/glow/')||m.name.includes('leaf/'))return;
  const center=new T.Vector3().setFromMatrixPosition(matrix);if(Math.abs(center.x)<5)return; // Existing fire and hanging cloth are passable.
  for(let i=0;i<m.geometry.attributes.position.count;i++){
   v.fromBufferAttribute(m.geometry.attributes.position,i).applyMatrix4(matrix);
   if(v.y<-.11||v.y>2.45)continue;
   assert.ok(colliders.some(c=>Math.hypot(v.x-c.x,v.z-c.z)<=c.r+.02),`${m.name} at ${v.toArray()} has no solid blocker`);
  }
 });
});
test('nonrendered scenery proxies still stop camera rays at houses, tree crowns and well',()=>{
 const {scene,cameraMeshes}=make();assert.ok(cameraMeshes.length>30);
 for(const [from,to]of [[[-4,3,22],[-12,3,22]],[[-5.8,2,30],[-5.8,2,26]],[[-28,5,-4],[-28,5,-12]]]){
  const origin=new T.Vector3(...from),direction=new T.Vector3(...to).sub(origin).normalize(),ray=new T.Raycaster(origin,direction,0,20),hit=ray.intersectObjects(cameraMeshes,false)[0];
  assert.ok(hit,'camera must meet the scenery before crossing it');assert.equal(hit.object.material.visible,false);assert.equal(hit.object.parent,scene.getObjectByName('LindehaardEnvironment'));
 }
});
test('low quality retains distributed groundcover, reduces its instance count and restores all detail without changing collision',()=>{
 const {art,colliders}=make(),before=JSON.stringify(colliders),structures=[];art.root.traverse(m=>{if(m.name.endsWith('/structure'))structures.push(m);});
 art.setQuality(.4);let reduced=0;art.root.traverse(m=>{if(m.name.endsWith('/detail')){assert.equal(m.visible,true);assert.ok(m.count>0&&m.count<m.userData.fullCount);reduced++;}if(m.name==='ChimneySmoke')assert.equal(m.visible,false);});
 assert.ok(reduced>=3);assert.ok(structures.every(m=>m.visible));assert.equal(JSON.stringify(colliders),before);
 // The inexpensive grass subset still spans both sides and the full forest route.
 const grass=art.root.getObjectByName('Scenery:grass/grass/detail'),matrix=new T.Matrix4(),points=[];
 for(let i=0;i<grass.count;i++){grass.getMatrixAt(i,matrix);points.push(new T.Vector3().setFromMatrixPosition(matrix));}
 assert.ok(points.some(p=>p.x< -3&&p.z< -40)&&points.some(p=>p.x>3&&p.z>10));
 art.setQuality(.75);art.root.traverse(m=>{if(m.name.endsWith('/detail')){assert.equal(m.visible,true);assert.equal(m.count,m.userData.fullCount);}if(m.name==='ChimneySmoke')assert.equal(m.visible,true);});
});
test('grass grows from the existing ground height and introduces no competing flat ground surface',()=>{
 const {art}=make();let checked=0;instances(art.root,(m,matrix)=>{
  if(!m.name.startsWith('Scenery:grass/'))return;const p=new T.Vector3();let minY=Infinity;
  for(let i=0;i<m.geometry.attributes.position.count;i++)minY=Math.min(minY,p.fromBufferAttribute(m.geometry.attributes.position,i).applyMatrix4(matrix).y);
  assert.ok(Math.abs(minY+.1)<1e-6);checked++;
 });assert.ok(checked>1000);art.root.traverse(m=>{if(m.isMesh)assert.notEqual(m.geometry.type,'PlaneGeometry');});
});
test('the decorative well is a real navigable obstacle and village approaches stay open',()=>{
 const {colliders}=make(false),sandbox={};vm.createContext(sandbox);vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../js/navigation.js'),'utf8'),sandbox);
 const field=sandbox.EmberNavigation.createField({bounds:{minX:-32,maxX:32,minZ:-60,maxZ:31},radius:.55,circles:colliders});
 assert.equal(field.stand(-5.8,26),false);
 for(const goal of [{x:-3,z:17},{x:8,z:19},{x:6,z:25},{x:12,z:9},{x:-20,z:27},{x:0,z:-58.5}]){
  const start={x:0,z:22},path=field.findPath(start,{...goal,range:1.5});assert.ok(path,`unreachable ${JSON.stringify(goal)}`);let previous=start;for(const p of path){assert.ok(field.clear(previous,p));previous=p;}
 }
});
