import { Dir } from '@angular/cdk/bidi';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import {
  ArcCountUp,
  ArcMetricDelta,
  ArcSegmented,
  ArcSparkline,
  HlmAvatarImports,
  HlmBadgeImports,
  HlmButtonImports,
  HlmCardImports,
  HlmCheckboxImports,
  HlmInputGroupImports,
  HlmInputImports,
  HlmLabelImports,
  HlmSliderImports,
  HlmSwitchImports,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMail, lucidePlus } from '@ng-icons/lucide';
import { ArabicText } from '../shared/arabic/arabic-text';
import { CodeBlock } from '../shared/code-block';
import { ThemeService } from '../theme.service';

type ThemeName = 'light' | 'dark';
type Shade = readonly [primary: string, hover: string, text: string];

interface Brand {
  readonly id: string;
  readonly name: string;
  readonly light: Shade;
  readonly dark: Shade;
}

/** Text on every colour is at least 4.5:1. */
export const BRANDS: readonly Brand[] = [
  { id: 'ink', name: 'Ink', light: ['0.18 0 0', '0.36 0 0', '0.985 0 0'], dark: ['0.945 0 0', '0.85 0 0', '0.16 0 0'] },
  { id: 'indigo', name: 'Indigo', light: ['0.5 0.19 270', '0.44 0.19 270', '0.985 0 0'], dark: ['0.74 0.12 275', '0.8 0.1 275', '0.16 0 0'] },
  { id: 'green', name: 'Green', light: ['0.48 0.11 155', '0.42 0.1 155', '0.985 0 0'], dark: ['0.8 0.15 155', '0.86 0.12 155', '0.16 0 0'] },
  { id: 'orange', name: 'Orange', light: ['0.53 0.14 45', '0.47 0.13 45', '0.985 0 0'], dark: ['0.78 0.14 55', '0.84 0.11 60', '0.16 0 0'] },
];

const RADII = [
  { value: '0.375rem', label: 'Tight' },
  { value: '0.75rem', label: 'Soft' },
  { value: '1.125rem', label: 'Round' },
];

const PEOPLE = [
  { initials: 'MP', name: 'Maya Patel', role: 'Owner' },
  { initials: 'LC', name: 'Liam Chen', role: 'Admin' },
  { initials: 'HB', name: 'Hannah Brooks', role: 'Viewer' },
] as const;

const REPORTS = {
  week: { value: 12_480, delta: 0.084, trend: [8, 9, 8.5, 10, 11, 10.6, 12.4] },
  month: { value: 48_210, delta: 0.126, trend: [38, 41, 40, 43, 45, 44, 48] },
  year: { value: 412_900, delta: 0.231, trend: [22, 25, 28, 31, 36, 41, 48] },
};

