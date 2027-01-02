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
 for(const name of ['js/hero-art.js','js/character-rig.js','js/flame-guardian.js','js/appearance.js','vendor/GLTFLoader.js','js/character-assets-data.js','js/character-art.js','js/hero-model-data.js','js/hero-material-data.js','js/face-profiles.js','js/procedural-textures.js','js/male-portrait.js','js/hero-body.js','js/hero-model.js','js/model-assets.js','js/equipment.js','js/forest-actors.js','js/village-actors.js'])vm.runInContext(fs.readFileSync(path.join(ROOT,name),'utf8'),env,{filename:name});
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
 assert.strictEqual(skin(a).material.map,skin(elin).material.map);
 assert.strictEqual(skin(a).material.roughnessMap,skin(bram).material.roughnessMap);
 assert.equal(a.rig.blade.material.map.name,'Emberwild/blade/colour');
 assert.equal(a.rig.blade.geometry.attributes.uv.count,a.rig.blade.geometry.attributes.position.count);
 assert.equal(a.rig.guard.material.map.name,'Emberwild/gold/colour');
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
test('female equipped chest follows the weighted jacket and retains slots, stats and unequip',async()=>{
 const env=environment(),a=avatar(env),equipment=env.EmberEquipment.attach(THREE,a.rig),state={appearance:{bodyType:'female'},armorOwned:['wanderer_chest','wanderer_boots'],armorEquipped:{chest:'wanderer_chest',feet:'wanderer_boots'}};
 a.assets.setLook('classic',state.appearance);equipment.sync(state);await a.assets.ready;await env.EmberHeroModel.ready;await Promise.resolve();
 const jacket=env.EmberHeroModel.kit(THREE).part('jacket','hero','female'),meshes=equipment.groups.wanderer_chest.userData.meshes;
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

test('male player has a continuous cornea, finite head weights and matching brows on both outfits',async()=>{
 const env=environment(),hero=avatar(env);
 assert.equal(await hero.assets.ready,true);
 const get=(role,id='classic')=>hero.assets.models.getObjectByName(id+'_'+role).geometry;
 const source=env.EmberHeroModel.kit(THREE).part('skin');
 const skin=get('skin'),vertexCount=skin.attributes.position.count;
 assert.ok(vertexCount>source.attributes.position.count*3&&vertexCount<18000);
 for(const role of ['skin','hair','eye_white','iris','pupil']){
  const g=get(role);
  assert.strictEqual(g,get(role,'flame'));
  assert.equal(g.userData.faceProfile.revision,2);
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),role);
  const {skinWeight:w,skinIndex:index,position:p}=g.attributes;
  assert.ok(g.index.array.every(v=>v<p.count));
  assert.ok(index.array.every(v=>v<env.EmberHeroModel.data.bones.length));
  for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-6);
 }
 const coord=(g,i)=>new THREE.Vector3().fromBufferAttribute(g.attributes.position,i).toArray().join('/');
 // Ignore vertex order and check that all boundary vertices are coincident.
 const coordinates=g=>new Set(Array.from({length:g.attributes.position.count},(_,i)=>coord(g,i)));
 const iris=coordinates(get('iris')),pupil=coordinates(get('pupil')),white=coordinates(get('eye_white'));
 for(const surface of [pupil,white])assert.equal([...surface].filter(p=>iris.has(p)).length,128);
 const brow=get('hair'),v=i=>new THREE.Vector3().fromBufferAttribute(brow.attributes.position,i);
 for(const side of [-1,1]){
  const area=new THREE.Vector3();
  for(let i=0;i<brow.index.count;i+=3){
   const [a,b,c]=[0,1,2].map(j=>v(brow.index.getX(i+j)));
   if(side*a.x>0)area.add(b.sub(a).cross(c.sub(a)));
  }
  assert.ok(area.z>0,'both brow patches face the viewer');
 }
});

test('male hairstyles keep one batch per style and release the original appearance when switching back',async()=>{
 const env=environment(),a=avatar(env),b=avatar(env);
 await Promise.all([a.assets.ready,b.assets.ready]);
 const skin=actor=>actor.assets.models.getObjectByName('classic_skin');
 const apply=(bodyType,hairStyle)=>{
  const appearance={bodyType,hairStyle,hairColor:'chestnut',skinTone:'fair',eyeColor:'blue'};
  a.look.apply('classic',appearance);a.assets.setLook('classic',appearance,'ranger');a.look.animate(1);
 };
 const maleSkin=skin(a).material,short=a.look.groups.short.children[0].geometry;
 assert.strictEqual(short,b.look.groups.short.children[0].geometry);
 assert.notStrictEqual(a.look.fittedMaterial,b.look.fittedMaterial);
 const original=env.EmberHeroModel.kit(THREE).part('skin');
 assert.notStrictEqual(skin(a).geometry,original);
 for(const style of ['long','braid','short']){
  apply('male',style);
  const group=a.look.groups[style],mesh=group.children[0];
  assert.ok(group.visible&&group.userData.fittedHair);assert.equal(group.children.length,1);
  assert.equal(group.parent,a.rig.joints.head);assert.equal(group.rotation.x,0);
  assert.equal(Object.values(a.look.groups).filter(g=>g.visible).length,1);
  assert.equal(mesh.material.color.getHexString(),'69412d');
  assert.equal(mesh.geometry.index.array.every(i=>i<mesh.geometry.attributes.position.count),true);
  assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  if(style!=='short')assert.ok(mesh.geometry.boundingBox.min.y<short.boundingBox.min.y-.14);
  const fitted=mesh.geometry;
  apply('female',style);
  assert.notStrictEqual(mesh.geometry,fitted);assert.equal(group.userData.fittedHair,undefined);
  assert.equal(skin(a).geometry.userData.faceProfile.revision,1);
  assert.notStrictEqual(skin(a).material,maleSkin);
  assert.strictEqual(skin(a).material.map,maleSkin.map);
  assert.ok(skin(a).material.roughness>maleSkin.roughness);
  assert.equal(skin(b).geometry.userData.faceProfile.revision,2);
  apply('male',style);assert.strictEqual(mesh.geometry,fitted);assert.strictEqual(skin(a).material,maleSkin);
  assert.strictEqual(skin(a).geometry,skin(b).geometry);
 }
 assert.equal(b.look.groups.short.children[0].material.color.getHexString(),'b94d29');
});

