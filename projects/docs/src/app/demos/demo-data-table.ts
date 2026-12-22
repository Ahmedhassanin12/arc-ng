import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  HlmButtonImports,
  HlmCardImports,
  HlmCheckboxImports,
  HlmInputImports,
  HlmSkeletonImports,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowUpDown, lucideSearch } from '@ng-icons/lucide';

type DemoStatus = 'Active' | 'Trial' | 'Past due' | 'Churned';

interface DemoCustomerRow {
  readonly id: string;
  readonly company: string;
  readonly email: string;
  readonly status: DemoStatus;
  readonly plan: 'Starter' | 'Pro' | 'Enterprise';
  readonly mrr: number;
  readonly seats: number;
}

const DEMO_ROWS: readonly DemoCustomerRow[] = [
  {
    id: 'r-1',
    company: 'Northstar Labs',
    email: 'billing@northstarlabs.io',
    status: 'Active',
    plan: 'Enterprise',
    mrr: 4800,
    seats: 64,
  },
  {
    id: 'r-2',
    company: 'Helios Freight',
    email: 'ops@heliosfreight.com',
    status: 'Active',
    plan: 'Pro',
    mrr: 1290,
    seats: 22,
  },
  {
    id: 'r-3',
    company: 'Verdant Bio',
    email: 'finance@verdantbio.co',
    status: 'Trial',
    plan: 'Pro',
    mrr: 0,
    seats: 8,
  },
  {
    id: 'r-4',
    company: 'Paperplane Studio',
    email: 'hello@paperplane.design',
    status: 'Past due',
    plan: 'Starter',
    mrr: 290,
    seats: 5,
  },
  {
    id: 'r-5',
    company: 'Cobalt Analytics',
    email: 'team@cobaltanalytics.ai',
    status: 'Active',
    plan: 'Enterprise',
    mrr: 6200,
    seats: 95,
  },
  {
    id: 'r-6',
    company: 'Kitefin Pay',
    email: 'accounts@kitefin.io',
    status: 'Churned',
    plan: 'Pro',
    mrr: 0,
    seats: 14,
  },
];

/**
 * Independently authored demo-only interactive preview for the `data-table` docs page.
 * Isolated from the private Pro `ArcDataTable` implementation.
 */
