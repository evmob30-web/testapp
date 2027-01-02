const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),T=require('../vendor/three.min.js');
const files=['landscape-kit','valley-art','village-art','relic-art','cavern-art','environment-art'];
const source=n=>fs.readFileSync(require('node:path').join(__dirname,'../js/'+n+'.js'),'utf8');
const code=files.map(source).join('\n');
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
 assert.ok(a.art.stats.batches<=37);assert.ok(a.art.stats.instances>1000&&a.art.stats.instances<5600);
 assert.ok(a.art.stats.triangles<112000);
 let batches=0,triangles=0;
 a.art.root.traverse(m=>{
  if(!m.isMesh||!m.material.visible||['ChimneySmoke','LindehaardSky'].includes(m.name))return;
  batches++;triangles+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);
 });
 assert.equal(a.art.stats.triangles,triangles);assert.equal(a.art.stats.batches,batches);
 instances(a.art.root,(m,matrix)=>{assert.ok(matrix.elements.every(Number.isFinite));assert.ok(matrix.determinant()>0);assert.ok(Array.from(m.geometry.attributes.position.array).every(Number.isFinite));assert.equal(m.material.depthWrite,true);assert.equal(m.material.polygonOffset,false);});
 const materials=new Set();a.art.root.traverse(m=>{if(m.isInstancedMesh&&m.material.map)materials.add(m.material);});assert.equal(materials.size,3,'three leaf cutouts are shared even when the external image decoder is unavailable');
});
test('solid village details at character height fit inside their real collision footprints',()=>{
 const {art,colliders}=make(false);assert.equal(colliders.length,8);
 const v=new T.Vector3();function check(m,matrix){
  if(m.name.includes('/glow/')||m.name.includes('leaf/'))return;
  for(let i=0;i<m.geometry.attributes.position.count;i++){
   v.fromBufferAttribute(m.geometry.attributes.position,i).applyMatrix4(matrix);
   if(v.y<-.11||v.y>2.45||Math.abs(v.x)<5)continue; // Fire and hanging cloth are passable.
   assert.ok(colliders.some(c=>Math.hypot(v.x-c.x,v.z-c.z)<=c.r+.02),`${m.name} at ${v.toArray()} has no solid blocker`);
  }
 }
 instances(art.root,check);
 for(const m of art.root.getObjectByName('Lindehaard/Vakwerk').children)check(m,m.matrixWorld);
});
test('nonrendered scenery proxies still stop camera rays at houses, tree crowns and well',()=>{
 const {scene,cameraMeshes}=make();assert.ok(cameraMeshes.length>30);
 for(const [from,to]of [[[-4,3,22],[-12,3,22]],[[-5.8,2,30],[-5.8,2,26]],[[-28,5,-4],[-28,5,-12]]]){
  const origin=new T.Vector3(...from),direction=new T.Vector3(...to).sub(origin).normalize(),ray=new T.Raycaster(origin,direction,0,20),hit=ray.intersectObjects(cameraMeshes,false)[0];
  assert.ok(hit,'camera must meet the scenery before crossing it');assert.equal(hit.object.material.visible,false);assert.equal(hit.object.parent,scene.getObjectByName('LindehaardEnvironment'));
 }
});
test('low quality retains distributed groundcover, reduces its instance count and restores all detail without changing collision',()=>{
 const {art,colliders}=make(),before=JSON.stringify(colliders),structures=[];
 const variants=['trunk/bark','spray/spray','ridge/ridge'].map(key=>art.root.getObjectByName('Scenery:'+key+'/structure'));
 const full=variants.map(m=>m.geometry);art.root.traverse(m=>{if(m.name.endsWith('/structure'))structures.push(m);});
 art.setQuality(.4);
 for(const [i,m] of variants.entries())assert.ok(m.geometry.index.count<full[i].index.count);
 let reduced=0;art.root.traverse(m=>{if(m.name.endsWith('/detail')){assert.equal(m.visible,true);assert.ok(m.count>0&&m.count<m.userData.fullCount);reduced++;}if(m.name==='ChimneySmoke')assert.equal(m.visible,false);});
 assert.ok(reduced>=3);assert.ok(structures.every(m=>m.visible));assert.equal(JSON.stringify(colliders),before);
 // The inexpensive grass subset still spans both sides and the full forest route.
 const grass=art.root.getObjectByName('Scenery:grass/grass/detail'),matrix=new T.Matrix4(),points=[];
 for(let i=0;i<grass.count;i++){grass.getMatrixAt(i,matrix);points.push(new T.Vector3().setFromMatrixPosition(matrix));}
 assert.ok(points.some(p=>p.x< -3&&p.z< -40)&&points.some(p=>p.x>3&&p.z>10));
 art.setQuality(.75);
 variants.forEach((m,i)=>assert.equal(m.geometry,full[i]));
 art.root.traverse(m=>{if(m.name.endsWith('/detail')){assert.equal(m.visible,true);assert.equal(m.count,m.userData.fullCount);}if(m.name==='ChimneySmoke')assert.equal(m.visible,true);});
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
function verifySurface(node){
 let triangles=0;
 node.traverse(m=>{
  if(!m.isMesh||!m.material.visible)return;
  const g=m.geometry,p=g.attributes.position;
  for(const a of Object.values(g.attributes)){
   assert.equal(a.count,p.count);assert.ok(a.array.every(Number.isFinite),m.name);
  }
  if(g.index){
   assert.ok(g.index.array.every(i=>i<p.count));
   triangles+=g.index.count/3;
  }
 });
 return triangles;
}
test('carved structures and cave use finite indexed meshes, visible only in their own area',()=>{
 const {art,scene,cameraMeshes}=make();
 for(const name of ['Lindehaard/Vakwerk','Noorderpoort']){
  const node=art.root.getObjectByName(name);
  assert.equal(verifySurface(node),node.userData.budget.triangles);
  assert.ok(node.userData.budget.triangles>5000);
 }
 const s={THREE:T,EmberCavernArt:null,RPG:{dungeonEnemies:[],questVisibility:()=>({dungeon:true})}};
 vm.createContext(s);vm.runInContext(source('cavern-art')+source('dungeon'),s);
 scene.background=new T.Color('#ffffff');
 const dungeon=s.EmberDungeon.create({environment:art,scene,cameraMeshes,enemies:[],player:{group:new T.Group()}});
 const chamber=dungeon.group.getObjectByName('Wortelgrotten');
 assert.equal(verifySurface(chamber),chamber.userData.budget.triangles);
 assert.ok(chamber.children.length<=6);
 assert.ok(verifySurface(dungeon.group)<65000);
 assert.equal(cameraMeshes.filter(m=>m.name==='GrotCameraCollider').length,20);
 dungeon.setArea('roots');dungeon.sync({area:'roots',kills:[],gateOpen:false,caveKey:false});
 assert.ok(!art.root.visible&&dungeon.group.visible&&dungeon.key.visible&&dungeon.gate.visible);
 assert.ok(!dungeon.entrance.visible&&!dungeon.amulet.visible);
 scene.updateMatrixWorld(true);
 const camera=new T.Raycaster(new T.Vector3(100,1.8,14),new T.Vector3(0,Math.sin(.6),Math.cos(.6)));
 const hit=camera.intersectObjects(cameraMeshes,false)[0];
 assert.equal(hit.object.name,'GrotCameraCollider');
 assert.ok(hit.distance>4&&hit.distance<5,'the default camera must stay in front of the exit arch');
 assert.equal(dungeon.exit.getObjectByName('Poortwerveling').geometry.type,'ShapeGeometry');
 dungeon.sync({area:'roots',kills:['rootboss'],gateOpen:true,caveKey:true});
 assert.ok(!dungeon.gate.visible&&!dungeon.key.visible&&dungeon.amulet.visible);
 dungeon.setArea('valley');assert.ok(art.root.visible&&!dungeon.group.visible);
});
test('quest decorations stay children of the interactable and follow its visibility',()=>{
 const {art}=make(false);
 for(const [build,name] of [[p=>art.relics.targetStand(p),'Schietschijf'],[p=>art.relics.focus(p),'Kristalkroon'],[p=>art.relics.focus(p,true),'Proefstenen'],[p=>art.relics.chest(p),'Boskist'],[p=>art.relics.herb(p),'Zonnekruid']]){
  const item=new T.Group();build(item);
  assert.ok(verifySurface(item.getObjectByName(name))>50);
  item.visible=false;
  let visible=0;item.traverseVisible(()=>visible++);assert.equal(visible,0);
 }
});
test('the game loads both local material atlases and every modelling module before the world',()=>{
 const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
 const order=['landscape-material-data','cavern-material-data',...files,'world'].map(n=>html.indexOf('src="js/'+n+'.js'));
 assert.ok(order.every((index,i)=>index>=0&&(!i||index>order[i-1])));
 for(const name of ['landscape-material-data','cavern-material-data']){
  const asset=source(name);
  assert.match(asset,/data:image\/jpeg;base64,\/9j\//);assert.ok(asset.length<950000);
 }
});
test('material decoding respects quality changes before and after the atlas is ready',async()=>{
 const images=[],layers=new Map(),painted=new Map();
 function canvas(){
  const c={};
  const ctx=new Proxy({
   canvas:c,createRadialGradient:()=>({addColorStop(){}}),
   createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
   putImageData:image=>layers.set(c,image.data),
   drawImage:source=>{if(layers.has(source))painted.set(c,source);}
  },{get:(o,k)=>o[k]||(()=>{})});
  c.getContext=()=>ctx;return c;
 }
 class Image{constructor(){this.naturalWidth=1254;this.naturalHeight=1254;images.push(this);}}
 const s={Image,EmberLandscapeAtlas:'local',EmberCavernAtlas:'local',document:{createElement:canvas}};
 vm.createContext(s);vm.runInContext(source('terrain')+source('procedural-textures')+code,s);
 const terrain=s.EmberTerrain.create(T),scene=new T.Scene(),art=s.EmberEnvironmentArt.create(T,scene,[],[]);
 art.village();art.finish(terrain);
 const mat=terrain.material;
 art.setQuality(1,'high');assert.equal(mat.bumpMap,null);
 assert.equal(images.length,2);
 for(const img of images.reverse())img.onload();
 assert.equal(await art.kit.ready,true);assert.equal(art.kit.tiles.size,8);
 assert.equal(mat.bumpMap.channel,1);
 const relief=mat.bumpMap,paint=mat.map;
 const layer=name=>painted.get(art.kit.tiles.get(name).image);
 assert.equal(layers.size,3,'ground, timber and rock are generated once each');
 assert.equal(painted.size,6);
 assert.ok(painted.has(paint.image));
 assert.ok(layer('wood')&&layer('stone'));
 assert.equal(layer('wood'),layer('bark'));
 assert.equal(layer('stone'),layer('cliff'));assert.equal(layer('stone'),layer('slab'));
 assert.notDeepEqual(layers.get(layer('wood')),layers.get(layer('stone')));
 assert.equal(layer('portal'),undefined);
 assert.equal(relief.image,art.kit.tiles.get('moss').image);
 assert.equal(art.kit.material('bark').map,art.kit.tiles.get('bark'));
 for(const mode of ['auto','low','balanced']){
  art.setQuality(mode==='low'?.4:.8,mode);
  assert.equal(mat.map,paint);assert.equal(mat.bumpMap,null);
 }
 art.setQuality(1,'high');assert.equal(mat.bumpMap,relief);
});
