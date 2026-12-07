// Yarn colour settings: a paint-style picker. Every change is applied and saved right away.
const api = window.meow || {}; // empty when previewed in a plain browser
const $ = (id) => document.getElementById(id);
const DEFAULT = window.Bubbles.YARN_DEFAULT;
const SWATCHES = [
  DEFAULT, '#e5484d', '#f2803a', '#f6c945', '#8ccf5a', '#3cb488', '#62c3e8', '#4c7ff0', '#9a6be0', '#e07ad0',
  '#ffc9d3', '#f7b89b', '#fbe6a6', '#cfe8b0', '#b5e3d8', '#bfe0f7', '#c9c4f5', '#8d6748', '#9aa0a6', '#f5f1e8',
];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// hue is kept separately from rgb, so it survives passing through grey, black or white
let hsv = { h: 0, s: 0, v: 0 }, rgb = [0, 0, 0];
const toHex = (c) => '#' + c.map((n) => n.toString(16).padStart(2, '0')).join('');
const fromHex = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
function hsvToRgb({ h, s, v }) {
  const f = (n) => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); };
  return [f(5), f(3), f(1)];
}
function rgbToHsv([r, g, b]) {
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  let h = hsv.h;
  if (d) h = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  return { h, s: max ? d / max : hsv.s, v: max / 255 };
}

function render(save = true, typing = null) {
  const hex = toHex(rgb);
  window.Bubbles.setYarnColor(hex);
  $('preview').firstElementChild.innerHTML = window.Bubbles.draw('yarn', { t: 0, a: 1, x: 0, h: 20 }).art;
  $('pad').style.background = `linear-gradient(0deg, #000, transparent), linear-gradient(90deg, #fff, hsl(${hsv.h} 100% 50%))`;
  const dot = $('pad').firstElementChild;
  dot.style.left = `${hsv.s * 100}%`;
  dot.style.top = `${(1 - hsv.v) * 100}%`;
  dot.style.background = hex;
  $('hue').value = hsv.h;
  ['r', 'g', 'b'].forEach((k, i) => {
    const end = (n) => toHex(rgb.map((c, j) => (j === i ? n : c)));
    $(k).value = rgb[i];
    $(k).style.background = `linear-gradient(90deg, ${end(0)}, ${end(255)})`;
    if (typing !== $(`${k}n`)) $(`${k}n`).value = rgb[i]; // don't rewrite the field being typed in
  });
  if (typing !== $('hex')) $('hex').value = hex;
  for (const b of $('swatches').children) b.classList.toggle('on', b.dataset.c === hex);
  $('reset').disabled = hex === DEFAULT;
  if (save && api.setYarnColor) api.setYarnColor(hex);
}
function setHsv(next) { hsv = { ...hsv, ...next }; rgb = hsvToRgb(hsv); render(); }
function setRgb(next, save, typing) { rgb = next; hsv = rgbToHsv(rgb); render(save, typing); }

// saturation / brightness pad
const pad = $('pad');
function pickAt(e) {
  const r = pad.getBoundingClientRect(), bw = pad.clientLeft;
  setHsv({ s: clamp((e.clientX - r.left - bw) / pad.clientWidth, 0, 1), v: 1 - clamp((e.clientY - r.top - bw) / pad.clientHeight, 0, 1) });
}
pad.addEventListener('pointerdown', (e) => { if (e.button === 0) { pad.setPointerCapture(e.pointerId); pickAt(e); } });
pad.addEventListener('pointermove', (e) => { if (pad.hasPointerCapture(e.pointerId)) pickAt(e); });
pad.addEventListener('keydown', (e) => {
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (!d) return;
  e.preventDefault();
  setHsv({ s: clamp(hsv.s + d[0] * 0.02, 0, 1), v: clamp(hsv.v + d[1] * 0.02, 0, 1) });
});
$('hue').addEventListener('input', (e) => setHsv({ h: Number(e.target.value) % 360 }));

['r', 'g', 'b'].forEach((k, i) => {
  const put = (n, typing) => setRgb(rgb.map((c, j) => (j === i ? clamp(Math.round(n), 0, 255) : c)), true, typing);
  $(k).addEventListener('input', (e) => put(Number(e.target.value)));
  $(`${k}n`).addEventListener('input', (e) => { if (e.target.value !== '') put(Number(e.target.value), e.target); });
  $(`${k}n`).addEventListener('change', () => render(false)); // show the clamped value
});
$('hex').addEventListener('input', (e) => {
  const x = e.target.value.trim().replace(/^#?/, '#').toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(x)) setRgb(fromHex(x), true, e.target);
});
$('hex').addEventListener('change', () => render(false));

for (const c of SWATCHES) {
  const b = document.createElement('button');
  b.dataset.c = c;
  b.style.background = c;
  b.title = c === DEFAULT ? '기본 분홍' : c;
  b.addEventListener('click', () => setRgb(fromHex(c)));
  $('swatches').append(b);
}
$('reset').addEventListener('click', () => setRgb(fromHex(DEFAULT)));
$('close').addEventListener('click', () => window.close());
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.close(); });

setRgb(fromHex(DEFAULT), false);
if (api.getInfo) api.getInfo().then((i) => setRgb(fromHex(i.yarnColor || DEFAULT), false));
