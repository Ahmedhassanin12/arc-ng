import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BlockPreview } from '../block-preview';
import { findItem, itemPath } from '../site-data';
import { TierBadge } from './tier-badge';

const HIGHLIGHTS = [
  { name: 'audit-log', span: 'lg:col-span-3' },
  { name: 'notifications-inbox', span: 'lg:col-span-2' },
  { name: 'permissions-matrix', span: 'lg:col-span-5' },
  { name: 'kanban-board', span: 'lg:col-span-5' },
  { name: 'date-range-picker', span: 'lg:col-span-2' },
  { name: 'file-upload', span: 'lg:col-span-3' },
].flatMap(({ name, span }) => {
  const item = findItem(name);
  return item ? [{ item, span }] : [];
});

/** Six Pro blocks, live, laid out like a dashboard. */
@Component({
  selector: 'app-pro-highlights',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BlockPreview, RouterLink, TierBadge],
  host: { class: 'site-highlights grid gap-x-6 gap-y-10 lg:grid-cols-5' },
  template: `
    @for (highlight of highlights; track highlight.item.name) {
      <section class="flex min-w-0 flex-col" [class]="highlight.span" [attr.aria-label]="highlight.item.title">
        <h3 class="flex items-center gap-2 pb-3 text-sm font-medium">
          <a [routerLink]="path(highlight.item)" class="rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">{{ highlight.item.title }}</a>
          <app-tier-badge tier="pro" />
        </h3>
        @defer (on viewport; hydrate on viewport) {
          <!-- Examples keep to a narrow column on their own page, but fill their place here. -->
          <app-block-preview class="grid flex-1 [&>*]:w-full [&>*]:max-w-none" [slug]="highlight.item.name" />
        } @placeholder {
          <div class="min-h-96"></div>
        }
      </section>
    }
  `,
})
export class ProHighlights {
  protected readonly highlights = HIGHLIGHTS;
  protected readonly path = itemPath;
}
