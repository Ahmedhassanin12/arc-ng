import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoPermissionsMatrix } from '../../demo-permissions-matrix';

@Component({
  selector: 'app-permissions-matrix-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoPermissionsMatrix],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-permissions-matrix
      [roles]="[]"
      [permissions]="[]"
      emptyLabel="Add roles and permissions to configure access."
    />
  `,
})
export class PermissionsMatrixEmptyExample {}
