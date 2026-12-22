import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { SITE_TEMPLATES } from '../generated/site/catalog';
import { PreviewFrame } from '../shared/preview-frame';
import { TierBadge } from '../shared/tier-badge';
import { findItem, itemPath } from '../site-data';
import { NotFound } from './not-found';

/** Page of one template. */
@Component({
  selector: 'app-template-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NotFound, PreviewFrame, RouterLink, TierBadge],
  template: `
    @if (template(); as template) {
      <article class="site-container py-10 lg:py-14">
        <header class="flex flex-wrap items-end justify-between gap-6">
          <div class="max-w-[68ch]">
            <div class="flex items-center gap-3">
              <h1 class="text-figure font-semibold">{{ template.title }}</h1>
              <app-tier-badge tier="pro" />
            </div>
            <p class="mt-2 text-base/7 text-muted-foreground">{{ template.description }}</p>
          </div>
          <a hlmBtn routerLink="/pricing">Get Pro</a>
        </header>

        <app-preview-frame class="mt-8" [name]="template.name" [title]="template.title" [minHeight]="800" [fixedHeight]="true">
          <a [href]="'/preview/' + template.name" class="site-link ms-auto text-sm">Open full screen</a>
        </app-preview-frame>
        <p class="mt-3 text-sm text-muted-foreground">Pro blocks in this preview are simplified demos.</p>

        <div class="mt-12 grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
          <section aria-labelledby="blocks">
            <h2 id="blocks" class="mb-2 text-xl font-semibold">Blocks it uses</h2>
            <ul class="divide-y">
              @for (block of blocks(); track block.name) {
                <li class="grid gap-x-6 py-3 text-sm/6 sm:grid-cols-[10rem_1fr]">
                  <span><a [routerLink]="path(block)" class="site-link font-medium">{{ block.title }}</a></span>
                  <span class="text-muted-foreground">{{ block.summary }}</span>
                </li>
              }
            </ul>
          </section>
          <section aria-labelledby="wiring">
            <h2 id="wiring" class="text-xl font-semibold">How it fits together</h2>
            <p class="mt-3 max-w-[68ch] text-base/7">{{ template.wiring }}</p>
            <a [href]="'/templates/' + template.name + '.md'" class="site-link mt-4 inline-block text-sm">View as Markdown</a>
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
