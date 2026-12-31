import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmAccordionImports } from '@arc-ng/ui';

@Component({
  selector: 'app-accordion-multiple-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAccordionImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-accordion type="multiple" class="max-w-lg">
      @for (question of questions; track question.title) {
        <hlm-accordion-item [opened]="$index < 2">
          <hlm-accordion-trigger>{{ question.title }}</hlm-accordion-trigger>
          <hlm-accordion-content>{{ question.text }}</hlm-accordion-content>
        </hlm-accordion-item>
      }
    </hlm-accordion>
  `,
})
export class AccordionMultipleExample {
  protected readonly questions = [
    { title: 'Can I change my plan later?', text: 'Yes. You pay the difference for the rest of the month, and a smaller plan starts with your next invoice.' },
    { title: 'What happens when a trial ends?', text: 'Your workspace becomes read-only. Nothing is deleted for 90 days, so you can still choose a plan.' },
    { title: 'Do you offer refunds?', text: 'Within 14 days of the first payment, to the card you paid with.' },
  ];
}
