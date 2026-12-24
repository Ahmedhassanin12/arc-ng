import { Directive, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';

/**
 * Brings a section in once, when it first scrolls into view. The server sends it visible, so it
 * is never lost without JavaScript, and it stays still when reduced motion is asked for.
 */
@Directive({ selector: '[appReveal]' })
export class Reveal {
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const still = typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (still || typeof IntersectionObserver === 'undefined' || !el.animate) return;
      // What is already on screen has been seen, so it does not move.
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.style.opacity = '0';
      const show = () => {
        observer.disconnect();
        if (el.style.opacity !== '0') return;
        el.style.opacity = '';
        el.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], {
          duration: 600,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        });
      };
      const observer = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && show(), {
        rootMargin: '0px 0px -10% 0px',
      });
      observer.observe(el);
      // A link or the Tab key can reach the section before scrolling does.
      el.addEventListener('focusin', show, { once: true });
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
