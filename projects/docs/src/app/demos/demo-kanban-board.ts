import { CdkDrag, CdkDragDrop, CdkDragPlaceholder, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  HlmAvatarImports,
  HlmBadgeImports,
  HlmButtonImports,
  HlmCardImports,
  HlmDropdownMenuImports,
  HlmInputImports,
  HlmSkeletonImports,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCalendar, lucideEllipsis, lucideGripVertical, lucidePlus } from '@ng-icons/lucide';

interface DemoBoardTask {
  readonly id: string;
  readonly title: string;
  readonly tag: string;
  readonly due?: string;
  readonly late?: boolean;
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
      { id: 't-1', title: 'Add webhook retries', tag: 'API', due: '12 Jan', initials: 'LC' },
      { id: 't-2', title: 'Shorten the welcome checklist', tag: 'Onboarding', initials: 'HB' },
      { id: 't-3', title: 'Let admins export the audit log', tag: 'Security', due: '20 Jan', initials: 'DK' },
    ],
  },
  {
    id: 'progress',
    label: 'In progress',
    tasks: [
      { id: 't-4', title: 'Stream large CSV exports', tag: 'Billing', due: 'Overdue', late: true, initials: 'MP' },
      { id: 't-5', title: 'Invite people by link', tag: 'Teams', due: '8 Jan', initials: 'LC' },
    ],
  },
  {
    id: 'done',
    label: 'Done',
    tasks: [
      { id: 't-6', title: 'Dark mode for email reports', tag: 'Reports', initials: 'HB' },
      { id: 't-7', title: 'Faster customer search', tag: 'Search', initials: 'DK' },
    ],
  },
];

/**
 * Independently authored demo-only interactive preview for the `kanban-board` docs page.
 * Isolated from the private Pro `ArcKanbanBoard` implementation.
 */
@Component({
  selector: 'app-demo-kanban-board',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CdkDrag,
    CdkDragPlaceholder,
    CdkDropList,
    CdkDropListGroup,
    HlmAvatarImports,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmDropdownMenuImports,
    HlmInputImports,
    HlmSkeletonImports,
    NgIcon,
  ],
  providers: [provideIcons({ lucideCalendar, lucideEllipsis, lucideGripVertical, lucidePlus })],
  host: { class: 'block min-w-0' },
  styles: `
    /* The CDK resets these on the element that follows the pointer. */
    .cdk-drag-preview {
      padding: calc(var(--spacing) * 3);
      border: 1px solid var(--input);
      background: var(--card);
      color: var(--card-foreground);
      rotate: 2deg;
      cursor: grabbing;
      box-shadow: var(--shadow-dialog);
    }
    .cdk-drag-animating,
    .cdk-drop-list-dragging .cdk-drag:not(.cdk-drag-placeholder) {
      transition: transform var(--duration-base) ease-out;
    }
    .cdk-drop-list-dragging [data-actions] {
      pointer-events: none;
    }
    .cdk-drop-list-receiving,
    .cdk-drop-list-dragging {
      outline: 2px solid var(--outline);
      outline-offset: -2px;
    }
  `,
  template: `
    <section hlmCard>
      <div hlmCardHeader>
        <h2 hlmCardTitle>Product roadmap</h2>
        <p hlmCardDescription>Drag a card to another column, or change the order inside one.</p>
      </div>

      <div hlmCardContent class="flex flex-col gap-4">
        <form class="flex gap-2" (submit)="addTask($event)">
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
          <button hlmBtn variant="outline" type="submit" [disabled]="!draftTitle().trim()">
            <ng-icon name="lucidePlus" aria-hidden="true" />
            Add task
          </button>
        </form>

        @if (loading()) {
          <div class="grid gap-4 md:grid-cols-3" aria-busy="true" aria-label="Loading roadmap preview">
            @for (col of [1, 2, 3]; track col) {
              <div class="grid gap-3 rounded-lg bg-muted p-3">
                <hlm-skeleton class="h-4 w-24" />
                <hlm-skeleton class="h-20 w-full bg-card" />
                <hlm-skeleton class="h-20 w-full bg-card" />
              </div>
            }
          </div>
        } @else {
          <div class="grid gap-4 md:grid-cols-3" cdkDropListGroup>
            @for (lane of lanes(); track lane.id; let laneIdx = $index) {
              <div
                class="flex min-h-40 min-w-0 flex-col gap-3 rounded-lg bg-muted p-3"
                data-lane
                cdkDropList
                [cdkDropListData]="laneIdx"
                (cdkDropListDropped)="dropTask($event)"
              >
                <h3 class="flex items-center gap-2 text-sm font-semibold">
                  {{ lane.label }}
                  <span class="font-normal text-muted-foreground">{{ lane.tasks.length }}</span>
                </h3>
                @for (task of lane.tasks; track task.id) {
                  <article
                    class="cursor-grab rounded-md border bg-card p-3 text-sm select-none hover:border-outline"
                    [attr.data-held]="task.id === 't-2' ? '' : null"
                    cdkDrag
                    [cdkDragData]="task.id"
                    [cdkDragStartDelay]="{ touch: 250, mouse: 0 }"
                  >
                    <div
                      *cdkDragPlaceholder
                      class="grid h-24 place-items-center rounded-md border border-dashed border-input text-sm text-muted-foreground"
                    >
                      Drop here
                    </div>
                    <div class="flex items-start gap-2">
                      <ng-icon name="lucideGripVertical" class="-ms-1 mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <p class="min-w-0 flex-1 font-medium">{{ task.title }}</p>
                      <button
                        hlmBtn
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        class="-me-1 text-muted-foreground"
                        data-actions
                        [attr.aria-label]="'Actions for ' + task.title"
                        [hlmDropdownMenuTrigger]="taskMenu"
                      >
                        <ng-icon name="lucideEllipsis" aria-hidden="true" />
                      </button>
                      <ng-template #taskMenu>
                        <hlm-dropdown-menu class="w-48">
                          @for (target of lanes(); track target.id; let targetIdx = $index) {
                            @if (targetIdx !== laneIdx) {
                              <button hlmDropdownMenuItem type="button" (triggered)="shiftTask(laneIdx, targetIdx, task.id)">
                                Move to {{ target.label }}
                              </button>
                            }
                          }
                          <hlm-dropdown-menu-separator />
                          <button hlmDropdownMenuItem variant="destructive" type="button" (triggered)="removeTask(lane.id, task.id)">
                            Delete task
                          </button>
                        </hlm-dropdown-menu>
                      </ng-template>
                    </div>
                    <div class="mt-3 flex items-center gap-2">
                      <span hlmBadge variant="secondary">{{ task.tag }}</span>
                      @if (task.due) {
                        <span class="flex items-center gap-1 whitespace-nowrap" [class]="task.late ? 'text-danger' : 'text-muted-foreground'">
                          <ng-icon name="lucideCalendar" class="size-4" aria-hidden="true" />
                          {{ task.due }}
                        </span>
                      }
                      <hlm-avatar size="sm" class="ms-auto">
                        <span hlmAvatarFallback>{{ task.initials }}</span>
                      </hlm-avatar>
                    </div>
                  </article>
                } @empty {
                  <p class="rounded-md border border-dashed border-input py-6 text-center text-sm text-muted-foreground">
                    No tasks in {{ lane.label }}
                  </p>
                }
              </div>
            }
          </div>
        }
      </div>
    </section>
    <p class="sr-only" aria-live="polite">{{ announcement() }}</p>
    <!-- Only for this demo, so outside the card. -->
    <div class="mt-3 flex flex-wrap gap-2" data-demo-only>
      <button hlmBtn type="button" variant="outline" size="sm" (click)="loading.set(!loading())">
        {{ loading() ? 'Show board' : 'Show loading state' }}
      </button>
      <button hlmBtn type="button" variant="ghost" size="sm" (click)="resetBoard()">Start over</button>
    </div>
  `,
})
export class DemoKanbanBoard {
  private nextId = 10;

