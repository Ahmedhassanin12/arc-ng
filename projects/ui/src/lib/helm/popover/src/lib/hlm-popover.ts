import type { ConnectedPosition } from '@angular/cdk/overlay';
import { Directive } from '@angular/core';
import { BrnOverlay } from '@spartan-ng/brain/overlay';
import { BrnPopover } from '@spartan-ng/brain/popover';

/** @internal. Use HlmPopover instead. */
@Directive({
  selector: '[hlmPopoverOverlay]',
  exportAs: 'hlmPopoverOverlay',
  providers: [
    { provide: BrnPopover, useExisting: HlmPopoverOverlay },
    { provide: BrnOverlay, useExisting: HlmPopoverOverlay },
  ],
})
export class HlmPopoverOverlay extends BrnPopover {
  /** A centred popover near the edge of the screen lines up with the button instead of being cut off. */
  protected override getAttachPositions(): ConnectedPosition[] {
    const positions = super.getAttachPositions();
    if (this.align() !== 'center') return positions;
    return [
      ...positions,
      ...(['end', 'start'] as const).flatMap((edge) =>
        positions.map((position) => ({ ...position, originX: edge, overlayX: edge })),
      ),
    ];
  }
}

@Directive({
  selector: '[hlmPopover],hlm-popover',
  exportAs: 'hlmPopover',
  hostDirectives: [
    {
      directive: HlmPopoverOverlay,
      inputs: [
        'align',
        'aria-modal',
        'attachTo',
        'autoFocus',
        'closeOnOutsidePointerEvents',
        'offsetX',
        'restoreFocus',
        'scrollStrategy',
        'sideOffset',
        'state',
      ],
      outputs: ['stateChanged', 'closed'],
    },
  ],
  host: { 'data-slot': 'popover' },
})
export class HlmPopover {}
