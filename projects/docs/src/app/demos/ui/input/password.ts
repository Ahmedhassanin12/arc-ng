import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmInputGroupImports, HlmLabelImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeOff } from '@ng-icons/lucide';

@Component({
  selector: 'app-input-password-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputGroupImports, HlmLabelImports, NgIcon],
  providers: [provideIcons({ lucideEye, lucideEyeOff })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-2">
      <label hlmLabel for="input-password">Password</label>
      <hlm-input-group>
        <input hlmInputGroupInput id="input-password" autocomplete="new-password" [type]="shown() ? 'text' : 'password'" />
        <hlm-input-group-addon align="inline-end">
          <button hlmInputGroupButton size="icon-xs" type="button" aria-label="Show password" [attr.aria-pressed]="shown()" (click)="shown.set(!shown())">
            <ng-icon [name]="shown() ? 'lucideEyeOff' : 'lucideEye'" aria-hidden="true" />
          </button>
        </hlm-input-group-addon>
      </hlm-input-group>
    </div>
  `,
})
export class InputPasswordExample {
  protected readonly shown = signal(false);
}
