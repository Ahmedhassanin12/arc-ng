import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, model, output, untracked } from '@angular/core';
import { HlmButtonImports, HlmCheckboxImports } from '@arc-ng/ui';

export interface PermissionRole {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  readonly locked?: boolean;
}

export interface PermissionEntry {
  readonly id: string;
  readonly label: string;
  readonly group: string;
  readonly description?: string;
}

export type PermissionGrants = Readonly<Record<string, readonly string[]>>;

const pairs = (grants: PermissionGrants) => new Set(Object.entries(grants).flatMap(([role, list]) => list.map((item) => `${role} ${item}`)));

/** Independently authored demo-only preview for the `permissions-matrix` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-permissions-matrix',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCheckboxImports],
  host: { class: 'block min-w-0' },
  template: `
    <div class="rounded-lg border border-border bg-card text-sm shadow-panel">
      <h2 class="px-5 pt-4 text-title font-semibold">{{ title() }}</h2>
      <p class="px-5 pb-4 text-muted-foreground">{{ description() }}</p>
      @if (roles().length) {
        <div class="overflow-x-auto border-y border-border">
          <table class="w-full min-w-md">
            <thead>
            <tr class="border-b border-border">
              <td class="px-5 py-2"></td>
              @for (role of roles(); track role.id) {
                <th scope="col" class="p-2 font-medium">
                  {{ role.name }}
                  @if (role.locked) {
                    <span class="block text-xs font-normal text-muted-foreground">Locked</span>
                  }
                </th>
              }
            </tr>
            </thead>
            <tbody>
            @for (item of permissions(); track item.id) {
              <tr class="border-b border-border last:border-0">
                <th scope="row" class="px-5 py-3 text-start font-normal">{{ item.label }} <span class="text-muted-foreground">in {{ item.group }}</span></th>
                @for (role of roles(); track role.id) {
                  <td class="p-2">
                    <hlm-checkbox class="mx-auto" [checked]="held().has(role.id + ' ' + item.id)" [disabled]="role.locked || saving()" [aria-label]="role.name + ': ' + item.label" (checkedChange)="flip(role.id, item.id)" />
                  </td>
                }
              </tr>
            }
            </tbody>
          </table>
        </div>
        <div class="flex flex-wrap items-center gap-2 px-5 py-3">
          <p class="me-auto text-muted-foreground" role="status">{{ saving() ? 'Saving' : edits() ? edits() + ' to save' : 'Up to date' }}</p>
          <button hlmBtn variant="ghost" size="sm" type="button" class="pointer-coarse:min-h-11" [disabled]="!edits() || saving()" (click)="undo()">Undo</button>
          <button hlmBtn size="sm" type="button" class="pointer-coarse:min-h-11" [disabled]="!edits() || saving()" (click)="keep()">Save</button>
        </div>
      } @else {
        <p class="border-t border-border p-8 text-center text-muted-foreground">{{ emptyLabel() }}</p>
      }
    </div>
  `,
})
export class DemoPermissionsMatrix {
  readonly title = input('Roles and permissions');
  readonly description = input<string>();
  readonly roles = input.required<readonly PermissionRole[]>();
  readonly permissions = input.required<readonly PermissionEntry[]>();
  readonly saving = input(false);
  readonly emptyLabel = input('Add a role first.');
  readonly grants = model<PermissionGrants>({});
  readonly save = output<PermissionGrants>();
  readonly discard = output<void>();

  /** Follows the first grants, then every save. */
  private readonly kept = linkedSignal<readonly PermissionRole[], PermissionGrants>({ source: this.roles, computation: () => untracked(this.grants) });
  protected readonly held = computed(() => pairs(this.grants()));
  protected readonly edits = computed(() => {
    const [now, before] = [this.held(), pairs(this.kept())];
    return [...now].filter((pair) => !before.has(pair)).length + [...before].filter((pair) => !now.has(pair)).length;
  });

  protected flip(role: string, item: string): void {
    this.grants.update((all) => {
      const now = all[role] ?? [];
      return { ...all, [role]: now.includes(item) ? now.filter((id) => id !== item) : [...now, item] };
    });
  }

  protected undo(): void {
    this.grants.set(this.kept());
    this.discard.emit();
  }

  protected keep(): void {
    this.kept.set(this.grants());
    this.save.emit(this.grants());
  }
}
