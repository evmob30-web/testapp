/* Pooled visual outcomes and explicit target brackets. Does not calculate damage. */
(function(root){
'use strict';
const colors={hit:'#ffe1a1',miss:'#c3d0d7',blocked:'#a6d7ff',dodge:'#bfe9df',hurt:'#ff9d8d'},words={hit:'Raak',miss:'Gemist',blocked:'Geblokkeerd',dodge:'Ontweken',hurt:'Geraakt'};
function create(world,doc){
 const T=root.THREE,$=id=>doc.getElementById(id),geometry=new T.RingGeometry(.2,.28,20),spark=new T.OctahedronGeometry(.09),pool=[];
 for(let i=0;i<8;i++){const group=new T.Group(),material=new T.MeshBasicMaterial({color:colors.hit,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),ring=new T.Mesh(geometry,material);ring.rotation.x=-Math.PI/2;group.add(ring);for(let j=0;j<3;j++){const m=new T.Mesh(spark,material);m.position.set(Math.cos(j*2.094)*.3,.2,Math.sin(j*2.094)*.3);group.add(m);}group.visible=false;group.name='CombatImpact';world.scene.add(group);pool.push({group,material,life:0,max:.38});}
 const points=[];for(const x of [-1,1])for(const z of [-1,1])points.push(new T.Vector3(x*.68,0,z),new T.Vector3(x,0,z),new T.Vector3(x,0,z),new T.Vector3(x,0,z*.68));
 const brackets=new T.LineSegments(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:'#ffd7a0',transparent:true,opacity:.95,depthWrite:false}));brackets.name='CombatTargetBrackets';brackets.visible=false;world.scene.add(brackets);let remaining=0,last=null,sequence=0;
 function emit(kind,{x=0,z=0,amount=0}={}){
  if(!colors[kind])return;last={kind,x,z,amount,sequence:++sequence};remaining=1.25;
  const limit=(world.effectsQuality??1)<.5?4:8,entry=pool.slice(0,limit).find(p=>p.life<=0)||pool[sequence%limit];entry.life=entry.max;entry.group.position.set(x,.2,z);entry.group.scale.setScalar(.3);entry.material.color.set(colors[kind]);entry.material.opacity=.9;entry.group.visible=true;
  if(kind==='miss'||kind==='blocked')world.damageText?.(kind==='miss'?'MIS':'GEBLOKKEERD',x,z,colors[kind]);
  $('combat-result').textContent=words[kind]+(amount?' · '+amount:'');$('combat-result').dataset.outcome=kind;
 }
 function note(text){remaining=1.4;last={kind:'notice',text,sequence:++sequence};$('combat-result').textContent=text;$('combat-result').dataset.outcome='notice';}
 function update(dt,state,playing,enemy){
  $('combat-result').hidden=!playing||remaining<=0||!$('trial-hint').hidden||!$('auto-travel').hidden;
  if(playing){remaining=Math.max(0,remaining-dt);for(const p of pool){p.life=Math.max(0,p.life-dt);p.group.visible=p.life>0;if(p.life){const t=1-p.life/p.max;p.group.scale.setScalar(.3+t*1.8);p.group.position.y=.2+t*.7;p.material.opacity=(1-t)*.9;}}}else for(const p of pool)p.group.visible=false;
  const valid=playing&&enemy&&enemy.hp>0&&enemy.mesh.visible&&root.RPG.enemyVisible(state,enemy);brackets.visible=!!valid;
  if(valid){brackets.position.set(enemy.mesh.position.x,.16,enemy.mesh.position.z);brackets.scale.setScalar(enemy.boss?1.8:1.05);brackets.userData.instanceId=enemy.instanceId;brackets.userData.spawnId=enemy.id;}
 }
 function reset(){remaining=0;last=null;brackets.visible=false;for(const p of pool){p.life=0;p.group.visible=false;}}
 return {emit,note,update,reset,brackets,get last(){return last;},get active(){return remaining>0;},get activeEffects(){return pool.filter(p=>p.life>0).length;}};
}
root.EmberCombatFeedback={colors,words,create};
})(typeof window==='undefined'?globalThis:window);
