import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmCollapsibleImports, HlmFieldImports, HlmInputImports } from '@arc-ng/ui';

@Component({
  selector: 'app-collapsible-settings-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCollapsibleImports, HlmFieldImports, HlmInputImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div hlmCollapsible class="grid w-full max-w-xs gap-4">
      <hlm-field>
        <label hlmFieldLabel>Webhook address</label>
        <input hlmInput type="url" value="https://northstar.example/hooks" />
      </hlm-field>
      <button hlmBtn variant="link" class="w-fit px-0" hlmCollapsibleTrigger>Advanced settings</button>
      <div hlmCollapsibleContent>
        <hlm-field>
          <label hlmFieldLabel>Seconds to wait</label>
          <input hlmInput type="number" value="30" />
          <p hlmFieldDescription>After this, we try again.</p>
        </hlm-field>
      </div>
    </div>
  `,
})
export class CollapsibleSettingsExample {}
