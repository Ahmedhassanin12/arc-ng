import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTriangleAlert } from '@ng-icons/lucide';

const LIMIT = 200;

/** Independently authored demo-only preview for the `usage-meter` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-usage-meter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideTriangleAlert })],
  host: { class: 'block min-w-0' },
  template: `
    <section class="mx-auto max-w-md rounded-lg border bg-card p-5 text-sm" aria-label="Demo usage">
      <h2 class="font-semibold">Context of this chat</h2>
      <p class="mt-3 text-muted-foreground">
        <span class="text-figure font-semibold text-foreground tabular-nums">{{ sum() }}K</span> of ${LIMIT}K tokens
      </p>
      <div class="mt-3 flex h-2 gap-0.5 overflow-hidden rounded-full bg-accent" aria-hidden="true">
        @for (row of rows(); track row.name) {
          <span class="transition-[width] duration-(--duration-slow) ease-out" [style.width.%]="(row.size / ${LIMIT}) * 100" [style.background]="row.fill"></span>
        }
      </div>
      <dl class="mt-4 grid gap-2">
        @for (row of rows(); track row.name) {
          <div class="flex items-center gap-2">
            <span class="size-2.5 rounded-xs" [style.background]="row.fill" aria-hidden="true"></span>
            <dt class="flex-1">{{ row.name }}</dt>
            <dd class="tabular-nums">{{ row.size }}K</dd>
          </div>
        }
      </dl>
      <p class="mt-4 flex min-h-5 items-center gap-1.5" role="status" [class]="nearlyFull() ? 'text-warning' : 'text-muted-foreground'">
        @if (nearlyFull()) {
          <ng-icon name="lucideTriangleAlert" class="size-4" aria-hidden="true" /> Almost full
        } @else {
          Enough room left
        }
      </p>
      <div class="mt-4 grid grid-cols-2 gap-2">
        <button hlmBtn variant="outline" type="button" [disabled]="files() >= 104" (click)="files.set(files() + 32)">Add a file</button>
        <button hlmBtn [variant]="nearlyFull() ? 'default' : 'outline'" type="button" (click)="files.set(8)">Summarise</button>
      </div>
    </section>
  `,
})
export class DemoUsageMeter {
  protected readonly files = signal(72);
  protected readonly rows = computed(() => [
    { name: 'Messages', size: 46, fill: 'var(--chart-1)' },
    { name: 'Files', size: this.files(), fill: 'var(--chart-2)' },
    { name: 'Tool results', size: 18, fill: 'var(--chart-3)' },
  ]);
  protected readonly sum = computed(() => this.rows().reduce((total, row) => total + row.size, 0));
  protected readonly nearlyFull = computed(() => this.sum() >= LIMIT * 0.8);
}
