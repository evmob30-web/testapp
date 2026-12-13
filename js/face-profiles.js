/* Original, localized facial sculpture over the existing CC0 anatomical meshes.
 * Eyes, eyelids and brows use the same deformation. Nothing runs per frame. */
(function(root){
'use strict';
const femaleNPCs=new Set(['elin','mira','lyra']);
const bases={
 male:{jaw:1.19,chin:1.16,chinLength:.010,chinDepth:.008,cheek:1.015,nose:1.13,noseDepth:.008,browDepth:.012,browHeight:-.004,browWeight:1.30,eyeWidth:.99,eyeHeight:.98,eyeDepth:.0045,eyeTilt:0,eyeSpacing:1,mouth:1,smile:0,age:0,scar:0},
 female:{jaw:.89,chin:.82,chinLength:-.003,chinDepth:0,cheek:1.06,nose:.92,noseDepth:-.003,browDepth:.002,browHeight:.003,browWeight:.83,eyeWidth:1.045,eyeHeight:1,eyeDepth:.0015,eyeTilt:.002,eyeSpacing:1.015,mouth:1.035,smile:.001,age:0,scar:0}
};
const identities={
 hero:{},
 elin:{jaw:.91,cheek:1.095,nose:.96,eyeHeight:.97,eyeTilt:.003,browWeight:.94},
 mira:{jaw:.99,chin:.95,cheek:1.17,nose:1.05,eyeSpacing:1.035,eyeHeight:1.04,smile:.005,age:.14},
 lyra:{jaw:.85,chin:.78,cheek:1.025,nose:.88,noseDepth:.004,eyeWidth:1.06,eyeHeight:.96,browHeight:.006,age:.25},
 bram:{jaw:1.28,chin:1.24,cheek:1.12,nose:1.26,noseDepth:.010,eyeSpacing:1.035,browWeight:1.38,smile:.003,age:.32},
 tovin:{jaw:1.04,chin:1.025,chinLength:.017,cheek:.94,nose:1.07,noseDepth:.018,eyeWidth:.97,eyeHeight:.90,browWeight:1.16,age:1},
 rowan:{jaw:1.14,chin:1.12,chinLength:.016,cheek:.97,nose:1.17,noseDepth:.014,browDepth:.017,browWeight:1.45,eyeHeight:.90,age:.55,scar:1}
};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function smooth(a,b,v){v=clamp((v-a)/(b-a));return v*v*(3-2*v);}
const bell=(v,c,r)=>Math.exp(-(((v-c)/r)**2));
function bodyType(profile='hero',selected='male'){
 if(profile!=='hero'&&Object.hasOwn(identities,profile))return femaleNPCs.has(profile)?'female':'male';
 return selected==='female'?'female':'male';
}
function resolve(profile='hero',selected='male'){
 if(!Object.hasOwn(identities,profile))profile='hero';
 const sex=bodyType(profile,selected);
 return {...bases[sex],...identities[profile],id:profile,sex,key:profile+'/'+sex};
}
function landmarks(model){
 const points=model.parts.iris.position,scale=100000;
 // The authoring pipeline writes two 50-vertex iris discs, centre first.
 const eyes=[0,150].map(i=>({x:points[i]/scale,y:points[i+1]/scale,z:points[i+2]/scale}));
 const white=model.parts.eye_white.position;
 for(const eye of eyes){const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<white.length;i+=3)if(Math.sign(white[i])===Math.sign(eye.x))for(let j=0;j<3;j++){min[j]=Math.min(min[j],white[i+j]/scale);max[j]=Math.max(max[j],white[i+j]/scale);}eye.radius=min.map((v,j)=>(max[j]-v)/2);eye.centerZ=(min[2]+max[2])/2;}
 const skin=model.parts.skin.position;let nose={x:0,y:0,z:-Infinity};
 for(let i=0;i<skin.length;i+=3)if(skin[i+2]/scale>nose.z)nose={x:skin[i]/scale,y:skin[i+1]/scale,z:skin[i+2]/scale};
 return {eyes,eyeY:(eyes[0].y+eyes[1].y)/2,nose};
}
function sculpt(x,y,z,l,p,role='skin'){
 if(role==='iris'||role==='pupil'){
  const eye=l.eyes[x<0?0:1],pupil=role==='pupil';
  x=eye.x+(x-eye.x)*(pupil?.72:.70);y=eye.y+(y-eye.y)*(pupil?.49:.68);
  // Coloured surfaces follow the eyeball instead of floating as flat discs in
  // front of the eyelids. This also keeps the iris at an adult proportion.
  const r=eye.radius,zRadius=Math.sqrt(Math.max(.05,1-((x-eye.x)/r[0])**2-((y-eye.y)/r[1])**2));
  z=eye.centerZ+r[2]*zRadius+(pupil?.0012:.0007);
 }
 const originalX=x,originalY=y,originalZ=z;
 const front=smooth(-.015,.12,z),face=front*smooth(l.eyeY-.29,l.eyeY-.23,y)*(1-smooth(l.eyeY+.14,l.eyeY+.21,y));
 const jaw=bell(y,l.eyeY-.135,.082)*face;
 const cheeks=bell(y,l.eyeY-.035,.043)*face;
 const chin=bell(y,l.eyeY-.215,.041)*bell(x,0,.068)*face;
 x*=1+(p.jaw-1)*jaw+(p.cheek-1)*cheeks;
 x+=(p.chin-1)*originalX*chin;
 y-=p.chinLength*chin;
 z+=p.chinDepth*chin;
 const nose=bell(originalX,0,.033)*bell(originalY,l.nose.y,.047)*smooth(l.nose.z-.055,l.nose.z-.012,originalZ);
 x+=originalX*(p.nose-1)*nose;
 z+=p.noseDepth*nose;
 const eyeSurface=role==='skin'?front:1;
 for(const eye of l.eyes){
  const mask=bell(originalX,eye.x,.040)*bell(originalY,eye.y,.031)*eyeSurface;
  x+=((originalX-eye.x)*(p.eyeWidth-1)+eye.x*(p.eyeSpacing-1))*mask;
  y+=((originalY-eye.y)*(p.eyeHeight-1)+p.eyeTilt*Math.sign(eye.x)*(originalX-eye.x)/.035)*mask;
  const brow=bell(originalX,eye.x,.044)*bell(originalY,eye.y+.038,.021)*front;
  z+=p.browDepth*brow;y+=p.browHeight*brow;
  if(role==='hair')y+=(originalY-eye.y-.038)*(p.browWeight-1)*brow;
 }
 const mouth=bell(originalY,l.eyeY-.151,.025)*bell(originalX,0,.057)*front;
 x+=originalX*(p.mouth-1)*mouth;
 y+=p.smile*bell(Math.abs(originalX),.035,.021)*mouth;
 // Slightly hollow temples and settled lower cheeks distinguish older faces.
 z-=p.age*.006*bell(Math.abs(originalX),.105,.035)*bell(originalY,l.eyeY-.066,.035)*front;
 if(['eye_white','iris','pupil'].includes(role))z+=p.eyeDepth;
 return [x,y,z];
}
function tint(x,y,z,l,p){
 const front=smooth(.105,.18,z),underEyes=l.eyes.reduce((v,e)=>Math.max(v,bell(x,e.x,.038)*bell(y,e.y-.022,.009)),0);
 const cheekFold=bell(Math.abs(x),.043,.010)*bell(y,l.eyeY-.12,.040);
 const shade=1-p.age*(underEyes*.16+cheekFold*.10)*front;
 const lip=bell(y,l.eyeY-.151,.009)*bell(x,0,.035)*front;
 const scar=p.scar*bell(x,.080,.028)*bell(y,l.eyeY-.032-(x-.080)*.75,.0028)*front;
 return [shade+scar*.07,shade-lip*.055-scar*.025,shade-lip*.040-scar*.035];
}
root.EmberFaces={bodyType,resolve,landmarks,sculpt,tint};
})(typeof window==='undefined'?globalThis:window);
