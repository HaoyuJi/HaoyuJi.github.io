// Optional still for link previews and browsers without canvas. Reuse the
// homepage projection and vector set so the illustration has a single source.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';

const asset = name => fileURLToPath(new URL('../assets/' + name,import.meta.url));
const { chromium } = createRequire(import.meta.url)(process.argv[2] || 'playwright');
const browser = await chromium.launch({channel:'msedge',headless:true});
try {
  const page = await browser.newPage({viewport:{width:1000,height:550},deviceScaleFactor:1.5});
  const hall = await readFile(asset('images/atrium.svg'),'base64');
  await page.setContent(`<style>
    body { margin:0; background:#0a171e url(data:image/svg+xml;base64,${hall}) -300px -300px/1600px 1100px no-repeat; }
    canvas { width:1000px; height:550px; display:block; mix-blend-mode:screen; }
  </style><canvas></canvas>`);
  for (const js of ['runner','duet']) await page.addScriptTag({path:asset('js/' + js + '.js')});
  await page.evaluate(() => {
    window.createMotionModel(document.querySelector('canvas'),true).draw(.59,-.24,0);
  });
  await page.screenshot({path:asset('images/duet.jpg'),quality:92});
} finally {
  await browser.close();
}
