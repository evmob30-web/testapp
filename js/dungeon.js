/* Drie aaneengesloten kamers; dezelfde vloerdata sturen botsingen en minimap aan. */
(function(root){
const rooms=[{x:90,z:0,w:20,d:18,name:'De Sporehal'},{x:97,z:-8,w:6,d:8},{x:87,z:-30,w:26,d:22,name:'Het Wortelarchief'},{x:97,z:-40,w:6,d:10},{x:86,z:-66,w:28,d:26,name:'Het Stille Hart'}];
function canStand(x,z,open,r=.55){
 const covered=(px,pz)=>rooms.some(b=>px>=b.x&&px<=b.x+b.w&&pz>=b.z&&pz<=b.z+b.d);
 if(!covered(x,z))return false;
 for(let i=0;i<8;i++){const a=i*Math.PI/4;if(!covered(x+Math.cos(a)*r,z+Math.sin(a)*r))return false;}
 return open||!(x+r>96.8&&x-r<103.2&&z+r> -35.5&&z-r< -34.5);
}
function move(x,z,tx,tz,open,r=.55){if(canStand(tx,tz,open,r))return {x:tx,z:tz};if(canStand(tx,z,open,r))return {x:tx,z};if(canStand(x,tz,open,r))return {x,z:tz};return {x,z};}
function create(world){
 const T=THREE,scene=world.scene,group=new T.Group();scene.add(group);const materials={};
 const material=(color,glow)=>materials[color+glow]??=new T.MeshStandardMaterial({color,roughness:1,flatShading:true,emissive:glow||0,emissiveIntensity:glow?1.1:0});
 function mesh(geo,color,x,y,z,parent=group){const m=new T.Mesh(geo,typeof color==='string'?material(color):color);m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m;}
 const box=(w,h,d,c,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p);
 const art=EmberCavernArt.create(world.environment,group);
 const proxyMaterial=new T.MeshBasicMaterial({visible:false});
 function wall(x,z,w,d){
  // The exit arch reaches above the original wall. Keep the camera inside
  // the entrance at the initial viewing angle instead of behind its crest.
  const height=z===18?4.95:3.8;
  const proxy=box(w,height,d,proxyMaterial,x,height/2-.1,z);
  proxy.name='GrotCameraCollider';world.cameraMeshes.push(proxy);
  art.wall(x,z,w,d);
 }
 // Side walls, with six-meter openings between chambers and corridors.
 for(const r of rooms){wall(r.x,r.z+r.d/2,.7,r.d);wall(r.x+r.w,r.z+r.d/2,.7,r.d);}
 wall(100,18,20,.7);wall(100,-66,28,.7);
 for(const [z,left,right] of [[0,90,110],[-8,87,113],[-30,87,113],[-40,86,114]]){wall((left+97)/2,z,97-left,.7);wall((103+right)/2,z,right-103,.7);}
 art.decor(rooms);
 for(const [x,z,c] of [[95,10,'#8bd4ba'],[109,-19,'#b1a2de'],[91,-49,'#7ddcc9'],[108,-61,'#d4bf83']]){const l=new T.PointLight(c,18,21,2);l.position.set(x,3,z);group.add(l);}
 const gate=new T.Group();gate.position.set(100,0,-35);group.add(gate);art.gate(gate);
 const key=new T.Group();key.position.set(110,1.4,-21);group.add(key);const bow=mesh(new T.TorusGeometry(.3,.09,5,12),material('#ffda85','#b48c32'),0,.25,0,key);box(.13,.65,.13,'#efc16d',0,-.3,0,key);box(.3,.12,.13,'#efc16d',.12,-.5,0,key);
 const amulet=mesh(new T.OctahedronGeometry(.45,0),material('#b5f7d1','#4cb77f'),100,2,-63);const halo=mesh(new T.TorusGeometry(.7,.08,5,24),material('#f3df9c','#c8a75b'),100,2,-63);halo.rotation.x=Math.PI/2;
 const shrine=mesh(new T.TorusGeometry(1.4,.12,5,24),material('#b6dccc','#5a9988'),100,.07,12);shrine.rotation.x=-Math.PI/2;
 const exit=new T.Group();exit.position.set(100,0,17.5);group.add(exit);
 art.frame(exit,true);
 const entrance=new T.Group();entrance.position.set(0,0,-58.5);scene.add(entrance);
 box(3.5,.18,2.2,'#66776b',0,0,0,entrance);
 const portal=art.frame(entrance,false);
 const enemies=[];
 for(const data of RPG.dungeonEnemies){let g=new T.Group(),visual=null;if(data.rootBoss)visual=EmberGroveCreatures.createRootMother(T);else if(data.spirit)visual=EmberGroveCreatures.createSpirit(T);if(visual)g=visual.group;g.position.set(data.x,0,data.z);scene.add(g);if(!visual)art.guard(g);
 const e={...data,area:'roots',visual,mesh:g,hp:data.hp,max:data.hp,homeX:data.x,homeZ:data.z,attack:1,windup:0,flash:0,pattern:0,lastX:data.x,lastZ:data.z};enemies.push(e);world.enemies.push(e);
 }
 const forestNodes=scene.children.filter(n=>n!==group&&n!==entrance&&n!==world.player.group&&!n.isLight&&!enemies.some(e=>e.mesh===n));
 const hemisphere=scene.children.find(n=>n.isHemisphereLight),sun=scene.children.find(n=>n.isDirectionalLight);const baseColor=scene.background.clone(),baseFog=scene.fog,baseHemisphere=hemisphere?.intensity,baseSun=sun?.intensity;
 function setArea(area){const inside=area==='roots';group.visible=inside;entrance.visible=!inside;for(const n of forestNodes)n.visible=!inside;scene.background=inside?new T.Color('#263637'):baseColor;scene.fog=inside?new T.FogExp2('#263637',.022):baseFog;if(hemisphere)hemisphere.intensity=inside?1.3:baseHemisphere;if(sun)sun.intensity=inside?.65:baseSun;}
 function sync(s){const unlocked=RPG.questVisibility(s).dungeon,inside=s.area==='roots'&&unlocked;group.visible=inside;entrance.visible=s.area==='valley'&&unlocked;gate.visible=inside&&!s.gateOpen;key.visible=inside&&!s.caveKey;amulet.visible=inside&&s.kills.includes('rootboss')&&!s.amulet;halo.visible=amulet.visible;portal.material.emissiveIntensity=inside?1.05:1.21;}
 function update(dt,time,s){key.rotation.y=time;amulet.rotation.y=time*.8;amulet.position.y=2+Math.sin(time*2)*.12;halo.position.y=amulet.position.y;halo.rotation.z=time*.3;}
 setArea('valley');return {group,gate,key,amulet,entrance,exit,enemies,rooms,setArea,sync,update};
}
root.EmberDungeon={rooms,canStand,move,create};
})(typeof window==='undefined'?globalThis:window);
