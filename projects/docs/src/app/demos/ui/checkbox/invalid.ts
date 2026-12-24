import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmCheckboxImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert } from '@ng-icons/lucide';

@Component({
  selector: 'app-checkbox-invalid-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports, NgIcon],
  providers: [provideIcons({ lucideCircleAlert })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="w-72 text-sm">
      <label class="flex items-start gap-3">
        <hlm-checkbox class="mt-0.5" [checked]="agreed()" [forceInvalid]="!agreed()" aria-describedby="checkbox-invalid-text" (checkedChange)="agreed.set($event)" />
        I can invoice on behalf of Northstar Labs
      </label>
      <p id="checkbox-invalid-text" class="mt-2 flex min-h-5 items-center gap-1.5 text-danger">
        @if (!agreed()) {
          <ng-icon name="lucideCircleAlert" class="icon-4 shrink-0" aria-hidden="true" />
          Confirm this to continue
        }
      </p>
    </div>
  `,
})
export class CheckboxInvalidExample {
  protected readonly agreed = signal(false);
}
