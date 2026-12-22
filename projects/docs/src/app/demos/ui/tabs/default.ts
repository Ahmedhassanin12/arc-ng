import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmTabsImports } from '@arc-ng/ui';

@Component({
  selector: 'app-tabs-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmTabsImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-tabs tab="account" class="w-full max-w-sm">
      <hlm-tabs-list aria-label="Settings">
        <button hlmTabsTrigger="account" type="button">Account</button>
        <button hlmTabsTrigger="team" type="button">Team</button>
        <button hlmTabsTrigger="billing" type="button">Billing</button>
      </hlm-tabs-list>
      <p hlmTabsContent="account" class="mt-3 min-h-10 text-sm">Your name, email and password.</p>
      <p hlmTabsContent="team" class="mt-3 min-h-10 text-sm">People who can open this workspace.</p>
      <p hlmTabsContent="billing" class="mt-3 min-h-10 text-sm">Your plan, card and invoices.</p>
    </hlm-tabs>
  `,
})
export class TabsDefaultExample {}
