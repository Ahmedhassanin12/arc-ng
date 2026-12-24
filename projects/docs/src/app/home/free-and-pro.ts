import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { SITE_TEMPLATES } from '../generated/site/catalog';
import { TemplateThumb } from '../shared/template-thumb';
import { SITE_COUNTS, itemPath, itemsOf } from '../site-data';
import { SITE_CONFIG } from '../site.config';

/** What is free next to what Pro adds. Pro gets the room, because it holds the bigger pieces. */
@Component({
  selector: 'app-free-and-pro',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, RouterLink, TemplateThumb],
  host: { class: 'grid overflow-hidden rounded-xl border border-border shadow-panel lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]' },
  template: `
    <section class="flex flex-col border-b border-border p-6 sm:p-8 lg:border-e lg:border-b-0" aria-labelledby="plan-free">
      <h3 id="plan-free" class="text-title font-semibold">Free</h3>
      <p class="mt-1 text-base/7 text-muted-foreground">
        All {{ counts.components }} components and {{ counts.freeBlocks }} blocks. MIT licence, for any project.
      </p>
      <ul class="my-6 border-t border-border text-sm max-lg:grid max-lg:grid-cols-2 max-lg:gap-x-6">
        @for (block of free; track block.name) {
          <li class="border-b border-border py-2.5"><a [routerLink]="path(block)" class="site-link">{{ block.title }}</a></li>
        }
      </ul>
      <a hlmBtn variant="outline" class="mt-auto self-start" routerLink="/docs">Install Arc-NG</a>
    </section>

    <section class="flex flex-col bg-card p-6 sm:p-8" aria-labelledby="plan-pro">
      <div class="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div class="max-w-[52ch]">
          <h3 id="plan-pro" class="text-title font-semibold">Pro</h3>
          <p class="mt-1 text-base/7 text-muted-foreground">
            {{ counts.proBlocks }} bigger blocks and {{ counts.templates }} complete dashboards. From &#36;{{ price }}, paid once.
          </p>
        </div>
        <a hlmBtn routerLink="/pro">See Pro</a>
      </div>
      <ul class="mt-6 grid gap-4 sm:grid-cols-3">
        @for (template of templates; track template.name) {
          <li>
            <div class="overflow-hidden rounded-lg border border-border"><app-template-thumb [name]="template.name" /></div>
            <p class="mt-2 text-sm font-medium"><a [routerLink]="['/templates', template.name]" class="site-link">{{ template.title }}</a></p>
          </li>
        }
      </ul>
      <ul class="mt-6 grid grid-cols-2 gap-x-6 border-t border-border text-sm sm:gap-x-8 xl:grid-cols-3">
        @for (block of pro; track block.name) {
          <li class="border-b border-border py-2.5"><a [routerLink]="path(block)" class="site-link">{{ block.title }}</a></li>
        }
      </ul>
    </section>
  `,
})
export class FreeAndPro {
  protected readonly counts = SITE_COUNTS;
  protected readonly free = itemsOf('block').filter((block) => block.tier === 'free');
  protected readonly pro = itemsOf('block').filter((block) => block.tier === 'pro');
  protected readonly templates = SITE_TEMPLATES;
  protected readonly price = SITE_CONFIG.pricing.personal;
  protected readonly path = itemPath;
}
