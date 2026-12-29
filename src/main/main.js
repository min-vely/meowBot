// meow — always-on-top cat widget that reacts to GitLab merge requests and new Jira tickets.
const { app, BrowserWindow, ipcMain, screen, shell, Menu, Tray, nativeImage, net, Notification } = require('electron');
const fs = require('fs');
const path = require('path');
const { CHARACTERS, DEFAULT_CHARACTER } = require('../characters');

const ROOT = path.join(__dirname, '..', '..');
const WIN_W = 300;
const WIN_H = 350;

// ---------- config ----------
function loadConfig() {
  const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'config.example.json'), 'utf8'));
  const userPath = path.join(ROOT, 'config', 'config.json');
  if (fs.existsSync(userPath)) Object.assign(base, JSON.parse(fs.readFileSync(userPath, 'utf8')));
  // The launcher script passes the token through the environment so it never lands on disk.
  if (process.env.MEOW_GITLAB_TOKEN) base.token = process.env.MEOW_GITLAB_TOKEN.trim();
  base.projects = base.projects || [];
  base.jira = Object.assign({ host: '', token: '', sources: [] }, base.jira);
  if (process.env.MEOW_JIRA_TOKEN) base.jira.token = process.env.MEOW_JIRA_TOKEN.trim();
  base.jira.host = base.jira.host.replace(/\/+$/, '');
  return base;
}
const config = loadConfig();

// ---------- persisted state (seen MR iids) ----------
const statePath = () => path.join(app.getPath('userData'), 'mr-state.json');
let state = { initialized: {}, opened: {}, merged: {}, heads: {}, jiraSeen: {}, watch: {}, winPos: null, character: DEFAULT_CHARACTER, random: false, bubble: 'fish', yarnColor: '#f48a9a' };
function loadState() {
  try { state = Object.assign(state, JSON.parse(fs.readFileSync(statePath(), 'utf8'))); } catch {}
  if (!CHARACTERS[state.character]) state.character = DEFAULT_CHARACTER; // the saved cat may have been removed
}
function saveState() {
  try { fs.writeFileSync(statePath(), JSON.stringify(state)); } catch (e) { console.error('saveState', e); }
}

// ---------- debug log ----------
function dlog(...a) {
  if (!process.env.MEOW_DEBUG) return;
  try { fs.appendFileSync(path.join(app.getPath('userData'), 'meow.log'), `${new Date().toISOString()} ${a.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ')}\n`); } catch {}
}

// ---------- window ----------
let win;
let tray;

// Keep the window (at least the cat at the bottom) on some display's work area.
// The cat occupies roughly x 55..245 and the bottom 170px of the window (the bubble lives above it).
const CAT_BOX = { l: 55, r: 245, t: WIN_H - 130, b: WIN_H };
function clampPos(x, y, near) {
  const pt = near || { x: Math.round(x + WIN_W / 2), y: Math.round(y + WIN_H - 40) };
  const wa = screen.getDisplayNearestPoint(pt).workArea;
  return {
    x: Math.round(Math.min(Math.max(x, wa.x - CAT_BOX.l), wa.x + wa.width - CAT_BOX.r)),
    y: Math.round(Math.min(Math.max(y, wa.y - CAT_BOX.t), wa.y + wa.height - CAT_BOX.b)),
  };
}
// setBounds (not setPosition): on fractional DPI, setPosition can creep the window size.
function place(p) { win.setBounds({ x: p.x, y: p.y, width: WIN_W, height: WIN_H }); }
function defaultPos() {
  const wa = screen.getPrimaryDisplay().workArea;
  return { x: wa.x + wa.width - WIN_W - 20, y: wa.y + wa.height - WIN_H };
}

