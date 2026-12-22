import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmInputImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-label-optional-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputImports, HlmLabelImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-2">
      <label hlmLabel for="label-optional" class="justify-between">
        VAT number
        <span class="font-normal text-muted-foreground">Optional</span>
      </label>
      <input hlmInput id="label-optional" type="text" autocomplete="off" />
    </div>
  `,
})
export class LabelOptionalExample {}
