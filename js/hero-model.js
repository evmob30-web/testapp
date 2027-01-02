/* Anatomical humanoid meshes, adapted from a CC0 foundation and fitted to
 * Emberwild's existing bind pose. Everything is embedded; no runtime downloads. */
(function(root){
'use strict';
let data=null,atlas=null;const caches=new WeakMap();
const ready=(async()=>{
 if(!root.EmberHeroModelPacked||!root.DecompressionStream)return false;
 const encoded=root.atob(root.EmberHeroModelPacked),bytes=new Uint8Array(encoded.length);for(let i=0;i<bytes.length;i++)bytes[i]=encoded.charCodeAt(i);
 const stream=new root.Blob([bytes]).stream().pipeThrough(new root.DecompressionStream('gzip'));data=JSON.parse(await new root.Response(stream).text());
 if(data.version===2)data.parts=data.models?.male?.parts;
 if(![1,2].includes(data.version)||!data.parts?.skin||!data.parts.jacket)throw Error('Unsupported hero mesh');
 if(root.EmberHeroMaterialImage&&root.Image)atlas=await new Promise(resolve=>{const img=new root.Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=root.EmberHeroMaterialImage;});return true;
})().catch(error=>{data=null;root.console?.warn('Emberwild: using the existing character model.',error);return false;});
function kit(T){
 if(caches.has(T))return caches.get(T);const decoded=new Map(),combined=new WeakMap(),textures=new Map(),faceLandmarks=new Map(),armorTemplates=new Map();
 const faces=root.EmberFaces,facialParts=new Set(['skin','eye_white','iris','pupil','hair']);
 function part(name,profile='hero',bodyType='male'){
  const identity=faces?.resolve(profile,bodyType),sex=identity?.sex||(['elin','mira','lyra'].includes(profile)?'female':'male');
  const key=(facialParts.has(name)?identity?.key||sex:sex)+'/'+name;
  if(decoded.has(key))return decoded.get(key);const raw=(data?.models?.[sex]?.parts||data?.parts)?.[name];if(!raw)return null;const g=new T.BufferGeometry();
  for(const [key,size,factor]of [['position',3,100000],['normal',3,32767],['color',3,255],['uv',2,10000],['skinWeight',4,1000000]])g.setAttribute(key,new T.Float32BufferAttribute(raw[key].map(v=>v/factor),size));
  const w=g.attributes.skinWeight;for(let i=0;i<w.count;i++){const sum=w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i);if(sum>0)w.setXYZW(i,w.getX(i)/sum,w.getY(i)/sum,w.getZ(i)/sum,w.getW(i)/sum);}
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(raw.skinIndex,4));g.setIndex(raw.index);
  if(identity&&facialParts.has(name)){
   if(!faceLandmarks.has(sex))faceLandmarks.set(sex,faces.landmarks(data.models?.[sex]||data));
   const landmarks=faceLandmarks.get(sex),position=g.attributes.position,color=g.attributes.color;
   for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i),p=faces.sculpt(x,y,z,landmarks,identity,name);position.setXYZ(i,...p);
    if(name==='skin'){const tint=faces.tint(x,y,z,landmarks,identity);color.setXYZ(i,color.getX(i)*tint[0],color.getY(i)*tint[1],color.getZ(i)*tint[2]);}
   }
   g.computeVertexNormals();
   // Weld normal seams left by the source UV islands, without changing UVs.
   const normal=g.attributes.normal,seams=new Map();
   for(let i=0;i<position.count;i++){const key=[position.getX(i),position.getY(i),position.getZ(i)].map(v=>Math.round(v*100000)).join('/');if(!seams.has(key))seams.set(key,[]);seams.get(key).push(i);}
   for(const ids of seams.values())if(ids.length>1){const n=new T.Vector3();for(const i of ids)n.add(new T.Vector3().fromBufferAttribute(normal,i));n.normalize();for(const i of ids)normal.setXYZ(i,n.x,n.y,n.z);}
   g.userData.faceProfile={id:identity.id,bodyType:sex,revision:1};
  }
  g.computeBoundingBox();g.computeBoundingSphere();g.userData.anatomicalHero={version:1,part:name,sex};decoded.set(key,g);return g;
 }
 function geometry(source,legacy,profile='hero',bodyType='male'){
  const sex=faces?.bodyType(profile,bodyType)||(['elin','mira','lyra'].includes(profile)?'female':'male'),cacheKey=profile+'/'+sex;
  if(!data)return legacy;if(!combined.has(source.geometry))combined.set(source.geometry,new Map());const cache=combined.get(source.geometry);if(cache.has(cacheKey))return cache.get(cacheKey);
  const role=source.material.name,flame=source.name.startsWith('flame_'),bones=source.skeleton.bones;
  const pieces=[];
  const town=['bram','mira','tovin'].includes(profile),get=name=>part(name,profile,sex);
  if(root.EmberMalePortrait&&profile==='hero'&&sex==='male'&&facialParts.has(role)){
   const head=data.bones.indexOf('head');
   const result=root.EmberMalePortrait.kit(T).part(role,get('skin'),data.bindMatrices[head][13],head,data.bones.indexOf('neck'));
   result.userData.anatomicalHero={version:1,role,sex,source:'CC0 MakeHuman hm08; Emberwild retarget and clothing'};
   result.userData.characterArt={version:2,profile};
   result.userData.faceProfile={id:profile,bodyType:sex,revision:2};
   cache.set(cacheKey,result);return result;
  }
  if(root.EmberHeroBody&&root.EmberMalePortrait&&profile==='hero'&&sex==='male'){
   const costume=root.EmberHeroBody.kit(T).parts('costume');
   if(role==='crimson')return costume.cape;
   if(costume[role])return costume[role];
  }
  if(['skin','fabric','trousers','eye_white','iris','pupil','hair'].includes(role))pieces.push(get(role));
  if(role==='leather'){pieces.push(get('gloves'));if(!town){pieces.push(get('baldric'));if(!flame)pieces.push(get('jacket'));}}
  if(role==='metal'&&flame&&!town)pieces.push(get('jacket'));
  if(role==='gold'&&!town)pieces.push(get('gold'));
  if(role==='stitch'&&!town)pieces.push(get('stitch'),get('jacket_trim'));
  const retained=['leather','metal','gold','cape','crimson','glow','stitch'].includes(role);
  const names=['position','normal','color','uv','skinIndex','skinWeight'],arrays=Object.fromEntries(names.map(n=>[n,[]])),indices=[];
  const sizes={position:3,normal:3,color:3,uv:2,skinIndex:4,skinWeight:4},tiles={fabric:1,leather:2,metal:3,gold:4,cape:5,crimson:5,trousers:6};
  function append(g,keep=null,oldUV=false){
   if(!g)return;const mapping=new Map();
   const copy=i=>{if(mapping.has(i))return mapping.get(i);const next=arrays.position.length/3;mapping.set(i,next);for(const n of names){const a=g.attributes[n],size=sizes[n];for(let j=0;j<size;j++){let v=a?a.array[i*size+j]:n==='color'?1:0;if(n==='uv'&&oldUV&&tiles[role]!==undefined)v=(v*(j?2:4)-(j?Math.floor(tiles[role]/4):tiles[role]%4)-.008)/.984;arrays[n].push(v);}}return next;};
   for(let i=0;i<(g.index?g.index.count:g.attributes.position.count);i+=3){const ids=[0,1,2].map(j=>g.index?g.index.getX(i+j):i+j);if(keep&&!ids.every(keep))continue;for(const id of ids)indices.push(copy(id));}
  }
  if(retained){
   const g=legacy,ix=g.attributes.skinIndex,w=g.attributes.skinWeight;
   const keep=i=>{
    let largest=-1,bone='';for(let j=0;j<4;j++)if(w.array[i*4+j]>largest){largest=w.array[i*4+j];bone=bones[ix.array[i*4+j]]?.name||'';}
    if(['cape','crimson'].includes(role))return true;
    if(role==='leather')return /^(foot_|lower_leg_|lower_arm_)/.test(bone)||bone==='hips';
    if(role==='metal')return bone!=='chest'&&bone!=='head'&&bone!=='spine';
    if(role==='gold'||role==='glow'||role==='stitch')return bone!=='chest'&&bone!=='head';
    return false;
   };append(g,keep,true);
  }
  for(const p of pieces)append(p);
  // Drop the neckline and raised cape points below the extended jaw.
  if(root.EmberMalePortrait&&profile==='hero'&&sex==='male'&&['cape','fabric'].includes(role)){
   const p=arrays.position;
   for(let i=0;i<p.length;i+=3){
    if(role==='cape'&&p[i+2]>.14&&p[i+1]>2.39)p[i+1]=2.39+(p[i+1]-2.39)*.33;
    if(role==='fabric'&&p[i+1]>2.36){
     const blend=Math.max(0,Math.min(1,(.30-Math.abs(p[i]))/.16));
     p[i+1]-=(p[i+1]-2.36)*blend*.63;
    }
   }
  }
  const result=new T.BufferGeometry();for(const n of names)result.setAttribute(n,n==='skinIndex'?new T.Uint16BufferAttribute(arrays[n],4):new T.Float32BufferAttribute(arrays[n],sizes[n]));result.setIndex(indices);result.computeBoundingBox();result.computeBoundingSphere();result.userData.anatomicalHero={version:1,role,sex,source:'CC0 MakeHuman hm08; Emberwild retarget and clothing'};result.userData.characterArt={version:2,profile};if(faces&&facialParts.has(role))result.userData.faceProfile={id:profile,bodyType:sex,revision:1};cache.set(cacheKey,result);return result;
 }
 function texture(role,bump=false){
  const key=role+'/'+bump;if(textures.has(key))return textures.get(key);if(!root.document)return null;
  const canvas=root.document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d'),img=ctx?.createImageData?.(256,256);if(!img?.data)return null;
  if(atlas&&role!=='hair'){
   const quadrant=['fabric','cape','crimson','trousers'].includes(role)?[1,0]:role==='metal'?[0,1]:role==='gold'?[1,1]:[0,0];
   ctx.drawImage(atlas,quadrant[0]*atlas.width/2,quadrant[1]*atlas.height/2,atlas.width/2,atlas.height/2,0,0,256,256);
   const map=new T.CanvasTexture(canvas);map.colorSpace=bump?T.NoColorSpace:T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;textures.set(key,map);return map;
  }
  let seed=217;const random=()=>{seed=seed*16807%2147483647;return (seed-1)/2147483646;};
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const noise=random()-.5;let v;
   if(['fabric','cape','crimson','trousers'].includes(role))v=.87+noise*.028+((x%4<2)===(y%4<2)?.004:-.004)+.025*Math.sin(x*.027+y*.019);
   else if(role==='hair')v=.73+.11*Math.sin(x*.31+Math.sin(y*.025)*1.5)+noise*.04;
   else if(['gold','metal'].includes(role))v=.83+noise*.035+.04*Math.sin(y*.025+x*.011);
   else v=.77+noise*.075+.045*Math.sin(x*.061+Math.sin(y*.03))*Math.cos(y*.049);
   if(role==='leather'&&(x>12&&x<15||x>241&&x<244)&&y%15<8)v=.99;
   const p=(y*256+x)*4,c=Math.round(Math.max(0,Math.min(1,v))*255);img.data[p]=img.data[p+1]=img.data[p+2]=c;img.data[p+3]=255;
  }
  ctx.putImageData(img,0,0);const map=new T.CanvasTexture(canvas);map.colorSpace=bump?T.NoColorSpace:T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=2;textures.set(key,map);return map;
 }
 function material(m){
  const role=m.name;
  const detailed=root.EmberProceduralTextures?.apply(T,m,atlas);
  if(!detailed&&['leather','fabric','cape','crimson','trousers','metal','gold','hair'].includes(role)){
   m.map=texture(role);m.bumpMap=texture(role,true);m.bumpScale=['metal','gold'].includes(role)?.002:.003;
  }
  if(role==='skin'){m.roughness=detailed ? .98 : .88;m.metalness=0;}
  if(role==='leather'){if(!detailed)m.roughness=.83;m.metalness=.03;}
  if(['metal','gold'].includes(role)){if(!detailed)m.roughness=.40;m.metalness=.60;}
  if(['eye_white','iris'].includes(role)){m.roughness=.32;m.metalness=0;}
  m.needsUpdate=true;
 }
 function appearance(look,rig){
  if(rig?.blade&&rig.guard&&!rig.group.userData.npc){
   const weaponParts=[rig.blade,rig.guard,...rig.guard.children];
   const roles={blade:'blade',guard:'gold',sword_grip:'leather',sword_pommel:'gold'};
   for(const mesh of weaponParts){
    if(mesh.isMesh&&mesh.geometry.attributes.uv)root.EmberProceduralTextures?.apply(T,mesh.material,atlas,roles[mesh.name]);
   }
  }
  for(const group of Object.values(look?.groups||{})){group.scale.set(1.04,.86,.98);group.position.set(0,-.005,.045);for(const mesh of group.children)if(mesh.isMesh){mesh.material.map=texture('hair');mesh.material.roughness=.88;mesh.material.needsUpdate=true;}}
  const head=rig?.joints.head;if(!head)return;
  const glasses=head.getObjectByName('tovin_spectacles');if(glasses){const eyes=part('iris','tovin').attributes.position,headY=data.bindMatrices[data.bones.indexOf('head')][13],eyeX=(Math.abs(eyes.getX(0))+Math.abs(eyes.getX(50)))/2;glasses.scale.set(eyeX/.092,.80,.90);glasses.position.set(0,(eyes.getY(0)+eyes.getY(50))/2-headY-.18*.80,(eyes.getZ(0)+eyes.getZ(50))/2+.018-.211*.90);}
  const beard=head.getObjectByName('bram_beard');if(beard){beard.scale.set(1.17,1.05,1.06);beard.position.set(0,-.035,.070);}
  const band=head.getObjectByName('mira_hairband');if(band)band.scale.set(.96,.82,.90);
  const braid=head.getObjectByName('elin_braid_band');if(braid){braid.scale.setScalar(.9);braid.position.y=-.43*.86;braid.visible=!!look?.groups?.braid?.visible;}
  if(rig.group.userData.npc==='rowan')for(const obj of head.children)if(obj.isMesh&&!obj.name){obj.scale.multiply(new T.Vector3(.96,.82,.90));obj.position.multiply(new T.Vector3(.96,.82,.90));}
  if(rig.group.userData.npc)rig.group.traverse(mesh=>{
   if(!mesh.isMesh||mesh.isSkinnedMesh)return;let role=null;
   if(/_(cloth|accent)$/.test(mesh.name)||mesh.name==='elin_leaf_mantle')role='fabric';
   else if(/_leather$/.test(mesh.name)||/^elin_(quiver|bow)/.test(mesh.name))role='leather';
   else if(/_trim$/.test(mesh.name)||mesh.name==='elin_oak_brooch')role='gold';
   else if(/_hair$/.test(mesh.name))role='hair';else if(/_metal$/.test(mesh.name))role='metal';
   if(!role)return;const g=mesh.geometry;
   if(!g.attributes.uv){g.computeBoundingBox();const b=g.boundingBox,p=g.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push((p.getX(i)-b.min.x)/(b.max.x-b.min.x||1),(p.getY(i)-b.min.y)/(b.max.y-b.min.y||1));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));}
   if(!root.EmberProceduralTextures?.apply(T,mesh.material,atlas,role)){
    mesh.material.map=texture(role);mesh.material.bumpMap=texture(role,true);mesh.material.bumpScale=.002;mesh.material.needsUpdate=true;
   }
  });
 }
 function armorGeometry(slot,trim=false,bodyType='male'){if(slot!=='chest'||!data)return null;const sex=bodyType==='female'?'female':'male',key=sex+'/'+trim;if(armorTemplates.has(key))return armorTemplates.get(key).clone();const original=part(trim?'jacket_trim':'jacket','hero',sex),g=original.clone(),p=g.attributes.position,n=g.attributes.normal,base=part('jacket','hero',sex);for(let i=0;i<p.count;i++){let ni=i;if(trim){let nearest=Infinity;for(let j=0;j<base.attributes.position.count;j++){const a=base.attributes.position,d=(p.getX(i)-a.getX(j))**2+(p.getY(i)-a.getY(j))**2+(p.getZ(i)-a.getZ(j))**2;if(d<nearest){nearest=d;ni=j;}}}const normals=trim?base.attributes.normal:n;p.setXYZ(i,p.getX(i)+normals.getX(ni)*.035,p.getY(i)+normals.getY(ni)*.035,p.getZ(i)+normals.getZ(ni)*.035);}g.computeBoundingBox();g.computeBoundingSphere();armorTemplates.set(key,g);return g.clone();}
 const api={part,geometry,material,appearance,armorGeometry};caches.set(T,api);return api;
}
root.EmberHeroModel={ready,kit,get available(){return !!data;},get atlasReady(){return !!atlas;},get data(){return data;}};
})(typeof window==='undefined'?globalThis:window);
