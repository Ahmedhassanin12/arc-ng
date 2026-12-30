import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';

/** One heading entry in the right-side "On this page" tree. */
export interface TocEntry {
  readonly id: string;
  readonly title: string;
  readonly level?: 0 | 1 | 2;
}

interface TocRow {
  readonly id: string;
  readonly title: string;
  readonly level: 0 | 1 | 2;
  readonly hasTopLine: boolean;
  readonly hasBottomLine: boolean;
  readonly hasChildTrunk: boolean;
  readonly ancestor0Continues: boolean;
  readonly ancestor1Continues: boolean;
}

const SCROLL_OFFSET_PX = 128;

/**
 * Sticky right-side table of contents rendered as a calm tree with scroll-spy highlighting.
 * Pure CSS branch lines using logical properties so SSR, dark mode and RTL work with zero flash.
 *
 * @example <app-page-toc [entries]="contents()" />
 */
@Component({
  selector: 'app-page-toc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <nav [attr.aria-label]="label()" class="text-sm">
      <h2 class="font-medium text-foreground">{{ label() }}</h2>
      <ul class="mt-3">
        @for (row of rows(); track row.id) {
          @let active = activeId() === row.id;
          <li class="group/toc relative">
            @if (row.level === 0 && row.hasTopLine) {
              <span aria-hidden="true" class="pointer-events-none absolute top-0 bottom-1/2 start-1.5 w-px bg-border"></span>
            }
            @if (row.level === 0 && row.hasBottomLine) {
              <span aria-hidden="true" class="pointer-events-none absolute top-1/2 bottom-0 start-1.5 w-px bg-border"></span>
            }
            @if (row.level >= 1 && row.ancestor0Continues) {
              <span aria-hidden="true" class="pointer-events-none absolute inset-y-0 start-1.5 w-px bg-border"></span>
            }
            @if (row.level === 2 && row.ancestor1Continues) {
              <span aria-hidden="true" class="pointer-events-none absolute inset-y-0 start-4.5 w-px bg-border"></span>
            }
            @if (row.hasChildTrunk) {
              <span aria-hidden="true" class="pointer-events-none absolute top-1/2 bottom-0 start-4.5 w-px bg-border"></span>
            }
            @if (row.level === 1) {
              <span aria-hidden="true" class="pointer-events-none absolute top-0 start-1.5 h-1/2 w-3 rounded-es-md border-s border-b border-border"></span>
            }
            @if (row.level === 2) {
              <span aria-hidden="true" class="pointer-events-none absolute top-0 start-4.5 h-1/2 w-3 rounded-es-md border-s border-b border-border"></span>
            }
            <span
              aria-hidden="true"
              class="pointer-events-none absolute top-1/2 z-10 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[transform,background-color,border-color] duration-(--duration-fast) ease-standard rtl:translate-x-1/2"
              [class.start-1.5]="row.level === 0"
              [class.start-4.5]="row.level === 1"
              [class.start-7.5]="row.level === 2"
              [class.scale-125]="active"
              [class.border-primary]="active"
              [class.bg-primary]="active"
              [class.border-input]="!active"
              [class.bg-background]="!active"
              [class.group-hover/toc:border-foreground]="!active"
            ></span>
            <a
              [routerLink]="[]"
              [fragment]="row.id"
              [attr.aria-current]="active ? 'location' : null"
              (click)="select(row.id)"
              class="relative block rounded-md py-1.5 leading-snug outline-none transition-colors duration-(--duration-fast) ease-standard focus-visible:ring-2 focus-visible:ring-ring"
              [class.ps-5]="row.level === 0"
              [class.ps-8]="row.level === 1"
              [class.ps-11]="row.level === 2"
              [class.font-medium]="active"
              [class.text-foreground]="active"
              [class.text-muted-foreground]="!active"
              [class.hover:text-foreground]="!active"
            >
              {{ row.title }}
            </a>
          </li>
        }
      </ul>
    </nav>
  `,
})
export class PageToc {
  /** Headings to show in the tree. */
  readonly entries = input.required<readonly TocEntry[]>();
  /** Accessible label and visible heading. */
  readonly label = input('On this page');

  private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly _scrolledId = signal<string | null>(null);
  private _raf = 0;

  protected readonly activeId = computed(() => this._scrolledId() ?? this.entries()[0]?.id ?? null);

  protected readonly rows = computed<readonly TocRow[]>(() => {
    const list = this.entries();
    return list.map((entry, index) => {
      const level = (entry.level ?? 0) as 0 | 1 | 2;
      const rest = list.slice(index + 1);
      const ancestor1Continues =
        level === 2 &&
        rest
          .slice(
            0,
            rest.findIndex((item) => (item.level ?? 0) <= 1) === -1
              ? rest.length
              : rest.findIndex((item) => (item.level ?? 0) <= 1),
          )
          .some((item) => (item.level ?? 0) === 2);

      return {
        id: entry.id,
        title: entry.title,
        level,
        hasTopLine: level === 0 && index > 0,
        hasBottomLine: level === 0 && index < list.length - 1,
        hasChildTrunk: level === 1 && (list[index + 1]?.level ?? 0) > 1,
        ancestor0Continues: level >= 1 && rest.some((item) => (item.level ?? 0) <= 1),
        ancestor1Continues,
      };
    });
  });

  constructor() {
    effect(() => {
      this.entries();
      untracked(() => this._scrolledId.set(null));
    });

    if (!this._isBrowser) return;

    const schedule = () => {
      if (this._raf) return;
      if (typeof requestAnimationFrame === 'function') {
        this._raf = requestAnimationFrame(() => {
          this._raf = 0;
          this.updateActive();
        });
      } else {
        this.updateActive();
      }
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (this._raf && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this._raf);
        this._raf = 0;
      }
    });
  }

  protected select(id: string): void {
    this._scrolledId.set(id);
  }

  private updateActive(): void {
    const list = this.entries();
    if (!list.length) return;

    if (window.scrollY <= 4) {
      this._scrolledId.set(list[0].id);
      return;
    }

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      this._scrolledId.set(list.at(-1)!.id);
      return;
    }

    let current = list[0].id;
    for (const entry of list) {
      const heading = document.getElementById(entry.id);
      if (!heading) continue;
      if (heading.getBoundingClientRect().top <= SCROLL_OFFSET_PX) {
        current = entry.id;
      }
    }
    this._scrolledId.set(current);
  }
}
