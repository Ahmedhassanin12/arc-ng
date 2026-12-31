import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  untracked,
} from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui/button';
import { HlmSelectImports } from '@arc-ng/ui/select';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight, lucideEllipsis } from '@ng-icons/lucide';
import { ArcNumberInput } from './number-input';

/** Words of the pagination, for other languages. */
export interface PaginationLabels {
  /** Name of the button to the page before. */
  readonly previous: string;
  /** Name of the button to the page after. */
  readonly next: string;
  /** Name of a page button. */
  readonly page: (page: number) => string;
  /** Read out after a change, and shown when there is no room for the page buttons. */
  readonly position: (page: number, pages: number) => string;
  /** Which items the page shows. */
  readonly range: (from: number, to: number, total: number) => string;
  /** Text beside the choice of page size. */
  readonly pageSize: string;
  /** Text beside the field to jump to a page. */
  readonly jump: string;
  /** The button that jumps. */
  readonly go: string;
}

const LABELS: PaginationLabels = {
  previous: 'Previous page',
  next: 'Next page',
  page: (page) => `Page ${page}`,
  position: (page, pages) => `Page ${page} of ${pages}`,
  range: (from, to, total) => `${from} to ${to} of ${total}`,
  pageSize: 'Rows per page',
  jump: 'Go to page',
  go: 'Go',
};

/** A gap is `null`. The number of slots is the same for every page, so no button moves under the pointer. */
function pageSlots(page: number, pages: number, siblings: number, edges: number): readonly (number | null)[] {
  const between = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
  const slots = 2 * edges + 2 * siblings + 3;
  if (pages <= slots) return between(1, pages);

  // The pages around the current one, moved inwards near either end so that there are always as many.
  const width = 2 * siblings + 1;
  const start = Math.max(edges + 2, Math.min(page - siblings, pages - edges - width));
  const end = start + width - 1;
  // A gap that would hide a single page shows that page.
  const before = start === edges + 2 ? edges + 1 : null;
  const after = end === pages - edges - 1 ? pages - edges : null;
  return [...between(1, edges), before, ...between(start, end), after, ...between(pages - edges + 1, pages)];
}

/**
 * Page buttons for a long list. Every button keeps its place while you go through the pages.
 * In a narrow space it shows "Page 3 of 24" instead. Choose the parts with `showRange`,
 * `showPageSize`, `showPages` and `showJump`.
 *
 * @example
 * <arc-pagination [totalItems]="240" [(page)]="page" [(pageSize)]="size" showPageSize showJump />
 */
