import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_TEMPLATES } from '../generated/site/catalog';
import { TEMPLATE_SCREENS } from '../shared/template-screens';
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
          {{ templates.length }} complete dashboards made only of Arc-NG blocks, already connected
          to each other. All are part of Pro.
        </p>
      </header>
      <ul class="mt-10 grid gap-y-16">
        @for (template of templates; track template.name) {
          <li class="relative grid gap-x-10 gap-y-4 lg:grid-cols-[1fr_20rem]">
            <div class="overflow-hidden rounded-lg border border-border">
              <app-template-thumb [name]="template.name" />
            </div>
            <div>
              <h2 class="flex items-center gap-2 font-semibold">
                <a
                  [routerLink]="['/templates', template.name]"
                  class="rounded-lg outline-none after:absolute after:inset-0 after:rounded-lg hover:underline hover:underline-offset-4 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-4 focus-visible:after:ring-offset-background"
                  >{{ template.title }}</a
                >
                <app-tier-badge tier="pro" />
              </h2>
              <p class="mt-1 max-w-[60ch] text-sm/6 text-muted-foreground">
                {{ template.description }}
              </p>
              <dl class="mt-5 divide-y divide-border border-y border-border text-sm/6">
                <div class="grid grid-cols-[5rem_1fr] gap-4 py-3">
                  <dt class="text-muted-foreground">Screens</dt>
                  <dd>{{ screens[template.name].join(', ') }}</dd>
                </div>
                <div class="grid grid-cols-[5rem_1fr] gap-4 py-3">
                  <dt class="text-muted-foreground">Blocks</dt>
                  <dd class="tabular-nums">{{ template.blocks.length }}</dd>
                </div>
              </dl>
            </div>
          </li>
        }
      </ul>
    </div>
  `,
})
export class TemplatesIndex {
  protected readonly templates = SITE_TEMPLATES;
  protected readonly screens = TEMPLATE_SCREENS;
}
