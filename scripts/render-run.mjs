// Optional artwork generator. Run with Playwright + Edge when changing the poses.
// The site and its normal build only need the pre-rendered plate.
import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';

function illustrate({ scale, field }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1000 * scale;
  canvas.height = 550 * scale;
  const ctx = canvas.getContext('2d');
  const tau = 2 * Math.PI;
  const rad = degree => degree * Math.PI / 180;
  ctx.scale(scale, scale);
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, 1000, 550);
  ctx.lineJoin = ctx.lineCap = 'round';
  let seed = 8536;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const mint = [108,250,224], blue = [94,182,246], gold = [255,204,120];
  const color = (rgb, opacity) => 'rgba(' + rgb.join(',') + ',' + opacity + ')';
  function line(points, stroke, width = 1) {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...p);
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
  function dot(x, y, r, paint) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = paint;
    ctx.fill();
  }
  function glow(x, y, r, rgb, opacity) {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0, color(rgb, opacity));
    g.addColorStop(.42, color(rgb, opacity * .25));
    g.addColorStop(1, color(rgb, 0));
    dot(x,y,r,g);
  }
  function arc(x,y,r,from,to,stroke,width) {
    ctx.beginPath();
    ctx.arc(x,y,r,rad(from),rad(to));
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
  const add = (a,b) => a.map((n,i) => n + b[i]);
  const sub = (a,b) => a.map((n,i) => n - b[i]);
  const mul = (a,f) => a.map(n => n*f);
  const unit = a => mul(a,1 / Math.hypot(...a));
  const cross = ([x,y,z],[i,j,k]) => [y*k-z*j,z*i-x*k,x*j-y*i];
  const swing = (p,l,angle,dz = 0) => add(p,[l*Math.sin(rad(angle)),-l*Math.cos(rad(angle)),dz]);
  // Anatomical lofts. Each row specifies distance along the axis, sagittal
  // radius, transverse radius, and optional forward offset, in metres.
  const shapes = {
    body:[[0,.087,.116], [.095,.118,.157],[.2,.112,.147],[.32,.099,.128],[.46,.108,.139],
      [.62,.123,.162],[.78,.142,.176,.01],[.89,.13,.193],[.96,.087,.163],[1,.07,.076]],
    thigh:[[0,.067,.068],[.10,.095,.088],[.25,.097,.088],[.42,.09,.079,.007],[.64,.075,.068,.012],[.86,.054,.051],[1,.052,.052]],
    shin:[[0,.051,.048],[.18,.058,.051,-.01],[.35,.059,.053,-.018],[.51,.049,.043,-.016],[.76,.031,.028,-.005],[1,.03,.033]],
    arm:[[0,.052,.055],[.14,.065,.065],[.31,.059,.052],[.52,.054,.049],[.78,.042,.04],[1,.035,.034]],
    forearm:[[0,.034,.033],[.19,.048,.041],[.38,.045,.04],[.7,.03,.028],[1,.021,.026]],
    palm:[[0,.021,.023],[.33,.033,.032],[.67,.037,.033],[.87,.027,.023],[1,.011,.012]],
    neck:[[0,.071,.072],[.72,.052,.06],[1,.05,.058]],
    skull:[[0,.016,.032,.049],[.09,.046,.054,.035],[.23,.081,.071,.005],[.35,.094,.079],
      [.44,.108,.08,.002],[.54,.099,.081],[.68,.101,.083],[.81,.092,.078],[.92,.068,.06],[.982,.036,.034],[1,.002,.002]],
    shoe:[[0,.023,.028],[.1,.044,.04],[.25,.045,.043],[.52,.034,.047],[.8,.031,.055],[.96,.02,.036],[1,.012,.014]]
  };
  function runner(cx, size, lean, float, step, near, far, tint, intensity) {
    // Absolute joint angles measured from the down direction in the sagittal plane.
    const torso = [Math.sin(rad(lean)),Math.cos(rad(lean)),0];
    const shoulder = mul(torso,.527);
    const chin = add(shoulder,[.059,.048,0]);
    const crown = add(chin,[.005,.227,0]);
    const limbs = [];
    const nodes = [];
    let ground = 0;
    function part(a,b,type,depth) {
      limbs.push({a,b,type,depth});
    }
    for (const sign of [-1,1]) {
      const [thigh, shin, foot, arm, wrist] = sign === 1 ? near : far;
      const hip = [sign*step,-.008,sign*.087];
      const knee = swing(hip,.442,thigh);
      const ankle = swing(knee,.438,shin);
      const heel = swing(ankle,.072,foot-126);
      const toe = swing(heel,.263,foot);
      const socket = add(shoulder,[-step*1.04*sign,-.036,.159*sign]);
      const elbow = swing(socket,.307,arm,sign*.063);
      const hand = swing(elbow,.262,wrist,-sign*.028);
      const fingers = swing(hand,.111,wrist-8);
      const depth = sign<0 ? .58 : 1;
      ground = Math.min(ground,heel[1]-.047,toe[1]-.024);
      part(hip,knee,'thigh',depth);
      part(knee,ankle,'shin',depth);
      part(heel,toe,'shoe',depth);
      part(socket,elbow,'arm',depth);
      part(elbow,hand,'forearm',depth);
      part(hand,fingers,'palm',depth);
      nodes.push(hip,knee,ankle,socket,elbow,hand);
      if (sign < 0) {
        part([0,-.047,0],add(shoulder,mul(torso,.01)),'body',.92);
        part(shoulder,add(chin,[0,.085,0]),'neck',.85);
        part(chin,crown,'skull',1);
      }
    }
    const base = 457 + size * ground - float;
    const project = ([x,y,z]) => [cx+size*(.969*x-.246*z),base+size*(-y+.056*z)];
    ctx.save();
    ctx.translate(cx,465);ctx.scale(1,.083);
    glow(0,0,size*.75,tint,.32*intensity);
    ctx.restore();
    glow(cx,base-30,size*.84,tint,.13*intensity);
    for (const {a,b,type,depth} of limbs) {
      const axis = sub(b,a);
      const perp = unit([axis[1],-axis[0],0]);
      const lateral = unit(cross(perp,axis));
      const profile = shapes[type];
      const count = type === 'body' || type === 'skull' ? 22 : 14;
      // Front and back rings with a slight twist form a triangular wire mesh.
      const rings = profile.map(([t,rx,rz,dx=0],i) => {
        const center = add(add(a,mul(axis,t)),[dx,0,0]);
        return Array.from({length:count},(_,j)=>{
          const theta = tau*(j+.36*(i%2))/count;
          const q = add(mul(perp,rx*Math.cos(theta)),mul(lateral,rz*Math.sin(theta)));
          return add(center,q);
        });
      });
      const faces = [];
      for (let i=1;i<rings.length;i++) {
        for(let j=0;j<count;j++) {
          const k = (j+1)%count;
          const quad = [rings[i-1][j], rings[i-1][k], rings[i][k], rings[i][j]];
          const normal = unit(cross(sub(quad[1],quad[0]),sub(quad[3],quad[0])));
          const front = normal[2]*.969 + normal[0]*.246;
          const light = Math.max(0,-.46*normal[0]+.7*normal[1]+.47*normal[2]);
          const edge = Math.pow(1-Math.abs(front),2);
          const points = quad.map(project);
          faces.push({points,front,light,edge});
        }
      }
      faces.sort((a,b)=>a.front-b.front);
      for (const {points,front,light,edge} of faces) {
        const brightness = intensity*depth;
        const power = brightness * (.09+.37*light+.47*edge);
        const rgb = tint.map((v,i)=>Math.round(Math.min(255,(v+light*(i===0?158:56))*power)));
        ctx.fillStyle = color(rgb,front<0?.32:.79);
        ctx.beginPath();
        for (const p of points) ctx.lineTo(...p);
        ctx.closePath();ctx.fill();
        const c = color(tint,brightness*(front<0?.105:.34+edge*.48));
        line([points[3],points[0],points[1],points[3]],c,.78);
        if (front>0) dot(...points[0],.96,color([215,255,246],.69*brightness));
      }
    }
    // Radiant motion capture markers remain legible when viewed at phone size.
    ctx.globalCompositeOperation = 'lighter';
    for (const [i,p] of nodes.entries()) {
      const [x,y]=project(p);
      const hot = i>=6;
      const c = hot?gold:tint;
      const r = size * (hot ? .019 : .014);
      glow(x,y,r*4.4,c,intensity*.97);
      dot(x,y,r,color(c,intensity));
      dot(x,y,r*.67,color([255,255,245],intensity));
      if (hot) arc(x,y,r*1.72,0,360,color(c,.65*intensity),.78);
      if (i%3===2) {
        for (let j=0;j<19;j++) {
          const dx=random()*size*.52;
          dot(x-dx,y+(random()-.5)*dx*.32,random()*1.2,color(c,.62*intensity*random()));
        }
      }
    }
    ctx.globalCompositeOperation='source-over';
  }

  // A vanishing plane and pressure marks establish the ground under each step.
  for(let i=-20;i<=20;i++)line([[500+i*28,354],[500+i*92,548]],color(mint,.12),.74);
  for(let i=0;i<12;i++){
    const y=355+i*5.6+.88*i*i;
    line([[0,y],[1000,y]],color(mint,.13),.77);
  }
  const xs=[88,244,485,738,901];
  for(const x of xs){
    ctx.setLineDash([2,8]);
    line([[x,80],[x,512]],color(mint,.22),1);
    ctx.setLineDash([]);
    dot(x,502,2.7,color(gold,.91));
    for(const dx of [-1,1])line([[x+dx*7,502],[x+dx*25,502]],color(gold,.5),.88);
  }
  for(let i=0;i<520;i++) {
    const x=random()*1000, y=random()*485;
    dot(x,y,random()*1.47,color(i%4===0?gold:mint,.06+random()*.55));
  }
  // Concentric scales follow the central runner's centre of mass.
  for (let i=0;i<180;i++) {
    const a=i*tau/180;
    const pt = r=>[491+Math.cos(a)*r,260+Math.sin(a)*r];
    line([pt(223),pt(i%5?227:231)],color(mint,i%5?.24:.52),1);
  }
  for (const [r,a,b,f] of [[213,-172,-32,.3],[213,-17,54,.48],[213,70,156,.25],[235,-147,-66,.25],[235,-45,27,.19],[172,0,360,.09]]) {
    arc(491,260,r,a,b,color(mint,f),1.15);
  }
  arc(491,260,236,-127,-108,color(gold,.68),1.65);
  // Sampled trajectories and a ribbon of point-cloud measurements.
  for(let band=0;band<39;band++){
    const pts=[];
    for(let x=-5;x<=1005;x+=5){
      const t=x/1000, p=band/38;
      const y=306+75*Math.sin(t*6.9+p*1.36-.4)+48*Math.cos(t*11.4-p*1.8)+80*(p-.5);
      pts.push([x,y]);
      if(band%2===0)dot(x,y,.62+random()*.57,color(band%5?mint:blue,.12+random()*.36));
    }
    if(band%4===1)line(pts,color(mint,.095),.7);
  }
  runner(88,134,4,0,.028, [25,14,91,-21,9],[-11,-26,65,23,58],blue,.68);
  runner(244,174,24,0,-.042, [-13,-33,39,46,136],[45,-26,83,-56,0],mint,.84);
  if (!field) runner(485,237,16,40,.046,[65,3,89,-59,12],[-24,-87,24,45,133], [105,247,228],1.26);
  runner(738,179,12,0,-.036,[3,-12,88,24,119],[60,-51,64,-41,29],mint,.88);
  runner(901,136,6,0,.035,[37,11,88,-29,42],[-13,-41,51,12,102],[146,205,252],.73);
  return canvas.toDataURL('image/webp', .87).split(',')[1];
}
const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright');
const browser = await chromium.launch({ channel:'msedge',headless:true });
try {
  const page = await browser.newPage();
  for (const [scale,name] of [[1.68,'stride'],[1,'stride-small'],[1.68,'field'],[1,'field-small']]) {
    const encoded = await page.evaluate(illustrate,{ scale, field: name.startsWith('field') });
    await writeFile(new URL('../assets/images/'+name+'.webp',import.meta.url),Buffer.from(encoded,'base64'));
  }
} finally {
  await browser.close();
}
