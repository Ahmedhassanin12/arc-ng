import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmInputImports, HlmLabelImports, HlmPopoverImports } from '@arc-ng/ui';

@Component({
  selector: 'app-popover-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmInputImports, HlmLabelImports, HlmPopoverImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-popover>
      <button hlmBtn variant="outline" type="button" hlmPopoverTrigger>Chart size</button>
      <hlm-popover-content *hlmPopoverPortal>
        <hlm-popover-header>
          <h2 hlmPopoverTitle>Chart size</h2>
          <p hlmPopoverDescription>Used when you export an image.</p>
        </hlm-popover-header>
        <div class="grid grid-cols-[1fr_8rem] items-center gap-3">
          <label hlmLabel for="popover-width">Width in pixels</label>
          <input hlmInput id="popover-width" type="number" value="1200" />
          <label hlmLabel for="popover-height">Height in pixels</label>
          <input hlmInput id="popover-height" type="number" value="630" />
        </div>
      </hlm-popover-content>
    </hlm-popover>
  `,
})
export class PopoverFormExample {}
