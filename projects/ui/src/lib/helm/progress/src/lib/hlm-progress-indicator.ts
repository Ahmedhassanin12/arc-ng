import { Directive, computed, input } from '@angular/core';
import { BrnProgressIndicator, injectBrnProgress } from '@spartan-ng/brain/progress';
import { classes } from '@arc-ng/ui/utils';

export type ProgressTone = 'primary' | 'success' | 'warning' | 'danger';

const TONES: Readonly<Record<ProgressTone, string>> = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
};

@Directive({
  selector: '[hlmProgressIndicator],hlm-progress-indicator',
  exportAs: 'hlmProgressIndicator',
  hostDirectives: [BrnProgressIndicator],
  host: {
    'data-slot': 'progress-indicator',
    '[class.animate-indeterminate]': '_indeterminate()',
  },
})
export class HlmProgressIndicator {
  /** Colour of the bar. Use a status colour only when the amount has that meaning, and say it in words too. */
  public readonly tone = input<ProgressTone>('primary');

  private readonly _progress = injectBrnProgress();
  protected readonly _indeterminate = computed(() => this._progress.percentage() === null);

  constructor() {
    classes(() => [
      'h-full rounded-full transition-[width] duration-(--duration-slow) ease-standard motion-reduce:animate-none',
      this._indeterminate() ? 'rtl:[animation-direction:reverse] motion-reduce:opacity-40' : '',
      TONES[this.tone()],
    ]);
  }
}
