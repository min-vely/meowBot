// A rigged side-view cat (Korean shorthair; its colours come from ../characters.js),
// drawn in a loose hand-drawn cartoon style: wobbly dark outlines, flat fills, dot eyes.
// Every pose is a flat object of numbers, so any two poses can be blended smoothly.
// Coordinates: viewBox 0 0 200 170, cat faces right (+x), ground at y = 158.

(() => {
// Characters live in ../characters.js. C = colours, CH = proportions and style, TIP = tooltip colours.
const { CHARACTERS, DEFAULT_CHARACTER } = window.Characters;
const C = {}, TIP = {};
let CH, OL; // OL: outline width (viewBox units)
// shape: proportions to use instead of the cat's own, while it changes into another one
function setChar(name, shape) {
  const ch = CHARACTERS[name] || CHARACTERS[DEFAULT_CHARACTER];
  const c = ch.colors;
  CH = shape ? { ...ch.look, ...shape } : ch.look;
  OL = CH.ol;
  // 'none' paints nothing in SVG, so a missing patch or stripe just leaves the fur showing
  Object.assign(C, c, { stripe: c.stripe || 'none', shade: c.shade || null, faceStripe: c.faceStripe || c.stripe || 'none', spot: c.spot || null, spot2: c.spot2 || null, tip: c.tip || 'none', belly: c.belly || 'none', blaze: c.blaze || 'none',
    eyeLine: c.eyeLine || null, eyeWhite: c.eyeWhite || '#fff', eyeWhite2: c.eyeWhite2 || c.eyeWhite || '#fff', hair: c.hair || c.ink, hairLine: c.hairLine || c.ink, point: c.point || c.fur, ear: c.ear || null, tail: c.tail || c.fur, hindleg: c.hindleg || c.fur, foreleg: c.foreleg || c.fur, paw: c.paw || c.fur });
  Object.assign(TIP, { base: c.belly || c.fur, patch: c.belly ? c.fur : 'none', stripe: C.stripe, faceStripe: C.faceStripe, spot: C.spot, spot2: C.spot2, ear: C.ear, tail: c.tail || null, fluffy: !!CH.fluffy, longHair: CH.longHair || 0, fold: !!CH.fold, smallEar: !!CH.smallEar, tailTip: null, hair: C.hair, hairLine: C.hairLine, markings: CH.markings, earIn: c.earIn, ink: c.ink, text: '#2a2421',
    solid: !c.belly, lineW: Math.min(4, OL), crayon: !!CH.crayon }, ch.tip);
}
setChar(DEFAULT_CHARACTER);

// Base poses. fn/ff = front near/far paw, bn/bf = back near/far paw.
const POSES = {
  stand: { tailFront: 0, tailTurn: 0, legS: 1, hx: 78, hy: 122, hr: 29, cx: 122, cy: 121, cr: 28, headX: 149, headY: 91, headRot: 0, headS: 1,
    fnx: 132, fny: 158, ffx: 121, ffy: 158, bnx: 82, bny: 158, bfx: 71, bfy: 158, haunch: 0.85, tailA: 45, tailC: 8 },
  sit: { tailFront: 0, tailTurn: 0, legS: 1, hx: 90, hy: 128, hr: 31, cx: 110, cy: 112, cr: 28, headX: 114, headY: 74, headRot: 0, headS: 1,
    fnx: 124, fny: 158, ffx: 112, ffy: 158, bnx: 108, bny: 158, bfx: 98, bfy: 158, haunch: 1, tailA: -70, tailC: -13 },
  loaf: { tailFront: 0, tailTurn: 0, legS: 1, hx: 82, hy: 132, hr: 27, cx: 122, cy: 132, cr: 27, headX: 148, headY: 106, headRot: 0, headS: 0.96,
    fnx: 140, fny: 157, ffx: 133, ffy: 157, bnx: 96, bny: 157, bfx: 88, bfy: 157, haunch: 0.9, tailA: -95, tailC: -11 },
  curl: { tailFront: 1, legS: 1, hx: 86, hy: 133, hr: 28, cx: 118, cy: 135, cr: 26, headX: 142, headY: 127, headRot: 10, headS: 0.92,
    fnx: 137, fny: 157, ffx: 130, ffy: 157, bnx: 98, bny: 157, bfx: 92, bfy: 157, haunch: 0.9, tailA: -62, tailC: -1, tailTurn: -116 },
  stretch: { tailFront: 0, tailTurn: 0, legS: 1, hx: 74, hy: 110, hr: 26, cx: 122, cy: 132, cr: 24, headX: 150, headY: 122, headRot: -8, headS: 0.92,
    fnx: 166, fny: 158, ffx: 158, ffy: 158, bnx: 76, bny: 158, bfx: 66, bfy: 158, haunch: 0.8, tailA: 70, tailC: 4 },
  crouch: { tailFront: 0, tailTurn: 0, legS: 1, hx: 80, hy: 128, hr: 28, cx: 122, cy: 128, cr: 27, headX: 148, headY: 98, headRot: 0, headS: 0.98,
    fnx: 134, fny: 158, ffx: 124, ffy: 158, bnx: 86, bny: 158, bfx: 76, bfy: 158, haunch: 0.9, tailA: 0, tailC: -4 },
  beg: { tailFront: 0, tailTurn: 0, legS: 1, hx: 94, hy: 132, hr: 30, cx: 102, cy: 104, cr: 25, headX: 106, headY: 66, headRot: 0, headS: 1,
    fnx: 126, fny: 98, ffx: 116, ffy: 92, bnx: 112, bny: 158, bfx: 102, bfy: 158, haunch: 1, tailA: -70, tailC: -9 },
  // low in front, rump up, eyeing the hole
  pounce: { tailFront: 0, tailTurn: 0, legS: 1, hx: 80, hy: 122, hr: 28, cx: 120, cy: 132, cr: 26, headX: 146, headY: 112, headRot: 8, headS: 0.98,
    fnx: 138, fny: 158, ffx: 130, ffy: 158, bnx: 84, bny: 158, bfx: 74, bfy: 158, haunch: 0.9, tailA: 30, tailC: 8 },
  // stretched out in the air: front paws together ahead of the head, hind paws together behind (spin turns it nose-down)
  dive: { tailFront: 0, tailTurn: 0, legS: 1, hx: 78, hy: 112, hr: 25, cx: 117, cy: 112, cr: 23, headX: 131, headY: 99, headRot: 0, headS: 0.96,
    fnx: 164, fny: 126, ffx: 161, ffy: 121, bnx: 47, bny: 123, bfx: 45, bfy: 118, haunch: 0.5, tailA: 10, tailC: 2 },
};
// beans: 0..1, front paws turned so the pink pads on the sole show. Every pose resets it, so it never sticks.
for (const p of Object.values(POSES)) p.beans = 0;
const FACE = { eye: 1, happy: 0, mouth: 0, tongue: 0, ear: 0, pupil: 0.6, puff: 0, earOut: 0 };
const EXTRA = { dir: 1, gait: 0, tailSway: 1, breath: 1, tailFront: 0, tailTurn: 0,
  // whole-body motion: lift = vertical offset (+ down), shift = forward offset, spin = degrees nose-down
  lift: 0, shift: 0, spin: 0,
  hole: 0, sink: 0 }; // hole: 0..1 how far the floor hole is open, sink: 1 = the cat is going into it
// ---------- helpers ----------
const f = (n) => Math.round(n * 10) / 10;
const lerp = (a, b, t) => a + (b - a) * t;

// Stroke-based limb: a dark wider stroke under a fill stroke reads as an outlined tube.
function tube(d, w, col) {
  return `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${w + OL * 2}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// Blotches for spotted cats: lumpy closed outlines, never a clean circle or oval. Each shape is a ring of
// radii, so the same spot looks the same in every frame.
const LUMPS = [
  [1.1, 0.78, 1.02, 1.25, 0.82, 0.95, 0.7, 1.2, 0.92],
  [0.8, 1.22, 0.9, 0.72, 1.12, 1.28, 0.8, 0.98, 0.68],
  [1.25, 0.95, 0.68, 1.05, 0.88, 1.2, 1.02, 0.7, 0.9],
  [1.05, 0.95, 1, 1, 1, 1, 1.05, 1.1, 1.12, 0.95, 0.82, 0.88], // saddle
  [1.08, 1.2, 0.98, 0.5, 0.5, 0.95, 1.12, 1.16, 1.1, 1.0, 0.9, 0.95], // bean, dented on top
  [1, 1.04, 1, 0.97, 1, 1.03, 0.98, 1], // nearly round
];
// Where the blotches go (look.markings).
// body: [along the spine (0 hip, 1 chest), across it (1 back, -1 belly), length, height, shape]
// patchFace: mottled face   ear: right ear and the fur below it   split: above the ㅅ, left half in spot and right half in spot2   muzzle: spot on the left pad   cheek: blotch over the right one
// tail: [segment 0..8, sideways offset, length, width, shape]   legs: size of the ones on the legs   tailBand: [from, to], all the way round
const MARKINGS = {
  scattered: { body: [[0.42, 0.72, 0.52, 0.4, 0], [-0.22, -0.2, 0.36, 0.42, 1]], tail: [5.6, -0.15, 1.1, 0.62, 1], legs: 1 },
  // larger blotches that run into each other (rump, back, side), with some of the blotches in the second colour (spot2, the 1 at the end)
  calico: { body: [[-0.06, 0.14, 0.7, 0.74, 1, 1], [0.43, 0.52, 0.8, 0.66, 0], [0.74, -0.42, 0.54, 0.5, 2, 1]], tail: [5.5, -0.1, 1.5, 0.9, 1, 1], legs: 1.4,
    split: true, cheek: true },
  // black all over with large patches in spot that run into each other; no white anywhere
  tortie: { body: [[0.34, 0.7, 0.9, 0.44, 2], [-0.3, 0.0, 0.44, 0.72, 1], [0.36, -0.72, 0.62, 0.34, 0], [0.74, -0.2, 0.36, 0.62, 1], [1.25, -0.7, 0.32, 0.42, 0]],
    tail: [2.4, 0.2, 1.1, 0.6, 0], tail2: [5.6, -0.1, 1.4, 0.75, 1], legs: 1.5, patchFace: true, cheek: true },
  rosettes: { body: [], rosettes: true }, // see ROSETTES
  // saddle over the rump, a bean on the side, a half circle at the belly, one black ear, a band on the outer
  // half of the tail (kept off the root, or it runs into the saddle when the cat is curled up)
  cow: { body: [[0.02, 0.72, 1.0, 0.72, 3], [0.5, -0.24, 0.56, 0.38, 4], [0.82, -1.02, 0.3, 0.34, 5]], tailBand: [4.6, 6.2], ear: true, muzzle: true },
};
// Leopard rosettes: [along the body -1..1 (rump to chest), across it (1 back, -1 belly), size, shape, turn]. They
// are spread over the length of the whole body, so they keep apart when it is short (sitting).
const ROSETTES = [
  [-0.62, 0.62, 1, 0, 0.4], [-0.27, 0.74, 1.05, 1, 2], [0.1, 0.7, 1, 2, 3.5], [0.46, 0.72, 0.95, 0, 5],
  [-0.84, 0.12, 0.95, 2, 1], [-0.46, 0.16, 1.15, 1, 4.2], [-0.08, 0.2, 1.1, 0, 0.8], [0.3, 0.2, 1.1, 2, 2.6], [0.68, 0.24, 0.95, 1, 5.5],
  [-0.66, -0.36, 1, 0, 3], [-0.27, -0.32, 1.05, 2, 5.2], [0.11, -0.3, 1, 1, 1.5], [0.5, -0.28, 1, 0, 4], [0.84, -0.2, 0.8, 2, 0.5],
  [-0.42, -0.78, 0.8, 1, 2.2], [-0.06, -0.78, 0.8, 0, 4.6], [0.32, -0.76, 0.8, 2, 1.2], [0.66, -0.68, 0.75, 1, 3.3],
];
// The brown middle sits off-centre and breaks through the ring on one side.
function rosette(x, y, r, shape, turn) {
  const at = (o) => (dx, dy) => [x + Math.cos(turn) * (dx + o) - Math.sin(turn) * dy, y + Math.sin(turn) * (dx + o) + Math.cos(turn) * dy];
  return blotch(shape, r, r * 0.86, at(0), C.spot) + blotch(shape + 1, r * 0.55, r * 0.45, at(r * 0.3), C.spot2);
}
function rosettes(s) {
  const dx = s.cx - s.hx, dy = s.cy - s.hy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = uy, ny = -ux, r = (s.hr + s.cr) / 2;
  return ROSETTES.map(([a, n, size, shape, turn]) => {
    const along = a * (d / 2 + r), across = n * r;
    return rosette((s.hx + s.cx) / 2 + ux * along + nx * across, (s.hy + s.cy) / 2 + uy * along + ny * across, size * r * 0.21, shape, turn + Math.atan2(dy, dx));
  }).join('');
}
// Ticking: short strokes of hair, two for each place a rosette would have, lying towards the tail.
function ticking(s) {
  const dx = s.cx - s.hx, dy = s.cy - s.hy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = uy, ny = -ux, r = (s.hr + s.cr) / 2;
  return `<path d="${ROSETTES.flatMap(([a, n]) => [[a, n], [a + 0.17, n - 0.24]]).map(([a, n]) => {
    const along = a * (d / 2 + r), across = n * r;
    return `M${f((s.hx + s.cx) / 2 + ux * along + nx * across)} ${f((s.hy + s.cy) / 2 + uy * along + ny * across)} l${f(-ux * 3.2 - nx * 1.3)} ${f(-uy * 3.2 - ny * 1.3)}`;
  }).join(' ')}" fill="none" stroke="${C.hairLine}" stroke-width="1.5" stroke-linecap="round"/>`;
}
// Classic tabby: a thick open swirl on the side, with curves on the rump and the shoulder. Coordinates as for the rosettes.
const SWIRL = [
  'M-0.2,0.02 C-0.1,0.1 0,-0.04 -0.06,-0.18 C-0.16,-0.4 -0.5,-0.32 -0.52,0.04 C-0.53,0.46 -0.2,0.62 0.04,0.5 C0.3,0.36 0.3,-0.16 0.16,-0.56',
  'M-0.9,0.36 C-0.78,0.1 -0.84,-0.3 -0.62,-0.62',
  'M0.42,0.98 C0.6,0.6 0.46,0 0.52,-0.4',
  'M0.8,0.6 C0.86,0.3 0.76,0 0.82,-0.3',
].join(' ');
// Darker back: everything above a ragged edge, like hair lying over the lighter side. Coordinates as for the rosettes.
function shade(s) {
  const dx = s.cx - s.hx, dy = s.cy - s.hy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = uy, ny = -ux, r = (s.hr + s.cr) / 2;
  const at = (a, n) => `${f((s.hx + s.cx) / 2 + ux * a * (d / 2 + r) + nx * n * r)} ${f((s.hy + s.cy) / 2 + uy * a * (d / 2 + r) + ny * n * r)}`;
  let p = `M${at(1.2, 1.4)} L${at(1.2, 0.5)}`;
  for (let i = 0, a = 1.2; a > -1.2; i++, a -= 0.1) p += ` L${at(a, 0.5 + 0.06 * Math.sin(i * 1.7))} L${at(a - 0.09, 0.36 + 0.05 * Math.sin(i * 2.3))}`;
  return `<path d="${p} L${at(-1.2, 1.4)} Z" fill="${C.shade}"/>`;
}
function swirl(s) {
  const dx = s.cx - s.hx, dy = s.cy - s.hy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = uy, ny = -ux, r = (s.hr + s.cr) / 2;
  const at = (_, a, n) => `${f((s.hx + s.cx) / 2 + ux * a * (d / 2 + r) + nx * n * r)} ${f((s.hy + s.cy) / 2 + uy * a * (d / 2 + r) + ny * n * r)}`;
  return `<path d="${SWIRL.replace(/(-?[\d.]+),(-?[\d.]+)/g, at)}" fill="none" stroke="${C.stripe}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
}
// place(x, y) turns the spot's own coordinates into drawing coordinates
function blotch(shape, rx, ry, place, col) {
  const ring = LUMPS[shape % LUMPS.length], n = ring.length, pts = [];
  for (let i = 0; i < n * 4; i++) {
    const k = Math.floor(i / 4), q = (i % 4) / 4, m = q * q * (3 - 2 * q);
    const rad = lerp(ring[k], ring[(k + 1) % n], m), a = (i / (n * 4)) * Math.PI * 2;
    pts.push(place(Math.cos(a) * rad * rx, Math.sin(a) * rad * ry));
  }
  return `<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} Z" fill="${col}" stroke="none"/>`;
}
// A blotch on a leg or the tail: `at(d)` gives [x, y, normalX, normalY] along the limb; cut off at its edges.
function limbBlotch(shape, at, w, d0, v0, len, wide, col) {
  return blotch(shape, len, wide, (d, v) => {
    const [x, y, nx, ny] = at(d0 + d), c = Math.max(-w / 2, Math.min(w / 2, v0 + v));
    return [x + nx * c, y + ny * c];
  }, col);
}

