import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';

export interface Checkpoint {
  readonly id: string;
  readonly label: string;
  readonly result?: string;
  readonly duration?: string;
  readonly abandoned?: string;
}

/** Independently authored demo-only preview for the `run-checkpoints` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-run-checkpoints',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports],
  host: { class: 'block min-w-0' },
  template: `
    <div class="rounded-xl border border-border bg-card p-5 text-sm">
      <p class="font-medium">{{ title() }}</p>
      <p class="text-muted-foreground">{{ description() }}</p>
      <ul class="mt-4 grid gap-1">
        @for (mark of checkpoints(); track mark.id) {
          <li class="flex min-h-9 flex-wrap items-center gap-x-3">
            <span class="size-2.5 shrink-0 rounded-full" [class]="mark.abandoned ? 'ms-4 border border-input' : $last ? 'bg-ai' : 'bg-foreground'" aria-hidden="true"></span>
            <span class="min-w-0 flex-1" [class]="mark.abandoned ? 'text-muted-foreground line-through' : ''">{{ mark.label }}</span>
            <span class="text-muted-foreground tabular-nums">{{ mark.abandoned ?? mark.result }} {{ mark.duration }}</span>
            @if (!mark.abandoned) {
              <button hlmBtn size="xs" variant="ghost" type="button" [attr.aria-label]="'Return to ' + mark.label" (click)="restore.emit(mark)">Return</button>
            }
          </li>
        } @empty {
          <li class="text-muted-foreground">Saved points show up here as the agent works.</li>
        }
      </ul>
      @if (summary()) {
        <p class="mt-4 border-t border-border pt-3 text-muted-foreground">{{ summary() }}</p>
      }
    </div>
  `,
})
export class DemoRunCheckpoints {
  readonly title = input('Run history');
  readonly description = input('');
  readonly checkpoints = input.required<readonly Checkpoint[]>();
  readonly summary = input('');
  readonly restore = output<Checkpoint>();
  readonly compare = output<void>();
}
