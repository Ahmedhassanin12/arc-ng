import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCardImports, HlmSkeletonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-card-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCardImports, HlmSkeletonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <section hlmCard class="w-full max-w-sm" aria-busy="true" aria-label="Loading storage">
      <div hlmCardHeader>
        <hlm-skeleton class="h-5 w-24" />
        <hlm-skeleton class="h-4 w-56" />
      </div>
      <div hlmCardContent><hlm-skeleton class="h-4 w-36" /></div>
    </section>
  `,
})
export class CardLoadingExample {}
