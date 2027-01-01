import { Directionality } from '@angular/cdk/bidi';
import { DOCUMENT, NgComponentOutlet } from '@angular/common';
import { ApplicationRef, ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, effect, inject, input, type Type } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { BlockPreview } from '../block-preview';
import { ComponentPreview } from '../component-preview';
import { ArabicText } from '../shared/arabic/arabic-text';
import { PREVIEW_READY, PREVIEW_READY_MARK, nextPicture } from '../shared/preview-address';
import { findItem } from '../site-data';
import { NotFound } from './not-found';

/** These open downwards, so their button sits at the top to leave room. */
const OPENS_BELOW: ReadonlySet<string> = new Set(['date-picker', 'dropdown-menu', 'popover', 'select']);

/** These measure or scroll when they start, so their prerendered page looks a little different. */
const WAITS_FOR_APP: ReadonlySet<string> = new Set(['analytics', 'area-chart-card', 'chat-panel', 'message-list', 'saas-admin', 'slider']);

/** One component, block or template without the site around it. Shown inside `PreviewFrame`. */
@Component({
  selector: 'app-preview-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BlockPreview, ComponentPreview, NgComponentOutlet, NotFound],
  template: `
    @if (template(); as component) {
      <ng-container [ngComponentOutlet]="component" />
    } @else if (item()?.kind === 'block') {
      <main class="grid min-h-104 items-center bg-muted p-4 sm:p-8"><app-block-preview class="mx-auto w-full max-w-5xl" [slug]="name()" /></main>
    } @else if (item()) {
      <main class="flex min-h-104 justify-center bg-muted p-6" [class.items-center]="!opensBelow()">
        <app-component-preview [name]="name()" />
      </main>
    } @else {
      <main><app-not-found /></main>
    }
  `,
})
export class PreviewPage {
  /** Registry name from the address. */
  readonly name = input.required<string>();
  /** Template to show, loaded by the route. */
  readonly template = input<Type<unknown> | null>(null);

  protected readonly item = computed(() => findItem(this.name()));
  protected readonly opensBelow = computed(() => OPENS_BELOW.has(this.name()));

  constructor() {
    inject(Meta).updateTag({ name: 'robots', content: 'noindex' });
    const page = inject(DOCUMENT).documentElement;
    // Templates scroll inside, so the page itself keeps no room for a scrollbar.
    effect(() => page.classList.toggle('site-app', !!this.template()));
    // Non-template previews share one seamless muted surface with no two-tone bottom cut.
    effect(() => page.classList.toggle('site-preview-canvas', !this.template() && this.item() !== null));
    // Read by the script in `index.html`.
    effect(() => page.toggleAttribute('data-waits-for-app', WAITS_FOR_APP.has(this.name())));

    if (typeof MutationObserver === 'undefined') return;
    const app = inject(ApplicationRef);
    // When Angular takes over the prerendered preview, it resets the classes of elements that have their own,
    // and components add theirs again in the next update. Updating at once means nobody sees the time between.
    const reset = new MutationObserver(() => app.tick());
    reset.observe(page, { attributeFilter: ['class'], subtree: true });
    afterNextRender(async () => {
      await this.report(page, app);
      reset.disconnect();
    });

    const direction = inject(Directionality);
    const arabic = inject(ArabicText);
    // The page around the frame changes `dir`. Menus and dialogs only read it when the app starts.
    const follow = () => {
      const value = page.dir === 'rtl' ? 'rtl' : 'ltr';
      if (value === 'rtl') void arabic.start();
      if (value === direction.valueSignal()) return;
      direction.valueSignal.set(value);
      direction.change.emit(value);
    };
    const observer = new MutationObserver(follow);
    observer.observe(page, { attributeFilter: ['dir'] });
    follow();
    inject(DestroyRef).onDestroy(() => {
      observer.disconnect();
      reset.disconnect();
      page.classList.remove('site-app', 'site-preview-canvas');
    });
  }

  /** Tells the frame around this page that the demo has started, so another screen can be opened. */
  private async report(page: HTMLElement, app: ApplicationRef): Promise<void> {
    await app.whenStable();
    // Components turn their transitions on again one picture after their first classes.
    await nextPicture();
    await nextPicture();
    page.style.visibility = '';
    page.dataset[PREVIEW_READY_MARK] = '';
    page.ownerDocument.defaultView?.frameElement?.dispatchEvent(new Event(PREVIEW_READY));
  }
}
