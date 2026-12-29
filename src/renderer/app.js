// The cat's brain: smooth tweens between rig poses, a posture graph so every change
// goes through natural in-between motions, walking around the screen, and MR reactions.
const { POSES, FACE, EXTRA, renderCat, STRIDE, setChar } = window.Rig;
const qsChar = new URLSearchParams(location.search).get('char');
let character = window.Characters.CHARACTERS[qsChar] ? qsChar : window.Characters.DEFAULT_CHARACTER;
setChar(character);
const catEl = document.getElementById('cat');
const stage = document.getElementById('stage');
const bubble = document.getElementById('bubble');
const listEl = document.getElementById('list');
const artEl = document.getElementById('bubbleArt');
const api = window.meow || {}; // empty when previewed in a plain browser

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const easeIO = (p) => 0.5 - Math.cos(Math.PI * p) / 2;
const easeOut = (p) => 1 - (1 - p) * (1 - p);

// ---------- state & tweening ----------
const S = { ...POSES.sit, ...FACE, ...EXTRA };
let posture = 'sit';
const tweens = [];

function anim(target, ms, ease = easeIO) {
  return new Promise((resolve) => {
    const from = {};
    for (const k in target) from[k] = S[k];
    for (const tw of tweens) for (const k in target) delete tw.to[k];
    tweens.push({ from, to: { ...target }, t0: performance.now(), ms: Math.max(1, ms), ease, resolve });
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Cancelable scripts: starting a new run invalidates awaits of the previous one.
class Cancel extends Error {}
let runId = 0;
function ctx(id, speed = 1) {
  const guard = () => { if (id !== runId) throw new Cancel(); };
  return {
    speed,
    to: async (target, ms, ease) => { await anim(target, ms * speed, ease); guard(); },
    pose: async (name, ms, extra = {}, ease) => { await anim({ ...POSES[name], ...extra }, ms * speed, ease); guard(); },
    wait: async (ms) => { await sleep(ms * speed); guard(); },
    // wait until the cursor is off the cat and its bubble
    still: async () => { while (held()) await sleep(50); guard(); },
    guard,
  };
}

// While the cursor is on the cat or the MR bubble the cat keeps still, so messages can be read and clicked:
// it finishes the motion it is in, starts nothing new, and a walk pauses. MR reactions still play.
const over = { any: false, bubble: false, left: -Infinity };
const HOLD_MS = 200; // the cursor may cross the gap between the cat and the bubble
const held = () => over.any || performance.now() - over.left < HOLD_MS;
let turnTarget = null; // direction a turn in progress is heading to
let leaving = false; // saying goodbye before quitting: nothing may interrupt it any more

function run(fn, speed = 1) {
  if (leaving) return new Promise(() => {});
  const id = ++runId;
  walk = null;
  // Freeze whatever the previous script was animating, right where it is. Otherwise its
  // tweens keep running and the body can end up in a pose that `posture` doesn't know about.
  for (const tw of tweens.splice(0)) tw.resolve();
  waving = false;
  dozing = false;
  S.tongue = 0;
  // Transient motions must not stay frozen halfway. Let them finish naturally first:
  // a turn completes toward where it was heading, walking legs settle, then the new script starts.
  const settle = [];
  if (Math.abs(S.dir) < 0.999) {
    const target = turnTarget ?? (S.dir >= 0 ? 1 : -1);
    const ms = 140 + 340 * (Math.abs(target - S.dir) / 2);
    settle.push(anim({ dir: target }, ms, easeOut));
  }
  turnTarget = null;
  if (S.gait > 0.01) settle.push(anim({ gait: 0 }, 300));
  const start = settle.length ? Promise.all(settle) : Promise.resolve();
  return start
    .then(() => { if (id !== runId) throw new Cancel(); return fn(ctx(id, speed)); })
    .catch((e) => { if (!(e instanceof Cancel)) console.error(e); });
}

// ---------- posture graph ----------
const EDGES = {
  sleep: { loaf: wakeUp },
  loaf: { sleep: doze, stand: stretchUp, sit: async (c) => { await c.pose('sit', 1100, { eye: 1 }); } },
  sit: { stand: async (c) => { await c.pose('stand', 900); }, loaf: async (c) => { await c.pose('loaf', 1300); } },
  stand: { sit: async (c) => { await c.pose('sit', 1000); }, loaf: lieDown },
};

function path(from, to) {
  const q = [[from]];
  const seen = new Set([from]);
  while (q.length) {
    const p = q.shift();
    const last = p[p.length - 1];
    if (last === to) return p;
    for (const n of Object.keys(EDGES[last] || {})) if (!seen.has(n)) { seen.add(n); q.push([...p, n]); }
  }
  return [from];
}
// Which named posture is the body closest to right now?
const POSTURE_POSE = { sleep: 'curl', loaf: 'loaf', sit: 'sit', stand: 'stand' };
function nearestPosture() {
  const keys = ['hx', 'hy', 'cx', 'cy', 'headX', 'headY', 'fnx', 'fny'];
  let best = 'sit', bestD = Infinity;
  for (const [name, pose] of Object.entries(POSTURE_POSE)) {
    const d = keys.reduce((n, k) => n + (S[k] - POSES[pose][k]) ** 2, 0);
    if (d < bestD) { bestD = d; best = name; }
  }
  return best;
}

async function goTo(c, target) {
  if (!EDGES[posture]) {
    // A transition was interrupted: settle into the nearest real posture first.
    const near = nearestPosture();
    await c.pose(POSTURE_POSE[near], 600);
    posture = near;
  }
  const p = path(posture, target);
  for (let i = 1; i < p.length; i++) {
    if (c.idle) await c.still();
    posture = 'moving'; // until this edge finishes, we're between postures
    await EDGES[p[i - 1]][p[i]](c);
    posture = p[i];
  }
  // Make sure the body really matches the target (cheap no-op when it already does).
  await c.pose(POSTURE_POSE[target], 250);
}

async function wakeUp(c) {
  const fast = c.speed < 0.7;
  if (fast) {
    await c.to({ eye: 1, pupil: 0.9, ear: 1 }, 300);
    await c.pose('loaf', 600, { eye: 1 });
    return;
  }
  await c.wait(400);
  await c.to({ eye: 0.3 }, 600); await c.to({ eye: 0 }, 400); await c.wait(700);
  await c.to({ eye: 0.45 }, 700); await c.to({ eye: 0.12 }, 350); await c.wait(300);
  await Promise.all([c.pose('loaf', 1800), c.to({ eye: 0.6 }, 900)]);
  await c.to({ mouth: 1, eye: 0.05, ear: -0.4 }, 700); await c.wait(900);
  await c.to({ mouth: 0, eye: 0.8, ear: 0 }, 600);
}
let dozing = false; // true while falling asleep (eyes drooping), until the nap starts
async function doze(c) {
  dozing = true;
  await Promise.all([c.pose('curl', 2000), c.to({ eye: 0.55 }, 1200)]);
  await c.wait(900);
  await c.to({ eye: 0.2 }, 1200); await c.to({ eye: 0.45 }, 600); await c.wait(500);
  await c.to({ eye: 0 }, 1800);
  S.tailSway = 0.3;
  dozing = false;
}
async function stretchUp(c) {
  S.tailSway = 1;
  if (c.speed < 0.7) { await c.pose('stand', 700, { eye: 1 }); return; }
  await c.pose('crouch', 800);
  await Promise.all([c.pose('stretch', 1400), c.to({ eye: 0.1, mouth: 0.9 }, 1200)]);
  await c.wait(1300);
  await c.to({ mouth: 0, eye: 0.7 }, 500);
  await c.pose('stand', 1200, { eye: 1 });
}
async function lieDown(c) {
  await c.pose('crouch', 800);
  await c.pose('loaf', 1000);
}

// ---------- idle activities ----------
// Rolling share of time spent asleep over roughly the last 30 minutes.
const SLEEP_TAU = 30 * 60;
let sleepAcc = 0, timeAcc = 0;
function trackSleep(dt) {
  const k = Math.exp(-dt / SLEEP_TAU);
  sleepAcc = sleepAcc * k + (posture === 'sleep' ? dt : 0);
  timeAcc = timeAcc * k + dt;
}
function sleepShare() { return timeAcc > 60 ? sleepAcc / timeAcc : 0.6; }

const ACTIVITIES = [
  { name: 'nap', w: 3 }, { name: 'sit', w: 3 }, { name: 'groom', w: 2 }, { name: 'walk', w: 4 }, { name: 'loaf', w: 2 },
];
let lastActivity = null;

async function hold(c, ms) {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    await c.wait(rand(1800, 4000));
    if (posture === 'sleep' || held()) continue;
    const r = Math.random();
    if (r < 0.3) { await c.to({ headRot: rand(-10, 10) }, 900); }
    else if (r < 0.5) { await c.to({ headRot: 0 }, 800); }
    else if (r < 0.65) { await c.to({ eye: 0.15 }, 600); await c.wait(500); await c.to({ eye: 1 }, 500); } // slow blink = "I love you"
    else if (r < 0.75) { await c.to({ ear: -0.6 }, 120); await c.to({ ear: 0 }, 200); } // ear twitch
  }
}

async function groom(c) {
  await goTo(c, 'sit');
  const lift = { fnx: S.headX + 4, fny: S.headY + 22 };
  await Promise.all([c.to({ ...lift, headRot: 14, eye: 0 }, 700), c.to({ headY: POSES.sit.headY + 4 }, 700)]);
  S.tongue = 1;
  for (let i = 0; i < 5 && !held(); i++) {
    await c.to({ fny: lift.fny - 3, headRot: 18 }, 280);
    await c.to({ fny: lift.fny + 1, headRot: 12 }, 280);
  }
  S.tongue = 0;
  // wipe the face with the licked paw
  for (let i = 0; i < 3 && !held(); i++) {
    await c.to({ fnx: S.headX + 10, fny: S.headY - 2, headRot: -6 }, 380);
    await c.to({ fnx: lift.fnx, fny: lift.fny, headRot: 10 }, 380);
  }
  await c.pose('sit', 800, { eye: 1 });
}

// Walking moves the whole window along the screen.
let walk = null; // { remaining, dir }
async function walkAround(c) {
  await goTo(c, 'stand');
  const legs = Math.floor(rand(1, 4));
  for (let i = 0; i < legs; i++) {
    await c.still();
    const g = api.getGeom ? await api.getGeom() : { x: 500, minX: 0, maxX: 1000 };
    c.guard();
    let target = rand(g.minX, g.maxX);
    if (Math.abs(target - g.x) < 80) target = g.x + (target > g.x ? 150 : -150);
    target = Math.max(g.minX, Math.min(g.maxX, target));
    const dir = target > g.x ? 1 : -1;
    if (dir !== Math.sign(S.dir)) await turn(c, dir);
    await c.to({ gait: 1, headRot: 0 }, 350);
    await new Promise((resolve) => { walk = { remaining: Math.abs(target - g.x), dir, resolve, id: runId }; });
    c.guard();
    await c.to({ gait: 0 }, 400);
    api.dragEnd && api.dragEnd();
    await c.wait(rand(1500, 4000));
    if (Math.random() < 0.35 && !held()) { await c.to({ headRot: rand(-12, 12) }, 700); await c.wait(1200); await c.to({ headRot: 0 }, 600); }
  }
}
async function turn(c, dir) {
  turnTarget = dir;
  await c.to({ dir: dir * 0.05 }, 220, easeIO);
  await c.to({ dir }, 260, easeOut);
  turnTarget = null;
}

let idleRun = 0; // runId of the idle loop: any other run is a reaction, petting, being carried...
async function idleLoop() {
  await run(async (c) => {
    c.idle = true;
    idleRun = runId;
    // An interrupted reaction can leave a face/tail state behind (happy eyes, puffed tail...).
    if (posture !== 'sleep') await resetFace(c, 500);
    else await c.to({ puff: 0, earOut: 0, pupil: FACE.pupil }, 500);
    for (;;) {
      await c.still();
      // Napping weight follows how much the cat actually slept recently (target ~70%).
      const share = sleepShare();
      const napW = share < 0.65 ? 24 : share < 0.72 ? 12 : share < 0.78 ? 4 : 0.5;
      let opts = ACTIVITIES.map((a) => (a.name === 'nap' ? { ...a, w: napW } : a)).filter((a) => a.name !== lastActivity);
      if (posture === 'sleep') opts = opts.filter((a) => a.name !== 'groom'); // wake into something gentle
      let r = Math.random() * opts.reduce((n, a) => n + a.w, 0);
      const a = opts.find((o) => (r -= o.w) <= 0) || opts[0];
      lastActivity = a.name;
      if (a.name === 'nap') { await goTo(c, 'sleep'); await hold(c, rand(90, 200) * 1000); }
      else if (a.name === 'sit') { await goTo(c, 'sit'); await hold(c, rand(8, 18) * 1000); }
      else if (a.name === 'loaf') { await goTo(c, 'loaf'); await hold(c, rand(10, 25) * 1000); }
      else if (a.name === 'groom') { await groom(c); await hold(c, rand(3, 6) * 1000); }
      else if (a.name === 'walk') { await walkAround(c); }
    }
  });
}

// ---------- reactions ----------
async function resetFace(c, ms = 500) { S.tongue = 0; await c.to({ ...FACE, headRot: 0 }, ms); }

function reactOpened(ev) {
  run(async (c) => {
    await c.to({ gait: 0 }, 150);
    if (posture === 'sleep' || posture === 'loaf') {
      await c.to({ eye: 1, pupil: 1, ear: 1 }, 250);
      await goTo(c, 'sit');
    }
    await c.to({ eye: 1, pupil: 1, ear: 1, mouth: 0.5, headRot: 0 }, 250);
    showExclaim();
    bounce('hop');
    await c.wait(3200);
    await resetFace(c, 700);
  }, 0.45).then(resumeIdleSoon);
}

// New commits on an open MR: a little "..." bubble over the head and a curious look.
const thinkEl = document.getElementById('think');
let thinkUntil = 0;
function showThink(ms = 6000) {
  thinkUntil = performance.now() + ms;
  thinkEl.classList.add('show');
}
function reactUpdated() {
  showThink();
  if (posture === 'sleep') {
    // don't wake up: peek with one sleepy eye, then back to sleep
    run(async (c) => { await c.to({ eye: 0.35, ear: 0.5 }, 400); await c.wait(1600); await c.to({ eye: 0, ear: 0 }, 900); }).then(resumeIdleSoon);
    return;
  }
  run(async (c) => {
    await c.to({ gait: 0, ear: 0.7, pupil: 0.75, headRot: 12 }, 350);
    await c.wait(900);
    await c.to({ headRot: -6 }, 500);
    await c.wait(1400);
    await resetFace(c, 600);
  }, 0.8).then(resumeIdleSoon);
}

function reactMerged() {
  run(async (c) => {
    await c.to({ gait: 0 }, 150);
    if (posture !== 'sit') await goTo(c, 'sit');
    await c.pose('beg', 650, { happy: 1, mouth: 1, ear: 1 });
    posture = 'sit';
    confetti(); bounce('jump');
    waving = true;
    await c.wait(1800 / 0.45);
    confetti();
    await c.wait(1500 / 0.45);
    waving = false;
    await c.pose('sit', 900 / 0.45, { ...FACE });
  }, 0.45).then(resumeIdleSoon);
}
let waving = false;

// Quit: wave goodbye, then dive into a hole in the floor. Main closes the app on goodbyeDone.
function goodbye() {
  if (leaving) return;
  pending.length = 0;
  renderBubble();
  thinkEl.classList.remove('show');
  run(async (quick) => {
    if (posture === 'sleep' || posture === 'loaf') await quick.to({ eye: 1 }, 500);
    await goTo(quick, 'sit');
    const c = ctx(runId); // awake and seated: normal speed from here on
    await c.to({ ...FACE, headRot: 0, tailSway: 1 }, 200);
    // one paw up next to the face, waving side to side
    const paw = { fnx: 143, fny: 98 }; // about as long as the leg is when sitting
    await c.to({ ...paw, beans: 1, happy: 1, mouth: 1, ear: 0.6, headRot: -5 }, 380);
    for (let i = 0; i < 4; i++) {
      await c.to({ fnx: paw.fnx + 4, fny: paw.fny + 5, headRot: -7 }, 190);
      await c.to({ fnx: paw.fnx - 5, fny: paw.fny - 4, headRot: -3 }, 190);
    }
    await c.pose('sit', 380, { ...FACE });
    // a hole opens just ahead: get low, eye it, wiggle the rump
    await Promise.all([c.pose('pounce', 600, { shift: -22, pupil: 0.75, ear: 0.5 }), c.to({ hole: 1 }, 450, easeOut)]);
    for (let i = 0; i < 3; i++) { await c.to({ hx: POSES.pounce.hx - 3 }, 90); await c.to({ hx: POSES.pounce.hx + 3 }, 90); }
    // leap in an arc and dive in: front paws, head, body, hind paws
    const UP = 460, FALL = 760, TURN = UP + 270; // nose-down just before the paws reach the hole
    const noseUpThenDown = (q) => (q < 0.2 ? -0.28 * Math.sin((Math.PI * q) / 0.4) : -0.28 + 1.28 * easeIO((q - 0.2) / 0.8));
    await Promise.all([
      c.pose('dive', 340, { ear: -1.5 }, easeOut),
      c.to({ spin: 88 }, TURN, noseUpThenDown),
      c.to({ shift: 53 }, TURN, (q) => q),
      (async () => {
        await c.to({ lift: -88 }, UP, easeOut);
        S.sink = 1;
        await c.to({ lift: 215 }, FALL, (q) => q * q);
      })(),
    ]);
    await c.wait(150);
    await c.to({ hole: 0 }, 260);
    await c.wait(120);
  }, 0.45).then(() => api.goodbyeDone && api.goodbyeDone());
  leaving = true;
}

function pet() {
  run(async (c) => {
    if (posture === 'sleep') {
      await c.to({ eye: 0.3 }, 700); await c.to({ eye: 0.1 }, 400);
      await c.to({ happy: 1, ear: -0.3 }, 300);
      hearts(3);
      await c.wait(2500);
      await c.to({ happy: 0, eye: 0, ear: 0 }, 600);
      return;
    }
    await c.to({ gait: 0, happy: 1, ear: -0.3 }, 250);
    hearts();
    for (let i = 0; i < 3; i++) { await c.to({ headRot: -9 }, 300); await c.to({ headRot: 9 }, 300); }
    await c.to({ happy: 0, headRot: 0, ear: 0 }, 500);
  }).then(resumeIdleSoon);
}

let resumeTimer = null;
function resumeIdleSoon() {
  clearTimeout(resumeTimer);
  const id = runId;
  resumeTimer = setTimeout(() => { if (id === runId) idleLoop(); }, rand(3000, 7000));
}

// ---------- changing into another cat ----------
// With 랜덤 chosen in the menu, the cat turns into another one every now and then. It waits for a quiet moment;
// once started, the change goes on over whatever the cat does, so a sleeping cat just sleeps on.
const MORPH_MS = 3000;
let testing = false; // 테스트 → 랜덤 고앵
const nextChange = () => performance.now() + (testing ? 15 : rand(8, 12) * 60) * 1000;
let changeAt = Infinity; // Infinity: 랜덤 is off
let morph = null; // { from, to, t0 }
function morphFrame(now) {
  if (morph && now - morph.t0 >= MORPH_MS) { morph = null; setChar(character); }
  if (!morph && now >= changeAt && runId === idleRun && !held() && !drag && !leaving) {
    const to = pick(Object.keys(window.Characters.CHARACTERS).filter((id) => id !== character));
    morph = { from: character, to, t0: now };
    character = to;
    changeAt = nextChange();
    api.charChanged && api.charChanged(to);
  }
  return morph && { from: morph.from, to: morph.to, p: easeIO(Math.max(0, now - morph.t0) / MORPH_MS) };
}
// 'now': the first change comes right away, 'test': the same, then every 15 seconds, 'later': at the usual pace
function setRandom(mode) {
  testing = mode === 'test';
  changeAt = mode === 'later' ? nextChange() : 0;
}
function chooseChar(id) { // picked by hand: at once, and no more random changes
  changeAt = Infinity;
  testing = false;
  morph = null;
  character = id;
  setChar(id);
}

// ---------- overlays ----------
function spawn(cls, text, x, y, extra = {}) {
  const el = document.createElement('div');
  el.className = cls;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  for (const [k, v] of Object.entries(extra)) { if (k.startsWith('--')) el.style.setProperty(k, v); else el.style[k] = v; }
  stage.appendChild(el);
  el.addEventListener('animationend', () => el.remove());
  return el;
}
function headPx() {
  const r = catEl.getBoundingClientRect();
  const k = r.width / 200;
  const hx = S.dir >= 0 ? S.headX : 200 - S.headX;
  return { x: r.left + hx * k, y: r.top + S.headY * k, k };
}
function showExclaim() {
  const h = headPx();
  spawn('exclaim', '!', h.x + 18, h.y - 64);
}
let lastZ = 0;
function maybeZzz(now) {
  if (posture !== 'sleep' || S.eye > 0.1 || now - lastZ < 1500) return;
  lastZ = now;
  const h = headPx();
  spawn('zzz', 'z', h.x - 6 * Math.sign(S.dir || 1), h.y - 34, { fontSize: `${12 + Math.random() * 8}px` });
}
function hearts(n = 4) {
  for (let i = 0; i < n; i++) {
    setTimeout(() => { const h = headPx(); spawn('heart', '♥', h.x - 10 + Math.random() * 20, h.y - 40); }, i * 200);
  }
}
function confetti() {
  const h = headPx();
  const colors = ['#ff5a4e', '#ffc53d', '#3cc46b', '#4c8bf5', '#9b59d0', '#ff8ad8'];
  for (let i = 0; i < 40; i++) {
    const ang = Math.random() * Math.PI - Math.PI;
    const dist = 60 + Math.random() * 90;
    spawn('confetti', '', h.x, h.y, {
      background: colors[i % colors.length],
      '--dx': `${Math.cos(ang) * dist}px`, '--dy': `${Math.sin(ang) * dist + 40}px`,
      animationDelay: `${Math.random() * 0.2}s`,
    });
  }
}
function bounce(cls) {
  catEl.classList.remove('jump', 'hop');
  void catEl.offsetWidth;
  catEl.classList.add(cls);
  catEl.addEventListener('animationend', () => catEl.classList.remove(cls), { once: true });
}

// ---------- frame loop ----------
let last = performance.now();
let phase = 0;
let moveAcc = 0;
let lastDraw = 0;
const GAIT_PERIOD = 1.0; // seconds per stride cycle
const PX_PER_UNIT = 0.95; // #cat is 190px for a 200-unit viewBox

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;

  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    const p = Math.min(1, (now - tw.t0) / tw.ms);
    const e = tw.ease(p);
    for (const k in tw.to) S[k] = tw.from[k] + (tw.to[k] - tw.from[k]) * e;
    if (p >= 1) { tweens.splice(i, 1); tw.resolve(); }
  }

  trackSleep(dt);
  if (S.gait > 0.01) phase = (phase + dt / GAIT_PERIOD) % 1;
  if (walk) {
    if (walk.id !== runId) { walk = null; }
    else {
      // slow to a stop while the cursor is on the cat, then walk on
      S.gait = Math.max(0, Math.min(1, S.gait + (held() ? -dt : dt) / 0.3));
      const speed = (STRIDE / (0.6 * GAIT_PERIOD)) * PX_PER_UNIT * S.gait;
      const step = Math.min(walk.remaining, speed * dt);
      walk.remaining -= step;
      moveAcc += step * walk.dir;
      const whole = Math.trunc(moveAcc);
      if (whole) { api.dragMove && api.dragMove(whole, 0); moveAcc -= whole; }
      if (walk.remaining <= 0.5) { const w = walk; walk = null; w.resolve(); }
    }
  }

  const t = now / 1000;
  const view = { ...S };
  // procedural layers on top of the tweened pose
  if (S.eye > 0.6 && S.happy < 0.5) {
    const cyc = t % 5.3;
    if (cyc < 0.18) view.eye = S.eye * Math.abs(cyc / 0.09 - 1);
  }
  if (waving) {
    view.fny = S.fny + Math.sin(t * 14) * 7;
    view.ffy = S.ffy + Math.sin(t * 14 + 1.5) * 7;
  }
  if (posture !== 'sleep') view.tailSway = S.tailSway * (1 + S.gait);

  // ~30fps is plenty for a desk pet
  if (now - lastDraw > 33) {
    catEl.innerHTML = renderCat(view, t, phase, morphFrame(now));
    bubbleFrame(now);
    lastDraw = now;
  }
  maybeZzz(now);
  if (thinkEl.classList.contains('show')) {
    if (now > thinkUntil) thinkEl.classList.remove('show');
    else {
      const h = headPx();
      thinkEl.style.left = `${h.x - thinkEl.offsetWidth / 2 + 6}px`;
      thinkEl.style.top = `${h.y - 34 * h.k - thinkEl.offsetHeight - 4}px`;
    }
  }
  requestAnimationFrame(frame);
}

