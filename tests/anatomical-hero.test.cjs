const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const THREE=require('../vendor/three.min.js');
const ROOT=path.join(__dirname,'..');
function environment(decode=true){
 const warnings=[];
 class BitmapLoader extends THREE.Loader{constructor(...a){super(...a);this.isImageBitmapLoader=true;}load(url,done){Promise.resolve().then(()=>done({width:512,height:256,close(){}}));}}
 const env={THREE:{...THREE,ImageBitmapLoader:BitmapLoader},console:{...console,warn:(...a)=>warnings.push(a)},warnings,URL,Blob,Response,DecompressionStream:decode?DecompressionStream:undefined,fetch,atob,TextDecoder,setTimeout,createImageBitmap:async()=>({width:64,height:64,close(){}})};
 env.window=env;env.self=env;vm.createContext(env);
 for(const name of ['js/hero-art.js','js/character-rig.js','js/flame-guardian.js','js/appearance.js','vendor/GLTFLoader.js','js/character-assets-data.js','js/character-art.js','js/hero-model-data.js','js/hero-material-data.js','js/face-profiles.js','js/hero-model.js','js/model-assets.js','js/equipment.js','js/forest-actors.js','js/village-actors.js'])vm.runInContext(fs.readFileSync(path.join(ROOT,name),'utf8'),env,{filename:name});
 return env;
}
function avatar(env){const rig=env.EmberCharacterRig.create(THREE),flame=env.EmberFlameGuardian.decorate(THREE,rig),look=env.EmberAppearance.attach(THREE,rig,flame),assets=env.EmberModelAssets.attach(THREE,rig,flame,look);return {rig,flame,look,assets};}
test('painted WebP is identical to the embedded offline asset',()=>{
 const env=environment(),bytes=fs.readFileSync(path.join(ROOT,'assets/textures/hero-materials.webp'));
 assert.match(env.EmberHeroMaterialImage,/^data:image\/webp;base64,/);assert.deepEqual(Buffer.from(env.EmberHeroMaterialImage.split(',')[1],'base64'),bytes);assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');
});
test('embedded anatomical models have pinned CC0 provenance and valid weighted surfaces',async()=>{
 const env=environment();assert.equal(await env.EmberHeroModel.ready,true);const data=env.EmberHeroModel.data;
 assert.equal(data.version,2);assert.equal(data.bones.length,20);
 for(const sex of ['male','female']){
  const model=data.models[sex];assert.equal(model.source.license,'CC0-1.0');assert.equal(model.source.commit,'a8bc2d54ff0ac92e78ff71431b1023eda42bf482');assert.match(model.source.sha256,/^[a-f0-9]{64}$/);
  let total=0;
  for(const name of Object.keys(model.parts)){
   const g=env.EmberHeroModel.kit(THREE).part(name,sex==='female'?'elin':'hero'),count=g.attributes.position.count;total+=count;
   for(const key of ['position','normal','uv','skinWeight'])assert.ok(Array.from(g.attributes[key].array).every(Number.isFinite),sex+'/'+name+'/'+key);
   const w=g.attributes.skinWeight,ix=g.attributes.skinIndex;
   for(let i=0;i<count;i++){assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-6);for(let j=0;j<4;j++)assert.ok(ix.array[i*4+j]>=0&&ix.array[i*4+j]<data.bones.length);}
   assert.ok(Array.from(g.index.array).every(i=>i<count));
  }
  assert.ok(total>11000&&total<18000,'bounded detailed source mesh');
 }
 assert.notDeepEqual(data.models.male.parts.skin.position,data.models.female.parts.skin.position);
});
test('real avatars and NPCs use anatomical surfaces on their existing bones without color leaks',async()=>{
 const env=environment(),a=avatar(env),copy=avatar(env),elin=env.EmberForestActors.createElin(THREE),bram=env.EmberVillageActors.create(THREE,'bram');
 a.rig.group.position.set(4,0,22);a.rig.animate(.1,true,0);
 await Promise.all([a.assets.ready,copy.assets.ready,elin.ready,bram.ready]);assert.equal(env.warnings.length,0);
 const skin=actor=>actor.assets.models.getObjectByName('classic_skin');
 assert.equal(skin(a).geometry.userData.anatomicalHero.role,'skin');assert.strictEqual(skin(a).geometry,skin(copy).geometry);assert.notStrictEqual(skin(a).geometry,skin(elin).geometry);assert.notStrictEqual(skin(a).material,skin(copy).material);
 const old=skin(copy).material.color.getHex();a.assets.setLook('classic',{skinTone:'deep'},'mage');assert.equal(skin(copy).material.color.getHex(),old);assert.equal(skin(a).material.color.getHexString(),'81513e');
 for(const actor of [a,elin,bram]){let vertices=0;const bones=[];(actor.rig?.group||actor.group).traverse(o=>{if(o.isBone)bones.push(o);});actor.assets.models.traverse(m=>{if(!m.isSkinnedMesh)return;assert.ok(m.skeleton.bones.every(b=>bones.includes(b)));assert.deepEqual(Array.from(m.skeleton.bones,b=>b.name),Array.from(env.EmberHeroModel.data.bones),'mesh indices use the exact game bone order');vertices+=m.geometry.attributes.position.count;});assert.ok(vertices<80000);}
 a.rig.group.updateMatrixWorld(true);skin(a).skeleton.update();const world=skin(a).getVertexPosition(0,new THREE.Vector3()).applyMatrix4(skin(a).matrixWorld);assert.ok(Math.abs(world.x-4)<1&&Math.abs(world.z-22)<1,'loading after translation keeps the new skin on the player');
 assert.strictEqual(a.rig.blade.parent,a.rig.joints.weapon_r);assert.equal(bram.assets.models.getObjectByName('classic_metal').visible,false);
 const sleeve=a.assets.models.getObjectByName('classic_fabric');a.rig.group.updateMatrixWorld(true);sleeve.skeleton.update();const before=[];
 for(let i=0;i<sleeve.geometry.attributes.position.count;i++)before.push(sleeve.getVertexPosition(i,new THREE.Vector3()));
 a.rig.joints.lower_arm_l.rotation.x-=.8;a.rig.group.updateMatrixWorld(true);sleeve.skeleton.update();assert.ok(before.some((p,i)=>p.distanceTo(sleeve.getVertexPosition(i,new THREE.Vector3()))>.05),'new sleeves deform with the actual elbow');
});
test('anatomical clothing preserves ground clearance during the existing roll',async()=>{
 const env=environment(),a=avatar(env);await a.assets.ready;
 for(const bodyType of ['male','female'])for(const id of ['classic','flame_guardian']){
  a.assets.setLook(id,{bodyType},'guardian');
  for(const phase of [.05,.2,.4,.6,.8,.95]){
   a.rig.animate(phase,true,0,{roll:phase});a.rig.group.updateMatrixWorld(true);let min=Infinity;
   a.assets.models.getObjectByName('GLB_'+id).traverse(m=>{if(!m.isSkinnedMesh||/cape/.test(m.name))return;m.skeleton.update();const p=new THREE.Vector3();for(let i=0;i<m.geometry.attributes.position.count;i++){m.getVertexPosition(i,p);p.applyMatrix4(m.matrixWorld);min=Math.min(min,p.y);}});
   assert.ok(min>=-.11,`${id}/${bodyType} roll ${phase}: ${min}`);assert.ok(min<.8);
  }
 }
});
test('equipped chest follows the new weighted jacket and retains slots, stats and unequip',async()=>{
 const env=environment(),a=avatar(env),equipment=env.EmberEquipment.attach(THREE,a.rig),state={armorOwned:['wanderer_chest','wanderer_boots'],armorEquipped:{chest:'wanderer_chest',feet:'wanderer_boots'}};
 equipment.sync(state);await a.assets.ready;await env.EmberHeroModel.ready;await Promise.resolve();
 const jacket=env.EmberHeroModel.kit(THREE).part('jacket'),meshes=equipment.groups.wanderer_chest.userData.meshes;
 assert.equal(meshes.length,2);assert.ok(meshes.every(m=>m.isSkinnedMesh&&m.visible));assert.equal(meshes[0].geometry.attributes.position.count,jacket.attributes.position.count);
 const p=meshes[0].geometry.attributes.position,base=jacket.attributes.position;
 for(let i=0;i<p.count;i++)assert.ok(Math.abs(new THREE.Vector3().fromBufferAttribute(p,i).distanceTo(new THREE.Vector3().fromBufferAttribute(base,i))-.035)<1e-5,'physical layer separation');
 assert.equal(env.EmberEquipment.bonuses(state).hp,15);env.EmberEquipment.equip(state,'wanderer_chest');equipment.sync(state);assert.ok(meshes.every(m=>!m.visible));assert.equal(env.EmberEquipment.bonuses(state).hp,5);
});
test('browsers without gzip stream support keep the previous playable weighted model',async()=>{
 const env=environment(false),a=avatar(env);assert.equal(await env.EmberHeroModel.ready,false);assert.equal(await a.assets.ready,true);assert.equal(a.assets.status,'ready');assert.equal(a.assets.models.getObjectByName('classic_skin').geometry.userData.anatomicalHero,undefined);assert.equal(env.warnings.length,0);
});
test('male and female faces differ in jaw silhouette and all six NPCs have individual sculptures',async()=>{
 const env=environment();await env.EmberHeroModel.ready;const kit=env.EmberHeroModel.kit(THREE),data=env.EmberHeroModel.data;
 function jawWidth(g,sex){const eyeY=env.EmberFaces.landmarks(data.models[sex]).eyeY,p=g.attributes.position;let width=0;for(let i=0;i<p.count;i++)if(p.getY(i)>eyeY-.19&&p.getY(i)<eyeY-.10&&p.getZ(i)>.09)width=Math.max(width,Math.abs(p.getX(i))*2);return width;}
 const male=kit.part('skin','hero','male'),female=kit.part('skin','hero','female');assert.ok(jawWidth(male,'male')>jawWidth(female,'female')*1.15,'the silhouette difference remains without hair, color or accessories');
 const signatures=new Set();
 for(const id of ['elin','mira','lyra','bram','tovin','rowan']){
  const g=kit.part('skin',id,'female'),sex=['elin','mira','lyra'].includes(id)?'female':'male';assert.equal(g.userData.faceProfile.id,id);assert.equal(g.userData.faceProfile.bodyType,sex,'player choice cannot change a named NPC');signatures.add(JSON.stringify(Array.from(g.attributes.position.array)));
  assert.ok(Array.from(g.attributes.normal.array).every(Number.isFinite));assert.strictEqual(g,kit.part('skin',id));
 }
 assert.equal(signatures.size,6);assert.notStrictEqual(kit.part('skin','elin'),kit.part('skin','mira'));assert.strictEqual(kit.part('fabric','elin'),kit.part('fabric','mira'),'shared body clothing is retained');
});
test('changing body choice swaps cached surfaces and fitted armor without replacing bones or stats',async()=>{
 const env=environment(),a=avatar(env),copy=avatar(env),equipment=env.EmberEquipment.attach(THREE,a.rig),state={appearance:{bodyType:'male'},armorOwned:['wanderer_chest','wanderer_boots'],armorEquipped:{chest:'wanderer_chest',feet:'wanderer_boots'}};
 await Promise.all([a.assets.ready,copy.assets.ready]);equipment.sync(state);const original=a.assets.models.getObjectByName('classic_skin').geometry,bones=Object.values(a.rig.joints);
 for(const sex of ['female','male','female']){
  state.appearance.bodyType=sex;a.assets.setLook('flame_guardian',{bodyType:sex},'mage');equipment.sync(state);
  for(const name of ['classic_skin','flame_skin']){const mesh=a.assets.models.getObjectByName(name);assert.equal(mesh.geometry.userData.faceProfile.bodyType,sex);assert.ok(mesh.skeleton.bones.every(b=>bones.includes(b)));}
  assert.equal(equipment.groups.wanderer_chest.userData.meshes[0].geometry.userData.anatomicalHero.sex,sex);assert.equal(env.EmberEquipment.bonuses(state).hp,15);assert.strictEqual(copy.assets.models.getObjectByName('classic_skin').geometry,original);
 }
 a.assets.setLook('classic',{bodyType:'male'});assert.strictEqual(a.assets.models.getObjectByName('classic_skin').geometry,original);assert.strictEqual(a.rig.blade.parent,a.rig.joints.weapon_r);
});
