import * as THREE from 'three';
import { letter, paint, wrap, board, advance } from './type.js';
import { CERTS } from './data.js';

export const FOV = 40, F = 20, FLOOR = -7.5;
export const C = { sun: '#ffc42e', ink: '#0b3338', hall: '#0a282c', paper: '#f3f1e4', alarm: '#f2502a', ok: '#8fe8b8', steel: '#2b5a60' };
const V = (...a) => new THREE.Vector3(...a);
const lam = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 24);

let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function put(parent, geo, mat, p, s, r, cast = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); if (s) m.scale.set(...s); if (r) m.rotation.set(...r);
  m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
}
const beam = (parent, a, b, t, mat) => {
  const A = V(...a), B = V(...b), m = put(parent, box, mat, A.clone().lerp(B, 0.5).toArray(), [t, A.distanceTo(B), t]);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize()); return m;
};

/* ---------- equipment cabinet ---------- */
function rackFace(name) {
  return board(512, 1024, (x, w, h) => {
    x.fillStyle = '#0d3f45'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) {
      const y = 14 + i * 83.5;
      x.fillStyle = i % 5 === 2 ? '#174f55' : '#092e33'; x.fillRect(16, y, w - 32, 72);
      x.fillStyle = '#2f6d73'; x.fillRect(26, y + 12, 10, 48); x.fillRect(w - 36, y + 12, 10, 48);
      if (name && i > 1 && i < 5) continue;
      if (i % 5 === 2) { x.fillStyle = '#0a2f34'; for (let k = 0; k < 22; k++) x.fillRect(60 + k * 18, y + 16, 9, 40); }
      else for (let k = 0; k < 8; k++) { x.fillStyle = (i * 7 + k * 3) % 11 ? C.ok : C.sun; x.beginPath(); x.arc(64 + k * 24, y + 36, 6, 0, 7); x.fill(); }
    }
    if (name) {
      x.fillStyle = '#062327'; x.fillRect(40, 180, w - 80, 236);
      x.strokeStyle = C.ok; x.lineWidth = 7; x.lineJoin = 'round'; x.beginPath(); x.moveTo(62, 340);
      [[150, 340], [170, 318], [190, 340], [270, 340], [292, 300], [312, 356], [330, 340], [450, 340]].forEach((p) => x.lineTo(...p)); x.stroke();
      x.fillStyle = C.ok; paint(x, 'All normal', 62, 256, 58);
    }
  });
}
let faceTex;
function rack(parent, name) {
  const g = new THREE.Group(); parent.add(g);
  const shell = lam(name ? C.paper : '#d9dccd');
  put(g, box, shell, [0, 4.6, 0], [4.6, 9.2, 3.2]);
  faceTex ||= rackFace(false);
  const face = put(g, new THREE.PlaneGeometry(4.1, 8.6), lam('#fff', { map: name ? rackFace(true) : faceTex }), [0, 4.6, 1.62], null, null, false);
  face.castShadow = false;
  for (const x of [-1.8, 1.8]) for (const z of [-1.1, 1.1]) put(g, cyl, lam('#123c41'), [x, -0.05, z], [0.28, 0.3, 0.28]);
  put(g, cyl, lam('#123c41'), [0, 9.35, 0], [0.85, 0.3, 0.85]);
  const lamp = new THREE.MeshBasicMaterial({ color: C.ok });
  put(g, new THREE.SphereGeometry(0.72, 28, 16, 0, 7, 0, Math.PI / 2), lamp, [0, 9.5, 0], [1, 1.25, 1]);
  g.userData.lamp = lamp;
  return g;
}
function badge(parent) {
  const tex = board(420, 560, (x, w, h) => {
    x.fillStyle = C.paper; x.fillRect(0, 0, w, h);
    x.fillStyle = C.alarm; x.fillRect(0, 0, w, 112);
    x.fillStyle = C.paper; paint(x, 'On duty', w / 2, 80, 72, { align: 'center' });
    x.fillStyle = C.ink; paint(x, 'Rahul', 32, 262, 150); paint(x, 'Mistry', 32, 392, 150);
    paint(x, 'Platform Specialist', 32, 462, 36, { font: 'b' }); paint(x, 'Monitoring and cloud', 32, 512, 36, { font: 'b', max: 356 });
  });
  const g = new THREE.Group(); parent.add(g);
  beam(g, [-0.75, 0, -0.1], [0, -2.3, 0], 0.09, lam(C.alarm)); beam(g, [0.75, 0, -0.1], [0, -2.3, 0], 0.09, lam(C.alarm));
  put(g, box, lam('#c9ccbd'), [0, -3.75, 0], [2.2, 2.9, 0.08]);
  put(g, new THREE.PlaneGeometry(2.1, 2.8), lam('#fff', { map: tex }), [0, -3.75, 0.05], null, null, false);
  return g;
}