/** Change the brand colour, corners, theme and direction, and watch real components follow. */
@Component({
  selector: 'app-brand-playground',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ArcCountUp,
    ArcMetricDelta,
    ArcSegmented,
    ArcSparkline,
    CodeBlock,
    Dir,
    HlmAvatarImports,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmCheckboxImports,
    HlmInputGroupImports,
    HlmInputImports,
    HlmLabelImports,
    HlmSliderImports,
    HlmSwitchImports,
    NgIcon,
  ],
  providers: [provideIcons({ lucideMail, lucidePlus })],
  host: { class: 'grid gap-8 lg:grid-cols-[27rem_minmax(0,1fr)] lg:gap-12' },
  template: `
    <div class="flex min-w-0 flex-col gap-6">
      <fieldset>
        <legend class="text-sm font-medium">Brand colour</legend>
        <div class="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-4">
          @for (option of brands; track option.id) {
            <label
              class="flex cursor-pointer items-center gap-2.5 rounded-md border border-outline px-2.5 py-2 text-sm transition-colors duration-(--duration-fast) hover:bg-muted has-checked:border-primary has-checked:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring pointer-coarse:min-h-11"
            >
              <input type="radio" name="brand" class="sr-only" [checked]="option === brand()" (change)="brand.set(option)" />
              <span class="size-4 rounded-full" [style.background]="'oklch(' + option[theme()][0] + ')'" aria-hidden="true"></span>
              {{ option.name }}
            </label>
          }
        </div>
      </fieldset>
      <div>
        <p class="mb-2 text-sm font-medium" aria-hidden="true">Corners</p>
        <arc-segmented class="w-full" [options]="radii" [(value)]="radius" label="Corners" />
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <p class="mb-2 text-sm font-medium" aria-hidden="true">Theme</p>
          <arc-segmented class="w-full" [options]="themes" [value]="theme()" (valueChange)="chosenTheme.set($event)" label="Theme of the sample" />
        </div>
        <div>
          <p class="mb-2 text-sm font-medium" aria-hidden="true">Direction</p>
          <arc-segmented class="w-full" [options]="directions" [(value)]="direction" label="Reading direction of the sample" />
        </div>
      </div>
      <app-code-block [code]="css()" language="css" label="styles.css" />
    </div>

    <div
      class="site-scene grid min-w-0 content-center rounded-xl border border-border bg-background p-4 text-foreground transition-colors duration-(--duration-slow) sm:p-8"
      [class]="theme()"
      [dir]="direction() ?? 'ltr'"
      [style.--primary]="shade()[0]"
      [style.--primary-hover]="shade()[1]"
      [style.--primary-foreground]="shade()[2]"
      [style.--radius]="radius()"
    >
      <div class="grid gap-4 xl:grid-cols-2">
        <section hlmCard size="sm">
          <div hlmCardHeader>
            <h3 hlmCardTitle>Spending alert</h3>
            <p hlmCardDescription>Email the owners before the limit is reached.</p>
          </div>
          <form hlmCardContent class="grid gap-5" (submit)="save($event)">
            <div class="flex items-center justify-between gap-4">
              <label hlmLabel for="brand-alert">Send alerts</label>
              <hlm-switch inputId="brand-alert" [checked]="alerts()" (checkedChange)="alerts.set($event); saved.set(false)" />
            </div>
            <div class="grid gap-3">
              <div class="flex justify-between text-sm">
                <span class="font-medium">Monthly limit</span>
                <span class="tabular-nums">&#36;{{ limit() }}</span>
              </div>
              <hlm-slider aria-label="Monthly limit" [min]="50" [max]="500" [step]="10" [value]="[limit()]" (valueChange)="setLimit($event)" />
            </div>
            <div class="flex items-center gap-3">
              <button hlmBtn type="submit">Save alert</button>
              <span class="text-sm text-muted-foreground" role="status">{{ saved() ? 'Saved. We email you at $' + limit() + '.' : '' }}</span>
            </div>
          </form>
        </section>

        <section hlmCard size="sm">
          <div hlmCardHeader>
            <h3 hlmCardTitle>Revenue report</h3>
            <p hlmCardDescription>Compared with the period before.</p>
          </div>
          <div hlmCardContent class="grid gap-4">
            <arc-segmented [options]="ranges" [(value)]="range" label="Report period" />
            <div>
              <p class="flex items-baseline gap-2">
                <arc-count-up class="text-figure font-semibold" [value]="report().value" format="currency" />
                <arc-metric-delta [value]="report().delta" />
              </p>
              <arc-sparkline class="mt-3 h-12 pe-1" [points]="report().trend" />
            </div>
          </div>
        </section>

        <section hlmCard size="sm" class="xl:col-span-2">
          <div hlmCardHeader>
            <h3 hlmCardTitle>People</h3>
            <p hlmCardDescription>Three of five seats are in use.</p>
          </div>
          <div hlmCardContent class="grid gap-4">
            <form class="flex flex-wrap gap-2" (submit)="invite($event)">
              <hlm-input-group class="min-w-48 flex-1">
                <input hlmInputGroupInput type="email" name="email" placeholder="name@company.com" aria-label="Email address" autocomplete="off" required />
                <hlm-input-group-addon><ng-icon name="lucideMail" aria-hidden="true" /></hlm-input-group-addon>
              </hlm-input-group>
              <button hlmBtn type="submit"><ng-icon name="lucidePlus" aria-hidden="true" />Send invite</button>
            </form>
            <ul class="divide-y divide-border border-y border-border text-sm">
              @for (person of people; track person.name) {
                <li class="flex items-center gap-3 py-2.5">
                  <hlm-avatar size="sm"><span hlmAvatarFallback>{{ person.initials }}</span></hlm-avatar>
                  <span class="flex-1 font-medium">{{ person.name }}</span>
                  <span hlmBadge [variant]="person.role === 'Owner' ? 'default' : 'secondary'">{{ person.role }}</span>
                </li>
              }
            </ul>
            <p class="min-h-5 text-sm text-muted-foreground" role="status">{{ invited() ? 'Invite sent to ' + invited() + ' in this demo. No email left your browser.' : '' }}</p>
          </div>
        </section>
      </div>
    </div>
  `,
})
export class BrandPlayground {
  private readonly site = inject(ThemeService);

  protected readonly brands = BRANDS;
  protected readonly radii = RADII;
  protected readonly people = PEOPLE;
  protected readonly themes = [
    { value: 'dark' as const, label: 'Dark' },
    { value: 'light' as const, label: 'Light' },
  ];
  protected readonly directions = [
    { value: 'ltr' as const, label: 'LTR' },
    { value: 'rtl' as const, label: 'RTL' },
  ];
  protected readonly ranges = [
    { value: 'week' as const, label: 'Week' },
    { value: 'month' as const, label: 'Month' },
    { value: 'year' as const, label: 'Year' },
  ];

  protected readonly brand = signal(BRANDS[1]);
  protected readonly radius = signal<string | undefined>('0.75rem');
  protected readonly chosenTheme = signal<ThemeName | undefined>(undefined);
  protected readonly theme = computed<ThemeName>(() => this.chosenTheme() ?? (this.site.dark() ? 'dark' : 'light'));
  protected readonly direction = signal<'ltr' | 'rtl' | undefined>('ltr');
  protected readonly shade = computed(() => this.brand()[this.theme()].map((value) => `oklch(${value})`));
  protected readonly css = computed(() => {
    const { light, dark } = this.brand();
    const lines = ([primary, hover, text]: Shade) =>
      `  --primary: oklch(${primary});\n  --primary-hover: oklch(${hover});\n  --primary-foreground: oklch(${text});\n`;
    return `:root {\n${lines(light)}  --radius: ${this.radius()};\n}\n\n.dark {\n${lines(dark)}}`;
  });

  protected readonly alerts = signal(true);
  protected readonly limit = signal(250);
  protected readonly saved = signal(false);
  protected readonly range = signal<keyof typeof REPORTS | undefined>('month');
  protected readonly report = computed(() => REPORTS[this.range() ?? 'month']);
  protected readonly invited = signal('');

  constructor() {
    const arabic = inject(ArabicText);
    effect(() => {
      if (this.direction() === 'rtl') void arabic.start();
    });
  }

  protected setLimit(value: readonly number[]): void {
    this.limit.set(value[0]);
    this.saved.set(false);
  }

  protected save(event: Event): void {
    event.preventDefault();
    this.saved.set(true);
  }

  protected invite(event: Event): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    this.invited.set(String(new FormData(form).get('email') ?? ''));
    form.reset();
  }
}
