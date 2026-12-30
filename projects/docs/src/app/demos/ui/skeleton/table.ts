import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSkeletonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-skeleton-table-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSkeletonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="w-full max-w-md divide-y divide-border" role="status">
      <span class="sr-only">Loading invoices</span>
      @for (row of [1, 2, 3, 4]; track row) {
        <div class="flex items-center gap-4 py-3">
          <hlm-skeleton class="h-4 w-20" />
          <hlm-skeleton class="h-4 flex-1" />
          <hlm-skeleton class="h-4 w-16" />
        </div>
      }
    </div>
  `,
})
export class SkeletonTableExample {}
