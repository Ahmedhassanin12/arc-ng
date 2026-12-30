import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmRadioGroupImports } from '@arc-ng/ui';

@Component({
  selector: 'app-radio-group-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmRadioGroupImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-radio-group class="text-sm" aria-label="Plan" value="growth">
      <label class="flex cursor-pointer items-center gap-2.5 pointer-coarse:min-h-11"><hlm-radio value="growth" /> Growth</label>
      <label class="flex items-center gap-2.5 pointer-coarse:min-h-11 text-muted-foreground"><hlm-radio value="starter" [disabled]="true" /> Starter, needs fewer than 6 members</label>
    </hlm-radio-group>
  `,
})
export class RadioGroupDisabledExample {}
