import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoKanbanBoard } from '../../demo-kanban-board';

@Component({
  selector: 'app-kanban-board-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoKanbanBoard],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-kanban-board title="Sprint 15" [columns]="[]" emptyTitle="This sprint has no columns" emptyDescription="Copy them from sprint 14, or add your own in the settings." />
  `,
})
export class KanbanBoardEmptyExample {}
