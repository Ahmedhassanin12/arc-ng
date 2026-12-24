import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCardImports } from '@arc-ng/ui';

@Component({
  selector: 'app-card-small-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCardImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <section hlmCard size="sm" class="w-full max-w-xs">
      <div hlmCardHeader>
        <h4 hlmCardTitle>Next invoice</h4>
        <p hlmCardDescription>1 February 2027</p>
      </div>
      <p hlmCardContent class="text-title font-semibold tabular-nums">$456.00</p>
    </section>
  `,
})
export class CardSmallExample {}
