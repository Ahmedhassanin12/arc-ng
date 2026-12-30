import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmCheckboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-checkbox-with-description-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="flex max-w-xs items-start gap-3 text-sm">
      <hlm-checkbox class="mt-0.5" inputId="checkbox-usage" [checked]="true" aria-describedby="checkbox-description" />
      <!-- The description is outside the label, so it is read once, after the name. -->
      <div>
        <label class="cursor-pointer font-medium" for="checkbox-usage">Usage alerts</label>
        <p id="checkbox-description" class="mt-0.5 text-muted-foreground">We email you at 80% and 100% of your plan.</p>
      </div>
    </div>
  `,
})
export class CheckboxWithDescriptionExample {}