// ---------- MR bubble ----------
const pending = [];
const MAX_SHOWN = 4;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

// The bubble always finishes what it is doing: hidden → in → shown → out → hidden. renderBubble only
// says what should be on it (null = nothing); bubbleFrame gets there without cutting an animation short.
const IN_MS = { yarn: 1400, box: 1100, can: 1100, fish: 1100 }, OUT_MS = 1300;
const bub = { phase: 'hidden', style: 'fish', t0: 0, h: 0, y: 0, at: 0, key: '' };
let bubbleHtml = null;
const TAIL_H = 26; // how far the tail of the cat-shaped tooltip hangs below its body
// Height of the bubble's bottom edge above the window bottom. It follows the head, so the bubble sits lower
// over a sleeping cat; the edge is halfway between the tooltip's tail tip and the bottom of its body.
const bubbleBottom = () => catEl.offsetHeight - (S.headY - 42) * PX_PER_UNIT + TAIL_H / 2;
let bubbleStyle = 'fish'; // chosen in the menu; a visible bubble leaves first, then returns in the new style

function bubbleFrame(now) {
  const enter = (phase) => { bub.phase = phase; bub.t0 = now; };
  if (bub.phase === 'shown' && (bubbleHtml === null || bub.style !== bubbleStyle)) enter('out');
  if (bub.phase === 'out' && now - bub.t0 >= OUT_MS) { enter('hidden'); bubble.classList.remove('show'); }
  const starting = bub.phase === 'hidden' && bubbleHtml !== null;
  if (starting) {
    bub.style = bubbleStyle;
    listEl.innerHTML = bubbleHtml;
    bubble.classList.add('show');
    enter('in');
  }
  if (bub.phase === 'hidden') return;
  if (bub.phase === 'in' && now - bub.t0 >= IN_MS[bub.style]) enter('shown');
  bubble.classList.toggle('busy', bub.phase === 'out');

  if (starting) listEl.style.width = `${window.Bubbles.draw(bub.style, { t: 0, a: 1, x: 0, h: 20 }).list.w}px`;
  const target = listEl.offsetHeight;
  if (starting) { bub.h = target; bub.y = bubbleBottom(); }
  // under the cursor it stays put, even if the cat is still finishing a motion
  if (!over.bubble) bub.y += (bubbleBottom() - bub.y) * (1 - Math.exp(-(now - bub.at) / 160));
  bubble.style.bottom = `${bub.y.toFixed(1)}px`;
  bub.h += (target - bub.h) * (1 - Math.exp(-(now - bub.at) / 90)); // grow / shrink smoothly with the list
  if (Math.abs(target - bub.h) < 0.3) bub.h = target;
  bub.at = now;

  const a = bub.phase === 'in' ? (now - bub.t0) / IN_MS[bub.style] : 1;
  const x = bub.phase === 'out' ? (now - bub.t0) / OUT_MS : 0;
  const d = window.Bubbles.draw(bub.style, { t: now / 1000, a, x, h: bub.h });
  const key = [bub.style, a, x, bub.h, target, d.wag].join();
  if (key === bub.key) return; // nothing moved: skip the repaint
  bub.key = key;
  artEl.innerHTML = d.art;
  bubble.style.transform = d.transform || 'none';
  bubble.style.opacity = d.opacity ?? 1;
  const closeEl = bubble.querySelector('.close');
  Object.assign(listEl.style, {
    left: `${d.list.x}px`, top: `${d.list.y}px`, opacity: d.listOpacity ?? 1,
    clipPath: `inset(-2px ${d.listClipRight || -2}px ${target - bub.h > 0 ? target - bub.h : -2}px -2px)`,
  });
  Object.assign(closeEl.style, { left: `${d.close.x}px`, top: `${d.close.y}px`, opacity: bub.phase === 'shown' ? 1 : 0 });
}
function setYarn(hex) {
  window.Bubbles.setYarnColor(hex);
  bub.key = ''; // repaint a bubble that is already up
}
function setBubbleStyle(style, preview) {
  if (!window.Bubbles.has(style)) return;
  bubbleStyle = style;
  if (!preview || pending.length || leaving) return;
  // nothing to show right now: let the new design introduce itself for a moment
  const html = '<div class="msg info">새 소식은 여기에 알려줄게요!</div>';
  bubbleHtml = html;
  if (bub.phase === 'in' || bub.phase === 'shown') listEl.innerHTML = html;
  clearTimeout(setBubbleStyle.timer);
  setBubbleStyle.timer = setTimeout(() => { if (bubbleHtml === html) bubbleHtml = null; }, 5000);
}

