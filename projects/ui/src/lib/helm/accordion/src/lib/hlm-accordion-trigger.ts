import { ChangeDetectionStrategy, Component, input, numberAttribute } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown } from '@ng-icons/lucide';
import { BrnAccordionHeader, BrnAccordionTrigger } from '@spartan-ng/brain/accordion';

/** The title of an item: a button inside a heading. Put only text and icons in it, no other button or link. */
@Component({
  selector: 'hlm-accordion-trigger',
  exportAs: 'hlmAccordionTrigger',
  imports: [BrnAccordionHeader, BrnAccordionTrigger, NgIcon],
  providers: [provideIcons({ lucideChevronDown })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <h3 brnAccordionHeader class="flex" [attr.aria-level]="level()">
      <button
        brnAccordionTrigger
        type="button"
        data-slot="accordion-trigger"
        class="group/accordion-trigger flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-4 px-4 py-3 text-start font-medium outline-none transition-colors duration-(--duration-fast) hover:bg-hover active:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-disabled:pointer-events-none aria-disabled:opacity-50 pointer-coarse:min-h-11"
      >
        <span class="min-w-0 flex-1 wrap-break-word"><ng-content /></span>
        <ng-icon
          name="lucideChevronDown"
          aria-hidden="true"
          class="icon-4 icon-muted-foreground shrink-0 transition-transform duration-(--duration-base) ease-standard group-aria-expanded/accordion-trigger:rotate-180"
        />
      </button>
    </h3>
  `,
})
export class HlmAccordionTrigger {
  /** Level of the heading, so it follows the heading above the accordion. */
  public readonly level = input(3, { transform: numberAttribute });
}
