import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmTabsImports } from '@arc-ng/ui';

@Component({
  selector: 'app-tabs-vertical-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmTabsImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-tabs tab="general" orientation="vertical" class="flex w-full max-w-md gap-6">
      <hlm-tabs-list aria-label="Project settings" class="w-36">
        <button hlmTabsTrigger="general" type="button">General</button>
        <button hlmTabsTrigger="access" type="button">Access</button>
        <button hlmTabsTrigger="history" type="button">History</button>
      </hlm-tabs-list>
      <p hlmTabsContent="general" class="flex-1 text-sm">Name, address and time zone.</p>
      <p hlmTabsContent="access" class="flex-1 text-sm">Who can see and edit the project.</p>
      <p hlmTabsContent="history" class="flex-1 text-sm">Every change in the last 12 months.</p>
    </hlm-tabs>
  `,
})
export class TabsVerticalExample {}
