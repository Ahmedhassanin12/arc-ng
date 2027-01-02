import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoCtaFooter, type FooterLinkClick, type FooterLinkGroup, type FooterLinkItem, type NewsletterStatus } from '../../demo-cta-footer';

@Component({
  selector: 'app-cta-footer-complete-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoCtaFooter],
  host: { class: 'mx-auto block w-full max-w-6xl min-w-0' },
  template: `
    <app-demo-cta-footer
      ctaHeadline="Make the next release a calm one"
      ctaDescription="Free for 14 days. No card, and your pipeline stays as it is."
      ctaPrimaryLabel="Start free"
      ctaSecondaryLabel="Talk to sales"
      brandName="Northstar"
      brandSummary="Watches every release, so you do not have to."
      [columns]="columns"
      [legalLinks]="legalLinks"
      copyright="© 2027 Northstar Labs"
      (primaryClick)="notice.set('Start free was pressed.')"
      (secondaryClick)="notice.set('Talk to sales was pressed.')"
      newsletterHeading="One email a month about shipping well"
      [(newsletterStatus)]="signup"
      (newsletterSubmit)="signup.set('sent')"
      (linkClick)="stay($event)"
    />
    <p class="mt-3 min-h-5 text-center text-sm text-muted-foreground" role="status">{{ notice() }}</p>
  `,
})
export class CtaFooterCompleteExample {
  protected readonly notice = signal('');
  protected readonly signup = signal<NewsletterStatus>('idle');
  protected readonly columns: readonly FooterLinkGroup[] = [
    {
      title: 'Product',
      links: [
        { label: 'Releases', href: '#releases' },
        { label: 'Approvals', href: '#approvals' },
        { label: 'Roll back', href: '#roll-back' },
        { label: 'Pricing', href: '#pricing' },
      ],
    },
    {
      title: 'Resources',
      links: [
        { label: 'Documentation', href: '#docs' },
        { label: 'Changelog', href: '#changelog' },
        { label: 'Guides', href: '#guides' },
        { label: 'Status', href: '#status' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About', href: '#about' },
        { label: 'Security', href: '#security' },
        { label: 'Support', href: '#support' },
      ],
    },
  ];
  protected readonly legalLinks: readonly FooterLinkItem[] = [
    { label: 'Privacy', href: '#privacy' },
    { label: 'Terms', href: '#terms' },
    { label: 'License', href: '#license' },
  ];

  /** These pages do not exist here. With the router, navigate to `link.href` instead. */
  protected stay({ link, event }: FooterLinkClick): void {
    event.preventDefault();
    this.notice.set(link.label + ' was opened.');
  }
}
