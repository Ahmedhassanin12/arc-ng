import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCommandImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideFileText, lucideSettings, lucideUsers } from '@ng-icons/lucide';

@Component({
  selector: 'app-command-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCommandImports, NgIcon],
  providers: [provideIcons({ lucideFileText, lucideSettings, lucideUsers })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-command class="h-auto w-full max-w-sm border border-border">
      <hlm-command-input placeholder="Search pages" />
      <hlm-command-list>
        <hlm-command-group>
          <hlm-command-group-label>Go to</hlm-command-group-label>
          <button hlmCommandItem value="customers">
            <ng-icon name="lucideUsers" aria-hidden="true" />
            Customers
          </button>
          <button hlmCommandItem value="invoices">
            <ng-icon name="lucideFileText" aria-hidden="true" />
            Invoices
          </button>
          <button hlmCommandItem value="settings">
            <ng-icon name="lucideSettings" aria-hidden="true" />
            Settings
          </button>
        </hlm-command-group>
        <div *hlmCommandEmptyState hlmCommandEmpty>No page has that name.</div>
      </hlm-command-list>
    </hlm-command>
  `,
})
export class CommandDefaultExample {}
