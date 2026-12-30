import type { BooleanInput } from '@angular/cdk/coercion';
import { booleanAttribute, ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { BrnDialogRef } from '@spartan-ng/brain/dialog';
import { BrnSheet } from '@spartan-ng/brain/sheet';
import { HlmButton } from '@arc-ng/ui/button';

import { classes } from '@arc-ng/ui/utils';
import { HlmSheetClose } from './hlm-sheet-close';

@Component({
  selector: 'hlm-sheet-content',
  exportAs: 'hlmSheetContent',
  imports: [HlmButton, HlmSheetClose, NgIcon],
  providers: [provideIcons({ lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'sheet-content',
    '[attr.data-side]': '_sheet.sideState()',
    '[attr.data-state]': 'state()',
    // The close button moves down with long content, so it stays in view.
    '(scroll)': '_scrolled.set($any($event.target).scrollTop)',
  },
  template: `
    <ng-content />

    @if (showCloseButton()) {
      <button
        hlmBtn
        variant="ghost"
        size="icon-sm"
        class="bg-popover absolute end-3 top-3"
        [style.translate]="'0 ' + _scrolled() + 'px'"
        hlmSheetClose
      >
        <span class="sr-only">{{ closeLabel() }}</span>
        <ng-icon name="lucideX" />
      </button>
    }
  `,
})
export class HlmSheetContent {
  private readonly _dialogRef = inject(BrnDialogRef);
  protected readonly _sheet = inject(BrnSheet);

  public readonly state = this._dialogRef.state;
  protected readonly _scrolled = signal(0);

  public readonly showCloseButton = input<boolean, BooleanInput>(true, { transform: booleanAttribute });
  public readonly closeLabel = input<string>('Close');

  constructor() {
    classes(() => [
      'bg-popover text-popover-foreground fixed flex flex-col gap-4 overflow-y-auto border-border text-sm shadow-dialog outline-none duration-(--duration-slow)',
      'data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:sm:max-w-sm',
      'data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:sm:max-w-sm',
      'data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:max-h-dvh data-[side=top]:border-b',
      'data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:max-h-dvh data-[side=bottom]:border-t',
      'data-open:animate-in data-closed:animate-out ease-standard data-open:fade-in-0 data-closed:fade-out-0',
      'data-[side=top]:data-closed:slide-out-to-top data-[side=top]:data-open:slide-in-from-top',
      'data-[side=bottom]:data-closed:slide-out-to-bottom data-[side=bottom]:data-open:slide-in-from-bottom',
      'data-[side=left]:data-closed:slide-out-to-left data-[side=left]:data-open:slide-in-from-left',
      'data-[side=right]:data-closed:slide-out-to-right data-[side=right]:data-open:slide-in-from-right',
    ]);
  }
}
