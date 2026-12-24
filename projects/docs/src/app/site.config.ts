export interface SiteConfig {
  readonly brandName: string;
  /** Address of the website, without a slash at the end. Used for link previews and the sitemap. */
  readonly siteUrl: string;
  readonly githubUrl: string;
  /** Leave a link empty until the product is on sale: the site then says so instead of linking. */
  readonly checkoutUrls: { readonly personal: string; readonly team: string };
  /** One-time prices in US dollars. */
  readonly pricing: { readonly personal: number; readonly team: number };
}

/** Fill in `checkoutUrls` before Pro goes on sale. */
export const SITE_CONFIG: SiteConfig = {
  brandName: 'Arc-NG',
  siteUrl: 'https://arc-ng.pages.dev',
  githubUrl: 'https://github.com/Ahmedhassanin12/arc-ng',
  checkoutUrls: { personal: '', team: '' },
  pricing: { personal: 119, team: 299 },
};
