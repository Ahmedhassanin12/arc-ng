import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircle, lucideCircleCheck, lucideCircleX, lucideHand, lucideLoader } from '@ng-icons/lucide';

export interface RunStep {
  readonly id: string;
  readonly label: string;
  readonly status: 'pending' | 'running' | 'waiting' | 'done' | 'failed';
  readonly tool?: string;
  readonly duration?: string;
  readonly detail?: string;
}

const MARK = {
  pending: ['lucideCircle', 'icon-muted-foreground', 'Next'],
  running: ['lucideLoader', 'text-ai motion-safe:animate-spin', 'Working'],
  waiting: ['lucideHand', 'text-warning', 'Needs your answer'],
  done: ['lucideCircleCheck', 'icon-success', 'Finished'],
  failed: ['lucideCircleX', 'icon-danger', 'Did not work'],
} as const;

/** Independently authored demo-only preview for the `agent-run` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-agent-run',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideCircle, lucideCircleCheck, lucideCircleX, lucideHand, lucideLoader })],
  host: { class: 'block min-w-0' },
  template: `
    @let overall = mark[summaryStatus()];
    @if (compact()) {
      <div class="flex w-fit max-w-full items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm">
        <ng-icon [name]="overall[0]" [class]="overall[1]" aria-hidden="true" />
        <span class="truncate">{{ activeLabel() }}</span>
        <span class="text-muted-foreground tabular-nums">{{ elapsed() }}</span>
      </div>
    } @else {
      <div class="overflow-hidden rounded-xl border border-border bg-card text-sm">
        <div class="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
          <div class="min-w-0">
            <p class="truncate font-medium">{{ title() }}</p>
            <p class="truncate text-muted-foreground">{{ agent() }}</p>
          </div>
          <p class="flex shrink-0 items-center gap-1.5" role="status">
            <ng-icon [name]="overall[0]" [class]="overall[1]" aria-hidden="true" />{{ overall[2] }}
            <span class="text-muted-foreground tabular-nums">{{ elapsed() }}</span>
          </p>
        </div>
        @if (steps().length) {
          <div class="flex gap-1.5 px-5 pt-4" role="img" [attr.aria-label]="finishedRows() + ' of ' + steps().length + ' steps finished'">
            @for (row of steps(); track row.id) {
              <span class="h-1.5 grow rounded-full" [class]="row.status === 'done' ? 'bg-success' : row.status === 'pending' ? 'bg-muted' : row.status === 'failed' ? 'bg-danger' : 'bg-ai'"></span>
            }
          </div>
        }
        <ul class="grid gap-3 px-5 py-4">
          @for (row of steps(); track row.id) {
            <li class="flex gap-3">
              <ng-icon [name]="mark[row.status][0]" [class]="'mt-0.5 shrink-0 ' + mark[row.status][1]" [attr.aria-label]="mark[row.status][2]" role="img" />
              <div class="min-w-0 flex-1">
                <p class="flex justify-between gap-3">
                  <span [class.text-muted-foreground]="row.status === 'pending'">{{ row.label }}</span>
                  <span class="flex shrink-0 items-center gap-2 text-muted-foreground tabular-nums">
                    @if (row.tool) {
                      <span class="rounded-sm bg-muted px-1.5 text-xs/5">{{ row.tool }}</span>
                    }
                    {{ row.duration }}
                  </span>
                </p>
                @if (row.detail && row.status !== 'done') {
                  <code class="mt-2 block rounded-md bg-muted p-2 font-mono whitespace-pre-wrap">{{ row.detail }}</code>
                }
                @if (row.status === 'waiting') {
                  <div class="mt-2 flex gap-2">
                    <button hlmBtn size="sm" type="button" class="bg-ai text-ai-foreground hover:bg-ai/90" (click)="approve.emit(row)">Allow</button>
                    <button hlmBtn size="sm" type="button" variant="outline" (click)="reject.emit(row)">Refuse</button>
                  </div>
                }
                @if (row.status === 'failed') {
                  <button hlmBtn size="xs" type="button" variant="outline" class="mt-2" (click)="retry.emit(row)">Try this step again</button>
                }
              </div>
            </li>
          } @empty {
            <li class="text-muted-foreground">Nothing is running. Give the agent a task.</li>
          }
        </ul>
        @if (steps().length && summaryStatus() !== 'done') {
          <div class="flex items-center justify-between gap-3 border-t border-border px-5 py-3">
            <span class="text-muted-foreground tabular-nums">{{ finishedRows() }} of {{ steps().length }} steps done</span>
            <button hlmBtn size="sm" type="button" variant="outline" (click)="stop.emit()">Stop the run</button>
          </div>
        } @else if (steps().length) {
          <div class="flex items-center justify-between gap-3 border-t border-border px-5 py-3">
            <span class="text-muted-foreground tabular-nums">{{ finishedRows() }} of {{ steps().length }} steps done</span>
            <button hlmBtn size="sm" type="button" variant="outline" (click)="rerun.emit()">Run again</button>
          </div>
        }
      </div>
    }
  `,
})
export class DemoAgentRun {
  readonly title = input('Task');
  readonly agent = input('');
  readonly steps = input.required<readonly RunStep[]>();
  readonly elapsed = input('');
  readonly compact = input(false);
  readonly approve = output<RunStep>();
  readonly reject = output<RunStep>();
  readonly retry = output<RunStep>();
  readonly stop = output<void>();
  readonly rerun = output<void>();
  readonly steer = output<string>();
  protected readonly mark = MARK;

  protected summaryStatus(): RunStep['status'] {
    const rows = this.steps();
    const found = (['failed', 'waiting', 'running'] as const).find((status) => rows.some((row) => row.status === status));
    return found ?? (rows.length && rows.every((row) => row.status === 'done') ? 'done' : 'pending');
  }

  protected finishedRows(): number {
    return this.steps().filter((row) => row.status === 'done').length;
  }

  protected activeLabel(): string {
    return (this.steps().find((row) => row.status === this.summaryStatus()) ?? this.steps().at(-1))?.label ?? 'Nothing is running';
  }
}