// A soft stubby leg ending in a little bean paw.
const BEAN = '#f9b4c0';
function leg(root, paw, bend, w, col, pawCol, beans = 0, spot = null) {
  const [rx, ry] = root, [px, py] = paw;
  const mx = (rx + px) / 2 - bend * 3, my = (ry + py) / 2;
  const d = `M${f(rx)} ${f(ry)} Q${f(mx)} ${f(my)} ${f(px)} ${f(py - 3)}`;
  // showing the sole: the paw gets rounder, with one big pad and three toe pads pointing away from the leg
  const rx0 = lerp(w / 2 + 2.2, 9.6, beans), ry0 = lerp(w / 2 - 0.6, 9.6, beans);
  const ang = (Math.atan2(py - ry, px - rx) * 180) / Math.PI + 90;
  const pads = beans < 0.05 ? '' : `<g transform="translate(${f(px + 1.5)} ${f(py - 3.2)}) rotate(${f(ang)}) scale(${f(beans * 100) / 100})" fill="${BEAN}">
      <circle cx="0" cy="2.6" r="3.5"/><circle cx="-4.7" cy="-2.2" r="1.9"/><circle cx="0" cy="-4.6" r="1.9"/><circle cx="4.7" cy="-2.2" r="1.9"/></g>`;
  // tabby bands across the lower half of the leg
  const bands = !CH.fullStripes ? '' : [0.5, 0.72].map((u) => {
    const at = (a, m, b) => (1 - u) ** 2 * a + 2 * u * (1 - u) * m + u * u * b;
    const x = at(rx, mx, px), y = at(ry, my, py - 3);
    const dx = (1 - u) * (mx - rx) + u * (px - mx), dy = (1 - u) * (my - ry) + u * (py - 3 - my), l = Math.hypot(dx, dy) || 1;
    const nx = (-dy / l) * w * 0.5, ny = (dx / l) * w * 0.5;
    return `<path d="M${f(x + nx)} ${f(y + ny)} L${f(x - nx * 0.2)} ${f(y - ny * 0.2)}" stroke="${C.stripe}" stroke-width="${f(CH.stripeW * 0.8)}" stroke-linecap="round"/>`;
  }).join('');
  let spots = '';
  const dots = C.spot && MARKINGS[CH.markings].rosettes;
  if (C.spot && spot && (dots || MARKINGS[CH.markings].legs)) {
    const at = (u) => {
      const q = (a, m, b) => (1 - u) ** 2 * a + 2 * u * (1 - u) * m + u * u * b;
      const dx = (1 - u) * (mx - rx) + u * (px - mx), dy = (1 - u) * (my - ry) + u * (py - 3 - my), l = Math.hypot(dx, dy) || 1;
      return [q(rx, mx, px), q(ry, my, py - 3), -dy / l, dx / l];
    };
    const L = Math.hypot(px - rx, py - ry) || 1;
    if (dots) spots = [[0.2, -0.22], [0.42, 0.25], [0.64, -0.2]].map(([u, v], i) => limbBlotch(i, at, w, u, v * w, 2.6 / L, w * 0.24, C.spot)).join('');
    const size = MARKINGS[CH.markings].legs;
    if (!dots) spots = limbBlotch(spot.shape, at, w, spot.u, spot.v * w, Math.min(0.22, 5.5 / L) * size, w * 0.5 * size, C.spot);
  }
  return tube(d, w, col) + bands + spots +
    `<ellipse cx="${f(px + 1.5)}" cy="${f(py - 3.2)}" rx="${f(rx0)}" ry="${f(ry0)}" fill="${pawCol}" stroke="${C.ink}" stroke-width="${OL}"/>` + pads;
}

