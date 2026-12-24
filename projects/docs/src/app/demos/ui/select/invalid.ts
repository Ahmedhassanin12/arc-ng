import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmLabelImports, HlmSelectImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert } from '@ng-icons/lucide';

@Component({
  selector: 'app-select-invalid-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmLabelImports, HlmSelectImports, NgIcon],
  providers: [provideIcons({ lucideCircleAlert })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-2">
      <label hlmLabel for="select-invalid">Region</label>
      <hlm-select [value]="region()" (valueChange)="region.set($event ?? null)">
        <hlm-select-trigger class="w-full" buttonId="select-invalid" [forceInvalid]="!region()" aria-describedby="select-invalid-text">
          <hlm-select-value placeholder="Choose a region" />
        </hlm-select-trigger>
        <hlm-select-content *hlmSelectPortal>
          <hlm-select-group>
            @for (region of regions; track region) {
              <hlm-select-item [value]="region">{{ region }}</hlm-select-item>
            }
          </hlm-select-group>
        </hlm-select-content>
      </hlm-select>
      <p id="select-invalid-text" class="flex min-h-5 items-center gap-1.5 text-sm text-danger">
        @if (!region()) {
          <ng-icon name="lucideCircleAlert" class="icon-4 shrink-0" aria-hidden="true" />
          Choose where your data is stored
        }
      </p>
    </div>
  `,
})
export class SelectInvalidExample {
  protected readonly regions = ['Frankfurt', 'Virginia', 'Singapore', 'São Paulo'];
  protected readonly region = signal<string | null>(null);
}
