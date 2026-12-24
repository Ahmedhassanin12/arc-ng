import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoKanbanBoard, type KanbanColumn } from '../../demo-kanban-board';

@Component({
  selector: 'app-kanban-board-without-adding-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoKanbanBoard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-kanban-board title="Deployments" [allowAdd]="false" [(columns)]="columns" />
  `,
})
export class KanbanBoardWithoutAddingExample {
  protected readonly columns = signal<readonly KanbanColumn[]>([
    { id: 'review', title: 'In review', cards: [{ id: '1', title: 'web 4.12.0', priority: 'medium', tags: ['Frankfurt'], assigneeInitials: 'LC' }] },
    { id: 'live', title: 'Live', cards: [{ id: '2', title: 'api 2.4.1', priority: 'medium', tags: ['Frankfurt', 'Virginia'], assigneeInitials: 'MP' }] },
  ]);
}
