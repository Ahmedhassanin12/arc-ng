import { Directionality } from '@angular/cdk/bidi';
import { DOCUMENT, NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, input, type Type } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { BlockPreview } from '../block-preview';
import { ComponentPreview } from '../component-preview';
import { ArabicText } from '../shared/arabic/arabic-text';
import { findItem } from '../site-data';
import { NotFound } from './not-found';

/** These open downwards, so their button sits at the top to leave room. */
const OPENS_BELOW: ReadonlySet<string> = new Set(['date-picker', 'dropdown-menu', 'popover', 'select']);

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
    effect(() => page.classList.toggle('site-app', this.template() !== null));

    if (typeof MutationObserver === 'undefined') return;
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
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }
}
