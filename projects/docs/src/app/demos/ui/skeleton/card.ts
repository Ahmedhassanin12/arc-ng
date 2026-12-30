import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCardImports, HlmSkeletonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-skeleton-card-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCardImports, HlmSkeletonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div hlmCard class="w-full max-w-xs" role="status">
      <span class="sr-only">Loading revenue</span>
      <div hlmCardContent class="grid gap-3">
        <hlm-skeleton class="h-4 w-24" />
        <hlm-skeleton class="h-8 w-32" />
        <hlm-skeleton class="h-24 w-full" />
      </div>
    </div>
  `,
})
export class SkeletonCardExample {}
