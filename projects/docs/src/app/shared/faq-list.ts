import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown } from '@ng-icons/lucide';

export interface FaqEntry {
  readonly question: string;
  readonly answer: string;
  readonly link?: { readonly label: string; readonly path: string };
}

/** Questions that open in place. */
@Component({
  selector: 'app-faq-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, RouterLink],
  providers: [provideIcons({ lucideChevronDown })],
  host: { class: 'block divide-y divide-border border-y border-border' },
  template: `
    @for (entry of entries(); track entry.question) {
      <details class="site-unfold group">
        <summary
          class="flex list-none items-center justify-between gap-4 rounded-md py-4 text-base font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden"
        >
          {{ entry.question }}
          <ng-icon
            name="lucideChevronDown"
            class="icon-5 shrink-0 icon-muted-foreground transition-transform duration-(--duration-base) ease-standard group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <p class="max-w-[68ch] pb-5 text-base/7 text-muted-foreground">
          {{ entry.answer }}
          @if (entry.link; as link) {
            <a [routerLink]="link.path" class="site-link text-foreground">{{ link.label }}</a>
          }
        </p>
      </details>
    }
  `,
})
export class FaqList {
  /** Questions and answers. */
  readonly entries = input.required<readonly FaqEntry[]>();
}
