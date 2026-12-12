// Original concept plates, in 800 x 444 artboard coordinates. The curves and
// fields illustrate the methods and do not represent experimental results.
const paper = '#f4f0e5', vermilion = '#fa3926', ink = '#101519', ice = '#bcf0f6';
const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
const r = v => Math.round(v*10)/10;
const path = (d, fill, extra='') => `<path d="${d}" fill="${fill}"${extra}/>`;
const stroke = (d, color, width=1, extra='') => path(d,'none',` stroke="${color}" stroke-width="${width}"${extra}`);
const rect = (x,y,w,h,c,extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${extra}/>`;
const dot = (x,y,radius,c,extra='') => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${c}"${extra}/>`;
const opacity = a => ` opacity="${a}"`;
const group = (attrs, body) => `<g${attrs}>${body}</g>`;
const use = (id,t,extra='') => `<use href="#${id}" transform="${t}"${extra}/>`;
const gradient = (id, stops, direction='x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${direction}>${stops.map(([at,c,a=1])=>`<stop offset="${at}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;

// Spaced, reproducible speckles suggest particulate matter in the water.
function scatter(n,x,y,w,h,seed=239) {
  const rand = () => (seed=seed*16807%2147483647)/2147483647;
  return repeat(n,()=>dot(r(x+rand()*w),r(y+rand()*h),r(.4+2.3*rand()**4),paper,opacity(r(.2+.7*rand()))));
}
function windowBox(x,y,w,h,c,t=18,weight=3) {
  const u=x+w,v=y+h;
  return rect(x,y,w,h,'none',` stroke="${c}" stroke-opacity=".52"`)+
    stroke(`M${x} ${y+t}v-${t}h${t}M${u-t} ${y}h${t}v${t}M${x} ${v-t}v${t}h${t}M${u-t} ${v}h${t}v-${t}`,c,weight);
}

function tuna() {
  const hull = 'M86 0 Q150 -8 217 -38 C281 -68 340 -81 410 -68 Q484 -58 543 -12 L555 -1 546 9 Q515 48 422 65 C334 83 266 53 193 24 Q152 8 86 5Z';
  const tail = 'M32 0Q35 -15 1 -96Q46 -71 78 -17L97 -5 128 -1 96 11 72 22Q41 75 2 92Q36 26 32 0Z';
  const dorsal = 'M227 -38Q277 -81 278 -112Q316 -105 385 -71Z';
  const fin = 'M423 7Q377 -18 270 -1L371 24Q409 31 423 7Z';
  const scale = '<pattern id="scales" width="11" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-5)"><path d="M1 -4Q9 0 1 4Q9 8 1 12M7 0Q15 4 7 8" stroke="#123448" stroke-width=".9" fill="none"/></pattern>';
  return `<defs>${scale}
    ${gradient('hide',[[0,'#80c3d3'],[.07,'#152f3c'],[.28,'#05131e'],[.47,'#48768a'],[.49,'#98bcc2'],[.63,'#d6e3dd'],[.84,paper],[1,'#577e8c']])}
    ${gradient('wing',[[0,'#4792a9'],[.4,'#0e2734'],[1,'#091922']])}
    <clipPath id="hull">${path(hull,ink)}</clipPath>
    <clipPath id="fins">${path(tail+' '+dorsal,ink)}</clipPath>
    <g id="tuna">
      ${path(dorsal+' '+tail,'url(#wing)',' stroke="#9fd3e2" stroke-width="1.6"')}
      ${group(' clip-path="url(#fins)"',repeat(15,i=>stroke(`M100 -4L${i*6-4} -104M90 5L${i*6-4} 101M${226+i*11} -45L${271+i*3} -121`,ice,1,opacity(.45))))}
      ${path('M388 57Q362 87 301 97L344 59 251 38 195 40 225 23 202 -16 182 -54 249 -24Z','#426777',' stroke="#bbcfcf" stroke-width="1.8"')}
      ${repeat(6,i=>path(`M${110+14*i} ${-2-i*3}l-7 -11 19 5ZM${110+14*i} ${5+i*3}l-8 10 17 -3Z`,paper))}
      ${path(hull,'url(#hide)',' stroke="#def6fc" stroke-width="1.8"')}
      <g clip-path="url(#hull)">
        ${rect(80,-72,368,137,'url(#scales)',opacity(.76))}
        ${repeat(12,i=>stroke(`M${218+17*i} -72q26 12 ${22-i} ${47+i*1.7}`,'#050d17',8,opacity(.48)))}
        ${stroke('M90 4 C233 -64 321 -29 421 -12','#d5ebea',1.4)}
        ${stroke('M140 6 C254 42 356 26 435 40','#233b4a',1.4,' stroke-dasharray="3 3"')}
        ${repeat(6,i=>stroke(`M168 13Q301 ${59+i*7} 433 ${35+i*6}`,'#526e73',.9))}
        ${path('M428 -75 Q391 -37 428 79L566 52V-72Z','url(#hide)')}
        ${path('M412 -70 Q469 -66 561 -6L496 -21L472 -15Z','#07101a')}
        ${path('M452 -54Q409 -22 421 35Q438 11 462 0Q452 -25 452 -54Z','#6e9baa')}
        ${path('M436 -55Q411 -43 410 -1Q414 48 460 53Q421 28 421 -6Q421 -31 436 -55Z','#10232f')}
        ${stroke('M448 -57Q392 6 457 45M465 -21Q446 -8 436 9Q449 6 464 15',ice,1.5)}
        ${stroke('M524 3Q506 12 491 8M554 -2Q532 -1 505 -4L497 0',ink,2.5)}
      </g>
      ${path(fin,'#071825',' stroke="#d7eff6" stroke-width="1.7"')}
      ${repeat(6,i=>stroke(`M${345-8*i} ${16-3*i}Q375 ${26-i*6} 412 ${11-i*1.4}`,'#7ca4aa',.9))}
      ${dot(483,-17,14,ink)}${dot(483,-17,11,paper)}${dot(484,-17,9,vermilion)}${dot(484,-17,6.8,ink)}${dot(487,-20,2.4,paper)}
    </g>
  </defs>`;
}

function flow() {
  const wave = i => `M-16 ${178+5*i}C91 ${139+7*i} 162 ${357-3*i} 287 ${292+5*i}S457 ${368-3*i} 554 ${291+3*i}S675 ${139+9*i} 823 ${246+2*i}`;
  const traces = [wave(1),wave(15),wave(24)];
  const body = tuna()+`<defs>
    ${gradient('depth',[[0,'#194566'],[.55,'#0b273f'],[1,'#050d16']],'x1="0" y1="0" x2=".24" y2="1"')}
    ${gradient('sun',[[0,'#ff7252'],[.39,vermilion],[1,'#bd1518']])}
    ${gradient('undertow',[[0,'#061722',0],[1,'#050e18']])}
  </defs>`+
    rect(0,0,800,444,'url(#depth)')+
    dot(547,121,242,'url(#sun)')+
    stroke('M751 -4A256 256 0 0 1 328 260M308 43A256 256 0 0 1 329 -11',paper,1,opacity(.45))+
    path('M141 0H265L0 330V141ZM282 0H304L12 444H0V388Z',ice,opacity(.09))+
    group(opacity(.58),scatter(63,9,1,782,432))+
    group(opacity(.45),repeat(12,i=>stroke(`M-5 ${47+i*7}C205 ${i*7+110} 258 ${16+i*6} 452 ${i*6-10}S715 ${-17+i*8} 817 ${122+i*5}`,ice,.8)))+
    rect(0,165,800,279,'url(#undertow)')+
    use('tuna','translate(412 216) rotate(-16) scale(1.13) translate(-278 0)')+
    group(opacity(.93), repeat(27,i=>stroke(wave(i),i===15||i===1?paper:i<15?'#96ddea':'#ff6b44',i===15?2.8:1.25,opacity(r(.4+.48*Math.cos(i*.07))))))+
    windowBox(76,80,670,304,paper,24,3)+
    rect(77,82,45,8,vermilion)+
    repeat(19,i=>rect(92+i*5,400,1,i%4?5:12,ice,opacity(.76)))+
    stroke('M758 232h16M766 224v16M34 232h16M42 224v16',paper,1.7);
  return {body,traces};
}


function jellyfish(id, bright,mid,shade) {
  const crown = 'M-142 8C-153 -34 -99 -117 -30 -122C53 -132 122 -85 142 -16L146 4Q134 52 7 50Q-134 48 -142 8Z';
  const edge = 'M-142 9Q-111 4 -94 18Q-66 8 -31 29Q-10 21 16 29Q45 9 71 20Q112 -2 144 4';
  const streamers = repeat(23,i=>{
    const x=i*10-110;
    const sway = r(23*Math.sin(i*2.1));
    const y = r(153+87*Math.sin(i*2)+72*Math.cos(x/85));
    return stroke(`M${x} 24c${sway} 67 ${-sway} 83 ${sway} 111s${sway} ${y-164} ${-sway} ${y-103}`,
      i%4?mid:bright,i%5?1.7:3,opacity(i%3 ? .69 : .85));
  });
  const arms = repeat(4,i=>{
    const x = -61+i*40;
    const lean = r(13*Math.sin(i*2));
    const tail = 41+i*9;
    const ribbon = `M${x} 9c${lean} 59 36 39 13 88c-19 38 32 48 8 81q-15 ${tail/2} 6 ${tail}q-38 -36 -24 -56c18 -23 -41 -72 -15 -100l-20 -46Z`;
    return path(ribbon,mid,opacity(.85))+
      stroke(ribbon,bright,.85)+
      stroke(`M${x-11} 74c30 48 -33 43 18 98q-9 35 6 45`,shade,4,opacity(.7));
  });
  const ribs=repeat(31,i=>{
    const u=(i-15)/15;
    return stroke(`M-12 -120Q${r(u*137)} -97 ${r(u*143)} ${r(26-24*u*u)}`,i%5?bright:shade,i%5 ? .92 : 3,opacity(i%5 ? .57 : .63));
  });
  return `<defs>
    ${gradient(id,[[0,bright],[.33,mid],[.81,shade],[1,mid]])}
    <clipPath id="${id}mask">${path(crown,ink)}</clipPath>
    <g id="${id}medusa" stroke-linejoin="round">
      ${streamers+arms}
      ${path(crown,'url(#'+id+')',' stroke="'+bright+'" stroke-width="1.5"')}
      ${group(' clip-path="url(#'+id+'mask)"',
        repeat(12,i=>stroke(`M-148 ${-i*7}Q0 ${65-i*13} 150 ${-i*7-4}`,shade,1.4,opacity(.43)))+
        ribs+group(opacity(.45),scatter(35,-138,-121,277,139)))}
      ${stroke('M-126 -27C-91 -106 16 -160 107 -66',bright,6,opacity(.78))}
      ${stroke(edge,bright,4)}
      ${stroke('M-135 20Q-43 69 130 24',bright,1.8)}
      ${repeat(17,i=>dot(i*15-120,r(37-12*((i-8)/8)**2),i%2?2.6:3.7,bright))}
    </g></defs>`;
}
function fields() {
  const traces = [
    'M352 53H739V406H352Z',
    'M65 70H263V284H65Z',
    'M203 289H303V382H203Z'
  ];
  const body=jellyfish('coral','#ff9672',vermilion,'#870e1a')+
    jellyfish('glass',paper,'#a7d7d6','#234358')+
    rect(0,0,800,444,paper)+
    path('M113 444L408 0H800V444Z','#0d1c25')+
    path('M211 444L495 0H544L260 444Z','#172e3a')+
    path('M628 0H800V444H528L628 294Z',vermilion)+
    group(opacity(.7),scatter(62,334,3,460,435))+
    repeat(28,i=>stroke(`M${338+i*7} 0L${57+i*7} 444`,'#647779',.7,opacity(.26)))+
    use('coralmedusa','translate(152 154) rotate(-19) scale(.53)')+
    use('glassmedusa','translate(253 326) rotate(-24) scale(.24)')+
    use('glassmedusa','translate(544 191) rotate(17) scale(1.06)')+
    windowBox(352,53,387,353,paper,26,4)+
    windowBox(65,70,198,214,ink,19)+
    windowBox(203,289,100,93,vermilion,12)+
    stroke('M263 71L352 53M263 284L352 406M303 289L352 53',vermilion,1.25,' stroke-dasharray="4 5"')+
    rect(354,55,54,10,vermilion)+rect(66,71,35,7,ink)+
    rect(204,290,23,6,vermilion);
  return {body,traces};
}


// Quantize a silhouette into rows of samples. Comparing the stepped contours
// with the fine engraved wing edges is an illustration of aliasing.
function sampledRay(points, pitch) {
  let commands='';
  for(let y=-100; y<225; y+=pitch) {
    const intersections=[];
    for(let i=0;i<points.length;i++) {
      const [x0,y0] = points[i], [x1,y1] = points[(i+1)%points.length];
      if((y0>y)!==(y1>y)) intersections.push(x0+(y-y0)*(x1-x0)/(y1-y0));
    }
    intersections.sort((a,b)=>a-b);
    for(let i=1;i<intersections.length;i+=2) {
      const end=Math.round(intersections[i]/pitch)*pitch;
      for(let x=Math.round(intersections[i-1]/pitch)*pitch; x<end; x+=pitch) {
        commands+=`M${x} ${y}h${pitch-1}v${pitch-1}h-${pitch-1}Z`;
      }
    }
  }
  return commands;
}
function ray() {
  const outer='M-38 -49C-75 -38 -147 -42 -215 23C-165 27 -114 39 -68 86Q-37 69 -16 96L0 105L17 96Q40 70 69 86C119 35 160 27 215 23C160 -35 85 -33 38 -49Q32 -78 39 -94Q13 -93 21 -61Q0 -66 -21 -61Q-15 -91 -39 -94Q-31 -77 -38 -49Z';
  const polygon = [[-38,-49],[-153,-20],[-215,23],[-152,34],[-68,86],[-32,84],[0,105],[32,84],[68,86],[151,34],[215,23],[149,-20],[38,-49],[38,-94],[21,-88],[21,-61],[-21,-61],[-21,-88],[-38,-94]];
  const wing = path('M42 -48Q147 -34 213 22Q145 -5 74 5Q36 -8 42 -48Z','#2f495b')+
    path('M56 -36Q97 -33 157 -9Q120 -14 85 -7L74 8 65 7Z',paper)+
    path('M76 15Q111 -4 176 12Q126 24 75 66L80 43 62 41Z','#617b87')+
    repeat(21,i=>stroke(`M${82+4*i} 10q-8 19 ${-13+i*.6} ${49-i*2}`,ink,1.4))+
    stroke('M68 86Q116 30 205 23',paper,1.8)+
    stroke('M30 -41Q9 -14 16 62M41 -24Q25 2 26 48','#728b93',1.5)+
    dot(36,-48,5,paper)+dot(36,-48,3,vermilion)+
    repeat(25,i=>dot(r(39+19*Math.sin(i)*.66),r(-21+i*3.7),r(1.1+1.7*Math.abs(Math.sin(i*8))),paper,opacity(i%2 ? .63 : .84)));
  const tail = 'M0 80Q12 123 -10 160C-38 208 -16 225 -61 279Q-31 233 -32 194C-38 161 5 141 -7 86Z';
  return `<defs>
    <g id="wing">${wing}</g>
    <g id="sampled">${path(sampledRay(polygon,12),vermilion)}</g>
    <g id="ray">
      ${path(tail,ink,' stroke="#08171b" stroke-width="1.5"')}
      ${path(outer,'#0a141b',' stroke="#0b0d11" stroke-width="2"')}
      ${use('wing','scale(-1 1)')+use('wing','scale(1)')}
      ${path('M-14 -44Q-4 -22 -1 91Q6 0 12 -44Z','#345466')}
      ${stroke('M-12 -59Q0 -54 12 -59M-6 32Q0 72 0 113',paper,1.8)}
      ${path('M-31 -85Q-18 -62 -34 -60ZM31 -85Q18 -62 34 -60Z',paper)}
    </g></defs>`;
}
function cleaning() {
  const traces = [
    'M315 55H762V401H315Z',
    'M325 137Q398 90 519 115',
    'M589 142Q701 184 743 259'
  ];
  const body=ray()+
    rect(0,0,800,444,vermilion)+
    rect(0,0,292,444,ink)+
    path('M292 0H800V56H292Z',paper)+
    repeat(38,i=>stroke(`M0 ${i*12}H292`,'#647579',1,opacity(.46)))+
    repeat(24,i=>stroke(`M${i*12} 0V444`,'#647579',1,opacity(.46)))+
    repeat(26,i=>stroke(`M0 ${i*7+50}L292 ${i*10-160}`,paper,.9,opacity(.57)))+
    group(' transform="translate(152 181)"',
      use('sampled','translate(-48 72) scale(.69)',opacity(.28))+
      use('sampled','translate(-24 36) scale(.69)',opacity(.56))+
      use('sampled','scale(.69)'))+
    rect(282,0,10,444,paper)+
    repeat(16,i=>rect(292,70+22*i,13,2,ink))+
    group(opacity(.49),scatter(43,311,53,480,390))+
    use('ray','translate(539 172) rotate(21)')+
    windowBox(315,55,447,346,ink,20,4)+
    stroke('M301 224h27M529 14v27M516 27h26M529 386v28M748 224h29',ink,1.8)+
    repeat(5,i=>rect(325+12*i,22,8,8,i===4?vermilion:ink));
  return {body,traces};
}


function walkers() {
  const red='#f33823',blue='#0069ea',dark='#10161d';
  // These figures have a slight overhead perspective. Each track terminates
  // at the ground contact point rather than at the centre of the torso.
  const people=[
    [570,142,1,red,'M-30 382C145 371 193 242 306 261S457 197 570 142'],
    [666,159,1,red,'M-30 420C154 407 185 265 315 290S512 192 666 159'],
    [605,225,1,red,'M-30 458C191 455 167 295 317 318S477 255 605 225'],
    [187,170,-1,blue,'M825 352C608 349 497 200 347 239S264 178 187 170'],
    [107,212,-1,blue,'M825 411C649 390 484 229 356 270S215 200 107 212'],
    [207,245,-1,blue,'M825 445C642 420 460 266 354 301S241 244 207 245'],
  ];
  const traces = [people[0][4],people[2][4],people[4][4]];
  const walk = (phase) => `
    <g id="walk${phase}">
      ${path(phase?'M-12 -44L3 -42L1 -30L13 -19L8 -4L13 -2L14 2L1 2L1 -16L-9 -25L-16 -16L-16 -8L-22 -10L-25 -25Z':'M-12 -41L6 -39L6 -29L18 -4L24 -2L25 1H10L-2 -23L-12 -10L-28 -8L-30 -1L-34 -5L-31 -15L-18 -19Z',dark)}
      ${path('M-8 -72Q-21 -69 -19 -57L-15 -37L2 -33L8 -55L3 -69Z',dark)}
      ${path('M-9 -68L-16 -65L-18 -44L-5 -37L4 -44L6 -62L0 -69Z','currentColor')}
      ${path('M-14 -62L-8 -56L-7 -45L-13 -47L-17 -56Z',dark,opacity(.38))}
      ${path(phase?'M-11 -63L-6 -66L3 -53L15 -50L16 -44L0 -45L-12 -54Z':'M-11 -64L-6 -58L-17 -48L-25 -34L-29 -37L-23 -53Z',dark)}
      ${path(phase?'M1 -68L6 -65L6 -48L2 -35L-3 -36L1 -52Z':'M1 -66L7 -65L13 -51L23 -55L24 -49L11 -44L5 -47Z',dark)}
      ${path('M-8 -73L-8 -80L-2 -86L7 -85L11 -79L9 -68L4 -64L-2 -66Z',dark)}
      ${path('M9 -79L13 -74L11 -72L8 -67L4 -69Z','#907363')}
      ${path('M-9 -78Q-6 -88 6 -85L9 -82L-1 -83Z',paper,opacity(.57))}
    </g>`;
  const body=`<defs>${walk(0)+walk(1)}
    <clipPath id="cross"><path d="M-4 156L800 -50V316L0 528Z"/></clipPath>
    <clipPath id="pillar"><path d="M310 0H448V288L403 326L310 295Z"/></clipPath>
  </defs>`+
    rect(0,0,800,444,'#232f36')+
    group(' clip-path="url(#cross)"',
      rect(0,0,800,444,'#99a19f')+
      repeat(12,i=>path(`M${-267+i*87} -15h68l205 493h-68Z`,paper)))+
    stroke('M-10 148L811 -62M-10 542L811 325',paper,3)+
    stroke('M-10 75L811 -133M-10 622L811 406',paper,2,' stroke-dasharray="60 34"')+
    path('M310 296L404 325L448 288L273 478H57Z','#0c141a',opacity(.41))+
    people.map(([x,y])=>path(`M${x-11} ${y-5}l-94 76 -17 19 26 -6 110 -82Z`,ink,opacity(.39))).join('')+
    people.map(([, , ,c,d])=>stroke(d,dark,9,opacity(.46))+stroke(d,c,5)+stroke(d,paper,5,' stroke-dasharray="2 34"')).join('')+
    path('M310 0H448V288L403 326L310 295Z','#10181e')+
    path('M310 0H403V326L310 295Z','#38444b')+
    repeat(6,i=>stroke(`M310 ${18+49*i}l93 30 45 -37`,ink,1.2,opacity(.67)))+
    stroke('M403 0V325',paper,1,opacity(.54))+
    group(' clip-path="url(#pillar)"',people.map(([, , ,c,d])=>stroke(d,c,4,' stroke-dasharray="7 6"')).join(''))+
    people.map(([x,y,d,c],i)=>{
      const s = r(.86+.23*(y-125)/120);
      return use('walk'+i%2,`translate(${x} ${y}) scale(${d*s} ${s})`,` color="${c}"`)+
        windowBox(x-32,y-99*s,64,s*104,c,10,3)+dot(x,y,5,c)+dot(x,y,2,paper);
    }).join('');
  return {body,traces};
}

export default {
  physflownet:flow(),
  dofa:fields(),
  ancnet:cleaning(),
  grouptrack:walkers()
};
