import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui';
import { SITE_TEMPLATES } from '../generated/site/catalog';
import { PlanComparison } from '../shared/plan-comparison';
import { ProHighlights } from '../shared/pro-highlights';
import { TemplateThumb } from '../shared/template-thumb';
import { SITE_COUNTS, itemPath, itemsOf } from '../site-data';

/** Everything a Pro licence adds. */
@Component({
  selector: 'app-pro-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, PlanComparison, ProHighlights, RouterLink, TemplateThumb],
  template: `
    <div class="site-container grid gap-20 py-10 lg:gap-24 lg:py-14">
      <header class="flex flex-wrap items-end justify-between gap-6">
        <div class="max-w-[68ch]">
          <h1 class="text-figure font-semibold">Arc-NG Pro</h1>
          <p class="mt-2 text-base/7 text-muted-foreground">
            {{ counts.proBlocks }} more blocks and {{ counts.templates }} complete dashboards. Pay once, keep the code.
          </p>
        </div>
        <a hlmBtn routerLink="/pricing">See prices</a>
      </header>

      <section aria-labelledby="all">
        <h2 id="all" class="text-title font-semibold">What you get</h2>
        <ul class="mt-4 grid gap-x-10 border-t border-border sm:grid-cols-2">
          @for (block of blocks; track block.name) {
            <li class="border-b border-border py-4 text-sm/6">
              <a [routerLink]="path(block)" class="site-link font-medium">{{ block.title }}</a>
              <p class="mt-1 text-muted-foreground">{{ block.summary }}</p>
            </li>
          }
        </ul>
      </section>

      <section aria-labelledby="try">
        <h2 id="try" class="text-title font-semibold">Try six of them</h2>
        <p class="mt-2 mb-8 max-w-[60ch] text-base/7 text-muted-foreground">
          These are simplified demos. The Pro blocks have more options, listed on each page.
        </p>
        <app-pro-highlights />
      </section>

      <section aria-labelledby="templates">
        <h2 id="templates" class="text-title font-semibold">Templates</h2>
        <ul class="mt-6 grid gap-8 md:grid-cols-3">
          @for (template of templates; track template.name) {
            <li>
              <div class="overflow-hidden rounded-lg border border-border"><app-template-thumb [name]="template.name" /></div>
              <h3 class="mt-3 text-sm font-medium"><a [routerLink]="['/templates', template.name]" class="site-link">{{ template.title }}</a></h3>
              <p class="mt-1 text-sm/6 text-muted-foreground">{{ template.description }}</p>
            </li>
          }
        </ul>
      </section>

      <section aria-labelledby="compare" class="max-w-4xl">
        <h2 id="compare" class="mb-4 text-title font-semibold">Free and Pro</h2>
        <app-plan-comparison />
      </section>
    </div>
  `,
})
export class ProPage {
  protected readonly counts = SITE_COUNTS;
  protected readonly blocks = itemsOf('block').filter((block) => block.tier === 'pro');
  protected readonly templates = SITE_TEMPLATES;
  protected readonly path = itemPath;
}