  protected readonly lanes = signal<readonly DemoBoardLane[]>(INITIAL_LANES);
  protected readonly draftTitle = signal('');
  protected readonly loading = signal(false);

  protected readonly announcement = signal('');

  protected dropTask(event: CdkDragDrop<number, number, string>): void {
    this.placeTask(event.previousContainer.data, event.container.data, event.item.data, event.currentIndex);
  }

  protected onDraftChange(event: Event): void {
    this.draftTitle.set((event.target as HTMLInputElement | null)?.value ?? '');
  }

  protected addTask(event: SubmitEvent): void {
    event.preventDefault();
    const title = this.draftTitle().trim();
    if (!title) return;
    const task: DemoBoardTask = { id: `t-${++this.nextId}`, title, tag: 'New', initials: 'MP' };
    this.lanes.update((lanes) =>
      lanes.map((lane) => (lane.id === 'backlog' ? { ...lane, tasks: [task, ...lane.tasks] } : lane)),
    );
    this.draftTitle.set('');
  }

  protected shiftTask(fromIdx: number, toIdx: number, taskId: string): void {
    this.placeTask(fromIdx, toIdx, taskId, this.lanes()[toIdx].tasks.length);
  }

  private placeTask(fromIdx: number, toIdx: number, taskId: string, position: number): void {
    const task = this.lanes()[fromIdx]?.tasks.find((item) => item.id === taskId);
    if (!task) return;
    this.lanes.update((lanes) =>
      lanes.map((lane, i) => {
        if (i !== fromIdx && i !== toIdx) return lane;
        const tasks = lane.tasks.filter((item) => item.id !== taskId);
        if (i === toIdx) tasks.splice(position, 0, task);
        return { ...lane, tasks };
      }),
    );
    this.announcement.set(`${task.title}: ${this.lanes()[toIdx].label}, position ${position + 1}`);
  }

  protected removeTask(laneId: DemoBoardLane['id'], taskId: string): void {
    this.lanes.update((lanes) =>
      lanes.map((lane) =>
        lane.id === laneId ? { ...lane, tasks: lane.tasks.filter((item) => item.id !== taskId) } : lane,
      ),
    );
  }

  protected resetBoard(): void {
    this.lanes.set(INITIAL_LANES);
  }
}
