import { RenderMode, type ServerRoute } from '@angular/ssr';
import { SITE_ITEMS, SITE_TEMPLATES } from './generated/site/catalog';

const slugsOf = (kind: 'component' | 'block') =>
  SITE_ITEMS.filter((item) => item.kind === kind).map(({ name }) => ({ slug: name }));

export const serverRoutes: ServerRoute[] = [
  { path: 'components/:slug', renderMode: RenderMode.Prerender, getPrerenderParams: async () => slugsOf('component') },
  { path: 'blocks/:slug', renderMode: RenderMode.Prerender, getPrerenderParams: async () => slugsOf('block') },
  {
    path: 'templates/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => SITE_TEMPLATES.map(({ name }) => ({ slug: name })),
  },
  ...SITE_TEMPLATES.map(({ name }): ServerRoute => ({ path: `preview/${name}`, renderMode: RenderMode.Prerender })),
  {
    path: 'preview/:name',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => SITE_ITEMS.map(({ name }) => ({ name })),
  },
  ...[
    '', 'components', 'blocks', 'templates', 'themes', 'showcase', 'pro', 'pricing', 'docs', 'docs/foundations', 'docs/ai', 'changelog',
    'roadmap', 'licensing', 'licence', 'terms', 'privacy', 'refunds', 'primitives', 'spartan',
  ].map((path): ServerRoute => ({ path, renderMode: RenderMode.Prerender })),
  { path: '**', renderMode: RenderMode.Client },
];
