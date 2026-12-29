import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, model, output, signal } from '@angular/core';
import {
  HlmButtonImports,
  HlmCardImports,
  HlmCheckboxImports,
  HlmDropdownMenuImports,
  HlmInputGroupImports,
  HlmSelectImports,
  HlmSkeletonImports,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowDown, lucideArrowUp, lucideArrowUpDown, lucideChevronLeft, lucideChevronRight, lucideEllipsis, lucideSearch } from '@ng-icons/lucide';

export interface DataTableSort {
  readonly column: string;
  readonly direction: 'asc' | 'desc';
}
export interface DataTableColumn<T> {
  readonly id: string;
  readonly label: string;
  readonly accessor: (row: T) => string | number | Date | null | undefined;
  readonly kind?: 'text' | 'number' | 'currency' | 'percent' | 'date' | 'badge';
  readonly currency?: string;
  readonly fractionDigits?: number;
  readonly badgeTone?: (row: T) => 'neutral' | 'success' | 'warning' | 'danger' | 'primary';
  readonly subtext?: (row: T) => string | null | undefined;
  readonly sortable?: boolean;
  readonly hideable?: boolean;
  readonly hiddenByDefault?: boolean;
  readonly align?: 'left' | 'right';
}
export interface DataTableFilter<T> {
  readonly id: string;
  readonly label: string;
  readonly accessor: (row: T) => string;
  readonly options: readonly { readonly value: string; readonly label: string }[];
}
export interface DataTableBulkAction {
  readonly id: string;
  readonly label: string;
  readonly variant?: 'default' | 'outline' | 'destructive';
}
export interface DataTableBulkActionEvent<T> {
  readonly actionId: string;
  readonly rows: readonly T[];
}
export interface DataTableRowAction<T> {
  readonly id: string;
  readonly label: string;
  readonly variant?: 'default' | 'destructive';
  readonly disabled?: (row: T) => boolean;
}
export interface DataTableRowActionEvent<T> {
  readonly actionId: string;
  readonly row: T;
}

interface DemoCustomer {
  readonly id: string;
  readonly company: string;
  readonly email: string;
  readonly status: 'Active' | 'Trial' | 'Past due' | 'Churned';
  readonly plan: 'Starter' | 'Pro' | 'Enterprise';
  readonly mrr: number;
  readonly seats: number;
}

const DEMO_ROWS: readonly DemoCustomer[] = [
  { id: 'r-5', company: 'Cobalt Analytics', email: 'team@cobaltanalytics.ai', status: 'Active', plan: 'Enterprise', mrr: 6200, seats: 95 },
  { id: 'r-1', company: 'Northstar Labs', email: 'billing@northstarlabs.io', status: 'Active', plan: 'Enterprise', mrr: 4800, seats: 64 },
  { id: 'r-2', company: 'Helios Freight', email: 'ops@heliosfreight.com', status: 'Active', plan: 'Pro', mrr: 1290, seats: 22 },
  { id: 'r-4', company: 'Paperplane Studio', email: 'hello@paperplane.design', status: 'Past due', plan: 'Starter', mrr: 290, seats: 5 },
  { id: 'r-3', company: 'Verdant Bio', email: 'finance@verdantbio.co', status: 'Trial', plan: 'Pro', mrr: 0, seats: 8 },
  { id: 'r-6', company: 'Kitefin Pay', email: 'accounts@kitefin.io', status: 'Churned', plan: 'Pro', mrr: 0, seats: 14 },
];
const DEMO_TONES = { Active: 'success', Trial: 'neutral', 'Past due': 'warning', Churned: 'danger' } as const;
const DEMO_COLUMNS: readonly DataTableColumn<DemoCustomer>[] = [
  { id: 'company', label: 'Customer', accessor: (row) => row.company, subtext: (row) => row.email, sortable: true },
  { id: 'status', label: 'Status', accessor: (row) => row.status, kind: 'badge', badgeTone: (row) => DEMO_TONES[row.status] },
  { id: 'plan', label: 'Plan', accessor: (row) => row.plan },
  { id: 'mrr', label: 'MRR', accessor: (row) => row.mrr, kind: 'currency', fractionDigits: 0, sortable: true },
  { id: 'seats', label: 'Seats', accessor: (row) => row.seats, kind: 'number' },
];
const DEMO_FILTERS: readonly DataTableFilter<DemoCustomer>[] = [
  {
    id: 'status',
    label: 'Status',
    accessor: (row) => row.status,
    options: ['Active', 'Trial', 'Past due', 'Churned'].map((value) => ({ value, label: value })),
  },
];
const DEMO_ACTIONS: readonly DataTableBulkAction[] = [{ id: 'remove', label: 'Remove customers', variant: 'destructive' }];

