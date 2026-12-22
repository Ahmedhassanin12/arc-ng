import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCheckboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-checkbox-with-description-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <label class="flex max-w-xs items-start gap-3 text-sm">
      <hlm-checkbox class="mt-0.5" [checked]="true" aria-describedby="checkbox-description" />
      <span>
        <span class="font-medium">Usage alerts</span>
        <span id="checkbox-description" class="mt-0.5 block text-muted-foreground">We email you at 80% and 100% of your plan.</span>
      </span>
    </label>
  `,
})
export class CheckboxWithDescriptionExample {}