// Long-haired tail: slim at the root, a full plume further out, with soft tufts along the edge.
const PLUME = [0.8, 1, 1.25, 1.45, 1.6, 1.7, 1.7, 1.6, 1.35];
function plume(pts, puff) {
  const N = pts.length - 1, left = [], right = [], SUB = 6, k1 = 1 + 0.28 * (CH.longHair || 0), k2 = 1 + 0.9 * (CH.longHair || 0); // fuller, longer locks
  for (let i = 0; i <= N * SUB; i++) {
    const u = i / SUB, k = Math.min(N - 1, Math.floor(u)), q = u - k;
    // normal averaged over the neighbouring segments, so bends stay round
    const a = pts[Math.max(0, k - (q < 0.5 ? 1 : 0))], b = pts[Math.min(N, k + (q < 0.5 ? 1 : 2))];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    const x = lerp(pts[k][0], pts[k + 1][0], q), y = lerp(pts[k][1], pts[k + 1][1], q);
    const tuft = Math.abs(Math.sin(u * 1.75)) * (1.5 + 3.5 * puff) * k2 * Math.min(1, u / 2); // soft locks of hair
    const w = (5.6 + 4 * puff) * lerp(1, k1, Math.min(1, u / 3)) * lerp(PLUME[k], PLUME[k + 1], q) + tuft;
    left.push([x + nx * w, y + ny * w]);
    right.push([x - nx * w, y - ny * w]);
  }
  const [ex, ey] = pts[N], [px, py] = pts[N - 1], l = Math.hypot(ex - px, ey - py) || 1;
  const fx = (ex - px) / l, fy = (ey - py) / l, w = (5.6 + 4 * puff) * k1 * PLUME[N] + 0.8, cap = [];
  for (let i = 1; i < 16; i++) { // round end with three locks
    const a = (Math.PI * i) / 16, q = w * (1 + 0.16 * Math.abs(Math.sin(a * 3)));
    cap.push([ex - fy * Math.cos(a) * q + fx * Math.sin(a) * q * 1.1, ey + fx * Math.cos(a) * q + fy * Math.sin(a) * q * 1.1]);
  }
  const poly = [...left, ...cap, ...right.reverse()].map((p) => `${f(p[0])},${f(p[1])}`).join(' ');
  const hair = [[4.2, 3], [5.9, -3], [7.1, 2]].map(([u, o]) => {
    const k = Math.floor(u), [ax, ay] = pts[k], [bx, by] = pts[k + 1], m = Math.hypot(bx - ax, by - ay) || 1;
    const x = lerp(ax, bx, u - k) - ((by - ay) / m) * o, y = lerp(ay, by, u - k) + ((bx - ax) / m) * o;
    return `M${f(x)} ${f(y)} l${f(((bx - ax) / m) * 5)} ${f(((by - ay) / m) * 5)}`;
  }).join(' ');
  return `<polygon points="${poly}" fill="${C.ink}" stroke="${C.ink}" stroke-width="${f(OL * 2)}" stroke-linejoin="round"/><polygon points="${poly}" fill="${C.point}"/>${CH.longHair ? `<path d="M${pts.slice(2).map((p) => p.map(f).join(' ')).join(' L')}" fill="none" stroke="${C.point}" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/>` : '' /* no gap inside a tight bend */}
    <path d="${hair}" fill="none" stroke="${C.hair}" stroke-width="1.8" stroke-linecap="round"/>`;
}

function tail(s, t) {
  const bx = s.hx - s.hr * 0.85, by = s.hy - s.hr * 0.15;
  const N = 8, L = 6.8 * (CH.tailL || 1);
  let x = bx, y = by;
  const pts = [[x, y]];
  for (let k = 0; k < N; k++) {
    const sway = s.tailSway * 7 * Math.sin(t * 1.6 - k * 0.55) * (k / N);
    // tailTurn: an extra bend concentrated around segments 1..4, giving an L-shaped (ㄴ) curve
    const u = Math.min(1, Math.max(0, (k - 1) / 3)), bendIn = u * u * (3 - 2 * u);
    const th = ((s.tailA + k * s.tailC + (s.tailTurn || 0) * bendIn + sway) * Math.PI) / 180;
    x += -Math.cos(th) * L; y += -Math.sin(th) * L;
    pts.push([x, y]);
  }
  const d = 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L');
  const puff = s.puff || 0;
  if (CH.fluffy) return plume(pts, puff);
  const tw = 10 * (CH.tailW || 1) + 9 * puff;
  let out = '', puffed = null;
  if (puff > 0.05) {
    // puffed: the tail outline itself becomes spiky, like a star-edged bottle brush
    const left = [], right = [];
    const SUB = 3;
    let idx = 0;
    for (let k = 0; k < N; k++) {
      const [ax, ay] = pts[k], [bx2, by2] = pts[k + 1];
      const dx = bx2 - ax, dy = by2 - ay, l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l, ny = dx / l;
      for (let j = 0; j < SUB; j++, idx++) {
        const u = j / SUB, px = ax + dx * u, py = ay + dy * u;
        const r = tw / 2 + (idx % 2 ? 6 * puff : 0) * Math.min(1, k / 1.5);
        left.push([px + nx * r, py + ny * r]);
        right.push([px - nx * r, py - ny * r]);
      }
    }
    const [ex, ey] = pts[N], [px2, py2] = pts[N - 1];
    const ux = ex - px2, uy = ey - py2, ul = Math.hypot(ux, uy) || 1;
    // round end cap (a fluffy ball, not a pointy rocket nose)
    const fx = ux / ul, fy = uy / ul, nx0 = -fy, ny0 = fx;
    const capR = tw / 2 + 3 * puff;
    const cap = [];
    for (let i = 0; i <= 10; i++) {
      const a = (Math.PI * i) / 10; // from left side, over the front, to the right side
      cap.push([ex + nx0 * Math.cos(a) * capR + fx * Math.sin(a) * capR, ey + ny0 * Math.cos(a) * capR + fy * Math.sin(a) * capR]);
    }
    const poly = [...left, ...cap, ...right.reverse()].map((p) => `${f(p[0])},${f(p[1])}`).join(' ');
    puffed = poly;
    out += `<polygon points="${poly}" fill="${C.tail}" stroke="${C.ink}" stroke-width="${f(OL * 1.6)}" stroke-linejoin="round"/>` +
      `<polygon points="${poly}" fill="${C.tail}"/>`;
  } else {
    out += tube(d, tw, C.tail);
  }
  if (C.spot) {
    const at = (k) => {
      const i = Math.max(0, Math.min(N - 1, Math.floor(k))), [ax, ay] = pts[i], [bx2, by2] = pts[i + 1];
      const u = Math.min(1, k - i), dx = bx2 - ax, dy = by2 - ay, l = Math.hypot(dx, dy) || 1;
      return [ax + dx * u, ay + dy * u, -dy / l, dx / l];
    };
    const { tail: spot, tail2: spotB, tailBand: band } = MARKINGS[CH.markings];
    const w = puffed ? tw + 14 : tw; // puffed: reach into the spikes, cut to the spiky outline
    let spotOn;
    if (band) {
      // one stroke along the tail, joined like the tail itself, so the outside of a bend is filled too
      const on = [at(band[0]), ...pts.filter((_, k) => k > band[0] && k < band[1]), at(band[1])];
      spotOn = `<path d="M${on.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')}" fill="none" stroke="${C.spot}" stroke-width="${f(w)}" stroke-linejoin="round"/>`;
      // soft ends instead of straight cuts: one round, slightly slanted curve each
      const end = (d, slant, bulge) => {
        const edge = [];
        for (let i = 0; i <= 12; i++) {
          const v = i / 12 - 0.5, [x, y, nx, ny] = at(d + slant * v + bulge * Math.cos(Math.PI * v));
          edge.push([x + nx * v * w, y + ny * v * w]);
        }
        const [x, y, nx, ny] = at(d + (bulge < 0 ? 1 : -1) * 0.6); // reach back into the band, so no seam shows
        edge.push([x + nx * w / 2, y + ny * w / 2], [x - nx * w / 2, y - ny * w / 2]);
        return `<path d="M${edge.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} Z" fill="${C.spot}"/>`;
      };
      spotOn += end(band[0], 0.5, -0.55) + end(band[1], 0.35, 0.5);
    } else spotOn = [spot, spotB].filter(Boolean).map((q) => limbBlotch(q[4], at, w, q[0], q[1] * tw, q[2], q[3] * w, q[5] ? C.spot2 : C.spot)).join('');
    out += puffed ? `<defs><clipPath id="puffClip"><polygon points="${puffed}"/></clipPath></defs><g clip-path="url(#puffClip)">${spotOn}</g>` : spotOn;
  }
  // thin stripe rings across the tail + a dark tip
  for (let k = 2; k < N - 1; k += 2) {
    const [ax, ay] = pts[k], [bx2, by2] = pts[k + 1];
    const dx = bx2 - ax, dy = by2 - ay, l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l * 5, ny = dx / l * 5;
    out += `<path d="M${f(ax + nx)} ${f(ay + ny)} Q${f((ax + bx2) / 2)} ${f((ay + by2) / 2)} ${f(ax - nx + dx * 0.3)} ${f(ay - ny + dy * 0.3)}" fill="none" stroke="${C.stripe}" stroke-width="${CH.ringW || 2}" stroke-linecap="${CH.ringW ? 'butt' : 'round'}"/>`;
  }
  const tip = `M${f(pts[N - 1][0])} ${f(pts[N - 1][1])} L${f(pts[N][0])} ${f(pts[N][1])}`;
  if (puff <= 0.05) out += `<path d="${tip}" fill="none" stroke="${C.tip}" stroke-width="${f(tw)}" stroke-linecap="round"/>`;
  return out;
}

