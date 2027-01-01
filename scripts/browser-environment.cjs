/* Scenery regression: real PC walking/camera/travel and native phone pointers.
 * Combat is isolated with saved dead spawns; movement and interaction are unchanged. */
const {chromium,devices}=require('playwright'),driver=require('./browser-mobile.cjs'),{walkTo}=require('./browser-quest-loot.cjs');
const url=()=>process.env.EMBERWILD_BASE_URL||'http://127.0.0.1:8765/';
async function setup(page,errors,mobile=false){
 page.on('pageerror',e=>errors.push('Environment: '+e.message));page.on('console',m=>{if(m.type()==='error')errors.push('Environment: '+m.text());});
 await driver.observe(page,{version:1,classId:mobile?'mage':'guardian',level:1,hp:mobile?90:115,x:0,z:22,quest:mobile?0:5,dungeon:mobile?0:1});
 await page.addInitScript(()=>{
  Object.defineProperty(window,'EmberAdventureData',{configurable:true,set(data){
   const roster=JSON.parse(localStorage.getItem('emberwild-characters-v1'));
   roster.slots[0].state.encounters={version:1,worldId:'environment-fixture',clock:0,seed:1,spawns:Object.fromEntries(data.spawns.map(s=>[s.id,{status:'dead',deadAt:0,respawnDelay:3600,respawnAt:3600,generation:1,hp:0,corpse:null}]))};
   localStorage.setItem('emberwild-characters-v1',JSON.stringify(roster));Object.defineProperty(window,'EmberAdventureData',{value:data,writable:true,configurable:true});
  }});
 });
 await page.goto(url(),{waitUntil:'load'});await driver.advance(page,1);
 await page.evaluate(async()=>{
  __mobileWorld.scene.onAfterRender=renderer=>{
   const {calls,triangles}=renderer.info.render;
   window.__environmentFrame={calls,triangles};
  };
  await __mobileWorld.modelAssets.ready;
  if(!await __mobileWorld.environment.kit.ready)throw Error('Local landscape atlas failed to decode');await Promise.all([...__mobileWorld.npcActors.values()].map(e=>e.actor.ready));});
 if(!mobile){await page.locator('#play').click();await page.locator('#character-play-0').click();}else{const input=await driver.fingers(page);await input.element('play');await input.element('character-play-0');}
 await driver.advance(page,25);await page.evaluate(()=>window.__questWorld=__mobileWorld);
}
async function run(browser,errors){
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 try{
  await setup(page,errors);
  const report=await page.evaluate(()=>{
   const w=__mobileWorld,a=w.environment,f=EmberNavigation.createField({bounds:{minX:-32,maxX:32,minZ:-60,maxZ:31},radius:.55,circles:w.colliders}),start={x:0,z:22};
   const goals=[...w.npcActors.values()].map(n=>({x:n.actor.group.position.x,z:n.actor.group.position.z})).concat(RPG.explorationSpots,RPG.crystals,EmberAdventureData.trainingClearings,[{x:0,z:-58.5}]);
   for(const g of goals){const route=f.findPath(start,{...g,range:1.6});if(!route)throw Error('Scenery blocks a gameplay site: '+JSON.stringify(g));let previous=start;for(const p of route){if(!f.clear(previous,p))throw Error('Route crosses scenery');previous=p;}}
   if(a.stats.batches>37||a.stats.triangles>130000||a.stats.houses.length!==3||a.stats.trees!==53)throw Error('Scenery draw budget exceeded: '+JSON.stringify(a.stats));
   const terrain=w.scene.getObjectByName('ValleyTerrain');
   if(terrain?.geometry.name!=='PartitionedValleyTerrain'||terrain.material.map?.name!=='Schemervallei'||terrain.material.polygonOffset||terrain.material.transparent||!terrain.material.depthWrite)throw Error('Lost the single painted terrain surface');
   if(terrain.material.bumpMap||!terrain.geometry.attributes.uv1)throw Error('Unexpected relief cost in automatic mode');
   for(const name of ['wood','stone','roof','moss','portal','cliff','slab','bark']){
    const map=a.kit.material(name).map;
    if(!map||map.image.width!==512||map!==a.kit.tiles.get(name))throw Error('Missing shared tile: '+name);
   }
   for(const name of ['Lindehaard/Vakwerk','Noorderpoort','Wortelgrotten','Boskist','Wortelwacht'])if(!w.scene.getObjectByName(name))throw Error('Missing model: '+name);
   window.__environmentLights=w.scene.children.filter(n=>n.isHemisphereLight||n.isDirectionalLight).map(n=>n.intensity);
   if(!__environmentFrame?.triangles)throw Error('Missing WebGL render statistics');
   return {stats:a.stats,routes:goals.length,lights:__environmentLights,frame:__environmentFrame};
  });
  console.log('Environment: complete valley collision/navigation and draw budget',JSON.stringify(report));
  const radius=()=>page.evaluate(()=>__mobileCamera.position.distanceTo(new THREE.Vector3(__mobileState.x,1.8,__mobileState.z)));
  if(Math.abs(await radius()-18)>.1)throw Error('Outdoor gameplay did not start with the wider view');
  await page.screenshot({path:'/tmp/emberwild-environment-village.png'});
  // This is the actual gameplay camera and renderer, with the player and HUD.
  // The old promotional overview needed a separate camera beyond the 15m limit.
  await page.mouse.move(700,400);await page.mouse.wheel(0,2000);await driver.advance(page,30);
  await page.mouse.down({button:'right'});await page.mouse.move(535,380,{steps:10});await page.mouse.up({button:'right'});await driver.advance(page,30);
  if(Math.abs(await radius()-28)>.15)throw Error('Normal mouse controls cannot reach the environment overview');
  if(await page.evaluate(()=>document.getElementById('hud').hidden||!__mobileWorld.player.group.visible))throw Error('Overview hides gameplay');
  await page.screenshot({path:'/tmp/emberwild-environment-gameplay-overview.png'});
  await page.mouse.wheel(0,-1250);await page.mouse.move(535,380);await page.mouse.down({button:'right'});await page.mouse.move(700,400,{steps:10});await page.mouse.up({button:'right'});await driver.advance(page,30);
  await walkTo(page,-6.7,22,.45);await page.mouse.move(800,400);await page.mouse.down({button:'right'});await page.mouse.move(1114,400,{steps:10});await page.mouse.up({button:'right'});await driver.advance(page,30);
  if(await radius()>4)throw Error('The wider camera crosses the cottage instead of moving in front of it');
  await page.mouse.move(1114,400);await page.mouse.down({button:'right'});await page.mouse.move(800,400,{steps:10});await page.mouse.up({button:'right'});await driver.advance(page,30);
  // Use native WASD/Shift walking, then the normal E/dialog-close controls.
  await walkTo(page,-3,18,1);await page.keyboard.press('KeyE');await driver.advance(page,25);
  if(await page.locator('#dialog').isHidden())throw Error('Cottage/camera prevents Elin dialogue');
  if(await page.evaluate(()=>!__mobileCamera.position.toArray().every(Number.isFinite)))throw Error('Dialogue camera invalid');
  await page.screenshot({path:'/tmp/emberwild-environment-elin.png'});await page.locator('#dialog-close').click();await driver.advance(page,25);
  await walkTo(page,-19,27,1);await driver.advance(page,20);await page.screenshot({path:'/tmp/emberwild-environment-west-village.png'});
  await walkTo(page,0,-18,.9);await driver.advance(page,20);
  const before=await page.evaluate(()=>__mobileCamera.position.toArray());await page.mouse.move(700,300);await page.mouse.down({button:'right'});await page.mouse.move(790,325,{steps:10});await page.mouse.up({button:'right'});await driver.advance(page,25);
  if(await page.evaluate(p=>__mobileCamera.position.distanceTo(new THREE.Vector3(...p))<.5,before))throw Error('PC camera stopped responding');
  await page.screenshot({path:'/tmp/emberwild-environment-forest.png'});
  await walkTo(page,0,-56.7,.8);await driver.advance(page,25);await page.screenshot({path:'/tmp/emberwild-environment-ruin.png'});
  await page.keyboard.press('KeyE');await driver.advance(page,25);
  if(await page.evaluate(()=>__mobileState.area!=='roots'||__mobileWorld.environment.root.visible||!__mobileWorld.scene.getObjectByName('Wortelgrotten').parent.visible))throw Error('Outdoor scenery leaks into the cave');
  if(await page.evaluate(()=>__mobileCamera.position.z>=17.5))throw Error('Camera crossed the portal arch at the cave spawn');
  console.log('Environment: cave frame',await page.evaluate(()=>__environmentFrame));
  await page.screenshot({path:'/tmp/emberwild-environment-cave.png'});await page.keyboard.press('KeyE');await driver.advance(page,25);
  if(await page.evaluate(()=>__mobileState.area!=='valley'||!__mobileWorld.environment.root.visible||__mobileWorld.scene.children.filter(n=>n.isHemisphereLight||n.isDirectionalLight).some((n,i)=>n.intensity!==__environmentLights[i])))throw Error('Returning from cave lost the environment or outdoor lighting');
  if(Math.abs(await radius()-18)>.15)throw Error('Returning from the cave did not restore the outdoor view');
  console.log('Environment: PC WASD, cottage dialogue, western village route, forest camera, ruin, cave entry/return passed');
 }catch(error){await page.screenshot({path:'/tmp/emberwild-environment-failure.png'}).catch(()=>{});throw error;}finally{await page.close();}
 const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:915,height:412},screen:{width:915,height:412},hasTouch:true,isMobile:true}),phone=await context.newPage();
 try{
  await setup(phone,errors,true);const input=await driver.fingers(phone),pad=await phone.locator('#joystick').boundingBox(),x=pad.x+pad.width/2,y=pad.y+pad.height/2;
  const phoneRadius=()=>phone.evaluate(()=>__mobileCamera.position.distanceTo(new THREE.Vector3(__mobileState.x,1.8,__mobileState.z)));
  if(Math.abs(await phoneRadius()-14)>.15)throw Error('Phone default view incorrect');
  const free=await phone.evaluate(()=>[540,700].every(x=>document.elementFromPoint(x,210)?.id==='world'));if(!free)throw Error('Pinch test gesture is covered by UI');
  await input.down(8,540,210);await input.down(9,700,210);await input.move(8,540,210);await input.move(8,580,210);await input.move(9,660,210);await input.up(8);await input.up(9);await driver.advance(phone,30);
  if(await phoneRadius()<15)throw Error('Native phone pinch does not widen the camera view');
  const before=await phone.evaluate(()=>[__mobileState.x,__mobileState.z]);await input.down(1,x,y);await input.move(1,x+20,y-35);await driver.advance(phone,12);await input.down(2,590,160);await input.move(2,640,180);await driver.advance(phone,8);await input.up(2);await input.up(1);await driver.advance(phone,15);
  if(await phone.evaluate(p=>Math.hypot(__mobileState.x-p[0],__mobileState.z-p[1])<1,before))throw Error('Touch movement failed in new scenery');
  await driver.orient(phone,input,'npc:rowan');await driver.select(phone,input,'npc:rowan');await driver.settle(phone);
  if(await phone.locator('#dialog').isHidden())throw Error('Touch NPC marker/approach/dialogue obstructed by scenery');await phone.screenshot({path:'/tmp/emberwild-environment-phone-dialogue.png'});await input.element('dialog-close');await driver.advance(phone,20);
  await input.element('pause');await input.element('settings-open');await phone.locator('#quality-mode').selectOption('low');await driver.advance(phone,2);
  const low=await phone.evaluate(()=>{const detail=[];__mobileWorld.environment.root.traverse(m=>{if(m.name.endsWith('/detail'))detail.push({visible:m.visible,count:m.count,full:m.userData.fullCount});});let tris=0;__mobileWorld.environment.root.traverseVisible(m=>{if(m.isMesh&&m.material.visible)tris+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);});return {detail,tris,smoke:__mobileWorld.environment.root.getObjectByName('ChimneySmoke').visible,root:__mobileWorld.environment.root.visible};});
  console.log('Environment: low phone scenery',low.tris,'triangles');
  if(low.tris>=85000)throw Error('Mobile scenery exceeds low budget: '+low.tris);
  if(!low.root||low.smoke||low.detail.length<3||low.detail.some(m=>!m.visible||m.count<=0||m.count>=m.full))throw Error('Mobile low quality must retain a reduced groundcover subset');
  await input.element('settings-close-top');await input.element('play');await driver.advance(phone,2);await phone.screenshot({path:'/tmp/emberwild-environment-phone-low.png'});
  await input.element('pause');await input.element('settings-open');
  await phone.locator('#quality-mode').selectOption('high');await driver.advance(phone,2);
  if(await phone.evaluate(()=>__mobileWorld.scene.getObjectByName('ValleyTerrain').material.bumpMap?.channel!==1))throw Error('High quality relief not applied');
  await phone.locator('#quality-mode').selectOption('auto');await input.element('settings-close-top');await input.element('play');await driver.advance(phone,2);await phone.screenshot({path:'/tmp/emberwild-environment-phone.png'});
  if(await phone.evaluate(()=>!!__mobileWorld.scene.getObjectByName('ValleyTerrain').material.bumpMap))throw Error('Switching back to auto kept the relief pass');
  console.log('Environment: phone touch detection, native multitouch camera/joystick, NPC marker tap/approach/dialogue, low/auto quality passed');
 }catch(error){await phone.screenshot({path:'/tmp/emberwild-environment-phone-failure.png'}).catch(()=>{});throw error;}finally{await context.close();}
}
module.exports={run};
if(require.main===module)(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.EMBERWILD_CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']}),errors=[];try{await run(browser,errors);console.log(JSON.stringify({errors}));if(errors.length)process.exitCode=1;}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
