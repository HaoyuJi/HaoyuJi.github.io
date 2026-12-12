// Follow the geometry in the existing conceptual artwork. Each index selects
// a signal or connection from that drawing, independent of the page size.
const traces = {
  lady:                ['#fbf7b7', [2, 5]],
  'spectral-scalpel':  ['#fff1e9', [19, 61, 99]],
  lasau:               ['#10645d', [0, 2]],
  'relational-graph':   ['#08594e', [0, 2, 4]],
  'snippet-transformer':['#315c63', [0, 1, 2, 3, 4, 5]],
  physflownet:         ['#bef9dd', [18, 23, 28]],
  'topology-motion':    ['#595281', [0, 3, 5]]
};

export function traceOverlay(id, svg) {
  const [color, indices] = traces[id] || [];
  if (!indices) return '';
  // Short polylines draw bones and ticks. Only the long lines trace signals.
  const signals = Array.from(svg.matchAll(/<polyline points="([\d., -]{500,})"/g), m => 'M' + m[1]);
  const connections = Array.from(svg.matchAll(/<path d="(M[\d ]+Q[\d ]+)"/g), m => m[1]);
  const paths = signals.length ? signals : connections;
  const strokes = indices.map((index, i) => paths[index] ?
    `<path d="${paths[index]}" pathLength="100" style="--lag:${i * 110}ms"/>` : '');
  return `<svg class="signal-trace" aria-hidden="true" viewBox="0 0 800 444" stroke="${color}" fill="none">${strokes.join('')}</svg>`;
}
