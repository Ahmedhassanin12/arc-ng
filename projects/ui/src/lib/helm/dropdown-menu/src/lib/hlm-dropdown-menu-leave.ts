import type { AnimationCallbackEvent } from '@angular/core';

/**
 * Lets a closed menu fade out before Angular removes it. The CDK has already given the focus back
 * and turned off clicks on the menu, so nothing waits for this. Without motion it goes at once.
 */
export function leaveMenu(event: AnimationCallbackEvent): void {
  const menu = event.target as HTMLElement;
  // The menu no longer updates its own attributes. This one starts the `data-closed` styles.
  menu.setAttribute('data-state', 'closed');
  const running = menu.getAnimations();
  if (running.length === 0) event.animationComplete();
  else void Promise.allSettled(running.map((animation) => animation.finished)).then(() => event.animationComplete());
}
