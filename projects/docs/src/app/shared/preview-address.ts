import { DestroyRef, Directive, ElementRef, afterNextRender, effect, inject, input, signal } from '@angular/core';
import { openScreen } from './template-screens';

/** Sent to the frame by the page inside it, when the app of the preview has started. */
export const PREVIEW_READY = 'previewready';
/** Marks a page that has already sent it, for a frame that finished before the site around it started. */
export const PREVIEW_READY_MARK = 'previewReady';
/** A screen that never opens, for example after an error, is shown as it is. */
const LONGEST_WAIT = 2000;

/** Waits until the browser draws again. It pauses that for frames nobody sees, so never waits long. */
export function nextPicture(): Promise<void> {
  return new Promise((next) => {
    requestAnimationFrame(() => next());
    setTimeout(next, 100);
  });
}

/**
 * Opens a page of `/preview` in a frame, once.
 *
 * With `[src]`, Angular sets the address again when it takes over the prerendered page, and the browser
 * then loads the frame a second time. A frame that opens another screen first is shown when that is done;
 * all others are visible from the start.
 */
@Directive({
  selector: 'iframe[appPreview]',
  host: {
    '[class.opacity-0]': 'appPreviewScreen() && !shown()',
    '(previewready)': 'finish()',
    '(load)': 'check()',
  },
})
export class PreviewAddress {
  private readonly frame = inject<ElementRef<HTMLIFrameElement>>(ElementRef).nativeElement;
  private wait: ReturnType<typeof setTimeout> | undefined;

  /** Registry name of the component, block or template. */
  readonly appPreview = input.required<string>();
  /** Screen of a template to open before it is shown. */
  readonly appPreviewScreen = input<string>();

  protected readonly shown = signal(false);

  constructor() {
    effect(() => {
      const address = `/preview/${encodeURIComponent(this.appPreview())}`;
      if (this.frame.getAttribute('src') === address) return;
      this.shown.set(false);
      this.frame.setAttribute('src', address);
    });
    // A prerendered frame can load, and finish, before the site starts.
    afterNextRender(() => this.check());
    inject(DestroyRef).onDestroy(() => clearTimeout(this.wait));
  }

  protected check(): void {
    const page = this.frame.contentDocument;
    if (!page || page.URL === 'about:blank' || page.readyState !== 'complete') return;
    if (page.documentElement.dataset[PREVIEW_READY_MARK] !== undefined) return void this.finish();
    clearTimeout(this.wait);
    this.wait = setTimeout(() => this.shown.set(true), LONGEST_WAIT);
  }

  protected async finish(): Promise<void> {
    clearTimeout(this.wait);
    const screen = this.appPreviewScreen();
    if (!screen || this.shown()) return this.shown.set(true);
    openScreen(this.frame, screen);
    // Two pictures later, the other screen has been drawn.
    await nextPicture();
    await nextPicture();
    this.shown.set(true);
  }
}
