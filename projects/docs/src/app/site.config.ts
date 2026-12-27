export interface SiteConfig {
  readonly brandName: string;
  /** Address of the website, without a slash at the end. Used for link previews and the sitemap. */
  readonly siteUrl: string;
  readonly githubUrl: string;
  /** GitHub issue form for Pro early-access requests (zero-cost validation). */
  readonly earlyAccessIssueUrl: string;
  /** GitHub issue form for product feedback and block requests. */
  readonly feedbackIssueUrl: string;
  /** Reserved for future commercial checkout; left empty during demand validation. */
  readonly checkoutUrls: { readonly personal: string; readonly team: string };
}

/** `checkoutUrls` remain empty while Pro is in pre-launch demand validation. */
export const SITE_CONFIG: SiteConfig = {
  brandName: 'Arc-NG',
  siteUrl: 'https://arc-ng.pages.dev',
  githubUrl: 'https://github.com/Ahmedhassanin12/arc-ng',
  earlyAccessIssueUrl: 'https://github.com/Ahmedhassanin12/arc-ng/issues/new?template=early-access.yml',
  feedbackIssueUrl: 'https://github.com/Ahmedhassanin12/arc-ng/issues/new?template=feature-feedback.yml',
  checkoutUrls: { personal: '', team: '' },
};
