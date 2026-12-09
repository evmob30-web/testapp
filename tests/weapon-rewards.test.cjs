const {test}=require('node:test'),assert=require('node:assert/strict'),T=require('../vendor/three.min.js');
for(const name of ['core','loot','equipment','adventure-data','quest-system','encounters','weapon-rewards','hero-art','character-rig','mage','archery'])require('../js/'+name+'.js');
const W=EmberWeaponRewards,clone=s=>JSON.parse(JSON.stringify(s)),earned=id=>{const s=RPG.fresh(id);s.quest=4;s.kills.push('boss');return s;};
test('each class earns only its own fixed weapon, and cannot equip one before the boss is defeated',()=>{
 for(const id of ['guardian','mage','ranger']){const fresh=RPG.fresh(id);assert.equal(W.earned(fresh),null);assert.equal(W.equip(fresh),false);const s=earned(id),reward=W.earned(s);assert.equal(reward.kind,RPG.classConfig(s).starter);assert.ok(W.equip(s));assert.equal(s.weapon,reward.kind);assert.equal(RPG.weaponName(s),reward.name);assert.equal(W.equip(s),false);}
 assert.equal(RPG.setStaff(earned('ranger'),'thorn'),false);assert.equal(RPG.setBow(earned('guardian'),'thorn'),false);
});
test('comparison reflects level, armor and charged arrow rounding without changing the hero or rewards',()=>{
 for(const id of ['guardian','mage','ranger']){const s=earned(id);s.level=8;s.gold=86;s.xp=12;s.hp=37;s.armorOwned.push('ember_helm');s.armorEquipped.head='ember_helm';const before=clone(s),c=W.comparison(s);assert.deepEqual(s,before);assert.equal(c.difference.damage,W.earned(s).bonus);assert.ok(c.next.maxDamage>=c.next.damage);assert.ok(W.equip(s));assert.equal(s.hp,37);assert.equal(s.gold,86);assert.equal(s.xp,12);assert.equal(W.comparison(s).equipped,true);assert.equal(s.lootBag.length,0);assert.equal(s.kills.length,1);}
});
test('old completed saves gain access without replaying the boss, and chosen weapons survive reload',()=>{
 for(const id of ['guardian','mage','ranger']){const old=earned(id);old.quest=5;old.dungeon=3;old.kills.push('rootboss');old.amulet=true;delete old.staffId;delete old.bowId;const s=RPG.restore(old);assert.ok(W.earned(s));assert.ok(W.equip(s));const restored=RPG.restore(JSON.stringify(s));assert.equal(RPG.weaponName(restored),W.earned(s).name);assert.equal(W.comparison(restored).equipped,true);assert.equal(restored.dungeon,3);}
});
test('the optional Starweaver staff remains stronger and is never automatically replaced',()=>{
 const s=earned('mage');s.journal.quests.mage_trial={status:'COMPLETED',objectives:{}};assert.ok(RPG.setStaff(s,'starweaver'));const before=clone(s),comparison=W.comparison(s);assert.equal(comparison.difference.damage,-4);assert.equal(comparison.current.name,'Sterrenweversstaf');assert.deepEqual(s,before);assert.equal(RPG.restore(s).staffId,'starweaver');assert.ok(W.equip(s));assert.equal(s.staffId,'thorn');assert.ok(RPG.setStaff(s,'starweaver'));
});
test('old completed bow training retains its damage, and completing training never downgrades a selected reward bow',()=>{
 const old=RPG.fresh('ranger');old.bowQuest=2;old.bowPractice=['t1','t2','t3'];delete old.bowId;const migrated=RPG.restore(old);assert.equal(migrated.bowId,'forest');assert.equal(RPG.bowBonus(migrated),6);
 const s=earned('ranger');s.bowQuest=1;s.bowPractice=['t1','t2','t3'];W.equip(s);assert.ok(RPG.finishBow(s));assert.equal(s.bowId,'thorn');assert.equal(RPG.bowBonus(s),8);assert.equal(RPG.finishBow(s),false);assert.ok(RPG.setBow(s,'forest'));assert.equal(RPG.bowBonus(s),6);assert.ok(RPG.setBow(s,'starter'));assert.equal(RPG.bowBonus(RPG.restore(s)),0,'an explicit lower weapon choice is saved');
 const fresh=RPG.fresh('ranger');fresh.bowQuest=1;fresh.bowPractice=['t1','t2','t3'];assert.ok(RPG.finishBow(fresh));assert.equal(fresh.bowId,'forest');assert.equal(W.earned(RPG.fresh('ranger')),null);
});
test('reward staff and bow variants preserve hand anchors and reset cleanly when switching weapons',()=>{
 const rig=EmberCharacterRig.create(T),staff=EmberMage.attach(T,rig),bow=EmberArchery.attach(T,rig);staff.setClass('mage');staff.setWeapon('staff');rig.group.position.set(5,0,-8);rig.group.rotation.y=1.1;
 for(const id of ['thorn','starweaver','starter','thorn']){staff.setStaff(id);rig.animate(0,false,0,{weapon:'staff'});staff.update(0,0);assert.equal(staff.staff.userData.staffId,id);assert.equal(staff.staff.getObjectByName('DoornstafCrown').visible,id==='thorn');assert.ok(staff.staff.getWorldPosition(new T.Vector3()).distanceTo(rig.palmWorld('r'))<1e-6);assert.ok(staff.muzzle().distanceTo(staff.gem.getWorldPosition(new T.Vector3()))<1e-6);}
 for(const id of ['thorn','forest','starter','thorn']){bow.setBow(id);rig.animate(0,false,0,{weapon:'bow'});bow.prepareShot(1,.1);assert.equal(bow.bow.userData.weaponId,id);assert.equal(bow.bow.getObjectByName('DoornboogCrest').visible,id==='thorn');assert.ok(bow.bow.getWorldPosition(new T.Vector3()).distanceTo(rig.palmWorld('l'))<1e-6);}
});
