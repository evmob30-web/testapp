/* Hand-built silhouettes for Lindehaard. Dimensions are local to the same
 * three house frames as the doorsteps, signs and camera colliders. */
(function(root){
'use strict';
function village(kit){
 const {T,assembly,tau}=kit,group=assembly(),wood=group.use('wood'),bronze=group.use('bronze'),
  slate=group.use('roof'),stone=group.use('stone'),cloth=group.use('cloth'),lamp=group.use('light');
 function frame(m){for(const p of [wood,bronze,slate,stone,cloth,lamp])p.setFrame(m);}
 const oak='#efcc99',iron='#394451',gold='#e0ad5d',ash='#a39378';
 function beam(a,b,r=.105,hex=oak){wood.sweep([[...a,r,.8],[...b,r,1]],hex,5,{phase:.32});}
 function jewel(x,y,z,r){
  bronze.sweep([[x,y-r,z,.016],[x,y,z,r],[x,y+r,z,.016]],gold,5,{depth:.55});
 }
 function eave(x,y,z,w,drop,reach,hex){
  for(let i=0;i<8;i++){
   const l=x-w/2+w*i/8,r=l+w/8,c=i%2?'#f4d197':hex;
   cloth.quad([l,y-drop,z+reach],[r,y-drop,z+reach],[r,y,z],[l,y,z],c,.85,1.08);
   cloth.quad([l,y-drop-.13,z+reach+.04],[r,y-drop-.13,z+reach+.04],[r,y-drop,z+reach],[l,y-drop,z+reach],c,.55,.92);
   cloth.quad([l+w*.045,y-drop-.26,z+reach+.03],[r-w*.045,y-drop-.26,z+reach+.03],[r,y-drop-.13,z+reach+.04],[l,y-drop-.13,z+reach+.04],c,.84,.55);
  }
  for(const s of [-1,1])beam([x+s*w*.45,y-drop-.38,z],[x+s*w*.45,y-drop,z+reach],.058);
 }
 function dormer(side,style){
  // A real cross-gable faces the street on both slopes; keep chimney clearance.
  const x=side*2.48,z=style==='forge'?1.06:.68,y=5.18;
  for(const s of [-1,1]){
   const edge=z+s*.86;
   slate.quad([x+side*.22,y+.05,edge],[side*.48,y+.86,edge],[side*.48,6.32,z],[x+side*.22,6.29,z],'#d2e8fa',.79,1.25,1,.6);
   beam([x+side*.25,y+.05,edge],[x+side*.25,6.3,z],.081);
   beam([x+side*.12,5.02,z+s*.55],[x+side*.12,5.55,z+s*.55],.065);
  }
  wood.box(x,5.27,z,.31,.89,1.23,'#c7af91');
  cloth.quad([x+side*.155,5.61,z-.53],[x+side*.155,5.61,z+.53],[x+side*.155,6.18,z+.045],[x+side*.155,6.18,z-.045],'#edd1a0');
  lamp.box(x+side*.175,5.40,z,.05,.58,.67,'#ffb354');
  wood.box(x+side*.24,5.36,z,.07,.68,.069,oak);wood.box(x+side*.24,5.41,z,.07,.07,.77,oak);
  wood.box(x+side*.18,5.005,z,.42,.13,1.42,oak);
  jewel(x+side*.23,5.86,z,.115);
 }
 function roof(style){
  const high=style==='inn'?.46:style==='lodge'?.26:.08;
  const color=style==='forge'?'#d4c8cb':style==='inn'?'#c3efff':'#bde6bc';
  for(const s of [-1,1]){
   // Concave flared eaves, a raised ridge and turned-up tips at both gables.
   const profile=[[0,6.44+high],[1.68,5.18+high*.46],[2.99,4.36],[3.58,4.08]];
   for(let j=0;j<3;j++){
    const [a,top]=profile[j],[b,bottom]=profile[j+1];
    // Close the end grain all the way up to the curved roof, including the
    // taller inn ridge. These faces replace the previous straight gable.
    for(const z of [-2.46,2.46]){
     cloth.quad([s*a,4.01,z],[s*b,4.01,z],[s*b,bottom,z],[s*a,top,z],'#f0d7a6',.82,.64);
    }
    const left=-2.95,right=2.95;
    const point=(u,h,z)=>[u*s,h+(Math.abs(z)>2.6?.12:0),z];
    for(const [z0,z1] of [[left,-2.5],[-2.5,2.5],[2.5,right]]){
     const x0=point(b,bottom,z0),x1=point(b,bottom,z1),y1=point(a,top,z1),y0=point(a,top,z0);
     slate.quad(x0,x1,y1,y0,color,.84,1.07,(z1-z0)*.43,Math.max(.35,(b-a)*.53));
    }
    for(const z of [left,right])beam(point(a,top,z),point(b,bottom,z),.14);
   }
   for(let i=-2;i<=2;i++){
    const z=i*1.14;
    beam([s*2.9,3.54,z],[s*3.47,4.02,z],.11);
    bronze.box(s*3.36,4.02,z,.23,.32,.13,iron);
   }
   beam([s*3.48,4.03,-3.04],[s*3.48,4.03,3.04],.125);
   dormer(s,style);
   // The round attic window is set into a timber rosette.
   const z=s*2.68;
   bronze.arc(0,5.06,z,.55,.55,.095,iron,0,tau,22);
   bronze.arc(0,5.06,z+s*.035,.44,.44,.039,gold,0,tau,20);
   lamp.sweep([[0,5.06,z,.425],[0,5.06,z+s*.028,.425]],'#ffbe66',22);
   for(let i=0;i<3;i++){
    const a=i*Math.PI/3,dx=.43*Math.cos(a),dy=.43*Math.sin(a);
    beam([-dx,5.06-dy,z+s*.07],[dx,5.06+dy,z+s*.07],.034);
   }
   jewel(0,5.06,z+s*.11,.125);
   wood.sweep([[0,6.17+high,s*2.7,.16],[0,6.39+high,s*2.96,.15],[0,6.72+high,s*3.08,.12],[0,6.91+high,s*3.04,.04]],oak);
   jewel(0,6.85+high,s*3.04,.13);
   // Rear and side elevations receive full beams, braces and leaded glass.
   for(const k of [-1,1]){
    beam([s*3.025,1,k*2.31],[s*3.025,3.36,k*.76],.087);
    beam([s*3.03,1,k*.76],[s*3.03,3.36,k*2.31],.087);
    bronze.box(s*3.1,2.18,k*1.545,.075,.22,.21,iron);
    bronze.box(s*3.16,2.18,k*1.545,.07,.074,.074,gold);
    beam([s*2.82,3.46,k*2.58],[s*2.18,4.07,k*2.58],.079);
    beam([s*3.12,1.76,k*.44],[s*3.12,2.86,-k*.44],.034);
    beam([s*.12,1.05,-2.53],[s*2.87,3.39,-2.53],.12);
   }
   wood.box(s*3.1,1.59,0,.39,.11,1.46,oak);
   // Staggered quoins and an iron shoe at the base of each corner post.
   for(const k of [-1,1]){
    for(let i=0;i<3;i++)stone.box(s*2.82,.21+i*.33,k*2.29,i%2?.59:.49,.307,i%2?.49:.59,'#d7cdbf');
    bronze.box(s*2.92,1.13,k*2.46,.267,.16,.238,iron);
   }
  }
  wood.sweep([[0,6.6+high,-3.08,.15],[0,6.49+high,-2.45,.18],[0,6.49+high,2.45,.18],[0,6.6+high,3.08,.15]],oak,8,{repeat:2});
  for(let j=-2;j<=2;j++)bronze.sweep([[0,6.49+high,j*1.17-.067,.195],[0,6.49+high,j*1.17+.067,.195]],gold,8);
 }
 function house(p,style){
  frame(p);roof(style);
  // Recessed architrave, hinge straps, flower-box brackets and leaded panes.
  for(const s of [-1,1]){
   for(const y of [1.08,2.58]){
    bronze.box(s*.37,y,2.657,.43,.105,.054,iron);
    bronze.box(s*.37,y,2.694,.055,.06,.045,gold);
   }
   for(const k of [-1,1]){
    beam([s*1.85-.396,2.25+k*.45,2.709],[s*1.85+.396,2.25-k*.45,2.709],.023);
    beam([s*1.85+k*.43,1,2.46],[s*1.85+k*.43,1.4,2.91],.062);
   }
   for(let i=0;i<3;i++){
    const t=i*.18;
    bronze.box(s*(.19+t),3.22,2.68,.083,.05,.07,gold);
   }
  }
  bronze.arc(0,2.91,2.705,.72,.35,.064,gold);
  for(const y of [5.97,6.51,6.79])stone.box(1.8,y,-1.15,.94,.096,.88,'#e4d7bf');
  if(style==='inn'){
   eave(0,3.85,2.54,4.06,.57,.97,'#9b3730');
   // Copper bell lantern on the roof of the tavern.
   const y=6.85;
   wood.column(0,y,-.55,.59,.25,oak,8);
   lamp.column(0,y+.23,-.55,.44,.64,'#ffd583');
   for(let i=0;i<8;i++)wood.column(.47*Math.cos(i*tau/8),y+.22,-.55+.47*Math.sin(i*tau/8),.049,.71,oak,5);
   slate.sweep([[0,y+.83,-.55,.78],[0,y+1.12,-.55,.39],[0,y+1.89,-.55,.07]],'#d5ebff',8);
   bronze.column(0,y+1.82,-.55,.044,.55,gold);jewel(0,y+2.42,-.55,.11);
   cloth.quad([.05,y+2.03,-.55],[.76,y+2.15,-.48],[.46,y+2.22,-.6],[.05,y+2.36,-.55],'#b84733');
  }else if(style==='forge'){
   const x=1.8,z=-1.15;
   bronze.sweep([[x,6.97,z,.44],[x,7.23,z,.41],[x,7.33,z,.56],[x,7.48,z,.54]],'#716455',10);
   lamp.column(x,7.482,z,.42,.019,'#ffa54d');
   stone.box(-1.72,.44,2.9,1.15,.85,.67,'#938c85');
   bronze.box(-1.72,.93,2.9,1.24,.19,.73,iron);
   for(let i=0;i<12;i++){
    const x=-2.18+(i%4)*.295,z=2.68+.21*Math.floor(i/4);
    lamp.column(x,.995,z,.123,.08+(i%5)*.032,i%3?'#ff7b32':'#ffce58',6);
   }
   for(let i=0;i<3;i++)bronze.box(-1.92+i*.22,1.12,3,.057,.044,.93,'#c1c5bd');
   for(const k of [-1,1])beam([k*.84,2.99,2.65],[k*.89,3.68,3.35],.11);
  }else{
   for(const s of [-1,1]){
    wood.sweep([[0,5.63,2.94,.085],[s*.52,5.8,2.91,.083],[s*.9,6.17,2.87,.048],[s*1.04,6.54,2.84,.014]],'#fff9cd',6);
    for(let i=0;i<3;i++)wood.sweep([[s*(.33+i*.22),5.74+i*.14,2.9,.05],[s*(.32+i*.22),6+i*.21,2.93,.014]],'#fff9cd',5);
   }
   eave(0,3.71,2.54,2.05,.44,.91,'#286359');
  }
  frame(null);
 }
 function well(p){
  frame(p);
  for(let i=0;i<16;i++){
   const a=tau*i/16,x=Math.cos(a),z=Math.sin(a);
   stone.sweep([[x*.726,.96,z*.726,.18,.45],[x*.75,1.09,z*.75,.19],[x*.75,1.17,z*.75,.149]],'#eee1c8',6,{phase:a});
  }
  for(let i=0;i<6;i++)bronze.sweep([[-.2+i*.064,2.13,0,.119],[-.148+i*.064,2.13,0,.119]],'#b49154',9);
  bronze.arc(.923,2.13,0,.112,.112,.034,iron,0,tau,12);
  bronze.box(1,2.25,0,.099,.46,.092,iron);wood.box(1.086,2.47,0,.19,.087,.087,oak);
  for(const s of [-1,1]){
   slate.quad([s*1.32,2.88,-1.02],[s*1.32,2.88,1.02],[0,3.54,1.02],[0,3.54,-1.02],'#e1f4ff',.82,1.21,.86,.61);
   beam([s*1.29,2.86,-1.06],[s*1.29,2.86,1.06],.074);
   for(const z of [-1.04,1.04])beam([s*1.32,2.9,z],[0,3.54,z],.081);
   bronze.box(s*.87,1.25,0,.217,.13,.215,iron);
   bronze.box(s*.87,2.71,0,.22,.14,.22,iron);
  }
  frame(null);
 }
 function square(){
  for(const s of [-1,1]){
   const x=4*s;
   for(const z of [12,18]){
    bronze.column(x,-.1,z,.15,.41,iron);
    for(const h of [.33,2.58])bronze.column(x,h,z,.122,.103,gold);
   }
   for(const y of [2.78,3.47])bronze.column(x,y,18,.38,.07,gold,4);
   jewel(x,3.85,18,.103);jewel(x,4.19,12,.101);
   const cx=x+s*.47;
   for(const k of [-1,1]){
    const a=cx+k*.50;
    cloth.quad([cx,1.62,12.075],[a,2.13,12.02],[a,3.66,12.02],[cx,3.66,12.075],'#18535c',.66,1);
    bronze.box(cx+k*.477,2.9,12.06,.041,1.52,.04,gold);
    bronze.sweep([[cx,1.66,12.11,.03],[a,2.17,12.09,.032]],gold,4);
   }
   jewel(cx,2.76,12.137,.237);
   bronze.arc(cx,2.76,12.113,.30,.42,.026,gold,0,tau,16,4);
  }
  for(let i=0;i<8;i++){
   const a=i*tau/8,x=Math.cos(a),z=Math.sin(a);
   wood.sweep([[x,.03,14+z,.147],[x*.22,.44,14+z*.22,.125]],'#a5785d',8);
   lamp.sweep([[x*.82,.13,14+z*.82,.048],[x*.4,.26,14+z*.4,.093]],i%2?'#ff7d32':'#f9be51',6);
  }
 }
 return {house,well,square,finish:parent=>group.finish(parent,'Lindehaard/Vakwerk')};
}
root.EmberVillageArt={village};
})(globalThis);
