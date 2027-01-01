import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoPermissionsMatrix, type PermissionEntry, type PermissionGrants, type PermissionRole } from '../../demo-permissions-matrix';

@Component({
  selector: 'app-permissions-matrix-roles-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoPermissionsMatrix],
  host: { class: 'mx-auto block max-w-3xl min-w-0' },
  template: `
    <app-demo-permissions-matrix
      description="Built-in Owner access is locked. Toggle capabilities for Admin, Editor, and Viewer."
      [roles]="roles"
      [permissions]="permissions"
      [(grants)]="grants"
      (save)="saved.set('Saved permissions for 4 roles.')"
      (discard)="saved.set('Discarded unsaved edits.')"
    />
    @if (saved()) {
      <p class="mt-3 text-center text-sm text-muted-foreground" role="status">{{ saved() }}</p>
    }
  `,
})
export class PermissionsMatrixRolesExample {
  protected readonly saved = signal('');
  protected readonly roles: readonly PermissionRole[] = [
    { id: 'owner', name: 'Owner', locked: true },
    { id: 'admin', name: 'Admin' },
    { id: 'editor', name: 'Editor' },
    { id: 'viewer', name: 'Viewer' },
  ];
  protected readonly permissions: readonly PermissionEntry[] = [
    { id: 'projects.read', label: 'View projects', group: 'Projects' },
    { id: 'projects.write', label: 'Edit projects', group: 'Projects' },
    { id: 'members.invite', label: 'Invite members', group: 'Team' },
    { id: 'billing.manage', label: 'Manage billing', group: 'Billing' },
  ];
  protected readonly grants = signal<PermissionGrants>({
    owner: ['projects.read', 'projects.write', 'members.invite', 'billing.manage'],
    admin: ['projects.read', 'projects.write', 'members.invite'],
    editor: ['projects.read', 'projects.write'],
    viewer: ['projects.read'],
  });
}
