import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArcSegmented } from '@arc-ng/ui';
import { SITE_TEMPLATES } from '../generated/site/catalog';
import { PageHeader } from '../shared/page-header';
import { PreviewFrame } from '../shared/preview-frame';
import { TEMPLATE_SCREENS } from '../shared/template-screens';
import { TemplateThumb } from '../shared/template-thumb';
import { SITE_CONFIG } from '../site.config';
import { findItem, itemPath } from '../site-data';

/** Screens shown below the live app. */
const GALLERY: Readonly<Record<string, readonly string[]>> = {
  'saas-admin': ['Customers', 'Plan and usage'],
  analytics: ['Ask Pulse', 'Exports'],
  crm: ['Deals', 'New deal'],
  'ai-workspace': ['Agent runs', 'Approvals'],
};

/** Real pages built with Arc-NG. Add customer projects here only when they exist and agree. */
@Component({
  selector: 'app-showcase',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcSegmented, PageHeader, PreviewFrame, RouterLink, TemplateThumb],
  template: `
    <app-page-header
      title="Showcase"
      [text]="templates.length + ' whole apps made of these blocks, running live. Open a customer, move a deal or approve an agent run. Pro blocks are simplified here.'"
    />
    <div class="site-container py-8">
      <section #stage class="scroll-mt-20" aria-label="Live app">
        <app-preview-frame
          [name]="name()"
          [title]="template().title"
          [screen]="screen()"
          [minHeight]="800"
          [fixedHeight]="true"
        >
          <arc-segmented
            frameTools
            label="App"
            [options]="options"
            [value]="name()"
            (valueChange)="$event && open($event)"
          />
        </app-preview-frame>
        <!-- All templates stay in one place, so the page keeps its height. -->
        <div class="mt-6 grid">
          @for (item of templates; track item.name) {
            <div
              class="col-start-1 row-start-1 grid content-start gap-x-16 gap-y-4 lg:grid-cols-[2fr_3fr]"
              [class.invisible]="item.name !== name()"
              [attr.inert]="item.name === name() ? null : ''"
            >
              <div>
                <h2 class="text-title font-semibold">{{ item.title }}</h2>
                <p class="mt-2 max-w-[60ch] text-sm/6 text-muted-foreground">
                  {{ item.description }}
                </p>
                <div class="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  <a [routerLink]="['/templates', item.name]" class="site-link">How it is built</a>
                  <a [href]="'/preview/' + item.name" target="_blank" class="site-link"
                    >Open in a new tab</a
                  >
                </div>
              </div>
              <div>
                <h3 class="text-sm font-medium">{{ item.blocks.length }} blocks</h3>
                <ul class="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm/6">
                  @for (block of item.items; track block.name) {
                    <li>
                      <a [routerLink]="path(block)" class="site-link">{{ block.title }}</a>
                    </li>
                  }
                </ul>
              </div>
            </div>
          }
        </div>
      </section>

      <section class="mt-16 border-t border-border pt-12" aria-labelledby="screens">
        <h2 id="screens" class="text-figure font-semibold">More screens</h2>
        <p class="mt-2 text-base/7 text-muted-foreground">Choose one to use it above.</p>
        <ul class="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          @for (shot of screens; track shot.template + shot.screen) {
            <li class="relative">
              <div class="overflow-hidden rounded-lg border border-border">
                <app-template-thumb [name]="shot.template" [screen]="shot.screen" />
              </div>
              <button
                type="button"
                class="mt-3 cursor-pointer rounded-lg text-start text-sm font-medium outline-none after:absolute after:inset-0 after:rounded-lg hover:underline hover:underline-offset-4 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-4 focus-visible:after:ring-offset-background"
                (click)="open(shot.template, shot.screen, true)"
              >
                {{ shot.screen }}
              </button>
              <p class="text-sm text-muted-foreground">{{ shot.title }}</p>
            </li>
          }
        </ul>
      </section>

      <section class="mt-16 border-t border-border pt-12" aria-labelledby="yours">
        <h2 id="yours" class="text-title font-semibold">Built something with Arc-NG?</h2>
        <p class="mt-2 max-w-[60ch] text-base/7 text-muted-foreground">
          Open an issue on <a target="_blank" rel="noopener" [href]="site.githubUrl" class="site-link">GitHub</a> with a link, and
          we will add it here.
        </p>
      </section>
    </div>
  `,
})
export class Showcase {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly preview = viewChild.required(PreviewFrame);

  protected readonly site = SITE_CONFIG;
  protected readonly path = itemPath;
  protected readonly templates = SITE_TEMPLATES.map((template) => ({
    ...template,
    items: template.blocks.map(findItem).filter((item) => item !== undefined),
  }));
  protected readonly options = SITE_TEMPLATES.map(({ name, title }) => ({
    value: name,
    label: title,
  }));
  protected readonly name = signal(SITE_TEMPLATES[0].name);
  protected readonly screen = signal<string | undefined>(undefined);
  protected readonly template = computed(
    () => this.templates.find(({ name }) => name === this.name()) ?? this.templates[0],
  );
  protected readonly screens = SITE_TEMPLATES.flatMap(({ name, title }) =>
    (GALLERY[name] ?? []).map((screen) => ({ template: name, title, screen })),
  );

  protected open(name: string, screen = TEMPLATE_SCREENS[name]?.[0], scroll = false): void {
    if (screen && name === this.name() && screen === this.screen()) this.preview().show(screen);
    this.name.set(name);
    this.screen.set(screen);
    if (scroll && this.isBrowser) {
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.stage().nativeElement.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    }
  }
}
