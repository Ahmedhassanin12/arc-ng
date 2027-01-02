import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoCtaFooter } from '../../demo-cta-footer';

@Component({
  selector: 'app-cta-footer-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoCtaFooter],
  host: { class: 'mx-auto block max-w-5xl min-w-0' },
  template: `
    <app-demo-cta-footer brandName="Northstar" [loading]="true" />
  `,
})
export class CtaFooterLoadingExample {}
