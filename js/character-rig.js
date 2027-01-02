/* Emberwild reusable procedural humanoid rig.
 * Local +Z is forward, +Y up. All proportions in world units.
 * The joints are real THREE.Bone transforms shared by the weighted GLB models,
 * weapon/equipment attachments and the lightweight procedural fallback.
 */
(function(root){
'use strict';
function create(T, options={}){
  const skin=options.skin||'guardian', art=root.EmberHeroArt?.create(T);
  const group=new T.Group();group.name='Character';
  const model=new T.Bone();model.name='rig_root';model.position.y=1.2;group.add(model);
  const joints={root:model};
  function joint(name,parent,x,y,z){const g=new T.Bone();g.name=name;g.position.set(x,y,z);parent.add(g);joints[name]=g;return g;}
  function material(color,emissive){return new T.MeshStandardMaterial({color,roughness:.78,metalness:.18,flatShading:false,emissive:emissive||0,emissiveIntensity:emissive ? 0.45 : 0});}
  function cube(parent,name,w,h,d,x,y,z,color){const m=new T.Mesh(new T.BoxGeometry(w,h,d),material(color));m.name=name;m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
  function ellipsoid(parent,name,w,h,d,x,y,z,color){const m=new T.Mesh(new T.SphereGeometry(1,18,12),material(color));m.name=name;m.scale.set(w/2,h/2,d/2);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
  function tapered(parent,name,top,bottom,height,x,y,z,color){const m=new T.Mesh(new T.CylinderGeometry(top,bottom,height,14,1),material(color));m.name=name;m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
  const palette=skin==='ranger'?{armor:'#637e64',fabric:'#829b74',cape:'#567357',accent:'#b8c88e'}:{armor:'#626e79',fabric:'#a0b0a3',cape:'#81958a',accent:'#d7ae6b'};
  const hips=joint('hips',model,0,.30,0);
  ellipsoid(hips,'pelvis',.67,.43,.48,0,0,0,palette.armor);
  const spine=joint('spine',hips,0,.27,0);
  const chest=joint('chest',spine,0,.34,0);
  const body=ellipsoid(chest,'body',.86,.97,.59,0,-.09,0,palette.armor);
  const neck=joint('neck',chest,0,.38,0);
  const head=joint('head',neck,0,.11,0);
  ellipsoid(head,'face',.45,.49,.43,0,.09,.025,'#dab58d');
  ellipsoid(head,'hair',.7,.41,.63,0,.43,-.07,'#59483b');
  const cloth=ellipsoid(chest,'cloak',.85,1.04,.12,0,-.28,-.33,palette.cape);
  const left=joint('upper_leg_l',hips,-.24,-.23,0);
  tapered(left,'thigh_l',.19,.15,.68,0,-.34,0,'#514f46');
  const kneeL=joint('lower_leg_l',left,0,-.68,0);
  tapered(kneeL,'shin_l',.16,.12,.61,0,-.30,0,'#514f46');
  const footL=joint('foot_l',kneeL,0,-.61,.08);
  ellipsoid(footL,'boot_l',.35,.22,.52,0,-.02,.12,'#393d40');
  const right=joint('upper_leg_r',hips,.24,-.23,0);
  tapered(right,'thigh_r',.19,.15,.68,0,-.34,0,'#514f46');
  const kneeR=joint('lower_leg_r',right,0,-.68,0);
  tapered(kneeR,'shin_r',.16,.12,.61,0,-.30,0,'#514f46');
  const footR=joint('foot_r',kneeR,0,-.61,.08);
  ellipsoid(footR,'boot_r',.35,.22,.52,0,-.02,.12,'#393d40');
  const leftArm=joint('upper_arm_l',chest,-.53,.20,0);
  leftArm.rotation.z=-.17;
  tapered(leftArm,'upper_arm_mesh_l',.17,.125,.61,0,-.30,0,palette.armor);
  const elbowL=joint('lower_arm_l',leftArm,0,-.61,0);
  tapered(elbowL,'forearm_l',.15,.105,.53,0,-.265,0,'#514f46');
  const handL=joint('hand_l',elbowL,0,-.53,0);
  ellipsoid(handL,'glove_l',.27,.28,.27,0,-.06,0,'#403e40');
  const arm=joint('upper_arm_r',chest,.53,.20,0);
  arm.rotation.z=.17;
  tapered(arm,'upper_arm_mesh_r',.17,.125,.61,0,-.30,0,palette.armor);
  const elbowR=joint('lower_arm_r',arm,0,-.61,0);
  tapered(elbowR,'forearm_r',.15,.105,.53,0,-.265,0,'#514f46');
  const handR=joint('hand_r',elbowR,0,-.53,0);
  ellipsoid(handR,'glove_r',.27,.28,.27,0,-.06,0,'#403e40');
  // Weapon attaches to the right hand; these references preserve game combat.
  const socket=joint('weapon_r',handR,0,-.14,.05);
  const blade=tapered(socket,'blade',.072,.115,1.02,0,-.51,.12,'#d1ded5');
  const guard=cube(socket,'guard',.50,.11,.19,0,-.12,.12,'#e2bd78');
  if(art){blade.geometry.dispose();blade.geometry=art.swordBlade();guard.geometry.dispose();guard.geometry=art.plate([[-.24,.045],[-.13,.005],[0,.02],[.13,.005],[.24,.045],[.20,-.035],[.10,-.05],[0,-.025],[-.10,-.05],[-.20,-.035]],.075,.012);}
  const hilt=tapered(guard,'sword_grip',.043,.043,.27,0,.185,0,'#493c32');
  const pommel=ellipsoid(guard,'sword_pommel',.11,.10,.11,0,.35,0,'#d7ae6b');
  hilt.userData.weaponPart=pommel.userData.weaponPart=true;
  // A dedicated back socket can carry bows, backpacks and capes.
  joint('back',chest,0,0,-.38);
  function setSkin(next){
    const palettes={
      guardian:{armor:'#626e79',cape:'#81958a'},
      ranger:{armor:'#637e64',cape:'#567357'},
      mage:{armor:'#65558c',cape:'#423768'},
      flame_guardian:{armor:'#48444c',cape:'#932e32'}
    };
    const p=palettes[next]||palettes.guardian;
    body.material.color.set(p.armor);cloth.material.color.set(p.cape);
  }
  // Animation only: rest transforms above and GLB inverse bind matrices stay unchanged.
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
  const mix=(a,b,t)=>a+(b-a)*t;
  function chain(upper,lower,end){return {upper,lower,end,a:lower.position.length(),b:end.position.length(),axisA:lower.position.clone().normalize(),axisB:end.position.clone().normalize(),start:new T.Vector3(),delta:new T.Vector3(),pole:new T.Vector3(),mid:new T.Vector3(),resolved:new T.Vector3(),direction:new T.Vector3(),q:new T.Quaternion(),parentQ:new T.Quaternion()};}
  const legL=chain(left,kneeL,footL),legR=chain(right,kneeR,footR),armL=chain(leftArm,elbowL,handL),armR=chain(arm,elbowR,handR);
  function solve(c,target,pole,orientation){
    c.upper.updateWorldMatrix(true,false);c.start.setFromMatrixPosition(c.upper.matrixWorld);
    c.delta.copy(target).sub(c.start);const length=clamp(c.delta.length(),.025,c.a+c.b-.0002);c.delta.normalize();c.resolved.copy(c.start).addScaledVector(c.delta,length);
    c.pole.copy(pole).sub(c.start);c.pole.addScaledVector(c.delta,-c.pole.dot(c.delta));
    if(c.pole.lengthSq()<1e-8)c.pole.set(0,0,1).addScaledVector(c.delta,-c.delta.z);c.pole.normalize();
    const along=(c.a*c.a-c.b*c.b+length*length)/(2*length),height=Math.sqrt(Math.max(0,c.a*c.a-along*along));
    c.mid.copy(c.start).addScaledVector(c.delta,along).addScaledVector(c.pole,height);
    c.upper.parent.getWorldQuaternion(c.parentQ).invert();c.direction.copy(c.mid).sub(c.start).normalize().applyQuaternion(c.parentQ);
    c.upper.quaternion.setFromUnitVectors(c.axisA,c.direction);c.upper.updateMatrixWorld(true);
    c.upper.getWorldQuaternion(c.parentQ).invert();c.direction.copy(c.resolved).sub(c.mid).normalize().applyQuaternion(c.parentQ);
    c.lower.quaternion.setFromUnitVectors(c.axisB,c.direction);c.lower.updateMatrixWorld(true);
    if(orientation){c.lower.getWorldQuaternion(c.parentQ).invert();c.end.quaternion.copy(c.parentQ).multiply(orientation);c.end.updateMatrixWorld(true);}
  }
  // Contact sits between the fingers and thumb, below the centre of the palm.
  const palmOffset=new T.Vector3(0,-.18,.09),handTarget=new T.Vector3();
  function aimArm(side,palm,pole,orientation){handTarget.copy(palmOffset).applyQuaternion(orientation);handTarget.subVectors(palm,handTarget);solve(side==='l'?armL:armR,handTarget,pole,orientation);}
  function palmWorld(side,target=new T.Vector3()){return (side==='l'?handL:handR).localToWorld(target.copy(palmOffset));}
  const poseBase={chest:new T.Euler(),head:new T.Euler(),arms:{l:[],r:[]}};
  function resetUpperPose(){chest.rotation.copy(poseBase.chest);head.rotation.copy(poseBase.head);chest.updateMatrixWorld(true);}
  function resetArmPose(side){const c=side==='l'?armL:armR;[c.upper,c.lower,c.end].forEach((bone,i)=>{const q=poseBase.arms[side][i];if(q)bone.quaternion.copy(q);});c.upper.updateMatrixWorld(true);}
  const feet=[legL,legR].map((chain,index)=>({
    side:index?1:-1,chain,anchor:new T.Vector3(),target:new T.Vector3(),
    facing:new T.Quaternion(),pitch:0,stance:false,contact:true
  }));
  const heading=new T.Vector3(),direction=new T.Vector3(),travel=new T.Vector3(),facingInverse=new T.Quaternion();
  const rootPosition=new T.Vector3(),previousPosition=new T.Vector3(),velocity=new T.Vector3(),localTarget=new T.Vector3(),worldTarget=new T.Vector3(),poleTarget=new T.Vector3(),footQ=new T.Quaternion(),groupQ=new T.Quaternion(),pitchQ=new T.Quaternion();
  const footPitchAxis=new T.Vector3(1,0,0);
  let locomotion=0,runBlend=0,gaitPhase=.25,previousTime=null,previousYaw=0,initialized=false,wasMoving=false,wasRolling=false;
  const motion={locomotion:0,gaitPhase:0,running:false,strikeWeight:0,rolling:false,contacts:[true,true],speed:0};
  function resetMotion(){initialized=false;locomotion=0;runBlend=0;gaitPhase=.25;previousTime=null;wasMoving=false;wasRolling=false;for(const f of feet)f.stance=null;}
  function restFeet(){
    group.updateWorldMatrix(true,false);
    for(const f of feet){f.target.set(f.side*.24,-.02,.08).applyMatrix4(group.matrixWorld);f.anchor.copy(f.target);f.facing.copy(groupQ);f.pitch=0;f.stance=false;f.contact=true;}
  }
  // The heel, flat sole and toe are at different distances from the
  // ankle. Respect both edges even while a lifted foot settles to idle.
  function soleLift(sine,cosine){
    return Math.max((sine>0?.277:-.181)*sine+.02*(1-cosine),(sine>0?.321:-.199)*sine+.02-.024*cosine);
  }
  function animate(time,moving,attacking,options={}){
    const dt=Number.isFinite(options.dt)?clamp(options.dt,0,.05):previousTime===null?1/60:clamp(time-previousTime,1/240,.05);previousTime=time;
    group.updateWorldMatrix(true,false);rootPosition.setFromMatrixPosition(group.matrixWorld);group.getWorldQuaternion(groupQ);
    const yaw=group.rotation.y,yawDelta=Math.atan2(Math.sin(yaw-previousYaw),Math.cos(yaw-previousYaw));previousYaw=yaw;
    velocity.subVectors(rootPosition,previousPosition);const distance=velocity.length();
    const teleported=!initialized||distance>1.5||Math.abs(yawDelta)>1.2;
    if(teleported){restFeet();velocity.set(0,0,0);initialized=true;}
    else velocity.divideScalar(Math.max(.001,dt));
    previousPosition.copy(rootPosition);
    const rolling=Number.isFinite(options.roll)&&options.roll>=0,rollProgress=rolling?clamp(options.roll):0;
    const measured=options.worldMotion?Math.hypot(velocity.x,velocity.z):(moving?(options.running?7.5:5):0);
    const active=!!moving&&!rolling&&measured>.04;
    const blend=1-Math.exp(-dt*14);locomotion=mix(locomotion,active?1:0,blend);runBlend=mix(runBlend,active&&options.running&&measured>6.25?1:0,1-Math.exp(-dt*9));
    // A stride is two steps. The phase follows actual displacement so a
    // blocked player stands still and a side step can keep the bow aimed.
    const run=runBlend,world=!!options.worldMotion;
    if(active){
      if(world){
        heading.set(velocity.x,0,velocity.z).normalize();
        if(wasMoving&&!teleported)direction.lerp(heading,1-Math.exp(-dt*17));
        else direction.copy(heading);
      }
      else direction.set(0,0,1).applyQuaternion(groupQ);
    }
    travel.copy(direction).applyQuaternion(facingInverse.copy(groupQ).invert());
    const forward=travel.z,lateral=travel.x;
    const stride=(2.18+.96*smooth((measured-1)/4)+.74*run)*(1-.18*Math.abs(lateral));
    const frequency=Math.min(2.45,measured/stride);
    if(active&&!wasMoving){gaitPhase=.185;for(const f of feet)f.stance=false;}
    if(active)gaitPhase=(gaitPhase+frequency*dt)%1;
    wasMoving=active;
    const breath=Math.sin(time*2.15),phaseAngle=gaitPhase*Math.PI*2;
    const gait=Math.cos(phaseAngle+.19),support=Math.sin(phaseAngle+.28);
    const stepBob=Math.cos(phaseAngle*2-2.14+run*1.7);
    const along=gait*locomotion*forward,weight=support*locomotion;
    const drop=.025+locomotion*(.073+.032*run-(.047+.021*run)*stepBob);
    model.rotation.x=rolling?smooth(rollProgress)*Math.PI*2:0;
    model.position.y=1.2+(rolling?Math.sin(rollProgress*Math.PI)*.24:0);
    // Transfer weight over the supporting shoe, counter-rotate the chest,
    // and let the neck stabilize the gaze as the pelvis turns.
    hips.position.set(-weight*(.038-.016*run),.30-drop+.003*breath,.025*locomotion);
    hips.rotation.set(0,along*.103,-weight*.032+.003*breath);
    spine.rotation.set(.012*breath+locomotion*(.063+.112*run),-along*.065,weight*.021-lateral*locomotion*.041);
    chest.rotation.set(.011*locomotion*stepBob,-along*(.122+.045*run),weight*.034);
    neck.rotation.set(0,along*.029,0);
    head.rotation.set(-spine.rotation.x*.79,along*(.048+.036*run)+.014*Math.sin(time*.8),-weight*.018);
    if(body.userData.restY===undefined)body.userData.restY=body.scale.y;body.scale.y=body.userData.restY*(1+.009*breath);
    // The hand opposite the advancing knee comes forward. The elbows
    // bend on the upswing and the sword hand has a smaller travel arc.
    const swing=locomotion*(forward*gait+.32*lateral*support);
    const lift=.026+locomotion*(.081+.12*run),bend=.138+locomotion*(.18+.52*run);
    const spread=.064+locomotion*(.032+run*.04);
    leftArm.rotation.set(lift+swing*(.333+.136*run),0,-spread);
    arm.rotation.set(lift-swing*((options.weapon||'sword')==='sword'?.242+.093*run:.333+.136*run),0,spread);
    elbowL.rotation.set(-bend+.104*swing,0,.022);
    elbowR.rotation.set(-bend-.104*swing-.018,0,-.022);
    // Thumbs face forward and palms face the thighs in a relaxed stance.
    handL.rotation.set(0,Math.PI/2,0);handR.rotation.set(0,-Math.PI/2,0);joints.back.scale.set(1,1,1);
    const weapon=options.weapon||'sword';
    if(weapon==='sword'){
      handR.rotation.z=-.35;
      socket.position.set(.065,-.18,-.03);socket.rotation.set(0,0,Math.PI/2);
    }else if(weapon==='staff'){
      socket.position.copy(palmOffset);socket.rotation.set(0,0,-Math.PI/2);
    }else{socket.position.set(0,-.14,.05);socket.rotation.set(0,0,0);}
    const attackingNow=attacking>0&&(options.weapon||'sword')==='sword',step=clamp(options.comboStep||1,1,3),duration=step===3?.42:.3;
    if(attackingNow&&!rolling){
      const p=clamp((duration-attacking)/duration),impact=step===3?.16/.42:.105/.3;
      // The blade crosses the fist, so the elbow leads the cut without a bent-back wrist.
      const windup=step===1?[-1.05,-.20,.65,-.75,-.18]:step===2?[-.90,.35,-.60,-.75,.25]:[-1.50,0,.04,-.75,-.08];
      const strike=step===1?[-.35,.15,-.35,-.30,.18]:step===2?[-.25,-.2,.50,-.35,-.18]:[-.40,0,.10,-.25,.08];
      const follow=step===1?[.18,.25,-.40,-.12,.28]:step===2?[.10,-.35,.40,-.18,-.25]:[.12,0,.12,-.20,.05];
      const base=[arm.rotation.x,0,arm.rotation.z,elbowR.rotation.x,chest.rotation.y];let a,b,t;
      if(p<.23){a=base;b=windup;t=smooth(p/.23);}else if(p<impact){a=windup;b=strike;t=smooth((p-.23)/(impact-.23));}else if(p<.72){a=strike;b=follow;t=smooth((p-impact)/(.72-impact));}else{a=follow;b=base;t=smooth((p-.72)/.28);}
      arm.rotation.set(mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t));elbowR.rotation.x=mix(a[3],b[3],t);chest.rotation.y=mix(a[4],b[4],t);
      const weight=Math.sin(p*Math.PI);leftArm.rotation.x-=weight*.4;elbowL.rotation.x-=weight*.5;chest.rotation.x+=(step===3?.11:.035)*weight;motion.strikeWeight=weight;
    }else motion.strikeWeight=0;
    if(rolling){
      const tuck=Math.pow(Math.sin(rollProgress*Math.PI),.65);
      hips.position.y=.30-.18*tuck;hips.rotation.set(.45*tuck,0,0);spine.rotation.x=.65*tuck;chest.rotation.set(.55*tuck,0,0);neck.rotation.x=.10*tuck;head.rotation.set(.25*tuck,0,0);
      for(const c of [legL,legR]){c.upper.rotation.set(-1.35*tuck,0,0);c.lower.rotation.set(2.15*tuck,0,0);c.end.rotation.set(-.45*tuck,0,0);}
      leftArm.rotation.set(-1.4*tuck,0,-.17-.22*tuck);arm.rotation.set(-1.4*tuck,0,.17+.22*tuck);elbowL.rotation.x=elbowR.rotation.x=-1.2*tuck;joints.back.scale.y=1-.45*tuck;
      group.updateMatrixWorld(true);
      // Keep the curled body above the floor throughout a full forward tumble.
      const fitted=group.userData.fittedBody;
      let lowest=Infinity;
      for(const [bone,radius] of [[head,.32],[chest,.42],[hips,.31],[kneeL,.17],[kneeR,.17],[handL,.13],[handR,.13]]){
        bone.getWorldPosition(worldTarget);lowest=Math.min(lowest,worldTarget.y-radius);
      }
      for(const foot of [footL,footR]){
        if(fitted){
          for(const z of [-.199,.321]){
            worldTarget.set(0,.024,z).applyMatrix4(foot.matrixWorld);
            lowest=Math.min(lowest,worldTarget.y-.094);
          }
        }else lowest=Math.min(lowest,foot.getWorldPosition(worldTarget).y-.273);
      }
      const clearance=lowest-rootPosition.y;
      // The short split tabard leaves the back free to tuck closer to
      // the ground than the long cloak on the original outfit.
      model.position.y+=Math.max(0,-.095-clearance)-(fitted?Math.max(0,clearance-.192):0);
      model.updateMatrixWorld(true);wasRolling=true;
      for(const f of feet){f.contact=false;f.stance=null;}
    }else{
      if(wasRolling||teleported){restFeet();wasRolling=false;}
      group.updateMatrixWorld(true);
      const ground=rootPosition.y-.02;
      const flatStart=.074-.021*run,flatEnd=.326-.093*run,toeOff=.492-.142*run-.049*Math.abs(lateral)*(1-run);
      const lead=stride*(.20-.045*run+.039*Math.abs(lateral)),width=.24-locomotion*(.083-.065*Math.abs(lateral));
      for(const f of feet){
        if(!active){
          // Settle from the last solved position instead of replaying the
          // remaining stride after input has stopped.
          localTarget.set(f.side*.24,-.02,.08).applyMatrix4(group.matrixWorld);
          f.target.lerp(localTarget,blend);
          f.facing.slerp(groupQ,blend);f.pitch*=1-blend;f.stance=false;
          f.target.y=Math.max(f.target.y,ground+soleLift(Math.sin(f.pitch),Math.cos(f.pitch)));
          f.contact=f.target.distanceToSquared(localTarget)<.0001&&Math.abs(f.pitch)<.02;
          continue;
        }
        const phase=(gaitPhase+(f.side>0?.5:0))%1;
        const stance=phase<toeOff,flat=phase>=flatStart&&phase<=flatEnd;
        const t=clamp((phase-toeOff)/(1-toeOff));
        // Flat support is anchored in world coordinates. Roll from heel to
        // toe about the sole, then bring the bent knee past the planted leg.
        const reach=lead-phase*stride+stride*(smooth(t)+.59*t*t*(1-t)*(1-t)*(1-run));
        const heel=-.213*forward,push=(.972+.16*run)*forward;
        const pitch=stance?heel*(1-smooth(phase/flatStart))+push*smooth((phase-flatEnd)/(toeOff-flatEnd)):
          mix(push,heel,smooth((t-.05)/.72));
        f.pitch=pitch*locomotion;
        localTarget.set(f.side*width,-.02,.08*(1-locomotion)+f.side*.128*lateral*locomotion).applyMatrix4(group.matrixWorld);
        localTarget.addScaledVector(direction,reach*locomotion);
        if(stance&&world){
          if(!f.stance){
            f.anchor.copy(localTarget);f.facing.copy(groupQ);
          }
          // Release a stale contact on a hard change of direction. Keeping
          // the old target here would stretch the knee or drag the pelvis.
          const stale=f.anchor.distanceToSquared(localTarget)>.12;
          if(stale){f.anchor.copy(localTarget);f.facing.copy(groupQ);}
          f.target.copy(f.anchor);f.contact=flat&&!stale;
        }else{
          f.target.copy(localTarget);f.facing.copy(groupQ);f.contact=flat;
        }
        f.stance=stance;
        const pivot=f.pitch>0?.321:-.199,sine=Math.sin(f.pitch),cosine=Math.cos(f.pitch);
        worldTarget.set(0,0,pivot*(1-cosine)-.027*sine).applyQuaternion(f.facing);
        f.target.add(worldTarget);
        const lift=soleLift(sine,cosine);
        const clearance=(.128+.215*run)*Math.sin(Math.PI*t)*locomotion;
        f.target.y=ground+lift+clearance;
      }
      // Let the pelvis settle slightly over a planted shoe. On a sudden
      // turn, release a foothold outside leg reach before it can pull the
      // hips down or cause the solver to lift the ankle off the ground.
      let supportDrop=0;
      for(const f of feet)if(f.contact||f.stance){
        f.chain.upper.getWorldPosition(worldTarget);
        const dx=f.target.x-worldTarget.x,dz=f.target.z-worldTarget.z;
        const height=worldTarget.y-f.target.y,reach=f.chain.a+f.chain.b-.004;
        const extra=height-Math.sqrt(Math.max(0,reach*reach-dx*dx-dz*dz));
        const maxDrop=.024;
        if(extra>maxDrop){
          const limit=Math.sqrt(Math.max(0,reach*reach-(height-maxDrop)**2));
          const scale=limit/Math.max(.001,Math.hypot(dx,dz))-1;
          f.target.x+=dx*scale;f.target.z+=dz*scale;
          f.anchor.x+=dx*scale;f.anchor.z+=dz*scale;f.contact=false;
        }
        supportDrop=Math.max(supportDrop,Math.min(extra,maxDrop));
      }
      hips.position.y-=supportDrop;hips.updateMatrixWorld(true);
      for(const f of feet){
        poleTarget.set(f.side*.313,.65,.92).applyMatrix4(group.matrixWorld);
        footQ.copy(f.facing).multiply(pitchQ.setFromAxisAngle(footPitchAxis,f.pitch));solve(f.chain,f.target,poleTarget,footQ);
      }
    }
    poseBase.chest.copy(chest.rotation);poseBase.head.copy(head.rotation);
    for(const [side,c]of [['l',armL],['r',armR]])[c.upper,c.lower,c.end].forEach((bone,i)=>{(poseBase.arms[side][i]??=new T.Quaternion()).copy(bone.quaternion);});
    motion.locomotion=locomotion;motion.gaitPhase=gaitPhase;motion.running=runBlend>.5;motion.rolling=rolling;motion.contacts[0]=feet[0].contact;motion.contacts[1]=feet[1].contact;motion.speed=measured;
    return motion;
  }
  group.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(Object.values(joints));
  setSkin(skin);
  return {group,model,joints,skeleton,body,cloth,left,right,arm,blade,guard,setSkin,animate,aimArm,palmWorld,resetUpperPose,resetArmPose,resetMotion,motion};
}
root.EmberCharacterRig={create};
})(typeof window==='undefined'?globalThis:window);
