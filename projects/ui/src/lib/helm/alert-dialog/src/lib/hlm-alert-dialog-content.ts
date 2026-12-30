import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { BrnDialogRef } from '@spartan-ng/brain/dialog';
import { classes } from '@arc-ng/ui/utils';

/** The box of an alert dialog. It has no close button: the person answers with one of its buttons. */
@Component({
  selector: 'hlm-alert-dialog-content',
  exportAs: 'hlmAlertDialogContent',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'alert-dialog-content',
    '[attr.data-state]': 'state()',
  },
  template: `<ng-content />`,
})
export class HlmAlertDialogContent {
  private readonly _dialogRef = inject(BrnDialogRef);
  public readonly state = computed(() => this._dialogRef.state());

  constructor() {
    classes(
      () =>
        'bg-popover text-popover-foreground data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 ease-standard data-closed:zoom-out-97 data-open:zoom-in-97 data-open:blur-in-4 data-closed:blur-out-4 data-open:slide-in-from-bottom-1.5 data-closed:slide-out-to-bottom-1.5 border border-border shadow-dialog grid max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] gap-5 overflow-y-auto rounded-xl p-5 text-sm duration-(--duration-base) sm:max-w-md relative mx-auto w-[calc(100vw-2rem)] outline-none sm:mx-0',
    );
  }
}
