import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ArcNumberInput, HlmButtonImports, HlmFieldImports } from '@arc-ng/ui';

@Component({
  selector: 'app-number-input-in-a-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcNumberInput, HlmButtonImports, HlmFieldImports, ReactiveFormsModule],
  host: { class: 'flex w-full justify-center' },
  template: `
    <form class="grid w-full max-w-xs gap-4" novalidate (submit)="save($event)">
      <hlm-field>
        <label hlmFieldLabel>Licences</label>
        <arc-number-input [min]="0" [formControl]="licences" />
        <hlm-field-error>Enter how many licences you need</hlm-field-error>
      </hlm-field>
      <button hlmBtn type="submit" class="w-fit">Add to order</button>
    </form>
  `,
})
export class NumberInputInAFormExample {
  protected readonly licences = new FormControl<number | null>(null, Validators.required);

  protected save(event: Event): void {
    event.preventDefault();
    this.licences.markAsTouched();
  }
}
