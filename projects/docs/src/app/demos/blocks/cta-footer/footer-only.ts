import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoCtaFooter, type FooterLinkGroup } from '../../demo-cta-footer';

@Component({
  selector: 'app-cta-footer-footer-only-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoCtaFooter],
  host: { class: 'mx-auto block w-full max-w-6xl min-w-0' },
  template: `
    <app-demo-cta-footer
      brandName="Relay"
      brandSummary="Workspace tooling for human-reviewed agent runs."
      [showNewsletter]="false"
      [columns]="columns"
      (linkClick)="$event.event.preventDefault()"
    />
  `,
})
export class CtaFooterFooterOnlyExample {
  protected readonly columns: readonly FooterLinkGroup[] = [
    { title: 'Platform', links: [{ label: 'Runs', href: '#runs' }, { label: 'Approvals', href: '#approvals' }] },
    { title: 'Developers', links: [{ label: 'API Reference', href: '#api' }, { label: 'CLI', href: '#cli' }] },
    { title: 'Legal', links: [{ label: 'Privacy', href: '#privacy' }, { label: 'Terms', href: '#terms' }] },
  ];
}
