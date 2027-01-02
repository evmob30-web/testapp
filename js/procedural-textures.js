/* Seeded surface detail for Emberwild. Bake in UV space once. No noise
 * sampling in the render loop, and no screen- or time-dependent grain. */
(function(root){
'use strict';
const {floor,round,abs,min,max,sin,cos,PI}=Math;
const size=256,tau=2*PI;
const clamp=t=>max(0,min(1,t));
const byte=x=>max(0,min(255,round(x)));
function randomSource(seed){
 let state=seed>>>0;
 return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
}

// Each octave repeats at the tile boundary, including the last interpolation
// interval. The quintic fade also matches the slope on both sides of the seam.
function octave(seed,nx,ny=nx){
 const random=randomSource(seed),grid=new Float32Array(nx*ny);
 for(let i=0;i<grid.length;i++)grid[i]=random()*2-1;
 const fade=t=>t*t*t*(t*(t*6-15)+10);
 return (u,v)=>{
  const x=u*nx,y=v*ny,i=floor(x),j=floor(y);
  const x0=i-nx*floor(i/nx),x1=(x0+1)%nx;
  const row=j-ny*floor(j/ny),y0=row*nx,y1=((row+1)%ny)*nx;
  const t=fade(x-i),a=grid[y0+x0]*(1-t)+grid[y0+x1]*t;
  const b=grid[y1+x0]*(1-t)+grid[y1+x1]*t;
  return a+(b-a)*fade(y-j);
 };
}
function fractal(seed,x,y=x){
 const base=octave(seed,x,y),mid=octave(seed+173,x*2,y*2),fine=octave(seed+391,x*4,y*4);
 return (u,v)=>.55*base(u,v)+.30*mid(u,v)+.15*fine(u,v);
}

// A burnished groove has both a dark cut and a bright lip. Wrap marks that
// cross the border, so even these individually placed scratches are tileable.
function scratches(random,count){
 const field=new Float32Array(size*size);
 function dab(x,y,amount){
  const i=floor(x),j=floor(y),fx=x-i,fy=y-j;
  for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){
   const k=((j+dy+size)%size)*size+(i+dx+size)%size;
   field[k]+=amount*(dx?fx:1-fx)*(dy?fy:1-fy);
  }
 }
 for(let i=0;i<count;i++){
  const x=size*random(),y=size*random(),a=random()*PI,len=5+floor(40*random()**3);
  const dx=cos(a),dy=sin(a),pressure=.33+random()*.64;
  for(let j=0;j<len;j++){
   const p=x+j*dx,q=y+j*dy,w=pressure*sin(PI*j/len);
   dab(p,q,-w);dab(p-dy,q+dx,w*.83);
  }
 }
 return field;
}

function steel(gold,blade=false){
 const random=randomSource(gold?5127:781),marks=scratches(random,gold?132:390);
 const tarnish=fractal(9173,5),hammer=fractal(62,23),brush=octave(1342,9,119);
 return (u,v,i,p)=>{
  const patina=tarnish(u,v),dents=hammer(u,v),scratch=marks[i];
  const grain=brush(u,v+.019*dents)+.46*(random()-.5);
  if(blade){
   // Follow the blade's taper. A recessed fuller ends just before the point.
   const x=abs(2*u-1),fuller=clamp((.24-x)*44)*clamp((v-.12-.44*x)*28);
   const bevel=clamp((x-.71)*32+.18*dents),lip=1-clamp(abs(x-.66)*45);
   const tone=181+58*bevel-57*fuller+28*lip+16*patina+11*dents+8*grain+57*scratch;
   p.r=tone-12;p.g=tone;p.b=tone+13;
   p.height=.6-.28*fuller-.22*bevel+.083*grain+.18*scratch;
   p.rough=.52+.17*fuller-.19*bevel+.11*patina-.09*scratch;
   return;
  }
  // Engraved lozenges between two narrow chased borders. The gilded
  // edging is intentionally quieter than the large silver plates.
  const wave=abs((u*6)%1-.5),dist=abs(v-.5);
  const line=abs(dist-.24*wave);
  const etch=(1-clamp(line*66))+.68*(1-clamp(abs(dist-.131)*78));
  const edge=(1-clamp(abs(line-.017)*90));
  const oxidation=clamp(.24-patina*1.25-dents*.32);
  const wear=.86*scratch-.53*oxidation-.62*etch+.24*edge;
  const tone=(gold?198:180)+(gold ? .55 : 1)*(37*patina+24*dents+12*grain+76*wear);
  p.r=tone-10*oxidation;p.g=tone;p.b=tone+(gold?-11:13)*oxidation;
  p.height=.56+.135*dents+.049*grain+.21*wear;
  p.rough=.52+.31*oxidation+.13*etch+.08*dents-.16*scratch;
 };
}
function leather(){
 const random=randomSource(2801),scuffs=scratches(random,95);
 const stain=fractal(183,5),hide=fractal(629,29),pores=octave(421,113);
 return (u,v,i,p)=>{
  const clouds=stain(u,v),grain=hide(u,v),pore=pores(u,v);
  const crease=(1-clamp(6*abs(grain+.13*pore)))**2;
  const worn=clamp(.12+.88*clouds+.41*grain+.63*scuffs[i]);
  const tone=146+47*clouds+31*grain+14*pore-37*crease+34*worn+12*(random()-.5);
  p.r=tone+8*worn;p.g=tone-5;p.b=tone-10-12*worn;
  p.height=.55+.19*grain+.109*pore-.25*crease+.14*scuffs[i];
  p.rough=.88-.34*worn+.1*crease+.05*pore;
 };
}
function cloth(){
 const dye=fractal(230,6),warp=octave(620,72,5),weft=octave(621,6,78);
 return (u,v,i,p)=>{
  const a=warp(u,v),b=weft(u,v),cloud=dye(u,v);
  const thread=cos(tau*48*u+.5*a)*cos(tau*48*v+.5*b);
  const twill=sin(tau*(24*u+24*v)+.49*cloud);
  const tone=161+41*cloud+11*(a+b)+17*thread+9*twill;
  p.r=tone;p.g=tone-3;p.b=tone-6;
  p.height=.49+.24*thread+.094*twill+.066*(a+b);
  p.rough=.89+.067*thread+.06*cloud;
 };
}
function skin(){
 const warmth=fractal(34979,5),grain=fractal(308,27),pores=octave(712,119);
 const random=randomSource(7361);
 return (u,v,i,p)=>{
  const blush=warmth(u,v),grainy=grain(u,v),pore=pores(u,v),speck=random();
  const freckle=clamp((grainy-.43)*3.2)*clamp((pore+.28)*2);
  const pit=clamp((.078-speck)*16);
  const tone=238+8*grainy+5*pore-14*pit+9*(speck-.5);
  p.r=tone+6*blush-15*freckle;p.g=tone-12*blush-28*freckle;p.b=tone-7*blush-30*freckle;
  p.height=.51+.096*pore+.078*grainy-.21*pit;
  p.rough=.85+.096*blush+.065*pore+.05*pit;
 };
}

const materials={
 skin:{make:skin,bump:.00045,rough:.80},
 leather:{make:leather,tile:0,paint:.49,bump:.0037,rough:1},
 cloth:{make:cloth,tile:1,paint:.80,bump:.0024,rough:1},
 blade:{make:()=>steel(false,true),bump:.00145,rough:.69},
 metal:{make:()=>steel(false),tile:2,paint:.32,bump:.00195,rough:.64},
 gold:{make:()=>steel(true),tile:3,paint:.59,bump:.00135,rough:.62}
};
const kinds={fabric:'cloth',trousers:'cloth',cape:'cloth',crimson:'cloth',leather:'leather',metal:'metal',gold:'gold',skin:'skin',blade:'blade'};

// Blend the original painted motif only into the colour. A dyed thread or
// painted highlight must not turn into a bump when the light moves.
function painted(atlas,tile){
 if(tile===undefined||!atlas||!root.document)return null;
 const canvas=root.document.createElement('canvas');canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d');if(!ctx?.getImageData)return null;
 const w=atlas.width/2,h=atlas.height/2;
 // DataTexture has its origin at the bottom, unlike a CanvasTexture.
 ctx.translate(0,size);ctx.scale(1,-1);
 ctx.drawImage(atlas,(tile%2)*w,floor(tile/2)*h,w,h,0,0,size,size);
 // Browsers with canvas readback blocked still get the generated material.
 try{return ctx.getImageData(0,0,size,size).data;}
 catch(error){if(error.name==='SecurityError')return null;throw error;}
}
function bake(T,kind,atlas){
 const config=materials[kind],paint=config.make(),base=painted(atlas,config.tile);
 const albedo=new Uint8Array(size*size*4),surface=new Uint8Array(albedo.length);
 const weight=base?config.paint:0,p={};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,k=i*4;
  paint((x+.5)/size,(y+.5)/size,i,p);
  albedo[k]=byte(p.r*(1-weight)+(base?base[k]*weight:0));
  albedo[k+1]=byte(p.g*(1-weight)+(base?base[k+1]*weight:0));
  albedo[k+2]=byte(p.b*(1-weight)+(base?base[k+2]*weight:0));
  // Three.js reads bump from red and roughness from green. Both are
  // linear and can share one GPU texture on WebGL 1 and 2.
  surface[k]=byte(p.height*255);surface[k+1]=byte(p.rough*255);
  albedo[k+3]=surface[k+3]=255;
 }
 function texture(bytes,channel){
  const map=new T.DataTexture(bytes,size,size);
  map.name='Emberwild/'+kind+'/'+channel;
  map.colorSpace=channel==='colour'?T.SRGBColorSpace:T.NoColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  return map;
 }
 return {colour:texture(albedo,'colour'),surface:texture(surface,'surface')};
}
const caches=new WeakMap();
function apply(T,m,atlas,role=m.name){
 const kind=Object.hasOwn(kinds,role)&&kinds[role];
 if(!kind)return false;
 if(!caches.has(T))caches.set(T,new Map());
 const cache=caches.get(T),config=materials[kind];
 const source=config.tile===undefined?null:atlas||null;
 if(cache.get(kind)?.source!==source)cache.set(kind,{source,...bake(T,kind,source)});
 const maps=cache.get(kind);
 m.map=maps.colour;m.bumpMap=maps.surface;m.roughnessMap=maps.surface;
 m.bumpScale=config.bump;m.roughness=config.rough;m.needsUpdate=true;
 return true;
}

