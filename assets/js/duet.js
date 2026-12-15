// An illustrative two-person sequence, driven by the same seekable time as the
// gait study. All poses and effects are reconstructed at the requested instant.
window.createDuet = function createDuet({ctx,project,surface,marker,layers,add,size}) {
  const tau=Math.PI*2, {cos,sin}=Math;
  const mix=(a,b,u)=>a+(b-a)*u;
  const ramp=(t,a,b)=>{
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  function line(points,color,width=1,fill=null) {
    ctx.beginPath();
    points.forEach((p,i)=>i ? ctx.lineTo(...project(p)) : ctx.moveTo(...project(p)));
    if(fill) {ctx.fillStyle=fill;ctx.fill();}
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function circle(p,r,color,width=1,fill=null,start=0,end=tau) {
    const [x,y]=project(p);
    ctx.beginPath();ctx.ellipse(x,y,r*size,r*size*.158,0,start,end);
    if(fill) {ctx.fillStyle=fill;ctx.fill();}
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function floor(angle) {
    const o=[0,0,0];
    for(let i=1;i<=5;i++) circle(o,.27*i,'#dfecfd4d',i===5?1.8:1);
    for(let j=0;j<90;j++){
      const a=angle+j*tau/90;
      const ray=r=>[r*cos(a),0,r*sin(a)];
      line([ray(j%5?1.31:1.25),ray(1.35)],j%5?'#c5cccf8e':'#e2f5ff',1.45);
    }
    circle(o,1.35,'#f6f4ed',2.8,null,angle,angle+.94);
    circle(o,1.35,'#ff6a44',2.8,null,angle+Math.PI,angle+4);
    circle(o,1.42,'#dbecf549');
  }
  function table() {
    const metal='#b8d1e3ad';
    circle([0,.015,0],.244,metal,1.7,'#18324f63');
    for(const x of [-.044,.044]) line([[x,.02,0],[x,.62,0]],metal,1.8);
    circle([0,.62,0],.48,metal,2);
    circle([0,.65,0],.48,'#edf6ffcf',2,'#9bb8c522');
    circle([0,.65,0],.43,metal);
    const jar=[-.31,.65,.085];
    circle(jar,.049,'#62eef3',1.4,'#34afb9ad');
    for(const d of [-1,1]) line([add(jar,[d*.048,0,0]),add(jar,[d*.048,.1,0])],'#80f6f4',1.8);
    for(let i=1;i<9;i++) circle(add(jar,[0,.009*i,0]),.047,'#53edf07a',1.1);
    circle(add(jar,[0,.10,0]),.049,'#cbffff',2);
  }
  function seat(x,y,s,dir) {
    const point=(u,v,w)=>[x+u*dir*s,y+v*s,w*s];
    const steel=dir>0?'#b8d1e3bf':'#eac598a8';
    for(const side of [-.19,.19]) {
      line([point(-.22,-y/s,side),point(-.16,0,side),point(-.23,.4,side)],steel,2.6);
      line([point(.23,-y/s,side),point(.17,0,side),point(-.16,0,side)],steel,2.6);
    }
    for(const h of [.26,.32,.38]) line([point(-.22,h,-.19),point(-.22,h,.19)],steel,2);
    line([point(-.16,0,-.19),point(.17,0,-.19),point(.17,0,.19),point(-.16,0,.19),point(-.16,0,-.19)],steel,2,'#407ea745');
  }
  // Two-link inverse kinematics: solve elbow location given a target wrist.
  // Choose the lower solution in a plane aligned with the reaching arm.
  function elbow(a,b,s,dir) {
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    const d=Math.hypot(dx,dy,dz),n=Math.hypot(dx,dy);
    const u=.5+(.303**2-.262**2)*s*s/(2*d*d);
    const v=dir*Math.sqrt(Math.max(0,(.303*s)**2-(u*d)**2))/n;
    return add(a,[dx*u+dy*v,dy*u-dx*v,dz*u]);
  }
  function trunk(child,t,reach) {
    const s=child?.78:1,dir=child?-1:1;
    const hip=child?[.77,.409,0]:[-.8,.503,0];
    const lean=.09+.095*reach+.009*sin(t*tau);
    const back=add(hip,[lean*s*dir,(.535-.17*lean)*s,0]);
    const socket=k=>add(back,[-.014*s*dir,-.055*s,k*.164*s]);
    return {s,dir,hip,back,socket};
  }
  function person(child,t,reach,hand,blend,ca) {
    const {s,dir,hip,back,socket:shoulder}=trunk(child,t,reach);
    const [x,y]=hip;
    const offset=(a,b,c=0)=>[a*s*dir,b*s,c*s];
    const chin=add(back,offset(.06,.055));
    const crown=add(chin,offset(.008,.24+(child ? .028 : 0)));
    const skull=add(chin,offset(.006,.118)), nose=add(skull,offset(.099,-.024));
    seat(x,y-.067*s,s,dir);
    function side(k) {
      const active=k===1;
      const thigh=add(hip,offset(0,0,k*.091));
      const knee=add(thigh,offset(.416,-.022,k*.03));
      const ankle=add(knee,offset(-.064+k*.058,-.405));
      const toe=add(ankle,offset(.18,-.036));
      const socket=shoulder(k);
      const wrist=active?hand:add(hip,offset(.50,.23,-.145));
      const fingers=add(wrist,active&&!child ? [.035,.012,0] :
        offset(.104,active ? .045*reach-.01 : -.023));
      const arm=elbow(socket,wrist,s,dir);
      return {thigh,knee,ankle,toe,socket,arm,wrist,fingers};
    }
    const near=side(ca>=0?1:-1),far=side(ca>=0?-1:1);
    function mesh(a,b,part,front=true) {
      surface(a,b,part,front,s*(child&&part==='head'?1.13:1),child);
    }
    function limb(l,front) {
      mesh(l.thigh,l.knee,'thigh',front);
      mesh(l.knee,l.ankle,'shin',front);
      mesh(add(l.ankle,offset(-.064,-.027)),l.toe,'shoe',front);
      mesh(l.socket,l.arm,'upper',front);
      mesh(l.arm,l.wrist,'lower',front);
      mesh(l.wrist,l.fingers,'hand',front);
    }
    const ink=child?'#ffd0b3':'#e2efff';
    layers(blend,()=>{
      limb(far,false);
      mesh(add(hip,offset(0,-.047)),back,'torso');
      mesh(back,add(chin,offset(0,.055)),'neck');
      mesh(chin,crown,'head');
      limb(near,true);
    },()=>{
      for(const l of [far,near]){
        const color=l===near?ink:child?'#e49674':'#b8d4e5';
        line([l.toe,l.ankle,l.knee,l.thigh,hip,back,l.socket,l.arm,l.wrist,l.fingers],color,l===near?4.6:3);
      }
      line([back,chin],ink,3.6);
      ctx.beginPath();ctx.ellipse(...project(skull),size*s*.094,size*s*.12,0,0,tau);
      ctx.lineWidth=3;ctx.strokeStyle=ink;ctx.stroke();
      marker(nose,true);
    });
    for(const l of [far,near]) {
      for(const p of [l.ankle,l.knee,l.thigh,l.socket,l.arm,l.wrist]) marker(p,l===near);
    }
  }
  function bubbles(t) {
    for(let i=0;i<5;i++) {
      const u=(t-.27-i*.043)/(.34+.047*i);
      if(u<0 || u>=1.1) continue;
      const v=Math.min(1,u);
      const [x,y]=project([mix(-.37,.235-.065*i,v),1.175+(.066*i-.087)*v+.044*sin(Math.PI*v),
        .08+.031*i+.013*sin(tau*v)]);
      const r=(i===0?23:9+(i*9)%12)*ramp(v,0,.16);
      if(u<1) {
        const sphere=ctx.createRadialGradient(x,y,r*.46,x,y,r+.05);
        sphere.addColorStop(0,'#8df6ff13');sphere.addColorStop(.78,'#85deed41');sphere.addColorStop(1,'#beffffa8');
        ctx.fillStyle=sphere;
        ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
        ctx.lineWidth=1.5;ctx.strokeStyle=i%2?'#f8d5aa':'#e3fcff';ctx.stroke();
        ctx.beginPath();ctx.arc(x,y,.77*r,3.6,4.39);ctx.lineWidth=2.8;ctx.strokeStyle='#ffffff';ctx.stroke();
      } else {
        const v=(u-1)*10;
        ctx.fillStyle='#affffc';
        for(let j=0;j<9;j++) {
          const a=tau*j/9, radius=r*(1+v);
          ctx.beginPath();ctx.arc(x+cos(a)*radius,y+sin(a)*radius,2.6*(1-v),0,tau);ctx.fill();
        }
      }
    }
  }
  function pose(t) {
    const lift=ramp(t,.024,.255)-ramp(t,.725,.973);
    const reach=ramp(t,.377,.603)-ramp(t,.654,.888);
    const hand=[-.327-.092*lift,.853+.191*lift,.088-.028*lift];
    const a=2.92-2.56*lift;
    const tip=add(hand,[.14*sin(a),.14*cos(a),0]);
    const smallHand=[.46-.155*reach,.633+.424*reach,.117];
    return {hand,smallHand,lift,reach,tip};
  }
  function draw(t,blend,ca,sa) {
    const {hand,smallHand,lift,reach,tip}=pose(t);
    floor(Math.atan2(sa,ca));
    function adult(){person(false,t,lift,hand,blend,ca);}
    function child(){person(true,t,reach,smallHand,blend,ca);}
    (sa>=0?adult:child)();
    table();
    (sa>=0?child:adult)();
    line([hand,tip],'#fff3ad',3);
    ctx.strokeStyle='#ffe5a2';ctx.lineWidth=2.3;
    ctx.beginPath();ctx.ellipse(...project(tip),7+5*Math.abs(sa),12,0,0,tau);ctx.stroke();
    bubbles(t);
  }
  // Sample the active arms in world space before applying the current camera.
  draw.armsAt=t=>{
    const {hand,smallHand,lift,reach,tip}=pose(t);
    const parent=trunk(false,t,lift).socket(1);
    const child=trunk(true,t,reach).socket(1);
    return [[parent,elbow(parent,hand,1,1),hand,tip],
      [child,elbow(child,smallHand,.78,-1),smallHand,add(smallHand,[-.081,.78*(.045*reach-.01),0])]];
  };
  return draw;
};
