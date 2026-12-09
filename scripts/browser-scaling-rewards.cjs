/* Regression fixtures use production movement, combat, dialogs and native inputs. */
const {chromium,devices}=require('playwright'),assert=require('node:assert/strict'),driver=require('./browser-mobile.cjs');
const url=()=>process.env.EMBERWILD_BASE_URL||'http://127.0.0.1:8765/';
async function run(browser,errors){
 const phone={...devices['Pixel 7'],viewport:{width:915,height:412},screen:{width:915,height:412},deviceScaleFactor:1};
 async function open(fixture,touch=true,options={}){
  const context=await browser.newContext({...(touch?phone:{viewport:{width:1280,height:800}}),...options}),page=await context.newPage();
  page.on('pageerror',e=>errors.push('Scaling/rewards: '+e.message));page.on('console',m=>{if(m.type()==='error')errors.push('Scaling/rewards: '+m.text());});
  await driver.observe(page,fixture);await page.goto(url(),{waitUntil:'load'});await page.waitForFunction(()=>window.__mobileNavigation);const input=touch?await driver.fingers(page):null;
  const press=async id=>{if(input)await input.element(id);else {await page.locator('#'+id).click();await step(2);}},step=async(n=1,draw=false)=>page.evaluate(({n,draw})=>__advance(n,draw),{n,draw});
  await step(1);await press('play');await press('character-play-0');await step(5,true);
  return {context,page,input,press,step};
 }
 for(const touch of [false,true])for(const classId of ['guardian','mage','ranger']){
  const t=await open({version:1,classId,quest:4,kills:['boss'],level:5,x:-3,z:18,hp:155,gold:40,potions:3,encounters:{version:1,worldId:'reward-'+classId,clock:0,seed:94,spawns:{boss:{status:'dead',deadAt:0,generation:1,respawnDelay:300}}}},touch),{page,press,step}=t;
  try{
   // The existing nearby interaction button opens the real Elin turn-in.
   if(touch){await press('touch-interact');await driver.settle(page);}else {await page.keyboard.press('KeyE');await step(2);}assert.match(await page.locator('#dialog-action').textContent(),/80 XP/);const before=await page.evaluate(()=>({gold:__mobileState.gold,xp:__mobileState.xp}));await press('dialog-action');
   assert.equal(await page.locator('#weapon-reward').isVisible(),true);const comparison=await page.evaluate(()=>EmberWeaponRewards.comparison(__mobileState));assert.equal(comparison.equipped,false);assert.equal(comparison.difference.damage,{guardian:18,mage:8,ranger:8}[classId]);assert.match(await page.locator('#reward-card').textContent(),new RegExp(comparison.reward.name));
   assert.equal(await page.evaluate(()=>__mobileState.gold),before.gold+60);assert.equal(await page.evaluate(()=>__mobileState.xp),before.xp+80);const frozen=await page.evaluate(()=>__mobileState.encounters.clock);await step(60);assert.equal(await page.evaluate(()=>__mobileState.encounters.clock),frozen,'reward overlay pauses gameplay');
   await page.screenshot({path:'/tmp/emberwild-reward-'+classId+(touch?'-touch':'-desktop')+'.png'});await press('reward-equip');assert.equal(await page.evaluate(()=>EmberWeaponRewards.comparison(__mobileState).equipped),true);assert.equal(await page.locator('#reward-equip').isDisabled(),true);await press('reward-close');
   await press('inventory-button');assert.match(await page.locator('#class-weapon-reward').textContent(),/Uitgerust/);await press('inventory-close');await press('pause');await page.reload({waitUntil:'load'});await step(1);await press('play');await press('character-play-0');await step(2);
   assert.equal(await page.evaluate(()=>EmberWeaponRewards.comparison(__mobileState).equipped),true);assert.equal(await page.evaluate(()=>__mobileState.quest),5);assert.equal(await page.evaluate(()=>__mobileState.gold),before.gold+60);
   const visual=await page.evaluate(()=>({classId:__mobileState.classId,staff:__mobileWorld.mageView.staff.userData.staffId,bow:__mobileWorld.player.group.getObjectByName('DoornboogCrest')?.visible}));if(classId==='mage')assert.equal(visual.staff,'thorn');if(classId==='ranger')assert.equal(visual.bow,true);
   // A second visit offers the next quest rather than paying out again.
   if(touch){await press('touch-interact');await driver.settle(page);}else {await page.keyboard.press('KeyE');await step(2);}assert.match(await page.locator('#dialog-action').textContent(),/levensdranken/i);assert.equal(await page.evaluate(()=>__mobileState.gold),before.gold+60);
   console.log('Scaling/rewards: '+classId+' '+(touch?'phone touch':'desktop')+' real turn-in, comparison, explicit equip, model and reload passed');
  }finally{await t.context.close();}
 }
 // A legacy save with the optional stronger staff must keep that selection.
 const t=await open({version:1,classId:'mage',quest:5,kills:['boss'],level:8,x:0,z:22,hp:215,mana:135,staffId:'starweaver',weapon:'staff',journal:{version:1,quests:{mage_trial:{status:'COMPLETED'}}},encounters:{version:1,worldId:'reward-legacy',clock:0,seed:94,spawns:{}}},true,{...devices['iPad (gen 7) landscape'],viewport:{width:1024,height:768},screen:{width:1024,height:768},deviceScaleFactor:1});
 try{await t.press('inventory-button');assert.equal(await t.page.evaluate(()=>__mobileState.staffId),'starweaver');assert.equal(await t.page.evaluate(()=>EmberWeaponRewards.comparison(__mobileState).difference.damage),-4);assert.match(await t.page.locator('#class-weapon-reward').textContent(),/huidige wapen doet meer/);await t.page.screenshot({path:'/tmp/emberwild-reward-tablet-comparison.png'});await t.press('reward-inventory-equip');assert.equal(await t.page.evaluate(()=>__mobileState.staffId),'thorn');await t.press('staff-starweaver');assert.equal(await t.page.evaluate(()=>__mobileState.staffId),'starweaver');console.log('Scaling/rewards: tablet legacy reward access and optional stronger staff preserved');}finally{await t.context.close();}
 // Actual low-level kill crosses an XP threshold. The engaged survivor keeps
 // wounds; an untouched distant spawn immediately grows with the hero.
 const battle=await open({version:1,classId:'guardian',level:1,xp:50,x:20,z:8,hp:100,potions:3,encounters:{version:1,worldId:'scaling-combat',clock:0,seed:94,spawns:{}}}),{page,input,press,step}=battle;
 try{
  await driver.orient(page,input,'enemy:gray-east-1');await driver.select(page,input,'enemy:gray-east-1');
  for(let n=0;n<10&&await page.evaluate(()=>__mobileState.encounters.spawns['gray-east-1'].status==='alive');n++){await press('attack');await driver.settle(page);await step(30);}
  const leveled=await page.evaluate(()=>({level:__mobileState.level,dead:__mobileState.encounters.spawns['gray-east-1'],far:__mobileState.encounters.spawns['gray-east-6'],hp:__mobileState.hp}));assert.equal(leveled.level,2);assert.equal(leveled.dead.status,'dead');assert.equal(leveled.dead.level,1);assert.equal(leveled.far.level,2);assert.equal(leveled.far.hp,73);assert.ok(leveled.hp>0);
  await driver.orient(page,input,'enemy:gray-east-2');await driver.select(page,input,'enemy:gray-east-2');await press('attack');await driver.settle(page);await step(20);const wounded=await page.evaluate(()=>({hp:__mobileWorld.enemies.find(e=>e.id==='gray-east-2').hp,level:__mobileWorld.enemies.find(e=>e.id==='gray-east-2').level,max:__mobileWorld.enemies.find(e=>e.id==='gray-east-2').max}));assert.ok(wounded.hp>0&&wounded.hp<wounded.max);
  await press('pause');await page.reload({waitUntil:'load'});await step(1);await press('play');await press('character-play-0');await step(1);assert.deepEqual(await page.evaluate(()=>{const e=__mobileWorld.enemies.find(e=>e.id==='gray-east-2');return {hp:e.hp,level:e.level,max:e.max};}),wounded);
  await step(2,true);await page.screenshot({path:'/tmp/emberwild-scaled-wolf.png'});console.log('Scaling/rewards: actual combat level-up, untouched spawn growth, death level and wounded reload passed');
 }finally{await battle.context.close();}
}
module.exports={run};
if(require.main===module)(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.EMBERWILD_CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']}),errors=[];try{await run(browser,errors);assert.deepEqual(errors,[]);}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
