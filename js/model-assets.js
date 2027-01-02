/* Weighted GLB outfits with the optional CC0 anatomical mesh adapter.
 * Geometry is shared; materials and skeleton bindings belong to each avatar. */
(function(root){
'use strict';
const cached=new Map();
function load(id){
 if(!cached.has(id))cached.set(id,new Promise((resolve,reject)=>{
  try{
   if(!root.EmberGLTFLoader||!root.EmberCharacterData?.[id])throw new Error('Character asset unavailable: '+id);
   const bytes=root.atob(root.EmberCharacterData[id]);
   const buffer=new Uint8Array(bytes.length);for(let i=0;i<bytes.length;i++)buffer[i]=bytes.charCodeAt(i);
   new root.EmberGLTFLoader().parse(buffer.buffer,'',resolve,reject);
  }catch(error){reject(error);}
 }));
 return cached.get(id);
}
function attach(T,rig,flame,appearance){
 const models=new T.Group();models.name='EmberwildGLBModels';rig.group.add(models);
 const variants=new Map(),bindings=[];let choice={id:'classic',look:{},classId:'guardian'},status='loading',failure=null;
 const fallback=[...(flame?.baseMeshes||[]),...(flame?.costumeMeshes||[])];
 const existing=new Map(Object.values(rig.joints).map(b=>[b.name,b]));
 const heroBody=!rig.group.userData.npc&&root.EmberMalePortrait&&root.EmberHeroBody;
 let syncBody;
 function bindMaterial(binding){
  if(binding.mesh.geometry.userData.heroBody){
   binding.costumeMaterial??=heroBody.kit(T).material(binding.mesh.geometry.userData.anatomicalHero.role);
   binding.mesh.material=binding.costumeMaterial;
   return;
  }
  if(binding.mesh.geometry.userData.malePortrait){
   binding.portraitMaterial??=root.EmberMalePortrait.kit(T).material(binding.originalMaterial);
   binding.mesh.material=binding.portraitMaterial;
  }else binding.mesh.material=binding.originalMaterial;
 }
 function apply(){
  if(status!=='ready')return;
  // These lists were captured before armor, hair, the bow and other rewards exist.
  for(const mesh of fallback)mesh.visible=false;
  for(const eye of appearance?.classicEyes||[])eye.visible=false;
  const A=root.EmberAppearance,look=choice.look||{};
  const bodyType=root.EmberFaces?.bodyType(rig.group.userData.npc||'hero',look.bodyType)||'male';
  for(const binding of bindings)if(binding.bodyType!==bodyType){
   const polish=root.EmberCharacterArt,legacy=polish?polish.kit(T).geometry(binding.source,binding.profile,bodyType):binding.source.geometry;
   binding.mesh.geometry=root.EmberHeroModel?.available?root.EmberHeroModel.kit(T).geometry(binding.source,legacy,binding.profile,bodyType):legacy;
   bindMaterial(binding);binding.bodyType=bodyType;
  }
  rig.group.userData.bodyType=bodyType;
  if(root.EmberHeroModel?.available&&!rig.group.userData.npc)root.EmberMalePortrait?.kit(T).hairstyle(appearance,look);
  for(const [id,variant] of variants){
   variant.visible=id===choice.id;
   variant.traverse(mesh=>{
    if(!mesh.isSkinnedMesh)return;
    if(mesh.name.includes('default_hair'))mesh.visible=false;
    const material=mesh.material;
    if(mesh.geometry.userData.heroBody){
     heroBody.kit(T).tint(material,id==='flame_guardian',choice.classId);
     return;
    }
    if(material.name==='skin')material.color.set(A.skinColors[look.skinTone]||A.skinColors.warm);
    if(material.name==='lip')material.color.set(A.skinColors[look.skinTone]||A.skinColors.warm).lerp(new T.Color('#824d46'),.55);
    if(material.name==='iris')material.color.set(A.eyeColors[look.eyeColor]||A.eyeColors.green);
    if(material.name==='hair')material.color.set(A.hairColors[look.hairColor]||A.hairColors.auburn);
    if(id==='classic'&&material.name==='leather')material.color.set(choice.classId==='mage'?'#4c3f63':'#6f4c37');
    if(id==='classic'&&material.name==='metal')material.color.set(choice.classId==='mage'?'#777592':'#496575');
    if(id==='classic'&&material.name==='fabric')material.color.set(choice.classId==='mage'?'#65558c':choice.classId==='ranger'?'#637e64':'#46697a');
    if(id==='classic'&&material.name==='cape')material.color.set(choice.classId==='mage'?'#423768':choice.classId==='ranger'?'#3d6655':'#2e6171');
   });
  }
  if(heroBody&&root.EmberHeroModel?.available){
   if(bodyType==='male')syncBody??=heroBody.kit(T).attach(models);
   syncBody?.(bodyType==='male',choice.classId);
  }
  rig.group.userData.characterAsset={status:'ready',skin:choice.id,format:'glTF 2.0',weighted:true};
 }
 function setLook(id,look,classId='guardian'){
  choice={id:id==='flame_guardian'?'flame_guardian':'classic',look:look||{},classId};apply();
 }
 const ready=Promise.all(['classic','flame_guardian'].map(load)).then(async results=>{
  await root.EmberHeroModel?.ready;
  // Prepare both variants before hiding any fallback geometry.
  results.forEach((result,index)=>{
   const id=index===0?'classic':'flame_guardian',variant=new T.Group();variant.name='GLB_'+id;
   const skeletons=new Map();
   result.scene.traverse(source=>{
    if(!source.isSkinnedMesh)return;
    const bones=source.skeleton.bones.map(b=>{
     const bone=existing.get(b.name);if(!bone)throw new Error('Unknown character joint: '+b.name);return bone;
    });
    if(!skeletons.has(source.skeleton))skeletons.set(source.skeleton,new T.Skeleton(bones,source.skeleton.boneInverses.map(m=>m.clone())));
    const skeleton=skeletons.get(source.skeleton);
    const profile=rig.group.userData.npc||'hero',polish=root.EmberCharacterArt;
    const bodyType=root.EmberFaces?.bodyType(profile,choice.look.bodyType)||'male';
    let geometry=polish?polish.kit(T).geometry(source,profile,bodyType):source.geometry;
    const anatomical=!!root.EmberHeroModel?.available;
    if(anatomical)geometry=root.EmberHeroModel.kit(T).geometry(source,geometry,profile,bodyType);
    const mesh=new T.SkinnedMesh(geometry,source.material.clone());
    polish?.finishMaterial(mesh.material);
    if(anatomical)root.EmberHeroModel.kit(T).material(mesh.material);
    if(profile!=='hero'&&id==='classic'&&mesh.material.name==='metal')mesh.visible=false;
    mesh.name=source.name;mesh.castShadow=true;mesh.frustumCulled=false;
    const binding={mesh,source,profile,bodyType,originalMaterial:mesh.material};
    bindMaterial(binding);bindings.push(binding);
    mesh.bind(skeleton,new T.Matrix4());variant.add(mesh);
   });
   if(!variant.children.length)throw new Error('Character has no skinned geometry: '+id);
   variants.set(id,variant);models.add(variant);
  });
  if(root.EmberHeroModel?.available)root.EmberHeroModel.kit(T).appearance(appearance,rig);
  status='ready';apply();return true;
 }).catch(error=>{
  status='fallback';failure=error;models.visible=false;
  rig.group.userData.characterAsset={status:'fallback'};
  console.warn('Emberwild: using procedural character fallback.',error);return false;
 });
 function animate(time,options={}){
  if(status!=='ready')return;
  const moving=options.moving?(options.running?1:.6):.08;
  rig.joints.back.rotation.x=.035+Math.sin(time*2.8)*(.02+moving*.08);
  rig.joints.back.rotation.z=Math.sin(time*1.9)*(.008+moving*.018);
 }
 rig.group.userData.characterAsset={status};
 return {ready,setLook,animate,models,get status(){return status;},get error(){return failure;}};
}
root.EmberModelAssets={attach};
})(typeof window==='undefined'?globalThis:window);
