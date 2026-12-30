import { type NumberInput } from '@angular/cdk/coercion';
import { CdkMenu } from '@angular/cdk/menu';
import { Directive, ElementRef, inject, input, numberAttribute, signal } from '@angular/core';
import {
  deriveMenuSideFromTransformOrigin,
  MENU_SIDE,
  type MenuSide,
} from '@spartan-ng/brain/core';
import { classes } from '@arc-ng/ui/utils';
import { nameMenuAfter } from './hlm-dropdown-menu-label-by';
import { leaveMenu } from './hlm-dropdown-menu-leave';
import { HlmDropdownMenuTrigger } from './hlm-dropdown-menu-trigger';

@Directive({
  selector: '[hlmDropdownMenu],hlm-dropdown-menu',
  exportAs: 'hlmDropdownMenu',
  hostDirectives: [CdkMenu],
  host: {
    'data-slot': 'dropdown-menu',
    'data-state': 'open',
    '(animate.leave)': '_leave($event)',
    '[attr.data-side]': '_side()',
    '[style.--side-offset]': 'sideOffset()',
  },
})
export class HlmDropdownMenu {
  private readonly _elementRef = inject(ElementRef<HTMLElement>);
  // The trigger provides its configured side; CDK parents this content's injector under the trigger's.
  private readonly _menuSide = inject(MENU_SIDE, { optional: true });

  protected readonly _side = signal<MenuSide>(this._menuSide?.side() ?? 'bottom');
  protected readonly _leave = leaveMenu;

  public readonly sideOffset = input<number, NumberInput>(1, { transform: numberAttribute });

  constructor() {
    nameMenuAfter(inject(HlmDropdownMenuTrigger, { optional: true })?.element);
    classes(
      () =>
        'motion-safe:data-open:animate-in motion-safe:data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 ease-standard data-closed:zoom-out-97 data-open:zoom-in-97 data-open:blur-in-3 data-closed:blur-out-3 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 ring-foreground/10 bg-popover text-popover-foreground min-w-32 rounded-lg p-1 shadow-popover ring-1 duration-(--duration-fast) my-[--spacing(var(--side-offset))] max-h-[clamp(10rem,calc(50dvh-2rem),24rem)] overflow-x-hidden overflow-y-auto outline-none',
    );

    this.setSideFromTransformOrigin();
  }

  private setSideFromTransformOrigin() {
    const side = this._menuSide?.side() ?? 'bottom';
    // CDK sets transform-origin on this element synchronously on attach; read it next tick and derive side
    setTimeout(() => {
      this._side.set(
        deriveMenuSideFromTransformOrigin(
          this._elementRef.nativeElement.style.transformOrigin,
          side,
        ),
      );
    });
  }
}
