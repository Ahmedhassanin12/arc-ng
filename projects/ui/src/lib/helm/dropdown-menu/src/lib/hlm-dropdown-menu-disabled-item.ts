import { Directionality } from '@angular/cdk/bidi';
import { CdkMenuItem } from '@angular/cdk/menu';
import { DestroyRef, Directive, ElementRef, Renderer2, inject } from '@angular/core';

/**
 * @internal
 * A disabled item can have the focus, but does nothing. The menu puts the focus on its first item, and a
 * button with the `disabled` attribute refuses it, which would leave people without a mouse outside the menu.
 * Screen readers read `aria-disabled` from the CDK instead.
 *
 * Applied as a host directive on every dropdown item type (item, checkbox, radio, sub-trigger).
 */
@Directive({
  selector: '[hlmDropdownMenuDisabledItem]',
  // Also removes a plain `disabled` from the template.
  host: { '[attr.disabled]': 'null' },
})
export class HlmDropdownMenuDisabledItem {
  constructor() {
    const item = inject(CdkMenuItem, { self: true });
    const direction = inject(Directionality);
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const renderer = inject(Renderer2);
    const destroyRef = inject(DestroyRef);
    const stop = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    // Before all other listeners of the item, such as your own `(click)`.
    const unlistenClick = renderer.listen(element, 'click', (event: Event) => item.disabled && stop(event), { capture: true });
    const unlistenKeydown = renderer.listen(
      element,
      'keydown',
      (event: KeyboardEvent) => {
        const opensSubmenu = event.key === (direction.value === 'rtl' ? 'ArrowLeft' : 'ArrowRight') && item.hasMenu;
        if (item.disabled && (opensSubmenu || event.key === 'Enter' || event.key === ' ')) stop(event);
      },
      { capture: true },
    );
    destroyRef.onDestroy(() => {
      unlistenClick();
      unlistenKeydown();
    });
  }
}
