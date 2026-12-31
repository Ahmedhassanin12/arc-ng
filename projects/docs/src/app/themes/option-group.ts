import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export interface ThemeOption {
  readonly value: string;
  readonly label: string;
}

/** One setting of the theme customizer: a name, and a button for each choice. */
@Component({
  selector: 'app-theme-option-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <p class="mb-1.5 text-sm font-medium" aria-hidden="true">{{ label() }}</p>
    <div
      role="group"
      [attr.aria-label]="label()"
      class="grid gap-1.5"
      [class]="columns() === 5 ? 'grid-cols-5' : 'grid-cols-3 max-lg:-mx-3.5 max-lg:flex max-lg:overflow-x-auto max-lg:p-1 max-lg:px-3.5'"
    >
      @for (option of options(); track option.value) {
        @let selected = value() === option.value;
        <button
          type="button"
          class="min-h-9 cursor-pointer rounded-md border px-1 text-sm outline-none transition-colors duration-(--duration-fast) hover:bg-hover active:bg-accent focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11 max-lg:shrink-0 max-lg:px-3"
          [class]="selected ? 'border-primary bg-accent text-foreground' : 'border-outline bg-card text-muted-foreground'"
          [attr.aria-pressed]="selected"
          (click)="picked.emit(option.value)"
        >
          {{ option.label }}
        </button>
      }
    </div>
  `,
})
export class ThemeOptionGroup {
  /** Name of the setting. */
  readonly label = input.required<string>();
  /** The choices. */
  readonly options = input.required<readonly ThemeOption[]>();
  /** The current choice. */
  readonly value = input.required<string>();
  /** Choices in one row. */
  readonly columns = input<3 | 5>(3);
  /** Emits the choice that was pressed. */
  readonly picked = output<string>();
}
