import { CdkDrag, CdkDragDrop, CdkDragPlaceholder, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, input, model, output, signal } from '@angular/core';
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
import { lucideCalendar, lucideChevronUp, lucideCircleCheck, lucideCircleDashed, lucideCircleDot, lucideEllipsis, lucideGripVertical, lucidePlus, lucideTriangleAlert } from '@ng-icons/lucide';

export interface KanbanCard {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly priority: 'low' | 'medium' | 'high' | 'urgent';
  readonly tags?: readonly string[];
  readonly due?: string;
  readonly assigneeInitials?: string;
}
export interface KanbanColumn {
  readonly id: string;
  readonly title: string;
  readonly cards: readonly KanbanCard[];
}
export interface KanbanMoveEvent {
  readonly card: KanbanCard;
  readonly fromColumnId: string;
  readonly fromIndex: number;
  readonly toColumnId: string;
  readonly toIndex: number;
  readonly undo: () => void;
}

const DEMO_LANES: readonly KanbanColumn[] = [
  {
    id: 'backlog',
    title: 'Backlog',
    cards: [
      { id: 't-1', title: 'Add webhook retries', priority: 'medium', tags: ['API'], due: '12 Jan', assigneeInitials: 'LC' },
      { id: 't-2', title: 'Shorten the welcome checklist', priority: 'low', tags: ['Onboarding'], assigneeInitials: 'HB' },
      { id: 't-3', title: 'Let admins export the audit log', priority: 'medium', tags: ['Admin'], due: '20 Jan', assigneeInitials: 'DK' },
    ],
  },
  {
    id: 'progress',
    title: 'In progress',
    cards: [
      { id: 't-4', title: 'Stream large CSV exports', priority: 'urgent', tags: ['Billing'], assigneeInitials: 'MP' },
      { id: 't-5', title: 'Invite people by link', priority: 'medium', tags: ['Teams'], due: '8 Jan', assigneeInitials: 'LC' },
    ],
  },
  {
    id: 'done',
    title: 'Done',
    cards: [
      { id: 't-6', title: 'Dark mode for email reports', priority: 'low', tags: ['Reports'], assigneeInitials: 'HB' },
      { id: 't-7', title: 'Faster customer search', priority: 'low', tags: ['Search'], assigneeInitials: 'DK' },
    ],
  },
];

