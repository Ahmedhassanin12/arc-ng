import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  model,
  output,
} from '@angular/core';
import {
  HlmButtonImports,
  HlmCheckboxImports,
  HlmDropdownMenuImports,
  HlmInputImports,
  HlmSelectImports,
  HlmSkeletonImports,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowDown,
  lucideArrowUp,
  lucideArrowUpDown,
  lucideChevronLeft,
  lucideChevronRight,
  lucideEllipsis,
  lucideListFilter,
  lucideSearch,
  lucideSlidersHorizontal,
  lucideX,
} from '@ng-icons/lucide';

export type SortDirection = 'asc' | 'desc';

export interface DataTableSort<K extends string = string> {
  /** Column id currently sorted. */
  readonly column: K;
  /** Sort direction. */
  readonly direction: SortDirection;
}

export type DataTableCellTone = 'neutral' | 'success' | 'warning' | 'danger' | 'primary';
export type DataTableCellKind = 'text' | 'number' | 'currency' | 'percent' | 'date' | 'badge';

export interface DataTableColumn<T, K extends string = string> {
  /** Unique column identifier (used for sorting, visibility, and tracking). */
  readonly id: K;
  /** Column header label. */
  readonly label: string;
  /** Extracts the raw display/sort value from a row. */
  readonly accessor: (row: T) => string | number | Date | null | undefined;
  /** Cell rendering format (defaults to `'text'`). */
  readonly kind?: DataTableCellKind;
  /** ISO currency code when `kind` is `'currency'` (defaults to `'USD'`). */
  readonly currency?: string;
  /** Decimals to show for a number, currency or percent. Without it, a currency shows its usual ones, such as cents. */
  readonly fractionDigits?: number;
  /** Colour of the status dot when `kind` is `'badge'`. */
  readonly badgeTone?: (row: T) => DataTableCellTone;
  /** Optional muted secondary line rendered under the main value (e.g. email under name). */
  readonly subtext?: (row: T) => string | null | undefined;
  /** Enables column header sorting (defaults to `false`). */
  readonly sortable?: boolean;
  /** Allows toggling visibility from the Columns menu (defaults to `true`). */
  readonly hideable?: boolean;
  /** Starts the column hidden until toggled on (defaults to `false`). */
  readonly hiddenByDefault?: boolean;
  /** Horizontal alignment (defaults to `'right'` for numeric kinds, `'left'` otherwise). */
  readonly align?: 'left' | 'right';
}

export interface DataTableFilterOption {
  /** Value matched against the filter accessor. */
  readonly value: string;
  /** Human-readable option label. */
  readonly label: string;
}

export interface DataTableFilter<T> {
  /** Unique filter id. */
  readonly id: string;
  /** Trigger button label (e.g. `'Status'`, `'Plan'`). */
  readonly label: string;
  /** Extracts the row value matched against selected options. */
  readonly accessor: (row: T) => string;
  /** Selectable options (none selected = all). */
  readonly options: readonly DataTableFilterOption[];
}

export interface DataTableBulkAction {
  /** Unique action id emitted when clicked. */
  readonly id: string;
  /** Button label shown in the selection toolbar. */
  readonly label: string;
  /** Visual emphasis. */
  readonly variant?: 'default' | 'outline' | 'destructive';
}

export interface DataTableBulkActionEvent<T> {
  /** Triggered action id. */
  readonly actionId: string;
  /** Selected rows that fit the current search and filters. */
  readonly rows: readonly T[];
}

export interface DataTableRowAction<T> {
  /** Unique action id emitted when clicked. */
  readonly id: string;
  /** Menu item label. */
  readonly label: string;
  /** Visual emphasis in the row actions menu. */
  readonly variant?: 'default' | 'destructive';
  /** Optional predicate to disable the item for a given row. */
  readonly disabled?: (row: T) => boolean;
}

export interface DataTableRowActionEvent<T> {
  /** Triggered action id. */
  readonly actionId: string;
  /** Row the action was invoked on. */
  readonly row: T;
}

/** A date without a time means that day where the reader is. `new Date` would read it as midnight in UTC. */
function parseDate(value: string | number): Date {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  return day ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])) : new Date(value);
}

/**
 * Block: Data Table (free)
 * Searchable, filterable, sortable table with column visibility, row selection,
 * row actions menu, pagination, and skeleton loading states. Bulk actions take the place of
 * the column headings while rows are selected, so the rows never jump.
 *
 * @example
 * <arc-data-table
 *   title="Customers"
 *   description="Active accounts and monthly recurring revenue."
 *   [rows]="customers()"
 *   [columns]="columns"
 *   [trackBy]="trackCustomer"
 *   [filters]="filters"
 *   [bulkActions]="bulkActions"
 *   [rowActions]="rowActions"
 *   (bulkAction)="onBulkAction($event)"
 *   (rowAction)="onRowAction($event)" />
 */
