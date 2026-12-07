// MR bubble designs: yarn, parcel box, tuna can and fish. Pure drawing, no state.
// draw(style, { t, a, x, h }) → SVG art plus where the (HTML) MR list goes on it.
//   t: seconds, a: entrance 0..1, x: exit 0..1, h: height of the list in px
// Coordinates are window px horizontally; vertically 0 is the bottom of the bubble and up is negative.
(() => {
const INK = '#1f1d1c';
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const seg = (v, a, b) => clamp01((v - a) / (b - a));
const lerp = (a, b, p) => a + (b - a) * p;
const io = (p) => 0.5 - Math.cos(Math.PI * p) / 2;
const out = (p) => 1 - (1 - p) ** 3;
const back = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2);
function bounceOut(p) {
  const n = 7.5625, d = 2.75;
  if (p < 1 / d) return n * p * p;
  if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75;
  if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375;
  return n * (p -= 2.625 / d) * p + 0.984375;
}

// Same crayon look as the cat (see the filter in rig.js).
const FILTER = `<defs><filter id="bubbleCrayon" x="-10%" y="-15%" width="120%" height="130%">
  <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="disp"/>
  <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="9" result="g"/>
  <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 5 -3.3" result="gw"/>
  <feComposite in="gw" in2="disp" operator="in" result="speck"/>
  <feMerge><feMergeNode in="disp"/><feMergeNode in="speck"/></feMerge></filter></defs>`;
const crayon = (s) => `<g filter="url(#bubbleCrayon)" stroke-linejoin="round" stroke-linecap="round">${s}</g>`;

// ---------- yarn: a ball rolls around and its thread becomes the frame ----------
// The thread colour can be changed in the settings window; the shading follows from it.
const YARN_DEFAULT = '#f48a9a';
let wool = { base: YARN_DEFAULT, twist: '#cf5f74', light: '#ffc0ca' };
function setYarnColor(hex) {
  if (!/^#[0-9a-f]{6}$/.test(hex)) return;
  if (hex === YARN_DEFAULT) { wool = { base: hex, twist: '#cf5f74', light: '#ffc0ca' }; return; }
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (to, k) => `rgb(${c.map((n) => Math.round(lerp(n, to, k))).join(' ')})`;
  const dark = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 < 70; // on very dark wool the twist must be lighter to show
  wool = { base: hex, twist: dark ? mix(255, 0.28) : mix(0, 0.24), light: mix(255, 0.5) };
}
const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
function yarn({ a, x, h }) {
  const B = -8, T = B - h - 25, L = 22, R = 264, r = 18;
  const C = wool.base, CD = wool.twist;
  const d = `M${R - 6} ${B} H${L + r} Q${L} ${B} ${L} ${B - r} V${T + r} Q${L} ${T} ${L + r} ${T} H${R - r} Q${R} ${T} ${R} ${T + r} V${B - 8}`;
  probe.setAttribute('d', d);
  const len = probe.getTotalLength();
  const p = io(seg(a, 0.12, 1)) * (1 - io(seg(x, 0, 0.75))); // how much thread is laid out
  const q = probe.getPointAtLength(len * p);
  const roll = (1 - out(seg(a, 0, 0.14))) * 70 + seg(x, 0.75, 1) ** 2 * 80; // in from / out to the right
  const dash = `stroke-dasharray="${len * p} ${len + 9}"`;
  let twist = '';
  for (let s = 5; s < len * p - 4; s += 8) {
    const u = probe.getPointAtLength(s), v = probe.getPointAtLength(s + 1);
    const an = Math.atan2(v.y - u.y, v.x - u.x) + 0.9, cx = Math.cos(an) * 2.6, cy = Math.sin(an) * 2.6;
    twist += `M${u.x - cx} ${u.y - cy} L${u.x + cx} ${u.y + cy} `;
  }
  const end = `M${R + 10} ${B + 13} q10 8 3 14 t6 9`;
  const shown = seg(p, 0.75, 1);
  return {
    list: { x: L + 14, y: T + 12, w: R - L - 30 }, close: { x: R - 3, y: T + 3 }, listOpacity: shown,
    art: `<rect x="${L}" y="${T}" width="${R - L}" height="${B - T}" rx="${r}" fill="#fff" opacity="${shown}"/>` + crayon(
      (p > 0.01 ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="9.5" ${dash}/>
        <path d="${d}" fill="none" stroke="${C}" stroke-width="5.6" ${dash}/><path d="${twist}" fill="none" stroke="${CD}" stroke-width="1.5"/>` : '') +
      (p > 0.97 ? `<path d="${end}" fill="none" stroke="${INK}" stroke-width="7"/><path d="${end}" fill="none" stroke="${C}" stroke-width="3.6"/>` : '') +
      `<g transform="translate(${q.x + roll} ${q.y}) rotate(${len * p * 3 + roll * 4})">
        <circle r="17" fill="${C}" stroke="${INK}" stroke-width="3.6"/>
        <g fill="none" stroke="${CD}" stroke-width="2.1"><path d="M-14 -6 Q0 -16 13 -7 M-16 1 Q0 -9 16 0 M-14 8 Q0 -2 14 7"/>
        <path d="M-5 14 Q-12 2 -4 -14 M3 15 Q-3 4 5 -15" stroke="${wool.light}"/></g></g>`),
  };
}

// ---------- parcel box: drops in, the flaps open; the list is the shipping label ----------
function box({ a, x, h }) {
  const B = 0, T = B - h - 35, L = 24, R = 276, H = B - T;
  const open = back(seg(a, 0.65, 1)) * (1 - io(seg(x, 0, 0.35)));
  const dy = lerp(-340, 0, bounceOut(seg(a, 0, 0.65))) - seg(x, 0.4, 1) ** 2 * 340;
  const flap = (s) => {
    const hx = s < 0 ? L : R;
    const ex = hx + s * lerp(-122, 18, open), ey = T - lerp(3, 15, open) - Math.sin(Math.PI * clamp01(open)) * 28;
    return `<path d="M${hx} ${T} L${ex} ${ey} L${ex - s * lerp(0, 70, open)} ${ey - open} L${hx - s * lerp(2, 62, open)} ${T} Z" fill="${s < 0 ? '#e6b87d' : '#e0af70'}" stroke="${INK}" stroke-width="3.6"/>`;
  };
  return {
    list: { x: L + 19, y: T + 17, w: R - L - 60 }, close: { x: R - 13, y: T + 12 },
    transform: `translateY(${dy}px)`,
    art: crayon(
      (open > 0.05 ? `<path d="M${L + 8} ${T} L${L + 22} ${T - 11 * open} H${R - 22} L${R - 8} ${T} Z" fill="#8d602f" stroke="${INK}" stroke-width="3"/>` : '') +
      `<path d="M${L} ${T} H${R} L${R - 3} ${B} H${L + 3} Z" fill="#d9a566" stroke="${INK}" stroke-width="4"/>` +
      (open > 0.05 ? flap(-1) + flap(1) : `<path d="M${L} ${T} L${L + 4} ${T - 6} H${R - 4} L${R} ${T} Z" fill="#e6b87d" stroke="${INK}" stroke-width="3"/>`) +
      `<path d="M${L + 6} ${B - 5} H${R - 6}" stroke="#b98243" stroke-width="2.4"/>
       <rect x="139" y="${T}" width="22" height="9" fill="#f2dcae" stroke="#b98243" stroke-width="1.4"/>
       <rect x="${L + 13}" y="${T + 11}" width="${R - L - 26}" height="${H - 21}" rx="5" fill="#fffdf6" stroke="${INK}" stroke-width="2.4"/>
       <g transform="translate(${R - 27} ${B - 26}) rotate(14)" fill="#f3b5aa"><ellipse cx="0" cy="3" rx="5" ry="4"/><circle cx="-5.5" cy="-2.5" r="2"/><circle cx="-2" cy="-5.5" r="2.1"/><circle cx="2.2" cy="-5.5" r="2.1"/><circle cx="5.7" cy="-2.5" r="2"/></g>`),
  };
}

// ---------- tuna can: pops up, the lid opens; the list is the label ----------
function can({ a, x, h }) {
  const B = -10, T = B - h - 31, L = 22, R = 278, m = 150, rx = 128, ry = 11;
  const lid = back(seg(a, 0.6, 1)) * (1 - io(seg(x, 0, 0.35)));
  const scale = Math.max(0.001, back(seg(a, 0, 0.5)) * (1 - io(seg(x, 0.45, 1))));
  const shake = seg(a, 0.45, 0.65), dx = Math.sin(shake * Math.PI * 6) * 2 * (1 - shake);
  const lidRy = lerp(ry, 20, lid), lidY = lerp(T, T - ry - 19, lid);
  const band = (y) => `<path d="M${L + 1} ${y} A${rx} ${ry} 0 0 0 ${R - 1} ${y}" fill="none" stroke="#3f8fc9" stroke-width="5"/>`;
  return {
    list: { x: L + 13, y: T + 22, w: R - L - 58 }, close: { x: R - 9, y: T + 17 },
    transform: `translateX(${dx}px) scale(${scale})`,
    art: crayon(`<path d="M${L} ${T} V${B} A${rx} ${ry} 0 0 0 ${R} ${B} V${T} Z" fill="#cfd6da" stroke="${INK}" stroke-width="4"/>
      <path d="M${L + 1} ${T + 7} A${rx} ${ry} 0 0 0 ${R - 1} ${T + 7} V${B - 5} A${rx} ${ry} 0 0 1 ${L + 1} ${B - 5} Z" fill="#fff"/>
      ${band(T + 9)}${band(B - 6)}
      <g transform="translate(${R - 28} ${(T + B) / 2 + 11})"><path d="M-13 0 Q-3 -10 8 0 Q-3 10 -13 0 Z M6 0 L15 -6 V6 Z" fill="#7cc0ea" stroke="${INK}" stroke-width="2"/><circle cx="-7" cy="-1.2" r="1.3" fill="${INK}"/></g>
      <ellipse cx="${m}" cy="${T}" rx="${rx}" ry="${ry}" fill="#e9edef" stroke="${INK}" stroke-width="3.6"/>
      ${lid > 0.03 ? `<ellipse cx="${m}" cy="${T}" rx="${rx - 8}" ry="${ry - 3.5}" fill="#eea58f" stroke="${INK}" stroke-width="2"/>
        <path d="M70 ${T - 1} q10 -5 22 0 M112 ${T + 3} q12 -5 24 0 M150 ${T - 2} q12 -5 24 0 M190 ${T + 2} q12 -5 24 -1" fill="none" stroke="#c9735c" stroke-width="2"/>` : ''}
      <ellipse cx="${m}" cy="${lidY}" rx="${lerp(rx - 6, rx - 22, lid)}" ry="${lidRy - 3}" fill="#dfe5e8" stroke="${INK}" stroke-width="3.2"/>
      <ellipse cx="${m}" cy="${lidY}" rx="${lerp(rx - 20, rx - 38, lid)}" ry="${lidRy - 7}" fill="none" stroke="#a9b4ba" stroke-width="1.8"/>
      <ellipse cx="${m}" cy="${lidY - lerp(0, 4, lid)}" rx="10" ry="${lerp(3, 6, lid)}" fill="#f3f6f7" stroke="${INK}" stroke-width="2.4"/>`),
  };
}

// ---------- fish: swims in; when everything is read it gets eaten down to the bones ----------
function fish({ t, a, x, h }) {
  const B = -2, T = B - h - 37, m = (T + B) / 2, H = B - T;
  const C = '#8fcdf0', CD = '#4d9fd0';
  const e = out(seg(a, 0, 0.8));
  const bone = io(seg(x, 0.05, 0.4)), drop = seg(x, 0.68, 1);
  const body = `M8 ${m + 3} C18 ${T + 14} 44 ${T} 88 ${T} H184 C218 ${T} 236 ${m - 16} 250 ${m - 7} V${m + 7} C236 ${m + 16} 218 ${B} 184 ${B} H88 C44 ${B} 18 ${B - 12} 8 ${m + 3} Z`;
  // The tail wags while swimming in, then only now and then, so a waiting bubble costs no redraws.
  const lazy = (t % 6) / 1.6;
  const wag = a < 1 ? Math.sin(t * 22) * 9 * (1 - seg(a, 0.75, 1)) : x === 0 && lazy < 1 ? Math.sin(lazy * Math.PI * 4) * 6 * Math.sin(lazy * Math.PI) : 0;
  const tail = `<g transform="rotate(${wag.toFixed(1)} 248 ${m})"><path d="M245 ${m - 7} C259 ${m - 12} 270 ${m - 27} 290 ${m - 29} C283 ${m - 12} 283 ${m + 12} 290 ${m + 29} C270 ${m + 27} 259 ${m + 12} 245 ${m + 7} Z" fill="${bone > 0.1 ? '#fff' : C}" stroke="${INK}" stroke-width="4"/>
    <path d="M262 ${m - 7} L278 ${m - 16} M264 ${m} H277 M262 ${m + 7} L278 ${m + 16}" fill="none" stroke="${CD}" stroke-width="2.2"/></g>`;
  const flesh = () => `<path d="M112 ${T + 1} C122 ${T - 15} 150 ${T - 19} 174 ${T - 13} C168 ${T - 8} 168 ${T - 4} 172 ${T + 1} Z" fill="${C}" stroke="${INK}" stroke-width="3.8"/>
    <path d="M128 ${T - 3} L136 ${T - 10} M144 ${T - 3} L152 ${T - 11}" stroke="${CD}" stroke-width="2.2"/>
    <path d="M120 ${B - 1} C124 ${B + 8} 136 ${B + 11} 148 ${B + 9} C144 ${B + 5} 146 ${B + 2} 148 ${B - 1} Z" fill="${C}" stroke="${INK}" stroke-width="3.4"/>
    <clipPath id="fishBody"><path d="${body}"/></clipPath><path d="${body}" fill="#fff"/>
    <g clip-path="url(#fishBody)"><path d="M0 ${T - 5} H256 V${B + 5} H234 C242 ${m} 226 ${T + 10} 184 ${T + 8} H88 C70 ${T + 9} 58 ${m - 12} 56 ${m + 3} C55 ${m + 12} 58 ${B - 8} 66 ${B + 4} H0 Z" fill="${C}"/>
      <path d="M56 ${T + 12} Q46 ${m} 57 ${B - 11}" fill="none" stroke="${CD}" stroke-width="2.8"/>
      <path d="M100 ${T + 3} q5 4 10 0 q5 4 10 0 q5 4 10 0 q5 4 10 0 q5 4 10 0 q5 4 10 0 q5 4 10 0" fill="none" stroke="${CD}" stroke-width="2"/></g>
    <path d="${body}" fill="none" stroke="${INK}" stroke-width="4.2"/>
    <circle cx="34" cy="${m - 5}" r="6.8" fill="#fff" stroke="${INK}" stroke-width="2.8"/><circle cx="33" cy="${m - 4.5}" r="3.1" fill="${INK}"/>
    <path d="M11 ${m + 6} Q18 ${m + 11} 24 ${m + 8}" fill="none" stroke="${INK}" stroke-width="2.8"/><ellipse cx="40" cy="${m + 9}" rx="4.6" ry="2.8" fill="#f7a3ae"/>`;
  const bones = () => {
    let ribs = `M60 ${m} H248 `;
    for (let i = 0; i < 7; i++) {
      const X = 84 + i * 23, r = (H / 2 - 6) * (1 - Math.abs(i - 2) * 0.11);
      ribs += `M${X} ${m} Q${X + 7} ${m - r / 2} ${X + 2} ${m - r} M${X} ${m} Q${X + 7} ${m + r / 2} ${X + 2} ${m + r} `;
    }
    return `<path d="${ribs}" fill="none" stroke="${INK}" stroke-width="9"/><path d="${ribs}" fill="none" stroke="#fff" stroke-width="4"/>
      <path d="M8 ${m + 3} C16 ${T + 16} 38 ${T + 6} 60 ${T + 10} Q48 ${m} 60 ${B - 10} C38 ${B - 6} 16 ${B - 14} 8 ${m + 3} Z" fill="#fff" stroke="${INK}" stroke-width="4"/>
      <path d="M29 ${m - 10} l9 9 m0 -9 l-9 9" stroke="${INK}" stroke-width="3"/><path d="M12 ${m + 6} Q18 ${m + 10} 24 ${m + 8}" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
  };
  // eaten from the tail towards the head, along a bitten wavy edge
  const bite = lerp(320, -14, bone);
  const list = { x: 62, y: T + 18, w: 172 };
  return {
    list, close: { x: 205, y: T + 2 }, listClipRight: bone > 0 ? Math.max(0, list.x + list.w - bite + 6) : 0,
    opacity: 1 - seg(x, 0.8, 1),
    transform: `translate(${lerp(330, 0, e)}px, ${-Math.sin(Math.PI * seg(a, 0, 0.8)) * 14 + drop * drop * 36}px) rotate(${(1 - e) * 14 + drop * 8}deg)`,
    wag: wag.toFixed(1),
    art: (bone > 0 ? `<defs><clipPath id="fishBite"><path d="M-60 ${T - 60} H${bite} ${'q-12 22 0 40 t0 40 t0 40 t0 40 t0 40 t0 40 t0 40 t0 40'} H-60 Z"/></clipPath></defs>` : '') +
      crayon((bone > 0 ? bones() : '') + tail) +
      (bone < 1 ? `<g${bone > 0 ? ' clip-path="url(#fishBite)"' : ''}>${crayon(flesh())}</g>` : ''),
  };
}

const STYLES = { yarn, box, can, fish };
window.Bubbles = {
  YARN_DEFAULT,
  setYarnColor,
  has: (style) => Object.hasOwn(STYLES, style),
  draw: (style, p) => { const d = STYLES[style](p); return { ...d, art: FILTER + d.art }; },
};
})();
