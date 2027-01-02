import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoFaqSection } from '../../demo-faq-section';

@Component({
  selector: 'app-faq-section-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoFaqSection],
  host: { class: 'mx-auto block max-w-4xl min-w-0' },
  template: `
    <app-demo-faq-section [items]="[]" [searchable]="false" emptyLabel="No frequently asked questions published yet." />
  `,
})
export class FaqSectionEmptyExample {}
