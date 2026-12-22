import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmTabsImports } from '@arc-ng/ui';

@Component({
  selector: 'app-tabs-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmTabsImports],
  template: `
    <hlm-tabs tab="usage" class="w-full max-w-sm">
      <hlm-tabs-list aria-label="Plan details">
        <button hlmTabsTrigger="usage" type="button">Usage</button>
        <button hlmTabsTrigger="invoices" type="button">Invoices</button>
        <button hlmTabsTrigger="limits" type="button">Limits</button>
      </hlm-tabs-list>
      <p hlmTabsContent="usage" class="mt-3 min-h-10 text-sm">
        18,240 of 25,000 requests this month.
      </p>
      <p hlmTabsContent="invoices" class="mt-3 min-h-10 text-sm">
        The next invoice is due on 1 February.
      </p>
      <p hlmTabsContent="limits" class="mt-3 min-h-10 text-sm">
        Requests stop at 25,000 unless you allow extra use.
      </p>
    </hlm-tabs>
  `,
})
export class TabsDemo {}
