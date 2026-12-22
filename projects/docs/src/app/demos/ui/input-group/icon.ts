import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmInputGroupImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';

@Component({
  selector: 'app-input-group-icon-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputGroupImports, NgIcon],
  providers: [provideIcons({ lucideSearch })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-input-group class="w-full max-w-xs">
      <input hlmInputGroupInput type="search" placeholder="Search customers" aria-label="Search customers" />
      <hlm-input-group-addon><ng-icon name="lucideSearch" aria-hidden="true" /></hlm-input-group-addon>
    </hlm-input-group>
  `,
})
export class InputGroupIconExample {}
