import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcEmptyState } from '@arc-ng/blocks';

@Component({
  selector: 'app-empty-states-no-data-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcEmptyState],
  host: { class: 'block min-w-0' },
  template: `
    <arc-empty-state variant="no-data" title="No projects yet" description="A project holds your boards, files and reports." primaryActionLabel="Create project" secondaryActionLabel="Import from a file" />
  `,
})
export class EmptyStatesNoDataExample {}