const NUMERIC = new Set(['number', 'currency', 'percent']);
const DOTS = { neutral: 'bg-input', primary: 'bg-primary', success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger' };

/**
 * Independently authored demo-only preview for the `data-table` docs page and templates.
 * Isolated from the private Pro `ArcDataTable` implementation.
 */
@Component({
  selector: 'app-demo-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HlmButtonImports,
    HlmCardImports,
    HlmCheckboxImports,
    HlmDropdownMenuImports,
    HlmInputGroupImports,
    HlmSelectImports,
    HlmSkeletonImports,
    NgIcon,
  ],
  providers: [
    provideIcons({ lucideArrowDown, lucideArrowUp, lucideArrowUpDown, lucideChevronLeft, lucideChevronRight, lucideEllipsis, lucideSearch }),
  ],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard class="overflow-hidden" [size]="compact() ? 'sm' : 'default'">
      <div hlmCardHeader>
        <h2 hlmCardTitle class="text-sm font-semibold">{{ title() }}</h2>
        @if (description()) {
          <p hlmCardDescription>{{ description() }}</p>
        }
      </div>

      <div hlmCardContent class="flex flex-col gap-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <hlm-input-group class="w-full sm:max-w-xs">
            <input
              hlmInputGroupInput
              type="search"
              [attr.aria-label]="searchPlaceholder()"
              [placeholder]="searchPlaceholder()"
              [value]="search()"
              (input)="lookFor($event)"
            />
            <hlm-input-group-addon><ng-icon name="lucideSearch" aria-hidden="true" /></hlm-input-group-addon>
          </hlm-input-group>

          @if (filters().length === 1) {
            @let only = filters()[0];
            <div class="flex flex-wrap items-center gap-1" role="group" [attr.aria-label]="'Filter by ' + only.label">
              @for (choice of [{ value: '', label: 'All' }].concat(only.options); track choice.value) {
                <button
                  type="button"
                  class="cursor-pointer rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors duration-(--duration-fast) outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                  [class]="chosen(only.id) === choice.value ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:bg-hover'"
                  [attr.aria-pressed]="chosen(only.id) === choice.value"
                  (click)="narrow(only.id, choice.value)"
                >
                  {{ choice.label }}
                </button>
              }
            </div>
          } @else if (filters().length) {
            <div class="flex flex-wrap gap-2">
              @for (filter of filters(); track filter.id) {
                <hlm-select [value]="chosen(filter.id)" [itemToString]="nameOf(filter)" (valueChange)="narrow(filter.id, $event ?? '')">
                  <hlm-select-trigger size="sm" class="w-40" [aria-label]="'Filter by ' + filter.label"><hlm-select-value /></hlm-select-trigger>
                  <hlm-select-content *hlmSelectPortal>
                    <hlm-select-group>
                      <hlm-select-item value="">{{ filter.label }}: all</hlm-select-item>
                      @for (option of filter.options; track option.value) {
                        <hlm-select-item [value]="option.value">{{ option.label }}</hlm-select-item>
                      }
                    </hlm-select-group>
                  </hlm-select-content>
                </hlm-select>
              }
            </div>
          }
        </div>

        <!-- Keeps the height of a full page, so nothing below moves while filtering. -->
        <div class="flex flex-col" [style.min-height.rem]="room()">
          @if (loading()) {
            <div class="divide-y divide-border rounded-lg border border-border" role="status" aria-busy="true" aria-label="Loading the table">
              @for (line of ghosts(); track line) {
                <div class="flex items-center gap-6 px-3" [class]="tall() ? 'h-15' : 'h-10'">
                  <hlm-skeleton class="h-4 flex-1" />
                  <hlm-skeleton class="h-4 w-20" />
                  <hlm-skeleton class="hidden h-4 w-16 sm:block" />
                </div>
              }
            </div>
          } @else if (!found().length) {
            <div class="grid flex-1 place-content-center justify-items-center rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm">
              @if (data().length) {
                <p class="font-medium">No matching {{ title().toLowerCase() }}</p>
                <p class="mt-1 text-muted-foreground">Try another word or fewer filters.</p>
                <button hlmBtn type="button" variant="outline" size="sm" class="mt-4" (click)="startOver()">Reset filters</button>
              } @else {
                <p class="font-medium">{{ emptyTitle() }}</p>
                <p class="mt-1 max-w-[48ch] text-muted-foreground">{{ emptyDescription() }}</p>
              }
            </div>
          } @else {
            <div class="relative overflow-x-auto rounded-lg border border-border">
              <table class="w-full border-collapse text-start text-sm" [class]="compact() ? 'min-w-130' : 'min-w-160'">
                <thead class="border-b border-border text-muted-foreground">
                  <tr>
                    @if (picks()) {
                      <th class="w-10 px-3 py-2.5 text-start">
                        <hlm-checkbox [checked]="everyPicked()" aria-label="Select every row on this page" (checkedChange)="pickPage($event)" />
                      </th>
                    }
                    @for (column of shown(); track column.id) {
                      <th
                        scope="col"
                        class="px-3 py-2.5 font-medium whitespace-nowrap"
                        [class]="toEnd(column) ? 'text-end' : 'text-start'"
                        [attr.aria-sort]="sort()?.column === column.id ? (sort()?.direction === 'asc' ? 'ascending' : 'descending') : null"
                      >
                        @if (column.sortable) {
                          <button
                            type="button"
                            class="inline-flex cursor-pointer items-center gap-1 rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                            [class.text-foreground]="sort()?.column === column.id"
                            (click)="orderBy(column.id)"
                          >
                            {{ column.label }}
                            <ng-icon
                              [name]="sort()?.column !== column.id ? 'lucideArrowUpDown' : sort()?.direction === 'asc' ? 'lucideArrowUp' : 'lucideArrowDown'"
                              class="icon-3.5"
                              aria-hidden="true"
                            />
                          </button>
                        } @else {
                          {{ column.label }}
                        }
                      </th>
                    }
                    @if (rowActions().length) {
                      <th class="w-12"><span class="sr-only">Actions</span></th>
                    }
                  </tr>
                </thead>
                <tbody class="divide-y divide-border">
                  @for (row of visible(); track trackBy()(row)) {
                    @let key = trackBy()(row);
                    <tr class="transition-colors duration-(--duration-fast) hover:bg-hover" [class.bg-muted]="marked().has(key)">
                      @if (picks()) {
                        <td class="px-3 py-2.5">
                          <hlm-checkbox [checked]="marked().has(key)" [aria-label]="'Select ' + text(row, shown()[0] ?? columns()[0])" (checkedChange)="pick(key, $event)" />
                        </td>
                      }
                      @for (column of shown(); track column.id; let first = $first) {
                        <td class="px-3 py-2.5 whitespace-nowrap" [class]="toEnd(column) ? 'text-end tabular-nums' : ''">
                          @if (column.kind === 'badge') {
                            <span class="inline-flex items-center gap-2">
                              <span class="size-2 rounded-full" [class]="dot(row, column)" aria-hidden="true"></span>
                              {{ text(row, column) }}
                            </span>
                          } @else {
                            <span [class.font-medium]="first">{{ text(row, column) }}</span>
                          }
                          @if (!compact() && column.subtext?.(row); as extra) {
                            <span class="block text-muted-foreground">{{ extra }}</span>
                          }
                        </td>
                      }
                      @if (rowActions().length) {
                        <td class="px-2 text-end">
                          <button hlmBtn type="button" variant="ghost" size="icon-sm" align="end" [attr.aria-label]="'Actions for ' + text(row, shown()[0] ?? columns()[0])" [hlmDropdownMenuTrigger]="menu">
                            <ng-icon name="lucideEllipsis" aria-hidden="true" />
                          </button>
                          <ng-template #menu>
                            <hlm-dropdown-menu class="w-48">
                              @for (action of rowActions(); track action.id) {
                                <button
                                  hlmDropdownMenuItem
                                  type="button"
                                  [variant]="action.variant ?? 'default'"
                                  [disabled]="action.disabled?.(row) ?? false"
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
                  }
                </tbody>
              </table>
            </div>
          }
        </div>

        <!-- The summary becomes the bulk actions while rows are selected. -->
        <div class="flex min-h-8 flex-wrap items-center gap-2 text-sm pointer-coarse:min-h-11">
          @if (marked().size) {
            <span class="me-2 font-medium" aria-live="polite">{{ marked().size }} selected</span>
            @for (action of bulkActions(); track action.id) {
              <button hlmBtn type="button" [variant]="action.variant ?? 'outline'" size="sm" (click)="runBulk(action.id)">{{ action.label }}</button>
            }
            <button hlmBtn type="button" variant="ghost" size="sm" (click)="marked.set(none)">Clear</button>
          } @else {
            <p class="text-muted-foreground">Showing {{ visible().length }} of {{ found().length }}</p>
          }
          @if (pages() > 1) {
            <div class="ms-auto flex items-center gap-1">
              <button hlmBtn type="button" variant="outline" size="icon-sm" aria-label="Previous page" [disabled]="at() === 1" (click)="page.set(at() - 1)">
                <ng-icon name="lucideChevronLeft" class="rtl:rotate-180" aria-hidden="true" />
              </button>
              <span class="px-2 text-muted-foreground tabular-nums">Page {{ at() }} of {{ pages() }}</span>
              <button hlmBtn type="button" variant="outline" size="icon-sm" aria-label="Next page" [disabled]="at() === pages()" (click)="page.set(at() + 1)">
                <ng-icon name="lucideChevronRight" class="rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class DemoDataTable<T = unknown> {
  /** Card heading. */
  readonly title = input('Customers');
  /** Supporting text under the heading. */
  readonly description = input<string>();
  /** Rows to show. Sample customers when omitted. */
  readonly rows = input<readonly T[]>();
  /** Columns and how to read and format them. */
  readonly columns = input<readonly DataTableColumn<T>[]>(DEMO_COLUMNS as readonly DataTableColumn<never>[] as readonly DataTableColumn<T>[]);
  /** Stable id of a row. */
  readonly trackBy = input<(row: T) => string>((row) => (row as { id: string }).id);
  /** Filters above the table. */
  readonly filters = input<readonly DataTableFilter<T>[]>([]);
  /** Actions for the selected rows. */
  readonly bulkActions = input<readonly DataTableBulkAction[]>([]);
  /** Actions in the menu of each row. */
  readonly rowActions = input<readonly DataTableRowAction<T>[]>([]);
  /** Shows checkboxes without bulk actions. */
  readonly selectable = input(false);
  /** Placeholder and name of the search field. */
  readonly searchPlaceholder = input('Search');
  /** Placeholder rows instead of data. */
  readonly loading = input(false);
  /** Placeholder rows to draw. */
  readonly skeletonRows = input(5);
  /** Heading when there are no rows at all. */
  readonly emptyTitle = input('No records yet');
  /** What to do when there are no rows at all. */
  readonly emptyDescription = input('Records will appear here once added.');
  /** One line per row and less space around the table. */
  readonly compact = input(false);
  /** Words to look for. */
  readonly search = model('');
  /** Sorted column. */
  readonly sort = model<DataTableSort | null>(null);
  /** Current page, starting at 1. */
  readonly page = model(1);
  /** Rows on a page. */
  readonly pageSize = model(10);

  /** Emits the chosen bulk action with its rows. */
  readonly bulkAction = output<DataTableBulkActionEvent<T>>();
  /** Emits the chosen row action. */
  readonly rowAction = output<DataTableRowActionEvent<T>>();

  protected readonly none: ReadonlySet<string> = new Set();
  protected readonly marked = signal(this.none);
  private readonly choices = signal<Readonly<Record<string, string>>>({});

  protected readonly data = linkedSignal<readonly T[]>(() => this.rows() ?? (DEMO_ROWS as readonly unknown[] as readonly T[]));
  protected readonly shown = computed(() => this.columns().filter((column) => !column.hiddenByDefault));
  protected readonly picks = computed(() => this.selectable() || this.bulkActions().length > 0);
  protected readonly tall = computed(() => !this.compact() && this.columns().some((column) => column.subtext));
  protected readonly ghosts = computed(() => Array.from({ length: this.skeletonRows() }, (_, i) => i));

  protected readonly found = computed(() => {
    const words = this.search().trim().toLowerCase();
    const picked = this.choices();
    const rows = this.data().filter(
      (row) =>
        this.filters().every((filter) => !picked[filter.id] || filter.accessor(row) === picked[filter.id]) &&
        (!words || this.columns().some((column) => `${column.accessor(row)} ${column.subtext?.(row) ?? ''}`.toLowerCase().includes(words))),
    );
    const sort = this.sort();
    const column = this.columns().find((option) => option.id === sort?.column);
    if (!sort || !column) return rows;
    const way = sort.direction === 'asc' ? 1 : -1;
    return rows.sort((a, b) => {
      const [x, y] = [column.accessor(a) ?? '', column.accessor(b) ?? ''];
      return way * (typeof x === 'string' ? x.localeCompare(String(y)) : Number(x) - Number(y));
    });
  });
  protected readonly pages = computed(() => Math.max(1, Math.ceil(this.found().length / this.pageSize())));
  protected readonly at = computed(() => Math.min(this.page(), this.pages()));
  protected readonly visible = computed(() => this.found().slice((this.at() - 1) * this.pageSize(), this.at() * this.pageSize()));
  protected readonly everyPicked = computed(() => this.visible().every((row) => this.marked().has(this.trackBy()(row))));
  protected readonly room = computed(() => {
    const lines = this.loading() ? this.skeletonRows() : Math.min(this.pageSize(), Math.max(3, this.data().length));
    return lines * (this.tall() ? 3.8125 : 2.5625) + (this.loading() ? 0 : 2.6875);
  });

  protected toEnd(column: DataTableColumn<T>): boolean {
    return column.align ? column.align === 'right' : NUMERIC.has(column.kind ?? '');
  }

  protected dot(row: T, column: DataTableColumn<T>): string {
    return DOTS[column.badgeTone?.(row) ?? 'neutral'];
  }

  protected text(row: T, column: DataTableColumn<T>): string {
    const value = column.accessor(row);
    if (value === null || value === undefined || value === '') return 'None';
    if (value instanceof Date) return value.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    if (typeof value === 'string') return value;
    const digits = { minimumFractionDigits: column.fractionDigits, maximumFractionDigits: column.fractionDigits };
    if (column.kind === 'percent') return value.toLocaleString('en-US', { style: 'percent', maximumFractionDigits: column.fractionDigits ?? 1 });
    if (column.kind === 'currency') return value.toLocaleString('en-US', { style: 'currency', currency: column.currency ?? 'USD', ...digits });
    return value.toLocaleString('en-US', digits);
  }

  protected chosen(filter: string): string {
    return this.choices()[filter] ?? '';
  }

  protected nameOf(filter: DataTableFilter<T>): (value: string) => string {
    return (value) => filter.options.find((option) => option.value === value)?.label ?? `${filter.label}: all`;
  }

  protected narrow(filter: string, value: string): void {
    this.choices.update((all) => ({ ...all, [filter]: value }));
    this.page.set(1);
  }

  protected lookFor(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  protected orderBy(column: string): void {
    const now = this.sort();
    this.sort.set({ column, direction: now?.column === column && now.direction === 'desc' ? 'asc' : 'desc' });
  }

  protected pick(key: string, on: boolean): void {
    const next = new Set(this.marked());
    if (on) next.add(key);
    else next.delete(key);
    this.marked.set(next);
  }

  protected pickPage(on: boolean): void {
    for (const row of this.visible()) this.pick(this.trackBy()(row), on);
  }

  protected startOver(): void {
    this.search.set('');
    this.choices.set({});
  }

  protected runBulk(actionId: string): void {
    const picked = this.marked();
    this.bulkAction.emit({ actionId, rows: this.data().filter((row) => picked.has(this.trackBy()(row))) });
    this.marked.set(this.none);
  }
}

/** The table with sample customers, as the first preview and the homepage show it. */
@Component({
  selector: 'app-demo-customers-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoDataTable],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-data-table searchPlaceholder="Search customers" [rows]="rows()" [filters]="filters" [bulkActions]="actions" [compact]="compact()" (bulkAction)="remove($event)" />
  `,
})
export class DemoCustomersTable {
  /** One line per customer. */
  readonly compact = input(false);

  protected readonly rows = signal(DEMO_ROWS);
  protected readonly filters = DEMO_FILTERS as readonly DataTableFilter<never>[] as readonly DataTableFilter<DemoCustomer>[];
  protected readonly actions = DEMO_ACTIONS;

  protected remove({ rows }: DataTableBulkActionEvent<DemoCustomer>): void {
    this.rows.update((all) => all.filter((row) => !rows.includes(row)));
  }
}
