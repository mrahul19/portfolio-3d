# Rahul Mistry, 3D portfolio

A scroll-driven site. The front is a flat yellow poster; scrolling takes the camera behind it, through a monitoring hall.
The idea comes from clonesite.dev/p/joseph-badiger. No code, text or pictures were copied from it.

- Preview: `npm run serve`, then open http://localhost:8790
- Rebuild after changing anything in `src/`: `npm install` once, then `npm run build`
- Publish: push to `main`. GitHub Pages then serves `site/` at https://mrahul19.github.io/portfolio-3d/

| To change | Edit |
|---|---|
| Text, contact links, quick read | `site/index.html` |
| Storage and backup scene | `vault` in `src/world.js` |
| Certificates | `src/data.js` |
| 3D objects, colours, painted signs | `src/world.js` |
| Camera path and scroll timing | `src/main.js` (`path`) |

The ticket in the 3D scene is an invented example and says so. The storage scene is an illustration, not a real system.
Add new characters for 3D text in `scripts/glyphs.mjs`, then run `npm run glyphs`.
Font: Archivo (SIL Open Font License, `site/archivo-LICENSE.txt`). 3D library: three.js (MIT).
