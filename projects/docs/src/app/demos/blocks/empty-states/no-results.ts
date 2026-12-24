import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcEmptyState } from '@arc-ng/blocks';

@Component({
  selector: 'app-empty-states-no-results-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcEmptyState],
  host: { class: 'block min-w-0' },
  template: `
    <arc-empty-state variant="no-results" title="No customers match “helios”" description="Check the spelling, or search all customers." primaryActionLabel="Clear search" />
  `,
})
export class EmptyStatesNoResultsExample {}
