import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmCommandImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCreditCard, lucideFileText, lucideSettings, lucideUsers } from '@ng-icons/lucide';

@Component({
  selector: 'app-command-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCommandImports, NgIcon],
  providers: [provideIcons({ lucideCreditCard, lucideFileText, lucideSettings, lucideUsers })],
  template: `
    <hlm-command class="h-auto w-full max-w-sm border border-border">
      <hlm-command-input placeholder="Search pages and actions" />
      <hlm-command-list class="h-60">
        <hlm-command-group>
          <hlm-command-group-label>Go to</hlm-command-group-label>
          <button hlmCommandItem value="customers" (selected)="last.set('Customers')">
            <ng-icon name="lucideUsers" aria-hidden="true" />
            Customers
          </button>
          <button hlmCommandItem value="invoices" (selected)="last.set('Invoices')">
            <ng-icon name="lucideFileText" aria-hidden="true" />
            Invoices
          </button>
        </hlm-command-group>
        <hlm-command-group>
          <hlm-command-group-label>Workspace</hlm-command-group-label>
          <button hlmCommandItem value="billing" (selected)="last.set('Billing')">
            <ng-icon name="lucideCreditCard" aria-hidden="true" />
            Billing
          </button>
          <button hlmCommandItem value="settings" (selected)="last.set('Settings')">
            <ng-icon name="lucideSettings" aria-hidden="true" />
            Settings
          </button>
        </hlm-command-group>
        <div *hlmCommandEmptyState hlmCommandEmpty>Nothing found. Try "billing".</div>
      </hlm-command-list>
      <p class="border-t border-border px-3 py-2 text-sm text-muted-foreground" aria-live="polite">
        {{ last() ? 'Opened ' + last() : 'Choose a page to open it.' }}
      </p>
    </hlm-command>
  `,
})
export class CommandDemo {
  protected readonly last = signal('');
}
