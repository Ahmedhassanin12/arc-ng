import { CdkMenuTrigger } from '@angular/cdk/menu';
import { computed, Directive, effect, ElementRef, forwardRef, inject, input } from '@angular/core';
import {
  MENU_SIDE,
  type MenuAlign,
  type MenuSide,
  updateMenuPosition,
} from '@spartan-ng/brain/core';
import { FOLLOW_TRIGGER_PROVIDER, menuPositions } from './hlm-dropdown-menu-position';
import { injectHlmDropdownMenuConfig } from './hlm-dropdown-menu-token';

@Directive({
  selector: '[hlmDropdownMenuTrigger]',
  exportAs: 'hlmDropdownMenuTrigger',
  providers: [
    { provide: MENU_SIDE, useExisting: forwardRef(() => HlmDropdownMenuTrigger) },
    FOLLOW_TRIGGER_PROVIDER,
  ],
  hostDirectives: [
    {
      directive: CdkMenuTrigger,
      inputs: [
        'cdkMenuTriggerFor: hlmDropdownMenuTrigger',
        'cdkMenuTriggerData: hlmDropdownMenuTriggerData',
      ],
      outputs: ['cdkMenuOpened: hlmDropdownMenuOpened', 'cdkMenuClosed: hlmDropdownMenuClosed'],
    },
  ],
  host: { 'data-slot': 'dropdown-menu-trigger' },
})
export class HlmDropdownMenuTrigger {
  private readonly _cdkTrigger = inject(CdkMenuTrigger, { host: true });
  private readonly _config = injectHlmDropdownMenuConfig();
  /** @internal The menu takes its name from this button. */
  public readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  public readonly align = input<MenuAlign>(this._config.align);
  public readonly side = input<MenuSide>(this._config.side);

  private readonly _menuPosition = computed(() => menuPositions(this.align(), this.side()));

  constructor() {
    // CDK sets transform-origin on the menu content from the resolved position; the content reads it to
    // animate from the anchored corner and to derive its data-side.
    this._cdkTrigger.transformOriginSelector = '[data-slot="dropdown-menu"]';

    effect(() => {
      updateMenuPosition(this._cdkTrigger, this._menuPosition());
    });
  }
}
