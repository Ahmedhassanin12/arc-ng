import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCheckboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-checkbox-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid gap-3 text-sm text-muted-foreground">
      <label class="flex items-center gap-2 pointer-coarse:min-h-11">
        <hlm-checkbox [checked]="true" disabled />
        Security alerts (always on)
      </label>
      <label class="flex items-center gap-2 pointer-coarse:min-h-11">
        <hlm-checkbox disabled />
        Text messages (add a phone number first)
      </label>
    </div>
  `,
})
export class CheckboxDisabledExample {}