/* ---------- a poster that is only flat from one spot ---------- */
export function poster(scene, z0, x0, wide, tall, name) {
  const g = new THREE.Group(); g.position.set(x0, 0, z0); scene.add(g);
  const sun = lam(C.sun), ink = lam(C.ink), wood = sun, dark = lam('#1b5057');
  put(g, box, sun, [0, 1.5, -0.2], [46, 18, 0.3], null, false);
  // the back of it
  const paintBack = (tallView) => (x, w, h) => {
    x.fillStyle = '#c3c8b6'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `rgba(11,51,56,${0.02 + rnd() * 0.07})`; x.fillRect(i * 171, j * 200, 169, 198); }
    x.fillStyle = 'rgba(11,51,56,.5)'; for (let i = 0; i <= 12; i++) for (let j = 0; j < 20; j++) { x.beginPath(); x.arc(i * 171 + 8, j * 40 + 14, 2.5, 0, 7); x.fill(); }
    x.fillStyle = C.ink;
    if (tallView) { ['Behind', 'the green', 'dashboard'].forEach((t, i) => paint(x, t, 815, 290 + i * 128, 132)); x.fillStyle = '#b8391a'; paint(x, 'Please keep this side running', 817, 610, 42, { max: 450 }); return; }
    paint(x, 'Behind the', 620, 250, 150); paint(x, 'green dashboard', 620, 450, 220);
    x.fillStyle = '#b8391a'; paint(x, 'Please keep this side running', 622, 545, 64);
  };
  const back = board(2048, 800, paintBack(false)); let backTall = false;
  put(g, new THREE.PlaneGeometry(46, 18), lam('#fff', { map: back }), [0, 1.5, -0.37], null, [0, Math.PI, 0], false);
  for (let x = -21; x <= 21; x += 14) { beam(g, [x, FLOOR, -5.5], [x, 7, -0.5], 0.35, dark); beam(g, [x, FLOOR + 0.2, -5.5], [x, FLOOR + 0.2, -0.5], 0.35, dark); }

  const letters = [];
  const make = (rows) => rows.map((r) => r.map((block) => [...block].map((ch) => {
    const m = new THREE.Mesh(letter(ch, 0.4), ink); m.castShadow = true; g.add(m);
    const rod = new THREE.Mesh(box, wood); rod.castShadow = true; g.add(rod);
    const L = { m, rod, w: m.geometry.userData.w, z: 0.8 + rnd() * 9.5, off: V((rnd() - 0.5) * 9, (rnd() - 0.2) * 5, (rnd() - 0.5) * 5), spin: (rnd() - 0.5) * 2.4 };
    letters.push(L); return L;
  })));
  const sets = [make(wide), make(tall)];
  const cab = rack(g, true); const tag = badge(cab); tag.position.set(1.05, 8.9, 2.35);

  const api = { g, lamp: cab.userData.lamp, tag, loose: 0,
    layout(aspect) {
      const portrait = aspect < 1, H = 2 * F * Math.tan((FOV * Math.PI) / 360), W = Math.min(H * aspect, 41);
      const set = sets[portrait ? 1 : 0]; api.portrait = portrait;
      if (portrait !== backTall) back.redraw(paintBack((backTall = portrait)));
      sets.forEach((s, i) => s.flat(2).forEach((l) => (l.m.visible = l.rod.visible = i === (portrait ? 1 : 0))));
      const px = W * 0.022, top = H / 2 - H * (portrait ? 0.105 : 0.085), bot = -H / 2 + H * (portrait ? 0.3 : 0.03);
      const rh = (top - bot) / set.length;
      set.forEach((row, r) => {
        const gap = portrait ? 0 : Math.min(W * 0.2, 5), bw = (W - 2 * px - gap * (row.length - 1)) / row.length;
        row.forEach((block, b) => {
          const sum = block.reduce((a, l) => a + l.w, 0), lg = 0.02 * bw; let x = -W / 2 + px + b * (bw + gap);
          for (const l of block) {
            const w = (l.w / sum) * bw; l.r = { x: x + w / 2, y: top - rh * (r + 0.5), w: w - lg, h: rh * 0.955, top: r < set.length / 2 }; x += w;
          }
        });
      });
      const s = portrait ? 0.42 : 0.94, k = (F - 4) / F; cab.scale.setScalar(s);
      cab.position.set(0, portrait ? -H / 2 * k - 0.35 : FLOOR + 0.3, 4);
      tag.position.x = aspect > 1.5 || portrait ? 1.05 : 0;
      api.place();
    },
    place() {
      for (const l of letters) {
        if (!l.r || !l.m.visible) continue;
        const k = (F - l.z) / F, q = api.loose;
        l.m.position.set(l.r.x * k + l.off.x * q, l.r.y * k + l.off.y * q, l.z + l.off.z * q);
        l.m.scale.set(l.r.w * k, l.r.h * k, 1); l.m.rotation.y = l.spin * q;
        const p = l.m.position;
        if (api.portrait) { // on phones each letter is held from the wall, straight behind it
          const wall = V(l.r.x + l.off.x * q, l.r.y + l.off.y * q, 0), from = p.clone().setZ(p.z - 0.4), dir = from.clone().sub(wall);
          l.rod.position.copy(from).lerp(wall, 0.5); l.rod.scale.set(0.16, dir.length(), 0.16); l.rod.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize()); continue;
        }
        l.rod.rotation.set(0, 0, 0); const end = l.r.top ? 17 : FLOOR;
        l.rod.position.set(p.x, (p.y + end) / 2, p.z - 0.75); l.rod.scale.set(l.r.top ? 0.05 : 0.22, Math.abs(p.y - end), l.r.top ? 0.05 : 0.22);
      }
    } };
  g.userData.name = name; return api;
}