@Component({
  selector: 'app-demo-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    HlmCardImports,
    HlmButtonImports,
    HlmCheckboxImports,
    HlmInputImports,
    HlmSkeletonImports,
    NgIcon,
  ],
  providers: [provideIcons({ lucideSearch, lucideArrowUpDown })],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard class="overflow-hidden">
      <div hlmCardHeader class="gap-3 sm:flex sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 hlmCardTitle>Customers</h2>
          <p hlmCardDescription>
            Subscription accounts, billing status, and monthly recurring revenue.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button
            hlmBtn
            type="button"
            variant="outline"
            size="xs"
            (click)="loading.set(!loading())"
          >
            {{ loading() ? 'Show rows' : 'Loading state' }}
          </button>
          @if (rows().length < initialCount) {
            <button hlmBtn type="button" variant="secondary" size="xs" (click)="restoreDemoRows()">
              Restore demo
            </button>
          }
        </div>
      </div>

      <div hlmCardContent class="flex flex-col gap-4">
        <!-- Toolbar -->
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="relative flex-1 sm:max-w-xs">
            <ng-icon
              name="lucideSearch"
              class="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <label for="demo-dt-search" class="sr-only">Search customers</label>
            <input
              id="demo-dt-search"
              hlmInput
              type="text"
              placeholder="Search customers"
              class="w-full ps-8"
              [value]="query()"
              (input)="onQueryInput($event)"
            />
          </div>

          <div
            class="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter by status"
          >
            @for (st of statusChoices; track st) {
              <button
                type="button"
                (click)="statusFilter.set(st)"
                class="rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                [class]="
                  statusFilter() === st
                    ? 'bg-accent text-accent-foreground'
                    : 'text-muted-foreground hover:bg-muted'
                "
                [attr.aria-pressed]="statusFilter() === st"
              >
                {{ st }}
              </button>
            }
          </div>
        </div>

        <!-- Table / Skeleton / Empty, at a fixed height so nothing below moves -->
        <div class="min-h-102">
          @if (loading()) {
            <div class="grid gap-2.5 py-2" aria-busy="true" aria-label="Loading preview table">
              @for (idx of [1, 2, 3, 4]; track idx) {
                <div class="flex items-center gap-3">
                  <hlm-skeleton class="size-4 rounded" />
                  <hlm-skeleton class="h-4 flex-1" />
                  <hlm-skeleton class="h-5 w-20" />
                  <hlm-skeleton class="h-4 w-16" />
                </div>
              }
            </div>
          } @else if (visibleRows().length === 0) {
            <div class="rounded-lg border border-dashed px-4 py-10 text-center">
              <p class="text-sm font-medium text-foreground">No matching customers</p>
              <p class="mt-1 text-sm text-muted-foreground">
                Try adjusting your search or status filter.
              </p>
              <button
                hlmBtn
                type="button"
                variant="outline"
                size="xs"
                class="mt-4"
                (click)="resetAll()"
              >
                Reset filters
              </button>
            </div>
          } @else {
            <div class="overflow-x-auto rounded-lg border">
              <table class="w-full min-w-160 table-fixed border-collapse text-left text-sm">
                <thead class="border-b text-muted-foreground">
                  <tr>
                    <th class="w-10 px-3 py-2.5">
                      <hlm-checkbox
                        [checked]="allVisibleSelected()"
                        aria-label="Select all visible rows"
                        (checkedChange)="toggleAllVisible($event)"
                      />
                    </th>
                    <th class="px-3 py-2.5 font-medium">
                      <button
                        type="button"
                        class="inline-flex items-center gap-1 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                        (click)="cycleSort('company')"
                      >
                        Customer
                        <ng-icon name="lucideArrowUpDown" class="size-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th class="w-1/6 px-3 py-2.5 font-medium">Status</th>
                    <th class="w-1/6 px-3 py-2.5 font-medium">Plan</th>
                    <th class="w-1/6 px-3 py-2.5 text-right font-medium">
                      <button
                        type="button"
                        class="inline-flex items-center gap-1 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                        (click)="cycleSort('mrr')"
                      >
                        MRR
                        <ng-icon name="lucideArrowUpDown" class="size-3" aria-hidden="true" />
                      </button>
                    </th>
                    <th class="w-1/12 px-3 py-2.5 text-right font-medium">Seats</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border">
                  @for (row of visibleRows(); track row.id) {
                    <tr
                      class="transition-colors hover:bg-muted/40"
                      [class.bg-muted]="selected().has(row.id)"
                    >
                      <td class="px-3 py-2.5">
                        <hlm-checkbox
                          [checked]="selected().has(row.id)"
                          [aria-label]="'Select ' + row.company"
                          (checkedChange)="toggleOne(row.id, $event)"
                        />
                      </td>
                      <td class="px-3 py-2.5">
                        <p class="font-medium text-foreground">{{ row.company }}</p>
                        <p class="text-muted-foreground">{{ row.email }}</p>
                      </td>
                      <td class="px-3 py-2.5">
                        <span class="inline-flex items-center gap-2">
                          <span
                            class="size-2 rounded-full"
                            [class]="statusTone(row.status)"
                            aria-hidden="true"
                          ></span>
                          {{ row.status }}
                        </span>
                      </td>
                      <td class="px-3 py-2.5">{{ row.plan }}</td>
                      <td class="px-3 py-2.5 text-right font-medium tabular-nums">
                        {{ row.mrr | currency: 'USD' : 'symbol' : '1.0-0' }}
                      </td>
                      <td class="px-3 py-2.5 text-right tabular-nums">
                        {{ row.seats }}
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>

        <!-- The summary becomes the bulk actions while rows are selected. -->
        <div class="flex h-8 items-center gap-2 text-sm pointer-coarse:h-11">
          @if (selected().size > 0) {
            <span class="me-2 font-medium" aria-live="polite">{{ selected().size }} selected</span>
            <button hlmBtn type="button" variant="destructive" size="sm" (click)="removeSelected()">
              Remove customers
            </button>
            <button hlmBtn type="button" variant="ghost" size="sm" (click)="clearSelection()">
              Clear
            </button>
          } @else {
            <p class="text-muted-foreground">
              Showing {{ visibleRows().length }} of {{ rows().length }} customers
            </p>
          }
        </div>
      </div>
    </section>
  `,
})
export class DemoDataTable {
  protected readonly initialCount = DEMO_ROWS.length;
  protected readonly statusChoices: readonly ('All' | DemoStatus)[] = [
    'All',
    'Active',
    'Trial',
    'Past due',
    'Churned',
  ];

  protected readonly rows = signal<readonly DemoCustomerRow[]>(DEMO_ROWS);
  protected readonly query = signal('');
  protected readonly statusFilter = signal<'All' | DemoStatus>('All');
  protected readonly sortKey = signal<'company' | 'mrr'>('mrr');
  protected readonly sortDir = signal<'asc' | 'desc'>('desc');
  protected readonly selected = signal<ReadonlySet<string>>(new Set());
  protected readonly loading = signal(false);

  protected readonly visibleRows = computed(() => {
    const q = this.query().trim().toLowerCase();
    const st = this.statusFilter();
    const key = this.sortKey();
    const dir = this.sortDir() === 'asc' ? 1 : -1;

    return this.rows()
      .filter((r) => {
        if (st !== 'All' && r.status !== st) return false;
        if (!q) return true;
        return r.company.toLowerCase().includes(q) || r.email.toLowerCase().includes(q);
      })
      .sort((a, b) =>
        key === 'mrr' ? (a.mrr - b.mrr) * dir : a.company.localeCompare(b.company) * dir,
      );
  });

  protected readonly allVisibleSelected = computed(() => {
    const list = this.visibleRows();
    const sel = this.selected();
    return list.length > 0 && list.every((r) => sel.has(r.id));
  });

  protected onQueryInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.query.set(target?.value ?? '');
  }

  protected cycleSort(key: 'company' | 'mrr'): void {
    if (this.sortKey() === key) {
      this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.sortDir.set(key === 'mrr' ? 'desc' : 'asc');
    }
  }

  protected toggleOne(id: string, checked: boolean): void {
    this.selected.update((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  protected toggleAllVisible(checked: boolean): void {
    const ids = this.visibleRows().map((r) => r.id);
    this.selected.update((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  protected removeSelected(): void {
    const sel = this.selected();
    this.rows.update((list) => list.filter((r) => !sel.has(r.id)));
    this.selected.set(new Set());
  }

  protected clearSelection(): void {
    this.selected.set(new Set());
  }

  protected restoreDemoRows(): void {
    this.rows.set(DEMO_ROWS);
    this.selected.set(new Set());
  }

  protected resetAll(): void {
    this.query.set('');
    this.statusFilter.set('All');
  }

  protected statusTone(status: DemoStatus): string {
    switch (status) {
      case 'Active':
        return 'bg-success';
      case 'Past due':
        return 'bg-warning';
      case 'Churned':
        return 'bg-danger';
      case 'Trial':
        return 'bg-input';
    }
  }
}
