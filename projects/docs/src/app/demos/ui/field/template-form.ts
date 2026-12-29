import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, inject, Injector, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ArcSegmented, HlmButtonImports, HlmFieldImports, HlmInputImports, HlmSwitchImports } from '@arc-ng/ui';

@Component({
  selector: 'app-field-template-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented, FormsModule, HlmButtonImports, HlmFieldImports, HlmInputImports, HlmSwitchImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <form #form="ngForm" class="w-full max-w-sm" (ngSubmit)="save(form.valid)">
      <hlm-field-group>
        <hlm-field>
          <label hlmFieldLabel>Send the report to</label>
          <input hlmInput type="email" name="email" required email [(ngModel)]="email" />
          <hlm-field-error validator="required">Enter an email address</hlm-field-error>
          <hlm-field-error validator="email">Add the &#64;, as in maya&#64;northstar.example</hlm-field-error>
        </hlm-field>
        <hlm-field>
          <p hlmFieldTitle>How often</p>
          <arc-segmented name="rhythm" label="How often" [options]="rhythms" [(ngModel)]="rhythm" />
        </hlm-field>
        <hlm-field orientation="horizontal">
          <label hlmFieldLabel>Include weekends</label>
          <hlm-switch name="weekends" [(ngModel)]="weekends" />
        </hlm-field>
        <div class="flex flex-wrap items-center gap-3">
          <button hlmBtn type="submit">Save settings</button>
          <p class="text-sm text-muted-foreground" role="status">{{ result() }}</p>
        </div>
      </hlm-field-group>
    </form>
  `,
})
export class FieldTemplateFormExample {
  protected readonly rhythms = [
    { value: 'day', label: 'Every day' },
    { value: 'week', label: 'Every week' },
  ];
  protected readonly email = signal('maya@northstar.example');
  protected readonly rhythm = signal('week');
  protected readonly weekends = signal(false);
  protected readonly result = signal('');

  protected save(valid: boolean | null): void {
    this.result.set(valid ? 'Settings saved' : '');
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
