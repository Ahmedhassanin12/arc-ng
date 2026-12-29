import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmInputGroupImports, HlmLabelImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';

@Component({
  selector: 'app-input-clear-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputGroupImports, HlmLabelImports, NgIcon],
  providers: [provideIcons({ lucideX })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-2">
      <label hlmLabel for="input-clear">Find a customer</label>
      <hlm-input-group>
        <input #field hlmInputGroupInput id="input-clear" type="text" [value]="query()" (input)="query.set(field.value)" />
        <!-- Kept in place when empty, so that the field does not change its width. -->
        <hlm-input-group-addon align="inline-end" [class.invisible]="!query()">
          <button hlmInputGroupButton size="icon-xs" type="button" aria-label="Clear" (click)="query.set(''); field.focus()">
            <ng-icon name="lucideX" aria-hidden="true" />
          </button>
        </hlm-input-group-addon>
      </hlm-input-group>
    </div>
  `,
})
export class InputClearExample {
  protected readonly query = signal('Northstar');
}
