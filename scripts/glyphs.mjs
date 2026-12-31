// Turns Archivo into plain outlines, so the 3D letters and the painted signs need no font at runtime.
import * as fontkit from 'fontkit';
import { writeFileSync } from 'node:fs';
const font = fontkit.openSync('site/archivo.woff2');
const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;'!?&()+-/%’";
const out = {};
for (const [key, axes] of Object.entries({ d: { wght: 900, wdth: 62 }, b: { wght: 560, wdth: 96 } })) {
  const f = font.getVariation(axes), s = 1000 / f.unitsPerEm;
  out[key] = {};
  for (const c of chars) {
    const g = f.glyphForCodePoint(c.codePointAt(0));
    const cmds = g.path.commands.map(({ command, args }) => [
      { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }[command],
      ...args.map((n) => Math.round(n * s)),
    ]);
    out[key][c] = { w: Math.round(g.advanceWidth * s), c: cmds };
  }
}
writeFileSync('src/glyphs.json', JSON.stringify(out));
console.log('glyphs', JSON.stringify(out).length, 'R width', out.d.R.w, out.b.R.w);
