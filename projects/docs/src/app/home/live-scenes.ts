import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCalendarRange,
  lucideColumns3,
  lucideLockKeyhole,
  lucideMessagesSquare,
  lucideTable2,
  lucideTag,
  lucideUpload,
} from '@ng-icons/lucide';
import { BlockPreview } from '../block-preview';
import { DemoCustomersTable } from '../demos/demo-data-table';
import { TierBadge } from '../shared/tier-badge';
import { findItem, itemPath } from '../site-data';

const SCENES = [
  { name: 'kanban-board', label: 'Board', icon: 'lucideColumns3', width: 'max-w-5xl', hint: 'Drag a card to another column.' },
  { name: 'chat-panel', label: 'AI chat', icon: 'lucideMessagesSquare', width: 'max-w-3xl', hint: 'Send a message to get a sample answer.' },
  { name: 'data-table', label: 'Table', icon: 'lucideTable2', width: 'max-w-5xl', hint: 'Sort a column, or search for a customer.' },
  { name: 'auth-screens', label: 'Sign in', icon: 'lucideLockKeyhole', width: 'max-w-md', hint: 'Switch between signing in, signing up and a reset.' },
  { name: 'file-upload', label: 'Files', icon: 'lucideUpload', width: 'max-w-xl', hint: 'Drop a file. It stays in your browser.' },
  { name: 'date-range-picker', label: 'Dates', icon: 'lucideCalendarRange', width: 'max-w-3xl', hint: 'Pick two days.' },
  { name: 'pricing-picker', label: 'Pricing', icon: 'lucideTag', width: 'max-w-5xl', hint: 'Switch between monthly and yearly, or choose a plan.' },
].flatMap(({ name, ...scene }) => {
  const item = findItem(name);
  return item ? [{ item, ...scene }] : [];
});

/** Blocks for all kinds of apps, as tabs over one wide stage. Whatever shows there can be used. */
@Component({
  selector: 'app-live-scenes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BlockPreview, DemoCustomersTable, NgIcon, RouterLink, TierBadge],
  providers: [
    provideIcons({ lucideCalendarRange, lucideColumns3, lucideLockKeyhole, lucideMessagesSquare, lucideTable2, lucideTag, lucideUpload }),
  ],
  host: { class: 'block overflow-clip rounded-xl border border-border bg-background shadow-panel' },
  template: `
    <ul class="site-tabs flex overflow-x-auto border-b border-border px-2" aria-label="Blocks to try">
      @for (scene of scenes; track scene.item.name) {
        <li class="shrink-0 lg:flex-1">
          <button
            type="button"
            class="relative flex w-full cursor-pointer items-center justify-center gap-2 px-4 py-4 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors duration-(--duration-fast) after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:scale-x-0 after:bg-primary after:transition-transform after:duration-(--duration-slow) after:ease-standard hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:text-foreground aria-pressed:after:scale-x-100"
            aria-controls="live-scene"
            [attr.aria-pressed]="scene === chosen()"
            (click)="choose(scene, $event)"
          >
            <ng-icon [name]="scene.icon" class="icon-4 shrink-0" aria-hidden="true" />
            {{ scene.label }}
          </button>
        </li>
      }
    </ul>
    <!-- One height for all of them, so the page below never moves. -->
    <div id="live-scene" class="site-scene h-168 overflow-auto bg-muted p-4 sm:p-6" tabindex="0" role="region" [attr.aria-label]="chosen().item.title">
      @defer (on viewport; hydrate on viewport) {
        <!-- A new element for each choice, so it fades in. -->
        @for (scene of [chosen()]; track scene) {
          <div class="site-appear mx-auto grid min-h-full items-center" [class]="scene.width">
            @if (scene.item.name === 'data-table') {
              <app-demo-customers-table [compact]="true" />
            } @else {
              <app-block-preview [slug]="scene.item.name" />
            }
          </div>
        }
      } @placeholder {
        <div class="h-full"></div>
      }
    </div>
    <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-border px-4 py-3 text-sm sm:px-6">
      <p class="text-muted-foreground" aria-live="polite">{{ chosen().hint }}</p>
      <p class="flex items-center gap-3">
        <app-tier-badge [tier]="chosen().item.tier" />
        <a [routerLink]="path(chosen().item)" class="site-link">See every case and the code</a>
      </p>
    </div>
  `,
})
export class LiveScenes {
  protected readonly scenes = SCENES;
  protected readonly chosen = signal(SCENES[0]);
  protected readonly path = itemPath;

  protected choose(scene: (typeof SCENES)[number], event: Event): void {
    this.chosen.set(scene);
    // On phones the row scrolls sideways, and the chosen tab comes to the middle of it.
    const tab = (event.currentTarget as HTMLElement).parentElement;
    const row = tab?.parentElement;
    if (tab && row?.scrollTo) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
  }
}
