import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmInputImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-sizes-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-3">
      <input hlmInput type="search" aria-label="Search customers" placeholder="Search customers" />
      <input hlmInput type="search" class="h-8" aria-label="Search invoices" placeholder="Search invoices" />
    </div>
  `,
})
export class InputSizesExample {}