function renderBubble(message) {
  if (leaving) return;
  if (!pending.length && !message) { bubbleHtml = null; return; } // the old rows stay on it while it leaves
  // pending is newest first; on the bubble the newest goes to the bottom and older ones move up
  const rows = pending.slice(0, MAX_SHOWN).map((ev, i) => `
    <div class="mr" data-i="${i}" data-tip="${esc(ev.projectName)} ${esc(ref(ev))} — ${esc(ev.title)}&#10;${esc(ev.kind === 'merged' ? `merged by ${ev.mergedBy || '?'}` : `by ${ev.author || '?'}`)}">
      <span class="tag ${esc(ev.project)}">${esc(ev.project)}</span>
      <span class="kind ${ev.kind}">${KIND_LABEL[ev.kind] || ev.kind} ${esc(ref(ev))}</span>
      <span class="title">${esc(ev.title)}</span>
    </div>`).reverse().join('');
  const more = pending.length > MAX_SHOWN ? `<div class="more">+${pending.length - MAX_SHOWN}개 더</div>` : '';
  bubbleHtml = (message ? `<div class="msg">${esc(message)}</div>` : '') + more + rows;
  if (bub.phase === 'in' || bub.phase === 'shown') listEl.innerHTML = bubbleHtml;
}
// Take the clicked row off the bubble and return its MR.
function takeRow(e) {
  const row = e.target.closest('.mr');
  if (!row) return null;
  const [ev] = pending.splice(Number(row.dataset.i), 1);
  renderBubble();
  return ev;
}
listEl.addEventListener('click', (e) => {
  const ev = takeRow(e);
  if (ev && api.openUrl) api.openUrl(ev.url);
});
listEl.addEventListener('contextmenu', (e) => { e.preventDefault(); takeRow(e); }); // seen it: no link
bubble.querySelector('.close').addEventListener('click', () => { pending.length = 0; renderBubble(); });

