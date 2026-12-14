// Blockout of the stock F1 GoKart from the approved dimensions in docs/KART-DESIGN.md.
// Units: metres. Kart faces +z. Rear axle at z=0, front axle at z=2.65.
import * as T from 'three';
const W = 1536, H = 1024;
const r = new T.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
r.toneMapping = T.ACESFilmicToneMapping; r.outputColorSpace = T.SRGBColorSpace;
document.body.appendChild(r.domElement);
const scene = new T.Scene(); scene.background = new T.Color('#405363');
scene.add(new T.HemisphereLight('#dfe8ff', '#2a3440', 1.4));
const sun = new T.DirectionalLight('#ffffff', 2.2); sun.position.set(3, 8, 5); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -4, right: 4, top: 4, bottom: -4}); scene.add(sun);
const rim = new T.DirectionalLight('#9fc7ff', 0.8); rim.position.set(-4, 3, -5); scene.add(rim);
const ground = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({opacity: .35}));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

const mat = (c, o = {}) => new T.MeshStandardMaterial({color: c, roughness: .35, metalness: .1, ...o});
const M = {teal: mat('#1f8f8c'), orange: mat('#ee7d2c'), carbon: mat("#1b1e22", {roughness: .85}),
  tire: mat('#151618', {roughness: .9}), rim: mat('#c9ccd1', {metalness: .8, roughness: .25}),
  seat: mat('#26292e', {roughness: .8}), steel: mat('#9aa0a8', {metalness: .9, roughness: .3}),
  red: mat('#ff2a2a', {emissive: '#ff1010', emissiveIntensity: 1.5}), dummy: mat('#cfcfcf', {roughness: .6})};
const kart = new T.Group(); scene.add(kart);
function add(geo, m, x = 0, y = 0, z = 0) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; kart.add(o); return o; }

