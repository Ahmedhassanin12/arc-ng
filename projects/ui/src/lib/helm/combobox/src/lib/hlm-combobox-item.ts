import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';
import { BrnComboboxItem } from '@spartan-ng/brain/combobox';
import { classes } from '@arc-ng/ui/utils';

@Component({
  selector: 'hlm-combobox-item',
  exportAs: 'hlmComboboxItem',
  imports: [NgIcon],
  providers: [provideIcons({ lucideCheck })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: BrnComboboxItem, inputs: ['id', 'disabled', 'value'] }],
  host: { 'data-slot': 'combobox-item' },
  template: `
    <ng-content />
    @if (_active()) {
      <ng-icon name="lucideCheck" class="icon-4 absolute end-2" aria-hidden="true" />
    }
  `,
})
export class HlmComboboxItem {
  protected readonly _active = inject(BrnComboboxItem).active;

  constructor() {
    classes(
      () =>
        'relative flex w-full cursor-pointer items-center gap-2 rounded-sm py-1.5 ps-2 pe-8 text-sm outline-hidden select-none pointer-coarse:min-h-11 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:active:bg-[color-mix(in_oklch,var(--accent),var(--foreground)_8%)] data-disabled:pointer-events-none data-disabled:opacity-50 data-hidden:hidden',
    );
  }
}
