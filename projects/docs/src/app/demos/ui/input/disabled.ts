import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmInputImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputImports, HlmLabelImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-2">
      <label hlmLabel for="input-disabled">Plan</label>
      <input hlmInput id="input-disabled" type="text" value="Growth" disabled aria-describedby="input-disabled-text" />
      <p id="input-disabled-text" class="text-sm text-muted-foreground">Only the owner can change the plan.</p>
    </div>
  `,
})
export class InputDisabledExample {}
