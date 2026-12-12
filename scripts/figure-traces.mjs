// The paths in each cover are authored alongside that paper's illustration.
export function traceOverlay(svg) {
  const tracks=Array.from(svg.matchAll(/<path id="signal-\d+" d="([^"]+)"\/>/g), m=>m[1]);
  if (!tracks.length) return '';
  const strokes=tracks.map((d,i)=>
    `<path d="${d}" pathLength="100" style="--lag:${i*105}ms"/>`).join('');
  return `<svg class="signal-trace" aria-hidden="true" viewBox="0 0 800 444" stroke="#fff5d7" fill="none">${strokes}</svg>`;
}
