import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE_TEMPLATES } from '../generated/site/catalog';
import { TemplateThumb } from './template-thumb';

/** The finished apps of Pro, the first one large. Each picture is one link to its page. */
@Component({
  selector: 'app-pro-apps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TemplateThumb],
  host: { class: 'block' },
  template: `
    <ul class="grid gap-4 md:grid-cols-2 lg:grid-cols-[2fr_1fr] lg:grid-rows-2">
      @for (template of templates; track template.name; let first = $first) {
        <li [class]="first ? 'md:max-lg:col-span-2 lg:row-span-2' : ''">
          <a
            [routerLink]="['/templates', template.name]"
            class="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-background shadow-panel outline-none transition-colors duration-(--duration-base) hover:border-input focus-visible:ring-2 focus-visible:ring-ring"
          >
            <!-- The two smaller ones show their upper half, so both columns end on one line. -->
            <div class="overflow-hidden border-b border-border" [class]="first ? '' : 'lg:aspect-[2.4]'"><app-template-thumb [name]="template.name" /></div>
            <span class="flex flex-1 items-start justify-between gap-4 p-4 sm:px-5">
              <span>
                <span class="block font-semibold" [class.text-title]="first">{{ template.title }}</span>
                <span class="mt-1 block text-sm/6 text-muted-foreground">{{ template.description }}</span>
              </span>
              <span class="flex h-8 shrink-0 items-center rounded-md border border-outline px-2.5 text-sm font-medium transition-colors duration-(--duration-base) group-hover:bg-accent">View app</span>
            </span>
          </a>
        </li>
      }
    </ul>
  `,
})
export class ProApps {
  protected readonly templates = SITE_TEMPLATES;
}
