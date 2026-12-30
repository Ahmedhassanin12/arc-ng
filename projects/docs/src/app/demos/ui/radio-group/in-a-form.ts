import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmButtonImports, HlmFieldImports, HlmRadioGroupImports } from '@arc-ng/ui';

@Component({
  selector: 'app-radio-group-in-a-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmFieldImports, HlmRadioGroupImports, ReactiveFormsModule],
  host: { class: 'flex w-full justify-center' },
  template: `
    <form class="grid w-full max-w-xs gap-4" novalidate (submit)="save($event)">
      <hlm-field>
        <p hlmFieldTitle id="radio-group-form-title">Reason for the refund</p>
        <hlm-radio-group class="text-sm" aria-labelledby="radio-group-form-title" [formControl]="reason">
          <label class="flex cursor-pointer items-center gap-2.5 pointer-coarse:min-h-11"><hlm-radio value="duplicate" /> Paid twice</label>
          <label class="flex cursor-pointer items-center gap-2.5 pointer-coarse:min-h-11"><hlm-radio value="cancelled" /> Order cancelled</label>
          <label class="flex cursor-pointer items-center gap-2.5 pointer-coarse:min-h-11"><hlm-radio value="other" /> Something else</label>
        </hlm-radio-group>
        <hlm-field-error>Choose a reason</hlm-field-error>
      </hlm-field>
      <button hlmBtn type="submit" class="w-fit">Refund $48.00</button>
    </form>
  `,
})
export class RadioGroupInAFormExample {
  protected readonly reason = new FormControl<string | null>(null, Validators.required);

  protected save(event: Event): void {
    event.preventDefault();
    this.reason.markAsTouched();
  }
}
