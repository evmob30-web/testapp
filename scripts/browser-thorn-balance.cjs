/* Isolated timing checks; full class playthroughs are recorded in CHAPTER_BALANCE.md. */
const {chromium,devices}=require('playwright'),assert=require('node:assert/strict'),driver=require('./browser-mobile.cjs'),{until}=require('./browser-quest-loot.cjs');
const url=()=>process.env.EMBERWILD_BASE_URL||'http://127.0.0.1:8765/';
function fixture(quest=3,wounded=false){
 const spawns=Object.fromEntries(['w1','w2','w3','w4','s1',...Array.from({length:6},(_,i)=>'gray-east-'+(i+1))].map(id=>[id,{status:'dead',deadAt:0,generation:1,respawnDelay:180,hp:0}]));
 if(wounded)spawns.boss={status:'alive',level:5,hp:30,generation:1,scaleLocked:true};
 return {version:1,classId:'mage',level:3,hp:115,mana:110,x:0,z:-31,quest,kills:['w1','w2','w3'],crystals:['c1','c2','c3'],potions:3,encounters:{version:1,worldId:'thorn-balance',clock:0,seed:94,spawns}};
}
async function run(browser,errors){
 async function open(state){const context=await browser.newContext({...devices['Pixel 7'],viewport:{width:915,height:412},screen:{width:915,height:412},deviceScaleFactor:1}),page=await context.newPage();page.on('pageerror',e=>errors.push('Thorn balance: '+e.message));page.on('console',m=>{if(m.type()==='error')errors.push('Thorn balance: '+m.text());});await driver.observe(page,state);await page.goto(url(),{waitUntil:'load'});await driver.advance(page,1);const input=await driver.fingers(page);for(const id of ['play','character-play-0'])await input.element(id);await page.evaluate(()=>window.__thorn=__mobileWorld.enemies.find(e=>e.id==='boss'));return {context,page,input};}
 let t=await open(fixture(2));
 try{await t.page.evaluate(()=>__advance(180,false));assert.equal(await t.page.evaluate(()=>__thorn.pendingAttack),null);assert.equal(await t.page.evaluate(()=>__thorn.mesh.position.z),-53);assert.equal(await t.page.evaluate(()=>__mobileState.hp),115);console.log('Thorn balance: crystal stage retains its previous safe range');}finally{await t.context.close();}
 t=await open(fixture());let {page,input}=t;
 try{
  await until(page,()=>__thorn.pendingAttack==='thorn-pulse');const locked=await page.evaluate(()=>({target:{...__thorn.attackTarget},windup:__thorn.windup,hp:__mobileState.hp,cooldown:__thorn.thornPulseCooldown}));assert.deepEqual(locked.target,await page.evaluate(()=>({x:__mobileState.x,z:__mobileState.z})));assert.ok(locked.windup>=1);
  await input.element('pause');await page.evaluate(()=>__advance(90,false));assert.deepEqual(await page.evaluate(()=>({target:{...__thorn.attackTarget},windup:__thorn.windup,hp:__mobileState.hp,cooldown:__thorn.thornPulseCooldown})),locked);await input.element('play');
  await input.down(81,595,180);await input.move(81,635,192);await input.up(81);await page.evaluate(()=>__advance(2,false));assert.deepEqual(await page.evaluate(()=>__thorn.attackTarget),locked.target);
  const b=await page.locator('#joystick').boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2;await input.down(1,x,y);await input.move(1,x,y+40);await page.evaluate(()=>__advance(23,false));await input.up(1);
  assert.ok(await page.evaluate(p=>Math.hypot(__mobileState.x-p.x,__mobileState.z-p.z)>EmberEnemyAI.thornPulse.radius,locked.target));await until(page,()=>__thorn.pendingAttack!=='thorn-pulse');assert.equal(await page.evaluate(()=>__mobileState.hp),locked.hp,'walking out of the committed area avoids damage');
  console.log('Thorn balance: committed ground target, camera, pause and walking dodge passed');
 }finally{await t.context.close();}
 t=await open(fixture());({page,input}=t);
 try{
  await until(page,()=>__thorn.pendingAttack==='thorn-pulse');const hp=await page.evaluate(()=>__mobileState.hp);await driver.advance(page,1);await page.screenshot({path:'/tmp/emberwild-thorn-ranged-warning.png'});await until(page,()=>__thorn.pendingAttack!=='thorn-pulse');assert.equal(await page.evaluate(()=>__mobileState.hp),hp-30);await page.evaluate(()=>__advance(6,false));assert.equal(await page.evaluate(()=>__mobileState.hp),hp-30,'impact resolves only once');
  await until(page,()=>__thorn.pendingAttack==='thorn-pulse');await input.element('pause');const savedHp=await page.evaluate(()=>__thorn.hp);await page.reload({waitUntil:'load'});await driver.advance(page,1);for(const id of ['play','character-play-0'])await input.element(id);assert.equal(await page.evaluate(()=>__mobileWorld.enemies.find(e=>e.id==='boss').hp),savedHp);assert.equal(await page.evaluate(()=>__mobileWorld.enemies.find(e=>e.id==='boss').attackTarget),null);assert.equal(await page.evaluate(()=>__mobileWorld.enemies.find(e=>e.id==='boss').pendingAttack),null);
  console.log('Thorn balance: one impact and clean mid-warning reload passed');
 }finally{await t.context.close();}
 t=await open(fixture(3,true));({page,input}=t);
 try{await page.locator('#world').focus();await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>__mobileTargets.selected?.key),'enemy:boss');await until(page,()=>__thorn.pendingAttack==='thorn-pulse');const hp=await page.evaluate(()=>__mobileState.hp);await input.element('attack');await until(page,()=>__thorn.hp<=0);await page.evaluate(()=>__advance(90,false));assert.equal(await page.evaluate(()=>__mobileState.hp),hp);assert.equal(await page.evaluate(()=>__mobileWorld.warning.visible),false);assert.equal(await page.evaluate(()=>__mobileState.quest),4);console.log('Thorn balance: defeating the caster cancels its pending impact');}finally{await t.context.close();}
}
module.exports={run};
if(require.main===module)(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.EMBERWILD_CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-webgl','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage']}),errors=[];try{await run(browser,errors);assert.deepEqual(errors,[]);}finally{await browser.close();}})().catch(e=>{console.error(e);process.exit(1);});