// Belly, chest and throat of a cat with a neck: one light area whose edge is a single smooth curve from the
// hind legs up to the chin. Drawn on the torso and again on the neck, so it runs on without a step.
function bib(s) {
  const dx = s.cx - s.hx, dy = s.cy - s.hy, d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d, nx = uy, ny = -ux; // along the spine, and "up" from it
  const from = (x, y, a, b) => [x + ux * a + nx * b, y + uy * a + ny * b];
  const p = [from(s.hx, s.hy, -s.hr * 0.5, -s.hr * 1.05), from((s.hx + s.cx) / 2, (s.hy + s.cy) / 2, 0, -(s.hr + s.cr) * 0.27),
    from(s.cx, s.cy, 0, -s.cr * 0.05), [s.headX - 2, s.headY + 12]];
  let path = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < 3; i++) { // Catmull-Rom through the four points
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(3, i + 2)];
    path += ` C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  // around the front and below, well outside the body (it gets clipped)
  for (const q of [from(...p[3], 60, -60), from(s.cx, s.cy, 90, -90), from(s.hx, s.hy, 0, -90)]) path += ` L${f(q[0])} ${f(q[1])}`;
  return `<path d="${path} Z" fill="${C.belly}"/>`;
}

// Long-haired chest: locks below the chin. Drawn twice: the outline behind the body, so it only shows
// where the locks stick out, and the fur on top.
function ruff(s, behind) {
  const cx = s.headX - 1, cy = s.headY + 8, R = 25 + 6 * (CH.longHair || 0), n = CH.longHair ? 6 : 5, from = 5, w = 170 / n;
  const at = (deg, rad) => [cx + Math.cos((deg * Math.PI) / 180) * rad, Math.min(156, cy + Math.sin((deg * Math.PI) / 180) * rad)].map(f).join(' ');
  let d = `M${at(from, R * 0.75)}`;
  for (let i = 0; i < n; i++) {
    const a = from + i * w, long = R * (0.95 + 0.2 * Math.sin((Math.PI * (i + 0.5)) / n));
    d += ` Q${at(a + w * 0.1, long)} ${at(a + w * 0.62, long * 1.06)} Q${at(a + w * 0.7, long * 0.96)} ${at(a + w, long * 0.88)}`;
  }
  d += ` L${f(cx)} ${f(cy - 8)} Z`;
  return behind ? `<path d="${d}" fill="${C.ink}" stroke="${C.ink}" stroke-width="${OL * 2}" stroke-linejoin="round"/>`
    : `<path d="${d}" fill="${C.belly === 'none' ? C.fur : C.belly}"/><path d="M${at(62, R * 0.78)} L${at(66, R * 0.98)} M${at(98, R * 0.8)} L${at(99, R * 1.02)}" stroke="${C.hairLine}" stroke-width="1.7" stroke-linecap="round"/>`;
}
// Short strokes of hair on the flank and the thigh.
function flankHair(s) {
  const dx = s.cx - s.hx, dy = s.cy - s.hy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = uy, ny = -ux, r = (s.hr + s.cr) / 2;
  return `<path d="${[[-0.15, 0.1], [-0.02, -0.25], [0.28, 0.35], [0.42, 0.02], [0.62, 0.4]].map(([t, n]) => {
    const x = s.hx + dx * t + nx * n * r, y = s.hy + dy * t + ny * n * r;
    return `M${f(x)} ${f(y)} q${f(-ux * 4 - nx * 1)} ${f(-uy * 4 - ny * 1)} ${f(-ux * 6 - nx * 5)} ${f(-uy * 6 - ny * 5)}`;
  }).join(' ')}" fill="none" stroke="${C.hairLine}" stroke-width="2" stroke-linecap="round"/>`;
}

// Very long hair: locks all round the body, short on the back and long at the belly, lying towards the tail.
function coatLocks(s) {
  const dx = s.cx - s.hx, dy = s.cy - s.hy, base = Math.atan2(dy, dx), d = Math.hypot(dx, dy), r = (s.hr + s.cr) / 2;
  const arc = (Math.PI / 2) * r, total = 2 * d + 4 * arc, n = 17, step = total / n;
  // a point `out` outside the body, u along its edge: chest, belly, rump, back
  const at = (u, out) => {
    u = ((u % total) + total) % total;
    let c, a;
    if (u < 2 * arc) { c = 1; a = -Math.PI / 2 + u / r; }
    else if (u < 2 * arc + d) { c = 1 - (u - 2 * arc) / d; a = Math.PI / 2; }
    else if (u < 4 * arc + d) { c = 0; a = Math.PI / 2 + (u - 2 * arc - d) / r; }
    else { c = (u - 4 * arc - d) / d; a = -Math.PI / 2; }
    const rad = lerp(s.hr, s.cr, c) + out;
    return [s.hx + dx * c + Math.cos(base + a) * rad, Math.min(155, s.hy + dy * c + Math.sin(base + a) * rad), Math.sin(base + a)];
  };
  const pt = (u, out) => at(u, out).slice(0, 2).map(f).join(' ');
  let p = `M${pt(0, -1)}`;
  for (let i = 0; i < n; i++) {
    const u = i * step, low = at(u + step / 2, 0)[2], long = (low > 0 ? 3.5 + 5 * low : 3.5 + 1.5 * low) * (i % 2 ? 1 : 0.8) * (0.4 + 0.6 * CH.longHair);
    // on the back (walked towards the head) the tips point the other way
    p += u > 4 * arc + d - step ? ` Q${pt(u + step * 0.1, long * 0.7)} ${pt(u + step * 0.15, long)} Q${pt(u + step * 0.6, long * 0.7)} ${pt(u + step, -1)}`
      : ` Q${pt(u + step * 0.4, long * 0.7)} ${pt(u + step * 0.85, long)} Q${pt(u + step * 0.9, long * 0.3)} ${pt(u + step, -1)}`;
  }
  return `<path d="${p} Z"/>`;
}

