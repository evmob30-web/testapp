/* Emberwild character customization. Original hair attachments and GLB preview.
 * Works on the shared Three.js Bone rig for both player and preview.
 */
(function(root){
'use strict';
const hairColors={auburn:'#b94d29',chestnut:'#69412d',blonde:'#deb96b',black:'#252329',silver:'#d4d6d6'};
const skinColors={fair:'#f3c9ad',warm:'#e4ac84',tan:'#b77a56',deep:'#81513e'};
const eyeColors={green:'#4d9975',blue:'#6eadda',hazel:'#9c804a',violet:'#a38bc7'};
const styles=['short','long','braid'];
function material(T,color){return new T.MeshStandardMaterial({color,roughness:.83,metalness:0,flatShading:false});}
function ellipsoid(T,parent,name,x,y,z,sx,sy,sz,mat){
 const mesh=new T.Mesh(new T.SphereGeometry(1,16,10),mat);
 mesh.name=name;mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.castShadow=true;parent.add(mesh);return mesh;
}
function strand(T,parent,name,points,r,mat){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 const mesh=new T.Mesh(new T.TubeGeometry(curve,12,r,7,false),mat);
 mesh.name=name;mesh.castShadow=true;parent.add(mesh);return mesh;
}
function attach(T,rig,flame){
 const head=rig.joints.head, hairMaterial=material(T,hairColors.auburn);
 hairMaterial.vertexColors=!!root.EmberHeroArt;
 const eyesMaterial=material(T,eyeColors.green);
 const groups={};
 if(root.EmberHeroArt){const art=root.EmberHeroArt.create(T);for(const style of styles){const g=art.hair(style,hairMaterial);head.add(g);groups[style]=g;}}else{
for(const style of styles){const g=new T.Group();g.name='appearance_hair_'+style;head.add(g);groups[style]=g;}
 // All hair shapes are relative to the same head bone used in the game.
 ellipsoid(T,groups.short,'short_cap',0,.40,-.06,.36,.22,.34,hairMaterial);
 for(const side of [-1,1]){
  strand(T,groups.short,'short_side_'+side,[[side*.28,.39,.06],[side*.31,.23,.07],[side*.27,.08,.11]],.08,hairMaterial);
 }
 ellipsoid(T,groups.long,'long_cap',0,.42,-.07,.36,.22,.35,hairMaterial);
 for(const side of [-1,1]){
  strand(T,groups.long,'long_side_'+side,[[side*.24,.42,-.12],[side*.36,.08,-.16],[side*.36,-.29,-.17]],.12,hairMaterial);
  strand(T,groups.long,'long_back_'+side,[[side*.15,.37,-.30],[side*.21,.03,-.38],[side*.17,-.41,-.30]],.13,hairMaterial);
 }
 ellipsoid(T,groups.braid,'braid_cap',0,.42,-.06,.36,.22,.35,hairMaterial);
 strand(T,groups.braid,'braid_sweep',[[-.25,.48,.21],[-.09,.46,.32],[.13,.34,.31]],.10,hairMaterial);
 for(let i=0;i<6;i++){
   const y=.16-i*.115;
   ellipsoid(T,groups.braid,'braid_link_'+i,.04*Math.sin(i),y,-.42,.13,.10,.12,hairMaterial);
 }
 for(let i=0;i<4;i++){
   const x=(i-1.5)*.15;
   strand(T,groups.long,'long_fringe_'+i,[[x,.49,.17],[x+.025,.35,.28],[x+.038,.25,.28]],.046,hairMaterial);
   strand(T,groups.braid,'braid_fringe_'+i,[[x,.49,.17],[x+.015,.36,.29],[x+.04,.26,.27]],.041,hairMaterial);
 }
 }
 // Classic model had no eyes. The Flame Guardian already has its own eyes.
 const classicEyes=[];
 for(const side of [-1,1])classicEyes.push(ellipsoid(T,head,'appearance_eye_'+side,side*.13,.18,.355,.05,.044,.024,eyesMaterial));
 const oldHair=rig.joints.head.getObjectByName('hair');
 const flameHair=flame?flame.costumeMeshes.filter(m=>/^flame_(hair_crown|side_lock_|fringe_|long_hair_|brow_)/.test(m.name)):[];
 const flameSkin=flame?flame.costumeMeshes.filter(m=>/^flame_(face|nose)$/.test(m.name)):[];
 const flameEyes=flame?flame.costumeMeshes.filter(m=>/^flame_eye_/.test(m.name)):[];
 const baseFace=rig.joints.head.getObjectByName('face');
 let chosen='classic';
 function apply(skinId,appearance){
  const config=appearance||{};
  const hairstyle=styles.includes(config.hairStyle)?config.hairStyle:'short';
  const color=hairColors[config.hairColor]||hairColors.auburn;
  const flesh=skinColors[config.skinTone]||skinColors.warm;
  const irises=eyeColors[config.eyeColor]||eyeColors.green;
  chosen=skinId;
  hairMaterial.color.set(color);eyesMaterial.color.set(irises);
  if(baseFace)baseFace.material.color.set(flesh);
  for(const m of flameSkin)m.material.color.set(flesh);
  for(const m of flameEyes)m.material.color.set(irises);
  if(oldHair)oldHair.visible=false;
  for(const m of flameHair)m.visible=false;
  for(const [key,group] of Object.entries(groups))group.visible=key===hairstyle;
  for(const eye of classicEyes)eye.visible=skinId!=='flame_guardian';
 }
 function animate(time){for(const group of Object.values(groups))if(group.visible&&!group.userData.fittedHair){group.rotation.z=.012*Math.sin(time*2.1);group.rotation.x=.018*Math.sin(time*1.8);}}
 return {apply,animate,groups,classicEyes,flameHair};
}
function createPreview(T,canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(root.devicePixelRatio||1,1.5));
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
 renderer.setSize(320,400,false);
 renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene();scene.background=new T.Color('#162b31');
 const camera=new T.PerspectiveCamera(37,320/400,.1,40);
 camera.position.set(2.6,2.7,5.3);camera.lookAt(0,1.45,0);
 const ambient=new T.HemisphereLight('#fff0d6','#294036',2.6);scene.add(ambient);
 const light=new T.DirectionalLight('#ffd6a2',3);light.position.set(-3,7,5);scene.add(light);
 const rim=new T.DirectionalLight('#77bad1',2.6);rim.position.set(3,4,-3);scene.add(rim);
 const fill=new T.DirectionalLight('#bfcbc5',.8);fill.position.set(4,1,4);scene.add(fill);
 const floor=new T.Mesh(new T.CylinderGeometry(.93,.99,.09,48),new T.MeshStandardMaterial({color:'#293e43',roughness:.85}));floor.position.y=-.046;scene.add(floor);
 const ring=new T.Mesh(new T.TorusGeometry(.89,.009,4,64),new T.MeshBasicMaterial({color:'#b69862'}));ring.rotation.x=-Math.PI/2;ring.position.y=.003;scene.add(ring);
 const rig=root.EmberCharacterRig.create(T);
 const flame=root.EmberFlameGuardian.decorate(T,rig);
 const look=attach(T,rig,flame);
 const equipment=root.EmberEquipment?.attach(T,rig);
 const starter={armorEquipped:{}};
 if(equipment)for(const id of root.EmberEquipment.freeStarter)
  starter.armorEquipped[root.EmberEquipment.items[id].slot]=id;
 const assets=root.EmberModelAssets?.attach(T,rig,flame,look);
 const mageView=root.EmberMage?.attach(T,rig),bowView=root.EmberArchery?.attach(T,rig);scene.add(rig.group);
 let previewWeapon='sword';
 assets?.ready.then(()=>{canvas.dataset.characterModel=assets.status;});
 let angle=.24,portrait=false,male=true,walking=false;
 // A soft contact shadow under each foot shows the transfer of weight
 // without adding a shadow map or another light to the editor.
 const stamp=document.createElement('canvas');stamp.width=stamp.height=64;
 const ctx=stamp.getContext('2d'),shadow=ctx.createRadialGradient(32,32,1,32,32,32);
 shadow.addColorStop(0,'#000000');shadow.addColorStop(.4,'#000000a0');shadow.addColorStop(1,'#00000000');
 ctx.fillStyle=shadow;ctx.fillRect(0,0,64,64);
 const shadowMap=new T.CanvasTexture(stamp),footPosition=new T.Vector3();
 const contacts=[rig.joints.foot_l,rig.joints.foot_r].map(foot=>{
  const mesh=new T.Mesh(new T.PlaneGeometry(.61,.79),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}));
  mesh.rotation.x=-Math.PI/2;mesh.position.y=.008;rig.group.add(mesh);
  return {foot,mesh};
 });
 function frame(){
  const close=portrait&&male;
  const figure=male&&!portrait;
  floor.position.y=male?-.046:-.151;ring.position.y=male?.003:-.102;
  camera.fov=close?24.6:walking&&!portrait?41:37;camera.updateProjectionMatrix();
  camera.position.set(...(close?[.60,2.68,1.64]:portrait?[.55,2.72,1.35]:[2.3,1.9,5.07]));
  if(close)camera.lookAt(.044*Math.sin(angle),2.665,.044*Math.cos(angle));
  else camera.lookAt(0,portrait?2.66:walking?1.378:1.45,0);
  ambient.color.set(close?'#e4e6ff':'#fff0d6');ambient.groundColor.set(close?'#755966':'#294036');ambient.intensity=close?1.13:2.6;
  light.color.set(close?'#fff1ef':'#ffd6a2');light.position.set(...(close?[7,3.8,2.6]:[-3,7,5]));light.intensity=close?2.53:3;
  rim.color.set(close?'#becff5':'#77bad1');rim.position.set(...(close?[-2,4,-4]:[3,4,-3]));rim.intensity=close?2.05:2.6;
  fill.color.set(close?'#d9e3ff':'#bfcbc5');fill.position.set(...(close?[-4,1,3]:[4,1,4]));fill.intensity=close?.49:.8;
  if(figure){
   ambient.color.set('#e5ecff');ambient.groundColor.set('#86686d');ambient.intensity=1.48;
   light.color.set('#fff0dd');light.position.set(-4,5.4,4.2);light.intensity=2.86;
   rim.color.set('#91b9eb');rim.position.set(3.2,3,-4);rim.intensity=2.72;
   fill.color.set('#e4ecff');fill.intensity=.53;
  }
 }
 function select(skinId,appearance,classId='guardian',state){
  equipment?.sync({...(state||starter),appearance});
  male=appearance?.bodyType!=='female';frame();
  const isFlame=skinId==='flame_guardian';
  flame.setVisible(isFlame);
  rig.setSkin(isFlame?'flame_guardian':classId);
  look.apply(skinId,appearance);
  assets?.setLook(skinId,appearance,classId);
  mageView?.setClass(classId);mageView?.setWeapon(classId==='mage'?'staff':'sword');
  previewWeapon=classId==='mage'?'staff':classId==='ranger'?'bow':'sword';rig.group.userData.weapon=previewWeapon;
  rig.blade.visible=rig.guard.visible=previewWeapon==='sword';if(bowView)bowView.bow.visible=previewWeapon==='bow';
 }
 function rotate(delta){angle+=delta;if(portrait&&male)frame();}
 function setPortrait(enabled){portrait=enabled;if(enabled)rig.resetMotion();frame();}
 function setWalking(enabled){walking=enabled;frame();}
 function update(time){
  rig.group.rotation.y=angle;
  const moving=walking&&!portrait;
  rig.animate(time,moving,0,{weapon:previewWeapon});
  flame.animate(time,{moving});
  look.animate(time);
  assets?.animate(time,{moving});mageView?.update(1/60,time,moving);bowView?.update(0,1/60);
  for(const {foot,mesh} of contacts){
   rig.group.worldToLocal(foot.getWorldPosition(footPosition));
   mesh.position.set(footPosition.x,floor.position.y+.052,footPosition.z+.06);
   mesh.material.opacity=.82*Math.max(0,1-(footPosition.y+.02)*2.8);
  }
  renderer.render(scene,camera);
 }
 return {select,rotate,setPortrait,setWalking,update,renderer,rig,assets,equipment,mageView,bowView};
}
root.EmberAppearance={attach,createPreview,hairColors,skinColors,eyeColors,styles};
})(typeof window==='undefined'?globalThis:window);
