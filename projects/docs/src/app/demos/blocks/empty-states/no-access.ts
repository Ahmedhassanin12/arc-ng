import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcEmptyState } from '@arc-ng/blocks';

@Component({
  selector: 'app-empty-states-no-access-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcEmptyState],
  host: { class: 'block min-w-0' },
  template: `
    <arc-empty-state variant="no-access" title="Only admins see billing" description="Maya Patel owns this workspace and can give you access." primaryActionLabel="Ask for access" />
  `,
})
export class EmptyStatesNoAccessExample {}