// Very long hair: the body (its outline and coat, torsoAll) drawn again over the top of a leg, so the leg comes out
// from under the long locks at the body's edge instead of being covered by a patch of its own. The paw goes on top again.
// Only the top `len` of the leg is covered, ending in two soft locks with an outline: a leg raised across the chest
// (clapping, grooming) keeps its own outline, and the copy of the body never reaches up over the face.
function legCover([rx, ry], [px, py], w, k, len) {
  const d = Math.hypot(px - rx, py - ry) || 1, ux = (px - rx) / d, uy = (py - ry) / d, h = w / 2 + OL * 2;
  const at = (a, v) => `${f(rx + ux * a - uy * v)} ${f(ry + uy * a + ux * v)}`;
  const e = w / 2 + OL * 0.5; // the edge of the hair ends on the outlines of the leg
  const edge = `${at(len, e)} Q${at(len + 2.5, e * 0.8)} ${at(len + 2.5, e * 0.35)} Q${at(len, e * 0.15)} ${at(len - 1, 0)} Q${at(len + 2.5, -e * 0.2)} ${at(len + 3.5, -e * 0.6)} Q${at(len + 1, -e * 0.8)} ${at(len, -e)}`;
  return `<defs><clipPath id="legCover${k}"><path d="M${at(-h - 1, h)} L${at(len, h)} L${edge} L${at(len, -h)} L${at(-h - 1, -h)} Z"/></clipPath></defs>
    <g clip-path="url(#legCover${k})" opacity="0.999"><use href="#torsoAll"/></g>
    <path d="M${edge}" fill="none" stroke="${C.ink}" stroke-width="${f(OL * 0.8)}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function torso(s) {
  const dx = s.cx - s.hx, dy = s.cy - s.hy;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d;
  const nx = uy, ny = -ux; // "up" normal
  const phi = Math.acos(Math.max(-1, Math.min(1, (s.hr - s.cr) / d)));
  const base = Math.atan2(dy, dx);
  const tp = (cx, cy, r, a) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const a1 = tp(s.hx, s.hy, s.hr, base + phi), a2 = tp(s.cx, s.cy, s.cr, base + phi);
  const b1 = tp(s.hx, s.hy, s.hr, base - phi), b2 = tp(s.cx, s.cy, s.cr, base - phi);
  const shape = `<circle cx="${f(s.hx)}" cy="${f(s.hy)}" r="${f(s.hr)}"/><circle cx="${f(s.cx)}" cy="${f(s.cy)}" r="${f(s.cr)}"/>` +
    `<polygon points="${[a1, a2, b2, b1].map((p) => `${f(p[0])},${f(p[1])}`).join(' ')}"/>` + (CH.longHair ? coatLocks(s) : '');

  // mackerel stripes: thin, slightly irregular curves spread along the back
  let stripes = '';
  const jit = [0, 1.5, -1, 2, -0.5];
  for (let i = 0; i < (CH.neck ? 4 : 5); i++) { // a fifth one would be cut off by the neck
    const t = -0.12 + i * 0.25;
    const px = lerp(s.hx, s.cx, t), py = lerp(s.hy, s.cy, t), r = lerp(s.hr, s.cr, t);
    const len = 0.55 + (i % 2) * 0.15;
    stripes += `<path d="M${f(px + nx * (r + 2) + ux * jit[i])} ${f(py + ny * (r + 2) + uy * jit[i])} Q${f(px + nx * r * 0.4 - ux * 4)} ${f(py + ny * r * 0.4 - uy * 4)} ${f(px + nx * r * (0.4 - len) - ux * 1)} ${f(py + ny * r * (0.4 - len) - uy * 1)}" fill="none" stroke="${C.stripe}" stroke-width="${CH.stripeW}" stroke-linecap="round"/>`;
  }
  // striped all over: short stripes also come up from the belly, between the ones on the back
  if (CH.fullStripes) for (let i = 0; i < 5; i++) {
    const t = 0.08 + i * 0.25;
    const px = lerp(s.hx, s.cx, t), py = lerp(s.hy, s.cy, t), r = lerp(s.hr, s.cr, t), top = 0.5 + (i % 2) * 0.12;
    stripes += `<path d="M${f(px - nx * (r + 2))} ${f(py - ny * (r + 2))} Q${f(px - nx * r * 0.8 - ux * 3)} ${f(py - ny * r * 0.8 - uy * 3)} ${f(px - nx * r * top - ux * 2)} ${f(py - ny * r * top - uy * 2)}" fill="none" stroke="${C.stripe}" stroke-width="${CH.stripeW}" stroke-linecap="round"/>`;
  }
  const mx = (s.hx + s.cx) / 2, my = (s.hy + s.cy) / 2, ar = (s.hr + s.cr) / 2;
  if (C.spot && MARKINGS[CH.markings].rosettes) stripes = rosettes(s);
  if (CH.ticked) stripes = ticking(s);
  if (CH.swirl) stripes = swirl(s);
  if (C.shade) stripes = shade(s);
  // t: along the spine (0 hip, 1 chest), n: across it (1 back, -1 belly), then size and shape
  const spots = !C.spot ? '' : MARKINGS[CH.markings].body
    .map(([t, n, w, h, shape, second]) => {
      const px = lerp(s.hx, s.cx, t) + nx * n * ar, py = lerp(s.hy, s.cy, t) + ny * n * ar;
      return blotch(shape, w * ar, h * ar, (x, y) => [px + ux * x + nx * y, py + uy * x + ny * y], second ? C.spot2 : C.spot);
    }).join('');
  const ang = (base * 180) / Math.PI;
  return `<defs><clipPath id="torsoClip">${shape}</clipPath></defs>
    <g id="torsoAll"><g fill="${C.ink}" stroke="${C.ink}" stroke-width="${OL * 2}" stroke-linejoin="round">${shape}</g>
    <g id="torsoCoat"><g fill="${C.fur}">${shape}</g>
    <g clip-path="url(#torsoClip)">
      ${stripes}${spots}${CH.fluffy ? flankHair(s) : ''}
      ${CH.neck ? bib(s) : `<ellipse cx="${f(mx - nx * ar * 0.95)}" cy="${f(my - ny * ar * 0.95)}" rx="${f(d * 0.62)}" ry="${f(ar * 0.55)}" transform="rotate(${f(ang)} ${f(mx - nx * ar * 0.95)} ${f(my - ny * ar * 0.95)})" fill="${C.belly}"/>
      <circle cx="${f(s.cx + ux * s.cr * 0.55 - nx * s.cr * 0.25)}" cy="${f(s.cy + uy * s.cr * 0.55 - ny * s.cr * 0.25)}" r="${f(s.cr * 0.82)}" fill="${C.belly}"/>`}
    </g></g></g>`;
}

// Back thigh: just a drawn contour line, like a sketch.
function haunch(s) {
  if (s.haunch < 0.05 || CH.swirl || (C.spot && MARKINGS[CH.markings].rosettes)) return '';
  const rx = s.hr * 0.7 * s.haunch, ry = s.hr * 0.78 * s.haunch;
  const x = s.hx + s.hr * 0.12, y = s.hy + s.hr * 0.12;
  const contour = CH.haunchLine === false ? '' : `<path d="M${f(x - rx * 0.9)} ${f(y + ry * 0.2)} C${f(x - rx * 1.0)} ${f(y - ry * 0.9)} ${f(x + rx * 0.7)} ${f(y - ry * 1.05)} ${f(x + rx * 0.95)} ${f(y + ry * 0.1)}" fill="none" stroke="${C.ink}" stroke-width="${OL * 0.85}" stroke-linecap="round"/>`;
  return `${contour}
    <path d="M${f(x - rx * 0.45)} ${f(y - ry * 0.45)} Q${f(x)} ${f(y - ry * 0.2)} ${f(x + rx * 0.15)} ${f(y - ry * 0.7)}" fill="none" stroke="${C.stripe}" stroke-width="2.1" stroke-linecap="round"/>`;
}

// The light ㅅ on the lower face. blazeUp raises its sides (negative: lowers them).
function blazePath() {
  const up = CH.blazeUp || 0;
  if (CH.mask) { // not a ㅅ but a dark mask: muzzle, around the eyes, narrowing up the forehead
    return 'M0 -23.5 C7 -22.5 12 -18.5 18 -16.5 C26 -14 30.5 -6 30 2 C29.5 10 26 16 21 20.5 C15 26 8 29 0 29 C-8 29 -15 26 -21 20.5 C-26 16 -29.5 10 -30 2 C-30.5 -6 -26 -14 -18 -16.5 C-12 -18.5 -7 -22.5 0 -23.5 Z';
  }
  if (CH.blazeHalf) { // a slightly wavy line across the middle of the eyes
    return 'M-40 3 C-33 0 -28 4 -21 2.5 C-13 1 -8 -2 0 -1 C8 0 12 3.5 20 2 C27 0.5 33 4 40 1.5 V32 H-40 Z';
  }
  if (CH.blazeTall) { // a tall ㅅ: a thin tip at the crown, leaning a little, that opens out softly above the eyes
    return 'M3 -31 C3.5 -25 3 -21 5.5 -17 C8.5 -12 13 -11 19 -8 C26 -4.5 32 1 34 8 V30 H-34 V8 C-32 0 -27 -5 -20 -8 C-13 -11 -7 -11.5 -3.5 -16.5 C-0.5 -21 1.5 -25 3 -31 Z';
  }
  return `M0 ${CH.blazeTop} C4 ${CH.blazeTop + 7} 8 ${-1 - up} 16 ${3 - up} C25 ${7 - up} 34 ${12 - up} 34 30 L-34 30 C-34 ${12 - up} -25 ${7 - up} -16 ${3 - up} C-8 ${-1 - up} -4 ${CH.blazeTop + 7} 0 ${CH.blazeTop} Z`;
}

// Blotch on the right cheek that runs over the muzzle pad, so it is drawn on both. dy: offset of the pads' group.
const cheek = (dy) => blotch(1, 10.5, 7.5, (x, y) => [15 + x, 18.5 + y - dy], C.spot);

// tufts at the cheeks of a long-haired cat
const CHEEKS = 'M-33 3 Q-35 12 -39 18 Q-34 18.5 -31 17.5 Q-31 21 -33 25 Q-25 25 -18 22 Z M33 3 Q35 12 39 18 Q34 18.5 31 17.5 Q31 21 33 25 Q25 25 18 22 Z';
const LONG_CHEEKS = 'M-32 -4 Q-36 4 -43 10 Q-38 11.5 -35 11 Q-37 17 -42 22 Q-36 23 -32 21.5 Q-32 26 -35 31 Q-25 31 -16 25 Z M32 -4 Q36 4 43 10 Q38 11.5 35 11 Q37 17 42 22 Q36 23 32 21.5 Q32 26 35 31 Q25 31 16 25 Z';

// right ear of a Scottish Fold
const FOLD = 'M12 -26.5 C16 -31.5 22 -32.5 26.5 -28 C30 -24.5 32 -20 31.5 -14.5 Q25 -17.5 17 -15.5 Q15.5 -21.5 12 -26.5 Z';

function head(s, part = 'fur') {
  const e = s.eye, ear = (-44 - 7 * s.ear) * CH.ear;
  const tf = `translate(${f(s.headX)} ${f(s.headY)}) rotate(${f(s.headRot)}) scale(${f(s.headS * 100) / 100}) translate(0 ${CH.faceY || 0})`;
  // fur gets a touch wider than tall; face features stay unstretched
  const tfFur = `translate(${f(s.headX)} ${f(s.headY)}) rotate(${f(s.headRot)}) scale(${f(s.headS * (CH.headW || 1) * 100) / 100} ${f(s.headS * (CH.headH || 1) * 100) / 100})`;
  if (part === 'face') {
    let eyes;
    const patchFace = C.spot && MARKINGS[CH.markings].patchFace; // the left eye and muzzle pad lie on a patch
    if (s.happy > 0.5) {
      eyes = `<path d="${C.eyeLine ? 'M-19 2 Q-14 -6 -9 2 M9 2 Q14 -6 19 2' : 'M-19 2 Q-14 -5 -9 2 M9 2 Q14 -5 19 2'}" fill="none" stroke="${C.eyeLine || C.ink}" stroke-width="${f(OL * (C.eyeLine ? 1 : 0.85))}" stroke-linecap="round"/>`;
    } else if (e < 0.15) {
      eyes = `<path d="${C.eyeLine ? 'M-19.5 -1.5 Q-14 6 -8.5 -1.5 M8.5 -1.5 Q14 6 19.5 -1.5' : 'M-19 0 Q-14 4.5 -9 0 M9 0 Q14 4.5 19 0'}" fill="none" stroke="${C.eyeLine || C.ink}" stroke-width="${f(OL * (C.eyeLine ? 1 : 0.85))}" stroke-linecap="round"/>`;
    } else if (s.pupil > 0.85 || CH.eyes === 'ring') {
      const big = s.pupil > 0.85;
      const er = CH.eyeR || 6.4;
      const R = big ? er * 1.18 : er, RY = R * 1.06;
      const pr = ((big ? 1.95 : 2.65) * er / 6.4 + 0.4) * (CH.pupilK || 1); // startled pupils stay smaller than normal
      const look = big ? 0 : Math.sin(Date.now() / 2300) * 1.2;
      const ex = CH.eyeX;
      // Closing: a fur-coloured upper lid slides down over the eye. The lid edge is a soft ∩ curve
      // (sleepy, not glaring), the eye outline is only drawn below the lid, the lid itself has no
      // outline (it just looks like fur), and the white + pupil stay visible under it.
      const open = Math.min(1, e);
      const cy = -1;
      const half = open < 0.999;
      const lidY = cy - RY + 2 * RY * (1 - open);              // lid height at the eye's sides
      const bulge = half ? RY * 0.32 * Math.min(1, (1 - open) * 2.5) : 0; // ∩: middle sits higher
      const ctrlY = lidY - 2 * bulge;                              // quadratic control → peak = lidY - bulge
      const visTop = Math.max(lidY - bulge, cy - RY), visH = cy + RY - visTop;
      const prV = Math.min(pr, visH * 0.46);
      const py = half ? Math.min(cy + RY - prV - 0.6, (visTop + cy + RY) / 2 + 0.8) : -0.4;
      const lidHalfW = half ? R * Math.sqrt(Math.max(0, 1 - ((lidY - cy) / RY) ** 2)) : 0;
      const sw = f(OL * 0.75);
      eyes = [-ex, ex].map((x, i) => {
        const L = x - R - 4, Rr = x + R + 4;
        const above = `M${f(L)} ${f(cy - RY - 4)} L${f(Rr)} ${f(cy - RY - 4)} L${f(Rr)} ${f(lidY)} Q${f(x)} ${f(ctrlY)} ${f(L)} ${f(lidY)} Z`;
        const below = `M${f(L)} ${f(lidY)} Q${f(x)} ${f(ctrlY)} ${f(Rr)} ${f(lidY)} L${f(Rr)} ${f(cy + RY + 4)} L${f(L)} ${f(cy + RY + 4)} Z`;
        return `<defs>
          <clipPath id="eyeClip${i}"><ellipse cx="${x}" cy="${cy}" rx="${f(R)}" ry="${f(RY)}"/></clipPath>
          <clipPath id="belowLid${i}"><path d="${half ? below : `M${f(L)} ${f(cy - RY - 4)} H${f(Rr)} V${f(cy + RY + 4)} H${f(L)} Z`}"/></clipPath>
        </defs>
        <g clip-path="url(#eyeClip${i})">
          <rect x="${f(x - R)}" y="${f(cy - RY)}" width="${f(2 * R)}" height="${f(2 * RY)}" fill="${i ? C.eyeWhite2 : C.eyeWhite}"/>
          <circle cx="${f(x + 0.6 + look * open)}" cy="${f(py)}" r="${f(prV)}" fill="${C.ink}"/>
          ${open > 0.6 ? `<circle cx="${f(x + 1.8 + look)}" cy="${f(py - 1.6)}" r="1" fill="#fff"/>` : ''}
          ${half ? `<path d="${above}" fill="${CH.mask ? C.blaze : (patchFace && !i) || CH.blazeHalf ? C.spot : C.point}"/>` : ''}${half && (CH.blazeUp || CH.blazeHalf) ? `<clipPath id="aboveLid${i}"><path d="${above}"/></clipPath>
          <g clip-path="url(#aboveLid${i})"><path transform="translate(0 ${-(CH.faceY || 0)}) scale(${CH.headW || 1} ${CH.headH || 1})" d="${blazePath()}" fill="${C.blaze}"/></g>` : '' /* the lid continues the ㅅ */}
        </g>
        <g clip-path="url(#belowLid${i})"><ellipse cx="${x}" cy="${cy}" rx="${f(R)}" ry="${f(RY)}" fill="none" stroke="${C.ink}" stroke-width="${sw}"/></g>
        ${half ? `<path d="M${f(x - lidHalfW)} ${f(lidY)} Q${f(x)} ${f(ctrlY)} ${f(x + lidHalfW)} ${f(lidY)}" fill="none" stroke="${C.ink}" stroke-width="${sw}" stroke-linecap="round"/>` : ''}`;
      }).join('');
    } else if (false) {
      // startled: round white eyes with tiny pupils
      eyes = [-14, 14].map((x) => `<circle cx="${x}" cy="0" r="${f(7 * Math.min(1, e))}" fill="#fff" stroke="${C.ink}" stroke-width="2.2"/>
        <circle cx="${x + 0.5}" cy="0.5" r="2.1" fill="${C.ink}"/>`).join('');
    } else {
      // relaxed: small dot eyes with a glint
      const ry = Math.max(0.8, 4.4 * e);
      eyes = [-14, 14].map((x) => `<ellipse cx="${x}" cy="0" rx="3.4" ry="${f(ry)}" fill="${C.ink}"/>
        ${e > 0.5 ? `<circle cx="${x + 1.2}" cy="${f(-ry * 0.45)}" r="1.2" fill="#fff"/>` : ''}`).join('');
    }
    const mouth = s.mouth > 0.15 && CH.pads !== 'outlined'
      ? `<path d="M-4 ${f(14.5)} Q0 ${f(16 + s.mouth * 8)} 4 14.5 Z" fill="${C.mouthIn}" stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round"/>`
      : '';
    const ty = CH.pads === 'outlined' ? 21 + (CH.muzzleY || 0) : 17;
    const tongue = (s.tongue > 0.5 || (CH.pads === 'outlined' && s.mouth > 0.4))
      ? `<path d="M-3 ${ty - 3} L-3 ${ty + 3} Q0 ${ty + 7} 3 ${ty + 3} L3 ${ty - 3} Z" fill="${C.tongue}" stroke="${C.ink}" stroke-width="${f(OL * 0.5)}"/>` : '';
    const cheekPad = !(C.spot && MARKINGS[CH.markings].cheek) ? '' : `<defs><clipPath id="padClipR"><circle cx="6" cy="11.5" r="6.4"/></clipPath></defs>
      <g clip-path="url(#padClipR)">${cheek(CH.muzzleY || 0)}</g>
      <circle cx="6" cy="11.5" r="6.4" fill="none" stroke="${C.ink}" stroke-width="${f(OL * 0.7)}"/>`;
    // a roundish blotch at the upper left of the left muzzle pad, under its outline
    const muzzleSpot = !(C.spot && MARKINGS[CH.markings].muzzle) ? '' : `<defs><clipPath id="padClip"><circle cx="-6" cy="11.5" r="6.4"/></clipPath></defs>
      <g clip-path="url(#padClip)">${blotch(5, 4.3, 3.9, (x, y) => [-8.2 + x, 9.6 + y], C.spot)}</g>
      <circle cx="-6" cy="11.5" r="6.4" fill="none" stroke="${C.ink}" stroke-width="${f(OL * 0.7)}"/>`;
    return `<g transform="${tf}">
      <ellipse cx="-22" cy="10" rx="5" ry="3" fill="${C.blush}" opacity="${f(CH.blush + s.happy * 0.4)}"/>
      <ellipse cx="22" cy="10" rx="5" ry="3" fill="${C.blush}" opacity="${f(CH.blush + s.happy * 0.4)}"/>
      ${CH.pads === 'outlined' ? '' : `<circle cx="-5" cy="12.4" r="5.4" fill="${C.muzzle}"/><circle cx="5" cy="12.4" r="5.4" fill="${C.muzzle}"/>`}
      ${eyes}
      ${tongue && CH.pads === 'outlined' ? tongue : ''}
      ${mouth}
      ${CH.pads === 'outlined'
        ? `<g transform="translate(0 ${CH.muzzleY || 0})"><circle cx="-6" cy="11.5" r="6.4" fill="${patchFace ? C.spot : C.muzzle}" stroke="${C.ink}" stroke-width="${f(OL * 0.7)}"/>${muzzleSpot}
           <circle cx="6" cy="11.5" r="6.4" fill="${C.muzzle}" stroke="${C.ink}" stroke-width="${f(OL * 0.7)}"/>${cheekPad}
           <ellipse cx="0" cy="5.6" rx="3" ry="2.1" fill="${C.nose}"/></g>`
        : `<path d="M-3.4 6 L3.4 6 L0 9.6 Z" fill="${C.nose}" stroke="${C.ink}" stroke-width="1.3" stroke-linejoin="round"/>
           <path d="M0 9.6 L0 12 M-4.5 13.5 Q-2.2 15.8 0 12 Q2.2 15.8 4.5 13.5" fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round"/>`}
      ${CH.pads === 'outlined' ? '' : tongue}
      <path d="${CH.whiskerW ? 'M-22 8 L-46 4 M-22 13 L-45 16 M22 8 L46 4 M22 13 L45 16' : 'M-17 9 L-34 6 M-17 13 L-33 15 M17 9 L34 6 M17 13 L33 15'}" stroke="${C.ink}" stroke-width="${f(CH.whiskerW ? (OL * CH.whiskerW) / s.headS : 1.1)}" stroke-linecap="round"/>
    </g>`;
  }
  const mk = (C.spot && MARKINGS[CH.markings]) || {}, colR = mk.ear ? C.spot : null;
  const top = mk.split || CH.blazeHalf ? C.spot : C.point; // head and ears above the ㅅ
  const base = CH.smallEar ? 10 : 4; // inner end of the ears
  const tipX = CH.earX || 24, inX = tipX - 0.5 - (tipX - 24) * 0.15; // tips of the ears and of the pink in them
  const earL = `M-30 -6 L${-tipX} ${ear} L${-base} -26 Z`, earR = `M30 -6 L${tipX} ${ear} L${base} -26 Z`;
  // earOut: "airplane" ears — each ear swings outward around its base and flattens a bit
  const eo = s.earOut || 0;
  const tL = `rotate(${f(-36 * eo)} -17 -18) translate(0 ${f(4 * eo)})`, tR = `rotate(${f(36 * eo)} 17 -18) translate(0 ${f(4 * eo)})`;
  const inkEar = (d) => `<path d="${d}" fill="${C.ink}" stroke="${C.ink}" stroke-width="${OL * 2}" stroke-linejoin="round"/>`;
  if (CH.fold) { // the ears are flaps on top of the head, their tips pointing down to the eyes
    const flap = (k, tr) => `<g transform="${tr} translate(0 ${f(-2 * s.ear)}) scale(${k} 1)"><path d="${FOLD}" fill="${C.ear || top}" stroke="${C.ink}" stroke-width="${f(OL * 0.85)}" stroke-linejoin="round"/></g>`;
    return `<g transform="${tfFur}"><ellipse rx="34" ry="28.5" fill="${top}" stroke="${C.ink}" stroke-width="${OL * 2}" paint-order="stroke"/>
      <defs><clipPath id="headClip"><ellipse rx="34" ry="28.5"/></clipPath></defs><g clip-path="url(#headClip)"><path d="${blazePath()}" fill="${C.blaze}"/></g>
      ${flap(-1, `rotate(${f(-14 * eo)} -17 -18)`)}${flap(1, `rotate(${f(14 * eo)} 17 -18)`)}</g>`;
  }
  return `<g transform="${tfFur}">
    <g transform="${tL}">${inkEar(earL)}</g><g transform="${tR}">${inkEar(earR)}</g>
    ${CH.fluffy ? `<path d="${CH.longHair ? LONG_CHEEKS : CHEEKS}" fill="${C.ink}" stroke="${C.ink}" stroke-width="${OL * 2}" stroke-linejoin="round"/>` : ''}<ellipse cx="0" cy="0" rx="34" ry="28.5" fill="${C.ink}" stroke="${C.ink}" stroke-width="${OL * 2}"/>${CH.fluffy ? `<path d="${CH.longHair ? LONG_CHEEKS : CHEEKS}" fill="${C.blaze}"/>` : ''}
    <g transform="${tL}"><path d="${earL}" fill="${C.ear || top}"/><path d="M-26 -10 L${f(-inX)} ${f(ear + 7)} L${-base - 3} -23 Z" fill="${C.earIn}"/></g>
    <g transform="${tR}"><path d="${earR}" fill="${colR || (mk.split ? C.spot2 : mk.patchFace ? C.spot : C.ear || top)}"/>${colR ? '' : `<path d="M26 -10 L${f(inX)} ${f(ear + 7)} L${base + 3} -23 Z" fill="${C.earIn}"/>`}</g>
    <defs><clipPath id="headClip"><ellipse cx="0" cy="0" rx="34" ry="28.5"/></clipPath></defs>
    <ellipse cx="0" cy="0" rx="34" ry="28.5" fill="${top}"/>
    <g clip-path="url(#headClip)">
      ${colR ? `<path d="M-1 -34 C-1 -22 5 -14 15 -13.5 C23 -13 27 -11 38 -3 V-34 Z" fill="${colR}"/>` : ''}
      ${mk.patchFace ? `<path d="M-40 -12 C-31 -15 -26 -20 -18 -18 C-10 -16 -7 -21 -1 -17 C5 -13 -2 -7 0 -2 C2 3 -4 6 -3 11 C-2 17 -10 16 -13 21 C-17 27 -30 26 -40 32 Z" fill="${C.spot}"/>` : ''}
      ${mk.split ? `<path d="M3 -36 V4 H40 V-36 Z" fill="${C.spot2}"/>` : ''}
      <path d="${blazePath()}" fill="${C.blaze}"/>
      ${mk.cheek ? `<g transform="scale(${f(100 / (CH.headW || 1)) / 100} 1)">${cheek(0)}</g>` : ''}
      <path d="M-7 -27 Q-6 -21 -4.5 -17 M0 -29 L0 -18 M7 -27 Q6 -21 4.5 -17 M-34 -5 Q-28 -5 -23 -3 M34 -5 Q28 -5 23 -3" fill="none" stroke="${C.faceStripe}" stroke-width="2.2" stroke-linecap="round"/>
    </g>
    ${colR ? `<g transform="${tR}"><path d="${earR}" fill="${colR}"/></g>` : '' /* again, over the light rim of the head */}
  </g>`;
}

// Little bow where the back meets the tail; its colour shows the GitLab connection state.
const RIBBON = { ok: '#3cc46b', err: '#e5484d', unknown: '#b9b4ae' };
let ribbonState = 'unknown';
function setStatus(st) { ribbonState = RIBBON[st] ? st : 'unknown'; }
function ribbon(s) {
  const x = s.hx - s.hr * 0.66, y = s.hy - s.hr * 0.62;
  const col = RIBBON[ribbonState];
  const sw = f(OL * 0.6);
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(-18)">
    <path d="M-1 1 L-5 9 L-1.5 7.5 Z M1 1 L5 9 L1.5 7.5 Z" fill="${col}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M0 0 L-9 -5.5 Q-11.5 0 -9 5.5 Z M0 0 L9 -5.5 Q11.5 0 9 5.5 Z" fill="${col}" stroke="${C.ink}" stroke-width="${sw}" stroke-linejoin="round"/>
    <circle r="2.6" fill="${col}" stroke="${C.ink}" stroke-width="${sw}"/>
  </g>`;
}

