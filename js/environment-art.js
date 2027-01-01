/* Static scenery for Lindehaard. The same kit supplies the village, woodland,
 * ruins, interactive objects and caves. Only the smoke transforms change over time. */
(function(){
'use strict';
const ground=-.1;
function create(T,scene,colliders,cameraMeshes){
 const kit=EmberLandscapeKit.kit(T),woods=EmberValleyArt.forest(kit),town=EmberVillageArt.village(kit),trees=[];
 const relics=EmberRelicArt.create(kit);
 const root=new T.Group();root.name='LindehaardEnvironment';scene.add(root);
 const batches=new Map(),geometries={
  box:new T.BoxGeometry(1,1,1),
  cylinder:new T.CylinderGeometry(.42,.5,1,8),
  cone:new T.ConeGeometry(.5,1,8),
  leaf:new T.IcosahedronGeometry(.5,0),crownProxy:new T.IcosahedronGeometry(.5,1),
  trunk:woods.trunk,spray:woods.spray,fir:woods.fir.geometry,brush:woods.brush,needles:woods.needles,fern:woods.fern,ridge:woods.ridge,
  shrub:new T.IcosahedronGeometry(.5,0),
  rock:new T.IcosahedronGeometry(.5,0),
  hoop:new T.TorusGeometry(.44,.035,4,12),
  grass:woods.grass
 };

 // One shared wedge, transformed into an ellipse. Adjacent arch stones have
 // mortar gaps instead of overlapping, coplanar front faces.
 const arc=new T.Shape(),step=Math.PI/12,gap=.008;
 arc.moveTo(Math.cos(gap)*.86,Math.sin(gap)*.86);arc.lineTo(Math.cos(gap)*1.12,Math.sin(gap)*1.12);arc.lineTo(Math.cos(step-gap)*1.12,Math.sin(step-gap)*1.12);arc.lineTo(Math.cos(step-gap)*.86,Math.sin(step-gap)*.86);arc.closePath();
 geometries.arch=new T.ExtrudeGeometry(arc,{depth:1.8,steps:1,bevelEnabled:false});geometries.arch.translate(0,0,-.9);
 let seed=8129;const random=()=>{seed=seed*16807%2147483647;return (seed-1)/2147483646;};
 const materials={spray:woods.leafMat,needles:woods.pineMat,fir:woods.fir.material};
 function material(surface){
  if(materials[surface])return materials[surface];
  const atlas=['wood','stone','roof','bark'].includes(surface);
  // Blade and cliff colour ramps are baked. The crown cores and solid
  // structures receive the sunlight, without relighting every cutout.
  const m=surface==='metal'?new T.MeshStandardMaterial({flatShading:true,roughness:.6,metalness:.35}):
   ['grass','ridge'].includes(surface)?new T.MeshBasicMaterial():new T.MeshLambertMaterial({flatShading:!atlas});
  if(atlas){
   const base=kit.material(surface);
   const apply=()=>{if(base.map){m.map=base.map;m.color.copy(base.color);m.needsUpdate=true;}};
   apply();kit.ready.then(apply);
  }
  if(surface==='glow'){m.emissive=new T.Color('#ffb655');m.emissiveIntensity=.65;}
  if(['grass','bark','ridge'].includes(surface)){
   m.vertexColors=true;m.side=T.DoubleSide;
  }
  materials[surface]=m;return m;
 }
 const temp=new T.Object3D(),color=new T.Color();
 function part(geometry,surface,tint,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0,parent=null,detail=false){
  const key=geometry+'/'+surface+'/'+(detail?'detail':'structure');
  let batch=batches.get(key);if(!batch){batch={geometry:geometries[geometry],material:material(surface),matrices:[],colors:[],detail};batches.set(key,batch);}
  temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(sx,sy,sz);temp.updateMatrix();
  const matrix=temp.matrix.clone();if(parent)matrix.premultiply(parent);batch.matrices.push(matrix);const c=new T.Color(tint);
  if(surface==='wood')c.lerp(new T.Color('#eedfcf'),.43);
  if(surface==='stone')c.lerp(new T.Color('#eeeede'),.46);
  batch.colors.push(c);
 }
 function branch(a,b,width,tint,parent=null){
  const delta=new T.Vector3().subVectors(b,a),center=new T.Vector3().addVectors(a,b).multiplyScalar(.5),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize()),e=new T.Euler().setFromQuaternion(q);
  part('cylinder','wood',tint,center.x,center.y,center.z,width,delta.length(),width,e.x,e.y,e.z,parent);
 }
 function transform(x,z,yaw=0,scale=1){return new T.Matrix4().compose(new T.Vector3(x,ground,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),new T.Vector3(scale,scale,scale));}
 const proxyMaterial=new T.MeshBasicMaterial({visible:false});
 function cameraProxy(geometry,x,y,z,sx,sy,sz,rotation=0){const m=new T.Mesh(geometries[geometry],proxyMaterial);m.name='SceneryCameraCollider';m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=rotation;root.add(m);cameraMeshes.push(m);return m;}
 const chimneys=[],stats={trees:0,houses:[],grassClumps:0,well:{x:-5.8,z:26,r:1.25},batches:0,instances:0,triangles:0};
 function tree(x,z,scale=1){
  const index=stats.trees++,yaw=random()*Math.PI*2,p=transform(x,z,yaw,scale),pine=index%4===0;
  trees.push({x,z,scale,pine});
  part('trunk','bark','#dac6ae',0,2.4,0,.95,4.8,.95,0,0,.035,p);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.3;branch(new T.Vector3(0,.35,0),new T.Vector3(Math.cos(a)*.8,.07,Math.sin(a)*.8),.24,'#72503c',p);}
  if(pine){
   for(let j=0;j<4;j++){
    const w=5.1-j*.9,h=3.8-j*.35,y=3.8+j*.9;
    part('cone','plain',['#163e36','#1c5045','#2a6350','#478064'][j],0,y,0,w*.69,h,w*.69,0,j*.63,0,p);
    part('needles','needles',['#346455','#4a856c','#669871','#92b575'][j],0,y,0,w,h*.90,w,0,j*.63,0,p);
   }
   cameraProxy('cone',x,ground+5*scale,z,5.2*scale,6*scale,5.2*scale,yaw);
  }else{
   for(let i=0;i<5;i++){const a=i*Math.PI*2/5,spread=1.5;branch(new T.Vector3(0,2.4,0),new T.Vector3(Math.cos(a)*spread,4.2,Math.sin(a)*spread),.34,'#72503c',p);}
   const palette=index%7===1?['#985236','#bc7134','#dfa337','#efbd4c']:
    index%3?['#2a5841','#4d783f','#759744','#b8be55']:['#204e43','#31725a','#52905b','#87b574'];
   for(let i=0;i<7;i++){
    const a=i*Math.PI*2/5,top=i>4,spread=top?.8:1.7,x=Math.cos(a)*spread,z=Math.sin(a)*spread,
     y=top?6.5:5+random()*.7,w=top?3.7:4.15,h=top?3:3.38;
    const hue=palette[top?3:1+i%2];
    part('leaf','plain',i===6?palette[2]:palette[i%2],x,y,z,w*.85,h*.85,w*.85,.2*i,a,.1,p);
    part('spray','spray',hue,x,y,z,w,h,w,.2*i,a,.1,p);
   }
   cameraProxy('crownProxy',x,ground+5.5*scale,z,7*scale,5.8*scale,7*scale,yaw);
  }
  colliders.push({x,z,r:.8*scale});
  for(let i=0;i<5;i++){const a=i*2.4;part('fern','grass','#87a347',x+Math.cos(a)*.85*scale,ground+.23,z+Math.sin(a)*.85*scale,1.3,.68,1.4,0,a,0,null,true);}
 }
 function barrel(x,z,scale,p){
  part('cylinder','wood','#9b7350',x,.55*scale,z,.85*scale,1.1*scale,.85*scale,0,.2,0,p);
  for(const y of [.18,.83])part('hoop','metal','#4d5450',x,y*scale,z,.95*scale,.95*scale,.95*scale,Math.PI/2,0,0,p);
  part('cylinder','wood','#c1a076',x,1.11*scale,z,.71*scale,.05,.71*scale,0,0,0,p);
 }
 function crate(x,y,z,size,p){
  part('box','wood','#ab8257',x,y+size*.5,z,size,size,size,0,0,0,p);
  for(const s of [-1,1]){part('box','wood','#6b4d34',x+s*size*.43,y+size*.5,z+size*.51,.10,size,.07,0,0,0,p);part('box','wood','#6b4d34',x,y+(s>0?size-.06:.06),z+size*.51,size,.1,.07,0,0,0,p);}
  part('box','wood','#79603f',x,y+size*.5,z+size*.54,.10,size*1.25,.07,0,0,-Math.PI/4,p);
 }
 function house(x,z,yaw,style){
  const p=transform(x,z,yaw),timber='#624430';
  stats.houses.push({x,z,yaw,style,r:4.2});town.house(p,style);
  // Everything at walking height stays inside the existing house blocker.
  part('box','stone','#969987',0,.35,0,6,.7,5,0,0,0,p);
  part('box','plaster',style==='inn'?'#f2dfb6':'#dbcdaf',0,2.3,0,5.8,3.4,4.8,0,0,0,p);
  for(const xx of [-2.9,0,2.9])for(const zz of [-2.45,2.45])part('box','wood',timber,xx,2.4,zz,.22,3.8,.2,0,0,0,p);
  for(const yy of [.8,3.4,4.1]){part('box','wood',timber,0,yy,2.47,6,.18,.18,0,0,0,p);part('box','wood',timber,0,yy,-2.47,6,.18,.18,0,0,0,p);for(const xx of [-2.94,2.94])part('box','wood',timber,xx,yy,0,.18,.18,5,0,0,0,p);}
  // Pitched roof, painted shingles, raised ridges and exposed gable beams.
  for(const zz of [-2.45,2.45]){
   for(const sign of [-1,1])part('box','wood',timber,sign*1.52,5.13,zz+Math.sign(zz)*.05,.20,3.8,.22,0,0,sign*.91,p);
   part('box','wood',timber,0,4.95,zz+Math.sign(zz)*.06,.20,1.9,.22,0,0,0,p);
  }
  // The roof is built as a continuous curved profile by EmberVillageArt.
  part('box','wood','#513b2b',0,1.75,2.54,1.15,2.45,.16,0,0,0,p);
  for(const xx of [-.68,.68])part('box','wood','#a0784e',xx,1.72,2.59,.18,2.65,.24,0,0,0,p);
  part('box','wood','#a0784e',0,3.03,2.60,1.5,.20,.27,0,0,0,p);
  part('rock','metal','#d6ae5d',.36,1.65,2.68,.15,.15,.10,0,0,0,p);
  part('box','stone','#b2ad96',0,.14,2.9,1.65,.28,.65,0,0,0,p);
  for(const xx of [-1.85,1.85]){
   part('box','wood',timber,xx,2.25,2.52,1.05,1.30,.16,0,0,0,p);
   part('box','glow','#ffd084',xx,2.25,2.62,.82,1.06,.04,0,0,0,p);
   for(const sign of [-1,1])part('box','wood',style==='inn'?'#607c7b':'#8c6746',xx+sign*.74,2.25,2.64,.35,1.3,.12,0,sign*.18,0,p);
   part('box','wood',timber,xx,2.25,2.66,.08,1.18,.10,0,0,0,p);part('box','wood',timber,xx,2.25,2.66,.95,.08,.10,0,0,0,p);
   part('box','wood','#865e3b',xx,1.45,2.74,1.2,.34,.45,0,0,0,p);
   for(let i=0;i<4;i++){part('shrub','plain','#53734a',xx-.44+i*.28,1.7,2.75,.4,.36,.4,0,i,0,p);part('rock','plain',i%2?'#c297c1':'#efc374',xx-.44+i*.28,1.9,2.75,.17,.18,.17,0,i,0,p);}
  }
  // Side windows make the houses read well from the third-person camera.
  for(const sign of [-1,1]){
   part('box','wood',timber,sign*2.98,2.3,0,.15,1.4,1.25,0,0,0,p);
   part('box','glow','#edbc71',sign*3.07,2.3,0,.03,1.08,.93,0,0,0,p);
   part('box','wood',timber,sign*3.1,2.3,0,.08,1.2,.08,0,0,0,p);
  }
  part('box','stone','#9e9c8b',1.8,5.9,-1.15,.85,2.0,.8,0,0,0,p);part('box','stone','#666d65',1.8,6.92,-1.15,1,.20,.95,0,0,0,p);
  chimneys.push(new T.Vector3(1.8,style==='forge'?7.52:7.05,-1.15).applyMatrix4(p));
  // A projecting sign carries a pictogram, never a fake quest marker.
  part('box','wood',timber,-2.6,3.85,2.94,.13,.13,1.15,0,0,0,p);
  part('box','wood','#342e27',-2.6,3.24,3.34,.9,.95,.13,0,0,0,p);
  part('box','wood','#b99b62',-2.6,3.24,3.43,.73,.77,.04,0,0,0,p);
  if(style==='inn'){part('cylinder','metal','#e7c172',-2.6,3.20,3.5,.36,.4,.13,0,0,0,p);part('hoop','metal','#e7c172',-2.34,3.20,3.5,.33,.33,.33,0,0,0,p);}
  else if(style==='forge'){part('box','metal','#53585a',-2.6,3.24,3.51,.50,.2,.08,0,0,0,p);part('box','metal','#53585a',-2.6,3.04,3.51,.16,.28,.08,0,0,0,p);}
  else{part('box','metal','#e7c172',-2.6,3.24,3.51,.08,.62,.08,0,0,-.55,p);part('box','metal','#e7c172',-2.6,3.24,3.52,.08,.62,.08,0,0,.55,p);}
  if(style==='forge'){
   part('box','stone','#747a70',1.9,.42,2.75,1.3,.84,.9,0,0,0,p);
   part('box','metal','#414b4d',1.9,1,2.75,.8,.35,.42,0,0,0,p);part('cone','metal','#414b4d',1.36,1.05,2.75,.4,.6,.4,0,0,Math.PI/2,p);
   barrel(-2.75,1.55,.8,p);crate(-2.7,.0,-1.8,.7,p);
  }else{barrel(2.7,1.75,.75,p);crate(-2.35,0,-1.9,.9,p);crate(-2.25,.9,-1.9,.65,p);}
  cameraProxy('box',x,3.25+ground,z,6.3,6.5,5.5,yaw);colliders.push({x,z,r:4.2});
 }
 function well(){
  const {x,z,r}=stats.well,p=transform(x,z);town.well(p);colliders.push({x,z,r});
  for(let i=0;i<12;i++){const a=i*Math.PI/6;part('box','stone',i%2?'#a8ac99':'#8f998b',Math.sin(a)*.71,.48,Math.cos(a)*.71,.39,1,.39,0,a,0,p);}
  part('cylinder','plain','#294b4e',0,.23,0,1.15,.04,1.15,0,0,0,p);
  for(const xx of [-.87,.87])part('box','wood','#785437',xx,1.6,0,.18,3.2,.18,0,0,0,p);
  part('cylinder','wood','#9c744b',0,2.13,0,.18,1.9,.18,0,0,Math.PI/2,p);part('cylinder','plain','#d3c09a',0,1.6,0,.045,1.15,.045,0,0,0,p);
  part('cylinder','wood','#94744d',0,.95,0,.35,.4,.35,0,0,0,p);
  part('box','wood','#745034',0,3.45,0,.16,.16,2,0,0,0,p);
  cameraProxy('box',x,1.7,z,2.2,3.6,2);
 }
 function village(){
  house(-12,22,Math.PI/2,'inn');house(12,23,-Math.PI/2,'forge');house(-12,11,Math.PI/2,'lodge');well();town.square();
  // Logs and seats are tucked around the existing fire, leaving its approach open.
  for(const xx of [-1.3,1.3])part('cylinder','wood','#684a31',xx,.13,14,.32,1.7,.32,Math.PI/2,0,xx*.35);
  for(const side of [-1,1]){
   const x=side*4;
   colliders.push({x,z:18,r:.16},{x,z:12,r:.16});
   part('cylinder','wood','#705034',x,1.55,18,.18,3.3,.18);
   for(const dx of [-.22,.22])for(const dz of [-.22,.22])part('box','metal','#3b4e4b',x+dx,3.15,18+dz,.06,.65,.06);
   part('box','metal','#3b4e4b',x,2.81,18,.53,.08,.53);part('box','glow','#ffd484',x,3.15,18,.37,.48,.37);part('cone','metal','#475c55',x,3.59,18,.73,.35,.73);
   part('cylinder','wood','#705034',x,2,12,.16,4.2,.16);
   part('box','wood','#705034',x+side*.47,3.7,12,1.15,.11,.11);
  }
 }
 function ruin(){
  relics.ruin();
  for(const x of [-6,6]){
   part('box','stone','#747f78',x,.28,-58,2,.75,2);
   for(let j=0;j<5;j++)part('box','stone',j%2?'#8b9788':'#a0a791',x,.8+j*1.04,-58,1.46,1.0,1.48,0,(j%2)*.025,0);
   part('box','stone','#a3ac97',x,6.03,-58,2,.48,2);
   for(let j=0;j<4;j++)part('shrub','plain','#4b6b4e',x+Math.sign(x)*.68,.45+j*1.2,-57.37,.6,.8,.23,0,0,j*.2);
   colliders.push({x,z:-58,r:1});cameraProxy('box',x,3.1,-58,2,6.5,2);
  }
  const archTransform=new T.Matrix4().makeScale(5.85,1.65,1);archTransform.setPosition(0,6,-58);
  for(let i=0;i<12;i++)part('arch','stone',i%2?'#9ca68f':'#8a9787',0,0,0,1,1,1,0,0,i*step,archTransform);
  part('box','stone','#c0bba0',0,7.63,-57.9,1.1,1.25,2.05,0,0,.04);
  part('rock','metal','#8f9e89',0,7.65,-56.85,.5,.75,.12);
  for(const x of [-9,9]){
   for(let j=0;j<3;j++)part('box','stone',j%2?'#7b887b':'#929c87',x,.3+j*.8,-51,2,.76,2,0,.30,0);
   part('shrub','plain','#648052',x,2.4,-51,2,.28,1.8,0,.3,0);
   colliders.push({x,z:-51,r:1.6});cameraProxy('box',x,1.15,-51,2,2.5,2,.3);
  }
  // Broken walls are beyond the end of the walkable valley, not across the path.
  for(const side of [-1,1])for(let i=0;i<5;i++){
   const x=side*(8+i*2.7),h=1.7+(i%3)*1.1;
   part('box','stone','#818e81',x,h*.5+ground,-63,2.5,h,1.5,0,side*.08,0);
   part('shrub','plain','#53754f',x,h,-63,2.7,.6,1.8,0,i,0);
  }
  for(let i=0;i<24;i++){const side=i%2?1:-1;part('rock','plain',i%3?'#7c8e79':'#a3aa8f',side*(3.3+random()*11),ground+.08,-57+random()*10,.35+random()*.7,.18+random()*.23,.45+random()*.5,random(),random()*3,random(),null,true);}
 }
 function groundcover(clearings){
  const clear=(x,z)=>Math.abs(x)<3||z>18.5&&z<23.5&&Math.abs(x)<13.2||clearings.some(p=>Math.hypot(x-p.x,z-p.z)<(p.clearance||2.8))||colliders.some(c=>Math.hypot(x-c.x,z-c.z)<c.r+.6);
  const greens=['#597644','#6f8950','#869757','#668354'];
  // Low patches are passable. They avoid the visibility clearings used by
  // quest props and the approaches to the village, training and the arch.
  const roll=kit.sequence(974);
  function patch(x,z,w,h,i){
   part('brush','spray',i%7===1?'#bd7934':greens[i%4],x,ground+.12,z,w,h,w*.92,0,roll()*6.28,0,null,true);
  }
  for(let i=0;i<240;i++){
   const x=(i%2?-1:1)*(4.3+roll()*37),z=roll()*94-62;
   if(clear(x,z))continue;
   for(let j=0;j<3;j++){
    const u=x+roll()*2-1,v=z+roll()*1.5-.75;
    if(!clear(u,v))patch(u,v,1.2+roll()*1.8,.51+roll()*.65,i+j);
   }
  }
  for(const h of stats.houses)for(const d of [-1,1])for(let i=0;i<8;i++){
   const x=h.x+(i-3.5)*.88,z=h.z+d*3.22;
   if(!clearings.some(p=>Math.hypot(p.x-x,p.z-z)<2))patch(x,z,1.52,.98,i);
  }
  for(let i=0;i<1100;i++){
   let x=(random()-.5)*87,z=random()*102-65;
   if(i<400){x=(i%2?1:-1)*(3.1+random()*2.2);z=random()*74-58;}
   if(clear(x,z))continue;
   const h=.20+random()*.30;
   for(let j=0;j<3;j++)part('grass','grass',greens[i%4],x+(random()-.5)*.8,ground,z+(random()-.5)*.8,.26+random()*.23,h*(.8+random()*.4),.26+random()*.23,0,random()*6.28,0,null,true);
   stats.grassClumps++;
   if(i%11===0){
    part('cylinder','plain','#5d7147',x,ground+.2,z,.035,.4,.035,0,0,0,null,true);
    part('shrub','plain',i%2?'#c7abbd':'#e6c77e',x,ground+.42,z,.20,.17,.20,0,i,0,null,true);
   }
   if(i%13===0)part('rock','plain',i%2?'#949c7d':'#7b886c',x,ground+.06,z,.25+random()*.25,.18,.3,0,random()*4,0,null,true);
   if(i%19===0)for(let k=0;k<3;k++)part('fern','grass',greens[k],x+k*.22,ground+.20,z,.95,.56,1.1,0,k,0,null,true);
  }
 }
 function horizon(){
  for(let i=0;i<26;i++){
   const side=i%2?1:-1,x=side*(86+random()*23),z=-110+random()*165,h=24+random()*18;
   part('ridge','ridge',i%3?'#577785':'#859c9e',x,h*.12,z,38+random()*20,h,38+random()*19,0,random()*3,.08);
  }
  for(let i=0;i<9;i++)part('ridge','ridge',i%2?'#587889':'#879ea2',-86+i*21,8,-112,40,30+random()*18,35,0,random()*2,.08);
  // A second, dense treeline outside the playable boundary closes the skyline.
  const roll=kit.sequence(841);
  for(let i=0;i<214;i++){
   const a=i*kit.tau/214,dx=Math.cos(a),dz=Math.sin(a);
   const radius=Math.min(43/Math.abs(dx),58/Math.abs(dz))+roll()*21;
   const h=8+roll()*13,w=4+roll()*5;
   part('fir','fir',i%3?'#3f7164':'#477478',dx*radius,ground,-15+dz*radius,w,h,w,0,a,0);
  }
  // A smooth, unlit sky introduces depth without postprocessing or per-frame work.
  const geo=new T.SphereGeometry(160,24,12),positions=geo.attributes.position,colors=[];
  const bottom=new T.Color('#f8dfaf'),top=new T.Color('#669ccc');
  for(let i=0;i<positions.count;i++){color.copy(bottom).lerp(top,Math.max(0,Math.min(1,positions.getY(i)/80)));colors.push(color.r,color.g,color.b);}
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));const sky=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,depthWrite:false,fog:false}));sky.name='LindehaardSky';sky.position.set(0,0,-20);sky.renderOrder=-10;root.add(sky);
 }
 const detailMeshes=[],variants=[];let smoke=null,groundMode=null;
 function update(time){
  if(!root.visible||!smoke?.visible)return;
  for(let i=0;i<chimneys.length*6;i++){
   const source=chimneys[Math.floor(i/6)],t=(time*.12+(i%6)/6)%1,s=Math.sin(t*Math.PI)*(.5+t*.7);
   temp.position.set(source.x+t*1.6,source.y+t*3.1,source.z+Math.sin(t*3+i)*t*.25);temp.rotation.set(t,0,t*.4);temp.scale.set(s,s*.8,s);temp.updateMatrix();smoke.setMatrixAt(i,temp.matrix);
  }
  smoke.instanceMatrix.needsUpdate=true;
 }
 function finish(terrain){
  if(terrain)groundMode=EmberValleyArt.ground(kit,terrain,trees,stats.houses,stats.well);
  for(const node of [town.finish(root),relics.finish(root)]){
   stats.batches+=node.userData.budget.batches;stats.triangles+=node.userData.budget.triangles;
  }
  for(const [key,b]of batches){
   const m=new T.InstancedMesh(b.geometry,b.material,b.matrices.length);m.name='Scenery:'+key;
   const order=b.matrices.map((_,i)=>i);
   // A reduced instance count must sample the entire valley, rather than only
   // drawing the first stretch of path or the first few trees in build order.
   if(b.detail)for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
   order.forEach((source,i)=>{m.setMatrixAt(i,b.matrices[source]);m.setColorAt(i,b.colors[source]);});
   m.userData.fullCount=m.count;
   const low=woods.low[key.split('/')[0]];
   if(low)variants.push({mesh:m,full:b.geometry,low});
   m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.receiveShadow=!m.material.isMeshBasicMaterial;m.castShadow=!b.detail&&!['spray','needles','ridge','fir'].includes(key.split('/')[0]);
   // Solid treetops cast shadows; individual leaf cutouts do not need a second pass.
   m.computeBoundingSphere();root.add(m);if(b.detail)detailMeshes.push(m);
   stats.batches++;stats.instances+=m.count;stats.triangles+=(b.geometry.index?b.geometry.index.count:b.geometry.attributes.position.count)/3*m.count;
  }
  smoke=new T.InstancedMesh(geometries.crownProxy,new T.MeshBasicMaterial({color:'#e4ddc9',transparent:true,opacity:.07,depthWrite:false}),chimneys.length*6);smoke.name='ChimneySmoke';smoke.instanceMatrix.setUsage(T.DynamicDrawUsage);smoke.frustumCulled=false;root.add(smoke);detailMeshes.push(smoke);update(0);
  batches.clear();return stats;
 }
 function setQuality(value,mode){
  groundMode?.(mode);
  const reduced=value<.6;
  for(const entry of variants)entry.mesh.geometry=reduced?entry.low:entry.full;
  for(const m of detailMeshes){
   if(m===smoke){m.visible=!reduced;continue;}
   m.count=reduced?Math.max(1,Math.floor(m.userData.fullCount*.3)):m.userData.fullCount;
  }
 }
 return {kit,relics,root,stats,tree,village,ruin,groundcover,horizon,finish,setQuality,update};
}
globalThis.EmberEnvironmentArt={create,ground};
})();
