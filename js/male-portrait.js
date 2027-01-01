/* The player's adult male head. All dimensions below are in thousandths of
 * a game unit about the head joint. Built once from Emberwild's hm08 mesh. */
(function(root){
'use strict';
const kits=new WeakMap();
const clamp=x=>Math.max(0,Math.min(1,x));
function ramp(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
const bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
const mix=(a,b,t)=>a+(b-a)*t;
function randomSource(){let s=34979;return ()=>((s=s*16807%2147483647)-1)/2147483646;}

function shape(x,y,z){
 const a=Math.abs(x),front=ramp(24,160,z);
 // Keep the neck seam and skull, shorten the lower third and square the chin.
 const jaw=bell(y,-77,65)*ramp(22,122,z);
 const chin=bell(y,-135,46)*ramp(72,170,z);
 const orbit=bell(a,63,41)*bell(y,78,26)*front;
 const nose=bell(a,0,38)*bell(y,13,51)*ramp(208,248,z);
 const lips=bell(a,0,49)*bell(y,-61,34)*front;
 const seam=bell(y,-72,9)*bell(a,0,50)*front;
 const cheek=bell(a,102,34)*front;
 let w=x*(1+.029*jaw+.16*chin+.028*cheek*bell(y,34,32));
 w+=Math.sign(x)*(a-63)*.095*orbit;
 w-=x*(.085*nose+.098*bell(y,-69,28)*bell(a,0,76)*front);
 let h=y+12*ramp(-45,-170,y)*ramp(58,146,z);
 h+=lips*3+orbit*((y-77)*.003+(a-63)*.038);
 h+=4.5*bell(a,52,21)*bell(y,-73,14)*front-seam*(y+72)*.32;
 // Continuous dorsal line, a compact tip, philtrum and a softer labial ledge.
 let d=z+nose*(4*bell(y,35,27)-3*bell(y,-2,14));
 d+=cheek*(3*bell(y,33,31)-3.4*bell(y,-12,34));
 d+=chin*6-lips*1.6+seam*6.8+bell(a,0,35)*bell(y,-102,11)*front*3;
 d-=bell(a,0,5)*bell(y,-40,13)*front*1.8;
 d+=bell(a,9,5)*bell(y,-40,13)*front*1.4;
 d+=bell(a,0,14)*bell(y,52,23)*front*4;
 d-=bell(a,60,54)*bell(y,116,22)*front*5;
 return [w,h,d];
}

// Weld the UV islands before subdivision so the eyelid and ear seams stay shut.
// This head has its own continuous projection, independent of the body atlas.
function refine(skin,origin){
 const a=skin.attributes,vertices=[],id=[],weld=new Map();
 for(let i=0;i<a.position.count;i++){
  const p=[a.position.getX(i)*1000,(a.position.getY(i)-origin)*1000,a.position.getZ(i)*1000];
  const key=p.map(v=>Math.round(v*100)).join('/');
  if(!weld.has(key)){
   const weights=new Map();
   for(let j=0;j<4;j++){
    const k=4*i+j,v=a.skinWeight.array[k];
    if(v>0)weights.set(a.skinIndex.array[k],v);
   }
   weld.set(key,vertices.length);
   vertices.push({p:shape(...p),weights,neighbors:new Set()});
  }
  id.push(weld.get(key));
 }
 const count=vertices.length,edges=new Map(),index=[];
 function edge(a,b,c){
  const key=Math.min(a,b)*count+Math.max(a,b);
  if(!edges.has(key)){
   const A=vertices[a],B=vertices[b],weights=new Map();
   for(const v of [A,B])for(const [bone,w] of v.weights)weights.set(bone,(weights.get(bone)||0)+w*.5);
   A.neighbors.add(b);B.neighbors.add(a);
   edges.set(key,vertices.length);
   vertices.push({p:A.p.map((x,j)=>(x+B.p[j])*.5),weights,across:[],ends:[a,b]});
  }
  const i=edges.get(key);vertices[i].across.push(c);return i;
 }
 for(let i=0;i<skin.index.count;i+=3){
  const a=id[skin.index.getX(i)],b=id[skin.index.getX(i+1)],c=id[skin.index.getX(i+2)];
  if(a===b||b===c||a===c)continue;
  const ab=edge(a,b,c),bc=edge(b,c,a),ca=edge(c,a,b);
  index.push(a,ab,ca,ab,b,bc,bc,c,ca,ca,ab,bc);
 }
 // One Loop pass. Keep open borders, the neck attachment and lip closure.
 const positions=vertices.map(({p,neighbors,across})=>{
  const [,y,z]=p,strength=ramp(-188,-140,y)*(1-.55*bell(y,-70,6)*ramp(150,205,z));
  const others=neighbors||across;
  if(across?across.length!==2:neighbors.size===0)return p;
  const avg=[0,0,0];
  for(const k of others)for(let j=0;j<3;j++)avg[j]+=vertices[k].p[j];
  const n=others.size||others.length,weight=neighbors?(n===3?9/16:3/8):1/4;
  return p.map((v,j)=>mix(v,avg[j]/n,strength*weight));
 });
 return {positions,index,vertices,edges:edges.values()};
}

function meshData(){return {position:[],uv:[],color:[],skinIndex:[],skinWeight:[],index:[]};}
function vertex(data,p,uv,color,weights){
 const id=data.position.length/3;
 data.position.push(p[0]/1000,data.origin+p[1]/1000,p[2]/1000);
 data.uv.push(...uv);data.color.push(...color);
 if(weights){
  const pairs=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4);
  const sum=pairs.reduce((v,p)=>v+p[1],0);
  for(let i=0;i<4;i++){data.skinIndex.push(pairs[i]?.[0]||0);data.skinWeight.push((pairs[i]?.[1]||0)/sum);}
 }else if(data.bone!==undefined){data.skinIndex.push(data.bone,0,0,0);data.skinWeight.push(1,0,0,0);}
 return id;
}
function geometry(T,data){
 const g=new T.BufferGeometry();
 for(const [name,n] of [['position',3],['uv',2],['color',3],['skinWeight',4],['skinIndex',4]]){
  if(data[name].length)g.setAttribute(name,name==='skinIndex'?new T.Uint16BufferAttribute(data[name],4):new T.Float32BufferAttribute(data[name],n));
 }
 g.setIndex(data.index);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}

function skinTone(x,y,z){
 const a=Math.abs(x),front=ramp(70,170,z);
 // The inner wall of the mouth is visible through a narrow gap between
 // the lips. It receives no direct daylight, even in the preview studio.
 if(a<84&&y>-113&&y<-38&&z>0&&z<216-.009*a*a)return [.049,.016,.026];
 const spot=(u,v,w,h)=>bell(a,u,w)*bell(y,v,h)*front;
 const mouth=1-ramp(45,58,a),t=a/54;
 const line=-69+1.4*bell(a,21,17)-1.2*bell(a,47,6);
 const upper=line+(12+2*bell(a,11,7))*(1-t*t);
 const lower=line-15*(1-t*t);
 const lip=ramp(lower-3,lower+2,y)*ramp(upper+3,upper-2,y)*mouth*front;
 const ear=ramp(128,159,a)*ramp(69,26,z);
 const flush=spot(99,22,57,51)*.17+spot(0,-6,25,23)*.22+ear*.38;
 const orbit=spot(62,85,42,18)+.45*spot(61,62,38,9);
 const lid=85-7*((a-64)/34)**2;
 const rim=spot(63,lid,37,3.05)*.95+spot(62,lid+9,37,2.4)*.35;
 const beard=ramp(-12,-79,y)*ramp(-185,-121,y)*ramp(20,115,z)*(1-lip);
 const groove=spot(0,-99,35,7)*.15+spot(33,0,6,12)*.15+spot(51,-70,6,6)*.4+
  spot(36-(y+9)*.42,-27,4.7,30)*.135+spot(0,-28,18,11)*.19;
 const nostril=spot(21,-12,10,5.5)*ramp(256,240,z);
 const neck=ramp(195,126,z)*ramp(-60,-121,y);
 const hairline=ramp(198,246,y)*front+ramp(114,146,a)*ramp(65,164,y)*ramp(20,88,z);
 const shade=(1-.23*hairline)*(1-.64*neck)*(1-.39*ear*bell(y,42,38)*bell(z,1,16))*(1-.16*orbit)*(1-rim)*(1-groove)*(1-.78*nostril)*(1-.71*lip*bell(y,line,2.4))*
   (1-.13*beard)*(1-.14*spot(62,109,49,10))*(1-.23*ramp(-106,-181,y));
 const upperShade=lip*ramp(line-2,line+4,y);
 return [shade*(.93-.24*lip+.09*upperShade-.11*beard),
  shade*(.85-.65*flush-.43*lip+.06*upperShade-.09*orbit),
  shade*(1-.51*flush-.31*lip+.05*upperShade+.10*beard)];
}

// The hm08 cut under the jaw is irregular. Round that edge, then extend
// it into the collar with the same weighted neck attachment on every pose.
function neckline(data,result,bone){
 const next=new Map(),prev=new Map(),layers=new Map();
 for(const edge of result.edges){
  const v=result.vertices[edge];
  if(v.across.length!==1)continue;
  const [a,b]=v.ends;
  next.set(a,edge);next.set(edge,b);prev.set(b,edge);prev.set(edge,a);
 }
 let ring=new Map();
 for(const i of next.keys())ring.set(i,result.positions[i]);
 for(let k=0;k<8;k++){
  const smooth=new Map();
  for(const [i,p] of ring)smooth.set(i,p.map((v,j)=>.5*v+.25*(ring.get(prev.get(i))[j]+ring.get(next.get(i))[j])));
  ring=smooth;
 }
 for(const [i,[x,y,z]] of ring){
  const chain=[i],front=ramp(-10,110,z);
  for(let j=0;j<=4;j++){
   const t=j/4,width=.88-.073*Math.sin(t*Math.PI)+.21*t*t;
   const p=[x*width,mix(y-3,-248,t),z*(.92+.19*t*t)-8];
   const shade=(.36+.32*t-.16*front)*(1-.24*bell(Math.abs(x),42,21)*front);
   const color=[shade,shade*.82,shade*.92];
   if(j===0){
    data.position.splice(i*3,3,p[0]/1000,data.origin+p[1]/1000,p[2]/1000);
    data.color.splice(i*3,3,...color);
    data.uv.splice(i*2,2,x/182,p[1]/182);
   }else chain.push(vertex(data,p,[x/182,p[1]/182],color,new Map([[bone,1]])));
  }
  layers.set(i,chain);
 }
 for(const [a,b] of next){
  const u=layers.get(a),v=layers.get(b);
  for(let j=0;j<4;j++)data.index.push(v[j],u[j],u[j+1],v[j],u[j+1],v[j+1]);
 }
 // Smooth across the old shoulder cut, including its first six rows on
 // either side. Stay below the ear and behind the front of the jaw.
 const neighbors=new Map(),p=data.position;
 for(let j=0;j<data.index.length;j+=3)for(let k=0;k<3;k++){
  const i=data.index[j+k],z=p[3*i+2]*1000,y=(p[3*i+1]-data.origin)*1000;
  if(y>-60||y<-216||z>159)continue;
  if(!neighbors.has(i))neighbors.set(i,[]);
  neighbors.get(i).push(data.index[j+(k+1)%3]);
 }
 for(let pass=0;pass<12;pass++){
  const out=[];
  for(const [i,row] of neighbors){
   const z=p[3*i+2]*1000,y=(p[3*i+1]-data.origin)*1000;
   const blend=.68*ramp(-60,-102,y)*ramp(159,108,z);
   for(let c=0;c<3;c++){
    const mean=row.reduce((sum,k)=>sum+p[k*3+c],0)/row.length;
    out.push(mix(p[i*3+c],mean,blend));
   }
  }
  let k=0;
  for(const i of neighbors.keys())for(let c=0;c<3;c++)p[i*3+c]=out[k++];
 }
}

function sculpt(T,skin,origin,neck){
 const result=refine(skin,origin);
 const data={...meshData(),index:result.index,origin};
 for(let i=0;i<result.positions.length;i++){
  const p=result.positions[i],[x,y,z]=p;
  vertex(data,p,[(x+Math.sign(x)*Math.max(0,170-z)*.65)/182,y/182],skinTone(...p),result.vertices[i].weights);
 }
 neckline(data,result,neck);
 const face=geometry(T,data),n=face.attributes.normal;
 // Blend the sharp facing change in the closed lips into the outside normal
 // so a grazing light cannot create a bright stripe in the mouth crease.
 for(let i=0;i<result.positions.length;i++){
  const [x,y,z]=result.positions[i];
  if(y<-52&&y>-86&&Math.abs(x)<60&&z>192&&n.getZ(i)>-.25){
   const f=bell(y,-69,3.8)*ramp(60,40,Math.abs(x));
   const v=new T.Vector3().fromBufferAttribute(n,i);
   v.y*=1-.8*f;v.z+=f;v.normalize();
   n.setXYZ(i,v.x,v.y,v.z);
  }
 }
 return face;
}

// The three annuli meet on one cornea. Shared radii and matching angular
// samples mean the sclera cannot break through a flat iris when seen in profile.
function eyes(T,role,origin,bone){
 const data={...meshData(),origin,bone},segments=64;
 const pupil=4.75,iris=12.4,rx=33.2,ry=29.2,rz=33,cz=172.3,cy=77.4;
 const rings=role==='iris'?[pupil,6.1,7.8,9.3,10.6,11.4,12,iris]:
  role==='pupil'?[0,pupil]:[iris,15,19,23,26,28,28.9,29.2];
 for(const sign of [-1,1]){
  const cx=sign*63;
  let previous=[];
  for(const radius of rings){
   const ring=[];
   for(let i=0;i<(radius?segments:1);i++){
    const angle=i*2*Math.PI/segments,dx=radius*Math.cos(angle),dy=radius*Math.sin(angle);
    const depth=cz+rz*Math.sqrt(Math.max(0,1-(dx/rx)**2-(dy/ry)**2));
    const fiber=Math.sin(angle*29+radius*.17)*.09+Math.cos(angle*13-radius*.22)*.11+.056*Math.sin(angle*9);
    const shadow=1-.71*ramp(-6,7,dy);
    let color;
    if(role==='iris'){
     const v=(.38+fiber+.16*bell(radius,7,1.3))*(1-.87*ramp(10.3,12.1,radius))*shadow;
     color=[v*(1+.6*bell(radius,6,1)),v,v*1.04];
    }else if(role==='pupil')color=[.40,.32,.4];
    else{
     const corner=ramp(14,28,Math.abs(dx)),v=shadow*(.58-.36*corner);
     color=[v,v*(.94-.23*corner),v*(1-.2*corner)];
    }
    ring.push(vertex(data,[cx+dx,cy+dy,depth],[.5+dx/70,.5+dy/70],color));
   }
   for(let i=0;i<segments&&previous.length;i++){
    const j=(i+1)%segments;
    if(previous.length===1)data.index.push(previous[0],ring[i],ring[j]);
    else data.index.push(previous[i],ring[i],ring[j],previous[i],ring[j],previous[j]);
   }
   previous=ring;
  }
  // Pin-sized corneal reflections use the existing sclera draw call.
  if(role==='eye_white'){
   for(const [x,y,r,light] of [[4.7,2.4,1.56,2.5],[-5.7,-2.8,.66,1.15]]){
    const first=data.position.length/3;
    for(let i=-1;i<12;i++){
     const a=i/12*Math.PI*2,dx=x+(i<0?0:r*Math.cos(a)),dy=y+(i<0?0:r*Math.sin(a));
     const z=cz+rz*Math.sqrt(1-(dx/rx)**2-(dy/ry)**2)+.32;
     const v=i<0?light:light*.26;
     vertex(data,[cx+dx,cy+dy,z],[.5,.5],[v,v,v]);
     if(i>=0)data.index.push(first,first+1+i,first+1+(i+1)%12);
    }
   }
  }
 }
 const g=geometry(T,data),p=g.attributes.position,n=g.attributes.normal;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)*1000,y=(p.getY(i)-origin)*1000,z=p.getZ(i)*1000;
  const v=new T.Vector3((x-Math.sign(x)*63)/rx**2,(y-cy)/ry**2,(z-cz)/rz**2).normalize();
  n.setXYZ(i,v.x,v.y,v.z);
 }
 return g;
}

