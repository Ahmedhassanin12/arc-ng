import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface ToolStat {
  readonly id: string;
  readonly name: string;
  readonly calls: number;
  readonly success: number;
  readonly medianMs: number;
  readonly note?: string;
}

/** Independently authored demo-only preview for the `tool-usage` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-tool-usage',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <div class="rounded-xl border border-border bg-card p-5 text-sm">
      <p class="font-medium">Tool calls {{ period() }}</p>
      @if (tools().length) {
        <div class="mt-4 flex flex-wrap items-center gap-6">
          <svg viewBox="0 0 100 100" class="size-32 shrink-0 fill-none" role="img" [attr.aria-label]="allCalls() + ' calls in total'">
            @for (arc of ring(); track arc.id) {
              <circle cx="50" cy="50" r="44" stroke-width="9" transform="rotate(-90 50 50)" [attr.stroke]="arc.paint" [attr.stroke-dasharray]="arc.dash" [attr.stroke-dashoffset]="arc.offset" />
            }
            <text x="50" y="49" text-anchor="middle" class="fill-foreground text-title font-semibold">{{ allCalls() }}</text>
            <text x="50" y="66" text-anchor="middle" class="fill-muted-foreground text-xs">calls</text>
          </svg>
          @if (weakest(); as entry) {
            <p class="min-w-48 flex-1 rounded-lg bg-warning-soft p-3 text-warning">{{ entry.name }} works only {{ entry.success }}% of the time. {{ entry.note }}</p>
          }
        </div>
      }
      <ul class="mt-3 divide-y divide-border">
        @for (entry of tools(); track entry.id; let n = $index) {
          <li class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3">
            <div class="min-w-0">
              <p class="truncate font-mono">{{ entry.name }}</p>
              <span class="mt-1 block h-1.5 rounded-full" [style.width.%]="(entry.calls / largest()) * 100" [style.background]="'var(--chart-' + ((n % 6) + 1) + ')'" aria-hidden="true"></span>
            </div>
            <div class="text-end tabular-nums">
              <p>{{ entry.calls }} calls</p>
              <p [class]="entry.success < 95 ? 'text-danger' : 'text-muted-foreground'">{{ entry.success }}% worked{{ entry.success < 95 ? ', low' : '' }}</p>
            </div>
          </li>
        } @empty {
          <li class="py-3 text-muted-foreground">No calls so far.</li>
        }
      </ul>
    </div>
  `,
})
export class DemoToolUsage {
  readonly tools = input.required<readonly ToolStat[]>();
  readonly period = input('this week');

  protected allCalls(): number {
    return this.tools().reduce((sum, entry) => sum + entry.calls, 0);
  }

  protected weakest(): ToolStat | undefined {
    return [...this.tools()].sort((a, b) => a.success - b.success).find((entry) => entry.success < 95);
  }

  protected ring() {
    const round = 2 * Math.PI * 44;
    let before = 0;
    return this.tools().map((entry, n) => {
      const size = (entry.calls / this.allCalls()) * round;
      const arc = { id: entry.id, paint: `var(--chart-${(n % 6) + 1})`, dash: `${Math.max(size - 2, 1)} ${round}`, offset: -before };
      before += size;
      return arc;
    });
  }

  protected largest(): number {
    return Math.max(1, ...this.tools().map((entry) => entry.calls));
  }
}
