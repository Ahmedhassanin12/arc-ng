import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmInputImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputImports, HlmLabelImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-2">
      <label hlmLabel for="input-default">Full name</label>
      <input hlmInput id="input-default" type="text" placeholder="Maya Patel" autocomplete="off" />
    </div>
  `,
})
export class InputDefaultExample {}
