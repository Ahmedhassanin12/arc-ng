import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports, HlmCommandImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';

@Component({
  selector: 'app-command-dialog-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCommandImports, NgIcon],
  providers: [provideIcons({ lucideSearch })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="outline" type="button" (click)="state.set('open')">
      <ng-icon name="lucideSearch" aria-hidden="true" />
      Search everything
    </button>
    <hlm-command-dialog [state]="state()" (stateChange)="state.set($event)">
      <hlm-command>
        <hlm-command-input placeholder="Search pages and actions" />
        <hlm-command-list class="h-60">
          <hlm-command-group>
            <hlm-command-group-label>Actions</hlm-command-group-label>
            <button hlmCommandItem value="new invoice" (selected)="state.set('closed')">New invoice</button>
            <button hlmCommandItem value="invite member" (selected)="state.set('closed')">Invite member</button>
          </hlm-command-group>
          <div *hlmCommandEmptyState hlmCommandEmpty>Nothing found.</div>
        </hlm-command-list>
      </hlm-command>
    </hlm-command-dialog>
  `,
})
export class CommandDialogExample {
  protected readonly state = signal<'open' | 'closed'>('closed');
}
