/* Wortelgrotten. Walls are built along the collision segments supplied by
 * dungeon.js. The negative space between segments is always an open passage. */
(function(root){
'use strict';
function create(environment,group){
 const {kit,relics}=environment,{T,tau,sequence,assembly}=kit,rand=sequence(804);
 const shell=assembly(),basalt=shell.use('cliff'),roots=shell.use('bark'),light=shell.use('light'),
  metal=shell.use('bronze'),slate=shell.use('stone'),lichen=shell.use('moss');
 const iron='#305458',gold='#e2bc66',bark='#af9483';
 function chamber(z){
  return z>=-8?{rock:'#739194',cap:'#79e2ce',glow:'#a7ffdd',stone:'#b5dbcd'}:
   z>=-40?{rock:'#878299',cap:'#c48ef0',glow:'#edccff',stone:'#c8c0df'}:
    {rock:'#69827c',cap:'#e69c65',glow:'#ffda91',stone:'#c6be97'};
 }
 function floor(rooms){
  // Each room has a single floor beneath the inset joints.
  const tile=kit.form();
  for(const r of rooms){
   const x=r.x,z=r.z;
   tile.quad([x,-.055,z+r.d],[x+r.w,-.055,z+r.d],[x+r.w,-.055,z],[x,-.055,z],chamber(z).stone,.47,.54,r.w/3,r.d/3);
  }
  const floor=new T.Mesh(tile.geometry(),kit.material('stone'));
  floor.receiveShadow=true;floor.name='Grotvloer';group.add(floor);
  const slabs=kit.form();
  for(const r of rooms){
   const hue=chamber(r.z).rock;
   for(let x=r.x+1;x<r.x+r.w;x+=2)for(let z=r.z+1;z<r.z+r.d;z+=2){
    // Chamfered flagstones stay just below the feet, separated by open joints.
    const inset=.06+rand()*.16,b=.986,
     outline=[[-b+inset,b],[b-inset,b],[b,b-inset],[b,-b+inset],[b-inset,-b],[-b+inset,-b],[-b,-b+inset],[-b,b-inset]];
    const edge=Math.min(x-r.x,r.x+r.w-x,z-r.z,r.z+r.d-z);
    const shade=(.85+rand()*.50)*(edge<2?.58:1);
    for(let i=0;i<8;i++){
     const [a,c]=outline[i],[d,e]=outline[(i+1)%8];
     const pt=(u,v,k,y)=>[x+u*k,y,z+v*k];
     slabs.quad(pt(a,c,1,-.054),pt(d,e,1,-.054),pt(d,e,.935,-.017),pt(a,c,.935,-.017),hue,.42,shade);
    }
    const p=i=>[x+outline[i][0]*.935,-.017,z+outline[i][1]*.935];
    slabs.quad(p(0),p(1),p(2),p(3),hue,shade,shade*.92);
    slabs.quad(p(0),p(3),p(4),p(7),hue,shade,shade*.92);
    slabs.quad(p(7),p(4),p(5),p(6),hue,shade,shade*.92);
   }
  }
  // A continuous mineral pattern spans multiple stones. The bevel and the
  // cast shadow meet the same crack on either side of a joint.
  const g=slabs.geometry(),{position,uv}=g.attributes;
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),z=position.getZ(i);
   uv.setXY(i,x/6.3+z/19,z/6.3-x/19);
  }
  const top=new T.Mesh(g,kit.material('slab'));
  top.receiveShadow=true;top.name='Gebroken vloerstenen';group.add(top);
 }
 function wall(x,z,w,d){
  const side=w<d,dx=side?0:1,dz=side?1:0,length=Math.max(w,d),n=Math.ceil(length/1.53),step=length/n;
  const {stone,glow}=chamber(z);
  // The continuous backing fills only the gaps between rock faces.
  slate.box(x,1.79,z,w,3.8,d,'#41505b');
  for(let i=0;i<n;i++){
   const k=(i+.5)*step-length/2,u=x+dx*k,v=z+dz*k,h=(z===18?3.48:3.76)+rand()*(z===18?.44:1.04);
   // Narrow side axis: the column feet never project past the room padding.
   const r=.494,depth=step*.82/r;
   if(!side)basalt.setFrame(new T.Matrix4().makeRotationY(Math.PI/2).setPosition(u,0,v));
   else basalt.setFrame(new T.Matrix4().makeTranslation(u,0,v));
   basalt.sweep([[0,-.08,0,r,.38],[0,.38,0,r*.98,.62],[0,1.45,.04,r*.84,.98],[0,h-.48,.16,r,.68],[0,h,-.09,r*.77,1.18]],stone,8,{depth,rough:.072,phase:i*.38});
   basalt.setFrame(null);
   if(i%3===0){
    const t=.24+rand()*.20;
    lichen.sweep([[u,h-.32,v,.5,.5],[u,h-.07,v,.47,.94],[u,h+.13,v,t,1.1]],'#7eaf85',6,{rough:.22,phase:i});
   }
   if(!side||i%3!==1)continue;
   const inward=x<100?1:-1;
   roots.sweep([[u+inward*.20,-.08,v,.31,.36],[u+inward*.19,1.18,v-.3,.29,.68],[u+inward*.27,2.44,v,.26],[u+inward*.56,3.26,v+.23,.22],[u+inward*1.35,3.83,v+.57,.16],[u+inward*1.82,4.35,v+.46,.064]],bark,7,{rough:.14,repeat:2});
   roots.sweep([[u+inward*.23,2.27,v,.16,.68],[u+inward*.36,2.95,v-.51,.12],[u+inward*.68,3.43,v-1.11,.062],[u+inward*.94,3.77,v-1.27,.018]],'#d5bc8e',5);
   for(let j=0;j<3;j++){
    const a=u+inward*(.6+j*.25),y=3.10+j*.22,b=v+.22+j*.13;
    basalt.sweep([[a,y-.32-rand()*.19,b,.017,1.09],[a,y-.21,b,.103],[a,y+.25,b,.145,.52]],stone,5);
    light.column(a,y-.27,b,.038,.072,glow,5);
   }
  }
 }
 function mushrooms(rooms){
  for(let i=0;i<45;i++){
   const z=16-i*1.81,dir=i%2?-1:1,room=rooms.find(r=>z>=r.z&&z<=r.z+r.d);
   if(!room)continue;
   const x=dir<0?room.x+.59:room.x+room.w-.59,{cap,glow}=chamber(z);
   for(let j=0;j<3;j++){
    const u=x-dir*(.18+rand()*.16),v=z+(j-1)*.43,h=(j===1?.96:.44)*(.63+rand()*.55),r=.44*h;
    basalt.sweep([[u,0,v,.12*h,.35],[u+dir*.06,h*.43,v,.072*h],[u,h*.93,v,.109*h]],'#b8c5a5',6);
    light.sweep([[u,h*.85,v,r*.26,.62],[u,h*.87,v,r*.93,.93],[u,h*.96,v,r,1]],glow,8);
    light.sweep([[u,h*.967,v,r*1.04,.46],[u,h*1.17,v,r*.63,.68],[u+.023,h*1.23,v,r*.21,.98]],cap,8);
   }
  }
 }
 function decor(rooms){
  floor(rooms);mushrooms(rooms);
  // Archive shelves carved into the wall, clear of the key and both passages.
  for(const x of [87.36,112.64]){
   const sign=x<100?1:-1;
   for(const z of [-14,-24])for(let i=0;i<3;i++){
    const y=.82+i*.92;
    metal.box(x+sign*.085,y,z,.20,.153,3.1,'#646882');
    for(let j=0;j<7;j++){
     const u=x+sign*.102,h=.31+rand()*.44,v=z-1.24+j*.412;
     roots.box(u,y+h/2+.083,v,.148,h,.297,j%2?'#b3bed3':'#d09167');
     metal.box(u+sign*.085,y+h*.68+.07,v,.038,.058,.202,gold);
    }
   }
  }
  // The key plinth and the altar of the Heart are separate from the rewards.
  for(const [x,z,r,h] of [[110,-21,.79,.69],[100,-63,1.61,1.22]]){
   slate.sweep([[x,-.05,z,r,.44],[x,h*.22,z,r],[x,h*.35,z,r*.73],[x,h*.8,z,r*.69],[x,h*.92,z,r*.94],[x,h,z,r*.94]],'#ccc5a8',10,{phase:.16});
   for(const k of [.28,.88])metal.column(x,k*h,z,r*.9,.078,gold,10);
   light.column(x,h+.007,z,r*.65,.029,chamber(z).glow,10);
  }
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const x=100+s*(1.9+i*.79),z=-65.6;
   roots.sweep([[x,0,z,.35,.37],[x-s*.31,2,z,.30],[x+s*.21,3.57,z,.22],[x-s*.45,4.55+i*.19,z,.13],[x-s*1.27,5+i*.27,z,.025]],bark,7,{rough:.19});
   relics.finial(light,x,.37,z+.27,.12,1.05+rand(),'#f59d4e');
  }
  relics.seal(metal,100,3.14,-65.36,1.37,gold);
  for(let i=0;i<14;i++){
   const a=tau*i/14;
   relics.finial(metal,100+1.6*Math.cos(a),.018,12+1.6*Math.sin(a),.107,.22,iron);
  }
  // Buttresses rise from the corridor edges and meet over the passage.
  for(const z of [-8,-30,-40]){
   const {stone,glow}=chamber(z);
   for(const side of [-1,1]){
    const x=100+side*2.85;
    basalt.sweep([[x,-.06,z,.38,.42],[x,1.2,z,.33,.79],[x,2.7,z,.36],[x-side*.43,3.82,z,.36],[x-side*1.1,4.4,z,.26],[100,4.85,z,.18]],stone,7,{rough:.18,repeat:2});
    roots.sweep([[x,.25,z+.15,.125],[x+side*.14,1.21,z+.28,.08],[x-side*.22,2.28,z+.21,.13],[x,3.09,z+.34,.09],[x-side,4.21,z+.27,.05]],bark,5);
    for(let i=0;i<3;i++)relics.finial(light,x-side*.21,1.06+i*.36,z+.32,.049,.18,glow);
   }
   relics.seal(metal,100,4.35,z+.31,.39,gold);
  }
  return shell.finish(group,'Wortelgrotten',false);
 }
 function gate(parent){
  const a=assembly(),r=a.use('bark'),m=a.use('bronze'),glow=a.use('light');
  for(let i=-4;i<=4;i++){
   const x=i*.651,dx=i%2?.24:-.24;
   r.sweep([[x,-.12,0,.273,.43],[x+dx,.83,0,.21,.78],[x-dx,2.02,.04,.255],[x+dx,3.06,0,.19],[x,4.03,0,.312]],'#dbb888',8,{rough:.12});
   for(const h of [.46,3.47])m.column(x+dx*.5,h,.02,.29,.15,gold,8);
  }
  m.box(0,3.94,0,6,.37,.64,iron);
  for(const z of [-.32,.32]){
   m.arc(0,1.96,z,.85,.85,.116,gold,0,tau,24);
   relics.seal(glow,0,1.96,z*1.4,.62,'#ffc365');
  }
  a.finish(parent,'Wortelslot',false);
 }
 function frame(parent,inside){
  const a=assembly(),m=a.use('bronze'),r=a.use('bark'),l=a.use('light'),s=inside?-1:1,arch=a.use('stone');
  const outline=new T.Shape();
  outline.moveTo(-1.6,-.05);outline.lineTo(1.6,-.05);outline.lineTo(1.6,1.9);
  outline.absarc(0,1.9,1.6,0,Math.PI,false);outline.closePath();
  const g=new T.ShapeGeometry(outline,24),{position,uv}=g.attributes,colors=[];
  for(let i=0;i<position.count;i++){
   uv.setXY(i,.5+position.getX(i)/3.3,(position.getY(i)+.08)/3.65);
   colors.push(1,1,1);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const swirl=new T.Mesh(g,kit.material('portal'));swirl.name='Poortwerveling';
  parent.add(swirl);
  for(const dir of [-1,1]){
   const x=dir*1.8;
   arch.sweep([[x,-.08,0,.32,.6],[x,.38,0,.33],[x,.5,0,.212],[x,1.74,0,.22],[x,1.96,0,.31]],'#dcdbc9',8,{repeat:2});
   r.sweep([[dir*1.85,-.06,.08*s,.19,.39],[dir*2.12,1.26,.11*s,.14],[dir*1.94,2.47,.15*s,.114],[dir*1.58,3.16,.22*s,.087],[dir*.7,3.79,.16*s,.03]],bark,8);
   for(let j=0;j<3;j++)relics.finial(l,x,.48+j*.39,.23*s,.065,.28,'#98f8ed');
   for(const h of [.31,1.7])m.column(x,h,0,.28,.12,gold,8);
  }
  for(let j=0;j<13;j++){
   const point=(u,r,y)=>[Math.cos(u)*r,1.9+Math.sin(u)*r,y];
   const start=j*Math.PI/13+.004,end=(j+1)*Math.PI/13-.004;
   const h=j===6?2.16:2.021,hex=j%2?'#e7d8b6':'#b8c5b7';
   for(const d of [-.21,.21])arch.quad(point(start,1.59,d),point(end,1.59,d),point(end,h,d),point(start,h,d),hex,.62,1.09);
   for(const radius of [h,1.59])arch.quad(point(start,radius,-.21),point(end,radius,-.21),point(end,radius,.21),point(start,radius,.21),hex);
   const [x,y]=point((start+end)/2,1.81,0);relics.finial(l,x,y-.086,.232*s,.055,.16,'#a1f2eb');
  }
  for(const radius of [1.57,2.023])m.arc(0,1.9,.215*s,radius,radius,.043,gold,0,Math.PI,28);
  relics.seal(m,0,3.91,.236*s,.26,gold);
  a.finish(parent,inside?'Terugpoort':'Worteldoorgang',false);
  return swirl;
 }
 function guard(parent){
  const a=assembly(),r=a.use('bark'),m=a.use('bronze'),l=a.use('light');
  r.sweep([[0,.81,0,.38,.49],[0,1.24,0,.48],[0,1.58,0,.37],[0,2.22,0,.82],[0,2.56,0,.69],[0,2.71,0,.36]],'#b39972',10,{rough:.16,depth:.76});
  m.sweep([[0,2.47,0,.46],[0,2.93,0,.54],[0,3.24,0,.31]],iron,8,{rough:.12});
  for(const s of [-1,1]){
   const x=s*.375;
   r.sweep([[x,.01,.14,.31,.43],[x,.25,0,.26],[x,.62,-.016,.22],[x,.78,.08,.28],[x*.75,1.24,0,.25]],bark,7,{rough:.19});
   m.column(x,.65,.055,.29,.157,'#46705b',7);
   r.sweep([[s*.98,.94,.20,.206,.65],[s*1.04,1.34,.14,.29],[s*1.02,1.61,.01,.22],[s*.88,2.26,0,.34]],'#d6b77a',7,{rough:.15});
   m.column(s*1.04,1.25,.16,.32,.178,gold,7);
   for(let j=0;j<3;j++){
    relics.finial(m,s*(.63+j*.205),2.13-j*.09,0,.26,.81-j*.13,'#46705b');
    r.sweep([[s*(.83+j*.16),1.15,.22,.077],[s*(.86+j*.14),.88,.27,.072],[s*(.82+j*.12),.76,.36,.025]],'#dec29c',5);
   }
   r.sweep([[x,2.97,0,.16],[x*1.56,3.25,0,.11],[x*1.32,3.63,-.11,.033]],'#dfb788',6);
   l.quad([s*.09,2.78,.53],[s*.26,2.84,.47],[s*.32,2.97,.41],[s*.11,2.9,.53],'#abffb4');
  }
  relics.seal(l,0,2.09,.609,.304,'#9bffb5');
  return a.finish(parent,'Wortelwacht');
 }
 return {wall,decor,gate,frame,guard};
}
root.EmberCavernArt={create};
})(globalThis);
