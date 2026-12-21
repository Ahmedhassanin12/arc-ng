#!/usr/bin/env node
/**
 * Records screenshots and video clips for Arc-NG blocks using Playwright.
 *
 * Usage:
 *   npm run record:blocks
 *   node scripts/record-blocks.mjs --base-url http://localhost:4201 --blocks stats-overview,data-table
 *   node scripts/record-blocks.mjs --gif
 *
 * Requires Playwright (`npm i -D playwright && npx playwright install chromium`).
 * Optional `--gif` conversion requires `ffmpeg` on PATH.
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

function parseArgs(argv) {
  const args = {
    baseUrl: 'http://localhost:4201',
    outDir: resolve('launch-assets'),
    previewDir: resolve('previews'),
    blocks: null,
    gif: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === '--base-url' && argv[i + 1]) args.baseUrl = argv[++i];
    else if (flag === '--out-dir' && argv[i + 1]) args.outDir = resolve(argv[++i]);
    else if (flag === '--preview-dir' && argv[i + 1]) args.previewDir = resolve(argv[++i]);
    else if (flag === '--blocks' && argv[i + 1]) args.blocks = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else if (flag === '--gif') args.gif = true;
  }
  return args;
}

function loadBlockSlugs() {
  const indexPath = resolve('registry', 'public', 'index.json');
  if (!existsSync(indexPath)) {
    throw new Error('registry/public/index.json not found. Run `npm run build:registry` first.');
  }
  const index = JSON.parse(readFileSync(indexPath, 'utf8'));
  return index.blocks.map((b) => b.name);
}

function hasFfmpeg() {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

async function run() {
  const opts = parseArgs(process.argv.slice(2));
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error(
      'Playwright is not installed. Run:\n  npm install -D playwright\n  npx playwright install chromium',
    );
    process.exit(1);
  }

  const allSlugs = loadBlockSlugs();
  const targets = opts.blocks ? allSlugs.filter((s) => opts.blocks.includes(s)) : allSlugs;
  if (targets.length === 0) {
    console.error('No matching blocks found to record.');
    process.exit(1);
  }

  mkdirSync(opts.outDir, { recursive: true });
  mkdirSync(opts.previewDir, { recursive: true });

  const viewports = [
    { name: '16x9', width: 1280, height: 720 },
    { name: '1x1', width: 720, height: 720 },
  ];
  const themes = ['light', 'dark'];
  const convertGif = opts.gif && hasFfmpeg();
  if (opts.gif && !convertGif) {
    console.warn('ffmpeg not found on PATH — skipping GIF conversion (WebM clips will still be saved).');
  }

  const browser = await playwright.chromium.launch();
  try {
    for (const slug of targets) {
      const url = `${opts.baseUrl.replace(/\/$/, '')}/blocks/${slug}`;
      for (const vp of viewports) {
        for (const theme of themes) {
          const clipDir = join(opts.outDir, slug, `${vp.name}-${theme}`);
          mkdirSync(clipDir, { recursive: true });

          const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            colorScheme: theme,
            recordVideo: { dir: clipDir, size: { width: vp.width, height: vp.height } },
          });
          const page = await context.newPage();
          await page.goto(url, { waitUntil: 'networkidle' });

          if (theme === 'dark') {
            await page.evaluate(() => document.documentElement.classList.add('dark'));
            await page.waitForTimeout(200);
          }

          // Allow arc-rise & count-up entrance animation to play out
          await page.waitForTimeout(900);

          // Save canonical preview PNG (16:9 light)
          if (vp.name === '16x9' && theme === 'light') {
            await page.screenshot({ path: join(opts.previewDir, `${slug}.png`), fullPage: false });
          }

          // Trigger a gentle interaction (switch to Code tab and back)
          const codeTab = page.getByRole('tab', { name: 'Code' });
          if (await codeTab.count()) {
            await codeTab.click();
            await page.waitForTimeout(600);
            const previewTab = page.getByRole('tab', { name: 'Preview' });
            if (await previewTab.count()) {
              await previewTab.click();
              await page.waitForTimeout(500);
            }
          }

          const videoPath = await page.video()?.path();
          await context.close();

          if (convertGif && videoPath && existsSync(videoPath)) {
            const gifPath = join(opts.outDir, slug, `${vp.name}-${theme}.gif`);
            execFileSync('ffmpeg', [
              '-y',
              '-i',
              videoPath,
              '-vf',
              `fps=12,scale=${Math.min(vp.width, 800)}:-1:flags=lanczos`,
              '-loop',
              '0',
              gifPath,
            ], { stdio: 'ignore' });
          }
          console.log(`Recorded ${slug} (${vp.name}, ${theme})`);
        }
      }
    }
  } finally {
    await browser.close();
  }

  console.log(`Done. Clips saved to ${opts.outDir}; previews saved to ${opts.previewDir}.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
