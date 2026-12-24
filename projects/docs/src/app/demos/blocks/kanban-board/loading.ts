import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoKanbanBoard } from '../../demo-kanban-board';

@Component({
  selector: 'app-kanban-board-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoKanbanBoard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-kanban-board title="Sprint 14" [columns]="[]" [loading]="true" />
  `,
})
export class KanbanBoardLoadingExample {}
