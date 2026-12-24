import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmTabsImports } from '@arc-ng/ui';

@Component({
  selector: 'app-tabs-line-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmTabsImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-tabs tab="overview" class="w-full max-w-sm">
      <hlm-tabs-list variant="line" aria-label="Customer" class="w-full justify-start border-b border-border">
        <button hlmTabsTrigger="overview" type="button" class="flex-none">Overview</button>
        <button hlmTabsTrigger="invoices" type="button" class="flex-none">Invoices</button>
        <button hlmTabsTrigger="notes" type="button" class="flex-none">Notes</button>
      </hlm-tabs-list>
      <p hlmTabsContent="overview" class="mt-4 min-h-10 text-sm">Helios Freight, customer since March 2024.</p>
      <p hlmTabsContent="invoices" class="mt-4 min-h-10 text-sm">12 invoices, all paid.</p>
      <p hlmTabsContent="notes" class="mt-4 min-h-10 text-sm">No notes yet.</p>
    </hlm-tabs>
  `,
})
export class TabsLineExample {}