const KIND_LABEL = { opened: '새 MR', merged: '머지', updated: '새 커밋', jira: '새 티켓' };
const ref = (ev) => ev.ref || `!${ev.iid}`; // Jira tickets carry their key (PRISM-1435), MRs only an iid

function onMrEvent(ev) {
  if (leaving) return;
  // A merge or another push supersedes an earlier "new commits" row for the same MR.
  for (let i = pending.length - 1; i >= 0; i--) {
    const p = pending[i];
    if (p.kind === 'updated' && p.project === ev.project && p.iid === ev.iid) pending.splice(i, 1);
  }
  pending.unshift(ev);
  renderBubble();
  if (ev.kind === 'merged') reactMerged();
  else if (ev.kind === 'updated') reactUpdated();
  else reactOpened(ev);
}

// ---------- petting & dragging ----------
let drag = null;
catEl.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || leaving) return;
  drag = { x: e.screenX, y: e.screenY, cx: e.clientX, cy: e.clientY, moved: false };
  catEl.setPointerCapture(e.pointerId);
});
catEl.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.screenX - drag.x, dy = e.screenY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 4) return;
  if (!drag.moved) {
    drag.moved = true;
    catEl.classList.add('dragging');
    api.dragStart && api.dragStart({ x: drag.cx, y: drag.cy });
    // A sleeping (or dozing-off) cat is carried as is: no startle, and the nap keeps going.
    drag.asleep = posture === 'sleep' || dozing;
    // picked up while awake: stop walking, startled eyes, flattened ears, puffed tail
    if (!drag.asleep) run(async (c) => { await c.to({ gait: 0, ear: -0.5, eye: 1, pupil: 0.9, puff: 1, earOut: 1 }, 200); });
  }
});
function endDrag() {
  if (!drag) return;
  const wasDrag = drag.moved, wasAsleep = drag.asleep;
  drag = null;
  catEl.classList.remove('dragging');
  if (wasDrag) {
    api.dragEnd && api.dragEnd();
    if (!wasAsleep) run(async (c) => { await resetFace(c, 400); }).then(resumeIdleSoon);
    return;
  }
  pet();
}
catEl.addEventListener('pointerup', endDrag);
catEl.addEventListener('lostpointercapture', () => { if (drag && drag.moved) endDrag(); });
window.addEventListener('blur', () => { if (drag && drag.moved) endDrag(); });
catEl.addEventListener('contextmenu', (e) => { e.preventDefault(); api.contextMenu && api.contextMenu(); });

