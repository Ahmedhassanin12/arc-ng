import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcEmptyState } from '@arc-ng/blocks';

@Component({
  selector: 'app-empty-states-offline-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcEmptyState],
  host: { class: 'block min-w-0' },
  template: `
    <arc-empty-state variant="offline" title="You are offline" description="We will show your inbox when you are connected again." />
  `,
})
export class EmptyStatesOfflineExample {}
