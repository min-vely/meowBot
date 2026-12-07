// Haku — a rigged side-view cat (Korean shorthair, brown mackerel tabby & white),
// drawn in a loose hand-drawn cartoon style: wobbly dark outlines, flat fills, dot eyes.
// Every pose is a flat object of numbers, so any two poses can be blended smoothly.
// Coordinates: viewBox 0 0 200 170, cat faces right (+x), ground at y = 158.

(() => {
// Characters: colours + a few proportions. Shapes and motion are shared.
const CHARS = {
  // 노랑이: yellow/cheese tabby, slender with a visible neck, round white eyes with dot pupils.
  cheese: {
    colors: { ink: '#1f1d1c', tabby: '#ecb94e', stripe: '#c9842a', tip: '#c9842a', white: '#ffffff',
      earIn: '#f2876f', blush: '#f8b2bb', nose: '#2a2421', muzzle: '#efbe52', mouthIn: '#c75a6a', tongue: '#ef7f8e' },
    body: 0.86, head: 0.66, neck: true, legW: 0.8, eyes: 'ring', blazeTop: -3, blush: 0, haunchLine: false,
    ol: 4.2, ear: 1.15, eyeX: 13, eyeR: 8.6, headW: 1.08, whiskerW: 0.72, pupilK: 1.3, muzzleY: 2.6, pads: 'outlined', stripeW: 3.4, crayon: true,
  },
  // 하쿠: brown mackerel tabby & white.
  haku: {
    colors: { ink: '#37322e', tabby: '#a89e92', stripe: '#6c6258', tip: '#4a433d', white: '#fffdf9',
      earIn: '#f4b3bd', blush: '#f7b4bd', nose: '#f19aa8', muzzle: '#dcc0aa', mouthIn: '#c75a6a', tongue: '#f08a98' },
    body: 1, head: 1, neck: false, legW: 1, eyes: 'dot', blazeTop: -14, blush: 0.55, ol: 2.6, ear: 1, eyeX: 14, eyeR: 6.4, stripeW: 2.3,
  },
};
let CH = CHARS.cheese;
const C = { ...CH.colors };
function setChar(name) {
  CH = CHARS[name] || CHARS.cheese;
  Object.assign(C, CH.colors);
  OL = CH.ol || 2.6;
}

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
let OL = CH.ol || 2.6; // outline width (viewBox units), per character

// Stroke-based limb: a dark wider stroke under a fill stroke reads as an outlined tube.
function tube(d, w, col) {
  return `<path d="${d}" fill="none" stroke="${C.ink}" stroke-width="${w + OL * 2}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

// A soft stubby leg ending in a little bean paw.
const BEAN = '#f9b4c0';
function leg(root, paw, bend, w, col, pawCol, beans = 0) {
  const [rx, ry] = root, [px, py] = paw;
  const mx = (rx + px) / 2 - bend * 3, my = (ry + py) / 2;
  const d = `M${f(rx)} ${f(ry)} Q${f(mx)} ${f(my)} ${f(px)} ${f(py - 3)}`;
  // showing the sole: the paw gets rounder, with one big pad and three toe pads pointing away from the leg
  const rx0 = lerp(w / 2 + 2.2, 9.6, beans), ry0 = lerp(w / 2 - 0.6, 9.6, beans);
  const ang = (Math.atan2(py - ry, px - rx) * 180) / Math.PI + 90;
  const pads = beans < 0.05 ? '' : `<g transform="translate(${f(px + 1.5)} ${f(py - 3.2)}) rotate(${f(ang)}) scale(${f(beans * 100) / 100})" fill="${BEAN}">
      <circle cx="0" cy="2.6" r="3.5"/><circle cx="-4.7" cy="-2.2" r="1.9"/><circle cx="0" cy="-4.6" r="1.9"/><circle cx="4.7" cy="-2.2" r="1.9"/></g>`;
  return tube(d, w, col) +
    `<ellipse cx="${f(px + 1.5)}" cy="${f(py - 3.2)}" rx="${f(rx0)}" ry="${f(ry0)}" fill="${pawCol}" stroke="${C.ink}" stroke-width="${OL}"/>` + pads;
}

function tail(s, t) {
  const bx = s.hx - s.hr * 0.85, by = s.hy - s.hr * 0.15;
  const N = 8, L = 6.8;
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
  const tw = 10 + 9 * puff;
  let out = '';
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
    out += `<polygon points="${poly}" fill="${C.tabby}" stroke="${C.ink}" stroke-width="${f(OL * 1.6)}" stroke-linejoin="round"/>` +
      `<polygon points="${poly}" fill="${C.tabby}"/>`;
  } else {
    out += tube(d, tw, C.tabby);
  }
  // thin stripe rings across the tail + a dark tip
  for (let k = 2; k < N - 1; k += 2) {
    const [ax, ay] = pts[k], [bx2, by2] = pts[k + 1];
    const dx = bx2 - ax, dy = by2 - ay, l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l * 5, ny = dx / l * 5;
    out += `<path d="M${f(ax + nx)} ${f(ay + ny)} Q${f((ax + bx2) / 2)} ${f((ay + by2) / 2)} ${f(ax - nx + dx * 0.3)} ${f(ay - ny + dy * 0.3)}" fill="none" stroke="${C.stripe}" stroke-width="2" stroke-linecap="round"/>`;
  }
  const tip = `M${f(pts[N - 1][0])} ${f(pts[N - 1][1])} L${f(pts[N][0])} ${f(pts[N][1])}`;
  if (puff <= 0.05) out += `<path d="${tip}" fill="none" stroke="${C.tip}" stroke-width="${f(tw)}" stroke-linecap="round"/>`;
  return out;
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
    `<polygon points="${[a1, a2, b2, b1].map((p) => `${f(p[0])},${f(p[1])}`).join(' ')}"/>`;

  // mackerel stripes: thin, slightly irregular curves spread along the back
  let stripes = '';
  const jit = [0, 1.5, -1, 2, -0.5];
  for (let i = 0; i < 5; i++) {
    const t = -0.12 + i * 0.25;
    const px = lerp(s.hx, s.cx, t), py = lerp(s.hy, s.cy, t), r = lerp(s.hr, s.cr, t);
    const len = 0.55 + (i % 2) * 0.15;
    stripes += `<path d="M${f(px + nx * (r + 2) + ux * jit[i])} ${f(py + ny * (r + 2) + uy * jit[i])} Q${f(px + nx * r * 0.4 - ux * 4)} ${f(py + ny * r * 0.4 - uy * 4)} ${f(px + nx * r * (0.4 - len) - ux * 1)} ${f(py + ny * r * (0.4 - len) - uy * 1)}" fill="none" stroke="${C.stripe}" stroke-width="${CH.stripeW}" stroke-linecap="round"/>`;
  }
  const mx = (s.hx + s.cx) / 2, my = (s.hy + s.cy) / 2, ar = (s.hr + s.cr) / 2;
  const ang = (base * 180) / Math.PI;
  return `<defs><clipPath id="torsoClip">${shape}</clipPath></defs>
    <g fill="${C.ink}" stroke="${C.ink}" stroke-width="${OL * 2}" stroke-linejoin="round">${shape}</g>
    <g fill="${C.tabby}">${shape}</g>
    <g clip-path="url(#torsoClip)">
      ${stripes}
      <ellipse cx="${f(mx - nx * ar * 0.95)}" cy="${f(my - ny * ar * 0.95)}" rx="${f(d * 0.62)}" ry="${f(ar * 0.55)}" transform="rotate(${f(ang)} ${f(mx - nx * ar * 0.95)} ${f(my - ny * ar * 0.95)})" fill="${C.white}"/>
      <circle cx="${f(s.cx + ux * s.cr * 0.55 - nx * s.cr * 0.25)}" cy="${f(s.cy + uy * s.cr * 0.55 - ny * s.cr * 0.25)}" r="${f(s.cr * 0.82)}" fill="${C.white}"/>
    </g>`;
}

// Back thigh: just a drawn contour line, like a sketch.
function haunch(s) {
  if (s.haunch < 0.05) return '';
  const rx = s.hr * 0.7 * s.haunch, ry = s.hr * 0.78 * s.haunch;
  const x = s.hx + s.hr * 0.12, y = s.hy + s.hr * 0.12;
  const contour = CH.haunchLine === false ? '' : `<path d="M${f(x - rx * 0.9)} ${f(y + ry * 0.2)} C${f(x - rx * 1.0)} ${f(y - ry * 0.9)} ${f(x + rx * 0.7)} ${f(y - ry * 1.05)} ${f(x + rx * 0.95)} ${f(y + ry * 0.1)}" fill="none" stroke="${C.ink}" stroke-width="${OL * 0.85}" stroke-linecap="round"/>`;
  return `${contour}
    <path d="M${f(x - rx * 0.45)} ${f(y - ry * 0.45)} Q${f(x)} ${f(y - ry * 0.2)} ${f(x + rx * 0.15)} ${f(y - ry * 0.7)}" fill="none" stroke="${C.stripe}" stroke-width="2.1" stroke-linecap="round"/>`;
}

function head(s, part = 'fur') {
  const e = s.eye, ear = (-44 - 7 * s.ear) * CH.ear;
  const tf = `translate(${f(s.headX)} ${f(s.headY)}) rotate(${f(s.headRot)}) scale(${f(s.headS * 100) / 100})`;
  // fur gets a touch wider than tall; face features stay unstretched
  const tfFur = `translate(${f(s.headX)} ${f(s.headY)}) rotate(${f(s.headRot)}) scale(${f(s.headS * (CH.headW || 1) * 100) / 100} ${f(s.headS * 100) / 100})`;
  if (part === 'face') {
    let eyes;
    if (s.happy > 0.5) {
      eyes = `<path d="M-19 2 Q-14 -5 -9 2 M9 2 Q14 -5 19 2" fill="none" stroke="${C.ink}" stroke-width="${f(OL * 0.85)}" stroke-linecap="round"/>`;
    } else if (e < 0.15) {
      eyes = `<path d="M-19 0 Q-14 4.5 -9 0 M9 0 Q14 4.5 19 0" fill="none" stroke="${C.ink}" stroke-width="${f(OL * 0.85)}" stroke-linecap="round"/>`;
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
          <rect x="${f(x - R)}" y="${f(cy - RY)}" width="${f(2 * R)}" height="${f(2 * RY)}" fill="#fff"/>
          <circle cx="${f(x + 0.6 + look * open)}" cy="${f(py)}" r="${f(prV)}" fill="${C.ink}"/>
          ${open > 0.6 ? `<circle cx="${f(x + 1.8 + look)}" cy="${f(py - 1.6)}" r="1" fill="#fff"/>` : ''}
          ${half ? `<path d="${above}" fill="${C.tabby}"/>` : ''}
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
    return `<g transform="${tf}">
      <ellipse cx="-22" cy="10" rx="5" ry="3" fill="${C.blush}" opacity="${f(CH.blush + s.happy * 0.4)}"/>
      <ellipse cx="22" cy="10" rx="5" ry="3" fill="${C.blush}" opacity="${f(CH.blush + s.happy * 0.4)}"/>
      ${CH.pads === 'outlined' ? '' : `<circle cx="-5" cy="12.4" r="5.4" fill="${C.muzzle}"/><circle cx="5" cy="12.4" r="5.4" fill="${C.muzzle}"/>`}
      ${eyes}
      ${tongue && CH.pads === 'outlined' ? tongue : ''}
      ${mouth}
      ${CH.pads === 'outlined'
        ? `<g transform="translate(0 ${CH.muzzleY || 0})"><circle cx="-6" cy="11.5" r="6.4" fill="${C.muzzle}" stroke="${C.ink}" stroke-width="${f(OL * 0.7)}"/>
           <circle cx="6" cy="11.5" r="6.4" fill="${C.muzzle}" stroke="${C.ink}" stroke-width="${f(OL * 0.7)}"/>
           <ellipse cx="0" cy="5.6" rx="3" ry="2.1" fill="${C.nose}"/></g>`
        : `<path d="M-3.4 6 L3.4 6 L0 9.6 Z" fill="${C.nose}" stroke="${C.ink}" stroke-width="1.3" stroke-linejoin="round"/>
           <path d="M0 9.6 L0 12 M-4.5 13.5 Q-2.2 15.8 0 12 Q2.2 15.8 4.5 13.5" fill="none" stroke="${C.ink}" stroke-width="1.5" stroke-linecap="round"/>`}
      ${CH.pads === 'outlined' ? '' : tongue}
      <path d="${CH.whiskerW ? 'M-22 8 L-46 4 M-22 13 L-45 16 M22 8 L46 4 M22 13 L45 16' : 'M-17 9 L-34 6 M-17 13 L-33 15 M17 9 L34 6 M17 13 L33 15'}" stroke="${C.ink}" stroke-width="${f(CH.whiskerW ? (OL * CH.whiskerW) / s.headS : 1.1)}" stroke-linecap="round"/>
    </g>`;
  }
  const earL = `M-30 -6 L-24 ${ear} L-4 -26 Z`, earR = `M30 -6 L24 ${ear} L4 -26 Z`;
  // earOut: "airplane" ears — each ear swings outward around its base and flattens a bit
  const eo = s.earOut || 0;
  const tL = `rotate(${f(-36 * eo)} -17 -18) translate(0 ${f(4 * eo)})`, tR = `rotate(${f(36 * eo)} 17 -18) translate(0 ${f(4 * eo)})`;
  const inkEar = (d) => `<path d="${d}" fill="${C.ink}" stroke="${C.ink}" stroke-width="${OL * 2}" stroke-linejoin="round"/>`;
  return `<g transform="${tfFur}">
    <g transform="${tL}">${inkEar(earL)}</g><g transform="${tR}">${inkEar(earR)}</g>
    <ellipse cx="0" cy="0" rx="34" ry="28.5" fill="${C.ink}" stroke="${C.ink}" stroke-width="${OL * 2}"/>
    <g transform="${tL}"><path d="${earL}" fill="${C.tabby}"/><path d="M-26 -10 L-23.5 ${f(ear + 7)} L-7 -23 Z" fill="${C.earIn}"/></g>
    <g transform="${tR}"><path d="${earR}" fill="${C.tabby}"/><path d="M26 -10 L23.5 ${f(ear + 7)} L7 -23 Z" fill="${C.earIn}"/></g>
    <defs><clipPath id="headClip"><ellipse cx="0" cy="0" rx="34" ry="28.5"/></clipPath></defs>
    <ellipse cx="0" cy="0" rx="34" ry="28.5" fill="${C.tabby}"/>
    <g clip-path="url(#headClip)">
      <path d="M0 ${CH.blazeTop} C4 ${CH.blazeTop + 7} 8 -1 16 3 C25 7 34 12 34 30 L-34 30 C-34 12 -25 7 -16 3 C-8 -1 -4 ${CH.blazeTop + 7} 0 ${CH.blazeTop} Z" fill="${C.white}"/>
      <path d="M-7 -27 Q-6 -21 -4.5 -17 M0 -29 L0 -18 M7 -27 Q6 -21 4.5 -17 M-34 -5 Q-28 -5 -23 -3 M34 -5 Q28 -5 23 -3" fill="none" stroke="${C.stripe}" stroke-width="2.2" stroke-linecap="round"/>
    </g>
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

function renderCat(s, t, phase) {
  const hole = holeParts(s);
  const g = s.gait;
  const off = (o) => { const [x, y] = gaitOffset(phase, o); return [x * g, y * g]; };
  const bob = Math.sin(phase * Math.PI * 4) * 1.2 * g;
  const breath = Math.sin(t * 1.9) * 0.6 * s.breath;
  const b = { ...s, hy: s.hy + bob, cy: s.cy + bob - breath * 0.5, cr: (s.cr + breath * 0.4) * CH.body, hr: (s.hr + breath * 0.2) * CH.body,
    headY: s.headY + bob * 0.6 - breath * 0.4, headS: s.headS * CH.head };
  // keep a slimmer body resting on the same ground line
  b.hy += s.hr * (1 - CH.body) * 0.5; b.cy += s.cr * (1 - CH.body) * 0.3;
  const LW = CH.legW;
  const sole = (pawY) => b.beans * Math.min(1, Math.max(0, (150 - pawY) / 30)); // only a raised paw shows its sole
  // Neck: outlined tube behind the torso, then the same tube without outline on top,
  // so it joins the body seamlessly.
  const nd = `M${f(b.cx - b.cr * 0.1)} ${f(b.cy - b.cr * 0.2)} L${f(b.headX - 4)} ${f(b.headY + 10)}`;
  const neckBack = CH.neck ? tube(nd, 17, C.tabby) : '';
  const neck = CH.neck
    ? `<path d="${nd}" stroke="${C.tabby}" stroke-width="17" stroke-linecap="round"/>` +
      `<path d="M${f(b.cx + b.cr * 0.35)} ${f(b.cy - b.cr * 0.1)} L${f(b.headX + 2)} ${f(b.headY + 14)}" stroke="${C.white}" stroke-width="10" stroke-linecap="round"/>`
    : '';

  const pw = (x, y, o) => { const [dx, dy] = off(o); return [x + dx, y + dy]; };
  const fnRoot = [b.cx + b.cr * 0.2, b.cy + b.cr * 0.5], ffRoot = [b.cx - b.cr * 0.1, b.cy + b.cr * 0.5];
  const bnRoot = [b.hx + b.hr * 0.15, b.hy + b.hr * 0.5], bfRoot = [b.hx - b.hr * 0.1, b.hy + b.hr * 0.5];

  const d = s.dir;
  const flip = `translate(100 0) scale(${f(d * 100) / 100} 1) translate(-100 0)`;
  return `<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="wobble" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="3" xChannelSelector="R" yChannelSelector="G" result="disp"/>
        ${CH.crayon ? `<feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="9" result="g"/>
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 5 -3.3" result="gw"/>
        <feComposite in="gw" in2="disp" operator="in" result="speck"/>
        <feMerge><feMergeNode in="disp"/><feMergeNode in="speck"/></feMerge>` : ''}
      </filter>
    </defs>
    <ellipse cx="${f(100 + ((b.hx + b.cx) / 2 + s.shift - 100) * d)}" cy="160" rx="${f(Math.abs(b.cx - b.hx) / 2 + 30)}" ry="4" fill="rgba(0,0,0,.08)" opacity="${s.sink > 0.5 ? 0 : f(Math.max(0, 1 - Math.abs(s.lift) / 60))}"/>
    ${hole.back}
    <g${hole.clip}><g transform="translate(${f(s.shift * d)} ${f(s.lift)}) rotate(${f(s.spin * d)} ${f(100 + (PIVOT.x - 100) * d)} ${PIVOT.y})"><g filter="url(#wobble)"><g transform="${flip}">
      ${leg(bfRoot, pw(b.bfx, b.bfy, 0.5), -1, 13 * LW, C.tabby, C.white)}
      ${leg(ffRoot, pw(b.ffx, b.ffy, 0.75), 1, 12 * LW, C.white, C.white, sole(b.ffy))}
      ${b.tailFront > 0.5 ? '' : tail(b, t)}
      ${leg(bnRoot, pw(b.bnx, b.bny, 0), -1, 14 * LW, C.tabby, C.white)}
      ${neckBack}
      ${torso(b)}
      ${haunch(b)}
      ${b.tailFront > 0.5 ? tail(b, t) : ''}
      ${ribbon(b)}
      ${neck}
      ${head(b)}
      ${head(b, 'face')}
      ${leg(fnRoot, pw(b.fnx, b.fny, 0.25), 1, 13 * LW, C.white, C.white, sole(b.fny))}
    </g></g></g></g>
  </svg>`;
}

window.Rig = { POSES, FACE, EXTRA, renderCat, STRIDE, setChar, setStatus, CHARS: Object.keys(CHARS) };
})();
