import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ArcSegmented,
  HlmAvatarImports,
  HlmBadgeImports,
  HlmButtonImports,
  HlmCalendarImports,
  HlmCardImports,
  HlmCheckboxImports,
  HlmLabelImports,
  HlmSliderImports,
  HlmSwitchImports,
} from '@arc-ng/ui';
import { BlockPreview } from '../block-preview';
import { SITE_TEMPLATES } from '../generated/site/catalog';
import { TemplateThumb } from '../shared/template-thumb';
import { TierBadge } from '../shared/tier-badge';
import { SITE_COUNTS } from '../site-data';
import { SITE_CONFIG } from '../site.config';

const PACKING = ['Passport', 'Rain jacket', 'Phone charger'];

/** The three sizes of the library, each on a stage of its own: components, blocks and whole apps. */
@Component({
  selector: 'app-library-stages',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ArcSegmented,
    BlockPreview,
    HlmAvatarImports,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCalendarImports,
    HlmCardImports,
    HlmCheckboxImports,
    HlmLabelImports,
    HlmSliderImports,
    HlmSwitchImports,
    RouterLink,
    TemplateThumb,
    TierBadge,
  ],
  host: { class: 'grid gap-x-6 gap-y-12 lg:grid-cols-2 lg:gap-y-16' },
  template: `
    <article class="min-w-0 lg:col-span-2">
      <div class="site-arcs site-tone-ember site-scene rounded-xl px-4 py-10 sm:px-8 lg:py-16">
        <div class="site-float mx-auto grid max-w-5xl items-start justify-center gap-5 md:grid-cols-2 lg:grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)]">
          <hlm-calendar-range
            class="justify-self-center rounded-lg border border-border bg-card shadow-dialog max-md:order-2 lg:mt-6"
            [startDate]="start()"
            (startDateChange)="start.set($event)"
            [endDate]="end()"
            (endDateChange)="end.set($event)"
          />
          <section hlmCard size="sm" class="shadow-dialog max-md:order-1">
            <div hlmCardHeader>
              <h4 hlmCardTitle>Trip to Lisbon</h4>
              <p hlmCardDescription>Four friends, one plan.</p>
            </div>
            <div hlmCardContent class="grid gap-5">
              <arc-segmented [options]="ways" [(value)]="way" label="How you travel" />
              <div class="grid gap-3 text-sm">
                <div class="flex justify-between">
                  <span id="trip-budget" class="font-medium">Budget for each</span>
                  <span class="text-muted-foreground tabular-nums">\${{ budget()[0] }} to \${{ budget()[1] }}</span>
                </div>
                <hlm-slider [value]="budget()" (valueChange)="budget.set($event)" [min]="0" [max]="1000" [step]="50" aria-labelledby="trip-budget" />
              </div>
              <div class="flex items-center justify-between gap-4">
                <label hlmLabel for="trip-alerts">Tell me when prices drop</label>
                <hlm-switch inputId="trip-alerts" [checked]="alerts()" (checkedChange)="alerts.set($event)" />
              </div>
              <button hlmBtn type="button" [attr.aria-pressed]="saved()" (click)="saved.set(!saved())">{{ saved() ? 'Trip saved' : 'Save trip' }}</button>
            </div>
          </section>
          <section hlmCard size="sm" class="shadow-dialog max-md:hidden md:max-lg:col-span-2 lg:mt-14">
            <div hlmCardHeader>
              <h4 hlmCardTitle>Packing list</h4>
              <p hlmCardDescription>{{ packed().length }} of {{ packing.length }} packed</p>
            </div>
            <div hlmCardContent class="grid gap-4">
              @for (item of packing; track item) {
                <label class="flex cursor-pointer items-center gap-3 text-sm">
                  <hlm-checkbox [checked]="packed().includes(item)" (checkedChange)="pack(item, $event)" />
                  {{ item }}
                </label>
              }
              <div class="flex items-center justify-between gap-3 border-t border-border pt-4">
                <span class="flex -space-x-1">
                  @for (person of ['MP', 'LC', 'HB', 'DK']; track person) {
                    <hlm-avatar size="sm" class="ring-2 ring-card"><span hlmAvatarFallback>{{ person }}</span></hlm-avatar>
                  }
                </span>
                <span hlmBadge>4 going</span>
              </div>
            </div>
          </section>
        </div>
      </div>
      <div class="mt-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h3 class="flex items-center gap-2.5 text-title font-semibold">Components <app-tier-badge tier="free" /></h3>
          <p class="mt-1 max-w-[56ch] text-base/7 text-muted-foreground">{{ counts.components }} small parts, from buttons to calendars. All of them are free.</p>
        </div>
        <a hlmBtn variant="outline" routerLink="/components">Browse components</a>
      </div>
    </article>

    <article class="flex min-w-0 flex-col">
      <div class="site-arcs site-tone-violet site-scene grid flex-1 items-center rounded-xl px-4 py-10 sm:px-10 lg:h-136 lg:flex-none">
        <div class="site-float mx-auto w-full max-w-lg">
          <app-block-preview slug="area-chart-card" class="min-h-80 content-center" />
        </div>
      </div>
      <div class="mt-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h3 class="flex items-center gap-2.5 text-title font-semibold">Blocks</h3>
          <p class="mt-1 text-base/7 text-muted-foreground">{{ counts.blocks }} finished parts, such as charts and chats. {{ counts.blocks - counts.proBlocks }} are free.</p>
        </div>
        <a hlmBtn variant="outline" routerLink="/blocks">Browse blocks</a>
      </div>
    </article>

    <article class="flex min-w-0 flex-col">
      <a
        routerLink="/templates"
        aria-label="See the whole apps"
        class="site-arcs site-tone-lagoon group grid flex-1 items-center rounded-xl px-6 py-10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:px-12 lg:h-136 lg:flex-none"
      >
        <span class="site-float block">
          <!-- A deck: each picture stands a little in front of the one behind it. -->
          <span class="grid pt-16">
            @for (template of deck; track template.name; let index = $index) {
              <span class="site-deck col-start-1 row-start-1 block overflow-hidden rounded-lg border border-border bg-background shadow-dialog" [style.--deck]="deck.length - 1 - index">
                <app-template-thumb [name]="template.name" />
              </span>
            }
          </span>
        </span>
      </a>
      <div class="mt-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h3 class="flex items-center gap-2.5 text-title font-semibold">Whole apps <app-tier-badge tier="pro" /></h3>
          <p class="mt-1 text-base/7 text-muted-foreground">{{ counts.templates }} apps and {{ counts.proBlocks }} more blocks. \${{ price }} once.</p>
        </div>
        <a hlmBtn variant="outline" routerLink="/pro">See Pro</a>
      </div>
    </article>
  `,
})
export class LibraryStages {
  protected readonly counts = SITE_COUNTS;
  protected readonly price = SITE_CONFIG.pricing.personal;
  /** The first one is in front, so it is drawn last. */
  protected readonly deck = [...SITE_TEMPLATES].reverse();

  protected readonly start = signal<Date | undefined>(new Date(2027, 4, 11));
  protected readonly end = signal<Date | undefined>(new Date(2027, 4, 15));
  protected readonly ways = [
    { value: 'train' as const, label: 'Train' },
    { value: 'plane' as const, label: 'Plane' },
    { value: 'car' as const, label: 'Car' },
  ];
  protected readonly way = signal<'train' | 'plane' | 'car' | undefined>('train');
  protected readonly budget = signal([250, 700]);
  protected readonly alerts = signal(true);
  protected readonly saved = signal(false);
  protected readonly packing = PACKING;
  protected readonly packed = signal<readonly string[]>(PACKING.slice(0, 2));

  protected pack(item: string, packed: boolean): void {
    this.packed.update((list) => (packed ? [...list, item] : list.filter((other) => other !== item)));
  }
}