@Component({
  selector: 'arc-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgIcon,
    NgTemplateOutlet,
    HlmButtonImports,
    HlmCheckboxImports,
    HlmDropdownMenuImports,
    HlmInputImports,
    HlmSelectImports,
    HlmSkeletonImports,
  ],
  providers: [
    provideIcons({
      lucideSearch,
      lucideX,
      lucideListFilter,
      lucideSlidersHorizontal,
      lucideArrowUpDown,
      lucideArrowUp,
      lucideArrowDown,
      lucideEllipsis,
      lucideChevronLeft,
      lucideChevronRight,
    }),
  ],
  host: { class: '@container block min-w-0' },
  template: `
    <header class="mb-4 flex flex-wrap items-end justify-between gap-4">
      <div class="min-w-0">
        <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 class="text-title font-semibold">{{ title() }}</h2>
          <span class="text-sm text-muted-foreground tabular-nums">
            @if (hasActiveQuery()) {
              {{ filteredRows().length }} of {{ rows().length }}
            } @else {
              {{ rows().length }} total
            }
          </span>
        </div>
        @if (description()) {
          <p class="mt-1 text-sm text-muted-foreground">{{ description() }}</p>
        }
      </div>
      <ng-content select="[arcDataTableHeaderActions]" />
    </header>

    <div class="overflow-hidden rounded-lg shadow-panel border border-border bg-card text-card-foreground">
      <!-- Toolbar -->
      <div class="flex flex-wrap items-center gap-2 border-b border-border p-3">
        @if (searchPlaceholder()) {
          <div class="relative w-full @xl:w-64">
            <ng-icon
              name="lucideSearch"
              class="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 icon-muted-foreground"
              aria-hidden="true"
            />
            <input
              hlmInput
              type="search"
              class="ps-8 pe-8 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
              [placeholder]="searchPlaceholder()"
              [attr.aria-label]="searchPlaceholder()"
              [value]="search()"
              (input)="onSearchInput($event)"
            />
            @if (search()) {
              <button
                type="button"
                (click)="clearSearch()"
                aria-label="Clear search"
                class="cursor-pointer absolute end-1.5 top-1/2 grid size-6 pointer-coarse:end-0 pointer-coarse:size-11 -translate-y-1/2 place-items-center rounded-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring duration-(--duration-fast)"
              >
                <ng-icon name="lucideX" class="icon-3.5" aria-hidden="true" />
              </button>
            }
          </div>
        }

        @for (filter of filters(); track filter.id) {
          @let count = filterSelectedCount(filter.id);
          <button
            hlmBtn
            variant="outline"
            type="button"
            [hlmDropdownMenuTrigger]="filterMenu"
            [attr.aria-label]="
              'Filter by ' + filter.label + (count > 0 ? ', ' + count + ' selected' : '')
            "
          >
            <!-- The count takes the icon's place, so the toolbar keeps its layout. -->
            @if (count > 0) {
              <span class="min-w-4 text-center font-semibold text-primary tabular-nums">{{
                count
              }}</span>
            } @else {
              <ng-icon name="lucideListFilter" aria-hidden="true" />
            }
            <span>{{ filter.label }}</span>
          </button>
          <ng-template #filterMenu>
            <hlm-dropdown-menu class="w-48">
              <hlm-dropdown-menu-label>{{ filter.label }}</hlm-dropdown-menu-label>
              <hlm-dropdown-menu-separator />
              <hlm-dropdown-menu-group>
                @for (opt of filter.options; track opt.value) {
                  <button
                    hlmDropdownMenuCheckbox
                    type="button"
                    [checked]="isFilterOptionSelected(filter.id, opt.value)"
                    (triggered)="toggleFilterOption(filter.id, opt.value)"
                  >
                    <span>{{ opt.label }}</span>
                    <hlm-dropdown-menu-checkbox-indicator />
                  </button>
                }
              </hlm-dropdown-menu-group>
              @if (count > 0) {
                <hlm-dropdown-menu-separator />
                <button
                  hlmDropdownMenuItem
                  type="button"
                  class="justify-center text-muted-foreground"
                  (triggered)="clearFilter(filter.id)"
                >
                  Clear {{ filter.label }}
                </button>
              }
            </hlm-dropdown-menu>
          </ng-template>
        }

        @if (hasActiveQuery()) {
          <button hlmBtn variant="ghost" type="button" (click)="resetFilters()">
            Reset
            <ng-icon name="lucideX" aria-hidden="true" />
          </button>
        }

        @if (hideableColumns().length > 0) {
          <button
            hlmBtn
            variant="outline"
            type="button"
            class="@xl:ms-auto"
            align="end"
            [hlmDropdownMenuTrigger]="columnsMenu"
          >
            <ng-icon name="lucideSlidersHorizontal" aria-hidden="true" />
            <span>Columns</span>
          </button>
          <ng-template #columnsMenu>
            <hlm-dropdown-menu class="w-48">
              <hlm-dropdown-menu-label>Toggle columns</hlm-dropdown-menu-label>
              <hlm-dropdown-menu-separator />
              <hlm-dropdown-menu-group>
                @for (col of hideableColumns(); track col.id) {
                  @let visible = isColumnVisible(col.id);
                  <button
                    hlmDropdownMenuCheckbox
                    type="button"
                    [checked]="visible"
                    [disabled]="visible && visibleColumns().length <= 1"
                    (triggered)="toggleColumnVisibility(col.id)"
                  >
                    <span>{{ col.label }}</span>
                    <hlm-dropdown-menu-checkbox-indicator />
                  </button>
                }
              </hlm-dropdown-menu-group>
            </hlm-dropdown-menu>
          </ng-template>
        }
      </div>

      <div class="relative">
        <!-- Bulk actions cover the column headings, beside the select-all checkbox. -->
        @if (selecting()) {
          <div
            class="absolute inset-x-0 top-0.5 z-20 ms-11 flex h-11 items-center gap-2 overflow-x-auto bg-card pe-3 text-sm"
            role="region"
            aria-label="Bulk actions"
          >
            <span class="shrink-0 font-medium tabular-nums" aria-live="polite">
              {{ selectedRows().length }} selected
              @if (hiddenSelectedCount(); as hidden) {
                <span class="font-normal text-muted-foreground">({{ hidden }} more hidden by the search or filters)</span>
              }
            </span>
            <button hlmBtn variant="ghost" size="sm" type="button" (click)="clearSelection()">
              Clear
            </button>
            @for (action of bulkActions(); track action.id) {
              <button
                hlmBtn
                size="sm"
                type="button"
                class="hidden @xl:inline-flex"
                [variant]="action.variant ?? 'outline'"
                [disabled]="selectedRows().length === 0"
                (click)="emitBulkAction(action.id)"
              >
                {{ action.label }}
              </button>
            }
            <!-- On narrow screens the actions share one menu, so none is cut off. -->
            @if (bulkActions().length > 0) {
              <button
                hlmBtn
                variant="outline"
                size="sm"
                type="button"
                class="@xl:hidden"
                [disabled]="selectedRows().length === 0"
                [hlmDropdownMenuTrigger]="bulkMenu"
              >
                Actions
              </button>
              <ng-template #bulkMenu>
                <hlm-dropdown-menu class="w-56">
                  @for (action of bulkActions(); track action.id) {
                    <button
                      hlmDropdownMenuItem
                      type="button"
                      [variant]="action.variant === 'destructive' ? 'destructive' : 'default'"
                      (triggered)="emitBulkAction(action.id)"
                    >
                      {{ action.label }}
                    </button>
                  }
                </hlm-dropdown-menu>
              </ng-template>
            }
          </div>
        }

        <!-- Scrollable table -->
        <div class="relative overflow-x-auto">
          <table class="w-full caption-bottom text-sm" [attr.aria-label]="title()">
            <thead class="border-b border-border text-sm text-muted-foreground">
              <tr class="h-12">
                @if (showSelection()) {
                  <th
                    scope="col"
                    class="w-11 ps-4 text-start"
                    [class]="selecting() ? 'sticky start-0 z-10 bg-card' : ''"
                  >
                    <hlm-checkbox
                      aria-label="Select all rows on this page"
                      [checked]="allPageSelected()"
                      [indeterminate]="somePageSelected()"
                      [disabled]="loading() || pagedRows().length === 0"
                      (checkedChange)="toggleAllOnPage($event)"
                    />
                  </th>
                }

                @for (col of visibleColumns(); track col.id) {
                  @let rightAligned = isRightAligned(col);
                  <th
                    scope="col"
                    class="whitespace-nowrap px-4 font-medium"
                    [style.width]="columnWidths().get(col.id)"
                    [class.text-end]="rightAligned"
                    [class.text-start]="!rightAligned"
                    [attr.aria-sort]="col.sortable ? ariaSortFor(col.id) : null"
                  >
                    @if (col.sortable) {
                      <button
                        type="button"
                        (click)="toggleSort(col.id)"
                        [disabled]="selecting()"
                        class="cursor-pointer disabled:cursor-default group inline-flex items-center gap-1 rounded-sm align-middle outline-none transition-colors duration-(--duration-fast) hover:text-foreground pointer-coarse:min-h-11 focus-visible:ring-2 focus-visible:ring-ring"
                        [class.flex-row-reverse]="rightAligned"
                        [class.text-foreground]="sort()?.column === col.id"
                      >
                        <span>{{ col.label }}</span>
                        @if (sort()?.column === col.id && sort()?.direction === 'asc') {
                          <ng-icon
                            name="lucideArrowUp"
                            class="icon-4 icon-primary"
                            aria-hidden="true"
                          />
                        } @else if (sort()?.column === col.id && sort()?.direction === 'desc') {
                          <ng-icon
                            name="lucideArrowDown"
                            class="icon-4 icon-primary"
                            aria-hidden="true"
                          />
                        } @else {
                          <ng-icon
                            name="lucideArrowUpDown"
                            class="icon-4 opacity-0 transition-opacity duration-(--duration-fast) group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100"
                            aria-hidden="true"
                          />
                        }
                      </button>
                    } @else {
                      {{ col.label }}
                    }
                  </th>
                }

                @if (rowActions().length > 0) {
                  <th scope="col" class="w-12 px-4 text-end">
                    <span class="sr-only">Actions</span>
                  </th>
                }
              </tr>
            </thead>

            <tbody
              class="divide-y divide-border"
              [class]="
                hasSubtext()
                  ? '[--row:--spacing(14)]'
                  : '[--row:--spacing(10)] pointer-coarse:[--row:--spacing(11)]'
              "
              [attr.aria-busy]="loading() ? 'true' : null"
            >
              @if (loading()) {
                @for (sk of skeletonIndices(); track sk) {
                  <tr>
                    @if (showSelection()) {
                      <td class="h-(--row) px-4">
                        <hlm-skeleton class="size-4 rounded-sm" />
                      </td>
                    }
                    @for (col of visibleColumns(); track col.id; let ci = $index) {
                      <td class="h-(--row) px-4">
                        <hlm-skeleton
                          class="h-4"
                          [class]="skeletonWidthClass(col, ci)"
                          [class.ms-auto]="isRightAligned(col)"
                        />
                      </td>
                    }
                    @if (rowActions().length > 0) {
                      <td class="h-(--row) px-4">
                        <hlm-skeleton class="ms-auto size-7 rounded-md" />
                      </td>
                    }
                  </tr>
                }
              } @else {
                @for (row of pagedRows(); track trackBy()(row)) {
                  @let id = trackBy()(row);
                  @let selected = isSelected(id);
                  <tr
                    class="transition-colors duration-(--duration-fast)"
                    [class]="(selected ? 'bg-accent' : 'hover:bg-hover') + (clickableRows() ? ' cursor-pointer' : '')"
                    (click)="onRowClick(row)"
                  >
                    @if (showSelection()) {
                      <td class="ps-4" (click)="$event.stopPropagation()">
                        <hlm-checkbox
                          [aria-label]="'Select ' + rowName(row)"
                          [checked]="selected"
                          (checkedChange)="toggleRow(id)"
                        />
                      </td>
                    }

                    @for (col of visibleColumns(); track col.id) {
                      @let rightAligned = isRightAligned(col);
                      @let formatted = formatCell(col, row);
                      @let sub = col.subtext ? col.subtext(row) : null;
                      <td
                        class="h-(--row) whitespace-nowrap px-4 py-2"
                        [class.text-end]="rightAligned"
                        [class.tabular-nums]="isNumeric(col)"
                      >
                        <!-- The keyboard's way to open a row. The press goes on to the row itself. -->
                        @if (clickableRows() && $first) {
                          <button
                            type="button"
                            class="cursor-pointer rounded-sm text-start outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                          >
                            <ng-container [ngTemplateOutlet]="cell" />
                          </button>
                        } @else {
                          <ng-container [ngTemplateOutlet]="cell" />
                        }
                        <ng-template #cell>
                          @if (col.kind === 'badge') {
                            <span class="inline-flex items-center gap-2">
                              <span
                                class="size-2 rounded-full"
                                [class]="badgeDotClass(col, row)"
                                aria-hidden="true"
                              ></span>
                              {{ formatted }}
                            </span>
                          } @else {
                            <span class="block" [class.font-medium]="sub">{{ formatted }}</span>
                            @if (sub) {
                              <span class="block text-muted-foreground">{{ sub }}</span>
                            }
                          }
                        </ng-template>
                      </td>
                    }

                    @if (rowActions().length > 0) {
                      <td class="px-4 text-end" (click)="$event.stopPropagation()">
                        <button
                          hlmBtn
                          variant="ghost"
                          size="icon-sm"
                          type="button"
                          [attr.aria-label]="'Actions for ' + rowName(row)"
                          align="end"
                          [hlmDropdownMenuTrigger]="rowMenu"
                        >
                          <ng-icon name="lucideEllipsis" aria-hidden="true" />
                        </button>
                        <ng-template #rowMenu>
                          <hlm-dropdown-menu class="w-44">
                            @for (action of rowActions(); track action.id) {
                              <button
                                hlmDropdownMenuItem
                                type="button"
                                [variant]="action.variant ?? 'default'"
                                [disabled]="action.disabled ? action.disabled(row) : false"
                                (triggered)="rowAction.emit({ actionId: action.id, row })"
                              >
                                {{ action.label }}
                              </button>
                            }
                          </hlm-dropdown-menu>
                        </ng-template>
                      </td>
                    }
                  </tr>
                } @empty {
                  <tr>
                    <td
                      [attr.colspan]="totalColumnCount()"
                      class="px-4 py-8 text-center"
                      [style.height]="emptySpace()"
                    >
                      <div class="mx-auto flex max-w-sm flex-col items-center gap-2">
                        @if (rows().length === 0) {
                          <p class="text-sm font-semibold text-foreground">
                            {{ emptyTitle() }}
                          </p>
                          <p class="text-sm text-muted-foreground">
                            {{ emptyDescription() }}
                          </p>
                        } @else {
                          <p class="text-sm font-semibold text-foreground">No matches</p>
                          <p class="text-sm text-muted-foreground">
                            No records fit this search and these filters.
                          </p>
                          <button
                            hlmBtn
                            variant="outline"
                            size="sm"
                            type="button"
                            class="mt-2"
                            (click)="resetFilters()"
                          >
                            Clear filters
                          </button>
                        }
                      </div>
                    </td>
                  </tr>
                }

                <!-- Keeps the height of a full page on a shorter one. -->
                @if (pagedRows().length > 0 && emptySpace(); as space) {
                  <tr aria-hidden="true">
                    <td [attr.colspan]="totalColumnCount()" class="p-0" [style.height]="space"></td>
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Pagination footer -->
      <footer
        class="flex flex-col gap-3 border-t border-border px-4 py-3 text-sm text-muted-foreground @xl:flex-row @xl:items-center @xl:justify-between"
      >
        <p class="tabular-nums" aria-live="polite">
          @if (sortedRows().length === 0) {
            0 results
          } @else {
            Showing
            <span class="font-medium text-foreground">{{ rangeStart() }}–{{ rangeEnd() }}</span>
            of
            <span class="font-medium text-foreground">{{ sortedRows().length }}</span>
          }
        </p>

        <div class="flex flex-wrap items-center justify-between gap-3 @xl:justify-end @xl:gap-4">
          <div class="flex items-center gap-2">
            <span>Rows</span>
            <hlm-select
              class="w-18"
              [value]="pageSizeString()"
              (valueChange)="onPageSizeChange($event)"
            >
              <hlm-select-trigger size="sm" class="w-full" aria-label="Rows per page">
                <hlm-select-value />
              </hlm-select-trigger>
              <hlm-select-content *hlmSelectPortal>
                @for (size of pageSizeOptions(); track size) {
                  <hlm-select-item [value]="sizeToString(size)">{{ size }}</hlm-select-item>
                }
              </hlm-select-content>
            </hlm-select>
          </div>

          <div class="flex items-center gap-2">
            <span class="tabular-nums">
              Page
              <span class="font-medium text-foreground">{{ safePage() }}</span>
              of
              <span class="font-medium text-foreground">{{ totalPages() }}</span>
            </span>

            <div class="flex items-center gap-1">
              <button
                hlmBtn
                variant="outline"
                size="icon-sm"
                type="button"
                aria-label="Previous page"
                [disabled]="safePage() <= 1 || loading()"
                (click)="goToPage(safePage() - 1)"
              >
                <ng-icon name="lucideChevronLeft" class="rtl:rotate-180" aria-hidden="true" />
              </button>
              <button
                hlmBtn
                variant="outline"
                size="icon-sm"
                type="button"
                aria-label="Next page"
                [disabled]="safePage() >= totalPages() || loading()"
                (click)="goToPage(safePage() + 1)"
              >
                <ng-icon name="lucideChevronRight" class="rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  `,
})
export class ArcDataTable<T> {
  /** Section heading shown above the table card. */
  readonly title = input('Records');
  /** Optional sub-heading describing the dataset. */
  readonly description = input<string>();
  /** Dataset rows rendered in the table. */
  readonly rows = input.required<readonly T[]>();
  /** Column definitions controlling accessors, formatting, sorting, and visibility. */
  readonly columns = input.required<readonly DataTableColumn<T>[]>();
  /** Function returning a stable unique id for each row. */
  readonly trackBy = input.required<(row: T) => string>();
  /** Optional faceted filter dropdown definitions. */
  readonly filters = input<readonly DataTableFilter<T>[]>([]);
  /** Optional bulk actions shown when one or more rows are selected. */
  readonly bulkActions = input<readonly DataTableBulkAction[]>([]);
  /** Optional overflow actions rendered per row. */
  readonly rowActions = input<readonly DataTableRowAction<T>[]>([]);
  /** Enables row selection checkboxes (automatically enabled when `bulkActions` is non-empty). */
  readonly selectable = input(false);
  /** Rows open something: `rowClick` emits, and the first cell is a button for the keyboard. */
  readonly clickableRows = input(false);
  /** Search input placeholder; pass an empty string to hide the search box. */
  readonly searchPlaceholder = input('Search');
  /** Available page size choices in the pagination footer. */
  readonly pageSizeOptions = input<readonly number[]>([5, 10, 25, 50]);
  /** Displays skeleton placeholder rows when `true`. */
  readonly loading = input(false);
  /** Number of skeleton rows rendered while `loading` is `true`. */
  readonly skeletonRows = input(5);
  /** Heading shown in the empty state when `rows` is empty. */
  readonly emptyTitle = input('No records yet');
  /** Supporting message shown in the empty state when `rows` is empty. */
  readonly emptyDescription = input('Records will appear here once added.');
  /** Locale used for number, currency, percent, date, and text sorting. */
  readonly locale = input('en-US');

