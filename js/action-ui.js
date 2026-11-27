/* Original Canvas ability art and availability feedback, read from existing game rules. */
(function(root){
'use strict';
const ids=['attack','magic','barrier','blink','heal','dodge'];
function status(s,id,t={}){
 const c=root.RPG.classConfig(s);let icon=id,name=id,remaining=0,duration=1,cost=0,level=0,reason=null;
 if(id==='attack'){icon=s.weapon==='staff'?'bolt':s.weapon==='bow'?'bow':'sword';name=s.weapon==='staff'?'Vonkbol':s.weapon==='bow'?'Boogschot':'Zwaardslag';remaining=t.attack||0;duration=s.weapon==='staff'?c.primary.cooldown:s.weapon==='bow'?.55:(root.EmberCombat.comboMoves[(t.combo||1)-1]?.cooldown||.36);cost=s.weapon==='staff'?c.primary.cost:0;}
 if(id==='magic'){icon=c.skill.kind==='frost'?'frost':c.skill.kind==='arrow'?'arrow':'spark';name=c.skill.name;remaining=t.magic||0;duration=c.skill.cooldown;cost=c.skill.cost||0;}
 if(id==='barrier'||id==='blink'){const p=root.EmberMage.powerStatus(s,id);name=p.name;level=p.level;remaining=p.remaining;duration=p.cooldown;cost=p.cost;reason=p.reason;}
 if(id==='heal'){name='Levensdrank';icon='potion';remaining=t.heal||0;duration=1;if(s.hp>=root.RPG.maxHp(s))reason='healthy';else if(s.potions<=0)reason='empty';}
 if(id==='dodge'){name='Ontwijkrol';icon='dodge';remaining=t.dodge||0;duration=c.dodge;}
 if(!reason&&t.rolling>0&&['attack','magic','barrier','blink'].includes(id))reason='rolling';if(!reason)reason=remaining>1e-5?'cooldown':cost>s.mana?'mana':null;
 const message=reason==='rolling'?'Tijdens rollen':reason==='level'?'Niveau '+level:reason==='class'?'Alleen voor Magiërs':reason==='cooldown'?remaining.toFixed(1)+' s herstel':reason==='mana'?'Te weinig mana':reason==='empty'?'Geen drank':reason==='healthy'?'Gezondheid vol':'Klaar';
 return {id,icon,name,remaining,duration,cost,level,reason,message,fraction:Math.min(1,Math.max(0,remaining/duration))};
}
function paint(canvas,kind){
 const c=canvas.getContext('2d'),palette={sword:['#61402d','#ffdd9b'],bow:['#264e3d','#b0e6a6'],bolt:['#233d68','#97dfff'],frost:['#24445e','#b6f2ff'],barrier:['#273e6b','#c9e4ff'],blink:['#453461','#d6b6ff'],potion:['#572e38','#ffc3b3'],dodge:['#314c4b','#d5eee1'],spark:['#5e3c26','#ffce72'],arrow:['#284e46','#a9f4df']},[base,light]=palette[kind]||palette.spark;
 canvas.width=canvas.height=96;canvas.className='action-icon';canvas.setAttribute('aria-hidden','true');c.clearRect(0,0,96,96);const g=c.createLinearGradient(0,0,96,96);g.addColorStop(0,base);g.addColorStop(1,'#111e29');c.fillStyle=g;c.fillRect(0,0,96,96);c.strokeStyle=light;c.lineWidth=3;c.globalAlpha=.25;c.beginPath();c.arc(48,48,35,0,Math.PI*2);c.stroke();c.globalAlpha=1;
 function path(points,fill=light,stroke='#17232c'){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
 if(kind==='sword'){path([[29,67],[62,21],[77,14],[75,32],[42,76]],'#d9e6df');path([[39,53],[55,67],[49,73],[33,60]],'#e4bc76');path([[35,63],[44,71],[28,86],[20,78]],'#9e6f4d');c.strokeStyle='#fff5c7';c.beginPath();c.moveTo(45,53);c.lineTo(69,23);c.stroke();}
 else if(kind==='bow'||kind==='arrow'){c.strokeStyle='#dab574';c.lineWidth=6;c.beginPath();c.moveTo(22,19);c.quadraticCurveTo(85,34,70,79);c.stroke();c.strokeStyle='#e2e1b0';c.lineWidth=2;c.beginPath();c.moveTo(22,19);c.lineTo(70,79);c.stroke();c.strokeStyle=light;c.lineWidth=4;c.beginPath();c.moveTo(23,72);c.lineTo(75,23);c.stroke();path([[74,17],[80,17],[80,34],[62,23]],light);if(kind==='arrow')path([[45,37],[56,37],[49,49],[58,48],[42,64],[46,51],[37,51]],'#e6ffde');}
 else if(kind==='frost'){c.strokeStyle=light;c.lineWidth=5;for(let i=0;i<6;i++){const a=i*Math.PI/3,dx=Math.cos(a),dy=Math.sin(a);c.beginPath();c.moveTo(48,48);c.lineTo(48+dx*31,48+dy*31);c.stroke();for(const sign of [-1,1]){c.beginPath();c.moveTo(48+dx*20,48+dy*20);c.lineTo(48+dx*22+Math.cos(a+sign*1.1)*10,48+dy*22+Math.sin(a+sign*1.1)*10);c.stroke();}}path([[48,35],[60,48],[48,61],[36,48]],'#e7ffff');}
 else if(kind==='barrier'){path([[48,14],[76,25],[71,59],[60,74],[48,83],[36,74],[25,59],[20,25]],'#78a2d1');path([[48,23],[66,30],[63,55],[56,66],[48,73],[40,66],[33,55],[30,30]],'#334c78');path([[48,29],[52,42],[65,46],[52,51],[48,65],[44,51],[31,46],[44,42]],'#f6edc5');}
 else if(kind==='blink'){for(const [x,a]of [[26,.3],[42,.55],[60,1]]){c.globalAlpha=a;path([[x,19],[x+20,48],[x,77],[x-8,66],[x+5,48],[x-8,30]],light);}c.globalAlpha=1;}
 else if(kind==='potion'){path([[37,17],[59,17],[58,34],[73,50],[72,72],[62,81],[34,81],[24,72],[23,50],[38,34]],'#c9ddd9');path([[31,51],[65,51],[64,70],[58,74],[38,74],[32,69]],'#e4797c');path([[36,12],[60,12],[60,23],[36,23]],'#bfa778');c.strokeStyle='#ffead4';c.lineWidth=3;c.beginPath();c.moveTo(33,43);c.lineTo(30,60);c.stroke();}
 else if(kind==='dodge'){c.strokeStyle=light;c.lineWidth=5;c.beginPath();c.arc(50,49,26,.5,5.6);c.stroke();path([[66,15],[80,28],[61,32]],light);for(let i=0;i<3;i++){c.globalAlpha=.5-i*.13;c.fillStyle=light;c.fillRect(15-i*3,42+i*10,28-i*5,3);}c.globalAlpha=1;path([[48,32],[61,47],[48,66],[36,49]],'#ecf6da');}
 else{const fire=kind==='bolt';path([[48,11],[58,35],[76,44],[61,57],[59,75],[43,85],[27,73],[23,55],[35,38]],light);path([[47,35],[55,50],[52,63],[41,70],[35,59]],fire?'#e6f9ff':'#fff4bc');}
 c.strokeStyle='#f2d8a8aa';c.lineWidth=2;c.strokeRect(1,1,94,94);
}
function create(doc){
 const $=id=>doc.getElementById(id),icons=new Map();
 function update(s,t){for(const id of ids){const b=$(id),p=status(s,id,t);if(icons.get(id)!==p.icon){const slot=$(id+'-art');slot.replaceChildren();const canvas=doc.createElement('canvas');paint(canvas,p.icon);slot.appendChild(canvas);icons.set(id,p.icon);}const angle=Math.round(p.fraction*360)+'deg';if(b.style.setProperty)b.style.setProperty('--cooldown',angle);else b.style['--cooldown']=angle;b.dataset.availability=p.reason||'ready';b.dataset.actionIcon=p.icon;b.title=p.name+' · '+p.message+(p.cost?' · '+p.cost+' mana':'');b.setAttribute('aria-label',b.title);$(id==='magic'?'magic-cd':id==='attack'?'attack-cd':id==='heal'?'potions':id+'-cd').textContent=p.reason==='cooldown'?p.remaining.toFixed(1)+' s':p.reason==='healthy'?'HP vol':p.reason==='mana'?'Mana tekort':p.reason==='rolling'?'Rol actief':p.reason?p.message:id==='heal'?s.potions+' over':p.cost&&(id==='barrier'||id==='blink')?p.cost+' mana':'Klaar';}}
 return {update};
}
root.EmberActionUI={ids,status,paint,create};
})(typeof window==='undefined'?globalThis:window);
