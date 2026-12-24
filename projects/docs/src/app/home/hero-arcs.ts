import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Fine arcs behind the headline, like the one in the logo. They draw themselves once, with CSS only. */
@Component({
  selector: 'app-hero-arcs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'pointer-events-none absolute inset-0 -z-10 overflow-hidden', 'aria-hidden': 'true' },
  styles: `
    svg {
      mask-image: linear-gradient(to right, transparent 15%, black 35%, black 65%, transparent 85%);
    }
    path {
      stroke-dasharray: 1;
      animation: draw 1100ms var(--ease-standard) backwards;
      animation-delay: calc(var(--i) * 70ms);
    }
    @keyframes draw {
      from { stroke-dashoffset: 1; }
    }
    @media (prefers-reduced-motion: reduce) {
      path { animation: none; }
    }
  `,
  template: `
    <svg viewBox="0 0 3600 1000" fill="none" class="absolute start-1/2 bottom-0 h-full w-auto max-w-none -translate-x-1/2 rtl:translate-x-1/2">
      @for (arc of arcs; track arc.radius; let i = $index) {
        <path
          pathLength="1"
          vector-effect="non-scaling-stroke"
          [attr.d]="arc.path"
          [class]="arc.marked ? 'site-logo-mark opacity-60 dark:opacity-100' : 'text-outline'"
          [style.--i]="i"
          stroke="currentColor"
        />
      }
    </svg>
  `,
})
export class HeroArcs {
  /** They grow with the height of the introduction, and the smallest one still passes around the text. */
  protected readonly arcs = [950, 1110, 1270, 1430, 1590, 1750].map((radius) => ({
    radius,
    marked: radius === 950,
    path: `M${1800 - radius} 1000a${radius} ${radius} 0 0 1 ${radius * 2} 0`,
  }));
}
