import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmSkeletonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-skeleton-person-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmSkeletonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex w-full max-w-xs items-center gap-3" role="status">
      <span class="sr-only">Loading member</span>
      <hlm-skeleton class="size-10 shrink-0 rounded-full" />
      <div class="grid flex-1 gap-2">
        <hlm-skeleton class="h-4 w-3/4" />
        <hlm-skeleton class="h-4 w-1/2" />
      </div>
    </div>
  `,
})
export class SkeletonPersonExample {}
