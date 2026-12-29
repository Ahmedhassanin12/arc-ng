import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BrnComboboxEmpty } from '@spartan-ng/brain/combobox';

/** Says that nothing matches. It stays in place, so that screen readers hear it. */
@Component({
  selector: '[hlmComboboxEmpty],hlm-combobox-empty',
  exportAs: 'hlmComboboxEmpty',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [BrnComboboxEmpty],
  host: { 'data-slot': 'combobox-empty', class: 'block text-center text-sm text-muted-foreground' },
  template: `
    <div class="hidden px-3 py-6 group-data-empty/combobox-content:block"><ng-content /></div>
  `,
})
export class HlmComboboxEmpty {}
