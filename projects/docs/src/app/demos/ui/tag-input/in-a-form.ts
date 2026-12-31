import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ArcTagInput, HlmButtonImports, HlmFieldImports } from '@arc-ng/ui';

@Component({
  selector: 'app-tag-input-in-a-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcTagInput, HlmButtonImports, HlmFieldImports, ReactiveFormsModule],
  host: { class: 'flex w-full justify-center' },
  template: `
    <form class="grid w-full max-w-md gap-4" novalidate (submit)="save($event)">
      <hlm-field>
        <label hlmFieldLabel>Skills</label>
        <arc-tag-input placeholder="Add a skill..." [suggestions]="suggestions" [formControl]="skills" />
        <hlm-field-error>Add at least one skill</hlm-field-error>
      </hlm-field>
      <button hlmBtn type="submit" class="w-fit">Save profile</button>
    </form>
  `,
})
export class TagInputInAFormExample {
  protected readonly suggestions = ['Angular', 'Accessibility', 'TypeScript'];
  protected readonly skills = new FormControl<readonly string[]>([], { nonNullable: true, validators: Validators.required });

  protected save(event: Event): void {
    event.preventDefault();
    this.skills.markAsTouched();
  }
}
