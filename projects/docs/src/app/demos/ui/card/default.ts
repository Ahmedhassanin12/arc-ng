import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCardImports } from '@arc-ng/ui';

@Component({
  selector: 'app-card-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCardImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <section hlmCard class="w-full max-w-sm">
      <div hlmCardHeader>
        <h4 hlmCardTitle>Storage</h4>
        <p hlmCardDescription>Files and backups of this workspace.</p>
      </div>
      <p hlmCardContent class="text-sm">18.2 GB of 50 GB used.</p>
    </section>
  `,
})
export class CardDefaultExample {}