  /** Search query (two-way bindable). */
  readonly search = model('');
  /** Current sort column and direction (two-way bindable). */
  readonly sort = model<DataTableSort | null>(null);
  /** Current 1-based page index (two-way bindable). */
  readonly page = model(1);
  /** Number of rows shown per page (two-way bindable). */
  readonly pageSize = model(10);
  /** Selected row ids (two-way bindable). */
  readonly selectedIds = model<readonly string[]>([]);

  /** Emitted when a bulk action button is clicked, with the selected rows that fit the search and filters. */
  readonly bulkAction = output<DataTableBulkActionEvent<T>>();
  /** Emitted when a row overflow menu action is selected. */
  readonly rowAction = output<DataTableRowActionEvent<T>>();
  /** Emitted when a row is clicked or opened with the keyboard. Needs `clickableRows`. */
  readonly rowClick = output<T>();

  private readonly hiddenColumnIds = linkedSignal<readonly DataTableColumn<T>[], readonly string[]>(
    {
      source: this.columns,
      computation: (cols, previous) => {
        const validIds = new Set(cols.map((c) => c.id));
        if (!previous) {
          return cols.filter((c) => c.hiddenByDefault).map((c) => c.id);
        }
        return previous.value.filter((id) => validIds.has(id));
      },
    },
  );