// Walk gait: offsets added to paw positions; phase in [0,1).
const STRIDE = 16;
function gaitOffset(phase, offset) {
  const p = (phase + offset) % 1;
  if (p < 0.6) return [STRIDE / 2 - (STRIDE * p) / 0.6, 0];
  const q = (p - 0.6) / 0.4;
  return [-STRIDE / 2 + STRIDE * q, -Math.sin(Math.PI * q) * 5];
}

// Hole in the floor, just ahead of the cat. While sinking, the cat is clipped at the hole's front rim.
const HOLE = { ahead: 60, y: 156, rx: 42, ry: 8.5 };
const PIVOT = { x: 95, y: 112 }; // body centre, for spin
function holeParts(s) {
  if (s.hole < 0.01) return { back: '', clip: '' };
  const x = 100 + HOLE.ahead * Math.sign(s.dir || 1), y = HOLE.y;
  const rx = HOLE.rx * s.hole, ry = HOLE.ry * s.hole;
  return {
    back: `<defs><clipPath id="holeClip"><path d="M-200 -300 H400 V${y} H${f(x + rx)} A${f(rx)} ${f(ry)} 0 0 1 ${f(x - rx)} ${y} H-200 Z"/></clipPath></defs>
      <ellipse cx="${f(x)}" cy="${y}" rx="${f(rx)}" ry="${f(ry)}" fill="#3b3431" stroke="${C.ink}" stroke-width="${f(OL * 0.8)}"/>`,
    clip: s.sink > 0.5 ? ' clip-path="url(#holeClip)"' : '',
  };
}

