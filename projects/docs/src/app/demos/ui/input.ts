import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmInputImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputImports, HlmLabelImports],
  template: `
    <div class="grid w-full max-w-xs gap-2">
      <label hlmLabel for="workspace-name">Workspace name</label>
      <input
        hlmInput
        id="workspace-name"
        type="text"
        placeholder="Northstar Labs"
        autocomplete="organization"
      />
    </div>
  `,
})
export class InputDemo {}
