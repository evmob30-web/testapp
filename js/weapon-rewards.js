/* Fixed class weapons earned in the main story; comparison uses live RPG stats. */
(function(root){
'use strict';
const rewards=Object.freeze({
 guardian:Object.freeze({id:'thorn',kind:'sword',name:'Doornlicht',bonus:18,description:'Het sterrenlicht van de ruïne vormt een zwaard voor de beschermer van Lindehaard.'}),
 mage:Object.freeze({id:'thorn',kind:'staff',name:'Doornstaf',bonus:8,description:'Levend hout omsluit een mintgroene lichtkern. Een staf voor de magie van het woud.'}),
 ranger:Object.freeze({id:'thorn',kind:'bow',name:'Doornboog',bonus:8,description:'Een boog van donker wortelhout, met een lichtgevende greep en mintgroene accenten.'})
});
function earned(s){return Object.hasOwn(rewards,s.classId)&&s.kills.includes('boss')?rewards[s.classId]:null;}
function equip(s){const r=earned(s);if(!r||comparison(s).equipped)return false;return r.kind==='staff'?root.RPG.setStaff(s,r.id):r.kind==='bow'?root.RPG.setBow(s,r.id):root.RPG.equip(s,r.id);}
function weaponStats(s,kind){const R=root.RPG;if(kind==='staff')return {id:R.staffId(s),name:R.staffName(s),damage:R.spellDamage(s),maxDamage:R.spellDamage(s)};if(kind==='bow')return {id:R.bowId(s),name:R.bowName(s),damage:R.arrowDamage(s,0),maxDamage:R.arrowDamage(s,1.2)};return {id:s.equipped,name:R.swordName(s),damage:R.damage(s),maxDamage:R.damage(s)};}
function comparison(s){
 const reward=earned(s);if(!reward)return null;const current=weaponStats(s,reward.kind),copy={...s};
 if(reward.kind==='staff')root.RPG.setStaff(copy,reward.id);else if(reward.kind==='bow')root.RPG.setBow(copy,reward.id);else root.RPG.equip(copy,reward.id);
 const next=weaponStats(copy,reward.kind);return {reward,current,next,difference:{damage:next.damage-current.damage,maxDamage:next.maxDamage-current.maxDamage},equipped:s.weapon===reward.kind&&current.id===reward.id};
}
function create(doc,callbacks){
 const $=id=>doc.getElementById(id),el=(tag,text,className)=>{const n=doc.createElement(tag);if(text!==undefined)n.textContent=text;if(className)n.className=className;return n;},signed=n=>(n>=0?'+':'')+n;
 function card(container,s,modal){
  const c=comparison(s);container.replaceChildren();container.hidden=!c;if(!c)return;
  const r=c.reward;container.dataset.weaponReward=r.name;
  const header=el('div',undefined,'weapon-reward-heading'),icon=el('canvas');root.EmberActionUI.paint(icon,r.kind==='staff'?'bolt':r.kind);const words=el('div');words.append(el('small','VASTE CLASSBELONING · '+root.RPG.classConfig(s).name),el('h3',r.name));header.append(icon,words);container.append(header,el('p',r.description));
  const grid=el('div',undefined,'weapon-stat-grid'),format=w=>w.damage===w.maxDamage?w.damage+' schade':w.damage+'–'+w.maxDamage+' schade';
  for(const [label,w]of [['Je huidige '+({sword:'zwaard',staff:'staf',bow:'boog'}[r.kind]),c.current],['Je beloning',c.next]]){const box=el('div');box.append(el('small',label),el('b',w.name),el('strong',format(w)));grid.append(box);}container.append(grid);
  const difference=el('p',c.equipped?'Uitgerust':r.kind==='bow'?signed(c.difference.damage)+' gewone / '+signed(c.difference.maxDamage)+' geladen pijlschade':signed(c.difference.damage)+(r.kind==='staff'?' spreukschade':' zwaardschade'),'weapon-difference');difference.dataset.better=String(c.difference.maxDamage>0);difference.setAttribute('role','status');container.append(difference);
  container.append(el('p',c.difference.maxDamage<0?'Je huidige wapen doet meer schade. Kies dit voorwerp alleen als je wilt wisselen.':'Deze vergelijking gebruikt jouw niveau en huidige uitrusting.','weapon-reward-note'));
  const button=el('button',c.equipped?'Uitgerust':'Rust '+r.name+' uit','primary');button.type='button';button.id=modal?'reward-equip':'reward-inventory-equip';button.disabled=c.equipped;button.onclick=callbacks.equip;container.append(button);
 }
 function render(s){card($('reward-card'),s,true);card($('class-weapon-reward'),s,false);}
 $('reward-close').onclick=callbacks.close;
 return {render,show(s){render(s);$('weapon-reward').hidden=false;($('reward-equip').disabled?$('reward-close'):$('reward-equip')).focus?.();}};
}
root.EmberWeaponRewards={rewards,earned,equip,weaponStats,comparison,create};
})(typeof window==='undefined'?globalThis:window);
