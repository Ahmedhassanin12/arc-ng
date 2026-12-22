import type { Routes } from '@angular/router';
import { loadProTemplate } from './generated/pro-template-loaders';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/landing').then((m) => m.Landing),
    title: 'Arc-NG — Motion-Polished Angular 22 Dashboard Blocks',
  },
  {
    path: 'blocks',
    loadComponent: () => import('./pages/blocks-catalog').then((m) => m.BlocksCatalog),
    title: 'Arc-NG — Block Catalog',
  },
  {
    path: 'blocks/:slug',
    loadComponent: () => import('./pages/block-detail').then((m) => m.BlockDetail),
    title: 'Arc-NG — Block Detail',
  },
  {
    path: 'showcase',
    loadComponent: () => import('./pages/blocks-demo').then((m) => m.BlocksDemo),
    title: 'Arc-NG — Live Block Showcase',
  },
  {
    path: 'templates',
    loadComponent: () => import('./pages/templates-index').then((m) => m.TemplatesIndex),
    title: 'Arc-NG — Templates',
  },
  {
    path: 'templates/saas-admin',
    loadComponent: () => loadProTemplate('saas-admin'),
    title: 'Arc-NG — SaaS Admin Template',
  },
  {
    path: 'templates/analytics',
    loadComponent: () => loadProTemplate('analytics'),
    title: 'Arc-NG — Analytics Template',
  },
  {
    path: 'templates/crm',
    loadComponent: () => loadProTemplate('crm'),
    title: 'Arc-NG — CRM Template',
  },
  {
    path: 'docs',
    loadComponent: () => import('./pages/docs-page').then((m) => m.DocsPage),
    title: 'Arc-NG — Documentation',
  },
  {
    path: 'primitives',
    loadComponent: () => import('./pages/primitives-showcase').then((m) => m.PrimitivesShowcase),
    title: 'Arc-NG — Primitives Showcase',
  },
  {
    path: 'spartan',
    loadComponent: () => import('./pages/spartan-demo').then((m) => m.SpartanDemo),
    title: 'Arc-NG — Spartan UI',
  },
  { path: '**', redirectTo: '' },
];
