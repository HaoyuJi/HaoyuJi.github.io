import { human, poses } from './kinetics.mjs';

// Coordinates are in the 800 x 444 plate. Keep paths in this coordinate
// system so that the hover signals also line up on the detail pages.
const paper = '#f4f0e5', black = '#101519', red = '#fa3926', steel = '#9bafb9';
const deep = '#324454', gray = '#57666e', cobalt = '#2859d1';
const f = n => +n.toFixed(1);
const pt = (x,y) => `${f(x)} ${f(y)}`;
const series = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const plane = (d,color,a=1) => `<path d="${d}" fill="${color}" opacity="${a}"/>`;
const disk = (x,y,r,color) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${color}"/>`;
const rule = (d,color,w=1,a=1,dash='') => `<path d="${d}" stroke="${color}" stroke-width="${w}" fill="none" opacity="${a}"${dash ? ` stroke-dasharray="${dash}"`:''}/>`;
const field = c => plane('M0 0H800V444H0Z',c);
const set = (x,y,s,body) => `<g transform="translate(${pt(x,y)}) scale(${s})">${body}</g>`;
const pin = (x,y,c) => rule(`M${pt(x-5,y)}h10m-5 -5v10`,c,1.5);
const ellipse = (x,y,rx,ry,c,angle,w=1,a=.65)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="${c}" fill="none" stroke-width="${w}" transform="rotate(${angle} ${x} ${y})" opacity="${a}"/>`;
const halftone = (id,c,step=6) => `<pattern width="${step}" height="${step}" id="${id}" patternUnits="userSpaceOnUse">${disk(2,2,1.3,c)}</pattern>`;
const flat = c => [c,c,c];

// Each cluster is made from a deterministic spiral of samples on a
// sphere. A darker back hemisphere keeps the category legible at 200px.
function cluster(x,y,r,c,shadow,n) {
  let front='',back='';
  for (let i=0;i<n;i++) {
    const v=2*(i+.5)/n-1, rho=Math.sqrt(1-v*v);
    const u=rho*Math.cos(i*2.39996), z=rho*Math.sin(i*2.39996);
    const radius=r*(.97+.075*Math.cos(i*12.5));
    const p=pt(x+radius*u,y+radius*v);
    const d=f(r*(.042+.024*z));
    const mark=`M${p}m-${d} 0a${d} ${d} 0 1 0 ${2*d} 0a${d} ${d} 0 1 0 -${2*d} 0`;
    if(z>0) front+=mark;
    else back+=mark;
  }
  return disk(x,y,r*.91,black)+plane(back,shadow)+plane(front,c)+
    ellipse(x,y,r*1.25,r*.31,c,-29,1.3,.95)+
    ellipse(x,y,r*.98,r*1.08,c,26,.7,.5)+
    disk(x,y,14,c)+disk(x,y,9,black)+pin(x,y,paper);
}
function contrastive() {
  const traces = ['M122 400 C117 294 211 347 219 173 S337 222 410 400',
    'M236 400 C267 321 294 262 509 115 S673 239 668 400',
    'M307 400 C374 333 391 298 591 285 Q656 290 577 400'];
  const azure='#68a2ff';
  const blocks=[[0,166,red],[166,254,paper],[254,331,azure],[331,444,red],[444,530,paper],[530,618,azure],[618,722,paper],[722,800,red]];
  return {traces,body:
    `<defs>${halftone('shadow',steel,5)}</defs>`+field(black)+
    plane('M-8 334L703 0H840L-8 401Z',deep,.37)+
    plane('M-8 334L703 0H840L-8 401Z','url(#shadow)',.21)+
    rule('M-50 237L480 -2M0 360L800 0M40 444L844 81',steel,.75,.45)+
    rule('M0 173H800M219 0V413M509 0V413M591 0V413',steel,.7,.35,'3 5')+
    ellipse(383,195,358,150,steel,-13,.8,.57)+
    ellipse(382,190,365,159,steel,-13,.8,.31)+
    cluster(219,173,141,red,'#7d2824',248)+
    cluster(509,115,94,paper,gray,178)+
    cluster(591,285,81,azure,'#223f70',160)+
    traces.map((d,i)=>rule(d,[red,paper,azure][i],2.1,.9)).join('')+
    blocks.map(([x,end,c])=>plane(`M${x+2} 391H${end-2}V413H${x+2}Z`,c)).join('')+
    rule(series(100,i=>`M${i*8} 420v${i%5?4:9}`),steel,1)+
    pin(29,29,paper)+pin(770,29,paper)+pin(770,360,paper)};
}

// Stacked, axonometric strips of decreasing temporal resolution. The
// bottom plane is a pose reference, the top three carry pooled segments.
function pyramid() {
  const tiers=[[92,224,4],[163,360,8],[236,495,16],[351,640,8]];
  const starts=tiers.map(([cy,w])=>[437-w/2,cy+.084*w]);
  const traces=tiers.slice(0,3).map(([,w],i)=>{
    const [x,y]=starts[i];
    return `M${pt(x-82,y-42)}L${pt(x,y)}L${pt(x+w,y-.168*w)}`;
  });
  const shelf=([,w,n],k)=>{
    const [x,y]=starts[k],base=k===3;
    const h=base?31:24;
    const p=(q,z=0,b=0)=>pt(x+w*q-z*82,y-.168*w*q-z*42+b);
    const front=`M${p(0)}L${p(1)}L${p(1,0,h)}L${p(0,0,h)}Z`;
    const left=`M${p(0)}L${p(0,1)}L${p(0,1,h)}L${p(0,0,h)}Z`;
    const face=`M${p(0)}L${p(0,1)}L${p(1,1)}L${p(1)}Z`;
    const strips=series(n,j=>{
      const a=j/n,b=(j+1)/n;
      const color=base?steel:(a<.25?paper:a<.44?black:a<.75?red:steel);
      return plane(`M${p(a)}L${p(a,1)}L${p(b,1)}L${p(b)}Z`,color)+
        rule(`M${p(a)}L${p(a,1)}`,base?paper:black,1,.6)+
        rule(`M${p(a,0,4)}L${p(b,0,4)}`,color,3,.9);
    });
    let silhouettes='';
    if(base) {
      silhouettes=series(8,j=>{
        const t=(j+.53)/8, [u,v]=p(t,.38).split(' ').map(Number);
        const pose=poses[[0,1,2,3,4,0,1,2][j]];
        const ground=Math.max(pose[3][1],pose[6][1])+10;
        const active=j===4 || j===5;
        const shade=active?red:black;
        return plane(`M${pt(u-8,v)}l-45 15 29 -3 31 -11Z`,black,.3)+
          set(u,v-ground*.221,.221,human(pose,{tones:flat(shade),bones:paper,nodes:active?black:red,details:false}));
      });
    }
    return plane(front,black)+plane(left,'#37414a')+plane(left,'url(#slabDots)',.7)+
      plane(face,paper)+strips+
      rule(`M${p(0)}L${p(1)}`,paper,1.3)+
      rule(series(n*4,i=>`M${p(i/(n*4),0,h-3)}v-${i%4?4:10}`),paper,.9,.65)+silhouettes;
  };
  const links=series(3,k=>{
    const [x,y]=starts[k], [X,Y]=starts[k+1], w=tiers[k][1],W=tiers[k+1][1];
    return rule(series(5,j=>{
      const q=j/4;
      return `M${pt(x+w*q,y-.168*w*q+16)}L${pt(X+W*q,Y-.168*W*q)}`;
    }),paper,1.1,.94,'3 4');
  });
  return {traces,body:`<defs>${halftone('slabDots',black,5)}</defs>`+
    field(red)+disk(363,262,193,'#d62a20')+
    plane('M0 0H224L0 331Z',black)+
    plane('M0 395L266 0H289L0 427Z',paper)+
    plane('M800 0V444H506Z',black)+
    plane('M800 53V444H538Z','url(#slabDots)',.45)+
    rule(series(28,i=>`M${i*16+474} 444l291 -444`),steel,.6,.55)+
    plane('M45 444L800 316V444Z',deep)+
    plane('M295 444L764 367 658 344 49 444Z',black,.8)+
    rule('M400 0V444M0 257L800 123M0 382L800 248',paper,.6,.43)+
    links+tiers.map(shelf).reverse().join('')+
    pin(32,32,paper)+pin(768,410,paper)+pin(767,32,black)};
}

// The discontinuities align across all three rings. Thin outer intervals
// encode local motion, while the inner ring keeps the longer groups.
function granular() {
  const cx=385,cy=232;
  const polar=(r,d)=>pt(cx+r*Math.cos(d*Math.PI/180),cy+r*Math.sin(d*Math.PI/180));
  const arc=(r,a,b)=>`M${polar(r,a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${polar(r,b)}`;
  const ring=(r,width,n,gap,palette)=>series(n,i=>{
    const sweep=328/n;
    const color=palette[Math.floor(i*8/n)];
    return rule(arc(r,142+i*sweep+gap,142+(i+1)*sweep-gap),color,width);
  });
  const pose=[[12,-102],[24,-144],[80,-5],[109,75],-12,[-72,39],[-137,101],107,
    [-49,-85],[-104,-55],[80,-125],[133,-161]];
  const traces=[arc(235,162,334),arc(188,-40,105),'M140 343Q329 216 618 37'];
  return {traces,body:`<defs>${halftone('raster',black,5)}</defs>`+
    field(paper)+
    plane('M0 0H800V29L0 368Z',steel)+
    plane('M0 0H355L0 150Z','url(#raster)',.75)+
    plane('M0 260L800 66V112L0 290Z',black)+
    plane('M0 319L800 132V316L269 444H0Z',cobalt)+
    plane('M0 362L800 171V184L0 375Z',paper)+
    disk(cx,cy,168,black)+
    ring(189,34,8,1,[black,red,red,red,paper,black,red,steel])+
    ring(221,20,24,.75,[red,red,paper,red,red,black,red,black])+
    ring(244,12,96,.27,[black,red,black,red,black,black,black,red])+
    rule(arc(269,0,330),black,1.1,.8)+
    rule(series(144,i=>`M${polar(251,i*2.5)}L${polar(i%6===0?272:258,i*2.5)}`),black,1.15)+
    rule('M0 232H800M385 0V444',steel,.95,.73,'2 4')+
    rule(traces[2],red,2.4)+
    set(375,250,1.08,human(pose,{tones:flat(red),details:false,rig:false}))+
    set(402,247,1.08,human(pose,{tones:['#abb8bb','#d4d6ce',paper],bones:black,nodes:red}))+
    rule(arc(145,27,160),paper,1.2)+
    pin(35,410,paper)+pin(769,35,black)+pin(769,410,black)};
}

// Reconciled frames converge on the present. Raising the arms is drawn
// from the same joint lengths at each phase, rather than stretching a pose.
function memory() {
  const traces=['M88 253C-16 135 169 65 353 132S518 336 304 352Q168 359 88 253',
    'M37 213L602 43','M15 255L641 406'];
  function frame(j) {
    const x=[65,125,205,306,425,593][j], w=[53,76,100,140,192,232][j], y=222;
    const s=w/232,l=x-w*.5,r=x+w*.5,h=w*.777;
    const last=j===5;
    const box=`M${pt(l,y-h+w*.093)}L${pt(r,y-h-w*.093)}V${f(y+h+w*.084)}L${pt(l,y+h-w*.084)}Z`;
    const depth=`M${pt(l,y-h+w*.093)}l-${f(.065*w)} 8V${f(y+h-.084*w)}l${f(.065*w)} -1Z`;
    const a=.35+j*.446;
    const pose=[[3,-99],[11,-140],[27,77],[17,159],0,[-31,74],[-49,154],20,
      [-61*Math.sin(a),-99+61*Math.cos(a)],[-114*Math.sin(a+.3),-99+61*Math.cos(a)+53*Math.cos(a+.3)],
      [15+63*Math.sin(a),-99+63*Math.cos(a)],[15+63*Math.sin(a)+47*Math.sin(a+.28),-99+63*Math.cos(a)+47*Math.cos(a+.28)]];
    const ink=last?paper:steel;
    return plane(depth,'#05080a')+
      plane(box,last?red:(j%2?'#15212b':deep))+
      rule(box,last?paper:steel,last?2:1.3)+
      rule(`M${pt(x,y-h)}V${f(y+h)}M${pt(l,y)}H${f(r)}`,ink,.8,.45,'2 4')+
      rule(series(14,i=>`M${pt(l+8,y+.11*w+(i-6)*.086*w)}h${f(4*s)}`),ink,2,.8)+
      set(x,y+5,+s.toFixed(3),human(pose,{
        tones:last?[black,'#3c3437','#713128']:flat(ink),
        details:last,rig:j>1,bones:last?paper:deep,nodes:last?black:red
      }));
  }
  return {traces,body:`<defs>${halftone('memoryScreen',steel,5)}</defs>`+
    field(black)+
    plane('M0 0H752L0 212Z',steel)+
    plane('M0 0H689L0 180Z',deep)+
    plane('M0 208L710 4V444L0 277Z','url(#memoryScreen)',.33)+
    plane('M0 243L800 444H350L0 281Z',gray)+
    plane('M0 262L589 444H0Z',deep)+
    plane('M727 0H800V444H734Z',paper)+
    rule('M732 0V444',red,6)+
    rule(series(20,i=>`M747 ${i*22}h${i%4?12:33}`),black,1.2)+
    rule('M0 223L800 -15M6 230L800 439',red,2)+
    rule(series(16,i=>`M0 240L${220+i*44} 444`),steel,.75,.52)+
    rule(traces[0],paper,3)+
    series(6,frame)+
    rule('M385 147C517 229 465 340 304 352Q168 359 88 253',paper,2.8)+
    plane('M378 327L346 347 383 350Z',paper)+
    rule('M20 219H796',red,1,.7,'1 6')+
    rule('M645 16V432',paper,.8,.6)+
    pin(32,28,paper)+pin(29,414,paper)+pin(771,408,black)};
}

// A reach is broken into preparation, movement and contact. The same
// forearm is rotated about its elbow in each exposure.
function behavior() {
  const traces=['M358 310L496 208 558 160','M609 338Q617 248 558 160',
    'M544 174Q620 115 684 48'];
  const head='M64 239Q94 219 91 184C54 142 61 78 105 45Q141 12 204 25Q263 38 273 90L271 107Q269 115 284 125L291 131Q294 137 283 141L279 143L281 151Q280 154 275 155L279 160L274 166C276 186 261 192 235 190L212 188Q191 201 196 234L158 266Z';
  const arm='M-13 -34L82 -27Q105 -28 143 -16L172 -15L193 -26Q201 -30 218 -28L250 -27Q260 -24 255 -18Q254 -14 241 -14L220 -12L213 -10L225 -7Q236 -2 228 5Q231 11 219 15Q219 22 207 24L193 24Q185 24 171 16L144 16C105 26 48 44 -10 31Q-34 22 -35 -1Q-34 -26 -13 -34Z';
  const exposure=(angle,c,detail=false)=>`<g transform="translate(358 310) rotate(${angle})">`+
    plane(arm,c)+
    (detail?plane('M-8 -33L70 -26 138 -16 116 -13 53 -11 26 -6Z M178 -13L203 -27 247 -24 221 -22 193 -14Z',gray)+
      plane('M26 -32L104 -23 111 30Q74 42 19 42L-21 33Z',deep)+
      plane('M26 -32L104 -23 111 30Q74 42 19 42L-21 33Z','url(#fabric)',.58)+
      rule('M96 -23L105 31M99 -23L108 31',steel,1)+
      rule('M208 -10L196 1 207 2M225 5L214 3M215 14L206 12',steel,1.2):'')+
    rule('M0 0H163L223 -19H247',paper,1.4)+disk(163,0,4.4,paper)+disk(223,-19,3,paper)+
    '</g>';
  const cue=(x,y,r)=>disk(x,y,r,'#ef492b')+ellipse(x,y,r,r,paper,0,2.4,1)+
    rule(`M${pt(x-r*.75,y)}q${f(.1*r)} ${f(-.65*r)} ${f(r*.72)} ${f(-r*.75)}`,paper,2.6);
  return {traces,body:`<defs>${halftone('fabric',black,5)}${halftone('rays',gray,6)}</defs>`+
    field(paper)+plane('M18 0H420L7 444H0Z','url(#rays)',.53)+
    disk(466,211,232,red)+
    plane('M381 0H461V444H381Z',black,.13)+
    plane('M627 0H696V444H627Z',paper,.25)+
    plane('M696 0H726V444H696Z',steel,.58)+
    rule('M381 0V444M627 0V444M696 0V444',paper,1.5)+
    rule('M0 189L783 48M266 113L780 115M601 0V444',black,.9,.56,'3 4')+
    cue(593,126,38)+cue(654,70,19)+cue(699,103,12)+
    plane(head,black)+
    plane('M81 101Q99 59 146 42L200 31Q147 10 100 48L74 83Z M94 179L148 202 109 205 117 219 92 206Z',gray)+
    plane('M224 58L259 71 271 89 259 90 224 83 238 110 213 121 188 111Z M249 117L273 113 289 132 269 138Z M235 170L267 167 261 180 223 181Z',deep)+
    plane('M112 83Q175 35 223 74L185 62 149 84 138 117 112 149Z M173 121Q180 104 201 125L196 140 164 139Z',deep)+
    rule('M176 122Q178 108 194 126L186 130M239 106L257 105',steel,1.8)+
    plane('M0 293L65 217 96 213 166 232 201 222Q228 235 246 266L357 277 387 367 355 434H0Z',black)+
    plane('M0 332L7 278 78 214 143 248 75 242 55 282Z M102 238L148 260 199 231 179 253 142 284Z',gray)+
    plane('M26 326L74 268 130 292 110 351 32 413Z','url(#rays)')+
    exposure(8,steel)+exposure(-13,deep)+exposure(-33,black,true)+
    plane('M143 344C161 281 172 252 199 250Q225 245 259 273L365 272 394 349 334 370 234 388Z',black)+
    plane('M150 330L175 266 210 253 255 284 319 279 262 295 213 290 177 326Z',deep)+
    plane('M150 330L175 266 210 253 255 284 319 279 262 295 213 290 177 326Z','url(#fabric)',.55)+
    rule('M353 273L359 294M351 333L338 360',steel,1.2)+
    rule('M211 282L358 310L496 208',paper,1.8)+
    disk(211,282,5.5,red)+disk(358,310,7,paper)+disk(358,310,4,red)+
    rule('M609 328Q622 233 561 157',black,1.6,.85,'3 5')+
    plane('M0 397H800V444H0Z',black)+
    plane('M26 399H288V414H26Z M605 399H691V414H605Z',steel)+
    plane('M292 399H463V414H292Z M695 399H774V414H695Z',paper)+
    plane('M467 399H601V414H467Z',red)+
    rule(series(94,i=>`M${26+i*8} 418v${i%5?4:10}`),paper,1.1,.8)+
    pin(29,30,black)+pin(767,31,black)+pin(767,365,black)};
}

export default {
  'supervised-contrastive':contrastive(),
  'multiscale-segmentation':pyramid(),
  'multigranularity':granular(),
  'dynamic-memory':memory(),
  'behavioral-biomarkers':behavior()
};
