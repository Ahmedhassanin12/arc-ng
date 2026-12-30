import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { HlmCheckboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-checkbox-group-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid gap-3 text-sm">
      <label class="flex items-center gap-2 pointer-coarse:min-h-11 font-medium">
        <hlm-checkbox [checked]="all()" [indeterminate]="!all() && chosen().length > 0" (checkedChange)="toggleAll()" />
        All notifications
      </label>
      @for (option of options; track option) {
        <label class="flex items-center gap-2 pointer-coarse:min-h-11 ps-6">
          <hlm-checkbox [checked]="chosen().includes(option)" (checkedChange)="toggle(option)" />
          {{ option }}
        </label>
      }
    </div>
  `,
})
export class CheckboxGroupExample {
  protected readonly options = ['New invoices', 'Failed payments', 'Product news'];
  protected readonly chosen = signal<readonly string[]>(['New invoices', 'Failed payments']);
  protected readonly all = computed(() => this.chosen().length === this.options.length);

  protected toggleAll(): void {
    this.chosen.set(this.all() ? [] : this.options);
  }

  protected toggle(option: string): void {
    this.chosen.update((chosen) =>
      chosen.includes(option) ? chosen.filter((name) => name !== option) : [...chosen, option],
    );
  }
}