// The eyebrows follow the actual forehead triangles. Both sides retain the
// winding of the face, including when a viewer looks up from under the brow.
function brows(T,skin,origin){
 const p=skin.attributes.position,index=skin.index,g=meshData(),ids=new Map();
 g.origin=origin;
 function copy(i){
  if(ids.has(i))return ids.get(i);
  const x=p.getX(i)*1000,y=(p.getY(i)-origin)*1000,z=p.getZ(i)*1000;
  const id=vertex(g,[x,y,z+.45],[(Math.abs(x)-8)/120,(y-85)/55],[.34,.38,.42],new Map([[skin.attributes.skinIndex.getX(i),1]]));
  ids.set(i,id);return id;
 }
 for(let j=0;j<index.count;j+=3){
  const ids=[index.getX(j),index.getX(j+1),index.getX(j+2)];
  if(ids.some(i=>p.getZ(i)>.166&&p.getY(i)>origin+.091&&p.getY(i)<origin+.127&&Math.abs(p.getX(i))<.13))g.index.push(...ids.map(copy));
 }
 return geometry(T,g);
}
function browTexture(T){
 if(!root.document)return null;
 const canvas=root.document.createElement('canvas');canvas.width=768;canvas.height=352;
 const ctx=canvas.getContext('2d'),random=randomSource();
 ctx.scale(6.4,6.4);ctx.lineCap='round';
 for(let i=0;i<770;i++){
  const t=random(),h=1.2+Math.sin(Math.PI*(.17+.83*t))*5;
  const top=37.5-6*Math.sin(t*3.3)+t*t*5;
  const x=9+89*t,y=top+h*(random()*1.8-1)+random()*2;
  const dx=(3+random()*10)*(.55+.55*t),dy=-6+9*t+random()*3;
  ctx.lineWidth=.2+random()*.6;
  ctx.strokeStyle='rgba(255,255,255,'+(.34+random()*.58)+')';
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.38,y+dy*.65-2,x+dx,y+dy);ctx.stroke();
 }
 const map=new T.CanvasTexture(canvas);map.anisotropy=4;return map;
}
// Wrap each octave at its own period. Mipmaps filter out pores and fibres
// long before the player reaches the normal third-person camera distance.
function tile(T,size,paint){
 const data=new Uint8Array(size*size*4),random=randomSource();
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const rgb=paint(x,y,random);
  for(let i=0;i<3;i++)data[(y*size+x)*4+i]=Math.round(255*clamp(rgb[i]));
  data[(y*size+x)*4+3]=255;
 }
 const map=new T.DataTexture(data,size,size);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
 map.anisotropy=4;map.needsUpdate=true;return map;
}
function complexion(T){
 const random=randomSource(),size=256;
 const fields=[8,16,32,64,128].map(n=>{
  const grid=Float32Array.from({length:n*n},()=>random()-.5);
  const at=(x,y)=>grid[(x%n)+(y%n)*n];
  return (x,y)=>{
   const u=x*n/size,v=y*n/size,i=Math.floor(u),j=Math.floor(v),t=ramp(0,1,u-i);
   return mix(mix(at(i,j),at(i+1,j),t),mix(at(i,j+1),at(i+1,j+1),t),ramp(0,1,v-j));
  };
 });
 return tile(T,size,(x,y,random)=>{
  const blush=fields[0](x,y)*.09+fields[1](x,y)*.06;
  const grain=fields[2](x,y)*.075+fields[3](x,y)*.092+fields[4](x,y)*.091;
  const pore=random(),v=.86+grain+.12*(pore-.5)-(pore<.046?.127:0);
  return [v+.32*blush,v-blush,v-.53*blush];
 });
}

