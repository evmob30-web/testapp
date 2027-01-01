/* Device-wide graphics preferences. Physics, visibility and enemy rules stay unchanged. */
(function(root){
'use strict';
const storageKey='emberwild-graphics-v1',own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const descriptions={auto:'Past de beeldkwaliteit aan je besturing en scherm aan.',low:'Meer snelheid, met een zachter beeld en minder decoratieve effecten.',balanced:'Een balans tussen scherpte en vloeiend spelen.',high:'Scherper beeld en meer effecten; vraagt meer van je apparaat.'};
function profile(mode='auto',{touch=false,device='phone',dpr=1}={}){
 const mobile=touch,phone=mobile&&device==='phone';if(!own(descriptions,mode))mode='auto';
 const cap=mode==='low'?(mobile?.85:1):mode==='balanced'?(phone?1.1:mobile?1.25:1.4):mode==='high'?(phone?1.5:mobile?1.6:2):(phone?1.2:mobile?1.35:1.6);
 return {mode,ratio:Math.max(.5,Math.min(Number.isFinite(dpr)?dpr:1,cap)),shadows:mode!=='low',shadowSize:mode==='high'?1024:mode==='auto'&&!mobile?1024:512,effects:mode==='low'?.4:mode==='balanced'?.8:mode==='auto'&&mobile?.75:1,description:descriptions[mode]};
}
function create(renderer,world,doc,env=root){
 const $=id=>doc.getElementById(id);let mode='auto',last='',context={};try{const raw=JSON.parse(env.localStorage?.getItem(storageKey)||'null');if(raw?.version===1&&own(descriptions,raw.mode))mode=raw.mode;}catch(_){}
 function apply(info=context){context=info;const p=profile(mode,info),key=JSON.stringify(p);$('quality-mode').value=mode;$('quality-description').textContent=p.description;if(key===last)return p;last=key;
  renderer.setPixelRatio(p.ratio);const changed=renderer.shadowMap.enabled!==p.shadows;renderer.shadowMap.enabled=p.shadows;
  const sun=world.scene.children.find(n=>n.isDirectionalLight&&n.castShadow);if(sun&&sun.shadow.mapSize.x!==p.shadowSize){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(p.shadowSize,p.shadowSize);sun.shadow.needsUpdate=true;}
  if(changed)world.scene.traverse(n=>{for(const m of (Array.isArray(n.material)?n.material:n.material?[n.material]:[]))m.needsUpdate=true;});world.setEffectsQuality?.(p.effects,p.mode);return p;
 }
 function set(value){mode=own(descriptions,value)?value:'auto';try{env.localStorage?.setItem(storageKey,JSON.stringify({version:1,mode}));}catch(_){}return apply();}
 return {apply,set,get mode(){return mode;}};
}
root.EmberGraphicsQuality={storageKey,descriptions,profile,create};
})(typeof window==='undefined'?globalThis:window);
