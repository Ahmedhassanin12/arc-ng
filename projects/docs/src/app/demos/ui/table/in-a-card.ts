import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports, HlmCardImports, HlmTableImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTrash2 } from '@ng-icons/lucide';

@Component({
  selector: 'app-table-in-a-card-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCardImports, HlmTableImports, NgIcon],
  providers: [provideIcons({ lucideTrash2 })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div hlmCard class="w-full max-w-md gap-2 pb-0">
      <div hlmCardHeader>
        <h3 hlmCardTitle>API keys</h3>
        <p hlmCardDescription>Remove the ones you no longer use.</p>
      </div>
      <div hlmTableContainer class="px-2">
        <table hlmTable aria-label="API keys">
          <thead hlmTHead>
            <tr hlmTr>
              <th hlmTh>Name</th>
              <th hlmTh>Last used</th>
              <th hlmTh><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody hlmTBody>
            @for (key of keys(); track key.name) {
              <tr hlmTr>
                <th hlmTh scope="row">{{ key.name }}</th>
                <td hlmTd class="text-muted-foreground">{{ key.used }}</td>
                <td hlmTd class="py-1.5 text-end">
                  <button hlmBtn variant="ghost" size="icon-sm" type="button" [attr.aria-label]="'Remove ' + key.name" (click)="remove(key.name)">
                    <ng-icon name="lucideTrash2" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            } @empty {
              <tr hlmTr><td hlmTd colspan="3" class="py-8 text-center text-muted-foreground">No keys left</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class TableInACardExample {
  protected readonly keys = signal([
    { name: 'Production', used: 'Today' },
    { name: 'Staging', used: '3 days ago' },
  ]);

  protected remove(name: string): void {
    this.keys.update((keys) => keys.filter((key) => key.name !== name));
  }
}
