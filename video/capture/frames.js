// Captura una vista del estudio cuadro por cuadro con reloj virtual: el tiempo
// de la página avanza exactamente 1/fps por cuadro, así las animaciones salen
// suaves y el texto nítido, aunque cada captura tarde lo que tarde.
// Uso: node frames.js <base> <id> <segundos> <carpeta> [fps] [escala]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const [base, id, secs, outDir, fpsArg, scaleArg] = process.argv.slice(2);
const fps = Number(fpsArg || 30);
const scale = Number(scaleArg || 1.2);

const VIRTUAL_TIME = () => {
  let now = 0;
  const start = Date.now();
  let seq = 1;
  const timers = new Map();
  let rafs = [];
  const realPerf = performance.now.bind(performance);
  performance.now = () => now;
  const RealDate = Date;
  // eslint-disable-next-line no-global-assign
  Date = class extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(start + now); }
    static now() { return start + now; }
  };
  window.setTimeout = (fn, ms = 0, ...args) => { const id = seq++; timers.set(id, { at: now + Math.max(0, ms), fn, args }); return id; };
  window.clearTimeout = id => { timers.delete(id); };
  window.setInterval = (fn, ms = 0, ...args) => { const id = seq++; const tick = () => { fn(...args); if (timers.has(id)) timers.set(id, { at: now + Math.max(1, ms), fn: tick, args: [] }); }; timers.set(id, { at: now + Math.max(1, ms), fn: tick, args: [] }); return id; };
  window.clearInterval = window.clearTimeout;
  window.requestAnimationFrame = fn => { const id = seq++; rafs.push({ id, fn }); return id; };
  window.cancelAnimationFrame = id => { rafs = rafs.filter(r => r.id !== id); };
  window.__advance = ms => {
    const target = now + ms;
    for (;;) {
      let next = null;
      for (const [id, t] of timers) if (t.at <= target && (!next || t.at < next[1].at)) next = [id, t];
      if (!next) break;
      now = Math.max(now, next[1].at);
      timers.delete(next[0]);
      try { next[1].fn(...next[1].args); } catch (e) { console.error(e); }
    }
    now = target;
    const list = rafs; rafs = [];
    for (const r of list) { try { r.fn(now); } catch (e) { console.error(e); } }
  };
  void realPerf;
};

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: scale, reducedMotion: 'no-preference' });
  await p.addInitScript(VIRTUAL_TIME);
  await p.goto(`${base}/estudio-vsl?v=${id}&shot&guided`, { waitUntil: 'networkidle' });
  // Las imágenes y fuentes cargan en tiempo real; el reloj de la página sigue en 0.
  await p.evaluate(() => document.fonts.ready);
  const total = Math.round(Number(secs) * fps);
  const step = 1000 / fps;
  for (let i = 0; i < total; i++) {
    await p.evaluate(ms => window.__advance(ms), step);
    await p.screenshot({ path: path.join(outDir, `f${String(i).padStart(5, '0')}.png`), animations: 'allow' });
  }
  await b.close();
  console.log(id, total, 'cuadros');
})();
