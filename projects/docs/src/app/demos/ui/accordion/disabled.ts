import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAccordionImports } from '@arc-ng/ui';

@Component({
  selector: 'app-accordion-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAccordionImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-accordion class="max-w-lg">
      <hlm-accordion-item>
        <hlm-accordion-trigger>Billing history</hlm-accordion-trigger>
        <hlm-accordion-content>12 invoices since January.</hlm-accordion-content>
      </hlm-accordion-item>
      <hlm-accordion-item disabled>
        <hlm-accordion-trigger>Audit log (Business plan)</hlm-accordion-trigger>
        <hlm-accordion-content>Every change, with who made it.</hlm-accordion-content>
      </hlm-accordion-item>
    </hlm-accordion>
  `,
})
export class AccordionDisabledExample {}
