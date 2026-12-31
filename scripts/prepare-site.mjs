#!/usr/bin/env node
/**
 * Last step before the website goes online. Run it after `npm run build`.
 *
 * - Adds what a shared link shows (title, text, picture) and the one address of each page.
 * - Gives files their full address. Cloudflare repeats them in a header, where a relative one starts at the wrong folder.
 * - Writes `sitemap.xml` and `robots.txt` for search engines.
 * - Adds `404.html`, so an unknown address gets a real "not found" answer with our own page.
 * - Stops when something would be missing online, such as the live apps, which need the private Pro repository.
 */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(root, 'dist', 'docs', 'browser');
const address = readFileSync(join(root, 'projects', 'docs', 'src', 'app', 'site.config.ts'), 'utf8').match(/siteUrl: '(https:[^']+)'/)[1];
const page = (...path) => {
  const file = join(site, ...path, 'index.html');
  if (!existsSync(file)) throw new Error(`Missing page: /${path.join('/')}. Run "npm run build" first.`);
  return readFileSync(file, 'utf8');
};

page();
if (!existsSync(join(site, '_headers'))) throw new Error('Missing _headers.');
for (const [name, text] of Object.entries({ 'saas-admin': 'Northstar', analytics: 'Pulse', crm: 'Beacon', 'ai-workspace': 'Relay' })) {
  if (!page('preview', name).includes(text)) {
    throw new Error(`The live app "${name}" is not in this build. Build it on a computer that has the arc-ng-pro folder beside this one.`);
  }
}

// The picture shown with a shared link. Its address changes with the picture, because apps keep old copies.
const picture = `${address}/og.png?v=${createHash('sha256').update(readFileSync(join(site, 'og.png'))).digest('hex').slice(0, 8)}`;

const pages = [];
for (const entry of readdirSync(site, { recursive: true, withFileTypes: true })) {
  if (entry.name !== 'index.html') continue;
  const file = join(entry.parentPath, entry.name);
  const path = relative(site, entry.parentPath).replaceAll('\\', '/');
  const html = readFileSync(file, 'utf8').replace(/(<link rel="(?:modulepreload|preload|stylesheet)"[^>]*? href=")(?!\/|https?:)/g, '$1/');
  writeFileSync(file, html);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const text = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  // Old addresses only send people on, and previews belong to other pages.
  if (!title || !text || path.startsWith('preview/')) continue;
  const url = path ? `${address}/${path}/` : `${address}/`;
  const tags = [
    `<link rel="canonical" href="${url}">`,
    ...Object.entries({
      'og:type': 'website',
      'og:site_name': 'Arc-NG',
      'og:title': title,
      'og:description': text,
      'og:url': url,
      'og:image': picture,
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': 'Angular interfaces, crafted with real taste. Free components and blocks.',
    }).map(([property, content]) => `<meta property="${property}" content="${content}">`),
    '<meta name="twitter:card" content="summary_large_image">',
  ].join('');
  if (!html.includes('property="og:title"')) writeFileSync(file, html.replace('</head>', `${tags}</head>`));
  pages.push(url);
}
pages.sort();
writeFileSync(
  join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`,
);
writeFileSync(join(site, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${address}/sitemap.xml\n`);
copyFileSync(join(site, 'index.csr.html'), join(site, '404.html'));
console.log(`${pages.length} pages for search engines.`);
console.log(`Ready to upload: ${readdirSync(site, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).length} files in dist/docs/browser`);
