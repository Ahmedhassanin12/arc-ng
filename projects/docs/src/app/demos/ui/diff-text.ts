import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcDiffText } from '@arc-ng/ui';

@Component({
  selector: 'app-diff-text-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcDiffText],
  template: `
    <arc-diff-text
      class="w-full max-w-lg"
      before="Generate consistent Angular UI components straight into your repository without lock-in."
      after="Own every Angular 22 component you install straight into your repo."
      [showSummary]="true"
    />
  `,
})
export class DiffTextDemo {}
