import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcEmptyState } from '@arc-ng/blocks';

@Component({
  selector: 'app-empty-states-error-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcEmptyState],
  host: { class: 'block min-w-0' },
  template: `
    <arc-empty-state variant="error" title="The report did not load" description="Our server took too long. Your data is safe." primaryActionLabel="Try again" />
  `,
})
export class EmptyStatesErrorExample {}
