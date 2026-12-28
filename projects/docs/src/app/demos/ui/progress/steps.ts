import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmProgressImports } from '@arc-ng/ui';

@Component({
  selector: 'app-progress-steps-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmProgressImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-sm gap-3 text-sm">
      <p class="flex justify-between gap-4">
        <span class="font-medium">Set up your workspace</span>
        <span class="text-muted-foreground tabular-nums">3 of 5 steps</span>
      </p>
      <hlm-progress aria-label="Set up your workspace" [value]="3" [max]="5" [getValueLabel]="steps">
        <hlm-progress-indicator />
      </hlm-progress>
    </div>
  `,
})
export class ProgressStepsExample {
  /** Screen readers say this in place of "60%". */
  protected readonly steps = (value: number, max: number) => `${value} of ${max} steps`;
}
