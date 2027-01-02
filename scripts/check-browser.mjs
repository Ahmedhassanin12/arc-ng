#!/usr/bin/env node
/**
 * Opens every preview of the built website in Chrome and looks for what unit tests cannot see.
 *
 * - Accessibility problems that axe calls serious or critical.
 * - Pages wider than the screen.
 * - Errors in the console.
 * - A preview on a page of the site that flashes: it loads twice, or its look changes after it became visible.
 * - A page that shows the wrong theme first: light before dark on a refresh, or the default before a saved theme.
 * - A Back button that changes the preview but not the page.
 *
 * Each preview is checked in light and dark, at 390 and 1280 px, and from right to left.
 * A picture of each is saved, to compare before and after a change.
 *
 * Usage (after `npm run build`):
 *   npm run check:browser
 *   node scripts/check-browser.mjs --only button,sidebar-nav
 *   node scripts/check-browser.mjs --site <folder> --out <folder>
 *
 * Needs Chrome or Edge. Set CHROME_PATH when it is not in the usual place.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TABS = 4;
const VIEWS = [
  { name: 'light-1280', width: 1280 },
  { name: 'dark-1280', width: 1280, dark: true },
  { name: 'dark-390', width: 390, dark: true },
  { name: 'light-390', width: 390 },
  { name: 'rtl-390', width: 390, rtl: true },
];
/** Pages that show previews in frames, besides the page of each component and block. */
const PAGES_WITH_FRAMES = ['templates', 'templates/crm', 'showcase'];
/** Pages refreshed in both modes. The first paint has to look like the page when its app has started. */
const REFRESHED = ['', 'components', 'components/button', 'blocks', 'blocks/stats-overview', 'templates', 'themes', 'showcase', 'pro', 'pricing', 'docs', 'docs/foundations', 'changelog'];
/** A saved theme that looks different from the default one in both modes. */
const SAVED_THEME = { config: { preset: 'midnight', brand: '#db2777', radius: '0.5rem' }, applied: false, modeBefore: 'system' };
/** Browsers for the pages of the site, with one window each: Chrome does not draw every window of one browser. */
const PAGE_BROWSERS = 3;
const BROWSERS = [
  process.env['CHROME_PATH'],
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon' };

const argument = (name) => {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 ? process.argv[at + 1] : undefined;
};

/** A page that never answers is a failure, not a reason to wait forever. */
function inTime(what, promise) {
  let timer;
  const limit = new Promise((_, fail) => {
    timer = setTimeout(() => fail(new Error(`Chrome did not answer in 30 seconds (${what}).`)), 30_000);
  });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
}

/** Serves the built site from this computer only. */
function serve(site) {
  const server = createServer((request, response) => {
    let file = normalize(join(site, decodeURIComponent(new URL(request.url, 'http://localhost').pathname)));
    if (file !== site && !file.startsWith(site + sep)) return void response.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) return void response.writeHead(404).end();
    response.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)));
}

/** Starts Chrome without a window and speaks its DevTools protocol. */
async function launch() {
  const path = BROWSERS.find((candidate) => candidate && existsSync(candidate));
  if (!path) throw new Error('Chrome was not found. Set CHROME_PATH to the program.');
  const profile = mkdtempSync(join(tmpdir(), 'arc-ng-browser-'));
  const chrome = spawn(path, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const address = await new Promise((done, fail) => {
    let text = '';
    chrome.stderr.on('data', (chunk) => {
      text += chunk;
      const found = /listening on (ws:\S+)/.exec(text);
      if (found) done(found[1]);
    });
    chrome.on('exit', () => fail(new Error(`Chrome closed before it was ready.\n${text}`)));
  });
  const socket = new WebSocket(address);
  await new Promise((done, fail) => {
    socket.onopen = done;
    socket.onerror = () => fail(new Error('Could not talk to Chrome.'));
  });
  let id = 0;
  const waiting = new Map();
  const listeners = new Set();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return void listeners.forEach((listen) => listen(message));
    const { done, fail } = waiting.get(message.id);
    waiting.delete(message.id);
    if (message.error) fail(new Error(message.error.message));
    else done(message.result);
  };
  const send = (method, params = {}, sessionId) =>
    inTime(
      method,
      new Promise((done, fail) => {
        waiting.set(++id, { done, fail });
        socket.send(JSON.stringify({ id, method, params, sessionId }));
      }),
    );
  const close = async () => {
    const gone = new Promise((done) => chrome.once('exit', done));
    // Chrome may close before it answers.
    send('Browser.close').catch(() => {});
    const force = setTimeout(() => chrome.kill(), 5000);
    await gone;
    clearTimeout(force);
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  };
  return { send, listeners, close };
}

