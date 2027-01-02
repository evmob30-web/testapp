const {test}=require('node:test');
const assert=require('node:assert/strict');
const THREE=require('../vendor/three.min.js');
require('../js/procedural-textures.js');
const {octave,fractal,apply}=globalThis.EmberProceduralTextures;

test('seeded noise tiles in both directions with matching slopes',()=>{
 for(const field of [octave,fractal]){
  const noise=field(73,5,11),same=field(73,5,11),other=field(72,5,11);
  assert.notEqual(noise(.4,.25),other(.4,.25));
  for(let i=-40;i<40;i++){
   const x=i/32,y=i/64,v=noise(x,y);
   assert.ok(Math.abs(v)<=1);
   assert.equal(v,same(x,y));
   assert.equal(v,noise(x-2,y+7));
   // Cross the seam in each axis, including from negative coordinates.
   const h=1e-6;
   for(const at of [t=>noise(x,t),t=>noise(t,y)]){
    const left=(at(1)-at(1-h))/h,right=(at(h)-at(0))/h;
    assert.ok(Math.abs(left-right)<1e-4);
   }
  }
 }
});

function material(role,T=THREE){
 const m=new THREE.MeshStandardMaterial({name:role});
 assert.equal(apply(T,m),true);return m;
}
function spread(texture,channel){
 const bytes=texture.image.data;
 let lo=255,hi=0;
 for(let i=channel;i<bytes.length;i+=4){
  lo=Math.min(lo,bytes[i]);hi=Math.max(hi,bytes[i]);
 }
 return hi-lo;
}
test('each family has reproducible colour, independent relief and roughness, and filtered mipmaps',()=>{
 const nextEngine={...THREE},colours=new Set();
 for(const role of ['skin','metal','gold','leather','fabric','blade']){
  const m=material(role),copy=material(role,nextEngine);
  const {map,bumpMap,roughnessMap}=m;
  assert.equal(map.colorSpace,THREE.SRGBColorSpace);
  assert.equal(bumpMap.colorSpace,THREE.NoColorSpace);
  assert.strictEqual(bumpMap,roughnessMap);
  assert.notStrictEqual(bumpMap,map);
  assert.ok(m.bumpScale>0&&m.roughness>0&&m.roughness<=1);
  assert.ok(spread(map,0)>20&&spread(bumpMap,0)>20&&spread(roughnessMap,1)>20,role);
  colours.add(map);
  for(const key of ['map','bumpMap']){
   const t=m[key];
   assert.equal(t.wrapS,THREE.RepeatWrapping);assert.equal(t.wrapT,THREE.RepeatWrapping);
   assert.equal(t.generateMipmaps,true);
   assert.equal(t.minFilter,THREE.LinearMipmapLinearFilter);
   assert.equal(t.image.width,256);assert.equal(t.image.height,256);
   assert.notStrictEqual(t,copy[key]);
   assert.deepEqual(t.image.data,copy[key].image.data);
  }
 }
 assert.equal(colours.size,6);
});
test('a shared tile does not copy the class dye or touch unrelated materials',()=>{
 const cloth=material('fabric');
 cloth.color.set('#436243');
 for(const role of ['fabric','trousers','cape','crimson']){
  const m=material(role);
  assert.strictEqual(m.map,cloth.map);
  assert.strictEqual(m.bumpMap,cloth.bumpMap);
  assert.notEqual(m.color.getHex(),cloth.color.getHex());
 }
 const untouched={name:'iris',map:'eyes'};
 assert.equal(apply(THREE,untouched),false);
 assert.deepEqual(untouched,{name:'iris',map:'eyes'});
});
