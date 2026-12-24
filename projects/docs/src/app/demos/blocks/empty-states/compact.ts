import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcEmptyState } from '@arc-ng/blocks';

@Component({
  selector: 'app-empty-states-compact-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcEmptyState],
  host: { class: 'block min-w-0' },
  template: `
    <div class="grid gap-4 sm:grid-cols-2">
      <arc-empty-state variant="no-data" [compact]="true" title="No comments" description="Start the conversation." primaryActionLabel="Add comment" />
      <arc-empty-state variant="coming-soon" [compact]="true" title="Forecasts arrive in March" description="We are testing them with 20 teams." secondaryActionLabel="Tell me when" />
    </div>
  `,
})
export class EmptyStatesCompactExample {}
