import { ChangeDetectionStrategy, Component } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

@Component({
  selector: 'hlm-radio-indicator',
  exportAs: 'hlmRadioIndicator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'radio-group-indicator',
  },
  template: `
    <span
      class="group-data-checked/radio:bg-primary-foreground size-2 rounded-full bg-transparent"
    ></span>
  `,
})
export class HlmRadioIndicator {
  constructor() {
    classes(() => [
      'border-input relative flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors duration-(--duration-fast) pointer-coarse:after:absolute pointer-coarse:after:-inset-3.5',
      'group-data-checked/radio:bg-primary group-data-checked/radio:border-primary group-data-[disabled=true]/radio:cursor-not-allowed',
      'group-has-[:focus-visible]/radio:ring-ring group-has-[:focus-visible]/radio:ring-offset-background group-has-[:focus-visible]/radio:ring-2 group-has-[:focus-visible]/radio:ring-offset-2',
      'group-data-[matches-spartan-invalid=true]/radio:border-destructive',
    ]);
  }
}
