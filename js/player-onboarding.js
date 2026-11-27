/* Optional, per-character lessons driven by real gameplay events. No rewards or combat rules. */
(function(root){
'use strict';
const steps=['move','camera','target','dodge','hit'];
function fresh(){return {version:1,status:'offer',step:0,progress:0};}
function restore(raw){
 if(!raw||raw.version!==1)return {version:1,status:'skipped',step:0,progress:0};
 const status=['offer','active','complete','skipped'].includes(raw.status)?raw.status:'skipped';
 return {version:1,status,step:Math.max(0,Math.min(steps.length,Number.isFinite(raw.step)?Math.floor(raw.step):0)),progress:Number.isFinite(raw.progress)?Math.max(0,Math.min(2,raw.progress)):0};
}
function start(s){s.onboarding={...fresh(),status:'active'};return s.onboarding;}
function skip(s){s.onboarding={...restore(s.onboarding),status:'skipped'};}
function event(s,type,amount=1,playing=true){
 const p=s.onboarding;if(!playing||p?.status!=='active'||steps[p.step]!==type)return false;
 const threshold=type==='move'?2:type==='camera'?.35:1;
 if(!Number.isFinite(amount)||amount<=0||type==='move'&&amount>.5)return false;
 p.progress+=amount;if(p.progress<threshold)return false;p.step++;p.progress=0;if(p.step===steps.length)p.status='complete';return true;
}
function instruction(s,touch){
 const step=steps[s.onboarding?.step],weapon=s.weapon;
 return {
  move:['Leer bewegen',touch?'Sleep de joystick en loop een paar stappen.':'Loop een paar stappen met WASD of de pijltjestoetsen.'],
  camera:['Kijk om je heen',touch?'Veeg over het vrije rechterdeel om de camera te draaien.':'Houd de rechtermuisknop vast en sleep om rond te kijken.'],
  target:['Kies een vijand',touch?'Tik op een levende vijand, of gebruik Doelwit.':'Druk op Tab om een levende vijand te kiezen.'],
  dodge:['Gebruik je ontwijkrol',touch?'Gebruik Rol. De korte ontwijkrol beschermt je tijdens de beweging.':'Druk op Spatie voor een ontwijkrol in je looprichting.'],
  hit:['Raak je doelwit',weapon==='bow'?(touch?'Houd Aanval vast en laat los om een pijl te schieten.':'Houd 1 vast en laat los om een pijl te schieten.') :weapon==='staff'?(touch?'Gebruik Vonkbol om je gekozen vijand te raken.':'Druk op 1 om een Vonkbol naar je gekozen vijand te schieten.'):(touch?'Loop dichterbij of tik op Aanval om je gekozen vijand te benaderen en te raken.':'Loop naar je gekozen vijand en druk op 1 om te slaan.')]
 }[step]||['Uitleg afgerond','Je bent klaar om het woud te verkennen.'];
}
function createView(doc,callbacks){
 const $=id=>doc.getElementById(id);let signature='';$('tutorial-start').onclick=callbacks.start;$('tutorial-later').onclick=callbacks.skip;$('tutorial-skip').onclick=callbacks.skip;
 function update(s,touch,playing){const p=s.onboarding||restore(),next=[p.status,p.step,touch,playing,s.weapon].join('/');if(signature===next)return;signature=next;(doc.documentElement||$('hud')).dataset.onboarding=playing?p.status:'none';$('tutorial-offer').hidden=!playing||p.status!=='offer';$('tutorial-card').hidden=!playing||p.status!=='active';if(p.status==='active'){const [title,text]=instruction(s,touch);$('tutorial-step').textContent=(p.step+1)+' / '+steps.length;$('tutorial-title').textContent=title;$('tutorial-text').textContent=text;}}
 return {update};
}
root.EmberOnboarding={steps,fresh,restore,start,skip,event,instruction,createView};
})(typeof window==='undefined'?globalThis:window);