function createWindow() {
  // Saved by a version with another window height: keep the cat (bottom of the window) where it was.
  if (state.winPos && (state.winPos.h || 280) !== WIN_H) state.winPos = { x: state.winPos.x, y: state.winPos.y + (state.winPos.h || 280) - WIN_H, h: WIN_H };
  const saved = state.winPos;
  let pos = saved ? clampPos(saved.x, saved.y) : defaultPos();
  dlog('start', { saved, pos, wa: screen.getPrimaryDisplay().workArea, scale: screen.getPrimaryDisplay().scaleFactor });
  // A saved spot that was far off-screen (e.g. a monitor got unplugged): start fresh.
  if (saved && Math.hypot(pos.x - saved.x, pos.y - saved.y) > 50) pos = defaultPos();
  win = new BrowserWindow({
    width: WIN_W,
    height: WIN_H,
    x: pos.x,
    y: pos.y,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    alwaysOnTop: true,
    focusable: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  });
  // 'screen-saver' is the highest level: stays above normal topmost windows too.
  win.setAlwaysOnTop(true, 'screen-saver');
  win.setVisibleOnAllWorkspaces(true);
  win.loadFile(path.join(ROOT, 'src', 'renderer', 'index.html'));
  // Some apps steal topmost; re-assert periodically.
  setInterval(() => { if (win && !win.isDestroyed()) win.setAlwaysOnTop(true, 'screen-saver'); }, 5000);
}