/* ---------- 4,500 lights around a doorway ---------- */
export function lights(scene, z) {
  const cols = 120, rows = 50, dx = 0.36, dy = 0.34, dc = 50, dr = 30; // 6,000 places, minus a 1,500 doorway
  const W = cols * dx, H = rows * dy, dw = dc * dx, dh = dr * dy, wall = lam('#0e3b40');
  put(scene, box, wall, [-(W + dw) / 4 - 0.15, FLOOR + H / 2, z - 0.4], [(W - dw) / 2, H + 0.4, 0.5], null, false);
  put(scene, box, wall, [(W + dw) / 4 + 0.15, FLOOR + H / 2, z - 0.4], [(W - dw) / 2, H + 0.4, 0.5], null, false);
  put(scene, box, wall, [0, FLOOR + (H + dh) / 2 + 0.1, z - 0.4], [dw + 0.3, H - dh + 0.2, 0.5], null, false);
  const geo = new THREE.CircleGeometry(0.105, 10), n = cols * rows - dc * dr;
  const at = new Float32Array(n * 3), sd = new Float32Array(n * 2); let i = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (r < dr && c >= (cols - dc) / 2 && c < (cols + dc) / 2) continue;
    at.set([(c - (cols - 1) / 2) * dx, FLOOR + (r + 0.5) * dy, z], i * 3); sd.set([rnd(), rnd()], i * 2); i++;
  }
  const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; g.setAttribute('position', geo.attributes.position);
  g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 3)); g.setAttribute('sd', new THREE.InstancedBufferAttribute(sd, 2)); g.instanceCount = i;
  const mat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, bad: { value: 0 }, ok: { value: new THREE.Color(C.ok) }, no: { value: new THREE.Color('#ff5a30') }, bg: { value: new THREE.Color(C.hall) } },
    vertexShader: `attribute vec3 at; attribute vec2 sd; uniform float t,bad; varying float r,b,d;
      void main(){ float c1=1.-smoothstep(0.,7.,distance(at.xy,vec2(13.,4.))); float c2=1.-smoothstep(0.,5.5,distance(at.xy,vec2(-15.,-1.)));
        float hot=max(max(c1,c2*.9),.12); r=smoothstep(sd.x-.02,sd.x+.02,bad*hot);
        b=.42+.58*step(.35,fract(sd.x*7.+t*(.12+sd.y*.5)))*(.55+.45*sd.y); b=mix(b,.75+.25*sin(t*6.+sd.y*3.),r);
        vec4 m=modelViewMatrix*vec4(position*(1.+r*.75)+at,1.); d=-m.z; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform vec3 ok,no,bg; varying float r,b,d; void main(){ gl_FragColor=vec4(mix(mix(bg,mix(ok,no,r),b),bg,smoothstep(45.,110.,d)),1.);
      #include <colorspace_fragment>
    }`,
  });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; scene.add(m);
  return { u: mat.uniforms, count: i };
}

