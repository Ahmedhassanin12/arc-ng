import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmInputImports, HlmLabelImports, HlmPopoverImports } from '@arc-ng/ui';

@Component({
  selector: 'app-popover-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmInputImports, HlmLabelImports, HlmPopoverImports],
  template: `
    <hlm-popover>
      <button hlmBtn variant="outline" type="button" hlmPopoverTrigger>Set spending limit</button>
      <hlm-popover-content *hlmPopoverPortal>
        <hlm-popover-header>
          <h2 hlmPopoverTitle>Spending limit</h2>
          <p hlmPopoverDescription>We email you when you reach it.</p>
        </hlm-popover-header>
        <div class="grid gap-2">
          <label hlmLabel for="limit">Dollars per month</label>
          <input hlmInput id="limit" type="number" min="0" value="250" />
        </div>
      </hlm-popover-content>
    </hlm-popover>
  `,
})
export class PopoverDemo {}