function send(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

// ---------- GitLab polling ----------
async function api(p) {
  const url = `${config.gitlabHost}/api/v4/${p}`;
  const res = await net.fetch(url, { headers: { 'PRIVATE-TOKEN': config.token }, signal: AbortSignal.timeout(30000) }); // a request that hangs would stop all later polls
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

function mrEvent(kind, project, mr) {
  return {
    kind, // 'opened' | 'merged'
    project: project.key,
    projectName: project.name,
    iid: mr.iid,
    title: mr.title,
    author: mr.author && mr.author.name,
    mergedBy: mr.merged_by && mr.merged_by.name,
    draft: !!mr.draft,
    url: mr.web_url,
  };
}

const sessionPrimed = {}; // project key -> baseline taken in this run

// ---------- what to watch ----------
// 감시하기 menu: one checkbox for GitLab MR, one per Jira source. Everything is on unless switched off.
const GITLAB = 'gitlab';
const jiraId = (src) => `jira:${src.key}`;
const watching = (id) => state.watch[id] !== false;
function setWatching(id, on) {
  state.watch[id] = on;
  // Switched back on: take a fresh baseline, so whatever happened while it was off doesn't flood the bubble.
  if (on && id === GITLAB) for (const k of Object.keys(sessionPrimed)) delete sessionPrimed[k];
  if (on && id !== GITLAB) delete jiraPrimed[id];
  saveState();
  refreshTrayMenu();
  poll();
}

// ---------- Jira polling ----------
async function jiraSearch(src) {
  // A filter's own ORDER BY is ignored when it is used inside another query, so the newest always come first.
  const where = src.filter ? `filter = ${Number(src.filter)}` : `(${String(src.jql).replace(/\border\s+by\b[\s\S]*$/i, '')})`;
  const qs = new URLSearchParams({ jql: `${where} ORDER BY created DESC`, fields: 'summary,reporter', maxResults: '50' });
  const url = `${config.jira.host}/rest/api/2/search?${qs}`;
  const res = await net.fetch(url, { headers: { Authorization: `Bearer ${config.jira.token}`, Accept: 'application/json' }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`${res.status} Jira ${src.key}`);
  return res.json();
}

const jiraPrimed = {}; // source id -> baseline taken in this run

// A key that wasn't in the list before is a new ticket. The newest 50 are fetched, and an issue's place in
// that order never changes, so a ticket that only moves between statuses is not reported again.
async function pollJira(src) {
  const id = jiraId(src);
  const { issues, total } = await jiraSearch(src);
  const seen = new Set(state.jiraSeen[id] || []);
  const first = !jiraPrimed[id];
  const events = [];
  for (const it of [...issues].reverse()) { // oldest first, like the MR events
    if (seen.has(it.key)) continue;
    seen.add(it.key);
    if (first) continue;
    events.push({
      kind: 'jira', project: src.key, projectName: src.name, iid: it.key, ref: it.key,
      title: it.fields.summary, author: it.fields.reporter && it.fields.reporter.displayName,
      url: `${config.jira.host}/browse/${it.key}`,
    });
  }
  state.jiraSeen[id] = [...seen].slice(-500);
  jiraPrimed[id] = true;
  return { events, total };
}

async function pollProject(project) {
  const enc = encodeURIComponent(project.path);
  const [opened, merged] = await Promise.all([
    api(`projects/${enc}/merge_requests?state=opened&order_by=created_at&per_page=50`),
    api(`projects/${enc}/merge_requests?state=merged&order_by=updated_at&per_page=30`),
  ]);
  const seenOpened = new Set(state.opened[project.key] || []);
  const seenMerged = new Set(state.merged[project.key] || []);
  // The first successful poll after launch only records a baseline: anything that happened
  // while the app was closed is absorbed silently. Only changes seen while running are reported.
  const first = !sessionPrimed[project.key];
  const events = [];

  // Head commit per open MR: when it changes, new commits were pushed (or the branch was rebased).
  if (!state.heads) state.heads = {};
  const prevHeads = state.heads[project.key];
  const heads = {};
  for (const mr of opened) {
    if (!seenOpened.has(mr.iid)) {
      if (!first) events.push(mrEvent('opened', project, mr));
      seenOpened.add(mr.iid);
    } else if (!first && prevHeads && prevHeads[mr.iid] && mr.sha && prevHeads[mr.iid] !== mr.sha) {
      events.push(mrEvent('updated', project, mr));
    }
    heads[mr.iid] = mr.sha;
  }
  state.heads[project.key] = heads; // only currently-open MRs are tracked
  for (const mr of merged) {
    if (!seenMerged.has(mr.iid)) {
      if (!first) events.push(mrEvent('merged', project, mr));
      seenMerged.add(mr.iid);
    }
  }
  // Keep the sets bounded.
  state.opened[project.key] = [...seenOpened].slice(-300);
  state.merged[project.key] = [...seenMerged].slice(-300);
  state.initialized[project.key] = true;
  sessionPrimed[project.key] = true;
  return { events, openCount: opened.length };
}

let polling = false;
async function poll() {
  if (polling) return;
  polling = true;
  const lines = []; // for the cat's tooltip
  const errors = [];
  const emit = (events) => { for (const ev of events) { send('mr-event', ev); notify(ev); } };
  try {
    if (watching(GITLAB)) {
      if (!config.token) errors.push('GitLab 토큰 없음: scripts/run-windows.sh 로 실행하거나 config.json 에 token 설정');
      else for (const project of config.projects) {
        try {
          const { events, openCount } = await pollProject(project);
          lines.push(`${project.key} 열린 MR ${openCount}개`);
          dlog('poll', project.key, { events: events.map((e) => `${e.kind}!${e.iid}`) });
          emit(events);
        } catch (e) {
          console.error('poll', project.key, e.message);
          errors.push(`${project.key}: ${e.message}`);
        }
      }
    }
    for (const src of config.jira.sources.filter((s) => watching(jiraId(s)))) {
      if (!config.jira.token) { errors.push('Jira 토큰 없음: JIRA_PERSONAL_TOKEN 을 설정하고 scripts/run-windows.sh 로 실행'); break; }
      try {
        const { events, total } = await pollJira(src);
        lines.push(`${src.key} 티켓 ${total}개`);
        dlog('poll', jiraId(src), { events: events.map((e) => e.ref) });
        emit(events);
      } catch (e) {
        console.error('poll', jiraId(src), e.message);
        errors.push(`${src.key}: ${e.message}`);
      }
    }
    saveState();
    send('status', errors.length ? { error: errors.join('\n') } : { lines, at: Date.now() });
  } finally {
    polling = false;
  }
}

function notify(ev) {
  if (!Notification.isSupported() || ev.kind === 'updated') return; // commits are frequent: bubble only
  const verb = { merged: '머지됨 🎉', jira: '새 티켓 🐞' }[ev.kind] || '새 MR 🐾';
  const n = new Notification({ title: `[${ev.project}] ${ev.ref || `!${ev.iid}`} ${verb}`, body: ev.title, silent: true });
  n.on('click', () => shell.openExternal(ev.url));
  n.show();
}

// ---------- menu / tray ----------
function projectUrl(p, st) {
  return `${config.gitlabHost}/${p.path}/-/merge_requests?sort=created_date&state=${st}`;
}
function jiraUrl(src) {
  return src.filter ? `${config.jira.host}/issues/?filter=${Number(src.filter)}` : `${config.jira.host}/issues/?jql=${encodeURIComponent(src.jql)}`;
}

// ---------- yarn colour settings ----------
let yarnWin = null;
function openYarnWindow() {
  if (yarnWin) { yarnWin.show(); yarnWin.focus(); return; }
  yarnWin = new BrowserWindow({
    width: 340, height: 532, useContentSize: true, resizable: false, minimizable: false, maximizable: false, fullscreenable: false,
    title: '털실 색깔', icon: path.join(ROOT, 'assets', 'icon.png'), backgroundColor: '#fffaf0', alwaysOnTop: true, show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  });
  yarnWin.removeMenu();
  yarnWin.once('ready-to-show', () => yarnWin && yarnWin.show());
  yarnWin.on('closed', () => { yarnWin = null; });
  yarnWin.loadFile(path.join(ROOT, 'src', 'renderer', 'yarn.html'));
}
// Arrives continuously while a slider is dragged: recolour at once, write to disk when it settles.
let yarnSaveTimer = null;
ipcMain.on('yarn-color', (_e, hex) => {
  if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/.test(hex)) return;
  state.yarnColor = hex;
  send('set-yarn', hex);
  clearTimeout(yarnSaveTimer);
  yarnSaveTimer = setTimeout(saveState, 300);
});

// Quit from the menu: the cat waves and dives into a hole first. Choosing it again quits right away,
// and the timer makes sure the app still closes if the renderer never answers.
let goodbyeTimer = null;
function sayGoodbye() {
  if (goodbyeTimer || !win || win.isDestroyed()) return app.quit();
  goodbyeTimer = setTimeout(() => app.quit(), 12000);
  if (yarnWin) yarnWin.close();
  send('goodbye');
}

// 테스트 → 랜덤 고앵: a change every 15 seconds. Not saved; switching it off goes back to what 캐릭터 says.
let randomTest = false;
function toggleRandomTest() {
  randomTest = !randomTest;
  if (randomTest) send('set-random', 'test');
  else if (state.random) send('set-random', 'later');
  else send('set-char', state.character);
  refreshTrayMenu();
}

const catItems = (which) => Object.entries(CHARACTERS).filter(([, c]) => which(c)).map(([id, { name }]) => ({
  label: name, type: 'checkbox', checked: !state.random && state.character === id,
  click: () => { state.character = id; state.random = false; randomTest = false; saveState(); send('set-char', id); refreshTrayMenu(); },
}));

function buildMenu() {
  return Menu.buildFromTemplate([
    ...config.projects.flatMap((p) => [
      { label: `${p.key} · ${p.name} 열린 MR`, click: () => shell.openExternal(projectUrl(p, 'opened')) },
      { label: `${p.key} · ${p.name} 머지된 MR`, click: () => shell.openExternal(projectUrl(p, 'merged')) },
    ]),
    ...config.jira.sources.map((s) => ({ label: `${s.key} · ${s.name} (Jira)`, click: () => shell.openExternal(jiraUrl(s)) })),
    { type: 'separator' },
    {
      label: '감시하기',
      submenu: [
        { label: 'GitLab MR', type: 'checkbox', checked: watching(GITLAB), click: (item) => setWatching(GITLAB, item.checked) },
        ...config.jira.sources.map((s) => ({ label: `Jira · ${s.name}`, type: 'checkbox', checked: watching(jiraId(s)), click: (item) => setWatching(jiraId(s), item.checked) })),
      ],
    },
    { label: '지금 확인하기', click: () => poll() },
    {
      label: '테스트',
      submenu: [
        { label: '새 MR 이벤트', click: () => send('mr-event', { kind: 'opened', project: config.projects[0].key, projectName: config.projects[0].name, iid: 0, title: '테스트용 새 MR', author: 'meow', url: projectUrl(config.projects[0], 'opened') }) },
        { label: '새 커밋 이벤트', click: () => send('mr-event', { kind: 'updated', project: config.projects[0].key, projectName: config.projects[0].name, iid: 0, title: '테스트용 새 커밋', author: 'meow', url: projectUrl(config.projects[0], 'opened') }) },
        ...(config.jira.sources.length ? [{ label: '새 Jira 티켓 이벤트', click: () => { const s = config.jira.sources[0]; send('mr-event', { kind: 'jira', project: s.key, projectName: s.name, iid: 'TEST-0', ref: 'TEST-0', title: '테스트용 새 티켓', author: 'meow', url: jiraUrl(s) }); } }] : []),
        { label: '머지 이벤트', click: () => send('mr-event', { kind: 'merged', project: (config.projects[1] || config.projects[0]).key, projectName: (config.projects[1] || config.projects[0]).name, iid: 0, title: '테스트용 머지', mergedBy: 'meow', url: projectUrl(config.projects[1] || config.projects[0], 'merged') }) },
        { label: '말풍선 모두 지우기', click: () => send('clear-bubbles') },
        { type: 'separator' },
        { label: '재우기', click: () => send('force-pose', 'sleep') },
        { label: '그루밍', click: () => send('force-pose', 'groom') },
        { label: '산책', click: () => send('force-pose', 'walk') },
        { label: '식빵 굽기', click: () => send('force-pose', 'loaf') },
        { type: 'separator' },
        { label: '랜덤 고앵 (15초마다)', type: 'checkbox', checked: randomTest, click: () => toggleRandomTest() },
      ],
    },
    {
      label: '캐릭터',
      submenu: [
        // Checkboxes, not radio buttons: Electron always checks one radio button in each submenu.
        { label: '랜덤', type: 'checkbox', checked: state.random, click: () => { state.random = true; randomTest = false; saveState(); send('set-random', 'now'); refreshTrayMenu(); } },
        { label: '코숏', submenu: catItems((c) => !c.breed) },
        { label: '품종', submenu: catItems((c) => c.breed) },
      ],
    },
    {
      label: 'MR 말풍선',
      submenu: [
        ...[['fish', '생선'], ['can', '참치캔'], ['box', '택배 상자'], ['yarn', '털실']].map(([id, name]) => ({
          label: name, type: 'radio', checked: state.bubble === id,
          click: () => { state.bubble = id; saveState(); send('set-bubble', id); refreshTrayMenu(); },
        })),
        { type: 'separator' },
        { label: '털실 색깔 바꾸기…', click: () => openYarnWindow() },
      ],
    },
    { label: '위치 초기화', click: () => {
      const p = defaultPos();
      place(p);
      state.winPos = null; saveState();
    } },
    { type: 'separator' },
    { label: '종료', click: () => sayGoodbye() },
  ]);
}

// The tray keeps one menu object, so rebuild it when a checked item changes.
function refreshTrayMenu() { if (tray) tray.setContextMenu(buildMenu()); }

function createTray() {
  const icon = nativeImage.createFromPath(path.join(ROOT, 'assets', 'tray.png'));
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon);
  tray.setToolTip('meow — MR·Jira 지킴이 고양이');
  tray.setContextMenu(buildMenu());
  tray.on('click', () => {
    if (!win) return;
    const [x, y] = win.getPosition();
    const p = clampPos(x, y);
    place(p);
    win.show();
    win.setAlwaysOnTop(true, 'screen-saver');
  });
}

// ---------- IPC ----------
// Dragging: while the button is held, main follows the real cursor at ~60Hz, so the window keeps up
// even when the cursor outruns it (renderer mouse events stop once the cursor leaves the window).
let dragOrigin = null;
let dragTimer = null;
// grab = where inside the window the cat was grabbed (CSS px == DIP). Never read the window
// position back during a drag; it is unreliable on scaled displays and makes the cat drift.
ipcMain.on('drag-start', (_e, grab) => {
  if (!win) return;
  dragOrigin = { ox: grab.x, oy: grab.y };
  walkPos = null;
  clearInterval(dragTimer);
  let last = null;
  dragTimer = setInterval(() => {
    if (!dragOrigin || !win || win.isDestroyed()) return;
    const c = screen.getCursorScreenPoint();
    if (last && last.x === c.x && last.y === c.y) return;
    last = c;
    place(clampPos(c.x - dragOrigin.ox, c.y - dragOrigin.oy, c));
  }, 16);
  dlog('drag-start', dragOrigin);
});
// Walking: relative horizontal steps from the renderer. The position is tracked as a float here,
// because on fractional DPI (125%) reading the window position back rounds a +1px step away.
let walkPos = null;
ipcMain.on('drag-move', (_e, { dx, dy }) => {
  if (!win || dragOrigin) return;
  if (!walkPos) { const [x, y] = win.getPosition(); walkPos = { x, y }; }
  const p = clampPos(walkPos.x + dx, walkPos.y + dy);
  walkPos = { x: Math.min(Math.max(walkPos.x + dx, p.x - 0.99), p.x + 0.99), y: p.y };
  place({ x: Math.round(walkPos.x), y: p.y });
});
ipcMain.on('drag-end', () => {
  if (walkPos) dlog('walk-end', { tracked: walkPos, actual: win && win.getPosition() });
  walkPos = null;
  if (dragOrigin) dlog('drag-end', win && win.getPosition());
  dragOrigin = null;
  clearInterval(dragTimer);
  if (!win) return;
  const [x, y] = win.getPosition();
  state.winPos = { x, y, h: WIN_H };
  saveState();
});
// 랜덤: the renderer picks the moment and the cat; remember it for the next start.
ipcMain.on('char-changed', (_e, id) => {
  if (!state.random || !Object.hasOwn(CHARACTERS, id)) return;
  state.character = id;
  saveState();
});
ipcMain.on('goodbye-done', () => app.quit());
ipcMain.on('open-url', (_e, url) => { if (/^https:\/\//.test(url)) shell.openExternal(url); });
ipcMain.on('context-menu', () => buildMenu().popup({ window: win }));
ipcMain.on('set-ignore-mouse', (_e, ignore) => {
  if (win) win.setIgnoreMouseEvents(ignore, { forward: true });
});
ipcMain.handle('get-geom', () => {
  const [x, y] = win.getPosition();
  const wa = screen.getDisplayMatching(win.getBounds()).workArea;
  return { x: walkPos ? walkPos.x : x, y, minX: wa.x - CAT_BOX.l + 10, maxX: wa.x + wa.width - CAT_BOX.r - 10 };
});
// Cursor position relative to the window (may be outside of it).
ipcMain.handle('get-cursor', () => {
  const c = screen.getCursorScreenPoint(), b = win.getBounds();
  return { x: c.x - b.x, y: c.y - b.y };
});
ipcMain.handle('get-info', () => ({ character: state.character || DEFAULT_CHARACTER, random: state.random, bubble: state.bubble, yarnColor: state.yarnColor, hasToken: !!config.token, projects: config.projects.map((p) => p.key) }));

// ---------- app lifecycle ----------
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.whenReady().then(() => {
    if (process.platform === 'win32') app.setAppUserModelId('meow.mr.cat');
    loadState();
    createWindow();
    createTray();
    win.webContents.once('did-finish-load', () => {
      // tells run-windows.sh that the cat is up
      if (process.env.MEOW_READY_FILE) try { fs.writeFileSync(process.env.MEOW_READY_FILE, ''); } catch (e) { console.error('ready file', e); }
      poll(); // a missing token comes back as an error status
      setInterval(poll, Math.max(20, config.pollSeconds) * 1000);
    });
  });
  app.on('before-quit', () => { if (yarnSaveTimer) saveState(); });
  app.on('window-all-closed', () => app.quit());
}
