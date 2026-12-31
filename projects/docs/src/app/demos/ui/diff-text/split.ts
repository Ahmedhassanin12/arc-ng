import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcDiffText } from '@arc-ng/ui';

@Component({
  selector: 'app-diff-text-split-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcDiffText],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-diff-text
      class="w-full max-w-xl"
      view="split"
      [showSummary]="true"
      before="Submit your changes when the form looks complete and ready."
      after="Save changes once every required field is valid."
    />
  `,
})
export class DiffTextSplitExample {}
