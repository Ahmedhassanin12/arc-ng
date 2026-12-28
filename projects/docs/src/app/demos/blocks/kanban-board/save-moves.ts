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
    <p class="mt-3 min-h-10 text-sm text-muted-foreground sm:min-h-5" role="status">{{ message() }}</p>
  `,
})
export class KanbanBoardSaveMovesExample {
  protected readonly columns = signal(COLUMNS);
  protected readonly message = signal('Move a card. This pretend server saves every move, except to Done.');

  protected async save(move: KanbanMoveEvent): Promise<void> {
    this.message.set('Saving');
    try {
      await sendToServer(move);
      this.message.set('Saved.');
    } catch {
      move.undo();
      this.message.set('The move was not saved, so the card went back.');
    }
  }
}

/** Ask your own server here, with the ids and the new place of the card. */
async function sendToServer({ toColumnId }: KanbanMoveEvent): Promise<void> {
  await new Promise((done) => setTimeout(done, 800));
  if (toColumnId === 'done') throw new Error('Refused');
}
