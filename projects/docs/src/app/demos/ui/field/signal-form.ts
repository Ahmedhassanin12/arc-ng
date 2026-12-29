import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, Injector, signal } from '@angular/core';
import { form, FormField, FormRoot, required, validate } from '@angular/forms/signals';
import { HlmButtonImports, HlmCheckboxImports, HlmFieldImports, HlmSliderImports, HlmTextareaImports } from '@arc-ng/ui';

@Component({
  selector: 'app-field-signal-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, FormRoot, HlmButtonImports, HlmCheckboxImports, HlmFieldImports, HlmSliderImports, HlmTextareaImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <form class="w-full max-w-sm" [formRoot]="form">
      <hlm-field-group>
        <hlm-field>
          <label hlmFieldLabel>What is the budget for?</label>
          <textarea hlmTextarea [formField]="form.reason"></textarea>
          <hlm-field-error>Describe it in a few words</hlm-field-error>
        </hlm-field>
        <hlm-field>
          <p class="flex justify-between text-sm">
            <span id="signal-form-amount" class="font-medium">Amount</span>
            <span class="text-muted-foreground tabular-nums">{{ '$' + request().amount[0] }}</span>
          </p>
          <hlm-slider aria-labelledby="signal-form-amount" [formField]="form.amount" [max]="1000" [step]="50" />
          <hlm-field-error>Choose at least $100</hlm-field-error>
        </hlm-field>
        <hlm-field>
          <div class="flex items-center gap-2.5">
            <hlm-checkbox [formField]="form.agreed" />
            <label hlmFieldLabel>My manager agreed</label>
          </div>
          <hlm-field-error>Ask your manager first, then tick this box</hlm-field-error>
        </hlm-field>
        <div class="flex flex-wrap items-center gap-3">
          <button hlmBtn type="submit">Send request</button>
          <p class="text-sm text-muted-foreground" role="status">{{ result() }}</p>
        </div>
      </hlm-field-group>
    </form>
  `,
})
export class FieldSignalFormExample {
  protected readonly result = signal('');
  protected readonly request = signal({ reason: '', amount: [50], agreed: false });
  protected readonly form = form(
    this.request,
    (path) => {
      required(path.reason);
      validate(path.amount, ({ value }) => (value()[0] < 100 ? { kind: 'tooLow' } : null));
      required(path.agreed);
    },
    {
      submission: {
        action: async () => this.result.set('Request sent'),
        onInvalid: () => {
          this.result.set('');
          this.focusError();
        },
      },
    },
  );

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  /** After the errors are drawn, takes the keyboard to the first field that has one. */
  private focusError(): void {
    const first = '[data-slot="field"][data-matches-spartan-invalid="true"] :is(input, textarea, button, [tabindex="0"])';
    afterNextRender(() => this.element.querySelector<HTMLElement>(first)?.focus(), { injector: this.injector });
  }
}