async function openTab({ send, listeners }) {
  // Its own window: Chrome does not draw tabs that are behind another one.
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  let errors = [];
  let loaded = () => {};
  let framed = null;
  listeners.add((message) => {
    if (message.sessionId !== sessionId) return;
    if (message.method === 'Page.loadEventFired') loaded();
    if (message.method === 'Page.frameNavigated' && message.params.frame.parentId) framed?.(message.params.frame);
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') errors.push(message.params.args.map((arg) => arg.value ?? arg.description).join(' '));
  });
  await Promise.all([call('Page.enable'), call('Runtime.enable'), call('Emulation.setFocusEmulationEnabled', { enabled: true })]);
  // Motion ends at once, so every picture shows the final state.
  const media = [{ name: 'prefers-reduced-motion', value: 'reduce' }, { name: 'prefers-color-scheme', value: 'light' }];
  await call('Emulation.setEmulatedMedia', { features: media });
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  return {
    call,
    evaluate,
    async open(url) {
      errors = [];
      const done = new Promise((ready) => (loaded = ready));
      await call('Page.navigate', { url });
      await inTime(url, done);
    },
    /** Calls `listen` for each page that opens in a frame. */
    onFrame: (listen) => (framed = listen),
    takeErrors: () => errors.splice(0),
  };
}

/** Runs in the page: the serious problems, and how far it is wider than the screen. */
const INSPECT = `(async () => {
  const { violations } = await axe.run(document, { resultTypes: ['violations'], rules: { region: { enabled: false } } });
  const page = document.documentElement;
  return {
    problems: violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => ({ id: v.id, help: v.help, nodes: v.nodes.map((n) => n.target.join(' ') + ' :: ' + (n.any[0]?.message ?? n.failureSummary)) })),
    overflow: page.scrollWidth - page.clientWidth,
  };
})()`;

const SETTLE = `(async () => {
  await document.fonts.ready;
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  await new Promise((done) => setTimeout(done, 120));
})()`;

