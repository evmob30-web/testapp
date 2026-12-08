/* Short collision-checked walks, stopped near the player; conversation reacts to saved progress. */
(function(root){
'use strict';
const homes={elin:{x:-3,z:17},bram:{x:8,z:19},mira:{x:6,z:25},rowan:{x:12,z:9},lyra:{x:-20,z:27}};
function greeting(s,id){
 const completed=q=>root.EmberQuests.status(s.journal,q)==='COMPLETED';
 if(id==='elin')return s.dungeon===3?'De wortels zijn rustig. Lindehaard zal je niet vergeten.':s.quest>=5?'Het licht boven de ruïne is terug. De vallei ademt weer.':s.quest>=2?'De wegen voelen veiliger dankzij jouw hulp.':'Een goede wachter houdt ook de kleine paden in het oog.';
 if(id==='rowan')return completed('wolf_plague')?'Je wolventanden hebben ons veel geleerd. Dank je voor je hulp.':'Ik houd de oostelijke bosrand in het oog. Neem de tijd om je voor te bereiden.';
 if(id==='lyra')return completed('mage_trial')?'De Sterrenweversstaf draagt weer helder licht. Je hebt hem verdiend.':completed('mage_step')?'Je beheerst nu ook de ruimte tussen de sterren.':completed('mage_spark')?'Je Vonkbol wordt met iedere oefening zekerder.':'Zelfs de kleinste vonk begint met aandacht.';
 if(id==='mira')return s.sideQuest===3?'Tovin is veilig thuis. Dat maakt het dorp weer een stuk warmer.':s.sideQuest===2?'Daar is Tovin! Wat ben ik blij hem weer te zien.':'Reizigers brengen altijd verhalen mee naar Lindehaard.';
 if(id==='tovin')return s.sideQuest>=2?'Fijn om weer tussen de huizen te lopen. Mira houdt me vast aan de bekende paden.':'Tussen de bomen leek ieder pad op het vorige.';
 if(id==='bram')return s.dungeon===3?'Sinds de grot tot rust kwam, durven de handelaars weer verder te reizen.':s.sideQuest===3?'Tovin haalt zijn kruiden weer zelf op. Goed werk, reiziger.':s.quest>=5?'Iedereen praat over de herstelde ruïne. Ik zorg voor de voorraad.':'Een volle reistas en een goede levensdrank maken een lange tocht makkelijker.';
 return '';
}
function create(world,{field}){
 const entries=new Map();let tick=0;
 for(const [id,npc]of world.npcActors){const h=homes[id]||{x:9,z:27},group=npc.actor.group,offset=npc.nameplate&&npc.nameplate.parent!==group?{x:npc.nameplate.position.x-group.position.x,y:npc.nameplate.position.y-group.position.y,z:npc.nameplate.position.z-group.position.z}:null;entries.set(id,{id,npc,home:{...h},position:{...h},offset,goal:null,index:0,wait:1.5+entries.size*.35,moved:0});}
 function homeFor(s,id){return id==='tovin'?(s.sideQuest>=2?{x:9,z:27}:{x:-23,z:-32}):homes[id];}
 function apply(s){
  for(const e of entries.values()){const h=homeFor(s,e.id);if(!h)continue;if(e.home.x!==h.x||e.home.z!==h.z){e.home={...h};e.position={...h};e.goal=null;e.wait=2;}
   const g=e.npc.actor.group;g.position.x=e.position.x;g.position.z=e.position.z;if(e.offset){e.npc.nameplate.position.set(g.position.x+e.offset.x,g.position.y+e.offset.y,g.position.z+e.offset.z);}
  }
 }
 function reset(s){tick=0;let offset=0;for(const e of entries.values()){const h=homeFor(s,e.id)||e.home;e.home={...h};e.position={...h};e.goal=null;e.index=0;e.wait=1.5+offset++*.4;e.moved=0;e.npc.actor.group.userData.npcWalking=false;}apply(s);}
 function update(dt,s){
  dt=Math.min(.05,Math.max(0,Number.isFinite(dt)?dt:0));if(s.area!=='valley'||!dt)return;tick+=dt;const f=field();
  for(const e of entries.values()){
   const g=e.npc.actor.group,near=Math.hypot(s.x-e.position.x,s.z-e.position.z)<6.2,canWalk=e.id!=='tovin'||s.sideQuest>=3;
   g.userData.npcWalking=false;if(!g.visible||near||e.npc.actor.talking||!canWalk)continue;
   if(e.wait>0){e.wait-=dt;continue;}
   if(!e.goal){for(let n=0;n<8;n++){const a=(e.index++%8)*Math.PI/4+([...e.id].reduce((n,c)=>n+c.charCodeAt(0),0)*.037),p={x:e.home.x+Math.cos(a)*1.05,z:e.home.z+Math.sin(a)*1.05};if(f.stand(p.x,p.z)&&f.clear(e.position,p)){e.goal=p;break;}}if(!e.goal){e.wait=3;continue;}}
   const dx=e.goal.x-e.position.x,dz=e.goal.z-e.position.z,d=Math.hypot(dx,dz),step=Math.min(d,.55*Math.max(0,Math.min(.05,dt))),next={x:e.position.x+dx/(d||1)*step,z:e.position.z+dz/(d||1)*step};
   if(!f.clear(e.position,next)){e.goal=null;e.wait=3;continue;}e.position=next;e.moved+=step;g.userData.npcWalking=step>.0001;g.userData.npcHeading=Math.atan2(dx,dz);if(d<.04){e.goal=null;e.wait=2.5+(e.index%3);}
  }apply(s);
 }
 return {update,apply,reset,entries,get elapsed(){return tick;}};
}
root.EmberVillageLife={homes,greeting,create};
})(typeof window==='undefined'?globalThis:window);