// ---------- click-through for the transparent area ----------
let ignoring = null;
function setIgnore(v) {
  if (v === ignoring || !api.setIgnoreMouse) return;
  ignoring = v;
  api.setIgnoreMouse(v);
}
function hover(x, y) {
  if (drag) { setTip(null); return setIgnore(false); }
  const el = document.elementFromPoint(x, y); // null outside the window
  const hit = el && el.closest('.hit');
  setIgnore(!hit);
  setOver(!!hit, !!(el && el.closest('#bubble')));
  let target = leaving || !el ? null : el.closest('[data-tip]');
  if (target === catEl && bubble.classList.contains('show')) target = null; // the MR bubble has that spot
  setTip(target, x, y);
}
// No mouse event arrives after the cursor leaves the window, so while it is on something
// we keep asking main where it really is.
let overPoll = null;
function setOver(any, onBubble) {
  if (over.any && !any) over.left = performance.now();
  over.any = any;
  over.bubble = onBubble;
  if (!any) { clearInterval(overPoll); overPoll = null; }
  else if (!overPoll && api.getCursor) {
    overPoll = setInterval(async () => {
      const p = await api.getCursor();
      if (overPoll) hover(p.x, p.y);
    }, 80);
  }
}
window.addEventListener('mousemove', (e) => hover(e.clientX, e.clientY));