async function checkPage(tab, address, name, out, axe) {
  const found = [];
  await tab.call('Emulation.setDeviceMetricsOverride', { width: VIEWS[0].width, height: 900, deviceScaleFactor: 1, mobile: false });
  await tab.open(`${address}/preview/${name}/`);
  await tab.evaluate(axe);
  // The page is ready when Angular has taken over from the prerendered HTML.
  await tab.evaluate(`(async () => { for (let i = 0; i < 100 && !document.querySelector('[ng-version]'); i++) await new Promise((r) => setTimeout(r, 50)); })()`);
  for (const view of VIEWS) {
    await tab.call('Emulation.setDeviceMetricsOverride', { width: view.width, height: 900, deviceScaleFactor: 1, mobile: false });
    await tab.evaluate(`document.documentElement.classList.toggle('dark', ${!!view.dark}); document.documentElement.dir = '${view.rtl ? 'rtl' : 'ltr'}'; ${SETTLE}`);
    const { problems, overflow } = await tab.evaluate(INSPECT);
    for (const problem of problems) found.push({ name, view: view.name, kind: problem.id, text: problem.help, nodes: problem.nodes });
    if (overflow > 1) found.push({ name, view: view.name, kind: 'overflow', text: `${overflow}px wider than the screen`, nodes: [] });
    const { data } = await tab.call('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(out, `${name}.${view.name}.png`), Buffer.from(data, 'base64'));
  }
  for (const text of tab.takeErrors()) found.push({ name, view: 'any', kind: 'console', text: text.split('\n')[0], nodes: [] });
  return found;
}

/** Runs in the page around the previews. Notes each element in a preview that looks different after it became visible. */
const WATCH_LOOKS = `(() => {
  if (top !== self) return;
  const watched = (window.__watched = new Map());
  // The frame says so itself when its app has started.
  addEventListener('previewready', ({ target }) => (target.started = true), true);
  const look = (element) => {
    const { backgroundColor, color, borderTopColor, borderTopWidth, fontWeight, opacity } = getComputedStyle(element);
    const { x, y, width, height } = element.getBoundingClientRect();
    return [backgroundColor, color, borderTopColor, borderTopWidth, fontWeight, opacity, ...[x, y, width, height].map(Math.round)].join(' ');
  };
  const onScreen = (frame) => { const { top, bottom } = frame.getBoundingClientRect(); return bottom > 0 && top < innerHeight; };
  window.__framesOnScreen = () => [...document.querySelectorAll('iframe')].filter(onScreen);
  const watch = () => {
    requestAnimationFrame(watch);
    for (const frame of window.__framesOnScreen()) {
      const page = frame.contentDocument;
      if (!page?.querySelector('main *') || getComputedStyle(frame).opacity !== '1' || getComputedStyle(page.documentElement).visibility !== 'visible') continue;
      const first = !watched.has(frame);
      if (first) watched.set(frame, { looks: new Map(), changes: [] });
      const { looks, changes } = watched.get(frame);
      for (const element of page.querySelectorAll('body *:not(script, link, style)')) {
        const now = look(element);
        const before = looks.get(element);
        if (!first && before !== now) changes.push(element.cloneNode().outerHTML.slice(0, 90) + ': ' + (before ?? 'new') + ' => ' + now);
        looks.set(element, now);
      }
    }
  };
  requestAnimationFrame(watch);
})()`;

/** Each frame may load its preview once, and show it once. Anything else is seen as a flash. */
async function checkFrames(tab, address, path) {
  const loads = new Map();
  tab.onFrame((frame) => loads.set(frame.id, [...(loads.get(frame.id) ?? []), new URL(frame.url).pathname]));
  await tab.open(`${address}/${path}/`);
  const frames = await tab.evaluate(`(async () => {
    const wait = (time) => new Promise((done) => setTimeout(done, time));
    const done = () => __framesOnScreen().length && __framesOnScreen().every((frame) => frame.started && __watched.has(frame));
    for (let i = 0; i < 100 && !done(); i++) await wait(50);
    await wait(700);
    return __framesOnScreen().map((frame) => ({ started: !!frame.started, changes: __watched.get(frame)?.changes ?? null }));
  })()`);
  tab.onFrame(null);
  const problem = (kind, text, nodes = []) => ({ name: path, view: 'any', kind, text, nodes });
  const previews = [...loads.values()].map((paths) => paths.filter((loaded) => loaded.startsWith('/preview/'))).filter((paths) => paths.length);
  return [
    ...previews.filter((paths) => paths.length > 1).map((paths) => problem('loads twice', paths.join(', then '))),
    ...frames.filter(({ changes }) => !changes).map(() => problem('stays hidden', 'A preview never became visible.')),
    ...frames.filter(({ started }) => !started).map(() => problem('not started', 'The app of a preview did not start.')),
    ...frames.filter(({ changes }) => changes?.length).map(({ changes }) => problem('flash', `${changes.length} changes after the preview was visible.`, changes.slice(0, 6))),
    ...(frames.length ? [] : [problem('no preview', 'The page has no frame with a preview.')]),
  ];
}

/** Runs in the page: the share of the screen, in percent, that went from light to dark or back between two pictures. */
const COMPARE = (first, last, dark) => `(async () => {
  const read = async (data) => {
    const picture = await createImageBitmap(await (await fetch('data:image/png;base64,' + data)).blob(), { resizeWidth: 80, resizeHeight: 56, resizeQuality: 'high' });
    const canvas = Object.assign(document.createElement('canvas'), { width: 80, height: 56 }).getContext('2d');
    canvas.drawImage(picture, 0, 0);
    const { data: pixels } = canvas.getImageData(0, 0, 80, 56);
    return Array.from({ length: 80 * 56 }, (_, i) => 0.3 * pixels[i * 4] + 0.59 * pixels[i * 4 + 1] + 0.11 * pixels[i * 4 + 2]);
  };
  const [a, b] = [await read('${first}'), await read('${last}')];
  return (100 * a.filter((light, i) => (${dark} ? light - b[i] : b[i] - light) > 90).length) / a.length;
})()`;

/** Compares the page without its app, which is what a visitor sees first, with the page when the app has started. */
async function checkRefresh(tab, address, { path, dark, saved, hidden }) {
  const name = path || 'home';
  const picture = async () => (await tab.call('Page.captureScreenshot', { format: 'png' })).data;
  const { identifier } = await tab.call('Page.addScriptToEvaluateOnNewDocument', {
    source: `localStorage.setItem('arc-ng-theme', '${dark ? 'dark' : 'light'}'); ${
      saved ? `localStorage.setItem('arc-ng-theme-customizer', '${JSON.stringify({ ...SAVED_THEME, dark: !dark })}')` : `localStorage.removeItem('arc-ng-theme-customizer')`
    }; ${hidden ? `localStorage.setItem('arc-ng-docs-sidebar', 'hidden')` : `localStorage.removeItem('arc-ng-docs-sidebar')`};`,
  });
  await tab.call('Network.setBlockedURLs', { urls: ['*.js'] });
  await tab.open(`${address}/${path}`);
  await tab.evaluate(SETTLE);
  const first = await picture();
  // The sidebar is too quiet for the pictures, so its place is measured.
  const sidebar = `document.querySelector('.site-docs-sidebar')?.getBoundingClientRect().width ?? null`;
  const firstWidth = await tab.evaluate(sidebar);
  await tab.call('Network.setBlockedURLs', { urls: [] });
  await tab.open(`${address}/${path}`);
  await tab.evaluate(`(async () => { for (let i = 0; i < 100 && !document.querySelector('[ng-version]'); i++) await new Promise((r) => setTimeout(r, 50)); await new Promise((r) => setTimeout(r, 700)); })()`);
  const share = await tab.evaluate(COMPARE(first, await picture(), dark));
  const lastWidth = await tab.evaluate(sidebar);
  await tab.call('Page.removeScriptToEvaluateOnNewDocument', { identifier });
  if (hidden ? firstWidth !== 0 || lastWidth !== 0 : firstWidth !== lastWidth) {
    return [{ name, view: dark ? 'dark-1280' : 'light-1280', kind: 'flash on refresh', text: `The docs sidebar is ${firstWidth}px wide first and then ${lastWidth}px${hidden ? ', but it was hidden' : ''}.`, nodes: [] }];
  }
  if (share < 0.5) return [];
  const text = `${Math.round(share)}% of the screen is ${dark ? 'light first and then dark' : 'dark first and then light'}${saved ? ', with a saved theme' : ''}.`;
  return [{ name, view: dark ? 'dark-1280' : 'light-1280', kind: 'flash on refresh', text, nodes: [] }];
}

/** The Back button returns to the page before, together with its preview. */
async function checkBack(tab, address) {
  const from = 'components/calendar';
  const wait = 'await new Promise((r) => setTimeout(r, 1000));';
  await tab.open(`${address}/${from}/`);
  await tab.evaluate(`(async () => { ${wait} document.querySelector('a[aria-label^="Next:"]').click(); ${wait} history.back(); ${wait} })()`);
  const now = await tab.evaluate(`location.pathname + ' shows ' + document.querySelector('iframe').contentWindow.location.pathname`);
  const right = now.replace(/\/(?= |$)/g, '') === `/${from} shows /preview/calendar`;
  return right ? [] : [{ name: from, view: 'any', kind: 'back button', text: now, nodes: [] }];
}

async function main() {
  const site = resolve(argument('site') ?? join(root, 'dist', 'docs', 'browser'));
  const out = resolve(argument('out') ?? join(root, 'dist', 'browser-check'));
  const previews = join(site, 'preview');
  if (!existsSync(previews)) throw new Error(`No previews in "${site}". Run "npm run build" first.`);
  const all = readdirSync(previews).filter((name) => existsSync(join(previews, name, 'index.html')));
  const only = argument('only')?.split(',');
  const unknown = only?.filter((name) => !all.includes(name)) ?? [];
  if (unknown.length) throw new Error(`No preview named ${unknown.join(', ')}.`);
  const names = only ?? all;
  mkdirSync(out, { recursive: true });

  const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
  const server = await serve(site);
  const address = `http://127.0.0.1:${server.address().port}`;
  const found = [];
  const browsers = [];
  const start = async () => {
    const browser = await launch();
    browsers.push(browser);
    return browser;
  };
  const queue = [...names];
  const checkPreviews = async () => {
    const browser = await start();
    const work = async () => {
      const tab = await openTab(browser);
      for (let name = queue.shift(); name; name = queue.shift()) found.push(...(await checkPage(tab, address, name, out, axe)));
    };
    await Promise.all(Array.from({ length: Math.min(TABS, names.length) }, work));
  };
  const folders = (kind) => readdirSync(join(site, kind), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);
  const pages = [
    ...(only ? [] : PAGES_WITH_FRAMES),
    ...['components', 'blocks'].flatMap((kind) => folders(kind).filter((name) => names.includes(name)).map((name) => `${kind}/${name}`)),
  ];
  const pageCount = pages.length;
  const checkPages = async () => {
    const tab = await openTab(await start());
    await tab.call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await tab.call('Page.addScriptToEvaluateOnNewDocument', { source: WATCH_LOOKS });
    for (let page = pages.shift(); page; page = pages.shift()) found.push(...(await checkFrames(tab, address, page)));
    return tab;
  };
  const refreshes = only
    ? []
    : [true, false].flatMap((dark) => [...REFRESHED.map((path) => ({ path: path && `${path}/`, dark })), { path: 'themes/', dark, saved: true }, { path: 'components/', dark, hidden: true }]);
  const refreshCount = refreshes.length;
  const checkRefreshes = async () => {
    const tab = await openTab(await start());
    await tab.call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
    await tab.call('Network.enable');
    for (let next = refreshes.shift(); next; next = refreshes.shift()) found.push(...(await checkRefresh(tab, address, next)));
  };
  try {
    // One after the other, so the pictures and the timing do not disturb each other.
    await checkPreviews();
    const [tab] = await Promise.all(Array.from({ length: Math.min(PAGE_BROWSERS, pageCount) }, checkPages));
    await Promise.all(Array.from({ length: Math.min(PAGE_BROWSERS, refreshCount) }, checkRefreshes));
    if (!only) found.push(...(await checkBack(tab, address)));
  } finally {
    await Promise.all(browsers.map((browser) => browser.close()));
    server.close();
  }

  writeFileSync(join(out, 'problems.json'), `${JSON.stringify(found, null, 2)}\n`);
  // One line per problem and page, with the views it appears in.
  const groups = Map.groupBy(found, ({ name, kind, text }) => `${name}: ${kind}: ${text}`);
  for (const [line, items] of groups) {
    console.log(`- ${line} (${items.map((item) => item.view).join(', ')})`);
    for (const node of new Set(items.flatMap((item) => item.nodes))) console.log(`    ${node.slice(0, 220)}`);
  }
  console.log(`Browser check: ${names.length} previews in ${VIEWS.length} views and ${pageCount} pages, ${refreshCount} refreshes, ${groups.size} problems. Pictures are in ${out}.`);
  if (groups.size) process.exitCode = 1;
}

await main();
