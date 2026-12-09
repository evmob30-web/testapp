const {test}=require('node:test'),assert=require('node:assert/strict');
require('../js/core.js');require('../js/loot.js');require('../js/adventure-data.js');require('../js/quest-system.js');require('../js/encounters.js');
const E=EmberEncounters,D=EmberAdventureData,Q=EmberQuests,id='gray-east-1',clone=s=>JSON.parse(JSON.stringify(s));
test('every spawn grows in level, health and damage; authored boss floors and definitions remain intact',()=>{
 const original=clone(D.spawns);
 for(const spawn of D.spawns){let hp=0,damage=0;for(const heroLevel of [1,5,10,20]){const stats=E.statsFor(spawn.id,heroLevel);assert.equal(stats.level,Math.max(spawn.stats.level,heroLevel));assert.ok(stats.maxHp>=hp);assert.ok(stats.damage>=damage);hp=stats.maxHp;damage=stats.damage;}assert.ok(E.statsFor(spawn.id,20).maxHp>spawn.stats.hp);}
 assert.deepEqual(D.spawns,original);assert.equal(E.statsFor('boss',1).level,5);assert.equal(E.statsFor('rootboss',1).level,7);
 assert.deepEqual(E.statsFor(id,8),{level:8,maxHp:178,damage:16,damageMultiplier:1.98});
 assert.equal(E.statsFor(id,Infinity).level,1);assert.equal(E.statsFor(id,-50).level,1);assert.equal(E.statsFor(id,999).level,20);assert.equal(E.statsFor(id,4.9).level,4);assert.equal(E.statsFor('missing',20),null);
});
test('an actual hero level-up scales untouched enemies but neither heals nor raises engaged or wounded enemies',()=>{
 const hero=RPG.fresh(),s=hero.encounters,engaged='gray-east-2',wounded='gray-east-3';E.lock(s,engaged);s.spawns[wounded].hp=21;
 RPG.reward(hero,60,0);assert.equal(hero.level,2);E.setPlayerLevel(s,hero.level);
 assert.equal(E.prepare(s,id,hero.level),true);assert.equal(s.spawns[id].hp,73);assert.equal(s.spawns[id].level,2);
 assert.equal(E.prepare(s,engaged,hero.level),false);assert.equal(s.spawns[engaged].hp,55);assert.equal(s.spawns[engaged].level,1);
 assert.equal(E.prepare(s,wounded,hero.level),false);assert.equal(s.spawns[wounded].hp,21);assert.equal(s.spawns[wounded].scaleLocked,true);
 const loaded=RPG.restore(clone(hero));for(const target of [engaged,wounded]){E.prepare(loaded.encounters,target,20);assert.deepEqual(loaded.encounters.spawns[target],s.spawns[target]);}
 assert.equal(E.prepare(s,id,2,true),false);assert.equal(s.spawns[id].scaleLocked,true);assert.equal(E.prepare(s,id,20),false);
});
test('a corpse retains its death level, loot, identity and deadline; its next life uses the latest hero level',()=>{
 const s=E.fresh(5),j=Q.fresh();Q.accept(j,'wolf_plague','rowan');const dead=E.defeat(s,j,id,{roll:()=>0}),before=clone(dead);E.setPlayerLevel(s,10);assert.equal(E.prepare(s,id,10),false);
 const loaded=E.restore(clone(s),10);assert.deepEqual(loaded.spawns[id],before);assert.equal(loaded.playerLevel,10);const tooth=E.available(loaded,j,id).find(r=>r.kind==='quest');assert.ok(E.claim(loaded,j,id,tooth.id).ok);assert.equal(E.claim(loaded,j,id,tooth.id).ok,false);
 E.tick(loaded,before.respawnAt);const next=loaded.spawns[id];assert.equal(next.level,10);assert.equal(next.hp,E.statsFor(id,10).maxHp);assert.equal(next.scaleLocked,false);assert.equal(next.generation,2);assert.notEqual(next.instanceId,before.instanceId);assert.equal(next.corpse,null);
});
test('legacy saves preserve exact wounds and rewards while untouched and missing spawns can scale',()=>{
 const hero=RPG.fresh();hero.level=8;hero.gold=91;hero.quest=2;const raw=clone(hero);delete raw.encounters.playerLevel;
 for(const spawn of D.spawns){delete raw.encounters.spawns[spawn.id].level;delete raw.encounters.spawns[spawn.id].scaleLocked;}
 raw.encounters.spawns[id].hp=13;delete raw.encounters.spawns['gray-east-3'];const s=RPG.restore(raw);assert.equal(s.gold,91);assert.equal(s.quest,2);assert.equal(s.encounters.spawns[id].hp,13);E.prepare(s.encounters,id,8);assert.equal(s.encounters.spawns[id].level,1);
 assert.ok(E.prepare(s.encounters,'gray-east-2',8));assert.equal(s.encounters.spawns['gray-east-2'].hp,178);assert.equal(s.encounters.spawns['gray-east-3'].level,8);
});
test('snapshots retain damage and scaling locks, and characters never share encounter state',()=>{
 const a=E.fresh(6),b=E.fresh(2),runtime={id,hp:79,max:E.statsFor(id,6).maxHp,mesh:{position:{x:4,z:9}}};E.snapshot(a,[runtime]);assert.equal(a.spawns[id].scaleLocked,true);assert.equal(a.spawns[id].hp,79);E.prepare(a,id,12);assert.equal(a.spawns[id].hp,79);assert.equal(b.spawns[id].level,2);assert.equal(b.spawns[id].hp,73);
 const restored=E.restore(clone(a),12);assert.equal(restored.spawns[id].hp,79);assert.equal(restored.spawns[id].level,6);
});
test('projectiles and special boss attacks use the same level multiplier as ordinary strikes',()=>{
 for(const spawn of D.spawns){for(const heroLevel of [1,10,20]){const stats=E.statsFor(spawn.id,heroLevel),enemy={definition:spawn.stats,level:stats.level};assert.equal(E.attackDamage(enemy,spawn.stats.damage),stats.damage);assert.equal(E.attackDamage(enemy,40),Math.round(40*stats.damageMultiplier));}}
 assert.equal(E.attackDamage({level:20},26),26,'legacy enemies without a definition keep their existing damage');
});