// Own tooltip instead of the native `title`: once the window turns click-through, the OS never hears
// that the cursor left and keeps a native tooltip on screen.
const tipEl = document.getElementById('tip');
let tipFor = null, tipTimer = null;
function setTip(target, x, y) {
  if (target === tipFor) return;
  tipFor = target;
  clearTimeout(tipTimer);
  tipEl.classList.remove('show');
  if (!target) return;
  tipTimer = setTimeout(() => {
    tipEl.querySelector('.text').textContent = target.dataset.tip;
    let gap = 6;
    if (target === catEl) {
      // above the ears, so it doesn't cover the face
      const head = headPx();
      x = head.x;
      y = head.y - (window.Rig.TIP.fold ? 28 : 42) * head.k; // folded ears are lower
      gap = 0;
    }
    // The tail is the pointer: bottom right, or mirrored to the bottom left when that is closer.
    const flip = x < innerWidth / 2;
    tipEl.classList.toggle('flip', flip);
    const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    tipEl.style.color = window.Rig.TIP.text;
    tipEl.querySelector('svg').innerHTML = tipShape(w, h);
    const left = flip ? x - TAIL_X : x - w + TAIL_X;
    tipEl.style.left = `${Math.max(3, Math.min(innerWidth - w - 3, left))}px`;
    const top = y - h - gap;
    tipEl.style.top = `${top >= -24 || target === catEl ? Math.max(0, top) : y + 18}px`;
    tipEl.classList.add('show');
  }, 500);
}
// Cat-shaped speech bubble: ears at the top left, the body holds the text, the tail hangs at the bottom right.
// Same crayon look as the cat itself (wobbly line + grain, see the filter in rig.js).
const TAIL_X = 32; // tail tip, from the right edge
// The outline for a long-haired cat: locks of hair sticking out on both sides and a fat, tufted tail.
// long: how much further the locks of an even longer-haired one go in between
function fluffyTip(T, B, R, long) {
  const top = T + 9, bottom = B - 5, n = Math.max(2, Math.round((bottom - top) / 17)), s = (bottom - top) / n;
  let right = '', left = '';
  for (let i = 0; i < n; i++) {
    const y = top + i * s, z = bottom - (i + 1) * s; // right side runs down, left side back up
    right += ` Q${R - 3} ${y + s * 0.45} ${R + 1} ${y + s * 0.88} Q${R - 5 - long} ${y + s * 0.82} ${R - 8} ${y + s}`;
    left += ` Q5 ${z + s * 0.82} 1 ${z + s * 0.88} Q3 ${z + s * 0.45} 7 ${z}`;
  }
  let belly = 'H24';
  if (long) { // locks hang from the belly too
    const from = R - 41, k = Math.max(2, Math.round((from - 24) / 24)), q = (from - 24) / k;
    belly = '';
    for (let i = 0; i < k; i++) { // uneven, like the cat's own
      const x = from - i * q, y = B + long + (i % 2 ? -1 : 1);
      belly += ` Q${x - q * 0.35} ${B + 1} ${x - q * 0.7} ${y} Q${x - q * 0.72} ${B + 1} ${x - q} ${B}`;
    }
  }
  return `M7 ${top} C5 ${T + 3} 6 ${T - 3} 9 4 Q11 0 14 4 L20 ${T - 2} Q28 ${T - 4} 37 ${T - 2} L43 4 Q45.5 0 48 4 L54 ${T}
    H${R - 26} C${R - 14} ${T} ${R - 8} ${T + 3} ${R - 8} ${top}${right}
    C${R - 3} ${B + 2} ${R - 3} ${B + 8} ${R - 8} ${B + 10} Q${R - 7} ${B + 17} ${R - 14} ${B + 18} Q${R - 17} ${B + 25} ${R - 24} ${B + 22} Q${R - 31} ${B + 28} ${R - 36} ${B + 21}
    Q${R - 44} ${B + 20} ${R - 42} ${B + 12} Q${R - 47} ${B + 6} ${R - 41} ${B}
    ${belly} C15 ${B} 8 ${B - 1} 7 ${bottom}${left} Z`;
}
function tipShape(w, h) {
  const T = 17, B = h - TAIL_H, L = 2, R = w - 2, m = (T + B) / 2; // body top/bottom/left/right/middle
  const { fluffy, longHair, fold, smallEar, hair, hairLine, tailTip } = window.Rig.TIP;
  const e = smallEar ? 4 : 0; // how much lower the tips of the ears are
  const d = fluffy ? fluffyTip(T, B, R, longHair * 4) : `M${L} ${m} ${fold ? `C${L} ${T + 8} 3 ${T - 1} 7 ${T - 5} Q14 ${T - 11} 21 ${T - 2} Q29 ${T - 4} 37 ${T - 2} Q44 ${T - 11} 51 ${T - 5} Q54 ${T - 3} 55 ${T}`
    : `C${L} ${T + 6} 6 ${T - 4} 9 ${4 + e} Q11 ${e} 14 ${4 + e} L20 ${T - 2} Q28 ${T - 4} 37 ${T - 2} L43 ${4 + e} Q45.5 ${e} 48 ${4 + e} L54 ${T}`}
    H${R - 26} C${R - 7} ${T} ${R} ${T + 9} ${R} ${m}
    C${R} ${B - 2} ${R - 5} ${B + 5} ${R - 14} ${B + 12} C${R - 20} ${B + 17} ${R - 22} ${B + 20} ${R - 26} ${B + 23}
    Q${R - 31} ${B + 25} ${R - 30} ${B + 19} C${R - 28} ${B + 12} ${R - 21} ${B + 9} ${R - 23} ${B}
    H26 C9 ${B} ${L} ${B - 9} ${L} ${m} Z`;
  const line = (p, col, sw) => `<path d="${p}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
  const { base, patch, stripe, faceStripe, spot, spot2, ear, tail, markings, earIn, ink, solid, lineW, crayon } = window.Rig.TIP; // colours of the current cat
  const blot = ([x, y, rx, ry, shape, second]) => window.Rig.blotch(shape, rx, ry, (dx, dy) => [x + dx, y + dy], (second && spot2) || spot);
  return `<defs>
      <clipPath id="tipClip"><path d="${d}"/></clipPath>
      <filter id="tipCrayon" x="-5%" y="-10%" width="110%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="disp"/>
        ${crayon ? `<feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="1" seed="9" result="g"/>
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 5 -3.3" result="gw"/>
        ${window.Rig.speckParts()}
        <feMerge><feMergeNode in="disp"/><feMergeNode in="speck"/></feMerge>` : ''}
      </filter>
    </defs>
    <g filter="url(#tipCrayon)">
    <path d="${d}" fill="${base}"/>
    <g clip-path="url(#tipClip)">
      <path d="${parseInt(patch.slice(1, 3), 16) < 80 // a dark head patch is smaller, to stay clear of the text
    ? `M0 0 H62 C58 ${T + 5} 46 ${T + 3} 36 ${T + 5} C26 ${T + 6} 16 ${T + 8} 11 ${T + 17} C8 ${T + 23} 4 ${T + 20} 0 ${T + 22} Z`
    : `M0 0 H68 C66 ${T + 9} 50 ${T + 5} 38 ${T + 9} C26 ${T + 12} 18 ${T + 13} 12 ${T + 22} C8 ${T + 28} 4 ${T + 25} 0 ${T + 27} Z`}" fill="${patch}"/>
      <path d="M${R - 62} 0 H${w} V${h} H${R - 40} V${B - 1} C${R - 30} ${B - 6} ${R - 16} ${B - 4} ${R - 13} ${B - 14} C${R - 10} ${m} ${R - 14} ${T + 13} ${R - 26} ${T + 9} C${R - 40} ${T + 5} ${R - 54} ${T + 9} ${R - 62} 0 Z" fill="${patch}"/>
      ${!spot ? '' : markings === 'cow'
    ? `<path d="M${R - 74} 0 H${w} V${m + 8} C${R - 7} ${m + 11} ${R - 13} ${m} ${R - 16} ${T + 14} C${R - 19} ${T + 5} ${R - 34} ${T + 9} ${R - 48} ${T + 7} C${R - 60} ${T + 6} ${R - 66} ${T + 4} ${R - 74} 0 Z
        M34 0 C34 ${T + 3} 40 ${T + 7} 48 ${T + 7} C58 ${T + 7} 64 ${T + 4} 66 0 Z
        M${R - 5} ${B + 14} L${R - 25} ${B} L${R - 33} ${B + 10} L${R - 13} ${B + 24} Z" fill="${spot}"/>` +
      [[w * 0.3, B + 1, 13, 8, 5], [w * 0.6, B, 22, 8, 4]].map(blot).join('')
    : markings === 'rosettes' // along the edges, clear of the text
    ? [...Array(Math.max(0, Math.floor((w - 88) / 17))).keys()].map((i) => [70 + i * 17, T + 2 + (i % 2) * 2, i]).concat(
      [...Array(Math.max(0, Math.floor((w - 60) / 17))).keys()].map((i) => [22 + i * 17, B - 2 - (i % 2) * 2, i + 1]),
      [[R - 7, m - 7, 1], [R - 5, m + 9, 2], [6, m + 4, 0], [R - 17, B + 6, 2]]).map(([x, y, i]) => window.Rig.rosette(x, y, 5, i % 3, i * 2.1)).join('')
    : markings === 'tortie'
    ? `<path d="M34 0 V${T - 2} Q45 ${T - 2} 56 ${T + 1} V0 Z" fill="${spot}"/>` +
      [[R - 58, T + 1, 34, 8, 0], [R - 3, m + 2, 15, 17, 1], [w * 0.5, B, 30, 7, 2], [3, m - 2, 10, 14, 1], [26, B + 1, 16, 8, 0], [R - 21, B + 14, 8, 6, 0]].map(blot).join('')
    : markings === 'calico'
    ? `<path d="M0 0 H32 V${T - 4} C31 ${T + 1} 28 ${T + 4} 22 ${T + 6} C16 ${T + 8} 13 ${T + 11} 10 ${T + 17} C7 ${T + 22} 4 ${T + 19} 0 ${T + 21} Z" fill="${spot}"/>
        <path d="M33 0 V${T - 4} C34 ${T + 1} 37 ${T + 4} 43 ${T + 6} C52 ${T + 8} 64 ${T + 6} 67 0 Z" fill="${spot2}"/>` +
      [[R - 56, T + 1, 44, 9, 0], [R - 3, T + 17, 16, 25, 1, 1], [34, B, 32, 8, 2], [4, m + 12, 11, 20, 1], [R - 21, B + 12, 12, 9, 0, 1]].map(blot).join('')
    : `<path d="M0 0 H68 C66 ${T + 9} 50 ${T + 5} 38 ${T + 9} C26 ${T + 12} 18 ${T + 10} 12 ${T + 15} C8 ${T + 18} 4 ${T + 15} 0 ${T + 17} Z" fill="${spot}"/>` +
      [[w * 0.6, T + 1, 21, 9, 0], [R - 5, m - 4, 15, 14, 1], [w * 0.3, B, 17, 8, 2], [R - 22, B + 13, 8, 6, 0]].map(blot).join('')}
      ${tailTip ? `<path d="M${R - 12} ${B + 19} L${R - 28} ${B + 3} L${R - 46} ${B + 12} L${R - 28} ${B + 34} Z" fill="${tailTip}"/>` : '' /* from the last stripe on */}
      ${fluffy ? `<path d="M${R - 52} ${h + 6} V${B + 1} H${w} V${h + 6} Z" fill="${patch}"/>` +
    line(`M${R - 16} ${B + 4} l-3 5 M${R - 27} ${B + 7} l-3 5 M${R - 21} ${B + 13} l-3 4 M${R - 35} ${B + 9} l-1 5`, hair, 1.7) +
    line(`M15 ${m + 4} l-3 5 M19 ${B - 8} l-3 5`, hairLine, 1.7) : ''}
      ${tail ? `<path d="M${R - 40} ${h} V${B + 3} H${R - 24} C${R - 18} ${B} ${R - 10} ${B + 1} ${w} ${B - 6} V${h} Z" fill="${tail}"/>` : ''}
      ${ear ? `<path d="M0 0 H24 V${T - 3} Q12 ${T + 1} 0 ${T + 5} Z M34 0 H56 V${T + 1} Q45 ${T + 1} 34 ${T - 3} Z" fill="${ear}"/>` : ''}
      ${fold ? line(`M21 ${T - 2} Q18 ${T + 2} 15 ${T + 6} Q9 ${T + 4} 4 ${T + 6} M37 ${T - 2} Q40 ${T + 2} 43 ${T + 6} Q49 ${T + 4} 55 ${T}`, ink, 2.8) : `<path d="M9 ${T - 1} L11.5 ${8 + e} L17 ${T - 1} Z ${markings === 'cow' ? '' : `M40 ${T - 1} L45.5 ${8 + e} L50 ${T - 1} Z`}" fill="${earIn}"/>`}
      ${line(`M24 ${T - 2} L24.5 ${T + 5} M29 ${T - 3} V${T + 6} M34 ${T - 2} L33.5 ${T + 5}`, faceStripe, 2.2)}
      ${line(`M${R - 42} ${T} Q${R - 41} ${T + 3} ${R - 43} ${T + 4} M${R - 30} ${T} Q${R - 28} ${T + 4} ${R - 31} ${T + 6} M${R - 18} ${T + 1} Q${R - 17} ${T + 6} ${R - 21} ${T + 9}`, stripe, 2.6)}
      ${line(`M${R} ${m - 5} Q${R - 5} ${m - 5} ${R - 9} ${m - 3} M${R} ${m + 6} Q${R - 5} ${m + 5} ${R - 9} ${m + 5}`, stripe, 2.6)}
      ${line(`M${R - 7} ${B + 7} L${R - 14} ${B + 1} M${R - 16} ${B + 15} L${R - 23} ${B + 8}`, stripe, 2.6)}
      ${solid ? line(`M${L} ${m - 3} Q7 ${m - 3} 11 ${m - 1} M${L} ${m + 7} Q7 ${m + 6} 11 ${m + 6} M34 ${B} Q33 ${B - 4} 35 ${B - 6} M46 ${B} Q45 ${B - 5} 47 ${B - 8} M58 ${B} Q57 ${B - 4} 59 ${B - 6}
        M${R - 74} ${B} Q${R - 75} ${B - 4} ${R - 73} ${B - 6} M${R - 62} ${B} Q${R - 63} ${B - 5} ${R - 61} ${B - 8}`, stripe, 2.6) : ''}
    </g>
    <path d="${d}" fill="none" stroke="${ink}" stroke-width="${lineW}" stroke-linejoin="round"/>
    </g>`;
}
// Clicking or opening the menu dismisses it until the cursor comes back.
function dismissTip() { clearTimeout(tipTimer); tipEl.classList.remove('show'); }
window.addEventListener('pointerdown', dismissTip, true);
window.addEventListener('contextmenu', dismissTip, true);
setIgnore(true);

// ---------- wiring ----------
if (api.onMrEvent) api.onMrEvent(onMrEvent);
if (api.onClearBubbles) api.onClearBubbles(() => { pending.length = 0; renderBubble(); thinkEl.classList.remove('show'); });
if (api.onGoodbye) api.onGoodbye(goodbye);
if (api.getInfo) api.getInfo().then((i) => { chooseChar(i.character); if (i.random) changeAt = nextChange(); setBubbleStyle(i.bubble); setYarn(i.yarnColor); });
if (api.onSetYarn) api.onSetYarn(setYarn);
if (api.onSetBubble) api.onSetBubble((s) => setBubbleStyle(s, true));
if (api.onSetChar) api.onSetChar((c) => { chooseChar(c); bounce('hop'); });
if (api.onSetRandom) api.onSetRandom(setRandom);
if (api.onForcePose) {
  api.onForcePose((p) => {
    run(async (c) => {
      if (p === 'groom') await groom(c);
      else if (p === 'walk') await walkAround(c);
      else { await goTo(c, p); await hold(c, 15000); }
    }).then(resumeIdleSoon);
  });
}
if (api.onStatus) {
  api.onStatus((st) => {
    if (st.error) {
      window.Rig.setStatus('err');
      catEl.dataset.tip = `연결 오류\n${st.error}`;
      if (/토큰/.test(st.error)) renderBubble(st.error);
    } else {
      window.Rig.setStatus('ok');
      const lines = st.lines || [];
      const counts = lines.length ? lines.reduce((s, c, i) => s + (i === 0 ? '' : i % 2 ? ' · ' : '\n') + c, '') // two per line
        : '감시하는 곳 없음 (우클릭 → 감시하기)';
      catEl.dataset.tip = `${counts}\n마지막 확인 ${new Date(st.at).toLocaleTimeString()}`;
    }
  });
}

// Preview hooks (plain browser): ?pose=stand freezes a pose.
const qs = new URLSearchParams(location.search);
if (qs.get('pose')) {
  const p = qs.get('pose');
  Object.assign(S, POSES[p] || {}, qs.get('face') ? JSON.parse(qs.get('face')) : {});
  if (p === 'curl') S.eye = 0;
} else {
  idleLoop();
}
requestAnimationFrame(frame);
window.__meow = { changeNow: () => { changeAt = 0; }, chooseChar, get character() { return character; }, get morph() { return morph; }, get changeAt() { return changeAt; }, idleLoop, held, over, sleepShare, S, run, goTo, turn, groom, walkAround, reactMerged, reactOpened, onMrEvent, goodbye, setBubbleStyle, setYarn, bub, get posture() { return posture; }, set posture(v) { posture = v; } };
