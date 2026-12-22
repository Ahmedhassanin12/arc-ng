import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmInputImports, HlmLabelImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert } from '@ng-icons/lucide';

@Component({
  selector: 'app-input-invalid-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputImports, HlmLabelImports, NgIcon],
  providers: [provideIcons({ lucideCircleAlert })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-2">
      <label hlmLabel for="input-invalid">Billing email</label>
      <input
        hlmInput
        id="input-invalid"
        type="email"
        value="billing&#64;northstar"
        aria-invalid="true"
        aria-describedby="input-invalid-text"
      />
      <p id="input-invalid-text" class="flex items-center gap-1.5 text-sm text-danger">
        <ng-icon name="lucideCircleAlert" class="size-4 shrink-0" aria-hidden="true" />
        Add the ending, such as .com
      </p>
    </div>
  `,
})
export class InputInvalidExample {}
