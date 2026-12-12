import {writeFile} from 'node:fs/promises';
import kinetics from './art/kinetics.mjs';
import marine from './art/marine.mjs';
import portraits from './art/portraits.mjs';
import sequence from './art/sequence.mjs';

// Rebuild static covers with `node scripts/render-covers.mjs`. Render only the
// conceptual illustrations, never the original method figures or user photos.
const escapeXML=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
globalThis.window={};
await import('../assets/js/papers-data.js');
const art={...kinetics,...marine,...portraits,...sequence};
for (const [id,{body,traces}] of Object.entries(art)){
  const article=window.PAPERS.find(p=>p.id===id);
  if (!article || !/^[a-z0-9-]+$/.test(id) || !body || !traces?.length) throw Error('Check cover '+id);
  // Named paths avoid guessing which geometry to highlight after optimization.
  const tracks=traces.map((d,i)=>`    <path id="signal-${i}" d="${d}"/>`).join('\n');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="444" viewBox="0 0 800 444" role="img">
  <title>${escapeXML(article.title)}</title>
  <defs>
${tracks}
    <pattern id="press" width="3" height="3" patternUnits="userSpaceOnUse">
      <path fill="#151014" opacity=".17" d="M0 0h1v1H0z"/>
      <path fill="#fff4ef" opacity=".16" d="M1 2h1v1H1z"/>
    </pattern>
  </defs>
  ${body.trim().replace(/>\s*</g,'>\n  <')}
  <rect width="800" height="444" fill="url(#press)" opacity=".54"/>
</svg>
`;
  if(/undefined|NaN|Infinity|<script|<foreignObject/i.test(svg)) throw Error('Check geometry '+id);
  await writeFile(new URL('../assets/images/research/'+id+'.svg', import.meta.url),svg);
}
console.log('Rendered',Object.keys(art).length,'covers');
