import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  HlmAvatarImports,
  HlmBadgeImports,
  HlmButtonImports,
  HlmCardImports,
  HlmInputImports,
  HlmSkeletonImports,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideArrowRight, lucidePlus, lucideTrash2 } from '@ng-icons/lucide';

interface DemoBoardTask {
  readonly id: string;
  readonly title: string;
  readonly priority: 'Urgent' | 'High' | 'Medium' | 'Low';
  readonly tag: string;
  readonly initials: string;
}

interface DemoBoardLane {
  readonly id: 'backlog' | 'progress' | 'done';
  readonly label: string;
  readonly tasks: readonly DemoBoardTask[];
}

const INITIAL_LANES: readonly DemoBoardLane[] = [
  {
    id: 'backlog',
    label: 'Backlog',
    tasks: [
      {
        id: 't-1',
        title: 'Add webhook retry backoff',
        priority: 'High',
        tag: 'API',
        initials: 'LC',
      },
      {
        id: 't-2',
        title: 'Refresh onboarding checklist',
        priority: 'Low',
        tag: 'UX',
        initials: 'HB',
      },
    ],
  },
  {
    id: 'progress',
    label: 'In Progress',
    tasks: [
      {
        id: 't-3',
        title: 'Ship CSV export streaming',
        priority: 'Urgent',
        tag: 'Billing',
        initials: 'MP',
      },
    ],
  },
  {
    id: 'done',
    label: 'Done',
    tasks: [
      {
        id: 't-4',
        title: 'Migrate tokens to Tailwind v4',
        priority: 'Medium',
        tag: 'Core',
        initials: 'DK',
      },
    ],
  },
];

/**
 * Independently authored demo-only interactive preview for the `kanban-board` docs page.
 * Isolated from the private Pro `ArcKanbanBoard` implementation and CDK drag-drop engine.
 */
