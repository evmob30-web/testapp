const {test}=require('node:test'),assert=require('node:assert/strict');
require('../js/enemy-ai.js');
const AI=EmberEnemyAI,boss=extra=>({id:'boss',boss:true,homeX:0,homeZ:-53,attack:0,windup:0,mesh:{visible:true,position:{x:0,z:-53}},...extra});
test('Doornwachter notices ranged challengers after accepting his quest, while crystal collection keeps the previous safe distance',()=>{
 const e=boss();assert.equal(AI.active(e,0,-31,2),false);assert.equal(AI.active(e,0,-31,3),true);assert.equal(AI.active(e,0,-20,3),false);
 assert.equal(AI.active(e,-14,-43,2),false,'third crystal does not gain a new boss ambush');
 assert.equal(AI.active({...e,id:'rootboss'},0,-31,5),false,'the Wortelmoeder retains her existing sight/leash');
 AI.notifyHit(e,[e],0,-31);assert.equal(AI.active(e,0,-31,0),true,'an explicit early attack still engages the boss');
});
test('ranged pulse locks a copied point and leaves authored HP/damage and close combat alone',()=>{
 const e=boss({hp:280,damage:30}),player={x:2,z:-32},before=JSON.stringify(e),plan=AI.planThornPulse(e,player.x,player.z);
 assert.ok(plan);assert.deepEqual(plan.target,player);player.x=11;assert.equal(plan.target.x,2);assert.equal(JSON.stringify(e),before);
 assert.equal(plan.radius,2.6);assert.ok(plan.windup>=1);assert.ok(plan.cooldown>=4);
 assert.equal(AI.planThornPulse(e,0,-50),null);assert.equal(AI.planThornPulse(e,0,-26),null);assert.equal(AI.planThornPulse(e,0,-31,false),null);
 assert.equal(AI.planThornPulse(e,NaN,-31),null);assert.equal(AI.planThornPulse({...e,id:'rootboss'},0,-31),null);assert.equal(AI.planThornPulse({...e,boss:false},0,-31),null);
});
test('hits cannot shorten the separate ranged cooldown or interrupt an already committed warning',()=>{
 const e=boss();AI.ensure(e);const plan=AI.planThornPulse(e,0,-31);e.thornPulseCooldown=plan.cooldown;
 AI.notifyHit(e,[e],0,-31);e.attack=0;assert.equal(AI.planThornPulse(e,0,-31),null);assert.equal(e.thornPulseCooldown,4.5);
 AI.tick(e,4.4);assert.equal(AI.planThornPulse(e,0,-31),null);AI.tick(e,.1);assert.ok(AI.planThornPulse(e,0,-31));
 e.windup=1;assert.equal(AI.planThornPulse(e,0,-31),null);e.windup=0;e.pendingAttack='thorn-pulse';assert.equal(AI.planThornPulse(e,0,-31),null);
});
