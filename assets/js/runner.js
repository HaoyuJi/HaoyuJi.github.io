// A stylized gait, in metres. This is a kinematic illustration, not research data.
// Both studies use the same projected geometry, in metres.
window.createMotionModel = function createMotionModel(canvas, paired = false) {
  const ctx = canvas.getContext('2d');
  if (!ctx || (paired && !window.createDuet)) return null;
  const tau = 2*Math.PI, deg = Math.PI/180;
  const width = paired ? 1000 : 550, origin = width/2;
  const size = paired ? 313 : 222;
  const pitch = paired ? .158 : .055;
  let zoom = 0;
  const cos = Math.cos, sin = Math.sin;
  const add = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const swing = (p,l,a,d=0) => add(p,[l*sin(a*deg),-l*cos(a*deg),d]);
  // A periodic cubic spline keeps the angular velocity continuous at toe-off
  // and across the wrap. The opposite leg runs half a stride behind.
  function sample(values,t) {
    const n = values.length, s = (t%1)*n, i = Math.floor(s), u = s-i;
    const a=values[(i+n-1)%n], b=values[i], c=values[(i+1)%n], d=values[(i+2)%n];
    return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
  }
  const curves = [
    [34,22,-7,-22,-3,30,59,65],         // thigh
    [8,-23,-30,-61,-101,-96,-60,-2],   // lower leg
    [94,90,53,25,5,9,45,84],           // foot
    [-33,-7,27,47,31,1,-38,-58],       // upper arm
    [38,82,116,135,123,88,39,10]       // forearm
  ];
  const bob = [.892,.847,.932,.989,.892,.847,.932,.989];
  const lean = [12,11,10,13,12,11,10,13];
  // Offset along bone, radial dimensions in sagittal and transverse planes.
  const profiles = {
    torso:[[0,8,11],[.12,12,16],[.27,11,14],[.4,10,13],[.57,12,15],[.7,13,17],[.82,14,18],[.93,12,20],[1,7,9]],
    neck:[[0,7,7],[.6,5,5],[1,5,6]],
    head:[[0,3,4,5],[.09,5,5,4],[.25,8,7,1],[.41,10,8,1],[.55,9.6,8],[.68,10,8],[.8,9,7.7],[.94,6,5.5],[1,.4,.4]],
    upper:[[0,4.8,5],[.17,6.6,6.2],[.39,5.6,5],[.57,5.4,5],[.8,4.1,4],[1,3.4,3.6]],
    lower:[[0,3.5,3.5],[.2,4.7,4.3],[.45,4.1,3.8],[.76,2.8,2.8],[1,2.2,2.6]],
    hand:[[0,2,2],[.32,3.2,3],[.65,3.6,3.4],[.84,2.6,2.6],[1,1,1.1]],
    thigh:[[0,6,6],[.11,9,9],[.28,9.5,8.4],[.46,9,8],[.62,7.7,6.9],[.82,5.9,5.4],[1,5,5]],
    shin:[[0,5,4.7],[.18,5.8,5.3,-.8],[.32,6,5.2,-1.6],[.51,4.8,4.3,-1.2],[.8,3,2.8],[1,3,3]],
    shoe:[[0,2,3],[.12,4.7,4],[.32,4.2,4.4],[.59,3,5],[.81,3.1,5.4],[.94,2.3,4],[1,1,1.6]]
  };
  // Precompute every ring and reuse projected vertex storage for each limb.
  const surfaces = {};
  for (const [part,rows] of Object.entries(profiles)) {
    const count = part==='torso' || part==='head' ? 16 : 10;
    const rings = rows.map(([along,r,w,offset=0],i) => ({
      along, offset:offset/100,
      vertices:Array.from({length:count},(_,j)=>{
        const a=(j+(i%2)*.4)*tau/count;
        return {r:cos(a)*r/100,w:sin(a)*w/100,x:0,y:0};
      })
    }));
    surfaces[part]={rings,count};
  }
  const sprites = ['#fff3bf','#8dfff2'].map((c,i)=>{
    const spot=document.createElement('canvas');
    spot.width=spot.height=64;
    const g=spot.getContext('2d'), gradient=g.createRadialGradient(32,32,0,32,32,32);
    gradient.addColorStop(0,'#fff');
    gradient.addColorStop(.16,c);
    gradient.addColorStop(.22,i?'#72ffdca8':'#ffdb7da8');
    gradient.addColorStop(.47,i?'#7afcdb43':'#ffcb6843');
    gradient.addColorStop(1,'#fff0');
    g.fillStyle=gradient;g.fillRect(0,0,64,64);
    return spot;
  });

  let ca, sa, base;
  const project = ([x,y,z]) => [origin+size*(x*ca-z*sa),base-size*(y-pitch*(x*sa+z*ca))];
  function surface(a,b,part,near,scale=1,warm=false) {
    const {rings,count}=surfaces[part];
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    const inv=1/Math.max(.00001,Math.hypot(dx,dy)), px=dy*inv,py=-dx*inv;
    const bend=dz/Math.hypot(dx,dy,dz);
    const bx=-dx*inv*bend,by=-dy*inv*bend,bz=Math.sqrt(1-bend*bend);
    const net=new Path2D(), skin=new Path2D(), rim=new Path2D();
    let prev;
    for (const {along,vertices,offset} of rings) {
      let left=Infinity,right=-Infinity,lo,hi;
      for (const v of vertices) {
        const x=a[0]+dx*along+scale*(v.r*px+v.w*bx+(warm?-offset:offset));
        const y=a[1]+dy*along+scale*(v.r*py+v.w*by);
        const z=a[2]+dz*along+scale*v.w*bz;
        v.x=origin+size*(x*ca-z*sa);
        v.y=base-size*(y-pitch*(x*sa+z*ca));
        const side=(v.x*dy+v.y*(dx*ca-dz*sa));
        if (side<left) {left=side;lo=v;}
        if (side>right) {right=side;hi=v;}
      }
      if (prev) {
        skin.moveTo(prev.lo.x,prev.lo.y);skin.lineTo(lo.x,lo.y);
        skin.lineTo(hi.x,hi.y);skin.lineTo(prev.hi.x,prev.hi.y);skin.closePath();
        rim.moveTo(prev.lo.x,prev.lo.y);rim.lineTo(lo.x,lo.y);
        rim.moveTo(prev.hi.x,prev.hi.y);rim.lineTo(hi.x,hi.y);
        for (let j=0;j<count;j++) {
          const p=vertices[j], q=vertices[(j+1)%count], u=prev.vertices[j];
          net.moveTo(p.x,p.y);net.lineTo(u.x,u.y);net.lineTo(q.x,q.y);net.lineTo(p.x,p.y);
        }
      }
      prev={vertices,lo,hi};
    }
    ctx.fillStyle=warm ? (near?'#df86497a':'#93504b8a') : near?'#138d8887':'#194453c4';
    ctx.fill(skin);
    ctx.lineWidth=.86;
    ctx.strokeStyle=warm ? (near?'#ffd998ab':'#ffae8875') : near?'#86f8e386':'#77d8e785';
    ctx.stroke(net);
    ctx.lineWidth=1.65;
    ctx.strokeStyle=warm ? (near?'#fff1b6ee':'#ffcda3a0') : near?'#bdfff1d1':'#97e1ebb8';
    ctx.stroke(rim);
  }

  function marker(p, near) {
    const [x,y]=project(p);
    const radius=near?21:14;
    ctx.drawImage(sprites[near?0:1],x-radius,y-radius,radius*2,radius*2);
    if (!near) return;
    ctx.beginPath();ctx.arc(x,y,6.5,0,tau);
    ctx.lineWidth=.95;ctx.strokeStyle='#ffe5ae';ctx.stroke();
  }
  function pose(t,side) {
    const f=side===1?t:t+.5;
    const [leg,shin,toe,arm,wrist]=curves.map(c=>sample(c,f));
    const hip=[.037*sin(tau*(f+.29)),0,side*.089];
    const knee=swing(hip,.442,leg);
    const ankle=swing(knee,.438,shin);
    const heel=swing(ankle,.067,toe-126);
    const foot=swing(heel,.265,toe);
    const socket=add(swing([0,0,0],.485,180-sample(lean,t)),[-hip[0]*1.4,0,side*.164]);
    const elbow=swing(socket,.31,arm,side*.055);
    const hand=swing(elbow,.265,wrist,-side*.025);
    return {hip,knee,ankle,heel,foot,socket,elbow,hand,fingers:swing(hand,.114,wrist-10)};
  }
  function limb(s,near) {
    surface(s.hip,s.knee,'thigh',near);
    surface(s.knee,s.ankle,'shin',near);
    surface(s.heel,s.foot,'shoe',near);
    surface(s.socket,s.elbow,'upper',near);
    surface(s.elbow,s.hand,'lower',near);
    surface(s.hand,s.fingers,'hand',near);
  }
  // Evaluate short joint trails at the requested time, rather than keeping
  // frame history. Scrubbing backwards therefore produces the same geometry.
  function trails(t,side,alpha) {
    const hand = [], foot = [], height = base;
    for (let i=0;i<=9;i++) {
      const f=t-i*.014, s=pose(f,side);
      base=457-sample(bob,f)*size;
      hand.push(project(s.hand));
      foot.push(project(s.ankle));
    }
    base=height;
    for (const points of [hand,foot]) {
      ctx.strokeStyle=points===hand?'#ffd595':'#80ffe2';
      ctx.fillStyle=ctx.strokeStyle;
      for (let j=1;j<points.length;j++) {
        ctx.globalAlpha=(1-j/10)*alpha;
        ctx.lineWidth=2.3-j*.18;
        ctx.beginPath();ctx.moveTo(...points[j-1]);ctx.lineTo(...points[j]);ctx.stroke();
        ctx.fillRect(points[j][0]-1.4,points[j][1]-1.4,2.8,2.8);
      }
    }
    ctx.globalAlpha=1;
  }
  // Blend at a common pose. The scan follows the change of representation,
  // and the fully hidden geometry is skipped between transitions.
  function layers(mix,mesh,skeleton) {
    if (mix<1) {ctx.globalAlpha=1-mix;mesh();}
    if (mix>0) {ctx.globalAlpha=mix;skeleton();}
    ctx.globalAlpha=1;
  }
  const duet=paired && window.createDuet({ctx,project,surface,marker,layers,add,size});
  function draw(progress,angle,mix) {
    ca=cos(angle);sa=sin(angle);
    ctx.clearRect(0,0,width,550);
    if (paired) {
      base=467;
      duet(progress,mix,ca,sa);
    } else {
      runner(progress,mix);
    }
    if (mix>0 && mix<1) {
      const y=35+450*mix;
      const half=paired?350:158;
      const light=ctx.createLinearGradient(origin-half,0,origin+half,0);
      light.addColorStop(0,'#8cfdeb00');
      light.addColorStop(.5,'#dcfffb');
      light.addColorStop(1,'#8cfdeb00');
      ctx.fillStyle=light;
      const alpha=sin(mix*Math.PI);
      for(const w of [55,21,6,1.6]) {
        ctx.globalAlpha=alpha*1.4/w;
        ctx.fillRect(origin-half,y-w/2,half*2,w);
      }
      ctx.globalAlpha=1;
    }
  }
  function runner(progress,mix) {
    const t=.861 + progress*6;
    const a=pose(t,ca>0?1:-1), b=pose(t,ca>0?-1:1);
    const height=Math.max(sample(bob,t),-a.heel[1]+.046,-a.foot[1]+.025,-b.heel[1]+.046,-b.foot[1]+.025);
    base=457-height*size;
    const shoulder=swing([0,0,0],.536,180-sample(lean,t));
    const chin=add(shoulder,[.065,.044,0]), crown=add(chin,[.004,.228,0]);
    trails(t,1,.41+.36*ca);
    trails(t,-1,.41-.36*ca);
    layers(mix,()=>{
      limb(b,false);
      surface([0,-.045,0],shoulder,'torso',true);
      surface(shoulder,add(chin,[0,.08,0]),'neck',true);
      surface(chin,crown,'head',true);
      limb(a,true);
    },()=>{
      for (const [s,near] of [[b,false],[a,true]]) {
        const path=new Path2D();
        for(const chain of [[s.foot,s.ankle,s.knee,s.hip,s.socket,s.elbow,s.hand,s.fingers],
          [s.hip,[0,0,0],shoulder,s.socket],[s.socket,shoulder,chin]]) {
          path.moveTo(...project(chain[0]));
          for (const joint of chain.slice(1)) path.lineTo(...project(joint));
        }
        ctx.strokeStyle=near?'#b6ffeb':'#60b8d6';ctx.lineWidth=near?4.3:3;ctx.stroke(path);
      }
      const head=add(chin,[0,.11,0]);
      ctx.beginPath();
      ctx.ellipse(...project(head),21,24,0,0,tau);
      ctx.lineWidth=2.7;ctx.stroke();
      marker(add(head,[.094,.004,0]),true);
    });
    for(const [s,near] of [[b,false],[a,true]]) {
      for(const p of [s.ankle,s.knee,s.hip,s.socket,s.elbow,s.hand]) marker(p,near);
      if (mix) marker(s.foot,false);
    }
  }
  function resize() {
    const resolution=Math.min(width*1.5,Math.max(width*.7,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio||1))));
    if(canvas.width===resolution && zoom===resolution/width) return;
    canvas.width=resolution;
    zoom=resolution/width;
    canvas.height=Math.round(550*zoom);
    ctx.setTransform(zoom,0,0,zoom,0,0);
    ctx.lineCap='round';ctx.lineJoin='round';
  }
  resize();
  return {draw,resize};
};