@Component({
  selector: 'app-demo-kanban-board',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HlmAvatarImports,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmInputImports,
    HlmSkeletonImports,
    NgIcon,
  ],
  providers: [provideIcons({ lucideArrowLeft, lucideArrowRight, lucidePlus, lucideTrash2 })],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard>
      <div hlmCardHeader class="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 hlmCardTitle>Product roadmap</h2>
          <p hlmCardDescription>
            Move cards between lanes, add quick items, or preview loading skeletons.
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
            {{ loading() ? 'Show board' : 'Loading state' }}
          </button>
          <button hlmBtn type="button" variant="secondary" size="xs" (click)="resetBoard()">
            Reset
          </button>
        </div>
      </div>

      <div hlmCardContent class="flex flex-col gap-4">
        <!-- Quick add bar -->
        <form class="flex flex-col gap-2 sm:flex-row" (submit)="addTask($event)">
          <label for="demo-kb-input" class="sr-only">New backlog task</label>
          <input
            id="demo-kb-input"
            hlmInput
            type="text"
            placeholder="Add a task to Backlog"
            class="flex-1"
            [value]="draftTitle()"
            (input)="onDraftChange($event)"
          />
          <button hlmBtn type="submit" size="sm" [disabled]="!draftTitle().trim()">
            <ng-icon name="lucidePlus" class="size-3.5" aria-hidden="true" />
            Add card
          </button>
        </form>

        @if (loading()) {
          <div
            class="grid gap-4 md:grid-cols-3"
            aria-busy="true"
            aria-label="Loading roadmap preview"
          >
            @for (col of [1, 2, 3]; track col) {
              <div class="grid gap-3 rounded-lg bg-muted p-3">
                <hlm-skeleton class="h-4 w-24" />
                <hlm-skeleton class="h-20 w-full bg-card" />
                <hlm-skeleton class="h-20 w-full bg-card" />
              </div>
            }
          </div>
        } @else {
          <div class="grid gap-4 md:grid-cols-3">
            @for (lane of lanes(); track lane.id; let laneIdx = $index) {
              <div class="flex min-w-0 flex-col gap-3 rounded-lg bg-muted p-3">
                <div class="flex items-center justify-between gap-2">
                  <h3 class="text-sm font-semibold">
                    {{ lane.label }}
                  </h3>
                  <span class="text-sm text-muted-foreground">{{ lane.tasks.length }}</span>
                </div>

                <div class="flex flex-col gap-2.5">
                  @for (task of lane.tasks; track task.id) {
                    <article class="rounded-md border bg-card p-3">
                      <div class="flex items-start justify-between gap-2">
                        <p class="text-sm font-medium text-foreground">{{ task.title }}</p>
                        <button
                          type="button"
                          class="rounded p-1 text-muted-foreground outline-none hover:bg-muted hover:text-danger focus-visible:ring-2 focus-visible:ring-ring"
                          [attr.aria-label]="'Remove ' + task.title"
                          (click)="removeTask(lane.id, task.id)"
                        >
                          <ng-icon name="lucideTrash2" class="size-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-1.5">
                          <span
                            class="inline-flex items-center gap-2 text-sm text-muted-foreground"
                          >
                            <span
                              class="size-2 rounded-full"
                              [class]="priorityTone(task.priority)"
                              aria-hidden="true"
                            ></span>
                            {{ task.priority }}
                          </span>
                          <span hlmBadge variant="outline" class="text-xs">{{ task.tag }}</span>
                        </div>
                        <hlm-avatar size="sm">
                          <span hlmAvatarFallback>{{ task.initials }}</span>
                        </hlm-avatar>
                      </div>

                      <div class="mt-3 flex items-center justify-between gap-1 border-t pt-2">
                        <button
                          hlmBtn
                          type="button"
                          variant="ghost"
                          size="xs"
                          [disabled]="laneIdx === 0"
                          [attr.aria-label]="'Move ' + task.title + ' left'"
                          (click)="shiftTask(laneIdx, laneIdx - 1, task.id)"
                        >
                          <ng-icon name="lucideArrowLeft" class="size-3" aria-hidden="true" />
                          Prev
                        </button>
                        <button
                          hlmBtn
                          type="button"
                          variant="ghost"
                          size="xs"
                          [disabled]="laneIdx === lanes().length - 1"
                          [attr.aria-label]="'Move ' + task.title + ' right'"
                          (click)="shiftTask(laneIdx, laneIdx + 1, task.id)"
                        >
                          Next
                          <ng-icon name="lucideArrowRight" class="size-3" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  } @empty {
                    <p
                      class="rounded-md border border-dashed border-input py-6 text-center text-sm text-muted-foreground"
                    >
                      No cards in {{ lane.label }}
                    </p>
                  }
                </div>
              </div>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class DemoKanbanBoard {
  private nextId = 10;

  protected readonly lanes = signal<readonly DemoBoardLane[]>(INITIAL_LANES);
  protected readonly draftTitle = signal('');
  protected readonly loading = signal(false);

  protected onDraftChange(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.draftTitle.set(target?.value ?? '');
  }

  protected addTask(event: SubmitEvent): void {
    event.preventDefault();
    const title = this.draftTitle().trim();
    if (!title) return;
    const task: DemoBoardTask = {
      id: `t-${++this.nextId}`,
      title,
      priority: 'Medium',
      tag: 'Demo',
      initials: 'YO',
    };
    this.lanes.update((cols) =>
      cols.map((c) => (c.id === 'backlog' ? { ...c, tasks: [task, ...c.tasks] } : c)),
    );
    this.draftTitle.set('');
  }

  protected shiftTask(fromIdx: number, toIdx: number, taskId: string): void {
    const cols = this.lanes();
    if (toIdx < 0 || toIdx >= cols.length) return;
    const item = cols[fromIdx]?.tasks.find((t) => t.id === taskId);
    if (!item) return;
    this.lanes.set(
      cols.map((c, i) => {
        if (i === fromIdx) return { ...c, tasks: c.tasks.filter((t) => t.id !== taskId) };
        if (i === toIdx) return { ...c, tasks: [...c.tasks, item] };
        return c;
      }),
    );
  }

  protected removeTask(laneId: DemoBoardLane['id'], taskId: string): void {
    this.lanes.update((cols) =>
      cols.map((c) =>
        c.id === laneId ? { ...c, tasks: c.tasks.filter((t) => t.id !== taskId) } : c,
      ),
    );
  }

  protected resetBoard(): void {
    this.lanes.set(INITIAL_LANES);
  }

  protected priorityTone(p: DemoBoardTask['priority']): string {
    switch (p) {
      case 'Urgent':
        return 'bg-danger';
      case 'High':
        return 'bg-warning';
      case 'Medium':
        return 'bg-input';
      case 'Low':
        return 'border border-input';
    }
  }
}