/**
 * Independently authored demo-only interactive preview for the `kanban-board` docs page and templates.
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
  providers: [provideIcons({ lucideCalendar, lucideChevronUp, lucideCircleCheck, lucideCircleDashed, lucideCircleDot, lucideEllipsis, lucideGripVertical, lucidePlus, lucideTriangleAlert })],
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
      transition: transform var(--duration-base) var(--ease-standard);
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
        <h2 hlmCardTitle class="text-sm font-semibold">{{ title() }}</h2>
        @if (description()) {
          <p hlmCardDescription>{{ description() }}</p>
        }
      </div>

      <div hlmCardContent class="flex flex-col gap-4">
        @if (allowAdd() && !loading() && columns().length) {
        <form class="flex gap-2" (submit)="addTask($event)">
          <input
            hlmInput
            type="text"
            [attr.aria-label]="'New card in ' + columns()[0].title"
            [placeholder]="'Add a card to ' + columns()[0].title"
            class="flex-1"
            [value]="draftTitle()"
            (input)="onDraftChange($event)"
          />
          <button hlmBtn variant="outline" type="submit" [disabled]="!draftTitle().trim()">
            <ng-icon name="lucidePlus" aria-hidden="true" />
            Add card
          </button>
        </form>
        }

        @if (loading()) {
          <div class="grid gap-4 md:grid-cols-3" role="status" aria-busy="true" aria-label="Loading the board">
            @for (col of [1, 2, 3]; track col) {
              <div class="grid gap-3 rounded-lg bg-muted p-3">
                <hlm-skeleton class="h-4 w-24" />
                <hlm-skeleton class="h-20 w-full bg-card" />
                <hlm-skeleton class="h-20 w-full bg-card" />
              </div>
            }
          </div>
        } @else if (!columns().length) {
          <div class="grid min-h-64 place-content-center justify-items-center rounded-lg border border-dashed border-border px-4 text-center text-sm">
            <p class="font-medium">{{ emptyTitle() }}</p>
            <p class="mt-1 max-w-[48ch] text-muted-foreground">{{ emptyDescription() }}</p>
          </div>
        } @else {
          <div class="grid gap-4 md:auto-cols-[minmax(15.5rem,1fr)] md:grid-flow-col md:overflow-x-auto" cdkDropListGroup>
            @for (lane of columns(); track lane.id; let laneIdx = $index) {
              <div
                class="flex min-h-40 min-w-0 flex-col gap-3 rounded-lg bg-muted p-3"
                data-lane
                cdkDropList
                [cdkDropListData]="laneIdx"
                (cdkDropListDropped)="dropTask($event)"
              >
                <h3 class="flex items-center gap-2 text-sm font-semibold">
                  <ng-icon [name]="laneIcon(lane.id)" class="icon-4" [class]="laneTone(lane.id)" aria-hidden="true" />
                  {{ lane.title }}
                  <span class="font-normal text-muted-foreground tabular-nums">{{ lane.cards.length }}</span>
                </h3>
                @for (task of lane.cards; track task.id; let row = $index) {
                  <article
                    class="cursor-grab rounded-md border border-border bg-card p-3 text-sm select-none hover:border-outline"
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
                      <ng-icon name="lucideGripVertical" class="-ms-1 mt-0.5 icon-4 shrink-0 icon-muted-foreground" aria-hidden="true" />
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
                          @if (row > 0) {
                            <button hlmDropdownMenuItem type="button" (triggered)="placeTask(laneIdx, laneIdx, task.id, row - 1)">Move up</button>
                          }
                          @if (row < lane.cards.length - 1) {
                            <button hlmDropdownMenuItem type="button" (triggered)="placeTask(laneIdx, laneIdx, task.id, row + 1)">Move down</button>
                          }
                          @if (lane.cards.length > 1) {
                            <hlm-dropdown-menu-separator />
                          }
                          @for (target of columns(); track target.id; let targetIdx = $index) {
                            @if (targetIdx !== laneIdx) {
                              <button hlmDropdownMenuItem type="button" (triggered)="shiftTask(laneIdx, targetIdx, task.id)">
                                Move to {{ target.title }}
                              </button>
                            }
                          }
                          <hlm-dropdown-menu-separator />
                          <button hlmDropdownMenuItem variant="destructive" type="button" (triggered)="removeTask(lane.id, task.id)">
                            Delete card
                          </button>
                        </hlm-dropdown-menu>
                      </ng-template>
                    </div>
                    @if (task.description) {
                      <p class="mt-1 text-muted-foreground">{{ task.description }}</p>
                    }
                    <div class="mt-3 flex flex-wrap items-center gap-2">
                      @for (tag of task.tags; track tag) {
                        <span hlmBadge variant="secondary">{{ tag }}</span>
                      }
                      @if (task.priority === 'urgent' || task.priority === 'high') {
                        <span class="flex items-center gap-1" [class]="task.priority === 'urgent' ? 'text-danger' : 'text-warning'">
                          <ng-icon [name]="task.priority === 'urgent' ? 'lucideTriangleAlert' : 'lucideChevronUp'" class="icon-4" aria-hidden="true" />
                          {{ task.priority === 'urgent' ? 'Urgent' : 'High' }}
                        </span>
                      }
                      @if (task.due) {
                        <span class="flex items-center gap-1 whitespace-nowrap text-muted-foreground">
                          <ng-icon name="lucideCalendar" class="icon-4" aria-hidden="true" />
                          {{ task.due }}
                        </span>
                      }
                      @if (task.assigneeInitials) {
                        <hlm-avatar size="sm" class="ms-auto">
                          <span hlmAvatarFallback>{{ task.assigneeInitials }}</span>
                        </hlm-avatar>
                      }
                    </div>
                  </article>
                } @empty {
                  <p class="rounded-md border border-dashed border-input py-6 text-center text-sm text-muted-foreground">
                    Nothing in {{ lane.title }}
                  </p>
                }
              </div>
            }
          </div>
        }
      </div>
    </section>
    <p class="sr-only" aria-live="polite">{{ announcement() }}</p>
  `,
})
export class DemoKanbanBoard {
  private added = 0;

  /** Card heading. */
  readonly title = input('Product roadmap');
  /** Supporting text under the heading. */
  readonly description = input<string>();
  /** Columns with their cards. */
  readonly columns = model(DEMO_LANES);
  /** Shows the field that adds a card. */
  readonly allowAdd = input(true);
  /** Placeholder columns instead of the board. */
  readonly loading = input(false);
  /** Heading when there are no columns. */
  readonly emptyTitle = input('No columns yet');
  /** What to do when there are no columns. */
  readonly emptyDescription = input('Add a column to start organizing work.');

  /** Emits after a card moved. */
  readonly cardMove = output<KanbanMoveEvent>();

  protected readonly draftTitle = signal('');
  protected readonly announcement = signal('');

  protected laneIcon(id: string): string {
    return id === 'done' ? 'lucideCircleCheck' : id === 'progress' ? 'lucideCircleDot' : 'lucideCircleDashed';
  }

  protected laneTone(id: string): string {
    return id === 'done' ? 'icon-success' : id === 'progress' ? 'icon-warning' : 'icon-muted-foreground';
  }

  protected dropTask(event: CdkDragDrop<number, number, string>): void {
    this.placeTask(event.previousContainer.data, event.container.data, event.item.data, event.currentIndex);
  }

  protected onDraftChange(event: Event): void {
    this.draftTitle.set((event.target as HTMLInputElement).value);
  }

  protected addTask(event: Event): void {
    event.preventDefault();
    const title = this.draftTitle().trim();
    if (!title) return;
    const task: KanbanCard = { id: `added-${++this.added}`, title, priority: 'medium', tags: ['New'], assigneeInitials: 'MP' };
    this.columns.update(([first, ...rest]) => [{ ...first, cards: [task, ...first.cards] }, ...rest]);
    this.draftTitle.set('');
  }

  protected shiftTask(fromIdx: number, toIdx: number, taskId: string): void {
    this.placeTask(fromIdx, toIdx, taskId, this.columns()[toIdx].cards.length);
  }

  protected removeTask(laneId: string, taskId: string): void {
    this.columns.update((lanes) =>
      lanes.map((lane) => (lane.id === laneId ? { ...lane, cards: lane.cards.filter((card) => card.id !== taskId) } : lane)),
    );
  }

  protected placeTask(fromIdx: number, toIdx: number, taskId: string, position: number): void {
    const card = this.columns()[fromIdx]?.cards.find((item) => item.id === taskId);
    if (!card) return;
    const fromIndex = this.columns()[fromIdx].cards.indexOf(card);
    if (fromIdx === toIdx && fromIndex === position) return;
    this.columns.update((lanes) =>
      lanes.map((lane, i) => {
        if (i !== fromIdx && i !== toIdx) return lane;
        const cards = lane.cards.filter((item) => item.id !== taskId);
        if (i === toIdx) cards.splice(position, 0, card);
        return { ...lane, cards };
      }),
    );
    const [from, to] = [this.columns()[fromIdx], this.columns()[toIdx]];
    this.announcement.set(`${card.title}: ${to.title}, position ${position + 1}`);
    const undo = () => this.sendBack(card, from.id, fromIndex);
    this.cardMove.emit({ card, fromColumnId: from.id, fromIndex, toColumnId: to.id, toIndex: position, undo });
  }

  /** For a move that could not be saved. */
  private sendBack(task: KanbanCard, laneId: string, position: number): void {
    this.columns.update((lanes) =>
      lanes.map((lane) => {
        const others = lane.cards.filter((item) => item.id !== task.id);
        return { ...lane, cards: lane.id === laneId ? [...others.slice(0, position), task, ...others.slice(position)] : others };
      }),
    );
    this.announcement.set(`${task.title}: moved back`);
  }
}
