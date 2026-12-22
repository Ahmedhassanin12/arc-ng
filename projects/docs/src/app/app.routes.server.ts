import { RenderMode, ServerRoute } from '@angular/ssr';
import { REGISTRY_BLOCK_SLUGS } from './generated/registry-catalog';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'blocks', renderMode: RenderMode.Prerender },
  {
    path: 'blocks/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => REGISTRY_BLOCK_SLUGS.map((slug) => ({ slug })),
  },
  { path: 'showcase', renderMode: RenderMode.Prerender },
  { path: 'templates', renderMode: RenderMode.Prerender },
  { path: 'templates/saas-admin', renderMode: RenderMode.Prerender },
  { path: 'templates/analytics', renderMode: RenderMode.Prerender },
  { path: 'templates/crm', renderMode: RenderMode.Prerender },
  { path: 'docs', renderMode: RenderMode.Prerender },
  { path: 'primitives', renderMode: RenderMode.Prerender },
  { path: 'spartan', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
