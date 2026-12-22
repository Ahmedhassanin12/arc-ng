import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_TEMPLATES } from '../generated/site/catalog';
import { TemplateThumb } from '../shared/template-thumb';
import { SITE_CONFIG } from '../site.config';

/** Real pages built with Arc-NG. Add customer projects here only when they exist and agree. */
@Component({
  selector: 'app-showcase',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TemplateThumb],
  template: `
    <div class="site-container py-10 lg:py-14">
      <header class="max-w-[68ch]">
        <h1 class="text-figure font-semibold">Showcase</h1>
        <p class="mt-2 text-base/7 text-muted-foreground">
          Pages built with Arc-NG. For now these are our own templates. If you have built something, open an issue on
          <a [href]="site.githubUrl" class="site-link">GitHub</a> with a link and we will add it.
        </p>
      </header>
      <div class="mt-10 grid gap-16">
        @for (template of templates; track template.name) {
          <section class="grid items-start gap-6 lg:grid-cols-[1fr_16rem]" [attr.aria-label]="template.title">
            <div class="overflow-hidden rounded-lg border"><app-template-thumb [name]="template.name" /></div>
            <div>
              <h2 class="text-xl font-semibold">{{ template.title }}</h2>
              <p class="mt-2 text-sm/6 text-muted-foreground">{{ template.description }}</p>
              <p class="mt-4 text-sm/6">Built from {{ template.blocks.length }} blocks by the Arc-NG team.</p>
              <div class="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                <a [href]="'/preview/' + template.name" class="site-link">Open the page</a>
                <a [routerLink]="['/templates', template.name]" class="site-link">See what it uses</a>
              </div>
            </div>
          </section>
        }
      </div>
    </div>
  `,
})
export class Showcase {
  protected readonly site = SITE_CONFIG;
  protected readonly templates = SITE_TEMPLATES;
}
