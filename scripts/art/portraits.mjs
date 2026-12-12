// Five original studies of faces, perception and joint landmarks.
// Coordinates are illustrative, and do not represent recorded participants.
const ink = '#101519', stock = '#f4f0e5', signal = '#fa3926';
const steel = '#87959d', ice = '#c5cfd0', shadow = '#344148';
const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
const field = color => `<path d="M0 0H800V444H0Z" fill="${color}"/>`;
const fill = (d, color=ink, opacity=1) =>
  `<path d="${d}" fill="${color}" opacity="${opacity}"/>`;
const stroke = (d, color=stock, w=1, opacity=1, dash='') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" opacity="${opacity}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
const dot = (x,y,r,color=ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const ring = (x,y,r,c=stock,w=1,a=1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${a}"/>`;
const duotone = (id,c,size=5) =>
  `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
     ${dot(0.5*size,0.5*size,0.23*size,c)}
   </pattern>`;
const cross = (x,y,c=ink,r=6) => stroke(`M${x-r} ${y}h${2*r}M${x} ${y-r}v${2*r}`,c,1.5);
const anchors = (points,c=signal,r=4) => points.map(([x,y])=>dot(x,y,r,c)).join('');
const arcTicks = (x,y,r,a,b,n,c) => repeat(n+1,i => {
  const t = a+(b-a)*i/n;
  return `<path transform="rotate(${t} ${x} ${y})" d="M${x} ${y-r}v${i%5?6:13}" stroke="${c}" stroke-width="${i%5?1:2}"/>`;
});

// Two profiles, matched eye lines and matching smiles.
function imitation() {
  const gaze='M266 181L541 181';
  const mouth='M256 257Q305 302 395 283Q486 302 544 257';
  const lens=[72,204];
  const body = `
    <defs>${duotone('ai',ink,5)}${duotone('ai2',stock,4)}</defs>
    ${field(signal)}
    ${fill('M0 0H271L0 339Z M800 444H545L800 221Z',ink,.13)}
    ${repeat(6,i=>ring(399,213,105+26*i,stock,i===3?1.6:.75,.41))}
    ${stroke('M399 0V444',ink,1,.55,'4 8')}
    ${cross(399,34)}${cross(399,405)}
    <g id="enamel">
      ${fill('M0 174L62 116L212 218L230 362L331 402L358 444H0Z')}
      ${fill('M67 289L127 345L155 401L49 372Z',steel)}
      ${fill('M132 287L181 372L199 381L173 302Z',ice)}
      ${stroke('M4 327L130 370L171 420M0 337L114 378L150 431',ice,3)}
      ${fill('M0 356L118 383L259 444H0Z',stock)}
      ${fill('M0 392L81 409L157 444H0Z',steel)}
      ${fill('M0 365L111 391L150 409L0 375Z','url(#ai)',.6)}
      ${fill('M0 57C49 14 159 5 233 47Q289 79 305 142L292 189L337 226L334 239L311 246L311 275L296 307Q286 329 261 328L191 320L153 312L84 285L0 251Z',ice)}
      ${fill('M0 93L28 56Q130 -6 235 50Q275 74 300 125L150 99L65 106Z',stock)}
      ${fill('M0 109L68 111L118 103L178 114L118 260L70 299L0 273Z',shadow)}
      ${fill('M0 121L132 88L141 90L136 152L0 228Z','url(#ai2)',.5)}
      ${fill('M129 88L169 81L230 113L213 141L184 136L139 114Z',stock)}
      ${fill('M185 141L300 142L289 189L318 215L286 222L211 206L186 180Z')}
      ${fill('M216 160L299 147L288 188L245 211L223 186Z',shadow)}
      ${fill('M149 104L182 84L258 92L306 119L313 143L234 155L189 151Z',stock)}
      ${fill('M164 108L234 127L313 143L238 157L191 152Z',steel)}
      ${stroke('M55 78L127 61L190 79L239 78M142 20L180 55L227 62',shadow,1.6)}
      ${fill('M217 89L275 76L289 87L231 103Z')}
      ${fill('M176 134L182 207L207 234L283 234L295 203L335 224L334 237L310 246L303 281L289 308L272 315L195 292L161 245Z',stock)}
      ${fill('M190 203L264 216L301 201L335 225L290 225L261 242L220 240Z',ice)}
      ${fill('M182 207L218 243L222 267L272 315L200 294L169 230Z',steel)}
      ${fill('M145 183L191 264L263 328L188 320L110 277Z',shadow)}
      ${fill('M152 241L233 324L192 321L112 279Z','url(#ai2)',.7)}
      ${fill('M251 253Q276 272 311 262L309 271Q277 284 251 253Z')}
      ${fill('M306 238L328 238L309 247Z',shadow)}
      ${dot(266,181,20,ink)}${ring(266,181,17,steel,1.5)}
      ${dot(266,181,11,signal)}${dot(270,178,4,stock)}
      ${dot(...lens,81,ink)}${dot(...lens,76,stock)}${dot(...lens,67,steel)}
      ${dot(...lens,61,ink)}${arcTicks(...lens,56,-160,159,50,ice)}
      ${dot(...lens,38,shadow)}${ring(...lens,27,ice,2)}
      ${dot(...lens,14,signal)}${dot(...lens,7,ink)}
      ${stroke('M131 166L163 196L166 233L135 260',ink,5)}
      ${anchors([[156,194],[156,211],[156,228],[265,292]],ink,3)}
    </g>
    <g id="profile">
      ${fill('M501 143C512 68 573 34 660 34Q770 38 811 155L765 269L684 336C681 374 718 394 786 417L800 444H505Q582 386 567 330L527 334C509 334 500 331 499 317L499 300L490 289Q485 285 491 275L484 268Q479 264 485 254L489 238L472 235Q453 228 466 215Q488 198 497 183L493 162Z',stock)}
      ${fill('M689 171L789 168L732 317L684 336C680 361 702 382 736 402L570 396L575 362L607 325L526 334L612 296Z',steel)}
      ${fill('M532 334L633 289L691 246L722 226L683 340L676 367L642 355L577 367L568 330Z',shadow)}
      ${fill('M709 251L675 334L677 351L591 325L637 295Z','url(#ai2)',.62)}
      ${fill('M514 211L554 203L609 232L566 256L522 242Z','url(#ai)',.35)}
      ${fill('M548 80L503 142L493 172L488 158Q474 127 493 100Q482 105 474 114C478 75 508 43 551 25Q530 25 511 39Q543 6 585 8L615 0H800V228L788 250L795 225Q770 285 727 309L740 277L687 328L697 290L683 313L679 261L655 224L629 216L620 182L594 132L602 154L571 138L550 113L553 137L527 129L527 114L502 146L526 96Z')}
      ${fill('M551 41Q701 8 775 126L733 111L678 107L656 132L624 98L578 78L611 82Z',shadow)}
      ${fill('M635 61L699 67L794 150L752 134L777 169L687 99Z','url(#ai2)',.48)}
      ${fill('M546 68L535 119L508 153L515 125L491 153L500 88Z')}
      ${fill('M660 207Q677 165 697 182Q714 195 696 223L678 252Q657 269 650 246Z',ice)}
      ${fill('M667 211Q677 181 690 191Q702 202 685 221L676 230L676 218L687 200Z',shadow)}
      ${fill('M510 160Q540 131 580 159L543 151Z')}
      ${fill('M524 176Q540 163 563 182L578 187L543 190L521 185Z',steel)}
      ${fill('M516 179Q536 160 569 185Q537 172 516 179Z')}
      ${dot(538,180,9,ink)}${dot(535,177,2.8,stock)}
      ${fill('M491 233Q501 219 510 230L497 228Z M487 270Q518 274 547 252Q528 287 488 278Z')}
      ${fill('M491 279L525 273L502 288Z',steel)}
      ${fill('M469 444L569 379L585 395L686 360L800 387V444Z')}
      ${fill('M506 444L632 395L581 428L638 417L602 444Z',steel)}
      ${fill('M693 367L800 399L800 441L709 412Z','url(#ai2)',.65)}
    </g>
    ${stroke('M276 181H526',stock,1.5,.94,'6 4')}
    ${stroke('M316 269Q395 300 484 274',ink,1.5,.94,'4 3')}
    ${dot(399,181,4,ink)}${ring(399,181,10,ink)}
    ${anchors([[313,269],[482,274]],ink,4)}${dot(399,285,4,stock)}
  `;
  return {body,traces:[gaze,mouth,'M131 166L163 196L166 233L135 260']};
}

// A tabletop seen from above the participant's shoulder. The shape field
// and the reaching finger lie on the same projected plane.
function cognition() {
  const reach='M146 418L296 396L395 311L448 271L487 236';
  const focus='M212 181L487 236L669 87';
  const body = `
    <defs>
      ${duotone('vc',stock,4)}
      ${duotone('vc2',ink,5)}
      <pattern id="vcgrid" width="57" height="57" patternUnits="userSpaceOnUse">
        ${stroke('M0 0H57M0 0V57',steel,1.5,.45)}
        ${dot(0,0,3,steel)}
      </pattern>
    </defs>
    ${field('#17232e')}
    ${fill('M56 0H691L262 386L0 314Z','#314656')}
    ${fill('M217 0H419L199 290L56 294Z','url(#vc)',.35)}
    ${fill('M426 0H445L248 278H226Z',stock,.7)}
    ${fill('M685 0H800V114L254 391Z',signal)}
    ${stroke('M216 234L441 0M245 235L703 0M231 245L800 48M183 215L393 0',stock,.5,.55)}
    ${fill('M205 205L684 75L800 182V444H360L196 267Z')}
    ${fill('M205 205L684 75L822 195L830 322L318 482L185 235Z',ice)}
    ${fill('M208 211L681 89L854 254L360 441Z',ink)}
    ${fill('M310 215L676 116L823 244L421 383Z',stock)}
    <g transform="matrix(1 -.288 .54 .53 312 217)">
      <path d="M0 0H370V258H0Z" fill="url(#vcgrid)"/>
      ${fill('M0 0H370V9H0Z M361 0H370V258H361Z',steel)}
      ${fill('M37 42H107V112H37Z','#1749c4')}
      ${fill('M246 113L292 22L337 113Z')}
      ${dot(137,116,52,signal)}
      ${ring(137,116,66,signal,1.2)}
      ${ring(137,116,86,ink,1,.42)}
      ${fill('M46 214L77 158L105 214Z',ink,.4)}
      ${fill('M201 159H268V226H201Z',signal)}
      ${dot(314,194,25,'#1749c4')}
      ${stroke('M24 31V18H43 M328 18H347V31 M24 218V236H41 M348 219V236H329',ink,2)}
    </g>
    ${fill('M707 401L800 360V444H624Z',steel)}
    ${fill('M632 444L800 369V398L700 444Z','url(#vc2)')}
    ${fill('M514 381L800 272V287L533 393Z',shadow)}
    ${repeat(11,i=>stroke(`M${555+i*17} ${384-i*6.2}l12 8`,stock,1,.8))}
    ${fill('M680 93L733 31L755 33L772 42L772 132L748 143L723 75L697 105Z')}
    ${fill('M696 64L734 36L750 42L726 88L711 96Z',ice)}
    ${fill('M650 96L658 62L703 50L735 64L744 99L692 118Z')}
    ${fill('M657 64L703 49L734 63L686 84Z',stock)}
    ${fill('M686 84L734 63L744 99L692 118Z',steel)}
    ${dot(669,87,16,shadow)}${ring(669,87,13,ice,1.5)}
    ${dot(669,87,8)}${dot(669,87,4,signal)}
    ${fill('M487 236L669 87L719 241Z',signal,.12)}
    ${stroke('M487 236L669 87L719 241',signal,1.6,.88,'6 4')}
    <g id="observer">
      ${fill('M0 0H171Q227 40 223 137L230 161L229 190L247 222Q250 235 233 234L228 249L220 258L214 277L203 289L162 284L152 326L220 378L132 444H0Z',stock)}
      ${fill('M152 326L162 284L203 289L170 258L169 232L118 239L87 317L145 361Z',steel)}
      ${fill('M80 265L137 319L111 300L69 308Z',ice)}
      ${fill('M0 0H170L201 20L196 10Q242 35 245 103L234 82L236 167L216 131L203 171L181 142L157 192L145 195L127 241L104 269L109 247L78 282L80 265L45 300L31 282L0 271Z')}
      ${fill('M0 74L70 45L146 60L176 80L91 70L117 86L39 94L0 119Z',shadow)}
      ${fill('M0 171L73 131L150 114L51 202L80 162L0 226Z','url(#vc)',.58)}
      ${fill('M35 11L118 4L187 41L200 66L148 30Z',steel,.67)}
      ${fill('M182 137L203 173L201 235L186 211L155 241L165 201Z',ice)}
      ${fill('M156 180Q136 149 119 174Q107 193 135 226Q151 237 160 213Z',ice)}
      ${stroke('M132 199Q120 171 138 178L149 199L140 204',shadow,4)}
      ${fill('M201 167L219 157L227 162Z M205 181L227 172L215 187Z')}
      ${fill('M0 282L104 310L165 340L221 356L279 417L254 444H0Z',signal)}
      ${fill('M0 288L154 336L115 373L0 334Z','#a52120')}
      ${fill('M0 333L89 366L124 444H0Z','url(#vc2)',.74)}
      ${fill('M27 444L99 379L179 372L145 416L124 444Z','#a52120')}
    </g>
    <g id="touch">
      ${fill('M214 444L324 401L404 322L467 302L495 276L482 253L451 260L484 239L514 255L506 290L442 339L341 444Z',ink,.64)}
      ${fill('M136 429L269 391L375 316L403 284L430 271L474 232Q485 223 490 233Q493 240 471 258L451 277L472 269L482 269Q493 270 489 284L482 288Q491 296 480 302L462 308Q476 314 459 324L417 339L393 344L306 444H165Z',stock)}
      ${fill('M313 444L392 339L419 332L465 312L459 324L417 339L393 344L306 444Z',steel)}
      ${fill('M204 444L312 393L375 316L387 306L373 353L302 444Z',ice)}
      ${fill('M226 444L344 362L312 425L292 444Z','url(#vc2)',.5)}
      ${stroke('M461 307L441 316M481 288L449 298M452 278L434 289M417 283L426 297',shadow,2)}
      ${fill('M115 356L191 353L293 376L265 444H104Z',signal)}
      ${fill('M244 365L291 373L271 444H214Z','#b3231c')}
      ${stroke('M236 365L214 444M247 368L225 444',stock,2)}
    </g>
    ${stroke('M229 184L487 236',ink,2,.7,'4 4')}
    ${ring(487,236,14,stock,2)}${ring(487,236,20,ink)}
    ${dot(487,236,5,ink)}
  `;
  return {body,traces:[reach,focus]};
}

function expression() {
  // The two block fields have deliberately unequal ranks and scale.
  function matrix(x,y,w,h,step,cols,rows) {
    return `<g transform="translate(${x} ${y})">
      ${repeat(h,j=>repeat(w,i=>{
        const a=((i+2*j)%5+(i*j)%3)/7;
        const b=(Math.floor(i/cols)+Math.floor(j/rows)*3)%4;
        const c=[ice,signal,stock,steel][b];
        return `<rect x="${i*step+Math.floor(i/cols)*3}" y="${j*step+Math.floor(j/rows)*3}" width="${step-2}" height="${step-2}" fill="${c}" opacity="${(.18+.81*a).toFixed(2)}"/>`;
      }))}
    </g>`;
  }
  const eyes = 'M290 180L341 160L378 179L401 186L422 179L459 160L510 180';
  const smile = 'M328 264L370 280L400 285L430 280L472 264';
  const left = 'M96 140L188 140L256 170L302 170M498 170L553 170L617 237L730 237';
  function hemiface(dark) {
    const [light,mid,low,deep,glint]=dark ?
      ['#697680',shadow,'#223038',ink,'#bacacb'] :
      [stock,ice,steel,shadow,'#fffdf5'];
    return `<g${dark?' transform="translate(800 0) scale(-1 1)"':''}>
      ${fill('M401 16L337 23L287 55L261 99L259 170L240 165L231 184L243 233L264 245L277 283L319 327L377 362L401 365Z',mid)}
      ${fill('M401 16L330 39L303 95L325 123L388 143L401 124Z',light)}
      ${fill('M401 16L330 39L281 78L288 48L338 19Z',glint)}
      ${fill('M281 78L271 124L302 154L310 129L303 95L330 39Z',low)}
      ${fill('M281 78L258 101L257 175L271 199L271 124Z',deep)}
      ${fill('M265 203L246 175L241 191L255 229L267 234Z',deep)}
      ${fill('M302 127L339 124L385 145L377 157L318 146L280 160Z',deep)}
      ${fill('M278 156L316 141L386 158L372 179L348 166L306 165Z',low)}
      ${fill('M285 177L330 155L364 160L384 178L328 191Z',deep)}
      ${fill('M300 173Q337 151 373 175Q340 193 300 173Z',glint)}
      ${dot(337,170,12,ink)}${dot(337,170,7,signal)}${dot(340,167,2.6,stock)}
      ${fill('M262 182L318 195L337 202L296 232L275 213Z',light)}
      ${fill('M272 215L315 222L377 204L336 263L324 279Z',mid)}
      ${fill('M275 278L267 206L291 252L332 290L336 339Z',deep)}
      ${fill('M271 178L307 194L313 231L274 243Z','url(#mezz)',.48)}
      ${fill('M372 173L390 148L401 150L401 226L376 231L362 224Z',light)}
      ${fill('M388 168L400 171L385 213L366 222Z',low)}
      ${fill('M365 226L387 227L401 237L385 239L365 232Z',deep)}
      ${fill('M400 240L362 233L318 265L360 271L400 258Z',light)}
      ${fill('M322 259L359 270L384 264L401 269L401 284L345 278Z',deep)}
      ${fill('M329 266L356 276L401 279L401 290L367 287Z',glint)}
      ${fill('M329 266L367 287L401 290L401 303L369 299Z',low)}
      ${fill('M332 286L370 299L401 303L401 316L366 319Z',deep)}
      ${fill('M348 345L366 319L401 313L401 364L380 362Z',light)}
      ${fill('M295 301L364 334L386 362L342 350Z','url(#mezz)',.6)}
    </g>`;
  }
  const body=`
    <defs>${duotone('mezz',ink,4)}</defs>
    ${field(ink)}
    ${fill('M0 344L395 0H563L150 444H0Z',shadow)}
    ${fill('M162 444L561 0H790L431 444Z',signal)}
    ${fill('M100 444L499 0H537L137 444Z','url(#mezz)')}
    ${matrix(32,74,7,10,22,2,3)}
    ${matrix(595,154,14,15,12,5,4)}
    ${stroke('M23 95V62H56M158 307H205V270M583 184V142H617M746 353H785V318',stock,2)}
    ${fill('M301 268L322 349L236 394L117 444H678L538 383L488 357L501 265Z',shadow)}
    ${fill('M300 286L337 371L400 431L428 343L488 324L442 262Z')}
    ${fill('M211 444L339 379L365 409L397 444Z',ice)}
    ${fill('M321 369L332 396L242 444H197Z',stock)}
    ${fill('M431 444L480 369L656 444Z','url(#mezz)',.94)}
    ${hemiface(false)}${hemiface(true)}
    ${stroke('M4 177H237M563 177H800M400 0V444',signal,1.8)}
    ${stroke(left,stock,1.4,.8,'6 4')}
    ${stroke(eyes,signal,1.9)}
    ${stroke(smile,signal,1.9)}
    ${stroke('M292 180L365 226L328 264L290 180M510 180L437 226L472 264L510 180M378 179L365 226L400 237L437 226L422 179M365 226L400 285L437 226M328 264L400 335L472 264',signal,1.3,.8)}
    ${anchors([[290,180],[378,179],[401,186],[422,179],[510,180],[328,264],[370,280],[430,280],[472,264],[400,237],[437,226],[365,226],[400,335]])}
    ${cross(41,399,stock)}${cross(751,55,stock)}
  `;
  return {body,traces:[eyes,smile,left]};
}

// Frontal balance test. A plumb line runs through the planted foot;
// the inset rays on the dial indicate deviations from that reference.
function balance() {
  const span='M221 134L259 140L320 148L365 132L424 127L474 126L528 103L562 93';
  const axis='M398 18V391';
  const legs='M394 120L401 217L382 220L389 293L394 370M401 217L422 216L485 266L445 311';
  const body=`
    <defs>${duotone('bal',ink,4)}</defs>
    ${field(stock)}
    ${fill('M0 14L381 380H335L0 169Z M800 99L440 392H484L800 284Z',ice)}
    ${fill('M0 97L337 374L0 176Z M800 193L456 386L800 149Z','url(#bal)')}
    ${dot(399,215,174,signal)}
    ${ring(399,215,183,ink)}${arcTicks(399,215,203,-115,115,100,ink)}
    ${stroke('M0 222H800M73 28L700 370M705 36L111 370',ink,1,.56,'7 5')}
    ${cross(45,44)}${cross(753,44)}
    ${stroke('M381 379L351 25M408 379L437 24',shadow,1.2,.62)}
    ${fill('M0 228L372 380L0 444Z M800 203L417 379L800 444Z')}
    ${fill('M0 228L375 380L0 308Z M800 203L415 379L800 298Z',shadow)}
    ${repeat(8,i=>stroke(`M0 ${230+10*i}L369 378M800 ${205+12*i}L423 378`,ice,1,.4))}
    ${fill('M0 444L285 381H515L800 444Z')}
    ${fill('M273 368H510L574 396H208Z',stock)}
    ${fill('M208 396H574V415H208Z',steel)}
    ${fill('M273 368H510L544 383H239Z',ice)}
    ${fill('M379 372L409 369L495 382L529 393L373 386Z',shadow)}
    ${fill('M351 385H441L454 397H337Z',signal)}
    ${stroke('M393 391V444M403 391V444',signal,2)}
    <g id="stance">
      ${fill('M371 122L381 111L378 95L372 89L368 68L380 51L400 46L417 55L424 74L418 95L407 106L411 119L436 116L479 111L525 91L544 90L564 79L575 82L566 88L581 89L572 99L542 106L535 112L488 134L436 147L426 170L432 221L499 255L496 271L452 318L441 320L428 340L417 335L416 321L429 302L442 294L461 269L424 250L402 247L399 290L404 334L400 363L413 375L409 382L377 382L377 367L371 310L374 292L355 226L365 195L352 150L321 163L259 152L239 149L213 147L202 137L220 138L206 126L220 129L241 132L259 129L317 137Z')}
      ${fill('M369 72L375 55L397 46L409 49L389 62L378 83L381 99L370 86Z',shadow)}
      ${fill('M385 78L404 66L422 80L418 96L401 108L387 101L383 90Z',steel)}
      ${fill('M405 69L420 79L418 95L409 100L400 96L406 91L402 87Z',ice)}
      ${fill('M390 86L400 88L393 89Z M412 85L418 83L414 87Z M398 98L410 97L403 100Z')}
      ${fill('M368 121L377 115L399 127L411 115L453 112L462 144L439 155L430 181L439 218L360 225L369 198L352 157L334 163L322 132Z',shadow)}
      ${fill('M382 132L400 134L454 116L444 142L423 167L437 214L384 191L402 186L370 171L350 138Z')}
      ${fill('M333 131L375 118L355 141L345 160L336 163Z M424 123L454 112L458 124Z',ice)}
      ${fill('M346 139L418 190L429 218L369 202Z','url(#bal)')}
      ${fill('M244 133L267 130L318 137L324 133L327 142L295 145L275 137Z M458 112L478 112L524 93L544 90L488 123L461 132Z',steel)}
      ${fill('M359 215L434 207L477 234L454 269L412 249L411 265L361 272L351 239Z')}
      ${fill('M359 215L436 207L457 223L412 218L380 226L397 264L363 270Z',shadow)}
      ${fill('M363 270L405 263L404 273L367 281Z M449 259L467 229L478 233L454 268Z',ice)}
      ${fill('M369 281L388 276L384 298L391 335L385 359L378 316Z M468 250L490 254L495 268L443 307L474 269Z',steel)}
      ${fill('M375 345L401 344L402 354L377 355Z M436 297L447 310L454 306L444 292Z',stock)}
    </g>
    ${stroke(axis,stock,1.5,.9,'7 4')}${stroke(span,stock,1.4)}${stroke(legs,ice,1.4)}
    ${anchors([[259,140],[320,148],[365,132],[424,127],[474,126],[528,103],[394,120],[382,220],[422,216],[485,266],[445,311],[389,293],[394,370]],stock,3.6)}
    ${dot(401,217,5,signal)}${ring(401,217,12,stock,1.4)}
    ${stroke('M390 13H406L398 24Z',ink,1.4)}
  `;
  return {body,traces:[span,axis,legs]};
}

// A full pose and a magnified hand share a single graph grammar.
function centerLink() {
  const palm = [
    [[513,293],[484,260],[451,246],[419,212]],
    [[547,210],[521,159],[509,112],[504,78]],
    [[595,196],[588,124],[588,77],[588,36]],
    [[640,206],[654,143],[662,101],[673,66]],
    [[679,238],[708,198],[722,168],[737,141]]
  ];
  const links=palm.map(finger=>'M590 359L'+finger.map(p=>p.join(' ')).join('L'));
  const limbs='M97 263L132 219L194 165L207 151L241 153L302 124L340 58M207 151L239 239L214 249L172 307L92 339M239 239L256 234L317 275L322 370';
  const body=`
    <defs>${duotone('cl',ink,5)}${duotone('cl2',stock,4)}</defs>
    ${field(stock)}
    ${fill('M800 0H463L264 444H800Z',signal)}
    ${fill('M800 0H666L419 444H800Z','url(#cl)',.53)}
    ${dot(190,210,152,ink)}
    ${fill('M0 264L395 121L395 155L0 410Z',shadow)}
    ${fill('M0 264L395 121L395 152L0 408Z','url(#cl2)',.39)}
    ${ring(190,210,168,ink)}
    ${stroke('M340 58L591 26M340 58L545 359M91 339H403M322 370H512',ink,1,.82,'5 5')}
    ${cross(41,39)}${cross(41,403)}${cross(759,39,stock)}
    <g id="pose">
      ${fill('M337 39L349 46L344 65L319 125L269 159L251 182L262 224L329 263L335 278L329 366L354 377L356 387L314 387L309 369L297 292L248 267L211 290L174 319L100 346L55 354L52 342L86 327L154 295L182 258L199 231L189 207L167 203L139 228L102 269L84 284L86 267L124 208L155 170L191 150L171 135L163 111L180 90L204 92L215 109L221 124L212 142L262 131L290 114L325 62L331 48Z',steel)}
      ${fill('M184 155L212 142L251 134L278 131L288 153L251 187L265 222L203 241L189 208L173 208L150 171Z',stock)}
      ${fill('M187 166L212 142L252 133L240 167L209 204Z',ice)}
      ${fill('M213 224L244 179L249 208L263 219Z M181 174L196 189L176 209L160 198Z',shadow)}
      ${fill('M163 110L180 90L205 92L214 105L189 113L185 127L169 129Z',shadow)}
      ${fill('M188 113L203 106L217 122L212 136L205 141L193 133Z',stock)}
      ${fill('M201 235L266 215L309 250L288 289L250 269L209 303L171 273Z',shadow)}
      ${fill('M204 241L265 221L291 241L248 234L194 291L175 273Z',ice)}
      ${fill('M290 114L335 55L344 62L319 126L289 152L282 141L305 119Z M306 291L328 270L329 366L340 374L317 369Z M88 326L172 292L169 315L100 346L55 354L52 342Z')}
      ${stroke(limbs,signal,2.7)}
      ${anchors([[97,263],[132,219],[194,165],[207,151],[241,153],[302,124],[340,58],[239,239],[214,249],[172,307],[92,339],[256,234],[317,275],[322,370]],signal,5)}
      ${ring(340,58,22,ink,2)}${ring(340,58,30,ink)}
    </g>
    <g id="open-hand">
      ${fill('M499 444L534 353Q515 331 489 292L437 254L411 224Q397 202 418 198L443 208L468 233L500 242L518 237L491 126L488 81Q490 48 513 63L526 89L561 181L566 175L569 44Q570 8 596 21L602 45L614 176L622 183L652 79Q660 47 679 51Q698 57 685 97L668 199L675 212L719 141Q732 115 746 126Q760 135 744 163L694 266L671 319L649 349L691 444Z',stock)}
      ${fill('M499 444L534 353L560 359L594 444Z M542 335L489 292L445 255L410 213L495 271L527 319Z',steel)}
      ${fill('M498 235L519 237L491 125L490 81L524 147L555 217L576 254L521 265Z M566 171L572 57L593 152L611 199L591 234Z',ice)}
      ${fill('M619 187L658 75L642 168L652 202L618 239Z M669 220L730 139L698 210L674 242Z',ice)}
      ${fill('M594 444L549 353L606 327L630 275L653 246L680 236L744 143L702 254L668 322L647 351L695 444Z',shadow)}
      ${fill('M597 439L610 348L660 307L648 347L693 444Z M564 350L522 304L529 272L566 275L580 316Z','url(#cl)',.76)}
      ${fill('M524 248L572 212L608 206L654 240L604 223L573 228Z M524 263L559 266L588 316L548 277Z',steel)}
      ${fill('M612 296L665 263L627 279L600 255Z',ink)}
      ${stroke('M494 100L516 96M503 124L520 119M575 75H597M576 126H601M652 108L665 113M717 159L731 165',shadow,2)}
      ${links.map(d=>stroke(d,ink,3)).join('')}
      ${palm.flat().map(([x,y])=>dot(x,y,7.1,ink)+dot(x,y,4.9,signal)).join('')}
      ${dot(590,359,11)}${dot(590,359,7,signal)}${ring(590,359,25,ink,1.7)}
    </g>
  `;
  return {body,traces:[limbs,links[0],links[2],links[4]]};
}

export default {
  'affective-imitation': imitation(),
  'visual-cognition': cognition(),
  hkafer: expression(),
  'balance-assessment': balance(),
  'dual-loss': centerLink()
};
