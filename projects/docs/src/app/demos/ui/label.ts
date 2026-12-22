import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCheckboxImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-label-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports, HlmLabelImports],
  template: `
    <label hlmLabel class="flex items-center gap-2">
      <hlm-checkbox [checked]="true" />
      Email me a weekly summary
    </label>
  `,
})
export class LabelDemo {}