  private readonly activeFilters = linkedSignal<
    readonly DataTableFilter<T>[],
    Readonly<Record<string, readonly string[]>>
  >({
    source: this.filters,
    computation: (filters, previous) => {
      if (!previous) return {};
      const valid = new Set(filters.map((f) => f.id));
      const next: Record<string, readonly string[]> = {};
      for (const [key, values] of Object.entries(previous.value)) {
        if (valid.has(key) && values.length > 0) {
          next[key] = values;
        }
      }
      return next;
    },
  });

  private readonly hiddenSet = computed(() => new Set(this.hiddenColumnIds()));
  protected readonly selectedSet = computed(() => new Set(this.selectedIds()));

  protected readonly hideableColumns = computed(() =>
    this.columns().filter((c) => c.hideable !== false),
  );

  protected readonly visibleColumns = computed(() => {
    const hidden = this.hiddenSet();
    const visible = this.columns().filter((c) => !hidden.has(c.id));
    return visible.length > 0 ? visible : this.columns().slice(0, 1);
  });

  protected readonly showSelection = computed(
    () => this.selectable() || this.bulkActions().length > 0,
  );

  protected readonly totalColumnCount = computed(
    () =>
      this.visibleColumns().length +
      (this.showSelection() ? 1 : 0) +
      (this.rowActions().length > 0 ? 1 : 0),
  );

