import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ArcSegmented, HlmButtonImports, HlmFieldImports } from '@arc-ng/ui';

@Component({
  selector: 'app-segmented-in-a-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented, HlmButtonImports, HlmFieldImports, ReactiveFormsModule],
  host: { class: 'flex w-full justify-center' },
  template: `
    <form class="grid w-full max-w-xs gap-4" novalidate (submit)="save($event)">
      <hlm-field>
        <p hlmFieldTitle>Priority</p>
        <arc-segmented class="w-full" [options]="priorities" label="Priority" [formControl]="priority" />
        <hlm-field-error>Choose a priority</hlm-field-error>
      </hlm-field>
      <button hlmBtn type="submit" class="w-fit">Create ticket</button>
    </form>
  `,
})
export class SegmentedInAFormExample {
  protected readonly priorities = [
    { value: 'low', label: 'Low' },
    { value: 'normal', label: 'Normal' },
    { value: 'high', label: 'High' },
  ];
  protected readonly priority = new FormControl<string | undefined>(undefined, Validators.required);

  protected save(event: Event): void {
    event.preventDefault();
    this.priority.markAsTouched();
  }
}