// Each row describes half a cross section, from the centre parting to the
// temple, above the ear and down behind it. The first and last rings tuck
// under the skin. Fibres flow lengthwise over the crown, never around it.
const comb=[
 [[0,223,191],[46,226,179],[83,236,150],[109,214,124],[120,169,112],[128,126,92],[137,86,67],[139,66,46]],
 [[0,255,209],[48,258,198],[90,255,171],[118,234,141],[140,184,114],[145,131,95],[148,89,67],[147,61,46]],
 [[0,306,203],[49,304,193],[92,290,169],[131,261,138],[150,217,102],[157,166,77],[156,119,51],[150,69,34]],
 [[0,341,135],[51,340,132],[99,316,110],[136,284,86],[158,239,62],[166,190,49],[166,144,26],[151,92,20]],
 [[0,351,43],[55,345,42],[103,324,33],[140,292,20],[162,252,11],[172,208,2],[169,154,-9],[152,101,0]],
 [[0,340,-56],[54,337,-55],[105,315,-56],[139,286,-54],[159,245,-59],[169,190,-61],[163,138,-49],[150,89,-10]],
 [[0,309,-130],[56,305,-127],[99,288,-122],[131,256,-116],[155,215,-115],[163,159,-108],[157,102,-84],[151,64,-15]],
 [[0,244,-205],[51,241,-201],[92,227,-192],[126,194,-184],[147,152,-165],[151,109,-143],[145,63,-100],[151,27,-16]],
 [[0,152,-231],[48,147,-227],[85,133,-214],[114,111,-193],[133,82,-164],[138,52,-131],[134,24,-95],[140,-9,-18]],
 [[0,65,-214],[42,60,-209],[75,46,-194],[100,29,-172],[115,12,-146],[123,-5,-117],[123,-19,-83],[121,-32,-12]],
 [[0,-23,-160],[37,-26,-156],[68,-32,-147],[86,-44,-131],[96,-55,-111],[103,-62,-89],[106,-58,-58],[109,-50,-12]],
 [[0,-98,-50],[31,-93,-48],[52,-85,-46],[65,-79,-41],[75,-72,-36],[83,-66,-30],[90,-60,-22],[96,-55,-13]]
];
function sweptHair(T,source,style){
 const g={...meshData(),origin:0},cols=112,rows=44;
 const control=comb.map(row=>{
  const points=row.map(p=>new T.Vector3(...p));
  const reflected=points.slice(1).reverse().map(v=>new T.Vector3(-v.x,v.y,v.z));
  return new T.CatmullRomCurve3([...reflected,...points],false,'catmullrom',.42);
 });
 const columns=Array.from({length:cols+1},(_,i)=>new T.CatmullRomCurve3(control.map(line=>line.getPoint(i/cols)),false,'catmullrom',.44));
 for(let row=0;row<=rows;row++)for(let col=0;col<=cols;col++){
  const t=row/rows,u=col/cols,s=u*2-1;
  const p=columns[col].getPoint(t);
  const mid=Math.sin(Math.PI*t),sweep=bell(t,.27,.25)*(1-s*s);
  const wave=u*2*Math.PI+.07*Math.sin(13*u+5*t)+t*.13;
  const bundle=.51*Math.sin(wave*22)+.27*Math.cos(wave*37)+.15*Math.sin(wave*50);
  p.x+=sweep*15+mid*s*bundle*1.6;
  p.y+=sweep*(bundle*2.6-s*7)+bell(t,.91,.08)*bundle*11;
  p.z+=(.45-t)*bundle*5;
  const shade=(.51+.115*bundle+.04*Math.sin(wave*9))*(.62+.38*ramp(.03,.20,t));
  vertex(g,p.toArray(),[u*3+.06*mid+bundle*.004,t],[shade,shade*.97,shade*.95]);
  if(row&&col){
   const b=row*(cols+1)+col,a=b-cols-1;
   g.index.push(a-1,a,b,a-1,b,b-1);
  }
 }
 // A few wisps along the receding contour and tucked behind the ears
 // break up the cut edge without needing a transparent second hair layer.
 const random=randomSource(),stride=cols+1;
 function sample(row,col){
  const i=Math.floor(row),j=Math.floor(col),x=col-j,t=row-i;
  const coord=(r,c,k)=>g.position[(r*stride+c)*3+k]*1000;
  return [0,1,2].map(k=>mix(mix(coord(i,j,k),coord(i,j+1,k),x),mix(coord(i+1,j,k),coord(i+1,j+1,k),x),t));
 }
 for(let i=0;i<486;i++){
  const side=i%2?1:-1,temple=i>325;
  const u=temple?cols-1-random()*.6:.1+random()*(cols-.2);
  const t=temple?3+random()*30:random()*.34;
  const length=3+random()*6,width=.21+random()*.63;
  const wave=random()-.5,shade=.18+random()*.44;
  for(let j=0;j<=5;j++){
   const f=j/5,s=Math.sin(f*Math.PI);
   const p=sample(t+length*f,temple?u-.85*s:u);
   const x=temple?side*Math.abs(p[0]):p[0],a=temple?side:2*u/cols-1;
   const h=s*(3+wave*3),b=g.position.length/3;
   const w=width*(1-.96*f);
   for(const e of [-1,1]){
    vertex(g,[x+h*a+(temple?0:e*w),p[1]+h*(1-a*a)+(temple?e*w:-1.9*(1-f)**2),p[2]+h*(1-t/17)+(temple?0:2*(1-f)**2)],
      [u/10+e*.002,f*.27],[shade,shade,shade]);
   }
   if(j)g.index.push(b-2,b-1,b,b,b-1,b+1);
  }
 }
 // Refit the original long locks or woven tail behind the new scalp.
 const tail=source.userData.lengthStart;
 if(tail){
  const offset=g.position.length/3,att=source.attributes,braid=style==='braid';
  for(let i=tail.vertex;i<att.position.count;i++){
   const y=att.position.getY(i),tight=ramp(-.16,.27,y);
   const p=braid?[att.position.getX(i)*.88,y*.90+.012,att.position.getZ(i)*.83+.031]:
    [att.position.getX(i)*(.80-.36*tight),y*.86-.062,att.position.getZ(i)*(.81-.26*tight)];
   const shade=att.color.getX(i)*.58;
   vertex(g,p.map(v=>v*1000),[att.uv.getX(i)*.24,att.uv.getY(i)],[shade,shade,shade]);
  }
  for(let j=tail.index;j<source.index.count;j++)g.index.push(offset+source.index.getX(j)-tail.vertex);
 }
 return geometry(T,g);
}
function fibers(T){
 const seed=randomSource(),N=512,values=Float32Array.from({length:N},()=>seed());
 return tile(T,N,(x,y,random)=>{
  const t=y/N*Math.PI*2;
  const u=x+2.25*Math.sin(t+x*.042)+1.2*Math.sin(t*2+x*.21)+.52*Math.cos(4*t+x*.17);
  const k=Math.floor(u),i=(k+N)%N;
  const strand=mix(values[i],values[(i+1)%N],u-k);
  const v=.26+.51*strand+.32*(random()-.5)+.05*Math.sin(x*.71+t);
  return [v,v,v];
 });
}

