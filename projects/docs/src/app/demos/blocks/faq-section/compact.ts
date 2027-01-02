import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoFaqSection, type FaqItem } from '../../demo-faq-section';

@Component({
  selector: 'app-faq-section-compact-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoFaqSection],
  host: { class: 'mx-auto block max-w-4xl min-w-0' },
  template: `
    <app-demo-faq-section
      title="Billing questions"
      [items]="items"
      [searchable]="false"
      supportLabel=""
    />
  `,
})
export class FaqSectionCompactExample {
  protected readonly items: readonly FaqItem[] = [
    { id: 'b1', question: 'Do you issue VAT invoices?', answer: 'Yes. Add your tax ID in billing settings and every receipt updates automatically.' },
    { id: 'b2', question: 'Is there a free trial?', answer: 'Every paid plan includes a 14-day trial without requiring a card upfront.' },
  ];
}
