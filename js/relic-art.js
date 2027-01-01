/* Motif shared by the forest shrine, the ruined arch, chest and roots:
 * hammered bronze settings holding a small three-leaf emblem. */
(function(root){
'use strict';
function create(kit){
 const {tau,assembly,sequence}=kit,group=assembly(),rand=sequence(611);
 const gold='#bb9556',verdigris='#558779',sand='#d0cbb0',iron='#394655';
 function vine(f,x,y,z,l,w){
  const path=[];
  for(let i=0;i<7;i++){
   const k=i/6,dx=x+w*Math.sin(k*7+y),dy=y-l*k;
   path.push([dx,dy,z+.10*Math.sin(i),.047*(1-.82*k)]);
   for(const s of [-1,1]){
    const ax=dx+s*(.09+rand()*.16),az=z+.09+rand()*.08;
    f.quad([ax,dy-.26,az],[ax+s*.037,dy-.09,az-.05],[dx,dy,z],[ax-s*.11,dy-.12,az+.06],i%2?'#819e44':'#507c43',.65,1.3);
   }
  }
  f.sweep(path,'#496343',4,{caps:false});
 }
 function finial(f,x,y,z,r,h,hex){
  f.sweep([[x,y,z,r,.57],[x,y+h*.32,z,r*.87],[x,y+h*.48,z,r*1.05],[x,y+h,z,.012,1.32]],hex,6);
 }
 function seal(f,x,y,z,r,hex){
  f.arc(x,y,z,r,r,r*.084,hex,0,tau,22,5);
  for(let i=0;i<3;i++){
   const a=tau*i/3,dx=Math.sin(a),dy=Math.cos(a);
   const p=(u,v)=>[x+r*(dx*u+dy*v),y+r*(dy*u-dx*v),z+.025];
   f.quad(p(.08,0),p(.48,-.18),p(.86,0),p(.48,.18),hex,.66,1.3);
  }
 }
 function ruin(){
  const stone=group.use('stone'),cliff=group.use('cliff'),metal=group.use('bronze'),green=group.use('ivy');
  for(const s of [-1,1]){
   const x=s*6;
   for(const y of [.6,1.15,5.25,5.73,6.27]){
    const w=y===6.27?1.18:.97;
    stone.sweep([[x,y,-58,w,.51],[x,y+.10,-58,w*1.1],[x,y+.23,-58,w*.93,1.19]],sand,8);
   }
   for(const d of [-1,1]){
    stone.sweep([[x+d*.56,1.27,-57.22,.19,.53],[x+d*.56,2,-57.22,.136],[x+d*.56,4.96,-57.22,.167],[x+d*.56,5.32,-57.22,.24]],'#b7c8b6',7);
    metal.column(x+d*.56,1.76,-57.22,.176,.108,verdigris);
    metal.column(x+d*.56,4.85,-57.22,.189,.108,gold);
    vine(green,x+d*.78,6.49,-57,2+rand()*2.2,.22);
   }
   seal(metal,x,3.54,-57.16,.41,gold);
   for(const y of [2.26,4.3])finial(metal,x,y,-57.17,.149,.55,verdigris);
   // Asymmetrically shattered capitals.
   finial(stone,x,6.4,-58,.65,s===1?2.45:1.75,'#bdc9b8');
   for(let j=0;j<4;j++)finial(stone,x+s*(.41+rand()*.31),6.4,-58+rand()-.5,.2,.3+rand()*.54,'#97aa8b');
   const px=s*9;
   for(let i=0;i<7;i++){
    const a=tau*i/7;
    finial(stone,px+Math.cos(a)*.70,2.1,-51+Math.sin(a)*.7,.26,.23+rand()*.62,'#9baf97');
   }
   vine(green,px,2.6,-49.99,1.6,.33);
  }
  for(const [w,h] of [[5.08,1.46],[6.38,1.83]])metal.arc(0,6,-57.029,w,h,.074,verdigris,0,Math.PI,28,5);
  for(let i=0;i<11;i++){
   const a=(i+.5)*Math.PI/11,x=Math.cos(a)*5.82,y=6+Math.sin(a)*1.71;
   if(i!==5)finial(metal,x,y-.16,-57.035,.112,.32,'#d0b170');
   if(i<4||i>7)vine(green,x,y+.23,-56.91,.54+rand()*1.23,.16);
  }
  seal(metal,0,7.63,-56.72,.47,gold);
  // Jagged outcrops sit north of the playable border (z = -60).
  for(let i=0;i<27;i++){
   const x=i*2.52-32.76,z=-68-rand()*5,w=2.1+rand()*2.8,h=3+rand()*7+Math.abs(x)*.16;
   cliff.sweep([[x,-1,z,w,.36],[x-.4,h*.3,z,w*.94,.59],[x+.67,h*.84,z,w*.62,.84],[x+.81,h,z,w*.32]],'#aebcb1',7,{rough:.22,phase:i,repeat:2});
   cliff.sweep([[x+.64,h*.85,z,w*.61,.48],[x+.81,h+.15,z,w*.36,1.24]],'#91a264',7,{rough:.23,phase:i});
  }
 }
 function targetStand(parent){
  const a=assembly(),w=a.use('wood'),m=a.use('bronze');
  // Oaken tripod and brass rim. The changing bullseye remains a separate
  // gameplay mesh so hitting a target can still change its colour.
  for(const s of [-1,1]){
   w.sweep([[s*.65,-.085,.14,.093,.51],[s*.28,1.52,-.22,.079]],'#dfb779',7);
   m.column(s*.59,.12,.086,.099,.085,iron,7);
   w.sweep([[s*.48,.6,.018,.052],[0,1.15,-.115,.049]],'#e3d1a3',6);
  }
  w.sweep([[0,-.076,-.93,.079,.52],[0,1.9,-.17,.078]],'#c79970',7);
  w.arc(0,1.7,0,.81,.81,.11,'#e7c491',0,tau,28,7);
  m.arc(0,1.7,.139,.686,.686,.038,gold,0,tau,26);
  m.arc(0,1.7,.144,.184,.184,.036,iron,0,tau,20);
  for(let i=0;i<8;i++){
   const t=tau*(i+.5)/8;
   m.sweep([[.83*Math.cos(t),1.7+.83*Math.sin(t),.082,.054],[.83*Math.cos(t),1.7+.83*Math.sin(t),.123,.042]],gold,5);
  }
  a.finish(parent,'Schietschijf');
 }
 function focus(parent,arena=false){
  const a=assembly(),m=a.use('bronze'),l=a.use('light');
  for(let j=0;j<(arena?8:1);j++){
   const t=j*tau/8,x=arena?Math.sin(t)*5.7:0,z=arena?Math.cos(t)*5.7:0,q=arena?.48:1;
   m.column(x,.084,z,.756*q,.069,gold,10);
   m.column(x,arena?.28:.34,z,.687*q,.092,verdigris,10);
   for(let i=0;i<5;i++){
    const u=i*tau/5+t,dx=Math.sin(u)*q,dz=Math.cos(u)*q;
    m.sweep([[x+dx*.49,.27,z+dz*.49,.102*q],[x+dx*.70,.39+.28*q,z+dz*.70,.091*q],[x+dx*.59,.42+.61*q,z+dz*.59,.028*q]],gold,6);
    finial(l,x+dx*.61,.44+.61*q,z+dz*.61,.059*q,.21*q,arena?'#d190ff':'#8de6ff');
   }
  }
  a.finish(parent,arena?'Proefstenen':'Kristalkroon',false);
 }
 function chest(parent){
  const a=assembly(),wood=a.use('wood'),m=a.use('bronze'),l=a.use('light');
  wood.box(0,.35,0,1.48,.78,1.04,'#eca660');
  wood.sweep([[-.74,.72,0,.52], [.74,.72,0,.52]],'#e3aa6a',14,{depth:.94});
  for(const x of [-.64,.64]){
   m.box(x,.35,0,.126,.8,1.10,iron);
   m.sweep([[x-.062,.72,0,.552],[x+.062,.72,0,.552]],iron,14,{depth:.94});
   for(const z of [-.565,.565])for(const y of [.14,.44,.69])m.column(x,y,z,.044,.064,gold,6);
  }
  for(const y of [.022,.705])m.box(0,y,0,1.56,.087,1.105,gold);
  m.box(0,.7,.589,.36,.35,.095,iron);seal(m,0,.71,.652,.14,'#fce4a0');
  l.column(0,.665,.667,.028,.083,'#ffc251');
  a.finish(parent,'Boskist');
 }
 function shrine(parent){
  const a=assembly(),m=a.use('bronze'),s=a.use('stone'),l=a.use('light');
  for(const y of [.04,.48])m.column(0,y,0,y===.04?1.63:1.31,.067,gold,16);
  for(let i=0;i<6;i++){
   const t=i*tau/6,x=Math.cos(t),z=Math.sin(t);
   s.sweep([[x*1.06,.53,z*1.06,.18,.39],[x*1.19,.87,z*1.19,.157],[x*1.06,1.42,z*1.06,.03]],sand,6);
   finial(l,x*1.06,1.46,z*1.06,.065,.22,'#95ffed');
  }
  a.finish(parent,'Fluisterheiligdom',false);
 }
 function herb(parent){
  const a=assembly(),f=a.use('leaves'),l=a.use('light');
  for(let i=0;i<10;i++){
   const angle=i*2.4,x=Math.cos(angle),z=Math.sin(angle),h=.14+(i%3)*.10;
   const p=(r,w,y)=>[x*r-z*w,y,z*r+x*w];
   for(const s of [-1,1])f.quad(p(0,0,-.08),p(.29,s*.12,.21),p(.58,0,h),p(.31,0,.31),'#85be68',.36,1.23);
  }
  for(let i=0;i<3;i++){
   const x=.21*Math.cos(i*tau/3),z=.21*Math.sin(i*tau/3),h=.69+i*.09;
   f.sweep([[0,.01,0,.035],[x*.87,h*.56,z*.87,.027],[x,h,z,.024]],'#a4cc74',4);
   for(let j=0;j<5;j++){
    const dx=Math.cos(j*tau/5),dz=Math.sin(j*tau/5);
    l.quad([x,h-.07,z],[x+.11*dx-.065*dz,h,z+.11*dz+.065*dx],[x+.18*dx,h+.14,z+.18*dz],[x+.11*dx+.065*dz,h,z+.11*dz-.065*dx],'#ffcf6e',.51,1.21);
   }
  }
  a.finish(parent,'Zonnekruid',false);
 }
 function fire(parent){
  const a=assembly(),f=a.use('light');
  for(let i=0;i<9;i++){
   const angle=tau*i/9,x=Math.cos(angle),z=Math.sin(angle),h=i===0?1.84:.75+(i%4)*.24;
   f.sweep([[x*.27,-.82,z*.27,.276,.6],[x*.31,-.42,z*.28,.257],[x*.22+.09,h*.67-.82,z*.21,.119],[x*.39-.12,h-.82,z*.29,.014]],i%2?'#ff8b21':'#ffce4d',6);
  }
  return a.finish(parent,'Haardvuur',false);
 }
 return {ruin,seal,finial,herb,shrine,targetStand,focus,chest,fire,finish:parent=>group.finish(parent,'Noorderpoort')};
}
root.EmberRelicArt={create};
})(globalThis);
