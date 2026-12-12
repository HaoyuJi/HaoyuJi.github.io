import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// These generated polylines use a tenth-unit grid. Integer deltas preserve every
// vertex and compress repeated steps along the time axis particularly well.
function compactPolyline(original, points, style, width) {
  const coords = points.split(/[ ,]/).map(value => Math.round(Number(value) * 10));
  const deltas = coords.map((value, i) => i < 2 ? value : value - coords[i - 2]);
  const path = 'm' + deltas.join(' ').replaceAll(' -', '-');
  const scaled = style.replace('stroke-width="' + width + '"', 'stroke-width="' + Number(width) * 10 + '"');
  const result = '<path transform="scale(.1)" d="' + path + '"' + scaled + '/>';
  return result.length < original.length ? result : original;
}

// Only match the generator's plain, explicitly styled shapes. Leave labels,
// accessibility attributes, hand-drawn paths and other SVG features intact.
const polyline = /<polyline points="(-?\d+\.\d,-?\d+\.\d(?: -?\d+\.\d,-?\d+\.\d)+)"( fill="(?:none|#\w+)" stroke="(?:none|#\w+)" stroke-width="([.\d]+)"(?: (?:fill-)?opacity="[.\d]+")* ?)\/>/g;
const line = /<line x1="([-.\d]+)" y1="([-.\d]+)" x2="([-.\d]+)" y2="([-.\d]+)"( stroke="#\w+" stroke-width="[.\d]+"(?: (?:opacity|stroke-dasharray)="[.\d ]+")* ?)\/>/g;

function compactLine(original, x1, y1, x2, y2, style) {
  return `<path d="M${+x1} ${+y1} ${+x2} ${+y2}"${style}/>`;
}

export async function optimizeFigures(out) {
  const dir = join(out, 'assets', 'images', 'research');
  for (const name of await readdir(dir)) {
    if (!name.endsWith('.svg')) continue;
    const file = join(dir, name);
    const source = await readFile(file, 'utf8');
    const compact = source.replace(polyline, compactPolyline).replace(line, compactLine);
    if (compact.length < source.length) await writeFile(file, compact);
  }
}
