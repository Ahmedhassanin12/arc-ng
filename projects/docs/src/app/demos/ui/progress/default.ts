import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmProgressImports } from '@arc-ng/ui';

@Component({
  selector: 'app-progress-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmProgressImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-progress class="max-w-sm" aria-label="Upload" [value]="60">
      <hlm-progress-indicator />
    </hlm-progress>
  `,
})
export class ProgressDefaultExample {}
