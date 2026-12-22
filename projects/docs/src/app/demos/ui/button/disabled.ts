import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';

@Component({
  selector: 'app-button-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid justify-items-center gap-2 text-sm">
      <button hlmBtn type="button" disabled>Send invite</button>
      <p class="text-muted-foreground">Enter an email address first.</p>
    </div>
  `,
})
export class ButtonDisabledExample {}
