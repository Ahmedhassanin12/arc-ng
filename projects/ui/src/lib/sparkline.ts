import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Small trend line in neutral grey, with a coloured dot on the latest point.
 *
 * @example <arc-sparkline [points]="[4, 6, 5, 9, 12]" />
 */
@Component({
  selector: 'arc-sparkline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    @let g = geometry();
    <svg
      [attr.viewBox]="'0 0 ' + width + ' ' + height()"
      preserveAspectRatio="none"
      class="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <path
        [attr.d]="g.line"
        fill="none"
        stroke="var(--chart-past)"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
      <!-- A zero-length line stays round when the drawing is stretched. -->
      <path
        data-slot="latest"
        [attr.d]="g.latest"
        fill="none"
        [attr.stroke]="color()"
        stroke-width="7"
        stroke-linecap="round"
        vector-effect="non-scaling-stroke"
      />
    </svg>
  `,
})
export class ArcSparkline {
  /** Data points, oldest first. An empty array draws nothing; a single point draws a flat line. */
  readonly points = input.required<number[]>();
  /** Colour of the latest point, mapped to design tokens. */
  readonly tone = input<'primary' | 'success' | 'danger'>('primary');
  /** Logical height of the drawing (the element itself sizes via CSS). */
  readonly height = input(40);

  protected readonly width = 120;

  protected readonly color = computed(() => `var(--${this.tone()})`);

  protected readonly geometry = computed(() => {
    const points = this.points();
    if (points.length === 0) return { line: '', latest: '' };
    const pts = points.length === 1 ? [points[0], points[0]] : points;
    const h = this.height();
    const pad = 4;
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const range = max - min || 1;
    const stepX = this.width / Math.max(1, pts.length - 1);
    const coords = pts.map((v, i) => ({
      x: i * stepX,
      y: pad + (1 - (v - min) / range) * (h - pad * 2),
    }));

    // Smooth curve via Catmull-Rom → cubic Bézier.
    let line = `M${coords[0].x},${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i - 1] ?? coords[i];
      const p1 = coords[i];
      const p2 = coords[i + 1];
      const p3 = coords[i + 2] ?? p2;
      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;
      line += ` C${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
    }
    const last = coords[coords.length - 1];
    return { line, latest: `M${last.x},${last.y}h0` };
  });
}