@Component({
  selector: 'arc-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcNumberInput, HlmButtonImports, HlmSelectImports, NgIcon],
  providers: [provideIcons({ lucideChevronLeft, lucideChevronRight, lucideEllipsis })],
  host: { class: '@container block w-full min-w-0 text-sm' },
  template: `
    <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      @if (showRange() || showPageSize()) {
        <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground">
          @if (showRange()) {
            <!-- As wide as the longest text it can show, so the buttons beside it never move. -->
            <p
              class="tabular-nums after:invisible after:block after:h-0 after:overflow-hidden after:content-[attr(data-longest)]"
              [attr.data-longest]="words().range(total(), total(), total())"
            >
              {{ words().range(from(), to(), total()) }}
            </p>
          }
          @if (showPageSize()) {
            <div class="flex items-center gap-2">
              <span aria-hidden="true">{{ words().pageSize }}</span>
              <hlm-select [value]="size()" (valueChange)="setPageSize($event)" [disabled]="disabled()">
                <hlm-select-trigger size="sm" class="w-20 tabular-nums" [aria-label]="words().pageSize">
                  <hlm-select-value />
                </hlm-select-trigger>
                <hlm-select-content *hlmSelectPortal>
                  <hlm-select-group>
                    @for (option of sizes(); track option) {
                      <hlm-select-item [value]="option">{{ option }}</hlm-select-item>
                    }
                  </hlm-select-group>
                </hlm-select-content>
              </hlm-select>
            </div>
          }
        </div>
      }

      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <nav class="flex items-center gap-1" [attr.aria-label]="label()">
          <button
            hlmBtn
            type="button"
            variant="ghost"
            size="icon"
            class="aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-transparent aria-disabled:active:bg-transparent"
            [attr.aria-label]="words().previous"
            [attr.aria-disabled]="disabled() || current() === 1 || null"
            (click)="go(current() - 1)"
          >
            <ng-icon name="lucideChevronLeft" aria-hidden="true" class="rtl:rotate-180" />
          </button>

          @if (showPages()) {
            <ol class="hidden items-center gap-1 @lg:flex">
              @for (slot of slots(); track $index) {
                <li>
                  @if (slot === null) {
                    <span
                      class="flex h-9 items-center justify-center text-muted-foreground pointer-coarse:h-11"
                      [style.min-width]="slotWidth()"
                      aria-hidden="true"
                    >
                      <ng-icon name="lucideEllipsis" class="icon-4" />
                    </span>
                  } @else {
                    <button
                      hlmBtn
                      type="button"
                      [variant]="slot === current() ? 'default' : 'ghost'"
                      class="px-2 tabular-nums aria-disabled:pointer-events-none aria-disabled:opacity-50"
                      [style.min-width]="slotWidth()"
                      [attr.aria-label]="words().page(slot)"
                      [attr.aria-current]="slot === current() ? 'page' : null"
                      [attr.aria-disabled]="disabled() || null"
                      (click)="go(slot, true)"
                    >
                      {{ slot }}
                    </button>
                  }
                </li>
              }
            </ol>
          }
          <span
            class="px-2 text-center tabular-nums after:invisible after:block after:h-0 after:overflow-hidden after:content-[attr(data-longest)]"
            [class]="showPages() ? '@lg:hidden' : ''"
            [attr.data-longest]="words().position(pages(), pages())"
            aria-hidden="true"
            >{{ words().position(current(), pages()) }}</span
          >

          <button
            hlmBtn
            type="button"
            variant="ghost"
            size="icon"
            class="aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-transparent aria-disabled:active:bg-transparent"
            [attr.aria-label]="words().next"
            [attr.aria-disabled]="disabled() || current() === pages() || null"
            (click)="go(current() + 1)"
          >
            <ng-icon name="lucideChevronRight" aria-hidden="true" class="rtl:rotate-180" />
          </button>
          <span class="sr-only" aria-live="polite">{{ words().position(current(), pages()) }}</span>
        </nav>

        @if (showJump()) {
          <div class="flex items-center gap-2" (keydown.enter)="jump(target, $event)">
            <label class="text-muted-foreground" [attr.for]="target.inputId()">{{ words().jump }}</label>
            <div class="w-16">
              <arc-number-input
                #target
                [min]="1"
                [max]="pages()"
                [showButtons]="false"
                [format]="{ useGrouping: false }"
                [disabled]="disabled() || pages() === 1"
              />
            </div>
            <button hlmBtn type="button" variant="outline" [disabled]="disabled() || pages() === 1" (click)="jump(target)">
              {{ words().go }}
            </button>
          </div>
        }
      </div>
    </div>
  `,
})
export class ArcPagination {
  /** Number of items on all pages together. */
  readonly totalItems = input.required({ transform: numberAttribute });
  /** The current page, starting at 1 (two-way bindable). A page past the last becomes the last. */
  readonly page = model(1);
  /** Items on one page (two-way bindable). */
  readonly pageSize = model(10);
  /** Page sizes to choose from, with `showPageSize`. */
  readonly pageSizes = input<readonly number[]>([10, 25, 50, 100]);
  /** Pages to show on each side of the current one. */
  readonly siblings = input(1, { transform: numberAttribute });
  /** Pages to always show at the start and at the end. */
  readonly edges = input(1, { transform: numberAttribute });
  /** Shows which items the page has, such as "21 to 30 of 240". */
  readonly showRange = input(true, { transform: booleanAttribute });
  /** Lets people choose how many items a page has. */
  readonly showPageSize = input(false, { transform: booleanAttribute });
  /** Shows a button for each page. Without them it says "Page 3 of 24" between the arrows. */
  readonly showPages = input(true, { transform: booleanAttribute });
  /** Shows a field to jump to a page. A number past the last page opens the last. */
  readonly showJump = input(false, { transform: booleanAttribute });
  /** Keeps the page as it is, for example while the next one loads. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Accessible name of the navigation. */
  readonly label = input('Pagination');
  /** Your own words, for example in another language. */
  readonly labels = input<Partial<PaginationLabels>>({});

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);

  protected readonly words = computed<PaginationLabels>(() => ({ ...LABELS, ...this.labels() }));
  protected readonly total = computed(() => Math.max(0, Math.floor(this.totalItems()) || 0));
  protected readonly size = computed(() => Math.max(1, Math.floor(this.pageSize()) || 1));
  protected readonly pages = computed(() => Math.max(1, Math.ceil(this.total() / this.size())));
  protected readonly current = computed(() => this.clamp(this.page()));
  protected readonly from = computed(() => (this.total() === 0 ? 0 : (this.current() - 1) * this.size() + 1));
  protected readonly to = computed(() => Math.min(this.total(), this.current() * this.size()));
  protected readonly sizes = computed(() => [...new Set([...this.pageSizes(), this.size()])].sort((a, b) => a - b));
  protected readonly slots = computed(() =>
    pageSlots(this.current(), this.pages(), Math.max(0, this.siblings()), Math.max(0, this.edges())),
  );
  /** As wide as the longest number needs, so 9 and 10 take the same room. */
  protected readonly slotWidth = computed(() => `max(2.25rem, calc(${String(this.pages()).length}ch + 1.25rem))`);

  constructor() {
    // Tell the app when a filter left fewer pages. Not while there are no items, which often means still loading.
    effect(() => {
      const current = this.current();
      if (this.total() > 0 && this.page() !== current) untracked(() => this.page.set(current));
    });
  }

  protected go(page: number, keepFocus = false): void {
    const next = this.clamp(page);
    if (this.disabled() || next === this.current()) return;
    this.page.set(next);
    if (!keepFocus) return;
    // The number that was pressed may now be in another slot.
    afterNextRender(
      { write: () => this.host.querySelector<HTMLElement>('[aria-current="page"]')?.focus({ preventScroll: true }) },
      { injector: this.injector },
    );
  }

  /** Opens the typed page. The number field has already read and limited it. */
  protected jump(field: ArcNumberInput, event?: Event): void {
    // Enter in the field must not send a form around the pagination. On the button it is a click.
    if (event && (event.target as HTMLElement).localName !== 'input') return;
    event?.preventDefault();
    const page = field.value();
    if (page === null) return;
    field.value.set(null);
    this.go(page);
  }

  protected setPageSize(value: number | null | undefined): void {
    if (!value || value === this.size()) return;
    // Stay with the first item that is showing now.
    const first = (this.current() - 1) * this.size();
    this.pageSize.set(value);
    this.page.set(Math.floor(first / value) + 1);
  }

  private clamp(page: number): number {
    return Math.max(1, Math.min(this.pages(), Math.floor(page) || 1));
  }
}