// Crayon grain: white specks (gw) on whatever is drawn (disp). On big black patches they stand out too much,
// so look.darkGrain (0..1) turns them down everywhere except on the outlines, which are told apart by being
// slightly darker than the patches.
function speckParts() {
  if (CH.darkGrain === undefined) return '<feComposite in="gw" in2="disp" operator="in" result="speck"/>';
  const ink = parseInt(C.ink.slice(1, 3), 16) / 255, spot = parseInt((C.spot2 || C.spot || (C.tail !== C.fur ? C.tail : C.point)).slice(1, 3), 16) / 255;
  // brightness 0..1 from pure black to the patch colour → grain: none on pure black (eyeLine), full on the ink
  const N = 24, at = ink / spot, table = [], line = CH.lineGrain ?? 1;
  for (let i = 0; i <= N; i++) {
    const q = i / N;
    table.push((q < at ? line * Math.max(0, 1 - (at - q) * 5) : lerp(line, CH.darkGrain, (q - at) / (1 - at))).toFixed(2));
  }
  return `<feColorMatrix in="disp" type="matrix" color-interpolation-filters="sRGB" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${f(100 / spot) / 100} 0 0 0 0" result="level"/>
        <feComponentTransfer in="level" result="grain"><feFuncA type="table" tableValues="${table.join(' ')}"/></feComponentTransfer>
        <feComposite in="gw" in2="grain" operator="in" result="gw2"/>
        <feComposite in="gw2" in2="disp" operator="in" result="speck"/>`;
}

// Changing into another cat: both are drawn in the same pose and with the same, blended proportions. The new coat
// has a soft, wavy edge that moves from the tail to the head; the old one is cut off where the new one is opaque.
const SHAPE = { body: 1, head: 1, headW: 1, headH: 1, legW: 1, tailW: 1, tailL: 1, short: 0 }; // proportions and their defaults
const blendShape = (from, to, p) => Object.fromEntries(Object.entries(SHAPE).map(([k, none]) =>
  [k, lerp(CHARACTERS[from].look[k] ?? none, CHARACTERS[to].look[k] ?? none, p)]));
function morphEdge(b, t, p, flip) {
  const dx = b.headX - b.hx, dy = b.headY - b.hy, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const along = (x, y) => (x - b.hx) * ux + (y - b.hy) * uy; // distance from the hip towards the head
  const root = along(b.hx - b.hr * 0.85, b.hy - b.hr * 0.15), SOFT = 3, PAD = 14; // PAD: the waves and the soft edge
  const end = Math.max(root + 70, l + 46, along(b.cx, b.cy) + b.cr + 5, ...['fn', 'ff', 'bn', 'bf'].map((k) => along(b[`${k}x`], b[`${k}y`]) + 22));
  const at = lerp(root - 70 - PAD, end + PAD, p);
  const side = (shift, far) => { // everything on one side of the edge
    const pt = (a, v) => `${f(b.hx + ux * a - uy * v)} ${f(b.hy + uy * a + ux * v)}`;
    let d = `M${pt(far, -300)}`;
    for (let v = -300; v <= 300; v += 4) d += ` L${pt(at + shift + 3.5 * Math.sin(v * 0.17 + t * 2) + 2 * Math.sin(v * 0.41 - t * 3), v)}`;
    return `<path transform="${flip}" d="${d} L${pt(far, 300)} Z" fill="#fff"`;
  };
  return `<defs><filter id="morphSoft" filterUnits="userSpaceOnUse" x="-300" y="-300" width="800" height="800"><feGaussianBlur stdDeviation="${SOFT}"/></filter>
    <mask id="morphNew" maskUnits="userSpaceOnUse" x="-300" y="-300" width="800" height="800">${side(0, -600)} filter="url(#morphSoft)"/></mask>
    <clipPath id="morphOld">${side(-SOFT * 2.5, 600)}/></clipPath></defs>`;
}

