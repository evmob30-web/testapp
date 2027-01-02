/* Real creator/gameplay/dialogue screenshots. No replacement camera or renderer. */
const {chromium,devices}=require('playwright'),driver=require('./browser-mobile.cjs');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const url=()=>process.env.EMBERWILD_BASE_URL||'http://127.0.0.1:8765/';
function watch(page,errors){page.on('pageerror',e=>errors.push('Character art: '+e.message));page.on('console',m=>{if(m.type()==='error')errors.push('Character art: '+m.text());});}
async function observePreview(page){await page.addInitScript(()=>{Object.defineProperty(window,'EmberAppearance',{configurable:true,set(api){const create=api.createPreview;api.createPreview=(...args)=>window.__characterPreview=create(...args);Object.defineProperty(window,'EmberAppearance',{value:api,writable:true,configurable:true});}});});}
async function assertAnatomy(page,preview=false){
 const state=await page.evaluate(preview=>{
  const assets=preview?__characterPreview.assets:__mobileWorld.modelAssets,mesh=assets.models.getObjectByName('classic_skin'),fabric=assets.models.getObjectByName('classic_fabric');
  const {map,bumpMap,roughnessMap}=fabric.material;
  const sword=(preview?__characterPreview.rig:__mobileWorld.player).blade.material;
  const surfaces=map?.name==='Emberwild/cloth/colour'&&bumpMap?.name==='Emberwild/cloth/surface'&&
   bumpMap===roughnessMap&&sword.map?.name==='Emberwild/blade/colour';
  return {available:EmberHeroModel.available,atlas:EmberHeroModel.atlasReady,anatomy:mesh.geometry.userData.anatomicalHero?.role,face:mesh.geometry.userData.faceProfile?.id,vertices:mesh.geometry.attributes.position.count,surfaces};
 },preview);
 if(!state.available||!state.atlas||state.anatomy!=='skin'||state.face!=='hero'||state.vertices<4000||!state.surfaces)throw Error('Anatomical model or procedural surfaces failed: '+JSON.stringify(state));
}
async function checkWalking(page,press){
 await press('creator-walk');
 await driver.advance(page,16);
 const walking=await page.evaluate(()=>{
  const {rig,assets,equipment}=__characterPreview,find=name=>assets.models.getObjectByName(name);
  return rig.motion.locomotion>.95&&find('hero_physique').visible&&find('hero_skin').isSkinnedMesh&&
   ['wanderer_chest','wanderer_boots'].every(id=>equipment.groups[id].userData.meshes.every(m=>m.visible&&m.isSkinnedMesh));
 });
 if(!walking)throw Error('Missing weighted body or starter gear in walking preview');
 await press('creator-left');await driver.advance(page,4);
 await page.locator('#creator-canvas').screenshot({path:'/tmp/emberwild-character-walk-'+(await page.evaluate(()=>innerWidth))+'.png'});
 await press('creator-right');
 await press('creator-portrait');await page.evaluate(()=>__advance(2,false));
 if(await page.locator('#creator-walk').getAttribute('aria-pressed')!=='false'||!await page.evaluate(()=>__characterPreview.rig.motion.contacts.every(Boolean)))throw Error('Portrait left the character walking');
 await press('creator-portrait');
 console.log('Character art: walking preview, equipment, rotation and return to stationary portrait passed');
}
async function checkPortrait(page,gender){
 const state=await page.evaluate(()=>{
  const {rig,assets}=__characterPreview,find=role=>assets.models.getObjectByName('classic_'+role);
  const skin=find('skin'),hair=rig.joints.head.getObjectByName('appearance_hair_short');
  return {
   revision:skin.geometry.userData.faceProfile.revision,skinMap:skin.material.map?.name==='Emberwild/skin/colour',
   browAlpha:!!find('hair').material.map&&find('hair').material.transparent,
   blue:find('iris').material.color.getHexString()==='6eadda',
   fitted:hair.visible&&hair.children.length===1&&!!hair.userData.fittedHair
  };
 });
 const male=gender==='male';
 if((state.revision===2)!==male||!state.skinMap||state.browAlpha!==male||state.fitted!==male||!state.blue)
  throw Error('Wrong portrait materials for '+gender+': '+JSON.stringify(state));
}
async function runOffline(browser,errors){
 const page=await browser.newPage({viewport:{width:1280,height:800}});watch(page,errors);await driver.observe(page,null);await observePreview(page);
 try{
  try{await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href,{waitUntil:'load'});}catch(error){if(!String(error.message).includes('ERR_BLOCKED_BY_ADMINISTRATOR'))throw error;console.log('Character art: SKIP direct file:// navigation (managed browser policy); embedded bytes are covered by Node tests');return;}
  await driver.advance(page,1);await page.locator('#play').click();await page.locator('#character-create-0').click();await page.waitForFunction(()=>document.getElementById('creator-canvas').dataset.characterModel==='ready');await driver.advance(page,2);await assertAnatomy(page,true);
  console.log('Character art: direct file:// index.html loads anatomical geometry and the embedded painted atlas');
 }finally{await page.close();}
}
async function run(browser,errors){
 if(process.argv.includes('--phone-only'))return runPhone(browser,errors);
 await runOffline(browser,errors);
 const page=await browser.newPage({viewport:{width:1280,height:800}});watch(page,errors);await driver.observe(page,null);await observePreview(page);
 try{
  await page.goto(url(),{waitUntil:'load'});await driver.advance(page,1);await page.locator('#play').click();await page.locator('#character-create-0').click();await page.waitForFunction(()=>document.getElementById('creator-canvas').dataset.characterModel==='ready');
  await checkWalking(page,id=>page.locator('#'+id).click());
  for(const id of ['guardian','mage','ranger']){await page.locator('#class-'+id).click();await driver.advance(page,2);await assertAnatomy(page,true);const art=await page.evaluate(()=>__characterPreview.assets.models.getObjectByName('classic_skin').geometry.userData.characterArt);if(art?.profile!=='hero')throw Error('Creator did not use the finished weighted face');await page.locator('#creator-canvas').screenshot({path:'/tmp/emberwild-character-'+id+'-creator.png'});}
  await page.locator('#creator-portrait').click();await page.locator('#appearance-hairColor').selectOption('chestnut');
  await page.locator('#appearance-skinTone').selectOption('fair');
  await page.locator('#appearance-eyeColor').selectOption('blue');
  for(const id of ['guardian','mage','ranger'])for(const sex of ['male','female']){
   await page.locator('#class-'+id).click();await page.locator('#appearance-bodyType').selectOption(sex);await driver.advance(page,2);
   const face=await page.evaluate(()=>__characterPreview.assets.models.getObjectByName('classic_skin').geometry.userData.faceProfile);if(face?.bodyType!==sex)throw Error('Creator body choice not rendered: '+id+'/'+sex);
   await checkPortrait(page,sex);
   await page.locator('#creator-canvas').screenshot({path:'/tmp/emberwild-character-'+id+'-'+sex+'-portrait.png'});
   if(id==='guardian'&&sex==='male'){
    for(let i=1;i<=3;i++){
     await page.locator('#creator-left').click();await driver.advance(page,1);
     if(i!==2)await page.locator('#creator-canvas').screenshot({path:'/tmp/emberwild-character-male-'+(i===1?'turn':'profile')+'.png'});
    }
    for(let i=0;i<3;i++)await page.locator('#creator-right').click();
   }
  }
  if(process.argv.includes('--portraits-only')){console.log('Face identity: all six actual creator portraits passed');return;}
  await page.locator('#creator-portrait').click();
  await page.locator('#class-guardian').click();await page.locator('#appearance-skin').selectOption('flame_guardian');await page.locator('#appearance-skinTone').selectOption('deep');await driver.advance(page,2);await page.locator('#creator-canvas').screenshot({path:'/tmp/emberwild-character-flame-creator.png'});
  await page.locator('#class-start').click();await driver.advance(page,25);
  await page.evaluate(async()=>{await __mobileWorld.modelAssets.ready;});await assertAnatomy(page);
  if(!await page.evaluate(()=>__mobileState.appearance.bodyType==='female'&&__mobileWorld.modelAssets.models.getObjectByName('flame_skin').geometry.userData.faceProfile.bodyType==='female'&&__mobileWorld.player.group.getObjectByName('armor_wanderer_chest').userData.meshes[0].geometry.userData.anatomicalHero.sex==='female'))throw Error('Female body or fitted starter armor lost at creation');
  if(await page.evaluate(()=>__mobileState.hp!==115||__mobileState.armorEquipped.chest!=='wanderer_chest'||__mobileWorld.modelAssets.models.getObjectByName('flame_skin').material.color.getHexString()!=='81513e'))throw Error('Finished hero changed starter gear, HP or selected appearance');
  await page.screenshot({path:'/tmp/emberwild-character-gameplay.png'});await page.reload({waitUntil:'load'});await driver.advance(page,1);await page.locator('#play').click();await page.locator('#character-play-0').click();await driver.advance(page,2);await page.evaluate(async()=>{await __mobileWorld.modelAssets.ready;});
  if(await page.evaluate(()=>__mobileState.hp!==115||__mobileState.skinId!=='flame_guardian'||__mobileWorld.modelAssets.models.getObjectByName('flame_skin').geometry.userData.characterArt.profile!=='hero'))throw Error('Finished character did not survive reload');
  if(!await page.evaluate(()=>__mobileState.appearance.bodyType==='female'&&__mobileWorld.modelAssets.models.getObjectByName('flame_skin').geometry.userData.faceProfile.bodyType==='female'))throw Error('Female choice did not survive reload');
  await page.locator('#inventory-button').click();await page.locator('#customize').click();await page.locator('#appearance-bodyType').selectOption('male');await page.locator('#class-back').click();
  if(!await page.evaluate(()=>__mobileState.appearance.bodyType==='female'&&__mobileWorld.modelAssets.models.getObjectByName('flame_skin').geometry.userData.faceProfile.bodyType==='female'))throw Error('Cancelling appearance changed the saved body');
  const progress=await page.evaluate(()=>JSON.stringify([__mobileState.classId,__mobileState.hp,__mobileState.level,__mobileState.xp,__mobileState.gold,__mobileState.quest,__mobileState.armorEquipped]));
  await page.locator('#inventory-button').click();await page.locator('#customize').click();await page.locator('#appearance-bodyType').selectOption('male');await page.locator('#class-start').click();
  if(!await page.evaluate(before=>__mobileState.appearance.bodyType==='male'&&__mobileWorld.modelAssets.models.getObjectByName('flame_skin').geometry.userData.faceProfile.bodyType==='male'&&JSON.stringify([__mobileState.classId,__mobileState.hp,__mobileState.level,__mobileState.xp,__mobileState.gold,__mobileState.quest,__mobileState.armorEquipped])===before,progress))throw Error('Editing body changed progress or did not replace the live model');
  const sharedFace=await page.evaluate(()=>{
   const live=__mobileWorld.modelAssets.models.getObjectByName('flame_skin');
   const preview=__characterPreview.assets.models.getObjectByName('classic_skin');
   return live.geometry===preview.geometry&&live.geometry.userData.faceProfile.revision===2&&live.material!==preview.material&&live.material.map===preview.material.map;
  });
  if(!sharedFace)throw Error('The saved live outfit must use the same detailed head as the creator.');
  console.log('Face identity: male/female portraits for all classes, female creation/armor/reload, cancelling and saving an appearance edit passed');
  console.log('Character art: all three real class previews, Flame Guardian, skin choice, starter armor/HP and reload passed');
 }catch(error){await page.screenshot({path:'/tmp/emberwild-character-creator-failure.png'}).catch(()=>{});throw error;}finally{await page.close();}
 for(const [id,x,z]of [['elin',-3,18],['bram',8,20],['mira',6,26],['tovin',-23,-30],['rowan',12,10],['lyra',-20,26]]){
  const npc=await browser.newPage({viewport:{width:1280,height:800}});watch(npc,errors);await driver.observe(npc,{version:1,classId:id==='lyra'?'mage':'guardian',level:1,hp:100,x,z,sideQuest:id==='tovin'?1:0});
  try{
   await npc.goto(url(),{waitUntil:'load'});await driver.advance(npc,1);await npc.locator('#play').click();await npc.locator('#character-play-0').click();await npc.evaluate(async()=>{await Promise.all([...__mobileWorld.npcActors.values()].map(n=>n.actor.ready));});await driver.advance(npc,20);await npc.keyboard.press('KeyE');await driver.advance(npc,35);
   const state=await npc.evaluate(id=>{const mesh=__mobileWorld.npcActors.get(id).actor.assets.models.getObjectByName('classic_skin');return {speaker:__mobileWorld.conversation?.id,profile:mesh.geometry.userData.characterArt?.profile,anatomy:mesh.geometry.userData.anatomicalHero?.role,face:mesh.geometry.userData.faceProfile};},id);if(state.speaker!==id||state.profile!==id||state.anatomy!=='skin'||state.face?.id!==id||state.face?.bodyType!==(['elin','mira','lyra'].includes(id)?'female':'male'))throw Error('Wrong finished NPC/dialogue '+id+': '+JSON.stringify(state));
   await npc.screenshot({path:'/tmp/emberwild-character-'+id+'-dialogue.png'});await npc.locator('#dialog-close').click();await driver.advance(npc,15);
  }finally{await npc.close();}
 }
 console.log('Character art: Elin, Bram, Mira, Tovin, Rowan and Lyra in their real dialogue camera passed');
 await runPhone(browser,errors);
}
async function runPhone(browser,errors){
 const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:915,height:412},screen:{width:915,height:412},isMobile:true,hasTouch:true}),phone=await context.newPage();watch(phone,errors);await driver.observe(phone,null);await observePreview(phone);
 try{
  await phone.goto(url(),{waitUntil:'load'});await driver.advance(phone,1);const input=await driver.fingers(phone);await input.element('play');await input.element('character-create-0');await input.element('class-mage');await phone.waitForFunction(()=>document.getElementById('creator-canvas').dataset.characterModel==='ready');await checkWalking(phone,id=>input.element(id));
  await phone.locator('#appearance-eyeColor').selectOption('blue');await input.element('creator-portrait');await driver.advance(phone,2);
  await checkPortrait(phone,'male');
  await phone.locator('#creator-canvas').screenshot({path:'/tmp/emberwild-character-phone-male-portrait.png'});
  await phone.locator('#appearance-bodyType').selectOption('female');await driver.advance(phone,2);await checkPortrait(phone,'female');
  await phone.locator('#creator-canvas').screenshot({path:'/tmp/emberwild-character-phone-female-portrait.png'});await input.element('class-start');await driver.advance(phone,20);
  await phone.evaluate(async()=>{await __mobileWorld.modelAssets.ready;});await assertAnatomy(phone);
  if(await phone.evaluate(()=>__mobileState.classId!=='mage'||__mobileState.hp!==90||__mobileWorld.modelAssets.models.getObjectByName('classic_skin').geometry.userData.characterArt.profile!=='hero'))throw Error('Phone mage appearance/HP incorrect');
  if(!await phone.evaluate(()=>__mobileState.appearance.bodyType==='female'&&__mobileWorld.modelAssets.models.getObjectByName('classic_skin').geometry.userData.faceProfile.bodyType==='female'))throw Error('Touch creator did not keep the female body choice');
  await driver.orient(phone,input,'npc:elin');await driver.select(phone,input,'npc:elin');await driver.settle(phone);if(await phone.locator('#dialog').isHidden())throw Error('Finished Elin is not selectable on touch');await phone.screenshot({path:'/tmp/emberwild-character-phone-dialogue.png'});await input.element('dialog-close');
  console.log('Character art: native touch mage creation, weighted face, HP, NPC selection/approach/dialogue passed');
 }finally{await context.close();}
}
module.exports={run,runOffline};
if(require.main===module)(async()=>{const browser=await chromium.launch({executablePath:process.env.EMBERWILD_CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']}),errors=[];try{await run(browser,errors);console.log(JSON.stringify({errors}));if(errors.length)process.exitCode=1;}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
