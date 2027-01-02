import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DEFAULT_TOOLTIP_CONTENT_CLASSES, DEFAULT_TOOLTIP_SVG_CLASS, tooltipPositionVariants } from '@arc-ng/ui/tooltip';
import { hlm } from '@arc-ng/ui/utils';
import { BrnTooltip, provideBrnTooltipDefaultOptions } from '@spartan-ng/brain/tooltip';

/** A small badge beside the name of a Pro block. Pointing at it shows the word. */
@Component({
  selector: 'app-pro-mark',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BrnTooltip],
  providers: [
    // Small and dark gray in both modes: `dark` picks the dark tokens for the tooltip alone.
    provideBrnTooltipDefaultOptions({
      tooltipContentClasses: hlm(DEFAULT_TOOLTIP_CONTENT_CLASSES, 'dark bg-accent px-2 py-1 text-xs font-medium text-foreground'),
      svgClasses: hlm(DEFAULT_TOOLTIP_SVG_CLASS, 'dark bg-accent fill-accent'),
      arrowClasses: (position) => hlm(tooltipPositionVariants({ position })),
    }),
  ],
  host: { class: 'inline-flex shrink-0' },
  template: `
    <!-- The padding makes the small badge easier to point at. -->
    <span class="-m-1.5 inline-flex p-1.5" brnTooltip="Pro" position="right">
      <svg class="size-4" viewBox="0 0 24 24" aria-hidden="true">
        <path
          class="fill-[color-mix(in_oklab,var(--brand),white_16%)]"
          d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
        />
        <path class="fill-none stroke-brand-foreground" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="m8.5 12.2 2.4 2.4 4.8-4.9" />
      </svg>
      <span class="sr-only">Pro</span>
    </span>
  `,
})
export class ProMark {}
