const {test}=require('node:test'),assert=require('node:assert/strict');
require('../js/core.js');require('../js/loot.js');require('../js/equipment.js');require('../js/adventure-data.js');require('../js/quest-system.js');require('../js/encounters.js');
const guards=RPG.dungeonEnemies.filter(e=>e.id==='d1'||e.id==='d3');
function storyHero(classId){const s=RPG.fresh(classId);s.level=4;s.quest=5;s.dungeon=1;s.kills=['boss'];s.equipped='thorn';EmberEquipment.syncRewards(s);assert.ok(EmberEquipment.equip(s,'ember_shoulders'));return s;}
test('level-four story equipment needs a full sword combo or several bolts against ordinary root guards',()=>{
 const guardian=storyHero('guardian'),mage=storyHero('mage'),damage=RPG.damage(guardian),bolt=RPG.spellDamage(mage);
 const firstTwo=damage+Math.round(damage*1.2),fullCombo=firstTwo+Math.round(damage*1.65);
 for(const guard of guards){assert.ok(guard.hp>firstTwo,'first two sword hits must leave a target for the finisher');assert.ok(guard.hp<=fullCombo,'one full story-gear combo should still suffice');const bolts=Math.ceil(guard.hp/bolt);assert.ok(bolts>=3&&bolts<=5,'staff users need a short, sustainable exchange');}
});
test('fresh and runtime guard definitions agree while the existing damage and rewards remain modest',()=>{
 const s=RPG.fresh();for(const guard of guards){const definition=EmberEncounters.spawnDefinitions.get(guard.id);assert.equal(definition.stats.hp,guard.hp);assert.equal(s.encounters.spawns[guard.id].hp,guard.hp);assert.equal(definition.stats.damage,14);assert.equal(definition.stats.xp,35);assert.deepEqual(definition.stats.gold,[14,14]);}
 assert.ok(guards[1].hp>guards[0].hp);assert.equal(EmberAdventureData.enemyDefinitions.root_guard.hp,guards[0].hp);
});
test('existing damage, identities and chapter progress survive restore; only the next life receives full new health',()=>{
 const s=storyHero('mage');s.area='roots';s.x=100;s.z=-20;s.gold=73;s.xp=19;s.kills.push('d2');s.caveKey=true;s.encounters.spawns.d1.hp=41;const identity=s.encounters.spawns.d1.instanceId;
 const r=RPG.restore(JSON.stringify(s));assert.equal(r.encounters.spawns.d1.hp,41);assert.equal(r.encounters.spawns.d1.instanceId,identity);assert.equal(r.gold,73);assert.equal(r.xp,19);assert.equal(r.caveKey,true);assert.equal(r.quest,5);assert.equal(r.dungeon,1);
 EmberEncounters.defeat(r.encounters,r.journal,'d1');const dead=r.encounters.spawns.d1;EmberEncounters.tick(r.encounters,dead.respawnAt-r.encounters.clock);assert.equal(r.encounters.spawns.d1.hp,guards[0].hp);assert.notEqual(r.encounters.spawns.d1.instanceId,identity);assert.equal(r.gold,73);assert.equal(r.xp,19);
});
