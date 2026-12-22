import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_TEMPLATES } from '../generated/site/catalog';
import { TemplateThumb } from '../shared/template-thumb';
import { TierBadge } from '../shared/tier-badge';

/** Every full-page template. */
@Component({
  selector: 'app-templates-index',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TemplateThumb, TierBadge],
  template: `
    <div class="site-container py-10 lg:py-14">
      <header class="max-w-[68ch]">
        <h1 class="text-figure font-semibold">Templates</h1>
        <p class="mt-2 text-base/7 text-muted-foreground">
          {{ templates.length }} complete dashboards made only of Arc-NG blocks, already connected to each other. All are part of Pro.
        </p>
      </header>
      <ul class="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2">
        @for (template of templates; track template.name) {
          <li class="relative">
            <div class="overflow-hidden rounded-lg border"><app-template-thumb [name]="template.name" /></div>
            <h2 class="mt-4 flex items-center gap-2 font-semibold">
              <a
                [routerLink]="['/templates', template.name]"
                class="rounded-lg outline-none after:absolute after:inset-0 after:rounded-lg hover:underline hover:underline-offset-4 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-4 focus-visible:after:ring-offset-background"
                >{{ template.title }}</a
              >
              <app-tier-badge tier="pro" />
            </h2>
            <p class="mt-1 max-w-[60ch] text-sm/6 text-muted-foreground">{{ template.description }}</p>
          </li>
        }
      </ul>
    </div>
  `,
})
export class TemplatesIndex {
  protected readonly templates = SITE_TEMPLATES;
}
