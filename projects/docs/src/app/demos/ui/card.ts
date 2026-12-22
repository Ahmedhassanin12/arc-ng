import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmCardImports } from '@arc-ng/ui';

@Component({
  selector: 'app-card-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCardImports],
  template: `
    <section hlmCard class="w-full max-w-sm">
      <div hlmCardHeader>
        <h3 hlmCardTitle>Backups</h3>
        <p hlmCardDescription>Every night at 02:00, kept for 30 days.</p>
      </div>
      <p hlmCardContent class="text-sm">The last backup finished today at 02:04.</p>
      <div hlmCardFooter>
        <button hlmBtn variant="outline" size="sm" type="button">Back up now</button>
      </div>
    </section>
  `,
})
export class CardDemo {}