// The valley and buildings already have painted canvases. Bake the new
// variation into those same surfaces without adding geometry or samplers.
const layers=new Map();
function weather(ctx,kind){
 if(!root.document||!ctx?.canvas)return;
 if(!layers.has(kind)){
  const canvas=root.document.createElement('canvas');canvas.width=canvas.height=size;
  const c=canvas.getContext('2d'),image=c?.createImageData?.(size,size);
  if(!image?.data)return;
  const wood=kind==='wood',stone=kind==='stone';
  const clouds=fractal(wood?473:stone?221:79,5);
  const grain=wood?fractal(775,45,5):fractal(841,27);
  const flecks=octave(973,103);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=(x+.5)/size,v=(y+.5)/size,k=4*(x+y*size);
   const patch=clouds(u,v),detail=grain(u,v),fine=flecks(u,v);
   let tone=128+111*patch+88*detail+37*fine;
   if(wood)tone+=39*sin(tau*(21*u+.27*patch+.085*detail));
   if(stone)tone-=86*(1-clamp(10*abs(patch+.19*detail)));
   image.data[k]=tone;image.data[k+1]=tone;image.data[k+2]=tone;
   image.data[k+3]=255;
  }
  c.putImageData(image,0,0);layers.set(kind,canvas);
 }
 const w=ctx.canvas.width,h=ctx.canvas.height,layer=layers.get(kind);
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='soft-light';
 ctx.globalAlpha=kind==='ground' ? .51 : .38;
 ctx.drawImage(layer,0,0,w,h);
 if(kind==='ground'){
  ctx.globalAlpha=.32;
  ctx.fillStyle=ctx.createPattern(layer,'repeat');ctx.fillRect(0,0,w,h);
 }
 ctx.restore();
}
root.EmberProceduralTextures={apply,weather,octave,fractal};
})(typeof window==='undefined'?globalThis:window);
