import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmInputImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-with-help-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputImports, HlmLabelImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-2">
      <label hlmLabel for="input-help">Workspace address</label>
      <input hlmInput id="input-help" type="text" value="northstar" aria-describedby="input-help-text" />
      <p id="input-help-text" class="text-sm text-muted-foreground">Lowercase letters and hyphens.</p>
    </div>
  `,
})
export class InputWithHelpExample {}
