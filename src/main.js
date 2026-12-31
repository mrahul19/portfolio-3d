import * as THREE from 'three';
import * as W from './world.js';
import { CERTS } from './data.js';

const $ = (s) => document.querySelector(s), root = document.documentElement;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = THREE.MathUtils.lerp;
const ramp = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b);

/* quick read works with or without 3D */
$('#cert-list').innerHTML = [...CERTS].reverse().map(([y, by, t, c]) => `<li><b>${y}</b><span>${t}${c ? ` (${c})` : ''}, ${by}</span></li>`).join('');
const dlg = $('#quick');
document.querySelectorAll('[data-quick]').forEach((b) => b.addEventListener('click', () => { dlg.showModal(); dlg.scrollTop = 0; }));
dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });

try { start(); } catch (e) { console.warn('3D is off:', e); root.classList.remove('live', 'on-poster'); root.classList.add('flat'); $('#press').hidden = true; $('#drill').hidden = true; }

function start() {
  const canvas = $('#stage'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  root.classList.add('live');
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(W.C.hall); scene.fog = new THREE.Fog(W.C.hall, 34, 98);
  const cam = new THREE.PerspectiveCamera(W.FOV, 1, 0.3, 140);
  const sky = new THREE.HemisphereLight('#e9fff6', '#2c6a68', 1), key = new THREE.DirectionalLight('#fff6e0', 2);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.05;
  Object.assign(key.shadow.camera, { left: -30, right: 30, top: 26, bottom: -26, near: 1, far: 90 });
  scene.add(sky, key, key.target);

  const EX = 30, EZ = -362, CZ = -262, BX = 34, BZ = -296, SX = -50, SZ = -166;
  const flow = W.hall(scene);
  const front = W.poster(scene, 0, 0, [['RA', 'HUL'], ['MIS', 'TRY']], [['RA'], ['HUL'], ['MIS'], ['TRY']], 'front');
  const last = W.poster(scene, EZ, EX, [['WRI', 'TE'], ['TO', 'ME']], [['WRI'], ['TE'], ['TO'], ['ME']], 'end');
  const lights = W.lights(scene, -90), cards = W.alerts(scene, 7, -1, -130), mv = W.move(scene, -168), vault = W.vault(scene, SX, SZ);
  const yrs = W.years(scene, -216), certs = W.certs(scene, EX, CZ), btn = W.button(scene, BX, BZ);

  /* Camera path: [section, how far through it, camera, look at, options]
     s: subject to the right, v: subject lower, hold: stop here, pf: extra distance on phones, tf: same for squarish windows, px: phone sideways shift, l: light, o: light offset */
  const flatLight = { l: 2.35, o: [0, 1.5, 20] }, night = { l: 2.7, o: [-9, 17, 15] };
  const YX = [-51, -17, 17, 51], year = (i, n) => [
    [n, 0.28, [YX[i] - 2, -1.5, -190], [YX[i], -2.6, -216], { s: 1, pf: 1.4, hold: 1 }],
    [n, 0.78, [YX[i] + 2, -1.5, -190], [YX[i], -2.6, -216], { s: 1, pf: 1.4, hold: 1 }]];
  const path = [
    ['top', 0, [0, 0, 20], [0, 0, 0], { ...flatLight, hold: 1 }],
    ['top', 0.18, [0, 0, 20], [0, 0, 0], { ...flatLight, hold: 1 }],
    ['front', 0.3, [19, 0.5, 23], [2, -1, 1], { ...flatLight, s: -0.5 }],
    ['front', 0.75, [30, -1.5, 13], [6, -1.5, 1], { l: 2.2, o: [8, 9, 20], s: -0.5 }],
    ['back', 0.05, [30, -3, -8], [10, -2, -3], night],
    ['back', 0.45, [5, -2.5, -33], [-1, -3.6, 0], { l: 2.6, o: [6, 12, -20], pf: 1.1, hold: 1 }],
    ['back', 0.85, [2, -2.5, -39], [-22, -2, -37], { l: 1.9, o: [-6, 16, -6] }],
    ['hello', 0.2, [0, -1, -57], [0, 1, -90], { ...night, pf: 1.25, hold: 1 }],
    ['red', 0.75, [0, -1, -59], [0, 1, -90], { ...night, pf: 1.25, hold: 1 }],
    ['red', 1, [0, -2.6, -80], [0, -2, -110], night],
    ['alerts', 0.25, [2, -1, -104], [7, -0.5, -130], { ...night, s: 1, pf: 1.45, hold: 1 }],
    ['ticket', 0.3, [5, -1, -108], [7, -0.6, -130], { ...night, s: 1, pf: 1.2, hold: 1 }],
    ['ticket', 0.8, [5, -1, -109], [7, -0.6, -130], { ...night, s: 1, pf: 1.2, hold: 1 }],
    ['ticket', 1, [-6, 0, -124], [-3, -1, -160], night],
    ['move', 0.2, [-2, -0.5, -135], [-2, -2, -168], { ...night, v: 0.3, px: -11, pf: 1.12, hold: 1 }],
    ['move', 0.78, [2, -0.5, -135], [2, -2, -168], { ...night, v: 0.3, px: 11, pf: 1.12, hold: 1 }],
    ['move', 1, [-22, 2, -139], [-42, -1, SZ], night],
    ['storage', 0.24, [SX - 1.5, 0, SZ + 26.5], [SX, 0.6, SZ], { ...night, s: 1, pf: 2.05, tf: 1.8, hold: 1 }],
    ['backup', 0.86, [SX + 1.5, 0, SZ + 26.5], [SX, 0.6, SZ], { ...night, s: 1, pf: 2.05, tf: 1.8, hold: 1 }],
    ['backup', 1, [-68, 1, -166], [-58, -2, -216], night],
    ...year(0, 'y2017'), ...year(1, 'y2018'), ...year(2, 'y2023'), ...year(3, 'y2026'),
    ['y2026', 1, [68, -2, -210], [46, -1, -250], night],
    ['certs', 0.15, [EX - 4, 0, -234], [EX - 1, 1.6, CZ], { ...night, px: -9, pf: 1.15, v: 0.1 }],
    ['certs', 0.85, [EX + 4, 0, -234], [EX + 1, 1.6, CZ], { ...night, px: 11, pf: 1.15, v: 0.1 }],
    ['drill', 0.0, [EX + 14, -4.5, -260], [EX + 6, -4, -296], night],
    ['drill', 0.25, [BX, 0.5, -280], [BX, -3.6, BZ], { ...night, s: 1, pf: 1.6, hold: 1 }],
    ['drill', 0.8, [BX, 0.5, -280], [BX, -3.6, BZ], { ...night, s: 1, pf: 1.6, hold: 1 }],
    ['end', 0.12, [EX + 27, 1, EZ + 34], [EX + 6, -1, EZ + 6], { l: 2.1, o: [-4, 10, 20] }],
    ['end', 0.42, [EX + 16, 0.5, EZ + 27], [EX, -0.5, EZ], { l: 2.2, o: [0, 6, 20] }],
    ['end', 0.78, [EX, 0, EZ + 20], [EX, 0, EZ], { ...flatLight, hold: 1 }],
    ['end', 1, [EX, 0, EZ + 20], [EX, 0, EZ], { ...flatLight, hold: 1 }],
  ];
  const secs = [...document.querySelectorAll('main>section')].map((el) => ({ el, id: el.id, panel: el.firstElementChild }));
  let keys = [], vw, vh, aspect, portrait;

  function layout() {
    vw = canvas.clientWidth; vh = innerHeight; aspect = vw / vh; portrait = aspect < 1;
    gl.setPixelRatio(Math.min(devicePixelRatio, portrait ? 2 : 1.6)); gl.setSize(vw, canvas.clientHeight || vh, false); cam.aspect = vw / (canvas.clientHeight || vh);
    front.layout(cam.aspect); last.layout(cam.aspect); certs.layout(portrait); yrs.forEach((g) => g.scale.setScalar(portrait ? 0.64 : 1));
    secs.forEach((s) => { s.top = s.el.offsetTop; s.h = s.el.offsetHeight - (s.id === 'end' ? vh : 0); });
    keys = path.map(([id, q, p, t, o = {}]) => {
      const s = secs.find((x) => x.id === id), P = [...p], T = [...t];
      // squarish windows need a little extra distance too
      const far = portrait ? o.pf || 1 : o.pf ? lerp(o.tf || 1.5, 1, clamp((aspect - 1) / 0.7)) : 1;
      for (let i = 0; i < 3; i++) P[i] = T[i] + (P[i] - T[i]) * far;
      if (portrait && o.px) { P[0] += o.px; T[0] += o.px; }
      const l = o.l ? o : night;
      return { y: s.top + q * s.h, hold: o.hold, a: [...P, ...T, portrait ? 0 : o.s || 0, (o.v || 0) + (portrait && o.s > 0 ? 0.42 : 0), l.l, ...l.o] };
    });
    // tangents for a smooth ride, zero where the camera should rest
    keys.forEach((k, i) => { const p = keys[i - 1], n = keys[i + 1]; k.m = k.a.map((_, j) => (k.hold || !p || !n ? 0 : (n.a[j] - p.a[j]) / (n.y - p.y))); });
  }
  const pose = new Float64Array(12);
  function at(y) {
    let i = keys.findIndex((k) => k.y > y); if (i < 0) i = keys.length - 1; i = Math.max(1, i);
    const a = keys[i - 1], b = keys[i], h = b.y - a.y || 1, u = clamp((y - a.y) / h), u2 = u * u, u3 = u2 * u;
    for (let j = 0; j < 12; j++) pose[j] = (2 * u3 - 3 * u2 + 1) * a.a[j] + (u3 - 2 * u2 + u) * h * a.m[j] + (3 * u2 - 2 * u3) * b.a[j] + (u3 - u2) * h * b.m[j];
  }
  const prog = (id, y) => { const s = secs.find((x) => x.id === id); return clamp((y - s.top) / s.h); };

  /* pointer: lean the camera, push the certificates */
  const mouse = { x: 0, y: 0, sx: 0, sy: 0, vx: 0 }, ray = new THREE.Raycaster(), nd = new THREE.Vector2();
  let moved = false;
  addEventListener('pointermove', (e) => { const x = (e.clientX / vw) * 2 - 1; mouse.vx = x - mouse.x; mouse.x = x; mouse.y = 1 - (e.clientY / vh) * 2; moved = true; }, { passive: true });
  addEventListener('pointerdown', (e) => { mouse.x = (e.clientX / vw) * 2 - 1; mouse.y = 1 - (e.clientY / vh) * 2; mouse.vx = 0.05; moved = true; });
  addEventListener('click', (e) => {
    if (e.target.closest('a,button,dialog') || cur < secs.find((s) => s.id === 'drill').top) return;
    nd.set((e.clientX / vw) * 2 - 1, 1 - (e.clientY / vh) * 2); ray.setFromCamera(nd, cam); if (ray.intersectObject(btn.cap).length) press.click();
  });

  /* the drill */
  const press = $('#press'), say = $('#drill-text'), calmText = say.textContent; let drill = -1;
  press.addEventListener('click', () => { if (drill < 0) { drill = 0; press.disabled = true; } });
  const steps = [[0, 'Alarm. Everything at once.'], [2.2, 'Sorting. All of these share one cause.'], [4.6, 'Found it. It was the button.'], [6.6, 'Fixed. Back to normal.']];

  let cur = scrollY, prev = 0, time = 0, first = true, shownNav = null;
  const red = new THREE.Color('#ff6a3c'), warm = new THREE.Color('#fff6e0'), okC = new THREE.Color(W.C.ok), noC = new THREE.Color(W.C.alarm), bg = new THREE.Color(W.C.hall), bgRed = new THREE.Color('#4a1a14');

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - prev) / 1000 || 0.016); prev = now;
    if (document.hidden) return;
    const still = calm.matches; if (!still) time += dt;
    const y = scrollY; cur = still || first || Math.abs(y - cur) > vh * 6 ? y : cur + (y - cur) * (1 - Math.exp(-dt * 7)); first = false;

    let view = cur;
    if (still) { const rest = keys.filter((k) => k.hold); view = rest.reduce((b, k) => (Math.abs(k.y - cur) < Math.abs(b.y - cur) ? k : b)).y; }
    at(view);
    mouse.sx += (mouse.x - mouse.sx) * 0.06; mouse.sy += (mouse.y - mouse.sy) * 0.06;
    const lean = still || portrait ? 0 : 0.35;
    cam.position.set(pose[0] + mouse.sx * lean, pose[1] + mouse.sy * lean * 0.6, pose[2]); cam.lookAt(pose[3], pose[4], pose[5]);
    const cw = vw, ch = canvas.clientHeight || vh; cam.setViewOffset(cw, ch, -pose[6] * cw * 0.2, -pose[7] * ch * 0.4, cw, ch); cam.updateMatrixWorld();

    // panels
    for (const s of secs) {
      const q = (cur - s.top) / s.h, a = s.id === 'top' ? 1 - ramp(q, 0.12, 0.3) : s.id === 'end' ? ramp(q, 0.72, 0.86) : ramp(q, 0.1, 0.22) * (1 - ramp(q, 0.84, 0.95));
      const st = s.panel.style; st.opacity = a; st.visibility = a > 0.01 ? 'visible' : 'hidden';
      st.transform = still ? '' : `translateY(${(q < 0.5 ? 1 - a : a - 1) * 28}px)`;
    }
    const onPoster = prog('front', cur) < 0.32 || prog('end', cur) > 0.36; root.classList.toggle('on-poster', onPoster);
    const here = secs.filter((s) => s.top <= cur + 2).pop()?.id, nav = { hello: '#hello', red: '#hello', alerts: '#alerts', ticket: '#alerts', move: '#alerts', storage: '#alerts', backup: '#alerts', y2017: '#y2017', y2018: '#y2017', y2023: '#y2017', y2026: '#y2017', certs: '#certs', end: '#end' }[here] || '';
    if (nav !== shownNav) { shownNav = nav; document.querySelectorAll('.bar nav a').forEach((a) => (a.getAttribute('href') === nav ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); }

    // drill
    let panic = 0;
    if (drill >= 0) {
      drill += dt; panic = ramp(drill, 0, 0.25) * (1 - ramp(drill, 4.6, 6.4));
      const m = steps.filter((s) => s[0] <= drill).pop()[1]; if (say.textContent !== m) say.textContent = m;
      if (drill > 9) { drill = -1; press.disabled = false; press.textContent = 'Press it again'; say.textContent = calmText; }
    }
    btn.press += ((drill >= 0 && drill < 0.7 ? 1 : 0) - btn.press) * 0.35; btn.step();
    const beat = still ? 0.6 : 0.65 + 0.35 * Math.sin(time * 9);

    // scenes
    key.target.position.set(pose[3], pose[4], pose[5]); key.position.set(pose[3] + pose[9], pose[4] + pose[10], pose[5] + pose[11]);
    key.intensity = pose[8]; key.color.copy(warm).lerp(red, panic * beat); key.shadow.intensity = 0.12 + 0.88 * (cur < secs[2].top ? ramp(prog('front', cur), -0.2, 0.3) * +(cur > secs[1].top * 0.4) : 1 - ramp(prog('end', cur), 0.5, 0.78)); sky.intensity = lerp(1.25, 0.5, panic * beat);
    scene.background.copy(bg).lerp(bgRed, panic * beat); scene.fog.color.copy(scene.background);
    const r = prog('red', cur); lights.u.t.value = time; lights.u.bad.value = ramp(r, 0.05, 0.35) * (1 - ramp(r, 0.55, 0.82));
    const zc = cam.position.z;
    if (zc < -84 && zc > -170) cards(time, ramp(prog('ticket', cur), 0.02, 0.36), ramp(prog('ticket', cur), 0.16, 0.6), null, portrait && prog('move', cur) > 0.02);
    else if (panic > 0.01) cards(time, 0, 1, { x: BX, z: BZ + 2, k: panic });
    else cards(time, 0, 0, { x: 0, z: 200, k: 0.001 });
    const mk = ramp(prog('move', cur), 0.2, 0.78); mv.set(mk); vault.set(prog('backup', cur));
    const l = prog('end', cur); last.loose = 1 - ramp(l, 0.1, 0.74); last.place();
    for (const p of [front, last]) { p.tag.rotation.z = still ? 0 : Math.sin(time * 1.3) * 0.05; p.lamp.color.copy(okC); }
    mv.racks.forEach((k) => k.userData.lamp.color.copy(okC));
    vault.g.visible = zc < -84 && zc > -196; btn.g.visible = zc < -236; last.g.visible = zc < -262; front.g.visible = zc > -70;
    btn.cap.material.color.copy(noC);
    if (moved && zc < -222 && zc > -262) {
      nd.set(mouse.x, mouse.y); ray.setFromCamera(nd, cam); const hit = ray.intersectObjects(certs.cards)[0];
      if (hit) { const c = certs.list[hit.object.userData.i], f = clamp(mouse.vx * 9, -0.5, 0.5); c.v += f * 0.55; c.w += f * 6; }
    }
    moved = false; if (!still) { certs.step(dt, time); }
    flow(time);
    gl.render(scene, cam);
  }
  layout(); addEventListener('resize', layout);
  document.fonts?.ready.then(layout);
  // jump links land where the text is showing
  const jump = (id, smooth) => { const s = secs.find((x) => x.id === id); if (!s) return; const q = id === 'top' ? 0 : id === 'end' ? 1 : id === 'certs' ? 0.24 : 0.36; scrollTo({ top: s.top + q * s.h, behavior: 'instant' }); if (!smooth) cur = scrollY; };
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); jump(a.getAttribute('href').slice(1)); }));
  if (location.hash) { jump(location.hash.slice(1)); addEventListener('load', () => jump(location.hash.slice(1))); }
  window.__stage = { count: lights.count, info: gl.info, secs, go: (id, q) => { const s = secs.find((x) => x.id === id); scrollTo(0, s.top + q * s.h); cur = scrollY; } };
  requestAnimationFrame(frame);
}
