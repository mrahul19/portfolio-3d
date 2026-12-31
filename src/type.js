import * as THREE from 'three';
import G from './glyphs.json';

const run = (target, cmds, s = 1) => {
  for (const [k, ...a] of cmds) {
    const n = a.map((v) => v * s);
    if (k === 'M') target.moveTo(n[0], n[1]);
    else if (k === 'L') target.lineTo(n[0], n[1]);
    else if (k === 'Q') target.quadraticCurveTo(...n);
    else if (k === 'C') target.bezierCurveTo(...n);
    else if (target.closePath) target.closePath();
  }
};

/** Extruded letter. `fit` squeezes it into a 1 x 1 box, front face at z = 0. */
export function letter(ch, depth, fit = true) {
  const path = new THREE.ShapePath();
  run(path, G.d[ch].c, 0.001);
  const geo = new THREE.ExtrudeGeometry(path.toShapes(false), { depth: 1, bevelEnabled: false, curveSegments: 7 });
  geo.computeBoundingBox();
  const b = geo.boundingBox;
  if (fit) {
    geo.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -1);
    geo.scale(1 / (b.max.x - b.min.x), 1 / (b.max.y - b.min.y), depth);
  } else geo.scale(1, 1, depth);
  geo.userData.w = G.d[ch].w / 1000;
  return geo;
}

export const advance = (t, f = 'd') => [...t].reduce((w, c) => w + (G[f][c] || G[f][' ']).w, 0) / 1000;

/** Paint a line of text on a canvas from the outlines. Returns its width. */
export function paint(ctx, text, x, y, size, { font = 'd', align = 'left', max = Infinity } = {}) {
  let w = advance(text, font) * size;
  if (w > max) { size *= max / w; w = max; }
  if (align === 'center') x -= w / 2;
  if (align === 'right') x -= w;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 1000, -size / 1000);
  for (const c of text) {
    const g = G[font][c] || G[font][' '];
    ctx.beginPath(); run(ctx, g.c); ctx.fill('nonzero');
    ctx.translate(g.w, 0);
  }
  ctx.restore();
  return w;
}

export function wrap(text, size, max, font = 'd') {
  const lines = []; let line = '';
  for (const word of text.split(' ')) {
    const next = line ? line + ' ' + word : word;
    if (line && advance(next, font) * size > max) { lines.push(line); line = word; } else line = next;
  }
  return [...lines, line];
}

export function board(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.redraw = (d) => { d(ctx, w, h); t.needsUpdate = true; };
  return t;
}
