/* Schemerwoud. Paint directly on the existing terrain, keeping all its
 * elevations, boundary vertices and colour IDs available for ray tests. */
(function(root){
'use strict';
function ground(kit,terrain,trees,houses,well){
 const {T,canvas,texture,sequence,tau}=kit;
 const size=2048,land=canvas(size),p=land.getContext('2d'),rand=sequence(6725);
 const g=terrain.geometry,v=g.attributes.position,uv=[],grain=[];
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),z=v.getZ(i);
  uv.push((x+85)/170,1-(z+115)/190);grain.push(x/5,z/5);
 }
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('uv1',new T.Float32BufferAttribute(grain,2));
 function wash(x,z,w,h,color,amount){
  p.save();p.translate(x,z);p.scale(w,h);
  const a=p.createRadialGradient(0,0,0,0,0,1);
  a.addColorStop(0,color);a.addColorStop(1,color+'00');
  p.globalAlpha=amount;p.fillStyle=a;p.fillRect(-1,-1,2,2);p.restore();
 }
 function track(x,z,width,depth,across=false){
  p.save();p.translate(x,z);if(across)p.rotate(Math.PI/2);
  // A soft broken verge and a pair of well worn wheel tracks.
  const rows=[];
  for(let i=0;i<=depth*4;i++){
   const y=i/4-depth/2,offset=Math.sin(y*.45)*.13+Math.sin(y*1.1)*.07;
   rows.push([offset,y,width/2+rand()*.36-.18]);
  }
  for(const [pad,color] of [[.33,'#8a8b4c'],[.17,'#a69557'],[-.1,'#b29a66'],[-.43,'#c1a272']]){
   p.beginPath();
   for(const [c,y,w] of rows)p.lineTo(c-w-pad-rand()*.22,y);
   for(let i=rows.length-1;i>=0;i--){const [c,y,w]=rows[i];p.lineTo(c+w+pad+rand()*.22,y);}
   p.fillStyle=color;p.fill();
  }
  for(const [c,y] of rows){
   for(const side of [-1,1])wash(c+side*.96,y,.24+rand()*.19,.45,'#755138',.18);
   for(let j=0;j<12;j++){
    const dx=(rand()-.5)*(width+.7);
    p.fillStyle=rand()<.48?'#64432b49':'#ffe6ad68';
    p.fillRect(c+dx,y+rand()*.3,.05+rand()*.22,.05+rand()*.11);
   }
  }
  p.restore();
 }
 function paving(x,z,w,h){
  const inset=rand()*.09+.06;
  const shape=[[-.5+inset,-.48],[.34,-.51],[.5,-.31],[.49,.33],[.4,.48],[-.37,.47],[-.5,.29],[-.51,-.28]];
  p.save();p.translate(x,z);p.rotate(rand()*.18-.09);p.scale(w,h);
  p.beginPath();for(const [a,b] of shape)p.lineTo(a,b);p.closePath();
  p.lineWidth=.09;p.strokeStyle='#826344';p.stroke();
  p.fillStyle=['#bc9e74','#b5a17e','#c3aa82','#d0b38b','#ae9674'][Math.floor(rand()*5)];p.fill();
  p.beginPath();p.moveTo(-.47,.18);p.lineTo(-.46,-.31);p.lineTo(-.31,-.42);p.lineTo(.32,-.44);
  p.lineWidth=.085;p.strokeStyle='#ecd2a2a3';p.stroke();p.restore();
 }
 p.scale(size/170,size/190);p.translate(85,115);
 p.fillStyle='#77935a';p.fillRect(-85,-115,170,190);
 for(const o of root.EmberTerrain.layout().overlays){
  if(!o.id.startsWith('meadow-'))continue;
  p.beginPath();for(const pt of o.poly)p.lineTo(...pt);p.fillStyle=o.color;p.fill();
 }
 for(let i=0;i<560;i++)wash(rand()*140-70,rand()*160-105,2+rand()*11,2+rand()*9,
  ['#254d3f','#b7b550','#829241','#355b48','#debf68'][i%5],.18+rand()*.43);
 for(const t of trees)wash(t.x,t.z,5*t.scale,4*t.scale,'#183c33',.88);
 for(let i=0;i<14500;i++){
  const x=rand()*96-48,z=rand()*115-72;
  p.fillStyle=i%3?'#293e2438':'#fffca042';
  p.fillRect(x,z,.12+rand()*.35,.06+rand()*.17);
 }
 // Smaller, broken trails branch out to the lodge, well and practice field.
 function trail(ax,az,bx,bz,width){
  for(let i=0;i<64;i++){
   const k=i/63,x=ax+(bx-ax)*k,z=az+(bz-az)*k+Math.sin(k*6)*.23;
   wash(x,z,width*(.72+rand()*.45),width,'#ae9060',.38);
   if(i%3===0)paving(x+(rand()-.5)*width,z+(rand()-.5)*width,.56,.42);
  }
 }
 trail(-1,15,-9,11,1.52);trail(3,19,11,9,1.32);trail(-2,22,-6,26,1.1);
 track(0,-19,5,82);track(0,21,4,25,true);
 for(let i=0;i<42;i++){
  const t=i/42,x=.75*Math.sin(t*5),z=21+t*12;
  wash(x,z,3.8-t*1.6,2.1,'#b49964',.57*(1-t));
  if(i%2===0)paving(x+rand()*2-1,z,.7,.51);
 }
 wash(0,19,7,9,'#b99561',.85);
 for(let row=0;row<151;row++){
  const z=29.4-row*.59,plaza=z>13&&z<25,ruins=z< -48;
  for(let col=-12;col<=12;col++){
   const x=(col+row%2*.5)*.81;
   const limit=Math.max(z>19&&z<23?10:0,plaza?Math.sqrt(Math.max(0,30-(z-19)**2)):ruins?3:2.1);
   if(Math.abs(x)>limit+rand()*.35||rand()>(plaza?.94:ruins?.6:.19))continue;
   paving(x,z,.66+rand()*.1,.46+rand()*.075);
  }
 }
 // A radial apron of individually worn cobbles binds the crossroads together.
 wash(0,21,7,6,'#93734a',.91);
 for(let ring=1;ring<=7;ring++){
  const radius=ring*.62,n=Math.round(tau*radius/.78);
  for(let j=0;j<n;j++){
   const a=tau*(j+(ring%2)*.5)/n;
   if(ring===7&&rand()<.22)continue;
   p.save();p.translate(Math.cos(a)*radius,21+Math.sin(a)*radius);p.rotate(a+Math.PI/2);
   paving(0,0,.68+rand()*.075,.53+rand()*.04);p.restore();
  }
 }
 paving(0,21,.58,.58);
 for(const t of trees){
  wash(t.x,t.z,t.scale*1.75,t.scale*1.45,'#1c2016',.79);
  for(let i=0;i<24;i++){
   const a=rand()*tau,r=.4+rand()*2.2;
   p.fillStyle=i%3?'#cd893477':'#ffe07888';
   p.fillRect(t.x+r*Math.cos(a),t.z+r*Math.sin(a),.18,.09);
  }
 }
 for(const h of houses)wash(h.x,h.z,5.1,5.75,'#271a13',.98);
 for(const [x,z,r] of [[well.x,well.z,2],[0,14,2.1],[-6,-58,2],[6,-58,2],[-9,-51,2],[9,-51,2]])wash(x,z,r,r,'#201e1c',.9);
 root.EmberProceduralTextures?.weather(p,'ground');
 const map=texture(land);map.name='Schemervallei';
 const mat=terrain.material;
 mat.vertexColors=false;mat.map=map;mat.needsUpdate=true;
 terrain.userData.coat='Schemervallei';
 // Keep the painted surface at every setting. Sample extra relief only on
 // High. A switch before decoding completes is applied to the finished map.
 let relief=null,high=false;
 function setMode(mode){
  high=mode==='high';
  const next=high?relief:null;
  if(mat.bumpMap!==next){mat.bumpMap=next;mat.needsUpdate=true;}
 }
 kit.ready.then(ok=>{
  if(!ok)return;
  // Fine detail uses the second set of UVs; the road colour never repeats.
  const detail=kit.tiles.get('moss').clone();
  detail.channel=1;detail.needsUpdate=true;
  relief=detail;mat.bumpScale=.046;
  if(high)setMode('high');
  p.save();p.globalAlpha=.35;
  p.beginPath();p.rect(-85,-115,170,190);
  p.moveTo(-2.4,-60);
  for(const [x,z] of [[2.4,-60],[2.4,17.4],[4,19],[12.5,19],[12.5,23],[4,23],[1.75,25.25],[0,30],[-1.75,25.25],[-4,23],[-12.5,23],[-12.5,19],[-4,19],[-2.4,17.4]])p.lineTo(x,z);
  p.closePath();p.clip('evenodd');
  for(let z=-80;z<48;z+=8)for(let x=-56;x<56;x+=8){
   p.save();p.translate(x+4,z+4);
   p.scale(x%16?1:-1,z%16?1:-1);
   p.drawImage(detail.image,-4,-4,8,8);p.restore();
  }
  p.restore();
  map.needsUpdate=true;
 });
 return setMode;
}
function forest(kit){
 const {T,form,canvas,tau,sequence,texture}=kit,rand=sequence(914);
 function crownMap(pine){
  const c=canvas(256),p=c.getContext('2d');
  // Opaque leaf cutouts with mipmaps, no transparency sorting or billboarding.
  function spray(x,y,a,l,weight){
   p.save();p.translate(x,y);p.rotate(a);
   p.strokeStyle='#7d8058';p.lineWidth=weight;p.beginPath();p.moveTo(0,0);p.lineTo(l,0);p.stroke();
   for(let i=0;i<(pine?26:14);i++){
    const t=i/(pine?26:14),s=i%2?1:-1;
    const r=(pine?19:15)*(1.5-t)*(.7+rand()*.5);
    p.save();p.translate(t*l,0);p.rotate(s*(.55+rand()*.62));
    p.fillStyle=['#e3e7ad','#a6b588','#c6d493','#9aa375','#f5e899'][Math.floor(rand()*5)];
    p.beginPath();p.moveTo(-3,0);
    const w=r*(pine?.22:.58);
    p.quadraticCurveTo(.56*r,w,r,0);p.quadraticCurveTo(r*.48,-w,-3,0);p.fill();p.restore();
   }
   p.restore();
  }
  if(pine){
   for(let i=0;i<18;i++)spray(125,20,Math.PI*.5+(rand()-.5)*1.12,145+rand()*85,4);
  }else{
   for(let i=0;i<22;i++)spray(128,142,i*2.4,57+rand()*59,3);
  }
  return texture(c);
 }
 function foliage(pine){
  const m=new T.MeshBasicMaterial({map:crownMap(pine),vertexColors:true,side:T.DoubleSide,alphaTest:.37});
  m.name=pine?'Sparrentakken':'Bladertakken';return m;
 }
 function thicket(){
  const f=form();
  for(let i=0;i<4;i++){
   const a=i*2.4,x=Math.cos(a),z=Math.sin(a);
   const p=(s,d,y)=>[x*d-z*s,y,z*d+x*s];
   f.quad(p(-.39,.18,-.21),p(.39,.18,-.21),p(.44,.03,.69),p(-.44,.03,.69),'#e2eda0',.30,1.63);
  }
  return f.geometry();
 }
 // Distant firs share a silhouette. Three intersecting sheets stay fixed in
 // world space. There are no camera-facing sprites or per-frame rotations.
 function fir(){
  const f=form(),c=canvas(256),p=c.getContext('2d'),roll=sequence(803);
  p.fillStyle='#504c3a';p.fillRect(123,36,10,220);
  for(let i=0;i<50;i++){
   const y=220-i*4.32,w=(y*.46+12)*(.64+roll()*.5);
   for(const side of [-1,1]){
    p.fillStyle=['#a2ad8a','#c8d4a9','#839879','#96a882'][i%4];
    p.beginPath();p.moveTo(128,y-16);
    const tip=w*(.82+roll()*.32);
    for(let j=0;j<=10;j++){
     const t=j/10;
     p.lineTo(128+side*tip*t,y-9+t*(5+tip*.12)-t*t*7);
    }
    for(let j=10;j>=0;j--){
     const t=j/10;
     p.lineTo(128+side*tip*t,y+(1-t)*8+(j%2?7:-3)+roll()*7);
    }
    p.fill();
   }
  }
  for(let i=0;i<3;i++){
   const x=.5*Math.cos(i*Math.PI/3),z=.5*Math.sin(i*Math.PI/3);
   f.quad([-x,0,-z],[x,0,z],[x,1,z],[-x,1,-z],'#fbffdb',.45,1.34);
  }
  const material=new T.MeshBasicMaterial({map:texture(c),side:T.DoubleSide,vertexColors:true,alphaTest:.42});
  return {geometry:f.geometry(),material};
 }
 function crown(count=12){
  const f=form();
  for(let i=0;i<count;i++){
   const angle=i*2.4,lat=-.6+i*1.44/count,cos=Math.cos(angle),sin=Math.sin(angle),r=Math.sqrt(1-lat*lat)*.39;
   const x=r*cos,z=r*sin,y=lat*.46,w=.27+rand()*.09,h=.26+rand()*.1;
   const pt=(s,t)=>[x-s*w*sin+t*cos*.12,y+t*h,z+s*w*cos+t*sin*.12];
   f.quad(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),'#ffffff',.72+lat*.26,1.35+lat*.62);
  }
  // Upper leaves are sloped so the crown also reads from above.
  f.quad([-.4,.36,.45],[.42,.37,.45],[.36,.50,-.45],[-.4,.52,-.45],'#eef0ae',1.22,1.5);
  return f.geometry();
 }
 function pine(){
  const f=form();
  for(let i=0;i<13;i++){
   const a=tau*i/13,x=Math.cos(a),z=Math.sin(a),h=.44+rand()*.12,r=.44+rand()*.10;
   const pt=(s,d,y)=>[x*d-z*s,y,z*d+x*s];
   f.quad(pt(-.23,r,-h),pt(.23,r,-h),pt(.055,.015,.42),pt(-.055,.015,.42),'#ffffff',.94,1.5);
  }
  return f.geometry();
 }
 function trunk(simple=false){
  const f=form();
  if(simple){
   f.sweep([[0,-.50,0,.68,.53],[0,-.35,0,.47,.86],[.04,.5,0,.31,.76]],'#f6e8d0',8,{rough:.12,repeat:2});
   return f.geometry();
  }
  f.sweep([[0,-.50,0,.79,.53],[-.04,-.42,0,.58,.67],[.04,-.22,.02,.43,.85],[-.05,.08,.08,.40,1.04],[.02,.37,.02,.34,.68],[.07,.5,0,.25,.54]],'#f6e8d0',11,{rough:.19,repeat:2});
  for(let i=0;i<5;i++){
   const a=i*tau/5,x=Math.cos(a),z=Math.sin(a);
   f.sweep([[x*.31,-.32,z*.31,.16,.85],[x*.51,-.45,z*.51,.21,.76],[x*.91,-.495,z*.91,.06,.52]],'#e4dbbd',5,{depth:.26,caps:false});
  }
  return f.geometry();
 }
 function grass(){
  const f=form();
  for(let i=0;i<5;i++){
   const a=i*2.4,dx=Math.cos(a),dz=Math.sin(a),h=.65+rand()*.67,w=.06+rand()*.05;
   const pt=(s,r,y)=>[dx*r+dz*s*w,y,dz*r-dx*s*w];
   f.quad(pt(-1,.11,0),pt(1,.11,0),pt(.05,.46,h),pt(-.06,.40,h*.92),'#efffb5',.34,1.6);
  }
  return f.geometry();
 }
 function fern(){
  const f=form();
  for(let i=0;i<8;i++){
   const a=i*2.4,x=Math.cos(a),z=Math.sin(a),r=.35+rand()*.25,h=.26+rand()*.65;
   const pt=(s,d,y)=>[x*d-z*s,y,z*d+x*s];
   for(const side of [-1,1])
    f.quad(pt(0,.01,-.36),pt(side*.085,.38*r,h*.52-.31),pt(0,r,h*.63-.32),pt(0,.43*r,h*.70-.31),'#ebf3ba',.4,1.32);
  }
  return f.geometry();
 }
 function ridge(count=4){
  const f=form();
  for(let i=0;i<count;i++){
   const x=(i-count*.4)*.72/count,z=rand()*.3-.15,h=.28+rand()*.36;
   f.sweep([[x,-.44,z,.38,.35],[x,.03,z,.27,.68],[x+.07,h*.73,z,.13,.95],[x+.09,h,z,.027,1.5]],'#d2dedc',7,{rough:.32,phase:i});
  }
  return f.geometry();
 }
 return {fir:fir(),brush:thicket(),trunk:trunk(),spray:crown(),needles:pine(),grass:grass(),fern:fern(),ridge:ridge(),leafMat:foliage(false),pineMat:foliage(true),low:{trunk:trunk(true),spray:crown(6),ridge:ridge(2)}};
}
root.EmberValleyArt={ground,forest};
})(globalThis);
