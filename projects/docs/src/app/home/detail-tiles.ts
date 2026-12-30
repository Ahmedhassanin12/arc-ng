import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUp, lucideCheck, lucideFileText, lucideGripVertical } from '@ng-icons/lucide';

/**
 * Small moving pictures of five blocks. Each is one link to its page. They play once when they come
 * into view and again under the pointer or with focus, so nothing keeps moving while someone reads.
 */
@Component({
  selector: 'app-detail-tiles',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, RouterLink],
  providers: [provideIcons({ lucideArrowUp, lucideCheck, lucideFileText, lucideGripVertical })],
  host: { class: 'block' },
  styles: `
    a:not([data-seen]) * { animation-play-state: paused !important; }
    .fill { transform-origin: 0 50%; }
    [dir='rtl'] .fill { transform-origin: 100% 50%; }
    .bar { transform-origin: 50% 100%; }
    @media (prefers-reduced-motion: no-preference) {
      .move { animation: move 1500ms 500ms cubic-bezier(0.3, 0, 0.2, 1) backwards; }
      .fill { animation: fill 1100ms calc(300ms + var(--i) * 450ms) linear backwards; }
      .pop { animation: pop 260ms calc(var(--at) * 1ms) var(--ease-standard) backwards; }
      .leave { animation: leave 200ms calc(var(--at) * 1ms) linear both; }
      .bar { animation: bar 700ms calc(250ms + var(--i) * 70ms) var(--ease-standard) backwards; }
      .day { animation: day 180ms calc(500ms + var(--i) * 130ms) linear backwards; }
    }
    @media (prefers-reduced-motion: reduce) { .leave { display: none; } }
    @keyframes move {
      0% { transform: translateX(calc(-100% - 1.75rem)); }
      25% { transform: translateX(calc(-100% - 1.75rem)) translateY(-0.5rem) rotate(-3deg); }
      80% { transform: translateY(-0.5rem) rotate(-3deg); }
      100% { transform: none; }
    }
    @keyframes fill { from { transform: scaleX(0.04); } }
    @keyframes pop { from { opacity: 0; transform: translateY(0.375rem) scale(0.96); } }
    @keyframes leave { to { opacity: 0; visibility: hidden; } }
    @keyframes bar { from { transform: scaleY(0.05); } }
    @keyframes day { from { background: transparent; color: inherit; } }
  `,
  template: `
    <ul class="grid gap-4 md:grid-cols-6 lg:gap-6">
      <li class="md:col-span-4">
        <a routerLink="/blocks/kanban-board" [class]="tile + ' site-tone-indigo'">
          <span [class]="picture + ' grid grid-cols-2 gap-3 px-5 sm:grid-cols-3 pt-8 sm:px-10'" aria-hidden="true" dir="ltr">
            @for (column of columns; track column.name; let index = $index) {
              <span [class.max-sm:hidden]="index === 2" class="grid h-64 min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-2.5 rounded-t-lg border border-b-0 border-border bg-muted p-2">
                <span class="px-1 text-sm font-medium">{{ column.name }}</span>
                @for (card of column.cards; track card) {
                  <span class="block truncate rounded-md border border-border bg-card p-3 text-sm shadow-panel">{{ card }}</span>
                }
                @if (index === 1) {
                  <span class="move relative z-10 flex items-center gap-1.5 rounded-md bg-primary p-3 text-sm font-medium text-primary-foreground shadow-popover">
                    <ng-icon name="lucideGripVertical" class="icon-4 shrink-0 max-sm:hidden" /><span class="min-w-0 truncate">Invite by link</span>
                  </span>
                }
              </span>
            }
          </span>
          <span [class]="label"><strong>Kanban board</strong> Cards lift, move and settle</span>
        </a>
      </li>

      <li class="md:col-span-2">
        <a routerLink="/blocks/file-upload" [class]="tile + ' site-tone-green'">
          <span [class]="picture + ' grid content-center gap-5 px-6'" aria-hidden="true">
            @for (file of files; track file; let index = $index) {
              <span class="grid gap-2 text-sm" [style.--i]="index" [style.--at]="1400 + index * 450">
                <span class="flex items-center gap-2">
                  <ng-icon name="lucideFileText" class="icon-4 icon-muted-foreground" />
                  <span class="flex-1 truncate">{{ file }}</span>
                  <span class="pop grid size-5 place-items-center rounded-full bg-primary text-primary-foreground"><ng-icon name="lucideCheck" class="icon-3.5" /></span>
                </span>
                <span class="h-1.5 overflow-hidden rounded-full bg-accent"><span class="fill block h-full rounded-full bg-primary"></span></span>
              </span>
            }
          </span>
          <span [class]="label"><strong>File upload</strong> Shows each file on its way</span>
        </a>
      </li>

      <li class="md:col-span-2">
        <a routerLink="/blocks/chat-panel" [class]="tile + ' site-tone-violet'">
          <span [class]="picture + ' grid content-center gap-3 px-6 text-sm'" aria-hidden="true">
            <span class="pop ms-auto max-w-[80%] rounded-xl rounded-ee-sm bg-primary px-3.5 py-2 text-primary-foreground" style="--at: 200">Can I move my visit?</span>
            <span class="grid">
              <span class="pop col-start-1 row-start-1 me-auto" style="--at: 700">
                <span class="leave flex gap-1 rounded-xl rounded-es-sm bg-accent px-3.5 py-3.5" style="--at: 1500">
                  @for (dot of [1, 2, 3]; track dot) { <span class="size-1.5 rounded-full bg-muted-foreground"></span> }
                </span>
              </span>
              <span class="pop col-start-1 row-start-1 me-auto max-w-[85%] rounded-xl rounded-es-sm bg-accent px-3.5 py-2" style="--at: 1600">Yes. Tuesday at 10:15 is free.</span>
            </span>
            <span class="pop flex gap-2" style="--at: 2100">
              <span class="rounded-full border border-primary px-3 py-1 text-primary">Take it</span>
              <span class="rounded-full border border-outline px-3 py-1">Other times</span>
            </span>
          </span>
          <span [class]="label"><strong>Chat panel</strong> Answers arrive as they are written</span>
        </a>
      </li>

      <li class="md:col-span-2">
        <a routerLink="/blocks/date-range-picker" [class]="tile + ' site-tone-ember'">
          <span [class]="picture + ' grid content-center justify-center'" aria-hidden="true">
            <span class="grid grid-cols-7 gap-y-1 text-center text-sm tabular-nums">
              @for (day of days; track day) {
                @let i = day - 9;
                @let edge = i === 0 || i === 7;
                <span
                  class="grid size-9 place-items-center md:max-lg:size-7"
                  [class]="i < 0 || i > 7 ? 'text-muted-foreground' : 'day ' + (edge ? 'rounded-md bg-primary font-medium text-primary-foreground' : 'site-day')"
                  [style.--i]="i"
                  >{{ day }}</span
                >
              }
            </span>
          </span>
          <span [class]="label"><strong>Date range picker</strong> Counts the days for you</span>
        </a>
      </li>

      <li class="md:col-span-2">
        <a routerLink="/blocks/bar-chart-card" [class]="tile + ' site-tone-lagoon'">
          <span [class]="picture + ' flex items-end gap-2.5 px-6 pt-10 pb-2'" aria-hidden="true" dir="ltr">
            @for (height of bars; track $index; let index = $index, last = $last) {
              <span class="bar flex-1 rounded-t-sm" [class]="last ? 'bg-primary' : 'site-bar'" [style.height.%]="height" [style.--i]="index"></span>
            }
          </span>
          <span [class]="label"><strong>Bar chart</strong> The newest month stands out</span>
        </a>
      </li>
    </ul>
  `,
})
export class DetailTiles {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly tile =
    'group site-tile-hover flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-muted/60 p-1.5 shadow-panel outline-none focus-visible:ring-2 focus-visible:ring-ring';
  protected readonly picture = 'h-72 overflow-hidden rounded-t-xl border border-b-0 border-border bg-background';
  protected readonly label =
    'block rounded-b-xl border border-border bg-card px-5 py-4 text-sm/6 text-muted-foreground [&>strong]:block [&>strong]:text-base [&>strong]:font-semibold [&>strong]:text-foreground';
  protected readonly columns = [
    { name: 'To do', cards: ['Dark mode', 'Faster search'] },
    { name: 'Doing', cards: ['Email reports'] },
    { name: 'Done', cards: ['New sign-in', 'Team roles', 'Bigger files'] },
  ];
  protected readonly files = ['holiday-photos.zip', 'contract.pdf', 'guest-list.csv'];
  protected readonly days = Array.from({ length: 28 }, (_, index) => index + 1);
  protected readonly bars = [34, 46, 40, 58, 52, 70, 88];

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const tiles = [...this.host.querySelectorAll('a')];
      if (typeof IntersectionObserver === 'undefined') {
        tiles.forEach((tile) => tile.setAttribute('data-seen', ''));
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          for (const { target, isIntersecting } of entries) {
            if (!isIntersecting) continue;
            target.setAttribute('data-seen', '');
            observer.unobserve(target);
          }
        },
        { threshold: 0.45 },
      );
      const replay = (event: Event) => {
        const running = (event.currentTarget as HTMLElement).getAnimations({ subtree: true }).filter((one) => 'animationName' in one);
        // Never cut a scene short.
        if (running.some((one) => one.playState === 'running')) return;
        for (const one of running) {
          one.cancel();
          one.play();
        }
      };
      for (const tile of tiles) {
        observer.observe(tile);
        tile.addEventListener('pointerenter', replay);
        tile.addEventListener('focus', replay);
      }
      destroy.onDestroy(() => observer.disconnect());
    });
  }
}
