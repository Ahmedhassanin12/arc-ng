import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';

/**
 * Manages light/dark mode on `<html>` so Tailwind tokens and CDK overlay portals
 * stay in sync across client navigation and SSR prerendering.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Whether dark mode is active. */
  readonly dark = signal(false);

  constructor() {
    effect(() => {
      const enabled = this.dark();
      if (this.isBrowser) {
        this.document.documentElement.classList.toggle('dark', enabled);
      }
    });
  }

  toggle(): void {
    this.dark.update((v) => !v);
  }

  setDark(enabled: boolean): void {
    this.dark.set(enabled);
  }
}
