import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmAccordionImports, HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-accordion-from-code-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAccordionImports, HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-lg justify-items-start gap-4">
      <button hlmBtn variant="outline" size="sm" type="button" (click)="payment.set(!payment())">
        {{ payment() ? 'Close payment' : 'Open payment' }}
      </button>
      <hlm-accordion type="multiple">
        <hlm-accordion-item [(opened)]="address">
          <hlm-accordion-trigger>Delivery address</hlm-accordion-trigger>
          <hlm-accordion-content>418 Market Street, San Francisco</hlm-accordion-content>
        </hlm-accordion-item>
        <hlm-accordion-item [(opened)]="payment">
          <hlm-accordion-trigger>Payment</hlm-accordion-trigger>
          <hlm-accordion-content>Visa ending in 4242</hlm-accordion-content>
        </hlm-accordion-item>
      </hlm-accordion>
    </div>
  `,
})
export class AccordionFromCodeExample {
  protected readonly address = signal(false);
  protected readonly payment = signal(true);
}
