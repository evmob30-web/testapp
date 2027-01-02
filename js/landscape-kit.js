/* Shared mesh authoring tools. All sweeps, colour ramps and UVs are baked once.
 * An assembly emits one indexed mesh per surface, including its little details. */
(function(root){
'use strict';
const tau=2*Math.PI;
function sequence(seed){
 return ()=>{seed=seed*16807%2147483647;return (seed-1)/2147483646;};
}
function kit(T){
 const point=(x,y,z)=>new T.Vector3(x,y,z),up=point(0,1,0),right=point(1,0,0);
 const colors=new Map(),materials=new Map(),tiles=new Map();
 function tint(hex){
  if(!colors.has(hex))colors.set(hex,new T.Color(hex));
  return colors.get(hex);
 }
 function canvas(size){
  const c=document.createElement('canvas');c.width=c.height=size;return c;
 }
 function texture(c,repeat=false){
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=1;
  if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping;
  return map;
 }
 // Both material sheets are local. Geometry remains readable if decoding fails.
 const sheet=(url,names)=>new Promise(resolve=>{
  if(!root.Image||!url){resolve(false);return;}
  const img=new root.Image();
  img.onload=()=>{
   const w=img.naturalWidth/2,h=img.naturalHeight/2;
   for(const [i,name] of names.entries()){
    const c=canvas(512),ctx=c.getContext('2d');
    ctx.drawImage(img,(i%2)*w+3,Math.floor(i/2)*h+3,w-6,h-6,0,0,512,512);
    if(name==='wood'||name==='bark')root.EmberProceduralTextures?.weather(ctx,'wood');
    if(['stone','slab','cliff'].includes(name))root.EmberProceduralTextures?.weather(ctx,'stone');
    tiles.set(name,texture(c,true));
   }
   for(const [name,m] of materials)applyMap(name,m);
   resolve(true);
  };
  img.onerror=()=>resolve(false);
  img.src=url;
 });
 const ready=Promise.all([
  sheet(root.EmberLandscapeAtlas,['wood','roof','stone','moss']),
  sheet(root.EmberCavernAtlas,['slab','cliff','bark','portal'])
 ]).then(results=>results.every(Boolean));
 function applyMap(name,m){
  const tile=tiles.get(name);
  if(!tile||m.map===tile)return;
  m.map=tile;
  m.color.setScalar(({wood:1.32,bark:1.15,stone:1.38,roof:1.75,moss:1.6,slab:2.1,cliff:2.0})[name]||1);
  if(name==='portal'){
   m.emissiveMap=tile;m.emissive.set('#e5feff');m.color.setScalar(.32);
  }
  m.needsUpdate=true;
 }
 function material(name){
  if(materials.has(name))return materials.get(name);
  const metal=name==='bronze',unlit=name==='light';
  const opts={vertexColors:true,side:T.DoubleSide};
  const m=unlit?new T.MeshBasicMaterial(opts):metal?
   new T.MeshStandardMaterial({...opts,roughness:.49,metalness:.38}):new T.MeshLambertMaterial(opts);
  if(name==='portal'){m.emissive.set('#54bfb9');m.emissiveIntensity=.9;}
  m.name='Landschap/'+name;materials.set(name,m);applyMap(name,m);return m;
 }
 // Coordinate frames are local to the model. A separate colour per ring bakes
 // ambient occlusion into creases, the foot of a tree, under an eave, etc.
 function form(){
  const pos=[],rgb=[],uv=[],tri=[];
  let frame=null;
  function vertex(x,y,z,hex,shade,u,v){
   if(frame){const p=point(x,y,z).applyMatrix4(frame);x=p.x;y=p.y;z=p.z;}
   const c=tint(hex);pos.push(x,y,z);rgb.push(c.r*shade,c.g*shade,c.b*shade);uv.push(u,v);
   return pos.length/3-1;
  }
  function quad(a,b,c,d,hex,base=1,top=base,s=1,t=1){
   const i=vertex(...a,hex,base,0,0);vertex(...b,hex,base,s,0);vertex(...c,hex,top,s,t);vertex(...d,hex,top,0,t);
   tri.push(i,i+1,i+2,i,i+2,i+3);
  }
  // [x,y,z,radius,shade] controls. Parallel transport avoids twisting bark
  // around a near-vertical, leaning branch. Cap normals have independent rims.
  function sweep(path,hex,n=7,{depth=1,rough=0,phase=0,repeat=1,caps=true}={}){
   const first=pos.length/3,step=n+1;
   let axis=null;
   for(let j=0;j<path.length;j++){
    const [x,y,z,r,value=1]=path[j],a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)];
    const along=point(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    if(!axis||Math.abs(axis.dot(along))>.98)axis=(Math.abs(along.x)>.85?up:right).clone();
    axis.addScaledVector(along,-axis.dot(along)).normalize();
    const side=point().crossVectors(along,axis);
    for(let i=0;i<=n;i++){
     const angle=tau*(i%n)/n+phase,k=1+rough*(.6*Math.cos(3*angle+phase)+.4*Math.cos(5*angle-j*.45));
     const s=r*k*Math.cos(angle),t=r*k*Math.sin(angle)*depth;
     const id=vertex(x+s*axis.x+t*side.x,y+s*axis.y+t*side.y,z+s*axis.z+t*side.z,hex,value*(1+rough*Math.cos(angle*4)),i/n,(j/(path.length-1))*repeat);
     if(j&&i)tri.push(id-step-1,id-step,id,id-step-1,id,id-1);
    }
   }
   if(caps)for(const end of [0,path.length-1]){
    const start=pos.length/3;
    for(let k=0;k<n;k++){
     const i=first+end*step+k;
     pos.push(pos[i*3],pos[i*3+1],pos[i*3+2]);rgb.push(rgb[i*3],rgb[i*3+1],rgb[i*3+2]);
     uv.push(.5+.5*Math.cos(tau*k/n),.5+.5*Math.sin(tau*k/n));
    }
    for(let k=1;k<n-1;k++)tri.push(start,start+(end?k:k+1),start+(end?k+1:k));
   }
  }
  function column(x,y,z,r,h,hex,n=8){
   sweep([[x,y,z,r,.64],[x,y+h,z,r,1]],hex,n);
  }
  function box(x,y,z,w,h,d,hex){
   const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2;
   quad([l,b,f],[r,b,f],[r,t,f],[l,t,f],hex,.73,1);
   quad([r,b,k],[l,b,k],[l,t,k],[r,t,k],hex,.73,1);
   quad([r,b,f],[r,b,k],[r,t,k],[r,t,f],hex,.73,1);
   quad([l,b,k],[l,b,f],[l,t,f],[l,t,k],hex,.73,1);
   quad([l,t,f],[r,t,f],[r,t,k],[l,t,k],hex);
   quad([r,b,f],[l,b,f],[l,b,k],[r,b,k],hex,.55);
  }
  function arc(x,y,z,w,h,r,hex,start=0,end=Math.PI,steps=12,sides=5){
   const path=[];
   for(let j=0;j<=steps;j++){const a=start+(end-start)*j/steps;path.push([x+w*Math.cos(a),y+h*Math.sin(a),z,r]);}
   sweep(path,hex,sides,{caps:end-start<tau-.001});
  }
  function geometry(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(tri);g.computeVertexNormals();g.computeBoundingSphere();return g;
  }
  return {quad,sweep,column,box,arc,geometry,setFrame(m){frame=m;},get count(){return tri.length/3;}};
 }
 function assembly(){
  const parts=new Map();
  function use(surface){
   if(!parts.has(surface))parts.set(surface,form());
   return parts.get(surface);
  }
  function finish(parent,name,cast=true){
   const group=new T.Group();group.name=name;
   const stats={triangles:0,batches:0};
   for(const [surface,f] of parts)if(f.count){
    const m=new T.Mesh(f.geometry(),material(surface));m.name=name+'/'+surface;
    m.receiveShadow=surface!=='light';m.castShadow=cast&&m.receiveShadow;
    group.add(m);stats.triangles+=f.count;stats.batches++;
   }
   group.userData.budget=stats;parent.add(group);parts.clear();return group;
  }
  return {use,finish};
 }
 return {T,tau,sequence,texture,canvas,form,assembly,material,tiles,ready};
}
root.EmberLandscapeKit={kit,sequence};
})(globalThis);
