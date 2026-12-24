import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoKanbanBoard, type KanbanColumn, type KanbanMoveEvent } from '../../demo-kanban-board';

const COLUMNS: readonly KanbanColumn[] = [
  {
    id: 'todo',
    title: 'To do',
    cards: [
      { id: '1', title: 'Write the migration guide', description: 'Cover version 1 and 2.', priority: 'high', tags: ['Docs'], due: '9 Jan', assigneeInitials: 'HB' },
      { id: '2', title: 'Rename the billing events', priority: 'low', tags: ['API'], assigneeInitials: 'LC' },
    ],
  },
  { id: 'doing', title: 'In progress', cards: [{ id: '3', title: 'Fix rounding in tax totals', priority: 'urgent', tags: ['Billing'], due: '28 Dec', assigneeInitials: 'MP' }] },
  { id: 'done', title: 'Done', cards: [{ id: '4', title: 'Export invoices as PDF', priority: 'medium', tags: ['Billing'], assigneeInitials: 'DK' }] },
];

@Component({
  selector: 'app-kanban-board-save-moves-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoKanbanBoard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-kanban-board title="Sprint 14" [(columns)]="columns" (cardMove)="save($event)" />
    <p class="mt-3 text-sm text-muted-foreground" role="status">{{ saved() }}</p>
  `,
})
export class KanbanBoardSaveMovesExample {
  protected readonly columns = signal(COLUMNS);
  protected readonly saved = signal('Move a card to another column.');

  protected save({ card, fromColumnId, toColumnId }: KanbanMoveEvent): void {
    this.saved.set(`Saved: "${card.title}" went from ${fromColumnId} to ${toColumnId}.`);
  }
}