// Lofted body: rounded cross-sections (superellipse) at stations along z.
function loft(st, n = 28, p = 3) {
  const pos = [], idx = [];
  st.forEach(([z, hw, y0, y1, cx = 0]) => {
    const cy = (y0 + y1) / 2, hh = (y1 - y0) / 2;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      pos.push(cx + hw * Math.sign(c) * Math.abs(c) ** (2 / p), cy + hh * Math.sign(s) * Math.abs(s) ** (2 / p), z); }
  });
  for (let k = 0; k < st.length - 1; k++) for (let i = 0; i < n; i++) {
    const a = k * n + i, b = k * n + (i + 1) % n, c = a + n, d = b + n; idx.push(a, c, b, b, c, d); }
  // end caps
  const capS = pos.length / 3; pos.push(st[0][4] || 0, (st[0][2] + st[0][3]) / 2, st[0][0]);
  const capE = capS + 1; const L = st.at(-1); pos.push(L[4] || 0, (L[2] + L[3]) / 2, L[0]);
  for (let i = 0; i < n; i++) { idx.push(capS, i, (i + 1) % n); const o = (st.length - 1) * n; idx.push(capE, o + (i + 1) % n, o + i); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Main tub and nose (z, half width, bottom, top)
add(loft([[-0.62, .10, .14, .30], [-0.30, .17, .11, .44], [0.20, .24, .09, .56], [0.70, .30, .09, .58],
  [1.00, .30, .09, .44], [1.60, .28, .09, .44], [1.85, .25, .10, .45], [2.30, .17, .11, .40],
  [2.80, .11, .12, .32], [3.30, .07, .13, .23], [3.56, .04, .14, .18]]), M.teal);
// Cockpit opening (dark recess) z 0.75-1.79
add(new T.CapsuleGeometry(.19, .62, 8, 16).rotateX(Math.PI / 2).scale(1, .12, 1), M.carbon, 0, .445, 1.27);
// Side pods, one per side, mirrored
for (const s of [-1, 1]) add(loft([[-0.15, .06, .12, .22, s * .30], [0.15, .12, .10, .36, s * .38], [0.80, .14, .09, .40, s * .44],
  [1.25, .12, .09, .38, s * .42], [1.45, .05, .14, .30, s * .38]]), M.teal);
// Floor plank
add(new T.BoxGeometry(1.00, .025, 3.10), M.carbon, 0, .085, 1.10);
// Seat back and headrest, steering wheel (centre 460 mm high at z 1.435)
add(new T.BoxGeometry(.36, .30, .06).rotateX(-.35), M.seat, 0, .45, .80);
add(new T.TorusGeometry(.13, .018, 10, 32).rotateX(-.25), M.carbon, 0, .46, 1.435);
add(new T.CylinderGeometry(.02, .02, .25).rotateX(Math.PI / 2 - .4), M.steel, 0, .43, 1.56);
// Roll hoop to 1,170 mm, behind the head
{ const c = new T.CatmullRomCurve3([new T.Vector3(-.20, .50, .70), new T.Vector3(-.16, 1.05, .70), new T.Vector3(0, 1.17, .70),
  new T.Vector3(.16, 1.05, .70), new T.Vector3(.20, .50, .70)]); add(new T.TubeGeometry(c, 48, .035, 12), M.carbon); }
// Engine cover fin
add(new T.BoxGeometry(.02, .16, .55), M.teal, 0, .56, .05);
// Front wing: two elements, 1,500 mm wide, endplates both sides, under the nose
add(new T.BoxGeometry(1.44, .025, .34), M.orange, 0, .07, 3.40);
add(new T.BoxGeometry(1.40, .02, .16).rotateX(-.35), M.orange, 0, .13, 3.30);
for (const s of [-1, 1]) add(new T.BoxGeometry(.02, .17, .42), M.orange, s * .74, .12, 3.38);
for (const s of [-1, 1]) add(new T.BoxGeometry(.02, .08, .14), M.carbon, s * .06, .15, 3.42); // nose pylons
// Rear wing: top at 780 mm, two elements, endplates, two pylons
add(new T.BoxGeometry(1.10, .03, .26), M.orange, 0, .70, -0.58);
add(new T.BoxGeometry(1.10, .02, .14).rotateX(.5), M.orange, 0, .77, -0.70);
for (const s of [-1, 1]) add(new T.BoxGeometry(.02, .30, .38), M.orange, s * .56, .64, -0.60);
for (const s of [-1, 1]) add(new T.BoxGeometry(.03, .40, .05).rotateX(.3), M.carbon, s * .12, .48, -0.50);
// Diffuser (four strakes, symmetric), single centre exhaust, single centre rain light
add(new T.BoxGeometry(.90, .02, .32).rotateX(-.25), M.carbon, 0, .12, -0.60);
for (const x of [-.33, -.11, .11, .33]) add(new T.BoxGeometry(.015, .10, .30).rotateX(-.25), M.carbon, x, .14, -0.60);
add(new T.CylinderGeometry(.045, .045, .18, 20).rotateX(Math.PI / 2), M.steel, 0, .27, -0.66);
add(new T.BoxGeometry(.14, .05, .02), M.red, 0, .36, -0.72);
// Wheels: front Ø565 × 225 at track 1,200; rear Ø570 × 300 at track 1,150. Six-spoke rims.
function wheel(x, z, d, w) {
  const g = new T.Group(); g.position.set(x, d / 2, z); kart.add(g);
  const t = new T.Mesh(new T.CylinderGeometry(d / 2, d / 2, w, 48).rotateZ(Math.PI / 2), M.tire); t.castShadow = true; g.add(t);
  const side = Math.sign(x);
  const rimR = d / 2 * .62, face = side * (w / 2 + .002);
  const disk = new T.Mesh(new T.CylinderGeometry(rimR, rimR, .01, 40).rotateZ(Math.PI / 2), M.carbon); disk.position.x = face; g.add(disk);
  const lip = new T.Mesh(new T.TorusGeometry(rimR, .012, 8, 40).rotateY(Math.PI / 2), M.rim); lip.position.x = face + side * .006; g.add(lip);
  for (let i = 0; i < 6; i++) { const sp = new T.Mesh(new T.BoxGeometry(.012, rimR * 2 * .95, .03), M.rim);
    sp.rotation.x = i * Math.PI / 6; sp.position.x = face + side * .008; g.add(sp); }
  const hub = new T.Mesh(new T.CylinderGeometry(.04, .04, .02, 20).rotateZ(Math.PI / 2), M.rim); hub.position.x = face + side * .012; g.add(hub);
}
for (const s of [-1, 1]) { wheel(s * .60, 2.65, .565, .225); wheel(s * .575, 0, .570, .300); }
// Suspension: upper and lower arms, two per corner, symmetric
function arm(a, b) { const v = new T.Vector3().subVectors(b, a), m = new T.Mesh(new T.CylinderGeometry(.012, .012, v.length(), 8), M.carbon);
  m.position.copy(a).addScaledVector(v, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); m.castShadow = true; kart.add(m); }
for (const s of [-1, 1]) {
  for (const [z, x, y] of [[2.65, .49, .30], [2.65, .49, .20], [0, .43, .32], [0, .43, .20]]) {
    arm(new T.Vector3(s * .12, y + .02, z + .12), new T.Vector3(s * x, y, z)); arm(new T.Vector3(s * .12, y + .02, z - .12), new T.Vector3(s * x, y, z)); }
}
// Grey mannequin, 1,894 mm tall, placed per view beside the kart
const man = new T.Group(); scene.add(man);
const part = (g, x, y, z) => { const o = new T.Mesh(g, M.dummy); o.position.set(x, y, z); o.castShadow = true; man.add(o); };
part(new T.SphereGeometry(.12, 24, 16), 0, 1.76, 0);
part(new T.CylinderGeometry(.045, .05, .08), 0, 1.62, 0);
part(new T.CapsuleGeometry(.16, .42, 8, 16).scale(1, 1, .65), 0, 1.30, 0);
for (const s of [-1, 1]) { part(new T.CapsuleGeometry(.06, .70, 8, 12), s * .24, 1.17, 0);
  part(new T.CapsuleGeometry(.075, .78, 8, 12), s * .10, .46, 0); }
part(new T.CapsuleGeometry(.15, .08, 8, 16).scale(1.05, 1, .7), 0, .92, 0);

const views = {
  front:  {cam: 'ortho', pos: [-.45, .65, 12], look: [-.45, .65, 0], man: [-1.55, 0, 2.6], span: 4.4},
  side:   {cam: 'ortho', pos: [-14, .65, 1.2], look: [-13, .65, 1.2], man: [0, 0, -1.65], span: 6.9},
  back:   {cam: 'ortho', pos: [.45, .65, -12], look: [.45, .65, 0], man: [1.55, 0, 0], span: 4.4},
  angled: {cam: 'persp', pos: [4.6, 2.4, 6.4], look: [0, .45, 1.45], man: [-1.6, 0, 1.0]},
};
const h0 = v => v.span / (W / H);
window.render = (name) => {
  const v = views[name]; man.position.set(...v.man);
  let c; const asp = W / H;
  if (v.cam === 'ortho') { const h = v.span / asp; c = new T.OrthographicCamera(-v.span / 2, v.span / 2, h - 1.0, -1.0 + 0.65 - 0.65 - 0.0 - 0.35 + 0.35 - 0.35, .1, 100); }
  else c = new T.PerspectiveCamera(32, asp, .1, 100);
  c.position.set(...v.pos); c.lookAt(...v.look); if (v.cam === 'ortho') { c.position.y = 0; c.lookAt(v.look[0], 0, v.look[2]); c.top = 1.0 + h0(v) / 2; c.bottom = 1.0 - h0(v) / 2; c.updateProjectionMatrix(); }
  man.lookAt(c.position.x, 0, c.position.z);
  r.render(scene, c); return r.domElement.toDataURL('image/png');
};
window.ready = true;
