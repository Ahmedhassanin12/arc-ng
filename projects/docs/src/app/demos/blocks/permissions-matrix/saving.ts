import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoPermissionsMatrix, type PermissionEntry, type PermissionGrants, type PermissionRole } from '../../demo-permissions-matrix';

@Component({
  selector: 'app-permissions-matrix-saving-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoPermissionsMatrix],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-permissions-matrix
      title="Updating workspace roles"
      [roles]="roles"
      [permissions]="permissions"
      [(grants)]="grants"
      [saving]="true"
    />
  `,
})
export class PermissionsMatrixSavingExample {
  protected readonly roles: readonly PermissionRole[] = [
    { id: 'admin', name: 'Admin' },
    { id: 'viewer', name: 'Viewer' },
  ];
  protected readonly permissions: readonly PermissionEntry[] = [
    { id: 'read', label: 'Read audit log', group: 'Security' },
    { id: 'export', label: 'Export audit CSV', group: 'Security' },
  ];
  protected readonly grants = signal<PermissionGrants>({ admin: ['read', 'export'], viewer: ['read'] });
}