/* ---------- alerts that fold into one ticket ---------- */
export function alerts(scene, x, y, z) {
  const n = 90, tex = board(256, 150, (c, w, h) => {
    c.fillStyle = C.alarm; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; paint(c, 'Alert', 18, 72, 74);
    c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(18, 96, 190, 12); c.fillRect(18, 118, 130, 12);
  });
  const mesh = new THREE.InstancedMesh(box, lam('#fff', { map: tex, emissive: '#5a1405' }), n); mesh.castShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  const cards = [...Array(n)].map((_, i) => {
    const a = rnd() * 6.28, r = 2 + Math.sqrt(rnd()) * 7.5;
    return { p: V(Math.cos(a) * r, Math.sin(a) * r * 0.72 + 1, (rnd() - 0.5) * 11), r: [rnd() - 0.5, (rnd() - 0.5) * 1.6, rnd() - 0.5], d: rnd(), s: 0.7 + rnd() * 0.6, f: rnd() * 6 };
  });
  const lines = [['Incident', 'd', 88], ['Opened by SolarWinds, not by hand', 'b', 33], ['', 'b', 16], ['Summary', 'd', 46], ['One switch stopped answering.', 'b', 36], ['41 alerts share the same cause.', 'b', 36], ['', 'b', 16], ['Next steps', 'd', 46], ['Check the power supply.', 'b', 36], ['Move traffic to the second link.', 'b', 36]];
  let shown = -1;
  const draw = (k) => (c, w, h) => {
    c.fillStyle = C.paper; c.fillRect(0, 0, w, h); c.fillStyle = C.ink; c.fillRect(0, 0, w, 26);
    let yy = 118; lines.slice(0, k).forEach(([t, f, s]) => { c.fillStyle = f === 'd' && s < 80 ? '#b8391a' : C.ink; paint(c, t, 48, yy, s, { font: f, max: w - 96 }); yy += s * 1.62; });
    c.fillStyle = 'rgba(11,51,56,.62)'; paint(c, 'Example ticket', 48, h - 36, 28, { font: 'b' });
  };
  const face = board(700, 840, draw(0)), tick = new THREE.Group(); scene.add(tick); tick.position.set(x, y, z);
  put(tick, box, lam('#c9ccbd'), [0, 0.4, 0], [8.2, 9.8, 0.3]); put(tick, new THREE.PlaneGeometry(8, 9.6), lam('#fff', { map: face }), [0, 0.4, 0.16], null, null, false);
  for (const s of [-3, 3]) beam(tick, [s, FLOOR - y, -2.5], [s, 3, -0.3], 0.25, lam(C.sun));
  const o = new THREE.Object3D(), smooth = THREE.MathUtils.smoothstep;
  return (t, fold, text, rain, hide) => {
    cards.forEach((c, i) => {
      const k = smooth(fold, c.d * 0.5, c.d * 0.5 + 0.5), q = 1 - k;
      if (rain) {
        const fall = ((t * (0.35 + c.d * 0.4) + c.f) % 1);
        o.position.set(rain.x + c.p.x * 1.7, 13 - fall * 21, rain.z + c.p.z * 0.9); o.rotation.set(c.r[0] + t * 2, c.r[1] + t, c.r[2]); o.scale.set(2.1, 1.25, 0.07).multiplyScalar(c.s * rain.k);
      } else {
        o.position.set(x + c.p.x * q, y + c.p.y * q + Math.sin(t * 0.8 + c.f) * 0.25 * q, z + c.p.z * q + 0.4); o.rotation.set(c.r[0] * q, c.r[1] * q + Math.sin(t * 0.5 + c.f) * 0.2 * q, c.r[2] * q);
        o.scale.set(2.1, 1.25, 0.07).multiplyScalar(Math.max(0.0001, c.s * (1 - smooth(k, 0.75, 1))));
      }
      o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    const up = smooth(fold, 0.45, 0.9); tick.visible = up > 0.01 && !hide; tick.scale.setScalar(Math.max(0.001, up));
    const k = Math.round(text * lines.length); if (k !== shown) { shown = k; face.redraw(draw(k)); }
  };
}

/* ---------- the move to Azure ---------- */
export function move(scene, z) {
  const g = new THREE.Group(); g.position.set(0, 0, z); scene.add(g);
  const sign = (t, bg, fg) => lam('#fff', { map: board(1024, 200, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; paint(c, t, w / 2, 152, 150, { align: 'center' }); }) });
  for (const [x, t, bg, fg, col] of [[-13, 'Our building', '#d9dccd', C.ink, '#b9beac'], [13, 'Azure', C.sun, C.ink, '#d79d12']]) {
    put(g, box, lam(col), [x, FLOOR + 1.5, 0], [11, 3, 7]);
    put(g, new THREE.PlaneGeometry(10.6, 2.07), sign(t, bg, fg), [x, FLOOR + 1.5, 3.52], null, null, false);
  }
  const rail = lam(C.paper);
  for (const s of [-1.3, 1.3]) put(g, box, rail, [0, FLOOR + 3.1, s], [37, 0.2, 0.28]);
  for (let x = -6; x <= 6; x += 3) put(g, box, lam(C.steel), [x, FLOOR + 1.5, 0], [0.35, 3, 3]);
  const cart = new THREE.Group(); g.add(cart);
  const racks = [-3.2, 0, 3.2].map((x) => { const r = rack(cart, false); r.scale.setScalar(0.62); r.position.x = x; return r; });
  put(cart, box, lam(C.alarm), [0, -0.12, 0], [9.8, 0.35, 3.2]);
  for (const x of [-4, 4]) for (const s of [-1.3, 1.3]) put(cart, cyl, lam('#123c41'), [x, -0.42, s], [0.36, 0.3, 0.36], [Math.PI / 2, 0, 0]);
  cart.position.y = FLOOR + 3.62;
  return { set: (k) => { cart.position.x = -13 + 26 * k; cart.rotation.z = Math.sin(k * Math.PI) * Math.sin(k * 40) * 0.006; }, racks, cart };
}

/* ---------- storage, and the shelf of copies behind it ---------- */
export function vault(scene, x0, z0) {
  const g = new THREE.Group(); g.position.set(x0, FLOOR, z0); scene.add(g);
  const label = (t, w, h, bg, fg) => lam('#fff', { map: board(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; paint(c, t, w / 2, h * 0.77, h * 0.8, { align: 'center', max: w * 0.9 }); }) });
  const n = 48, home = [], shelf = [], dark = lam('#0d3f45');
  // three storage cabinets, 16 blocks of data in each
  ['NetApp', 'Infinidat', 'Nasuni'].forEach((name, i) => {
    const x = (i - 1) * 6.1;
    put(g, box, lam('#d9dccd'), [x, 3.25, 0], [5.2, 6.5, 2.6]);
    put(g, box, dark, [x, 2.75, 1.3], [4.7, 4.9, 0.1], null, false);
    put(g, new THREE.PlaneGeometry(4.7, 1), label(name, 564, 120, '#d9dccd', C.ink), [x, 5.83, 1.32], null, null, false);
    for (let k = 0; k < 16; k++) home.push(V(x + ((k % 4) - 1.5) * 1.13, 1.05 + Math.floor(k / 4) * 1.13, 1.55));
  });
  // the shelf: one place for every block
  put(g, box, dark, [0, 7.8, -4.9], [19.4, 15.6, 0.3]);
  for (let r = 0; r < 5; r++) put(g, box, lam(C.steel), [0, 7.65 + r * 1.36, -4.1], [19.4, 0.14, 1.5]);
  for (const x of [-9.7, 9.7]) put(g, box, lam(C.steel), [x, 7.8, -4.1], [0.2, 15.6, 1.6]);
  put(g, new THREE.PlaneGeometry(10.5, 2), label('Commvault', 1050, 200, C.sun, C.ink), [0, 14.4, -4.05], null, null, false);
  put(g, box, lam('#d79d12'), [0, 14.4, -4.3], [10.8, 2.3, 0.4]);
  for (let k = 0; k < n; k++) shelf.push(V(((k % 12) - 5.5) * 1.56, 8.24 + Math.floor(k / 12) * 1.36, -3.95));

  const blocks = (color) => { const m = new THREE.InstancedMesh(box, lam('#fff'), n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; for (let k = 0; k < n; k++) m.setColorAt(k, new THREE.Color(color)); g.add(m); return m; };
  const data = blocks(C.ok), copy = blocks(C.sun), late = home.map(() => rnd());
  const restored = put(g, box, lam(C.sun), [0, 0, 0], [0.95, 0.95, 0.5]);
  const LOST = 22, o = new THREE.Object3D(), col = new THREE.Color(), ok = new THREE.Color(C.ok), no = new THREE.Color(C.alarm), gold = new THREE.Color(C.sun), smooth = THREE.MathUtils.smoothstep;
  const fly = (a, b, k, lift) => { o.position.lerpVectors(a, b, k); o.position.z += Math.sin(k * Math.PI) * lift; };
  return { g,
    // q: progress through the backup section. Copies go up, one block is lost, its copy comes back.
    set(q) {
      const bad = smooth(q, 0.5, 0.55), gone = smooth(q, 0.57, 0.62), back = smooth(q, 0.65, 0.8);
      for (let k = 0; k < n; k++) {
        const lost = k === LOST;
        o.position.copy(home[k]); o.rotation.set(0, 0, 0); o.scale.set(0.95, 0.95, 0.5);
        if (lost) o.scale.multiplyScalar(back > 0.98 ? 1 : Math.max(0.0001, 1 - gone));
        o.updateMatrix(); data.setMatrixAt(k, o.matrix);
        if (lost) data.setColorAt(k, col.copy(ok).lerp(no, back > 0.98 ? 0 : bad));

        const s = 0.08 + late[k] * 0.2, up = smooth(q, s, s + 0.17);
        fly(home[k], shelf[k], up, 3); o.scale.set(0.95, 0.95, 0.5).multiplyScalar(up > 0 ? 1 : 0.0001); o.rotation.y = Math.sin(up * Math.PI) * 1.2;
        // the shelf keeps its copy, so what comes back is one more
        o.updateMatrix(); copy.setMatrixAt(k, o.matrix);
      }
      fly(shelf[LOST], home[LOST], back, 3.5); restored.position.copy(o.position); restored.rotation.y = Math.sin(back * Math.PI) * 1.4;
      restored.visible = back > 0 && back <= 0.98; restored.material.color.copy(gold).lerp(ok, smooth(back, 0.8, 1));
      data.instanceMatrix.needsUpdate = copy.instanceMatrix.needsUpdate = data.instanceColor.needsUpdate = true;
    } };
}

/* ---------- years ---------- */
export function years(scene, z) {
  const out = [], names = ['Wipro', 'Cognizant', 'Levi Strauss & Co.', 'Levi Strauss & Co.'];
  ['2017', '2018', '2023', '2026'].forEach((y, i) => {
    const g = new THREE.Group(); g.position.set(-51 + i * 34, FLOOR, z); scene.add(g);
    const mat = lam(i === 3 ? C.sun : i === 2 ? '#e8e5d3' : i === 1 ? '#a9c9c0' : '#5f9a99'), s = 9.2; let x = (-advance(y) * s) / 2;
    [...y].forEach((c) => { const geo = letter(c, 1.4, false); put(g, geo, mat, [x, 1.1, -0.7 + (rnd() - 0.5) * 1.6], [s, s, 1]); x += geo.userData.w * s; });
    put(g, box, lam('#123f45'), [0, 0.5, 0.4], [advance(y) * s + 1.6, 1, 5]);
    const tex = board(1024, 80, (c, w, h) => { c.fillStyle = '#123f45'; c.fillRect(0, 0, w, h); c.fillStyle = C.paper; paint(c, names[i], 20, 62, 66); });
    const wd = advance(y) * s + 1.4; put(g, new THREE.PlaneGeometry(wd, 0.86), lam('#fff', { map: tex }), [0, 0.5, 2.92], null, null, false).material.map.repeat.set(wd / 11, 1);
    // more equipment to look after each year
    const n = [3, 8, 12, 16][i], cells = new THREE.InstancedMesh(box, [0, 1, 2, 3, 4, 5].map((f) => (f === 4 ? lam('#fff', { map: (faceTex ||= rackFace(false)) }) : lam('#164a50'))), n), o = new THREE.Object3D();
    for (let k = 0; k < n; k++) { const row = Math.floor(k / 8); o.position.set(((k % 8) - (Math.min(n, 8) - 1) / 2) * 2.7, 4.2 + row * 1.2, -7 - row * 3.6); o.scale.set(2.4, 8.4 + row * 2.4, 2.4); o.updateMatrix(); cells.setMatrixAt(k, o.matrix); }
    g.add(cells); out.push(g);
  });
  return out;
}

/* ---------- certificates on wires ---------- */
export function certs(scene, x0, z) {
  const tone = { 2020: '#a9c9c0', 2023: '#d9dccd', 2024: '#d9dccd', 2025: C.paper, 2026: C.sun };
  const list = CERTS.map(([year, by, title, code], i) => {
    const g = new THREE.Group(); scene.add(g);
    const tex = board(340, 460, (c, w, h) => {
      c.fillStyle = tone[year]; c.fillRect(0, 0, w, h); c.fillStyle = C.ink;
      paint(c, year, 24, 92, 84); c.fillRect(24, 116, w - 48, 6);
      let y = 176; wrap(title, 50, w - 48).forEach((l) => { paint(c, l, 24, y, 50); y += 50; });
      if (code) { c.fillStyle = '#b8391a'; paint(c, code, 24, y + 14, 54); }
      c.fillStyle = C.ink; paint(c, by, 24, h - 26, 27, { font: 'b', max: w - 48 });
    });
    const card = put(g, new THREE.BoxGeometry(2.5, 3.38, 0.09), [0, 1, 2, 3, 4, 5].map((f) => (f > 3 ? lam('#fff', { map: tex }) : lam('#c9ccbd'))), [0, 0, 0]);
    const wire = put(g, box, lam('#6f9a9a'), [0, 0, 0], null, null, false); card.userData.i = i;
    return { g, card, wire, a: 0, v: 0, b: 0, w: 0, i };
  });
  return { list, cards: list.map((l) => l.card),
    layout(portrait) { list.forEach((l) => {
      const y = portrait ? -3.4 + l.i * 0.5 : -5.4 + l.i * 1.02, top = 17; l.len = top - y;
      l.g.position.set(x0 + (l.i - 5.5) * 2.78, top, z); l.card.position.y = -l.len; l.wire.scale.set(0.035, l.len - 1.6, 0.035); l.wire.position.y = -(l.len - 1.6) / 2;
    }); },
    step(dt, t) { for (const l of list) {
      l.v += (-l.a * 9 - l.v * 1.1 + Math.sin(t * 0.7 + l.i) * 0.012) * dt; l.a += l.v * dt; l.w += (-l.b * 7 - l.w * 1.3) * dt; l.b += l.w * dt;
      l.g.rotation.z = l.a; l.card.rotation.y = l.b;
    } } };
}

/* ---------- the button ---------- */
export function button(scene, x, z) {
  const g = new THREE.Group(); g.position.set(x, FLOOR, z); scene.add(g);
  put(g, new THREE.CylinderGeometry(2.6, 3.1, 4.6, 40), lam(C.paper), [0, 2.3, 0]);
  put(g, new THREE.CylinderGeometry(2.25, 2.25, 0.4, 40), lam(C.ink), [0, 4.8, 0]);
  const tex = board(512, 512, (c, w, h) => { c.fillStyle = C.sun; c.fillRect(0, 0, w, h); c.fillStyle = C.ink; for (let i = -6; i < 12; i++) { c.beginPath(); c.moveTo(i * 86, h); c.lineTo(i * 86 + 43, h); c.lineTo(i * 86 + 43 + h, 0); c.lineTo(i * 86 + h, 0); c.fill(); } });
  tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(6, 0.5);
  put(g, new THREE.CylinderGeometry(4.3, 4.3, 0.5, 48), [lam('#fff', { map: tex }), lam('#164a50'), lam('#164a50')], [0, 0.25, 0]);
  const cap = put(g, new THREE.SphereGeometry(1.8, 40, 20, 0, 7, 0, Math.PI / 2), lam(C.alarm, { emissive: '#4a1002' }), [0, 5, 0], [1, 0.72, 1]);
  return { g, cap, press: 0, step() { cap.position.y = 5 - this.press * 0.75; } };
}

/* ---------- the hall and the cables that lead you through ---------- */
export function hall(scene) {
  const tex = board(256, 256, (c, w, h) => { c.fillStyle = '#17494f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#0b2f34'; c.lineWidth = 5; c.strokeRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.03)'; c.fillRect(8, 8, w - 16, h - 16); });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(110, 130);
  put(scene, new THREE.PlaneGeometry(440, 520), lam('#fff', { map: tex }), [10, FLOOR, -180], null, [-Math.PI / 2, 0, 0], false);
  const strips = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ color: '#9fd0c8' }), 120), o = new THREE.Object3D(); let i = 0;
  for (let z = 0; z < 20; z++) for (let x = 0; x < 6; x++) { o.position.set(-52 + x * 26, 19, -22 - z * 18); o.scale.set(9, 0.12, 0.35); o.updateMatrix(); strips.setMatrixAt(i++, o.matrix); }
  strips.frustumCulled = false; scene.add(strips);
  const route = [[2, 3], [18, 1], [29, -6], [22, -26], [12, -48], [8, -78], [7.4, -96], [-6, -118], [-13, -140], [-26, -152], [-40, -156], [-62, -157], [-67, -176], [-60, -192], [-34, -202], [0, -200], [40, -203], [70, -214], [56, -240], [22, -256], [26, -276], [40, -300], [54, -322], [44, -344], [30, -350]];
  const curves = [0, 0.8, 1.5].map((d, k) => new THREE.CatmullRomCurve3(route.map(([x, z], n) => V(x + d + Math.sin(n * 1.7 + k) * 0.5, FLOOR + 0.17, z + d * 0.6 + Math.cos(n * 2.1 + k) * 0.4)), false, 'centripetal'));
  [C.sun, C.alarm, C.sun].forEach((c, k) => put(scene, new THREE.TubeGeometry(curves[k], 420, 0.17, 7), lam(c), [0, 0, 0], null, null, false));
  const pts = curves.map((c) => c.getSpacedPoints(900)), n = 54, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 12, 8), new THREE.MeshBasicMaterial({ color: '#fffbe6' }), n); dots.frustumCulled = false; scene.add(dots);
  return (t) => { for (let k = 0; k < n; k++) { const f = ((k / n) + t * 0.012) % 1 * 899, a = pts[k % 3], b = Math.floor(f); o.position.lerpVectors(a[b], a[b + 1], f - b); o.scale.setScalar(1); o.updateMatrix(); dots.setMatrixAt(k, o.matrix); } dots.instanceMatrix.needsUpdate = true; };
}
