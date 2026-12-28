import { DestroyRef, Directive, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { classes } from '@arc-ng/ui/utils';

/** Around the table, so that a wide one scrolls on its own and not with the page. */
@Directive({
  selector: 'div[hlmTableContainer]',
  exportAs: 'hlmTableContainer',
  host: {
    'data-slot': 'table-container',
    '[attr.role]': "_scrolls() ? 'group' : null",
    '[attr.tabindex]': '_scrolls() ? 0 : null',
  },
})
export class HlmTableContainer {
  /** Whether columns are out of sight. Then the arrow keys have to reach them too. */
  protected readonly _scrolls = signal(false);

  constructor() {
    classes(() => 'relative w-full overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring');

    const container = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') return;
      const observer = new ResizeObserver(() => this._scrolls.set(container.scrollWidth > container.clientWidth));
      observer.observe(container);
      if (container.firstElementChild) observer.observe(container.firstElementChild);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}

/** The table itself. Name it with a caption or an `aria-label`. */
@Directive({
  selector: 'table[hlmTable]',
  exportAs: 'hlmTable',
  host: { 'data-slot': 'table' },
})
export class HlmTable {
  constructor() {
    classes(() => 'w-full caption-bottom text-sm');
  }
}

/** The row of column names. */
@Directive({
  selector: 'thead[hlmTHead],thead[hlmTableHeader]',
  exportAs: 'hlmTHead',
  host: { 'data-slot': 'table-header' },
})
export class HlmTHead {
  constructor() {
    classes(() => 'text-muted-foreground');
  }
}

/** The rows. */
@Directive({
  selector: 'tbody[hlmTBody],tbody[hlmTableBody]',
  exportAs: 'hlmTBody',
  host: { 'data-slot': 'table-body' },
})
export class HlmTBody {
  constructor() {
    classes(() => '[&>tr:last-child]:border-b-0');
  }
}

/** Totals below the rows. */
@Directive({
  selector: 'tfoot[hlmTFoot],tfoot[hlmTableFooter]',
  exportAs: 'hlmTFoot',
  host: { 'data-slot': 'table-footer' },
})
export class HlmTFoot {
  constructor() {
    classes(() => 'border-t border-border font-medium [&>tr:last-child]:border-b-0');
  }
}

/** One row. `aria-selected="true"` marks it as selected. */
@Directive({
  selector: 'tr[hlmTr],tr[hlmTableRow]',
  exportAs: 'hlmTr',
  host: { 'data-slot': 'table-row' },
})
export class HlmTr {
  constructor() {
    classes(() => 'border-b border-border aria-selected:bg-accent');
  }
}

/** Name of a column. Add `scope="row"` when it names a row. */
@Directive({
  selector: 'th[hlmTh],th[hlmTableHead]',
  exportAs: 'hlmTh',
  host: { 'data-slot': 'table-head', scope: 'col' },
})
export class HlmTh {
  constructor() {
    classes(() => 'h-10 px-4 text-start align-middle font-medium whitespace-nowrap');
  }
}

/** One value. Add `text-end tabular-nums` for amounts. */
@Directive({
  selector: 'td[hlmTd],td[hlmTableCell]',
  exportAs: 'hlmTd',
  host: { 'data-slot': 'table-cell' },
})
export class HlmTd {
  constructor() {
    classes(() => 'px-4 py-3 align-middle');
  }
}

/** What the table shows, below it. */
@Directive({
  selector: 'caption[hlmCaption],caption[hlmTableCaption]',
  exportAs: 'hlmCaption',
  host: { 'data-slot': 'table-caption' },
})
export class HlmCaption {
  constructor() {
    classes(() => 'px-4 py-3 text-sm text-muted-foreground');
  }
}
