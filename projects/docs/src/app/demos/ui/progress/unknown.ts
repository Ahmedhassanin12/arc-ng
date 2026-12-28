import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmProgressImports } from '@arc-ng/ui';

@Component({
  selector: 'app-progress-unknown-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmProgressImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-sm gap-3 text-sm">
      <p id="progress-unknown-text">Looking for duplicates</p>
      <hlm-progress aria-labelledby="progress-unknown-text">
        <hlm-progress-indicator />
      </hlm-progress>
    </div>
  `,
})
export class ProgressUnknownExample {}
