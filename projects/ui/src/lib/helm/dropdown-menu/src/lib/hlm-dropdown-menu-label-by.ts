import { afterNextRender, ElementRef, inject } from '@angular/core';

let nextId = 0;

/** Names a menu after the button that opened it, unless the menu has a name of its own. */
export function nameMenuAfter(trigger: ElementRef<HTMLElement> | undefined): void {
  const menu = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  // After the first render, so a bound `aria-label` of your own is already there.
  afterNextRender(() => {
    if (!trigger || menu.hasAttribute('aria-label') || menu.hasAttribute('aria-labelledby')) return;
    const button = trigger.nativeElement;
    button.id ||= `hlm-menu-trigger-${nextId++}`;
    menu.setAttribute('aria-labelledby', button.id);
  });
}
