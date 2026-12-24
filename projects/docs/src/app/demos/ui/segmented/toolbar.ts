import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ArcSegmented, ArcSparkline } from '@arc-ng/ui';

@Component({
  selector: 'app-segmented-toolbar-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented, ArcSparkline],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="w-full max-w-md rounded-lg border border-border bg-card p-4 shadow-panel">
      <div class="flex items-center justify-between gap-3">
        <h4 class="text-sm font-medium">Signups</h4>
        <arc-segmented [options]="ranges" [(value)]="range" label="Range" />
      </div>
      <arc-sparkline class="mt-4 h-20" [points]="points()" />
    </div>
  `,
})
export class SegmentedToolbarExample {
  protected readonly ranges = [
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'year', label: 'Year' },
  ];
  protected readonly range = signal<string | undefined>('month');
  protected readonly points = computed(() => {
    if (this.range() === 'week') return [12, 18, 15, 22, 19, 9, 11];
    if (this.range() === 'month') return [61, 74, 70, 88, 93, 90, 104, 118];
    return [210, 240, 260, 255, 310, 340, 390, 420, 415, 470, 520, 560];
  });
}
