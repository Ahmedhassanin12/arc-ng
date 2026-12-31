export interface NavLink {
  readonly label: string;
  readonly path: string;
}

export const MAIN_LINKS: readonly NavLink[] = [
  { label: 'Components', path: '/components' },
  { label: 'Blocks', path: '/blocks' },
  { label: 'Templates', path: '/templates' },
  { label: 'Themes', path: '/themes' },
  { label: 'Showcase', path: '/showcase' },
  { label: 'Pro', path: '/pro' },
];

export const GUIDE_LINKS: readonly NavLink[] = [
  { label: 'Installation', path: '/docs' },
  { label: 'Design system', path: '/docs/foundations' },
  { label: 'Make it yours', path: '/themes' },
  { label: 'AI docs', path: '/docs/ai' },
];

export const FOOTER_GROUPS: readonly { readonly title: string; readonly links: readonly NavLink[] }[] = [
  {
    title: 'Library',
    links: [
      { label: 'Components', path: '/components' },
      { label: 'Blocks', path: '/blocks' },
      { label: 'Templates', path: '/templates' },
      { label: 'Themes', path: '/themes' },
      { label: 'Showcase', path: '/showcase' },
    ],
  },
  {
    title: 'Docs',
    links: [
      { label: 'Installation', path: '/docs' },
      { label: 'Design system', path: '/docs/foundations' },
      { label: 'AI docs', path: '/docs/ai' },
      { label: 'MCP server', path: '/docs/ai#connect-the-mcp-server' },
      { label: 'llms.txt', path: '/llms.txt' },
    ],
  },
  {
    title: 'Product',
    links: [
      { label: 'Pro', path: '/pro' },
      { label: 'Changelog', path: '/changelog' },
      { label: 'Roadmap', path: '/roadmap' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Licensing', path: '/licensing' },
      { label: 'MIT licence', path: '/licence' },
      { label: 'Terms', path: '/terms' },
      { label: 'Privacy', path: '/privacy' },
      { label: 'Refunds', path: '/refunds' },
    ],
  },
];
