import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmCardImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsis } from '@ng-icons/lucide';

@Component({
  selector: 'app-card-action-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCardImports, NgIcon],
  providers: [provideIcons({ lucideEllipsis })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <section hlmCard class="w-full max-w-sm">
      <div hlmCardHeader>
        <h4 hlmCardTitle>Helios Freight</h4>
        <p hlmCardDescription>Growth plan, 24 seats</p>
        <div hlmCardAction>
          <button hlmBtn variant="ghost" size="icon-sm" type="button" aria-label="Actions for Helios Freight">
            <ng-icon name="lucideEllipsis" aria-hidden="true" />
          </button>
        </div>
      </div>
      <p hlmCardContent class="text-sm">Renews on 1 March 2027.</p>
    </section>
  `,
})
export class CardActionExample {}