function kit(T){
 if(kits.has(T))return kits.get(T);
 const parts=new Map(),textures=new Map();
 function part(role,skin,origin,bone,neck){
  if(parts.has(role))return parts.get(role);
  let g;
  if(role==='skin')g=sculpt(T,skin,origin,neck);
  else if(role==='hair')g=brows(T,part('skin',skin,origin,bone,neck),origin);
  else g=eyes(T,role,origin,bone);
  g.userData.malePortrait=true;parts.set(role,g);return g;
 }
 function texture(name,build){
  if(!textures.has(name))textures.set(name,build(T));
  return textures.get(name);
 }
 function material(base){
  const m=base.clone(),role=m.name;
  m.metalness=0;
  if(role==='hair'){
   m.map=texture('brow',browTexture);m.bumpMap=null;
   m.transparent=true;m.depthWrite=false;m.roughness=1;
  }else if(role==='skin'){
   m.map=texture('skin',complexion);m.bumpMap=m.map;
   m.bumpScale=.00025;m.roughness=.68;
  }else{
   if(role==='eye_white')m.color.set('#f5efec');
   m.roughness=.23;
  }
  return m;
 }
 // Swap the single existing hair batch on this actor. Do not change the
 // shared material that the NPCs and other body choice still use.
 function hairstyle(look,options){
  if(!look?.groups||!root.EmberHeroArt)return;
  const style=root.EmberAppearance.styles.includes(options.hairStyle)?options.hairStyle:'short';
  const male=options.bodyType!=='female';
  if(male&&!look.fittedMaterial){
   const map=texture('strands',fibers);
   look.fittedMaterial=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.00052,roughness:.84,vertexColors:true,side:T.DoubleSide});
  }
  if(male)look.fittedMaterial.color.set(root.EmberAppearance.hairColors[options.hairColor]||root.EmberAppearance.hairColors.auburn);
  for(const [name,group] of Object.entries(look.groups)){
   group.visible=name===style;
   const mesh=group.children[0];
   if(male&&group.visible&&!group.userData.fittedHair){
    if(!parts.has(name))parts.set(name,sweptHair(T,mesh.geometry,name));
    group.userData.fittedHair={geometry:mesh.geometry,material:mesh.material,scale:group.scale.clone(),offset:group.position.clone()};
    mesh.geometry=parts.get(name);mesh.material=look.fittedMaterial;
    group.scale.setScalar(1);group.position.set(0,0,0);group.rotation.set(0,0,0);
   }else if(!male&&group.userData.fittedHair){
    const original=group.userData.fittedHair;
    mesh.geometry=original.geometry;mesh.material=original.material;
    group.position.copy(original.offset);group.scale.copy(original.scale);
    delete group.userData.fittedHair;
   }
  }
 }
 const result={part,material,hairstyle};kits.set(T,result);return result;
}
root.EmberMalePortrait={kit};
})(typeof window==='undefined'?globalThis:window);
