import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark' | 'system';

/** Also read by the inline script in `index.html`, which prevents a flash of the wrong theme. */
const STORAGE_KEY = 'arc-ng-theme';

const parseMode = (value: string | null): ThemeMode =>
  value === 'light' || value === 'dark' ? value : 'system';

/**
 * Keeps the `dark` class on `<html>` in step with the chosen theme, the system
 * setting, and other tabs or preview frames of this site.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly window = isPlatformBrowser(inject(PLATFORM_ID)) ? this.document.defaultView : null;
  private readonly systemDark = signal(false);
  private readonly chosen = signal<ThemeMode>('system');

  /** The visitor's choice. */
  readonly mode = this.chosen.asReadonly();
  /** False while the server prepares a page, when nobody knows the visitor's theme yet. */
  readonly known = this.window !== null;
  /** Whether the page is dark right now. */
  readonly dark = computed(() => this.chosen() === 'dark' || (this.chosen() === 'system' && this.systemDark()));

  constructor() {
    const window = this.window;
    if (!window) return;

    // Missing in some test environments.
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    this.systemDark.set(query?.matches ?? false);
    query?.addEventListener('change', (event) => this.systemDark.set(event.matches));

    this.chosen.set(this.readStored());
    window.addEventListener('storage', (event) => {
      if (event.key === STORAGE_KEY || event.key === null) this.chosen.set(parseMode(event.newValue));
    });

    effect(() => this.document.documentElement.classList.toggle('dark', this.dark()));
  }

  setMode(mode: ThemeMode): void {
    this.chosen.set(mode);
    try {
      this.window?.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Storage can be blocked. The choice then lasts until the page is closed.
    }
  }

  private readStored(): ThemeMode {
    try {
      return parseMode(this.window?.localStorage.getItem(STORAGE_KEY) ?? null);
    } catch {
      return 'system';
    }
  }
}
