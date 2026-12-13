/* Original, shared facial sculpture for the existing humanoid skeleton.
 * Rebuilds only head surfaces and shoulder fittings at load time. Vertex weights,
 * named joints, cloth deformation, equipment sockets and gameplay stay intact. */
(function(root){
'use strict';
const caches=new WeakMap();
const profiles={hero:{jaw:1,cheek:1,nose:1},elin:{jaw:.88,cheek:1.02,nose:.84},mira:{jaw:.91,cheek:1.04,nose:.88},bram:{jaw:1.10,cheek:1.06,nose:1.06},tovin:{jaw:.96,cheek:.98,nose:1.03,age:true},rowan:{jaw:1.04,cheek:1,nose:.98},lyra:{jaw:.87,cheek:1,nose:.85}};
function kit(T){
 if(caches.has(T))return caches.get(T);
 const art=root.EmberHeroArt.create(T),faces=new Map(),refined=new WeakMap();let clothes=null;
 function vest(){
  if(clothes)return clothes;clothes=new Map();const parts=new Map();
  for(const piece of art.armor('chest',false)){const role=piece.role==='trim'?'gold':'leather';if(!parts.has(role))parts.set(role,[]);const matrix=new T.Matrix4().compose(new T.Vector3(piece.position[0],piece.position[1],piece.position[2]-.045),new T.Quaternion().setFromEuler(new T.Euler(...piece.rotation)),new T.Vector3(1,1,1));piece.geometry.applyMatrix4(matrix);parts.get(role).push(piece.geometry);}
  for(const [role,pieces]of parts){const arrays={position:[],normal:[],color:[],uv:[]},indices=[],tile=role==='gold'?4:2;
   for(const g of pieces){const offset=arrays.position.length/3;for(const name of ['position','normal','color'])arrays[name].push(...g.attributes[name].array);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)arrays.uv.push((tile%4+.008+uv.getX(i)*.984)/4,(Math.floor(tile/4)+.008+uv.getY(i)*.984)/2);for(let i=0;i<(g.index?g.index.count:g.attributes.position.count);i++)indices.push(offset+(g.index?g.index.getX(i):i));g.dispose();}
   const g=new T.BufferGeometry();for(const [name,array]of Object.entries(arrays))g.setAttribute(name,new T.Float32BufferAttribute(array,name==='uv'?2:3));g.setIndex(indices);clothes.set(role,g);
  }return clothes;
 }
 function face(profileId='hero',bodyType='male'){
  if(!profiles[profileId])profileId='hero';const cacheKey=profileId+'/'+bodyType;if(faces.has(cacheKey))return faces.get(cacheKey);
  const profile=profileId==='hero'&&bodyType==='female'?{jaw:.84,cheek:1.04,nose:.84}:profiles[profileId],parts=new Map();
  function add(role,g){if(!parts.has(role))parts.set(role,[]);if(!g.attributes.color)art.paint(g,.10);parts.get(role).push(g);}
  function oval(role,position,size,rotation=[0,0,0]){const g=new T.SphereGeometry(1,16,10);g.scale(...size);g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation)));g.translate(...position);add(role,g);}
  function line(role,points,r=.006){add(role,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),14,r,5,false));}
  const rings=[[.34,.016,.025,-.025],[.325,.10,.10,-.025],[.30,.16,.145,-.023],[.265,.20,.174,-.016],[.225,.217,.188,-.010],[.185,.222,.193,-.004],[.15,.22,.192,.002],[.11,.212,.185,.008],[.075,.202,.176,.014],[.035,.188,.161,.019],[0,.173,.148,.023],[-.035,.157,.133,.029],[-.07,.139,.116,.035],[-.10,.110,.091,.039],[-.125,.077,.064,.041],[-.14,.033,.031,.042]];
  for(const r of rings){const jaw=Math.max(0,Math.min(1,(.12-r[0])/.18));r[1]*=1+(profile.jaw-1)*jaw;r[1]*=1+(profile.cheek-1)*Math.exp(-(((r[0]-.10)/.10)**2));}
  const gaussian=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
  const sculpt=(x,y)=>.012*(gaussian(x,y,.13,.075,.07,.07)+gaussian(x,y,-.13,.075,.07,.07))-.016*(gaussian(x,y,.094,.174,.057,.032)+gaussian(x,y,-.094,.174,.057,.032))+.008*gaussian(x,y,0,.225,.12,.038);
  function surface(x,y){let a=rings[rings.length-2],b=rings[rings.length-1];for(let i=0;i<rings.length-1;i++)if(y<=rings[i][0]&&y>=rings[i+1][0]){a=rings[i];b=rings[i+1];break;}const t=Math.max(0,Math.min(1,(a[0]-y)/(a[0]-b[0]))),rx=a[1]+(b[1]-a[1])*t,rz=a[2]+(b[2]-a[2])*t,z=a[3]+(b[3]-a[3])*t;return z+Math.sqrt(Math.max(0,1-(x/rx)**2))*rz+sculpt(x,y);}
  const skull=art.loft(rings,48,(p,a)=>{if(Math.sin(a)>0)p[2]+=sculpt(p[0],p[1]);});
  const position=skull.attributes.position,color=skull.attributes.color;
  for(let i=0;i<position.count;i++){if(position.getZ(i)<.09)continue;const blush=.045*Math.exp(-(((Math.abs(position.getX(i))-.13)/.055)**2+((position.getY(i)-.065)/.06)**2));color.setY(i,color.getY(i)-blush);color.setZ(i,color.getZ(i)-blush*.8);}
  add('skin',skull);
  // Rounded nose bridge, nostrils and a soft chin, rather than a pointed mask.
  const nose=profile.nose;
  add('skin',art.loft([[.226,.012*nose,.010,.185],[.185,.020*nose,.019,.192],[.137,.023*nose,.027,.200],[.103,.033*nose,.031,.210],[.082,.028*nose,.020,.213],[.074,.013*nose,.009,.209]],20));
  for(const side of [-1,1]){
   oval('skin',[side*.219,.117,-.014],[.037,.066,.029],[0,0,-side*.12]);
   oval('lip',[side*.240,.119,.006],[.010,.035,.012]);
   const cx=side*.094,cy=.176,width=.046,height=.022,n=32,p=[cx,cy,surface(cx,cy)+.011],uv=[.5,.5],ix=[];
   for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,x=cx+Math.cos(a)*width,y=cy+Math.sin(a)*height*(.94+.06*Math.cos(a));p.push(x,y,surface(x,y)+.003);uv.push(.5+.5*Math.cos(a),.5+.5*Math.sin(a));if(i<n)ix.push(0,i+1,i+2);}
   const eye=new T.BufferGeometry();eye.setAttribute('position',new T.Float32BufferAttribute(p,3));eye.setAttribute('uv',new T.Float32BufferAttribute(uv,2));eye.setIndex(ix);eye.computeVertexNormals();add('eye_white',eye);
   const z=surface(cx,cy);
   oval('iris',[cx,cy,z+.013],[.018,.020,.003]);oval('pupil',[cx,cy,z+.017],[.0075,.013,.0015]);oval('eye_white',[cx-.005,cy+.007,z+.020],[.0035,.004,.001]);
   const lid=upper=>{const points=[];for(let i=0;i<=8;i++){const a=i/8*Math.PI+(upper?0:Math.PI),x=cx+Math.cos(a)*width,y=cy+Math.sin(a)*height;points.push([x,y,surface(x,y)+.005]);}line('skin',points,upper?.0065:.004);};lid(true);lid(false);
   const brow=[[side*.047,.224],[side*.088,.236],[side*.142,.220]];
   add('hair',art.lock(brow.map(([x,y])=>[x,y,surface(x,y)+.006]),.0115,.006,12));
   line('lip',[[side*.013*nose,.081,.235],[side*.023*nose,.079,.226]],.0028);
   if(profile.age)line('skin',[[cx-side*.03,.140,surface(cx-side*.03,.140)+.002],[cx,.136,surface(cx,.136)+.002],[cx+side*.025,.145,surface(cx+side*.025,.145)+.002]],.003);
  }
  line('lip',[[-.047,-.030,surface(-.047,-.030)+.003],[0,-.038,surface(0,-.038)+.005],[.047,-.030,surface(.047,-.030)+.003]],.0048);
  line('skin',[[-.035,-.047,surface(-.035,-.047)+.004],[0,-.052,surface(0,-.052)+.008],[.035,-.047,surface(.035,-.047)+.004]],.005);
  const result=new Map();
  for(const [role,geometries]of parts){const arrays={position:[],normal:[],color:[],uv:[]},indices=[];for(const g of geometries){const offset=arrays.position.length/3;for(const [name,out]of Object.entries(arrays)){const attribute=g.attributes[name],size=name==='uv'?2:3;for(let i=0;i<g.attributes.position.count;i++)for(let j=0;j<size;j++)out.push(attribute?attribute.array[i*size+j]:name==='color'?1:0);}for(let i=0;i<(g.index?g.index.count:g.attributes.position.count);i++)indices.push(offset+(g.index?g.index.getX(i):i));g.dispose();}const geometry=new T.BufferGeometry();for(const [name,array]of Object.entries(arrays))geometry.setAttribute(name,new T.Float32BufferAttribute(array,name==='uv'?2:3));geometry.setIndex(indices);result.set(role,geometry);}
  faces.set(cacheKey,result);return result;
 }
 function geometry(source,profileId='hero',bodyType='male'){
  if(!profiles[profileId])profileId='hero';
  const cacheKey=profileId+'/'+bodyType;
  if(!refined.has(source.geometry))refined.set(source.geometry,new Map());const cache=refined.get(source.geometry);if(cache.has(cacheKey))return cache.get(cacheKey);
  const original=source.geometry,role=source.material.name,bones=source.skeleton.bones,head=bones.findIndex(b=>b.name==='head'),npc=profileId!=='hero';
  if(head<0||source.name.includes('default_hair'))return original;
  const replacement=face(profileId,bodyType).get(role),isShoulder=['metal','gold'].includes(role),classic=source.name.startsWith('classic_'),replaceVest=classic&&['leather','gold','stitch'].includes(role),index=original.attributes.skinIndex,weight=original.attributes.skinWeight;
  if(!replacement&&!isShoulder&&!replaceVest)return original;
  const names=['position','normal','color','uv','skinIndex','skinWeight'],arrays=Object.fromEntries(names.map(n=>[n,[]])),ix=[],mapping=new Map(),v=new T.Vector3(),normal=new T.Vector3(),shoulderTransforms=new Map();
  const rigid=(i,predicate)=>{for(let k=0;k<4;k++)if(weight.array[i*4+k]>.999&&predicate(bones[index.array[i*4+k]]?.name))return true;return false;};
  function vertex(i){if(mapping.has(i))return mapping.get(i);const next=arrays.position.length/3;mapping.set(i,next);for(const n of names){const a=original.attributes[n],size=n==='uv'?2:n==='skinIndex'||n==='skinWeight'?4:3;for(let k=0;k<size;k++)arrays[n].push(a?a.array[i*size+k]:n==='color'?1:0);}
   if(isShoulder&&rigid(i,n=>/^upper_arm_/.test(n))){const joint=index.array[i*4];if(!shoulderTransforms.has(joint)){const inverse=source.skeleton.boneInverses[joint],matrix=inverse.clone().invert().multiply(new T.Matrix4().makeScale(.68,.74,.70)).multiply(inverse);shoulderTransforms.set(joint,{matrix,normal:new T.Matrix3().getNormalMatrix(matrix)});}const transform=shoulderTransforms.get(joint);v.fromBufferAttribute(original.attributes.position,i).applyMatrix4(transform.matrix);normal.fromBufferAttribute(original.attributes.normal,i).applyMatrix3(transform.normal).normalize();arrays.position.splice(next*3,3,v.x,v.y,v.z);arrays.normal.splice(next*3,3,normal.x,normal.y,normal.z);}
   return next;
  }
  for(let i=0;i<(original.index?original.index.count:original.attributes.position.count);i+=3){const ids=[0,1,2].map(k=>original.index?original.index.getX(i+k):i+k);if(replacement&&ids.every(id=>rigid(id,n=>n==='head')))continue;if(replaceVest&&ids.every(id=>rigid(id,n=>n==='chest')))continue;if(npc&&(role==='gold'||role==='leather'&&['bram','mira','tovin'].includes(profileId))&&ids.every(id=>rigid(id,n=>/^upper_arm_/.test(n))))continue;for(const id of ids)ix.push(vertex(id));}
  function append(g,bone){const matrix=source.skeleton.boneInverses[bone].clone().invert(),normalMatrix=new T.Matrix3().getNormalMatrix(matrix),offset=arrays.position.length/3;for(let i=0;i<g.attributes.position.count;i++){v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(matrix);normal.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(normalMatrix).normalize();arrays.position.push(v.x,v.y,v.z);arrays.normal.push(normal.x,normal.y,normal.z);for(const n of ['color','uv']){const a=g.attributes[n];for(let k=0;k<a.itemSize;k++)arrays[n].push(a.array[i*a.itemSize+k]);}arrays.skinIndex.push(bone,0,0,0);arrays.skinWeight.push(1,0,0,0);}for(let i=0;i<g.index.count;i++)ix.push(offset+g.index.getX(i));}
  if(replacement)append(replacement,head);
  if(replaceVest&&!['bram','mira','tovin'].includes(profileId)&&vest().has(role))append(vest().get(role),bones.findIndex(b=>b.name==='chest'));
  const result=new T.BufferGeometry();for(const n of names)result.setAttribute(n,n==='skinIndex'?new T.Uint16BufferAttribute(arrays[n],4):new T.Float32BufferAttribute(arrays[n],n==='uv'?2:n==='skinWeight'?4:3));result.setIndex(ix);result.computeBoundingBox();result.computeBoundingSphere();result.userData.characterArt={version:1,profile:profileId};cache.set(cacheKey,result);return result;
 }
 const result={face,geometry};caches.set(T,result);return result;
}
function finishMaterial(material){if(['skin','lip','hair'].includes(material.name)){material.roughness=.92;material.metalness=0;}if(material.name==='eye_white'){material.roughness=.6;material.emissive.set('#211b15');material.emissiveIntensity=.08;}if(material.name==='leather')material.roughness=.86;}
root.EmberCharacterArt={kit,profiles,finishMaterial};
})(typeof window==='undefined'?globalThis:window);
