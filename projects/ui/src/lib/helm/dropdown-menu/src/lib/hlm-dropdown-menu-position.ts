import { MENU_SCROLL_STRATEGY } from '@angular/cdk/menu';
import {
  type ConnectedPosition,
  FlexibleConnectedPositionStrategy,
  type OverlayRef,
  type ScrollStrategy,
} from '@angular/cdk/overlay';
import { DOCUMENT, type FactoryProvider, NgZone, inject } from '@angular/core';
import { createMenuPosition, type MenuAlign, type MenuSide } from '@spartan-ng/brain/core';

const OPPOSITE = {
  start: 'end',
  end: 'start',
  top: 'bottom',
  bottom: 'top',
  center: 'center',
} as const;

/**
 * Places to try, best first: the side you ask for, the opposite side, then both again lined up
 * with the other edge of the button. Last, above or below the middle of the button, for a wide menu
 * on a narrow screen. The menu takes the first one that fits the screen.
 */
export function menuPositions(align: MenuAlign, side: MenuSide): ConnectedPosition[] {
  const positions = createMenuPosition(align, side);
  if (align === 'center') {
    return [...positions, ...createMenuPosition('start', side), ...createMenuPosition('end', side)];
  }
  const vertical = side === 'top' || side === 'bottom';
  return [
    ...positions,
    ...positions.map((position) =>
      vertical
        ? { ...position, originX: OPPOSITE[position.originX], overlayX: OPPOSITE[position.overlayX] }
        : { ...position, originY: OPPOSITE[position.originY], overlayY: OPPOSITE[position.overlayY] },
    ),
    ...(vertical ? createMenuPosition('center', side) : []),
  ];
}

/**
 * Keeps an open menu beside its button while anything scrolls, and moves it to the other side
 * when there is no room left. The CDK keeps the first side and only listens to the page.
 */
class FollowTriggerScrollStrategy implements ScrollStrategy {
  private _overlay?: OverlayRef;

  constructor(
    private readonly _document: Document,
    private readonly _zone: NgZone,
  ) {}

  attach(overlay: OverlayRef): void {
    this._overlay = overlay;
  }

  enable(): void {
    const strategy = this._overlay?.getConfig().positionStrategy;
    if (strategy instanceof FlexibleConnectedPositionStrategy) {
      // Pushing would leave the menu at the edge of the screen after its button has gone.
      strategy.withLockedPosition(false).withPush(false);
    }
    this._zone.runOutsideAngular(() =>
      this._document.addEventListener('scroll', this._onScroll, { capture: true, passive: true }),
    );
  }

  disable(): void {
    this._document.removeEventListener('scroll', this._onScroll, { capture: true });
  }

  detach(): void {
    this.disable();
    this._overlay = undefined;
  }

  private readonly _onScroll = (event: Event): void => {
    // Scrolling inside the menu does not move its button.
    if (event.target instanceof Node && this._overlay?.overlayElement.contains(event.target)) return;
    this._overlay?.updatePosition();
  };
}

/** Lets the menu of a trigger follow it and change sides. */
export const FOLLOW_TRIGGER_PROVIDER: FactoryProvider = {
  provide: MENU_SCROLL_STRATEGY,
  useFactory: () => {
    const document = inject(DOCUMENT);
    const zone = inject(NgZone);
    return () => new FollowTriggerScrollStrategy(document, zone);
  },
};
