export interface SiteCheckoutUrls {
  readonly personal: string;
  readonly team: string;
}

export interface SiteConfig {
  readonly brandName: string;
  readonly tagline: string;
  readonly githubUrl: string;
  readonly docsUrl: string;
  readonly waitlistEndpoint: string;
  readonly checkoutUrls: SiteCheckoutUrls;
  readonly pricing: {
    readonly personal: number;
    readonly team: number;
  };
}

/**
 * Central site configuration. Replace Lemon Squeezy checkout URLs and waitlist
 * endpoint here before deploying to production.
 */
export const SITE_CONFIG: SiteConfig = {
  brandName: 'Arc-NG',
  tagline: 'Motion-polished Angular 22 dashboard blocks built on signals, Tailwind v4, and spartan-ng.',
  githubUrl: 'https://github.com/Ahmedhassanin12/arc-ng',
  docsUrl: 'https://arc-ng.dev/docs',
  waitlistEndpoint: '',
  checkoutUrls: {
    personal: 'https://arc-ng.lemonsqueezy.com/buy/personal-placeholder',
    team: 'https://arc-ng.lemonsqueezy.com/buy/team-placeholder',
  },
  pricing: {
    personal: 119,
    team: 299,
  },
};