  protected readonly hasActiveQuery = computed(() => {
    if (this.search().trim().length > 0) return true;
    return Object.values(this.activeFilters()).some((vals) => vals.length > 0);
  });

  protected readonly filteredRows = computed(() => {
    const query = this.search().trim().toLowerCase();
    const active = this.activeFilters();
    const filters = this.filters();
    const texts = query ? this.searchTexts() : [];

    return this.rows().filter((row, index) => {
      for (const filter of filters) {
        const picked = active[filter.id];
        if (picked && picked.length > 0 && !picked.includes(filter.accessor(row))) {
          return false;
        }
      }
      return !query || texts[index].some((text) => text.includes(query));
    });
  });

  /** What each row shows, in lower case. Worked out once, not with every key. */
  private readonly searchTexts = computed(() => {
    const cols = this.visibleColumns();
    return this.rows().map((row) =>
      cols.flatMap((col) => {
        const raw = col.accessor(row);
        const texts = raw === null || raw === undefined || raw === '' ? [] : [this.formatCell(col, row)];
        // People also type 1290 to find $1,290.
        if (typeof raw === 'number' && col.kind !== 'percent') texts.push(String(raw));
        const sub = col.subtext?.(row);
        if (sub) texts.push(sub);
        // Some locales put special spaces between a number and its unit.
        return texts.map((text) => text.toLowerCase().replace(/\s/g, ' '));
      }),
    );
  });

