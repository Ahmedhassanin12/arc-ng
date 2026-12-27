#!/usr/bin/env node
/**
 * Opens every preview of the built website in Chrome and looks for what unit tests cannot see.
 *
 * - Accessibility problems that axe calls serious or critical.
 * - Pages wider than the screen.
 * - Errors in the console.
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
  listeners.add((message) => {
    if (message.sessionId !== sessionId) return;
    if (message.method === 'Page.loadEventFired') loaded();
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
  const browser = await launch();
  const found = [];
  try {
    const queue = [...names];
    const work = async () => {
      const tab = await openTab(browser);
      for (let name = queue.shift(); name; name = queue.shift()) found.push(...(await checkPage(tab, address, name, out, axe)));
    };
    await Promise.all(Array.from({ length: Math.min(TABS, names.length) }, work));
  } finally {
    await browser.close();
    server.close();
  }

  writeFileSync(join(out, 'problems.json'), `${JSON.stringify(found, null, 2)}\n`);
  // One line per problem and page, with the views it appears in.
  const groups = Map.groupBy(found, ({ name, kind, text }) => `${name}: ${kind}: ${text}`);
  for (const [line, items] of groups) {
    console.log(`- ${line} (${items.map((item) => item.view).join(', ')})`);
    for (const node of new Set(items.flatMap((item) => item.nodes))) console.log(`    ${node.slice(0, 220)}`);
  }
  console.log(`Browser check: ${names.length} previews in ${VIEWS.length} views, ${groups.size} problems. Pictures are in ${out}.`);
  if (groups.size) process.exitCode = 1;
}

await main();
