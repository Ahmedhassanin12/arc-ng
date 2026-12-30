import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCheckboxImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-label-around-control-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports, HlmLabelImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <label hlmLabel class="flex items-center gap-2 pointer-coarse:min-h-11">
      <hlm-checkbox />
      Email me a weekly summary
    </label>
  `,
})
export class LabelAroundControlExample {}
