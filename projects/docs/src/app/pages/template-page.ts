import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { SITE_TEMPLATES } from '../generated/site/catalog';
import { PageHeader } from '../shared/page-header';
import { PreviewFrame } from '../shared/preview-frame';
import { TierBadge } from '../shared/tier-badge';
import { findItem, itemPath } from '../site-data';
import { NotFound } from './not-found';

/** Page of one template. */
@Component({
  selector: 'app-template-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NotFound, PageHeader, PreviewFrame, RouterLink, TierBadge],
  template: `
    @if (template(); as template) {
      <app-page-header [title]="template.title" [text]="template.description">
        <app-tier-badge headerBadge tier="pro" />
        <a hlmBtn routerLink="/pro" fragment="early-access">Request Early Access</a>
      </app-page-header>
      <article class="site-container py-8">
        <app-preview-frame class="block" [name]="template.name" [title]="template.title" [minHeight]="800" [fixedHeight]="true" />
        <p class="mt-3 text-sm text-muted-foreground">Pro blocks in this preview are simplified demos.</p>

        <div class="mt-12 grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
          <section aria-labelledby="blocks">
            <h2 id="blocks" class="mb-2 text-title font-semibold">Blocks it uses</h2>
            <ul class="divide-y divide-border">
              @for (block of blocks(); track block.name) {
                <li class="grid gap-x-6 py-3 text-sm/6 sm:grid-cols-[10rem_1fr]">
                  <span><a [routerLink]="path(block)" class="site-link font-medium">{{ block.title }}</a></span>
                  <span class="text-muted-foreground">{{ block.summary }}</span>
                </li>
              }
            </ul>
          </section>
          <section aria-labelledby="wiring">
            <h2 id="wiring" class="text-title font-semibold">How it fits together</h2>
            <p class="mt-3 max-w-[68ch] text-base/7">{{ template.wiring }}</p>
            <a target="_blank" rel="noopener" [href]="'/templates/' + template.name + '.md'" class="site-link mt-4 inline-block text-sm">View as Markdown</a>
          </section>
        </div>
      </article>
    } @else {
      <app-not-found />
    }
  `,
})
export class TemplatePage {
  /** Template name from the address. */
  readonly slug = input.required<string>();

  protected readonly template = computed(() => SITE_TEMPLATES.find((template) => template.name === this.slug()));
  protected readonly blocks = computed(() =>
    (this.template()?.blocks ?? []).map(findItem).filter((item) => item !== undefined),
  );
  protected readonly path = itemPath;

  constructor() {
    const meta = inject(Meta);
    effect(() => {
      const template = this.template();
      if (template) meta.updateTag({ name: 'description', content: template.description });
    });
  }
}