test('male body, costume and equipped layers share the actor rig and change together',async()=>{
 const env=environment(),a=avatar(env),e=env.EmberEquipment.attach(THREE,a.rig);
 const state={appearance:{bodyType:'male',skinTone:'deep'},armorOwned:['wanderer_chest','wanderer_boots'],armorEquipped:{chest:'wanderer_chest',feet:'wanderer_boots'}};
 e.sync(state);a.assets.setLook('flame_guardian',state.appearance,'mage');await a.assets.ready;
 const get=name=>a.assets.models.getObjectByName(name);
 assert.ok(get('hero_physique').visible);
 assert.equal(get('hero_skin').material.color.getHexString(),'81513e');
 assert.strictEqual(get('hero_skin').skeleton,get('classic_skin').skeleton);
 assert.strictEqual(get('hero_skin').material.map,get('classic_skin').material.map);
 assert.strictEqual(get('classic_cape').material.bumpMap,get('flame_crimson').material.roughnessMap);
 const plates=get('classic_metal').material,surface=plates.bumpMap,version=surface.version;
 assert.equal(surface.name,'Emberwild/metal/surface');
 for(let i=1;i<=30;i++)a.rig.animate(i/60,true,0,{dt:1/60});
 assert.strictEqual(plates.bumpMap,surface);
 assert.equal(surface.version,version,'walking does not reupload the material');
 assert.ok(get('hero_skin').geometry.attributes.position.count>10000);
 assert.strictEqual(get('classic_cape').geometry,get('flame_crimson').geometry);
 assert.ok(get('flame_crimson').geometry.index.count>100);
 assert.ok(a.rig.group.userData.fittedCollar);
 const harness=e.groups.wanderer_chest.userData.meshes;
 const boots=e.groups.wanderer_boots.userData.meshes;
 assert.ok(harness.length>=3&&boots.length>=2);
 for(const m of [...harness,...boots])assert.ok(m.visible&&m.isSkinnedMesh);
 const seen=new Set(),bones=env.EmberHeroModel.data.bones.length;
 a.rig.group.traverse(m=>{
  if(!m.geometry?.userData.heroBody||seen.has(m.geometry))return;
  seen.add(m.geometry);
  const g=m.geometry,{skinIndex:ix,skinWeight:w,position:p}=g.attributes;
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),m.name);
  assert.ok(g.index.array.every(i=>i<p.count)&&ix.array.every(i=>i<bones));
  for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-6);
 });
 assert.ok(seen.size>20);
 assert.equal(env.EmberEquipment.bonuses(state).hp,15);
 env.EmberEquipment.equip(state,'wanderer_chest');e.sync(state);
 assert.ok(harness.every(m=>!m.visible));assert.ok(boots.every(m=>m.visible));
 assert.equal(env.EmberEquipment.bonuses(state).hp,5);
 state.appearance.bodyType='female';e.sync(state);a.assets.setLook('classic',state.appearance,'ranger');
 assert.ok(!get('hero_physique').visible&&!a.rig.group.userData.fittedCollar);
 assert.ok(boots.every(m=>!m.visible));
 state.appearance.bodyType='male';env.EmberEquipment.equip(state,'wanderer_chest');e.sync(state);a.assets.setLook('classic',state.appearance,'ranger');
 assert.strictEqual(e.groups.wanderer_chest.userData.meshes,harness);
 assert.ok([...harness,...boots].every(m=>m.visible));
});

test('the walking sole actually touches the ground, including the equipped boots',async()=>{
 const env=environment(),a=avatar(env),e=env.EmberEquipment.attach(THREE,a.rig);
 e.sync({armorEquipped:{chest:'wanderer_chest',feet:'wanderer_boots'}});await a.assets.ready;
 const leather=a.assets.models.getObjectByName('classic_leather');
 const shoes=[leather,...e.groups.wanderer_boots.userData.meshes];
 const p=new THREE.Vector3(),dt=1/60;
 let samples=0;
 for(let i=0;i<=105;i++){
  a.rig.group.position.z+=5*dt;
  const motion=a.rig.animate(i*dt,i!==0,0,{dt,worldMotion:true});
  if(i<30||i%2!==0)continue;
  a.rig.group.updateMatrixWorld(true);
  let min=Infinity;
  for(const m of shoes){
   m.skeleton.update();
   for(let j=0;j<m.geometry.attributes.position.count;j++){
    m.getVertexPosition(j,p);p.applyMatrix4(m.matrixWorld);min=Math.min(min,p.y);
   }
  }
  assert.ok(min>-.009&&min<.04,'sole Y = '+min);
  if(motion.contacts.some(Boolean)){assert.ok(Math.abs(min)<.004);samples++;}
 }
 assert.ok(samples>=12);
});
