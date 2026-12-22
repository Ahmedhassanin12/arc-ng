import type { ResolveFn, Route, Routes } from '@angular/router';
import { loadProTemplate } from './generated/pro-template-loaders';
import { SITE_TEMPLATES } from './generated/site/catalog';
import { loadExamples, loadItemDetail, loadSitePage } from './generated/site/loaders';
import { SiteLayout } from './shell/site-layout';
import { findItem } from './site-data';

const BRAND = 'Arc-NG';
const titleOf = (name: string | undefined): string => (name ? `${name} | ${BRAND}` : BRAND);

const itemTitle: ResolveFn<string> = (route) => titleOf(findItem(route.paramMap.get('slug') ?? '')?.title);
const templateTitle: ResolveFn<string> = (route) =>
  titleOf(SITE_TEMPLATES.find((template) => template.name === route.paramMap.get('slug'))?.title);

const itemPage = (kind: 'component' | 'block'): Route => ({
  path: `${kind}s/:slug`,
  loadComponent: () => import('./pages/item-page').then((m) => m.ItemPage),
  title: itemTitle,
  data: { kind },
  resolve: {
    detail: (route: Parameters<ResolveFn<unknown>>[0]) => loadItemDetail(route.paramMap.get('slug') ?? ''),
    examples: (route: Parameters<ResolveFn<unknown>>[0]) => loadExamples(route.paramMap.get('slug') ?? ''),
  },
});

const contentPage = (path: string, title: string, name = path, guide = false): Route => ({
  path,
  loadComponent: () => import('./pages/content-page').then((m) => m.ContentPage),
  title: titleOf(title),
  data: { address: path, guide },
  resolve: { page: () => loadSitePage(name) },
});

export const routes: Routes = [
  ...SITE_TEMPLATES.map(({ name, title }) => ({
    path: `preview/${name}`,
    loadComponent: () => import('./pages/preview').then((m) => m.PreviewPage),
    title: titleOf(title),
    data: { name },
    resolve: { template: () => loadProTemplate(name) },
  })),
  {
    path: 'preview/:name',
    loadComponent: () => import('./pages/preview').then((m) => m.PreviewPage),
    title: titleOf('Preview'),
  },
  {
    path: '',
    component: SiteLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./pages/landing').then((m) => m.Landing),
        title: `${BRAND}: Angular UI library for dashboards`,
      },
      {
        path: '',
        loadComponent: () => import('./shell/docs-layout').then((m) => m.DocsLayout),
        children: [
      {
        path: 'components',
        loadComponent: () => import('./pages/catalog').then((m) => m.Catalog),
        title: titleOf('Components'),
        data: { kind: 'component' },
      },
      itemPage('component'),
      {
        path: 'blocks',
        loadComponent: () => import('./pages/catalog').then((m) => m.Catalog),
        title: titleOf('Blocks'),
        data: { kind: 'block' },
      },
      itemPage('block'),
          contentPage('docs', 'Installation', 'docs', true),
          contentPage('docs/ai', 'AI docs', 'ai', true),
        ],
      },
      {
        path: 'templates',
        loadComponent: () => import('./pages/templates-index').then((m) => m.TemplatesIndex),
        title: titleOf('Templates'),
      },
      {
        path: 'templates/:slug',
        loadComponent: () => import('./pages/template-page').then((m) => m.TemplatePage),
        title: templateTitle,
      },
      {
        path: 'showcase',
        loadComponent: () => import('./pages/showcase').then((m) => m.Showcase),
        title: titleOf('Showcase'),
      },
      { path: 'pro', loadComponent: () => import('./pages/pro').then((m) => m.ProPage), title: titleOf('Pro') },
      {
        path: 'pricing',
        loadComponent: () => import('./pages/pricing').then((m) => m.PricingPage),
        title: titleOf('Pricing'),
      },
      contentPage('changelog', 'Changelog'),
      contentPage('roadmap', 'Roadmap'),
      contentPage('licensing', 'Licensing'),
      contentPage('licence', 'Licence'),
      contentPage('terms', 'Terms'),
      contentPage('privacy', 'Privacy'),
      contentPage('refunds', 'Refunds'),
      // Addresses from before the redesign.
      { path: 'primitives', redirectTo: 'components' },
      { path: 'spartan', redirectTo: 'components' },
      {
        path: '**',
        loadComponent: () => import('./pages/not-found').then((m) => m.NotFound),
        title: titleOf('Page not found'),
      },
    ],
  },
];
