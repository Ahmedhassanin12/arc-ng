import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, Injector, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HlmButtonImports, HlmDatePickerImports, HlmFieldImports, HlmInputImports, HlmSelectImports } from '@arc-ng/ui';

@Component({
  selector: 'app-field-reactive-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDatePickerImports, HlmFieldImports, HlmInputImports, HlmSelectImports, ReactiveFormsModule],
  host: { class: 'flex w-full justify-center' },
  template: `
    <form class="w-full max-w-sm" [formGroup]="project" (ngSubmit)="create()">
      <hlm-field-group>
        <hlm-field>
          <label hlmFieldLabel>Project name</label>
          <input hlmInput type="text" formControlName="name" />
          <hlm-field-error>Enter a name for the project</hlm-field-error>
        </hlm-field>
        <hlm-field>
          <label hlmFieldLabel>Region</label>
          <hlm-select formControlName="region">
            <hlm-select-trigger class="w-full"><hlm-select-value placeholder="Choose a region" /></hlm-select-trigger>
            <hlm-select-content *hlmSelectPortal>
              @for (region of regions; track region) {
                <hlm-select-item [value]="region">{{ region }}</hlm-select-item>
              }
            </hlm-select-content>
          </hlm-select>
          <hlm-field-error>Choose where the data is stored</hlm-field-error>
        </hlm-field>
        <hlm-field>
          <label hlmFieldLabel>Due date</label>
          <hlm-date-picker formControlName="due" [autoCloseOnSelect]="true">
            <hlm-date-picker-trigger class="w-full">Choose a date</hlm-date-picker-trigger>
          </hlm-date-picker>
          <hlm-field-error>Choose when it should be done</hlm-field-error>
        </hlm-field>
        <div class="flex flex-wrap items-center gap-3">
          <button hlmBtn type="submit">Create project</button>
          <p class="text-sm text-muted-foreground" role="status">{{ result() }}</p>
        </div>
      </hlm-field-group>
    </form>
  `,
})
export class FieldReactiveFormExample {
  protected readonly regions = ['Frankfurt', 'Virginia', 'Singapore', 'São Paulo'];
  protected readonly result = signal('');
  protected readonly project = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: Validators.required }),
    region: new FormControl<string | null>(null, Validators.required),
    due: new FormControl<Date | null>(null, Validators.required),
  });

  protected create(): void {
    // Shows the errors of the fields nobody has used yet.
    this.project.markAllAsTouched();
    this.result.set(this.project.valid ? 'Project created' : '');
    this.focusError();
  }

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  /** After the errors are drawn, takes the keyboard to the first field that has one. */
  private focusError(): void {
    const first = '[data-slot="field"][data-matches-spartan-invalid="true"] :is(input, textarea, button, [tabindex="0"])';
    afterNextRender(() => this.element.querySelector<HTMLElement>(first)?.focus(), { injector: this.injector });
  }
}
