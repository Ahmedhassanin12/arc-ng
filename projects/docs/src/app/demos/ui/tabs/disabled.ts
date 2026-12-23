import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmTabsImports } from '@arc-ng/ui';

@Component({
  selector: 'app-tabs-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmTabsImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-tabs tab="usage" class="w-full max-w-sm">
      <hlm-tabs-list aria-label="Plan">
        <button hlmTabsTrigger="usage" type="button">Usage</button>
        <button hlmTabsTrigger="audit" type="button" disabled>Audit log</button>
      </hlm-tabs-list>
      <p hlmTabsContent="usage" class="mt-3 text-sm">18,240 of 25,000 requests. The audit log comes with Business.</p>
    </hlm-tabs>
  `,
})
export class TabsDisabledExample {}
