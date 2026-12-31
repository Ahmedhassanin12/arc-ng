import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcDiffText } from '@arc-ng/ui';

@Component({
  selector: 'app-diff-text-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcDiffText],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-diff-text class="w-full max-w-lg" before="" after="" />
  `,
})
export class DiffTextEmptyExample {}