  protected readonly sortedRows = computed(() => {
    const s = this.sort();
    const rows = this.filteredRows();
    if (!s) return rows;

    const col = this.columns().find((c) => c.id === s.column);
    if (!col) return rows;

    const dir = s.direction === 'asc' ? 1 : -1;
    const loc = this.locale();

    return [...rows].sort((a, b) => {
      const av = col.accessor(a);
      const bv = col.accessor(b);
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (col.kind === 'date') {
        const at = av instanceof Date ? av.getTime() : parseDate(av).getTime();
        const bt = bv instanceof Date ? bv.getTime() : parseDate(bv).getTime();
        if (!Number.isNaN(at) && !Number.isNaN(bt)) return (at - bt) * dir;
      }
      if (av instanceof Date && bv instanceof Date) {
        return (av.getTime() - bv.getTime()) * dir;
      }
      if (typeof av === 'number' && typeof bv === 'number') {
        return (av - bv) * dir;
      }
      return String(av).localeCompare(String(bv), loc, { numeric: true }) * dir;
    });
  });

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.sortedRows().length / Math.max(1, this.pageSize()))),
  );

  protected readonly safePage = computed(() =>
    Math.min(Math.max(1, this.page()), this.totalPages()),
  );

  protected readonly pagedRows = computed(() => {
    const size = Math.max(1, this.pageSize());
    const start = (this.safePage() - 1) * size;
    return this.sortedRows().slice(start, start + size);
  });

  protected readonly rangeStart = computed(() => {
    if (this.sortedRows().length === 0) return 0;
    return (this.safePage() - 1) * Math.max(1, this.pageSize()) + 1;
  });

  protected readonly rangeEnd = computed(() =>
    Math.min(this.sortedRows().length, this.safePage() * Math.max(1, this.pageSize())),
  );

  /** Selected rows that fit the search and filters. Bulk actions never touch the hidden ones. */
  protected readonly selectedRows = computed(() => {
    const ids = this.selectedSet();
    if (ids.size === 0) return [] as readonly T[];
    const track = this.trackBy();
    return this.filteredRows().filter((r) => ids.has(track(r)));
  });

  protected readonly hiddenSelectedCount = computed(() => {
    const ids = this.selectedSet();
    if (ids.size === 0) return 0;
    const track = this.trackBy();
    return this.rows().filter((r) => ids.has(track(r))).length - this.selectedRows().length;
  });

  /** True while bulk actions cover the column headings. */
  protected readonly selecting = computed(
    () => this.showSelection() && this.selectedRows().length + this.hiddenSelectedCount() > 0,
  );

  protected readonly allPageSelected = computed(() => {
    const pageRows = this.pagedRows();
    if (pageRows.length === 0) return false;
    const ids = this.selectedSet();
    const track = this.trackBy();
    return pageRows.every((r) => ids.has(track(r)));
  });

  protected readonly somePageSelected = computed(() => {
    const pageRows = this.pagedRows();
    if (pageRows.length === 0) return false;
    const ids = this.selectedSet();
    const track = this.trackBy();
    const count = pageRows.filter((r) => ids.has(track(r))).length;
    return count > 0 && count < pageRows.length;
  });

  protected readonly skeletonIndices = computed(() =>
    Array.from({ length: Math.max(1, this.skeletonRows()) }, (_, i) => i),
  );

  protected readonly pageSizeString = computed(() => String(this.pageSize()));

  private readonly dateFmt = computed(
    () => new Intl.DateTimeFormat(this.locale(), { dateStyle: 'medium' }),
  );
  private readonly numberFormats = new Map<string, Intl.NumberFormat>();

  protected onSearchInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    this.search.set(inputEl.value);
    this.page.set(1);
  }

  protected clearSearch(): void {
    this.search.set('');
    this.page.set(1);
  }

  protected filterSelectedCount(filterId: string): number {
    return this.activeFilters()[filterId]?.length ?? 0;
  }

  protected isFilterOptionSelected(filterId: string, value: string): boolean {
    return this.activeFilters()[filterId]?.includes(value) ?? false;
  }

  protected toggleFilterOption(filterId: string, value: string): void {
    const current = this.activeFilters();
    const existing = current[filterId] ?? [];
    const nextVals = existing.includes(value)
      ? existing.filter((v) => v !== value)
      : [...existing, value];
    this.activeFilters.set({ ...current, [filterId]: nextVals });
    this.page.set(1);
  }

  protected clearFilter(filterId: string): void {
    const next = { ...this.activeFilters() };
    delete next[filterId];
    this.activeFilters.set(next);
    this.page.set(1);
  }

  protected resetFilters(): void {
    this.search.set('');
    this.activeFilters.set({});
    this.page.set(1);
  }

  protected isColumnVisible(columnId: string): boolean {
    return !this.hiddenSet().has(columnId);
  }

  protected toggleColumnVisibility(columnId: string): void {
    const hidden = this.hiddenSet();
    if (hidden.has(columnId)) {
      this.hiddenColumnIds.set([...hidden].filter((id) => id !== columnId));
      return;
    }
    if (this.visibleColumns().length <= 1) return;
    this.hiddenColumnIds.set([...hidden, columnId]);
  }

  protected toggleSort(columnId: string): void {
    const current = this.sort();
    if (!current || current.column !== columnId) {
      this.sort.set({ column: columnId, direction: 'asc' });
    } else if (current.direction === 'asc') {
      this.sort.set({ column: columnId, direction: 'desc' });
    } else {
      this.sort.set(null);
    }
    this.page.set(1);
  }

  protected ariaSortFor(columnId: string): 'ascending' | 'descending' | 'none' {
    const s = this.sort();
    if (!s || s.column !== columnId) return 'none';
    return s.direction === 'asc' ? 'ascending' : 'descending';
  }

  protected isSelected(id: string): boolean {
    return this.selectedSet().has(id);
  }

  protected toggleRow(id: string): void {
    const next = new Set(this.selectedIds());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.selectedIds.set([...next]);
  }

  protected toggleAllOnPage(checked: boolean): void {
    const next = new Set(this.selectedIds());
    const track = this.trackBy();
    for (const row of this.pagedRows()) {
      if (checked) {
        next.add(track(row));
      } else {
        next.delete(track(row));
      }
    }
    this.selectedIds.set([...next]);
  }

  protected clearSelection(): void {
    this.selectedIds.set([]);
  }

  protected emitBulkAction(actionId: string): void {
    const rows = this.selectedRows();
    if (rows.length === 0) return;
    this.bulkAction.emit({ actionId, rows });
  }

  protected goToPage(target: number): void {
    const clamped = Math.min(Math.max(1, target), this.totalPages());
    this.page.set(clamped);
  }

  protected onPageSizeChange(value: string | string[] | null | undefined): void {
    if (typeof value !== 'string') return;
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    this.pageSize.set(parsed);
    this.page.set(1);
  }

  protected sizeToString(size: number): string {
    return String(size);
  }

  protected onRowClick(row: T): void {
    if (this.clickableRows()) this.rowClick.emit(row);
  }

  protected isNumeric(col: DataTableColumn<T>): boolean {
    return col.kind === 'number' || col.kind === 'currency' || col.kind === 'percent';
  }

  protected isRightAligned(col: DataTableColumn<T>): boolean {
    return col.align ? col.align === 'right' : this.isNumeric(col);
  }

  protected formatCell(col: DataTableColumn<T>, row: T): string {
    const val = col.accessor(row);
    if (val === null || val === undefined || val === '') return '—';
    switch (col.kind) {
      case 'currency':
      case 'percent':
      case 'number': {
        const num = typeof val === 'number' ? val : Number(val);
        return Number.isFinite(num) ? this.numberFormat(col).format(num) : String(val);
      }
      case 'date': {
        const date = val instanceof Date ? val : parseDate(val);
        return Number.isNaN(date.getTime()) ? String(val) : this.dateFmt().format(date);
      }
      default:
        return String(val);
    }
  }

  private numberFormat(col: DataTableColumn<T>): Intl.NumberFormat {
    const locale = this.locale();
    const key = [locale, col.kind, col.currency, col.fractionDigits].join();
    let format = this.numberFormats.get(key);
    if (!format) {
      const digits = col.fractionDigits;
      format = new Intl.NumberFormat(locale, {
        ...(col.kind === 'currency' ? { style: 'currency', currency: col.currency ?? 'USD' } : {}),
        ...(col.kind === 'percent' ? { style: 'percent', maximumFractionDigits: 1 } : {}),
        ...(digits === undefined ? {} : { minimumFractionDigits: digits, maximumFractionDigits: digits }),
      });
      this.numberFormats.set(key, format);
    }
    return format;
  }

  protected readonly hasSubtext = computed(() => this.visibleColumns().some((c) => c.subtext));

  /** Height left over when fewer rows are shown than a full page holds. Dropped while searching or filtering. */
  protected readonly emptySpace = computed(() => {
    if (this.hasActiveQuery()) return null;
    const missing = Math.min(this.pageSize(), this.rows().length) - this.pagedRows().length;
    return missing > 0 ? `calc(${missing} * (var(--row) + 1px) - 1px)` : null;
  });

  /**
   * Column widths taken from all rows, not just the visible ones, so columns stay put
   * when sorting, filtering or changing page.
   */
  protected readonly columnWidths = computed(() => {
    const widths = new Map<string, string>();
    for (const col of this.columns()) {
      let longest = 0;
      for (const row of this.rows()) {
        longest = Math.max(
          longest,
          this.formatCell(col, row).length,
          col.subtext?.(row)?.length ?? 0,
        );
      }
      const cell = `${longest}ch${col.kind === 'badge' ? ' + 1rem' : ''}`;
      const heading = `${col.label.length}ch${col.sortable ? ' + 1.25rem' : ''}`;
      widths.set(col.id, `calc(max(${cell}, ${heading}) + 2rem)`);
    }
    return widths;
  });

  /** First column's text, used to name a row's controls for screen readers. */
  protected rowName(row: T): string {
    const first = this.visibleColumns()[0] ?? this.columns()[0];
    return first ? this.formatCell(first, row) : this.trackBy()(row);
  }

  protected badgeDotClass(col: DataTableColumn<T>, row: T): string {
    const tone: DataTableCellTone = col.badgeTone ? col.badgeTone(row) : 'neutral';
    switch (tone) {
      case 'success':
        return 'bg-success';
      case 'warning':
        return 'bg-warning';
      case 'danger':
        return 'bg-danger';
      case 'primary':
        return 'bg-primary';
      default:
        return 'bg-input';
    }
  }

  protected skeletonWidthClass(col: DataTableColumn<T>, colIndex: number): string {
    if (col.kind === 'badge') return 'w-16';
    if (this.isNumeric(col)) return 'w-16';
    if (colIndex === 0) return 'w-36';
    return 'w-24';
  }
}
