import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmInputGroupImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeOff } from '@ng-icons/lucide';

@Component({
  selector: 'app-input-group-button-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputGroupImports, NgIcon],
  providers: [provideIcons({ lucideEye, lucideEyeOff })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-input-group class="w-full max-w-xs">
      <input
        hlmInputGroupInput
        [type]="shown() ? 'text' : 'password'"
        value="correct horse battery"
        aria-label="Password"
        autocomplete="off"
      />
      <hlm-input-group-addon align="inline-end">
        <button
          hlmInputGroupButton
          size="icon-xs"
          type="button"
          [attr.aria-label]="shown() ? 'Hide password' : 'Show password'"
          (click)="shown.set(!shown())"
        >
          <ng-icon [name]="shown() ? 'lucideEyeOff' : 'lucideEye'" aria-hidden="true" />
        </button>
      </hlm-input-group-addon>
    </hlm-input-group>
  `,
})
export class InputGroupButtonExample {
  protected readonly shown = signal(false);
}
