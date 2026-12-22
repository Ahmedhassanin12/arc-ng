import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

let nextId = 0;

/**
 * Small trend line with a soft area fill. Draws itself in on render
 * and redraws when `points` change.
 *
 * @example <arc-sparkline [points]="[4, 6, 5, 9, 12]" tone="success" />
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
      <defs>
        <linearGradient [attr.id]="gradientId" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" [attr.stop-color]="color()" stop-opacity="0.22" />
          <stop offset="100%" [attr.stop-color]="color()" stop-opacity="0" />
        </linearGradient>
      </defs>
      @for (key of [g.line]; track key) {
        <clipPath [attr.id]="clipId">
          <rect
            x="-4" y="-4" [attr.width]="width + 8" [attr.height]="height() + 8"
            class="origin-left [transform-box:fill-box] animate-[arc-reveal_900ms_var(--ease-out)_both]"
          />
        </clipPath>
        <g [attr.clip-path]="'url(#' + clipId + ')'">
          <path [attr.d]="g.area" [attr.fill]="'url(#' + gradientId + ')'" />
          <path
            [attr.d]="g.line"
            fill="none"
            [attr.stroke]="color()"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            vector-effect="non-scaling-stroke"
          />
        </g>
      }
    </svg>
  `,
})
export class ArcSparkline {
  /** Data points, oldest first. An empty array draws nothing; a single point draws a flat line. */
  readonly points = input.required<number[]>();
  /** Color tone, mapped to design tokens. */
  readonly tone = input<'primary' | 'success' | 'danger'>('primary');
  /** Logical height of the drawing (the element itself sizes via CSS). */
  readonly height = input(40);

  protected readonly width = 120;
  private readonly uid = nextId++;
  protected readonly gradientId = `arc-spark-fill-${this.uid}`;
  protected readonly clipId = `arc-spark-clip-${this.uid}`;

  protected readonly color = computed(() => `var(--${this.tone()})`);

  protected readonly geometry = computed(() => {
    const points = this.points();
    if (points.length === 0) return { line: '', area: '' };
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
    const area = `${line} L${this.width},${h} L0,${h} Z`;
    return { line, area };
  });
}