// morph: { from, to, p } while changing from one cat (p = 0) into another (p = 1)
function renderCat(s, t, phase, morph) {
  const shape = morph && blendShape(morph.from, morph.to, morph.p);
  if (morph) setChar(morph.to, shape);
  const hole = holeParts(s);
  const g = s.gait;
  const bob = Math.sin(phase * Math.PI * 4) * 1.2 * g;
  const breath = Math.sin(t * 1.9) * 0.6 * s.breath;
  const b = { ...s, hy: s.hy + bob, cy: s.cy + bob - breath * 0.5, cr: (s.cr + breath * 0.4) * CH.body, hr: (s.hr + breath * 0.2) * CH.body,
    headY: s.headY + bob * 0.6 - breath * 0.4, headS: s.headS * CH.head };
  // keep a slimmer body resting on the same ground line
  b.hy += s.hr * (1 - CH.body) * 0.5; b.cy += s.cr * (1 - CH.body) * 0.3;
  if (CH.short) { // shorter (or longer) legs: the body comes down as far as the floor allows, raised paws come along
    const down = (y, r) => {
      const room = Math.max(0, 152.5 - y - r); // below the body
      return CH.short > 0 ? Math.min(CH.short, room) : CH.short * Math.min(1, room / 5); // longer: only what isn't on the floor goes up
    };
    const hip = down(b.hy, b.hr), chest = down(b.cy, b.cr);
    b.hy += hip; b.cy += chest; b.headY += chest;
    for (const [k, by] of [['fny', chest], ['ffy', chest], ['bny', hip], ['bfy', hip]]) b[k] += by * Math.min(1, Math.max(0, (158 - b[k]) / 30));
  }
  const d = s.dir;
  const flip = `translate(100 0) scale(${f(d * 100) / 100} 1) translate(-100 0)`;
  let cat;
  if (morph) {
    const coat = drawCoat(b, t, phase, flip);
    setChar(morph.from, shape);
    // the two drawings use the same ids
    const old = drawCoat(b, t, phase, flip).replace(/ id="|url\(#|href="#/g, '$&old-');
    setChar(morph.to, shape);
    cat = `${morphEdge(b, t, morph.p, flip)}<g clip-path="url(#morphOld)">${old}</g><g mask="url(#morphNew)">${coat}</g>`;
  } else cat = drawCoat(b, t, phase, flip);
  return `<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="${f(100 + ((b.hx + b.cx) / 2 + s.shift - 100) * d)}" cy="160" rx="${f(Math.abs(b.cx - b.hx) / 2 + 30)}" ry="4" fill="rgba(0,0,0,.08)" opacity="${s.sink > 0.5 ? 0 : f(Math.max(0, 1 - Math.abs(s.lift) / 60))}"/>
    ${hole.back}
    <g${hole.clip}><g transform="translate(${f(s.shift * d)} ${f(s.lift)}) rotate(${f(s.spin * d)} ${f(100 + (PIVOT.x - 100) * d)} ${PIVOT.y})">${cat}</g></g>
  </svg>`;
}

// The whole cat in the colours set by setChar. b: the pose with the cat's proportions applied
function drawCoat(b, t, phase, flip) {
  const off = (o) => { const [x, y] = gaitOffset(phase, o); return [x * b.gait, y * b.gait]; };
  const LW = CH.legW;
  const sole = (pawY) => b.beans * Math.min(1, Math.max(0, (150 - pawY) / 30)); // only a raised paw shows its sole
  // Neck: outlined tube behind the torso, then the same tube without outline on top,
  // so it joins the body seamlessly.
  const nd = `M${f(b.cx - b.cr * 0.1)} ${f(b.cy - b.cr * 0.2)} L${f(b.headX - 4)} ${f(b.headY + 10)}`;
  // the neck again as an area to clip the bib to, a hair wider so no dark rim is left
  const n0 = [b.cx - b.cr * 0.1, b.cy - b.cr * 0.2], n1 = [b.headX - 4, b.headY + 10];
  const nl = Math.hypot(n1[0] - n0[0], n1[1] - n0[1]) || 1, sx = (-(n1[1] - n0[1]) / nl) * 9.2, sy = ((n1[0] - n0[0]) / nl) * 9.2;
  const neckBox = [[n0[0] + sx, n0[1] + sy], [n1[0] + sx, n1[1] + sy], [n1[0] - sx, n1[1] - sy], [n0[0] - sx, n0[1] - sy]].map((q) => `${f(q[0])},${f(q[1])}`).join(' ');
  const neckBack = CH.neck ? tube(nd, 17, C.fur) : '';
  const neck = CH.neck
    ? `<path d="${nd}" stroke="${C.fur}" stroke-width="17" stroke-linecap="round"/>` +
`<defs><clipPath id="neckClip"><polygon points="${neckBox}"/><circle cx="${f(n0[0])}" cy="${f(n0[1])}" r="9.2"/></clipPath></defs><g clip-path="url(#neckClip)">${C.spot && MARKINGS[CH.markings].rosettes ? rosettes(b) : CH.ticked ? ticking(b) : CH.swirl ? swirl(b) : C.shade ? shade(b) : ''}${bib(b)}</g>`
    : '';

  const pw = (x, y, o) => { const [dx, dy] = off(o); return [x + dx, y + dy]; };
  const fnRoot = [b.cx + b.cr * 0.2, b.cy + b.cr * 0.5], ffRoot = [b.cx - b.cr * 0.1, b.cy + b.cr * 0.5];
  const bnRoot = [b.hx + b.hr * 0.15, b.hy + b.hr * 0.5], bfRoot = [b.hx - b.hr * 0.1, b.hy + b.hr * 0.5];

  // locks over the near front leg; they fade where the head is so low that they would cover the chin
  const overLeg = CH.longHair ? Math.max(0, Math.min(1, (Math.hypot(b.headX - fnRoot[0], b.headY - fnRoot[1]) - 40.5) / 1.5)) : 0;
  const nearLeg = leg(fnRoot, pw(b.fnx, b.fny, 0.25), 1, 13 * LW, C.foreleg, C.paw, sole(b.fny), { u: 0.48, v: 0.28, shape: 0 });
  // the long hair at the belly would hide the hind paws, so they are drawn again over it, with only a few locks on top
  // the cover over a paw is the coat itself drawn again (torsoCoat), so the belly pattern runs on over it
  const hindPaw = (px, py, o, w, k) => {
    const [x, y] = pw(px, py, o);
    const rx = w * LW / 2 + 2.2, ry = w * LW / 2 - 0.6, cx = x + 1.5, top = y - 3.2 - ry;
    // how much of the paw is under the body: none of it when the leg is stretched out
    const under = Math.max(0, Math.min(1, (b.hy + b.hr + 4 - top) / 5)) * Math.max(0, Math.min(1, (x - b.hx + b.hr * 0.8) / 6));
    const q = (dx, dy) => `${f(cx + dx * rx)} ${f(top + dy * under)}`;
    const edge = `${q(-0.85, 2)} Q${q(-0.6, 4.5)} ${q(-0.35, 5)} Q${q(-0.05, 3.5)} ${q(0.05, 2)} Q${q(0.3, 4)} ${q(0.55, 4.5)} Q${q(0.75, 3.5)} ${q(0.85, 2)}`;
    return `<ellipse cx="${f(cx)}" cy="${f(y - 3.2)}" rx="${f(rx)}" ry="${f(ry)}" fill="${C.paw}" stroke="${C.ink}" stroke-width="${OL}"/>` +
      (under < 0.05 ? '' : `<defs><clipPath id="pawCover${k}"><path d="M${edge} L${q(0.85, -3)} L${q(-0.85, -3)} Z"/></clipPath></defs>
        <g clip-path="url(#pawCover${k})" opacity="0.999"><use href="#torsoCoat"/></g>
        <g clip-path="url(#torsoClip)"><path d="M${edge}" fill="none" stroke="${C.ink}" stroke-width="${f(OL * 0.7)}" stroke-linecap="round" stroke-linejoin="round"/></g>`);
  };

  return `<defs>
      <filter id="wobble" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" result="disp"/>
        ${CH.crayon ? `<feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="9" result="g"/>
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 5 -3.3" result="gw"/>
        ${speckParts()}
        <feMerge><feMergeNode in="disp"/><feMergeNode in="speck"/></feMerge>` : ''}
      </filter>
    </defs>
    <g filter="url(#wobble)"><g transform="${flip}">
      ${leg(bfRoot, pw(b.bfx, b.bfy, 0.5), -1, 13 * LW, C.hindleg, C.paw, 0, { u: 0.7, v: -0.2, shape: 2 })}
      ${leg(ffRoot, pw(b.ffx, b.ffy, 0.75), 1, 12 * LW, C.foreleg, C.paw, sole(b.ffy), { u: 0.75, v: 0.25, shape: 1 })}
      ${b.tailFront > 0.5 ? '' : tail(b, t)}
      ${leg(bnRoot, pw(b.bnx, b.bny, 0), -1, 14 * LW, C.hindleg, C.paw, 0, { u: 0.6, v: 0.2, shape: 0 })}
      ${neckBack}${CH.fluffy ? ruff(b, true) : ''}
      ${torso(b)}${CH.longHair ? hindPaw(b.bfx, b.bfy, 0.5, 13, 0) + hindPaw(b.bnx, b.bny, 0, 14, 1) : ''}
      ${haunch(b)}
      ${b.tailFront > 0.5 ? tail(b, t) : ''}
      ${ribbon(b)}
      ${neck}${CH.fluffy ? ruff(b, false) : ''}
      ${head(b)}
      ${head(b, 'face')}
      ${nearLeg}
      ${overLeg > 0 ? `<g opacity="${f(overLeg * 10) / 10}">${legCover(fnRoot, pw(b.fnx, b.fny, 0.25), 13 * LW, 0, Math.min(7, Math.hypot(b.fnx - fnRoot[0], b.fny - fnRoot[1]) * 0.25))}</g>${nearLeg.slice(nearLeg.lastIndexOf('<ellipse'))}` : ''}
    </g></g>`;
}

window.Rig = { POSES, FACE, EXTRA, renderCat, STRIDE, setChar, setStatus, TIP, blotch, rosette, speckParts };
})();
