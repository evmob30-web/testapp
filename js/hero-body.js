/* Emberwild's male player. Surfaces are made once in the existing GLB bind
 * space, then shared by the two costumes, character editor and world. */
(function(root){
'use strict';
const kits=new WeakMap(),tau=2*Math.PI;
const clamp=t=>Math.max(0,Math.min(1,t));
function fade(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
const bell=(x,c,r)=>Math.exp(-(((x-c)/r)**2));
const blend=(a,b,t)=>a+(b-a)*t;
function profile(rows,y){
 let i=1;
 while(i<rows.length-1&&y>rows[i][0])i++;
 const a=rows[i-1],b=rows[i],t=clamp((y-a[0])/(b[0]-a[0]));
 return a.slice(1).map((v,j)=>blend(v,b[j+1],t));
}

function kit(T){
 if(kits.has(T))return kits.get(T);
 const data=root.EmberHeroModel.data;
 const joints=Object.fromEntries(data.bones.map((name,i)=>[name,i]));
 const matrices=data.bindMatrices.map(m=>new T.Matrix4().fromArray(m));
 const point=new T.Vector3(),cache=new Map();
 const bind=(a,b,t)=>({[a]:1-t,[b]:t});
 function trunk(y){
  if(y<1.78)return bind('hips','spine',fade(1.48,1.78,y));
  if(y<2.34)return bind('spine','chest',fade(1.78,2.1,y));
  return bind('chest','neck',fade(2.37,2.50,y));
 }
 // Combine disconnected panels into one indexed draw per material. A
 // coordinate space and a skin binding can differ at flexible joints.
 function batch(){
  const parts=new Map();
  function surface(role,space,cols,rows,sample,reverse=false){
   if(!parts.has(role))parts.set(role,{position:[],color:[],skinIndex:[],skinWeight:[],uv:[],index:[],seams:[]});
   const g=parts.get(role),start=g.position.length/3,step=cols+1;
   for(let j=0;j<=rows;j++){
    for(let i=0;i<=cols;i++){
     const u=i/cols,v=j/rows;
     const {x,y,z,shade=1,rgb,weights=space,uv}=sample(u,v,i,j);
     point.set(x,y,z);
     if(space)point.applyMatrix4(matrices[joints[space]]);
     g.position.push(point.x,point.y,point.z);
     g.uv.push(...(uv||[u,v]));
     g.color.push(...(rgb||[shade,shade,shade]));
     const pairs=typeof weights==='string'?[[weights,1]]:Object.entries(weights);
     for(let k=0;k<4;k++){
      g.skinIndex.push(k<pairs.length?joints[pairs[k][0]]:0);
      g.skinWeight.push(k<pairs.length?pairs[k][1]:0);
     }
     if(i&&j){
      const d=start+j*step+i,c=d-1,b=d-step,a=b-1;
      if(reverse)g.index.push(a,c,b,c,d,b);
      else g.index.push(a,b,c,c,b,d);
     }
    }
    const a=start+j*step,b=a+cols;
    if([0,1,2].every(k=>Math.abs(g.position[a*3+k]-g.position[b*3+k])<1e-6))g.seams.push([a,b]);
   }
  }
  // Horizontal sections [height, half-width, depth, Z offset, bevel light].
  function shell(role,bone,rows,opt={}){
   const {count=20,center=0,arc=tau,warp,weights}=opt;
   surface(role,bone,count,rows.length-1,(u,v,i,j)=>{
    const a=center+arc*(u-.5),[y,rx,rz=rx,cz=0,shade=1]=rows[j];
    const p={x:Math.sin(a)*rx,y,z:Math.cos(a)*rz+cz,shade,weights:typeof weights==='function'?weights(y):weights};
    warp?.(p,a,u,v,i,j);
    // Keep the bottom of the greave with the instep when the shin
    // leans over a planted shoe. The rigid top still follows the knee.
    if(!p.weights&&bone?.startsWith('lower_leg_')&&p.y<-.361)
     p.weights=bind(bone,bone.replace('lower_leg_','foot_'),fade(-.361,-.555,p.y));
    return p;
   });
  }
  // Raised octagonal settings, bosses and cut stones, seen from either side.
  function setting(role,bone,cx,cy,cz,w,h,depth,opts={}){
   const {face=1,hole=0,count=8,tilt=0,weights}=opts;
   const rings=[[1,0,.4],[1,.54,.67],[.86,1,1.38],[hole||.54,1,.94],[hole*.86,hole?.12:1.55,hole?.44:1.18]];
   surface(role,bone,count,4,(u,v,i,j)=>{
    const [r,d,shade]=rings[j],a=tau*u+tilt;
    return {x:cx+face*w*r*Math.cos(a),y:cy+h*r*Math.sin(a),z:cz+face*depth*d,shade,weights};
   });
  }
  function finish(){
   const out={};
   for(const [role,g] of parts){
    const geometry=new T.BufferGeometry();
    for(const [key,n] of Object.entries({position:3,color:3,uv:2,skinWeight:4}))geometry.setAttribute(key,new T.Float32BufferAttribute(g[key],n));
    geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(g.skinIndex,4));
    geometry.setIndex(g.index);geometry.computeVertexNormals();
    const normals=geometry.attributes.normal,other=new T.Vector3();
    for(const [a,b] of g.seams){
     point.fromBufferAttribute(normals,a).add(other.fromBufferAttribute(normals,b)).normalize();
     for(const i of [a,b])normals.setXYZ(i,point.x,point.y,point.z);
    }
    geometry.computeBoundingBox();geometry.computeBoundingSphere();
    geometry.userData.anatomicalHero={version:2,role,sex:'male'};
    geometry.userData.characterArt={version:2,profile:'hero'};
    geometry.userData.heroBody=true;
    out[role]=geometry;
   }
   return out;
  }
  return {surface,shell,setting,finish};
 }

 // Sculpt paired muscles into a continuous surface. The same function is
 // sampled by the leather harness and the breastplate so they follow the ribs.
 const torsoRows=[
  [1.32,.337,.216,0],[1.44,.357,.223,.003],[1.56,.336,.211,.008],
  [1.66,.319,.208,.009],[1.79,.344,.222,.006],[1.91,.397,.242,0],
  [2.03,.451,.256,-.006],[2.14,.493,.264,-.01],[2.23,.511,.237,-.012],
  [2.30,.532,.194,-.014],[2.345,.498,.188,-.017],[2.385,.422,.155,-.019],
  [2.412,.309,.136,-.018],[2.451,.193,.12,-.01],[2.493,.126,.103,.003],[2.55,.105,.094,.014]
 ];
 function torso(x,y,face){
  const [rx,rz,cz]=profile(torsoRows,y),c=Math.sqrt(Math.max(0,1-(x/rx)**2)),s=Math.abs(x);
  let z=rz*c,light=.86;
  if(face>0){
   const pec=fade(.022,.103,s)*fade(.494,.363,s)*fade(1.99,2.096,y+s*.062)*fade(2.36,2.19,y-.08*s);
   const fold=bell(y,2.027-.07*s+.72*(s-.17)**2,.022)*fade(.42,.28,s);
   const seam=bell(x,0,.022)*fade(1.51,1.68,y)*fade(2.34,2.18,y);
   const collar=bell(y,2.278+.19*s,.022)*fade(.44,.29,s);
   const hollow=bell(s,.065,.056)*bell(y,2.32,.056);
   // Linea alba, alternating tendons, rib margin and anterior obliques.
   const oblique=bell(s,.24+(y-1.75)*.37,.053)*bell(y,1.846,.172);
   const flank=bell(s,.19+(y-1.76)*.18,.025)*bell(y,1.81,.21);
   const navel=bell(x,0,.017)*bell(y,1.654,.019);
   let abs=0;
   for(const [height,width] of [[1.586,.095],[1.721,.070],[1.846,.062],[1.962,.065]]){
    abs+=bell(y,height-.087*s+.004*Math.sign(x),width)*bell(s,.09+.06*(y-1.6),.072);
   }
   const tendon=bell(s,.062+(y-2.32)*.37,.026)*fade(2.295,2.438,y);
   const cut=bell(y,1.539+.34*s,.022)*fade(.11,.24,s);
   const ribs=(.5+.5*Math.cos((y-.75*s)*79))*bell(y,1.961,.11)*bell(s,.31,.069);
   z+=c*(.038*bell(x,0,.134)*bell(y,2.398,.056)+.063*pec-.009*fold-.012*seam+.019*collar-.012*hollow+.042*abs+.022*oblique-.01*flank-.011*cut-.017*navel+.017*tendon+.014*ribs);
   light+=c*(.09*pec-.137*fold-.12*seam+.09*collar-.14*hollow+.20*abs-.13*flank-.13*cut-.37*navel+.10*ribs);
  }else{
   const spine=bell(x,0,.033),blade=bell(s,.236,.127)*bell(y,2.104+.25*s,.177);
   const lat=bell(s,.256,.124)*bell(y,1.952+.29*s,.198);
   const lumbar=bell(s,.097,.068)*bell(y,1.745,.248);
   const traps=bell(y,2.386-.56*s,.092)*fade(.439,.229,s);
   z+=c*(.049*blade+.036*lat+.032*lumbar+.039*traps-.024*spine);
   light+=c*(.075*blade+.083*traps+.062*lumbar-.19*spine);
  }
  light*=1-.15*bell(y,1.577,.05)-.32*fade(2.328,2.48,y)-.35*bell(x,0,.136)*bell(y,2.407,.055)-.15*fade(.334,.49,s);
  return {x,y,z:cz+face*z,weights:trunk(y),rgb:[light,light*.846,light*.853]};
 }
 const upperRows=[
  [-.667,.088,.096,0],[-.60,.114,.118,-.008],[-.535,.113,.124,-.01],
  [-.457,.127,.144,-.007],[-.37,.148,.161,0],[-.297,.14,.164,.002],
  [-.245,.143,.152,-.004],[-.186,.162,.167,-.008],[-.104,.179,.178,-.002],
  [-.023,.182,.181,0],[.04,.168,.162,0],[.086,.129,.125,0],[.112,.066,.059,0],[.118,0,0,0]
 ];
 function armPoint(bone,side,a,y,pad=0){
  const [rx,rz,cz]=profile(upperRows,y),s=Math.sin(a)*side,c=Math.cos(a);
  const bicep=bell(y,-.354,.118)*bell(c,1,.47),tricep=bell(y,-.269,.166)*bell(c,-.96,.6);
  const cut=bell(y,-.168-.09*s,.024)*bell(s,.6,.51);
  const shoulder=bell(y,-.088,.123)*bell(s,.68,.62);
  const relief=.031*bicep+.024*tricep+.014*shoulder-.012*cut;
  const outer=.011*bell(y,-.31,.148)-.039*fade(-.143,.106,y);
  const light=.84+.12*bicep+.11*shoulder-.171*cut-.21*fade(-.18,-.93,s)-.096*bell(y,-.56,.07);
  return {x:Math.sin(a)*(rx+pad+relief)+side*(.012+outer),y,z:cz+c*(rz+pad+relief),
   rgb:[light,.846*light,.865*light],weights:bind(bone,bone.replace('upper','lower'),fade(-.51,-.687,y))};
 }
 function physique(b){
  b.surface('skin',null,96,80,(u,v)=>{
   const a=tau*(u-.5),y=1.32+v*1.23;
   const p=torso(Math.sin(a)*profile(torsoRows,y)[0],y,Math.cos(a)>=0?1:-1);
   p.uv=[u*6,v*3];return p;
  });
  for(const [suffix,side]of [['l',-1],['r',1]]){
   const bone='upper_arm_'+suffix;
   b.surface('skin',bone,36,38,(u,v)=>armPoint(bone,side,tau*(u-.5),blend(-.667,.118,v)));
   // Double ink band and an open spiral ending in a tapered blade.
   function ink(cols,sample){
    b.surface('ink',bone,cols,4,(u,v)=>{
     const [a,y]=sample(u,v);
     const p=armPoint(bone,side,a,y,.0037);
     delete p.rgb;p.shade=.69+.32*Math.sin(Math.PI*v);return p;
    });
   }
   for(const [mid,width]of [[-.471,.043],[-.418,.012]])ink(46,(u,v)=>[tau*u,mid+.023*Math.cos(tau*u+.5)+(v-.5)*width]);
   if(side>0)ink(100,(u,v)=>{
    const angle=u*2.75*Math.PI-.47,r=.212*(1-.91*u)+(v-.5)*.043*Math.sin(Math.PI*u)**.45;
    return [.98+Math.sin(angle)*r*5.15,-.133+Math.cos(angle)*r*.90];
   });
  }
 }

 // Rolled edges, hammered ridges and overlapping articulated lames.
 function rim(b,role,bone,y,r,d,h,cz=0,extra={}){
  b.shell(role,bone,[[y-h,r-.013,d-.013,cz,.41],[y-h*.63,r,d,cz,.87],
   [y+h*.66,r,d,cz,1.08],[y+h,r-.012,d-.012,cz,1.45]],extra);
 }
 function plate(b,role,bone,y,r,d,h,center=0,span=2.86,point=.048,cz=0){
  b.shell(role,bone,[[y-h,r-.017,d-.013,cz,.4],[y-h+.016,r,d,cz,.95],
   [y+h-.022,r+.008,d+.008,cz,.85],[y+h,r-.008,d-.006,cz,1.43]],{
   center,arc:span,count:12,warp(p,a,u,v,i){
    const c=Math.abs(2*u-1),ridge=Math.max(0,1-3*c);
    p.y-=point*(1-c);p.x+=.018*ridge*Math.sin(a);p.z+=.018*ridge*Math.cos(a);
    p.shade*=i===0||i===12?.38:i===6?1.67:i===5?.73:i===7?1.08:1;
   }});
 }
 function costume(b){
  b.shell('trousers','hips',[[-.385,.12,.128],[-.331,.309,.203],[-.25,.408,.22],[-.133,.425,.24],[-.02,.37,.229],[.038,.337,.211]],{count:24});
  b.shell('leather','hips',[[-.137,.422,.254,0,.39],[-.095,.405,.265],[-.026,.394,.259],[.008,.384,.253],[.074,.366,.25],[.088,.344,.235,0,1.32]],{count:28});
  for(const [y,x,z]of [[-.106,.419,.27],[-.02,.403,.268],[.063,.377,.257]])rim(b,'gold','hips',y,x,z,.012,0,{count:24});
  for(const face of [-1,1]){
   b.setting('metal','hips',0,-.018,.263*face,.138,.119,.029,{face,tilt:Math.PI/8});
   b.setting('gold','hips',0,-.018,.286*face,.105,.094,.018,{face,hole:.64,tilt:Math.PI/8});
   b.setting('glow','hips',0,-.018,.304*face,.041,.067,.018,{face,count:4});
  }
  for(const [suffix,side]of [['l',-1],['r',1]]){
   const arm='lower_arm_'+suffix,leg='upper_leg_'+suffix,calf='lower_leg_'+suffix,foot='foot_'+suffix;
   b.shell('fabric',arm,[[-.58,.072,.089],[-.51,.086,.102],[-.32,.115,.129],[-.148,.146,.15],[-.05,.132,.133],[.033,.106,.114],[.08,.087,.09]],{count:16});
   rim(b,'leather',arm,-.004,.145,.154,.034);
   rim(b,'gold',arm,-.025,.148,.156,.009);
   b.shell('leather',arm,[[-.574,.086,.095],[-.478,.098,.112],[-.387,.103,.119],[-.29,.129,.143],[-.15,.152,.162],[-.116,.143,.152]],{count:16});
   plate(b,'metal',arm,-.354,.136,.146,.107,side*.77,3.54,.043);
   plate(b,'metal',arm,-.248,.15,.157,.088,side*.77,3.54,.069);
   plate(b,'gold',arm,-.31,.154,.161,.014,side*.77,3.54,.068);
   plate(b,'metal',arm,-.163,.161,.173,.066,side*.79,3.61,.083);
   // Short cuff plates cover the wrist without blocking the grip.
   plate(b,'metal',arm,-.524,.113,.128,.047,side*1.22,2.85,.022);
   rim(b,'gold',arm,-.512,.109,.126,.024);
   rim(b,'gold',arm,-.119,.174,.181,.019);
   b.setting('gold',arm,side*.054,-.267,.158,.05,.077,.013,{count:4});
   b.setting('glow',arm,side*.054,-.267,.171,.029,.048,.009,{count:4});
   // The knee is covered by trousers blended across the bending joint.
   b.shell('trousers',leg,[[-.79,.138,.144],[-.68,.145,.152],[-.583,.151,.156],[-.438,.176,.182],[-.292,.192,.202],[-.173,.201,.217],[-.047,.204,.221],[.063,.177,.176]],{
    count:18,weights:y=>bind(leg,calf,fade(-.546,-.787,y))});
   b.shell('leather',leg,[[-.42,.176,.187],[-.351,.205,.211],[-.162,.216,.233],[-.06,.22,.232],[.058,.214,.225],[.108,.182,.199]],{count:16});
   // Sliding hip panels, suspended separately from each thigh.
   for(let j=0;j<3;j++){
    const r=.216-j*.012,y=-.081-.16*j;
    plate(b,'metal',leg,y,r,r+.027,.113,side*.89,2.38,.074);
    plate(b,'gold',leg,y-.088,r+.004,r+.031,.014,side*.89,2.39,.074);
   }
   for(const y of [-.155,-.312])b.setting('gold',leg,.09*side,y,y>-.20?.232:.219,.017,.017,.009,{count:6});
   b.shell('trousers',calf,[[-.562,.105,.128],[-.417,.12,.139],[-.26,.152,.168,-.018],[-.138,.144,.158,-.008],[-.01,.138,.142],[.042,.125,.129]],{count:16});
   b.shell('leather',calf,[[-.569,.108,.126],[-.401,.128,.153],[-.247,.157,.181,-.017],[-.157,.151,.17,-.015],[-.124,.142,.156,-.01]],{count:18});
   b.shell('leather',calf,[[-.58,.098,.117,.012],[-.55,.113,.14],[-.468,.125,.146]],{
    count:16,weights:y=>bind(calf,foot,fade(-.466,-.58,y))});
   plate(b,'metal',calf,-.015,.16,.17,.128,0,3.71,.067);
   plate(b,'gold',calf,.091,.171,.179,.018,0,3.70,.065);
   b.setting('gold',calf,0,-.063,.186,.062,.083,.013,{count:4,hole:.67});
   rim(b,'gold',calf,-.204,.166,.192,.023,-.014);
   // Shoe sole is .02 above the ankle pivot in bind space (Y = 0).
   b.shell('leather',foot,[[.02,0,0,.04,.31],[.02,.109,.218,.048,.34],[.02,.121,.229,.048,.21],[.024,.144,.26,.061,.36],[.062,.146,.261,.061,.43],
    [.079,.143,.256,.059,1.08],[.116,.135,.242,.051],[.15,.124,.198,.018],
    [.182,.112,.129,-.056],[.20,.105,.115,-.06],[.218,.008,.01,-.062]],{count:20});
   for(const face of [1,-1]){
    // A divided surcoat. Weight each half to the advancing leg rather than
    // hanging a rigid rectangle in front of the thighs.
    function panel(role,start,end,offset){
     b.surface(role,null,role==='cape'?10:2,13,(u,v)=>{
      const s=blend(start,end,u),drop=1-v;
      const hem=(.108*s-.082*Math.cos(3*s)+.019*Math.cos(11*s))*drop**6;
      const x=side*(.138*s+drop*(.047*s+.011));
      const y=1.415-(face===1?.92:.942)*drop+hem;
      const pleat=.018*Math.sin(s*9.38+.27*drop)+.008*Math.cos(s*16);
      const z=face*(.246+.052*fade(0,.29,drop)+pleat-.029*s*s+offset);
      return {x,y,z,weights:bind('hips',leg,fade(.009,.694,drop)),shade:.74+pleat*13+.14*v,
       uv:[.25*s,v]};
     },side*face<0);
    }
    panel('cape',0,1,0);panel('gold',.89,.978,.006);panel('stitch',.804,.821,.005);
   }
  }
 }

 // Follow the contour over the left shoulder, down both sides to the belt.
 function harness(b){
  for(const face of [1,-1]){
   function strap(role,from,to,offset){
    b.surface(role,null,role==='leather'?8:2,52,(u,v)=>{
     const width=blend(from,to,u),t=Math.min(v/.87,1),turn=fade(.78,1,t);
     const x=blend(.303,-.359,t)+width*blend(.79,1,turn);
     const y=blend(1.499,2.32,t)+width*.61*(1-turn);
     const p=torso(x,y,face);
     const a=clamp((v-.87)/.13)*Math.PI*.5;
     p.z=(p.z+face*(offset+.006*Math.cos(width*20)))*Math.cos(a);
     p.y+=Math.sin(a)*(.065+.265*width+offset);
     p.weights=trunk(p.y);
     delete p.rgb;p.shade=.78+.3*Math.cos(width*17)-.14*Math.sin(v*18);
     p.uv=[u,v*2];return p;
    },face<0);
   }
   strap('leather',-.068,.068,.018);
   for(const s of [-1,1])strap('stitch',s*.055-.0025,s*.055+.0025,.023);
   for(const v of [.137,.208,.303,.466,.777,.851]){
    const x=blend(.303,-.359,v),y=blend(1.499,2.32,v),p=torso(x,y,face);
    b.setting('gold',null,x,y,p.z+face*.018,.011,.011,.009,{face,weights:p.weights,count:6});
   }
   const x=-.125,y=2.027,z=torso(x,y,face).z+face*.021,weights=trunk(y);
   b.setting('metal',null,x,y,z,.117,.119,.032,{face,weights,hole:.66,tilt:Math.PI/8});
   b.setting('gold',null,x,y,z+face*.033,.071,.071,.015,{face,weights,hole:.62});
   if(face>0)b.setting('glow',null,x,y,z+face*.041,.033,.052,.016,{face,weights,count:4});
  }
 }
 function cuirass(b){
  function shellSurface(role,from,to,offset){
   b.surface(role,null,52,role==='metal'?36:4,(u,v)=>{
    const a=tau*(u-.5),level=blend(from,to,v);
    const y=1.522+.776*level+.048*Math.abs(Math.sin(a))*level**4-.07*bell(a,0,.43);
    const p=torso(Math.sin(a)*profile(torsoRows,y)[0],y,Math.cos(a)>=0?1:-1);
    const pad=offset+.012*Math.sin(v*Math.PI);
    p.z+=(.042+pad)*Math.cos(a);p.x+=(.028+pad)*Math.sin(a);
    delete p.rgb;p.shade=.84+.33*bell(p.x,0,.039)+.14*Math.sin(Math.PI*v);return p;
   });
  }
  shellSurface('metal',0,1,0);
  for(const height of [.127,.267,.41,1])shellSurface('gold',height-.033,height,.017);
  b.setting('gold','chest',0,.003,.358,.123,.147,.025,{hole:.67,count:4});
  b.setting('glow','chest',0,.003,.382,.049,.077,.017,{count:4});
 }
 function gear(slot,rare,b){
  if(slot==='chest'){
   if(rare)cuirass(b);else harness(b);
  }
  for(const [suffix,side]of [['l',-1],['r',1]]){
   if(slot==='shoulders'||(slot==='chest'&&side<0)){
    const bone='upper_arm_'+suffix,outer=slot==='shoulders';
    const scale=outer?1.19:1;
    const shifted={warp:p=>{p.x=p.x*scale+side*(outer?.068:.039);p.z*=scale;p.y=p.y*scale+(outer?.02:0)-side*p.x*.374;}};
    b.shell(outer?'metal':'leather',bone,[[-.146,.186,.196,0,.39],[-.104,.22,.231],[-.034,.221,.234],[.054,.202,.207],[.117,.151,.154],[.146,.086,.092],[.151,.005,.006]],shifted);
    rim(b,'gold',bone,-.082,.232,.242,.019,0,shifted);
    rim(b,'gold',bone,.058,.212,.218,.009,0,shifted);
    for(const angle of [-.65,.75,1.51,2.42]){
     const x=Math.sin(angle)*.228;
     b.setting('gold',bone,(x+.035)*side*scale,-.012-x*.383,Math.cos(angle)*.232*scale,.016,.018,.012,{count:6});
    }
    rim(b,'metal',bone,-.127,.222,.229,.027,0,shifted);
    b.setting('gold',bone,.058*side,-.03,.232*scale,.047,.061,.019,{count:4});
    b.setting('glow',bone,.058*side,-.03,.249*scale,.025,.039,.013,{count:4});
   }
   if(slot==='feet'){
    const calf='lower_leg_'+suffix,foot='foot_'+suffix;
    b.shell('metal',calf,[[-.534,.122,.147],[-.47,.128,.155],[-.392,.139,.166],[-.281,.161,.198,-.013],[-.246,.155,.19,-.014]],{
     warp:(p,a)=>{p.z+=.027*bell(a,0,.31);p.shade=.73+.58*bell(a,0,.23);}});
    rim(b,'gold',calf,-.502,.137,.159,.024);
    rim(b,'gold',calf,-.283,.166,.205,.019,-.012);
    plate(b,'metal',calf,-.297,.166,.182,.032,0,2.68,.089);
    plate(b,'metal',calf,-.41,.148,.175,.038,0,2.54,.059);
    b.shell('metal',foot,[[.07,.15,.21,.122,.52],[.081,.15,.21,.122,1.23],
     [.108,.143,.205,.119],[.143,.127,.186,.103],[.158,.111,.131,.079],
     [.192,.09,.08,.019],[.199,.055,.046,.006]],{warp:(p,a)=>{p.y+=.018*bell(a,0,.35);}});
    const toe={arc:3.71,warp:(p,a)=>{p.y+=.018*bell(a,0,.35);}};
    b.shell('gold',foot,[[.076,.152,.212,.123,.52],[.081,.154,.215,.122,1.12],
     [.091,.153,.215,.12],[.095,.148,.206,.118]],toe);
    b.shell('metal',foot,[[.129,.137,.199,.108,.54],[.135,.139,.201,.106,1.42],
     [.155,.124,.173,.091],[.172,.108,.123,.056,.67]],toe);
   }
   if(slot==='hands'){
    const bone='lower_arm_'+suffix;
    plate(b,'metal',bone,-.224,.178,.19,.139,side*.79,3.24,.099);
    plate(b,'gold',bone,-.333,.181,.195,.015,side*.79,3.24,.099);
    rim(b,'gold',bone,-.47,.151,.164,.021);
   }
  }
 }

 function parts(name){
  if(cache.has(name))return cache.get(name);
  const b=batch();
  if(name==='physique')physique(b);
  else if(name==='costume')costume(b);
  else if(name==='collar'){
   const drape={warp:(p,a)=>{p.y-=.088*bell(a,0,.42);},count:32};
   b.shell('fabric','chest',[[.162,.402,.316],[.206,.472,.345],[.24,.434,.328],[.28,.385,.292],[.30,.321,.251],[.32,.19,.207],[.328,.148,.17]],drape);
   rim(b,'gold','chest',.217,.481,.352,.012,0,drape);
  }
  else gear(name.split('/')[0],name.endsWith('/rare'),b);
  const result=b.finish();cache.set(name,result);return result;
 }
 const colors={metal:'#bcc8da',gold:'#efb353',stitch:'#e7ba77',glow:'#39e4ec',ink:'#147d9b',
  leather:'#7c5039',cape:'#b12a43',trousers:'#353744',fabric:'#46697a'};
 function material(role,rare=false){
  const m=new T.MeshStandardMaterial({name:role,vertexColors:true,side:T.DoubleSide});
  root.EmberHeroModel.kit(T).material(m);
  m.color.set(colors[role]);
  if(role==='metal'||role==='gold'){
   m.metalness=.29;
   if(!m.roughnessMap){m.roughness=.38;m.bumpScale=.00085;}
   if(rare)m.color.set(role==='metal'?'#ad5942':'#ffce70');
  }
  if(role==='glow'){
   if(rare)m.color.set('#ff9f3f');
   m.emissive.copy(m.color);m.emissiveIntensity=.33;m.roughness=.21;
  }
  return m;
 }
 function tint(m,flame,classId){
  const palette=flame?{cape:'#e64024',metal:'#99635c',gold:'#ffd478',leather:'#592d26',fabric:'#91322d',glow:'#ffa332'}:
   classId==='mage'?{cape:'#6842ac',metal:'#a3a2d4',leather:'#533e60',fabric:'#65558c',glow:'#a28bff'}:
   classId==='ranger'?{cape:'#306e50',metal:'#95adab',fabric:'#637e64',glow:'#83dfaa'}:{};
  m.color.set(palette[m.name]||colors[m.name]);
  if(m.name==='glow')m.emissive.copy(m.color);
 }
 function attach(models){
  const torso=new T.Group();torso.name='hero_physique';
  const skin=models.getObjectByName('classic_skin');
  const complexion=root.EmberMalePortrait.kit(T).material(new T.MeshStandardMaterial({name:'skin',vertexColors:true}));
  // Both costumes use the same body, ink and gloves, bound only once.
  const surfaces={...parts('physique'),gloves:root.EmberHeroModel.kit(T).part('gloves')};
  for(const [role,g]of Object.entries(surfaces)){
   const mat=role==='skin'?complexion:material(role==='gloves'?'leather':role);
   if(role==='gloves')mat.color.set('#765137');
   const mesh=new T.SkinnedMesh(g,mat);mesh.name='hero_'+role;
   mesh.bind(skin.skeleton,new T.Matrix4());mesh.castShadow=true;mesh.frustumCulled=false;torso.add(mesh);
  }
  const collar=new T.Group();torso.add(collar);
  for(const [role,g]of Object.entries(parts('collar'))){
   const mat=material(role);tint(mat,false,'mage');
   const mesh=new T.SkinnedMesh(g,mat);mesh.name='hero_collar_'+role;
   mesh.bind(skin.skeleton,new T.Matrix4());mesh.castShadow=true;mesh.frustumCulled=false;collar.add(mesh);
  }
  models.add(torso);
  return function sync(male,classId){
   collar.visible=classId==='mage';
   models.parent.userData.fittedBody=male;
   models.parent.userData.fittedCollar=male&&collar.visible;
   torso.visible=male; complexion.color.copy(skin.material.color);
  };
 }
 const api={parts,material,tint,attach};kits.set(T,api);return api;
}
root.EmberHeroBody={kit};
})(typeof window==='undefined'?globalThis:window);
