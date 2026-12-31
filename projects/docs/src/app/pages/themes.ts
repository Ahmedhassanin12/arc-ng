import { Dir } from '@angular/cdk/bidi';
import { DOCUMENT, Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import {
  ArcActivityFeed,
  ArcPromptInput,
  ArcStatsOverview,
  type ActivityItem,
  type PromptTool,
  type StatItem,
} from '@arc-ng/blocks';
import {
  ArcCopyButton,
  ArcRangeHistogram,
  ArcSegmented,
  ArcStepper,
  ArcTagInput,
  HlmButtonImports,
  HlmInputImports,
  HlmProgressImports,
  HlmSwitchImports,
  type SegmentOption,
  type StepperStep,
} from '@arc-ng/ui';
import { Meta } from '@angular/platform-browser';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCheck,
  lucideCircleAlert,
  lucideCircleCheck,
  lucideClock,
  lucideDatabase,
  lucideDownload,
  lucideGlobe,
  lucideRotateCcw,
} from '@ng-icons/lucide';
import { Router } from '@angular/router';
import { CodeBlock } from '../shared/code-block';
import { looksLikeDanger, parseHex, toHex } from '../themes/brand-color';
import { ThemeOptionGroup } from '../themes/option-group';
import { ThemeCustomizerService } from '../themes/theme-customizer.service';
import {
  AI_MODE_OPTIONS,
  BUTTON_SHAPE_OPTIONS,
  DENSITY_OPTIONS,
  FONT_STYLE_OPTIONS,
  MATERIAL_OPTIONS,
  RADIUS_PRESETS,
  THEME_PRESETS,
  isBrandExact,
  resolveModeTokens,
  type ThemeConfig,
} from '../themes/theme-presets';

const DESCRIPTION = 'Add your brand colour, choose corners and a font, then copy the CSS into your Angular app.';

const PERIODS: SegmentOption<'month' | 'quarter'>[] = [
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
];

const STATS_BY_PERIOD: Readonly<Record<'month' | 'quarter', StatItem[]>> = {
  month: [
    {
      id: 'mrr',
      label: 'Monthly recurring revenue',
      value: 48210,
      format: 'currency',
      delta: 0.126,
      trend: [31, 34, 33, 38, 37, 42, 44, 43, 48],
    },
    {
      id: 'workspaces',
      label: 'Active workspaces',
      value: 1284,
      delta: 0.048,
      trend: [112, 115, 117, 118, 120, 123, 126, 128],
    },
    {
      id: 'nrr',
      label: 'Net retention',
      value: 1.09,
      format: 'percent',
      delta: 0.021,
      trend: [104, 105, 105, 106, 107, 108, 108, 109],
    },
  ],
  quarter: [
    {
      id: 'mrr',
      label: 'Monthly recurring revenue',
      value: 138400,
      format: 'currency',
      delta: 0.194,
      trend: [92, 97, 102, 105, 111, 118, 126, 132, 138],
    },
    {
      id: 'workspaces',
      label: 'Active workspaces',
      value: 1412,
      delta: 0.112,
      trend: [104, 109, 114, 119, 126, 131, 136, 141],
    },
    {
      id: 'nrr',
      label: 'Net retention',
      value: 1.12,
      format: 'percent',
      delta: 0.038,
      trend: [104, 106, 106, 108, 109, 110, 111, 112],
    },
  ],
};

const ACTIVITY_ITEMS: readonly ActivityItem[] = [
  {
    id: '1',
    actor: 'Maya Patel',
    actorInitials: 'MP',
    action: 'upgraded',
    target: 'Northstar Labs',
    detail: 'Business plan, 28 additional seats',
    timestamp: '6m ago',
    category: 'billing',
    tone: 'success',
  },
  {
    id: '2',
    actor: 'Liam Chen',
    actorInitials: 'LC',
    action: 'published',
    target: 'design-system v3.0',
    detail: 'Updated spacing, button shape, and typography tokens',
    timestamp: '38m ago',
    category: 'releases',
    tone: 'primary',
  },
  {
    id: '3',
    actor: 'Hannah Brooks',
    actorInitials: 'HB',
    action: 'rotated',
    target: 'webhook signing key',
    detail: '4 endpoints now verify the new key',
    timestamp: '2h ago',
    category: 'security',
    tone: 'warning',
  },
];

const CHECKOUT_STEPS: readonly StepperStep[] = [
  { id: 'shipping', title: 'Shipping', description: 'Address and carrier' },
  { id: 'payment', title: 'Payment', description: 'Card or invoice' },
  { id: 'review', title: 'Review', description: 'Confirm order' },
];

const PROMPT_TOOLS: readonly PromptTool[] = [
  { id: 'docs', label: 'Docs search', icon: lucideGlobe },
  { id: 'metrics', label: 'Metrics', icon: lucideDatabase },
];

type PanelTab = 'brand' | 'ready' | 'details';

const PANEL_TAB_OPTIONS: SegmentOption<PanelTab>[] = [
  { value: 'brand', label: 'Your brand' },
  { value: 'ready', label: 'Themes' },
  { value: 'details', label: 'Details' },
];

const STAGE_TAB_OPTIONS: SegmentOption<'preview' | 'css'>[] = [
  { value: 'preview', label: 'Preview' },
  { value: 'css', label: 'CSS' },
];

const MODE_OPTIONS: SegmentOption<'light' | 'dark'>[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const DIR_OPTIONS = [
  { value: 'ltr', label: 'Left to right' },
  { value: 'rtl', label: 'Right to left' },
];

/** Colours to try for people who do not have theirs at hand. */
const SAMPLES = [
  { name: 'indigo', hex: '#4f46e5' },
  { name: 'green', hex: '#15803d' },
  { name: 'orange', hex: '#ea580c' },
];

/** Where visitors make Arc-NG their own: brand colour, corners and font, with a live preview and the CSS to copy. */
@Component({
  selector: 'app-themes-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ArcActivityFeed,
    ArcCopyButton,
    ArcPromptInput,
    ArcRangeHistogram,
    ArcSegmented,
    ArcStatsOverview,
    ArcStepper,
    ArcTagInput,
    CodeBlock,
    Dir,
    HlmButtonImports,
    HlmInputImports,
    HlmProgressImports,
    HlmSwitchImports,
    NgIcon,
    ThemeOptionGroup,
  ],
  providers: [
    provideIcons({ lucideCheck, lucideCircleAlert, lucideCircleCheck, lucideClock, lucideDownload, lucideRotateCcw }),
  ],
  template: `
    <div class="site-container py-4 lg:py-6">
      <header class="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between lg:mb-5">
        <div class="min-w-0">
          <h1 class="text-figure font-semibold lg:text-display">Make it yours</h1>
          <p class="mt-1 text-sm text-pretty text-muted-foreground lg:text-base">
            Add your colour, then copy the CSS into your app.
            <span class="max-sm:hidden">Every component and block follows.</span>
          </p>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          <arc-copy-button
            class="pointer-coarse:[&_button]:min-h-11"
            [value]="customizer.generatedCss()"
            variant="default"
            size="sm"
            label="Copy CSS"
            copiedLabel="Copied CSS"
            ariaLabel="Copy the CSS of this theme"
          />
          <arc-copy-button
            class="pointer-coarse:[&_button]:min-h-11"
            [value]="customizer.shareUrl()"
            variant="outline"
            size="sm"
            label="Copy link"
            copiedLabel="Copied link"
            ariaLabel="Copy a link to this theme"
          />
        </div>
      </header>

      <div class="site-saved-theme grid items-start gap-4 lg:grid-cols-[20.5rem_minmax(0,1fr)] lg:gap-5">
        <aside
          aria-label="Theme settings"
          class="flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card shadow-panel lg:sticky lg:top-18 lg:max-h-[calc(100dvh-5.5rem)]"
        >
          <div class="shrink-0 border-b border-border p-2 lg:p-3">
            <arc-segmented class="w-full" label="Settings" [options]="panelTabOptions" [value]="panelTab()" (valueChange)="panelTab.set($event ?? 'brand')" />
          </div>

          <div class="min-h-0 flex-1 overflow-y-auto p-3.5 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]">
            @switch (panelTab()) {
              @case ('brand') {
                <div class="grid gap-4">
                  <div>
                    <label for="brand-colour" class="mb-1.5 block text-sm font-medium">Brand colour</label>
                    <div class="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Pick your brand colour"
                        class="h-9 w-11 shrink-0 cursor-pointer rounded-md border border-input bg-card p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-11"
                        [value]="colorHex()"
                        (input)="pickColor($event)"
                      />
                      <input
                        hlmInput
                        id="brand-colour"
                        class="flex-1 font-mono"
                        autocomplete="off"
                        spellcheck="false"
                        maxlength="7"
                        aria-describedby="brand-colour-note"
                        [placeholder]="colorHex()"
                        [value]="brandText()"
                        [attr.aria-invalid]="brandInvalid() || null"
                        (input)="typeColor($event)"
                        (change)="finishColor()"
                      />
                      <div class="flex gap-1" role="group" aria-label="Colours to try">
                        @for (sample of samples; track sample.hex) {
                          <button
                            type="button"
                            class="grid size-8 cursor-pointer place-items-center rounded-full border outline-none transition-colors duration-(--duration-fast) hover:bg-hover active:bg-accent focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-11"
                            [class]="customizer.config().brand === sample.hex ? 'border-primary' : 'border-transparent'"
                            [attr.aria-label]="'Try ' + sample.name"
                            [attr.aria-pressed]="customizer.config().brand === sample.hex"
                            (click)="setBrand(sample.hex)"
                          >
                            <span class="size-5 rounded-full" [style.background]="sample.hex" aria-hidden="true"></span>
                          </button>
                        }
                      </div>
                    </div>
                    <p
                      id="brand-colour-note"
                      role="status"
                      class="mt-2 min-h-10 text-sm/5 lg:min-h-15"
                      [class]="brandInvalid() ? 'text-danger' : 'text-muted-foreground'"
                    >{{ brandNote() }}</p>
                  </div>
                  <app-theme-option-group label="Corners" [columns]="5" [options]="radii" [value]="customizer.config().radius" (picked)="set('radius', $event)" />
                  <app-theme-option-group label="Font" [options]="fonts" [value]="customizer.config().fontStyle" (picked)="set('fontStyle', $event)" />
                </div>
              }
              @case ('ready') {
                <p class="mb-2 min-h-10 text-sm/5 text-muted-foreground max-lg:min-h-5">
                  @if (customizer.config().brand; as brand) {
                    Your colour {{ brand }} stays.
                    <button
                      type="button"
                      class="cursor-pointer rounded-sm text-foreground underline underline-offset-4 outline-none hover:text-muted-foreground active:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                      (click)="setBrand(null)"
                    >Use the theme's colour</button>
                  } @else {
                    Start from one of these, then add your own colour.
                  }
                </p>
                <div class="flex gap-1.5 max-lg:-mx-3.5 max-lg:overflow-x-auto max-lg:p-1 max-lg:px-3.5 lg:grid" role="group" aria-label="Ready themes">
                  @for (preset of presets; track preset.id) {
                    @let selected = customizer.config().preset === preset.id;
                    <button
                      type="button"
                      class="grid cursor-pointer gap-2 rounded-md border p-2 text-start outline-none transition-colors duration-(--duration-fast) hover:bg-hover active:bg-accent focus-visible:ring-2 focus-visible:ring-ring max-lg:w-44 max-lg:shrink-0"
                      [class]="selected ? 'border-primary bg-accent' : 'border-border bg-card'"
                      [attr.aria-pressed]="selected"
                      (click)="customizer.selectPreset(preset.id)"
                    >
                      <span class="flex h-5 items-center justify-between gap-2">
                        <span class="truncate text-sm font-medium">{{ preset.label }}</span>
                        @if (selected) {
                          <ng-icon name="lucideCheck" class="shrink-0 icon-4" aria-hidden="true" />
                        } @else {
                          <span class="text-xs text-muted-foreground">{{ preset.tagLabel }}</span>
                        }
                      </span>
                      <span class="flex h-2 overflow-hidden rounded-full border border-border" aria-hidden="true">
                        @for (swatch of preset.swatches; track $index) {
                          <span class="flex-1" [style.background]="swatch"></span>
                        }
                      </span>
                    </button>
                  }
                </div>
              }
              @case ('details') {
                <div class="grid gap-4">
                  <app-theme-option-group label="Finish" [options]="materials" [value]="customizer.config().material" (picked)="set('material', $event)" />
                  <app-theme-option-group label="Spacing" [options]="densities" [value]="customizer.config().density" (picked)="set('density', $event)" />
                  <app-theme-option-group label="Buttons" [options]="buttonShapes" [value]="customizer.config().buttonShape" (picked)="set('buttonShape', $event)" />
                  <app-theme-option-group label="AI colour" [options]="aiModes" [value]="customizer.config().aiMode" (picked)="set('aiMode', $event)" />
                  <app-theme-option-group label="Direction of the preview" [options]="directions" [value]="previewDir()" (picked)="previewDir.set($event === 'rtl' ? 'rtl' : 'ltr')" />
                </div>
              }
            }
          </div>

          <div class="flex shrink-0 items-center gap-2 border-t border-border px-3.5 py-2">
            <hlm-switch
              inputId="apply-site-theme"
              [checked]="customizer.appliedToSite()"
              (checkedChange)="customizer.setAppliedToSite($event)"
            />
            <label for="apply-site-theme" class="flex flex-1 cursor-pointer items-center text-sm pointer-coarse:min-h-11">Use on this website</label>
            <button
              hlmBtn
              variant="ghost"
              size="sm"
              type="button"
              class="pointer-coarse:min-h-11"
              [disabled]="customizer.isDefault()"
              (click)="customizer.reset()"
            >
              <ng-icon name="lucideRotateCcw" aria-hidden="true" />
              Reset
            </button>
          </div>
        </aside>

        <div class="grid min-w-0 gap-3">
          <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <p class="me-auto flex flex-wrap items-baseline gap-x-3 text-sm max-sm:sr-only">
              <span class="font-medium">{{ customizer.activePreset().label }}</span>
              <span class="text-muted-foreground">{{ summary() }}</span>
            </p>
            <arc-segmented
              label="Mode of the preview"
              [options]="modeOptions"
              [value]="customizer.previewMode()"
              (valueChange)="customizer.setPreviewDark($event === 'dark')"
            />
            <arc-segmented label="View" [options]="stageTabOptions" [value]="stageTab()" (valueChange)="stageTab.set($event ?? 'preview')" />
          </div>

          @if (stageTab() === 'preview') {
            <section
              aria-label="Preview of your theme"
              class="min-w-0 overflow-hidden rounded-lg border border-border bg-background p-4 text-foreground sm:p-5"
              [class]="customizer.previewMode() ?? ''"
              [dir]="previewDir()"
              [attr.data-arc-system]="customizer.config().preset"
              [attr.data-arc-material]="customizer.resolvedMaterial()"
              [style]="customizer.previewTokens()"
              data-testid="theme-preview-canvas"
            >
              <arc-stats-overview
                title="Workspace overview"
                description="The same blocks you install, in your theme."
                [stats]="activeStats()"
                [periods]="periods"
                [(period)]="period"
              />

              <div class="mt-5 grid min-w-0 gap-5 xl:grid-cols-2">
                <!-- Left preview column -->
                <div class="grid min-w-0 content-start gap-5">
                  <div class="grid gap-5 rounded-lg border border-border bg-card p-5 shadow-panel">
                    <div>
                      <h2 class="text-sm font-semibold text-foreground">Controls and states</h2>
                      <p class="mt-0.5 text-xs text-muted-foreground">Buttons, switches, tags, progress, and semantic pills.</p>
                    </div>

                    <div class="flex flex-wrap gap-2">
                      <button hlmBtn type="button" size="sm">Primary action</button>
                      <button hlmBtn variant="secondary" type="button" size="sm">Secondary</button>
                      <button hlmBtn variant="outline" type="button" size="sm">Outline</button>
                      <button hlmBtn variant="destructive" type="button" size="sm">Delete</button>
                    </div>

                    <div class="divide-y divide-border rounded-md border border-border">
                      <div class="flex items-center justify-between gap-3 px-3.5 py-2.5">
                        <label for="preview-sw-alerts" class="text-sm font-medium text-foreground">Deployment alerts</label>
                        <hlm-switch inputId="preview-sw-alerts" [checked]="alertsEnabled()" (checkedChange)="alertsEnabled.set($event)" />
                      </div>
                      <div class="flex items-center justify-between gap-3 px-3.5 py-2.5">
                        <label for="preview-sw-digest" class="text-sm font-medium text-foreground">Weekly digest</label>
                        <hlm-switch inputId="preview-sw-digest" [checked]="digestEnabled()" (checkedChange)="digestEnabled.set($event)" />
                      </div>
                    </div>

                    <arc-tag-input
                      label="Stack tags"
                      [(value)]="tags"
                      [suggestions]="tagSuggestions"
                    />

                    <div class="grid gap-2">
                      <div class="flex justify-between text-xs">
                        <span class="font-medium text-foreground">API quota</span>
                        <span class="tabular-nums text-muted-foreground">68%</span>
                      </div>
                      <hlm-progress aria-label="API quota usage" [value]="68">
                        <hlm-progress-indicator />
                      </hlm-progress>
                    </div>

                    <div class="flex flex-wrap gap-2">
                      <span class="inline-flex items-center gap-1.5 rounded-sm bg-success-soft px-2 py-0.5 text-xs font-medium text-success">
                        <ng-icon name="lucideCircleCheck" class="icon-4" aria-hidden="true" />
                        Operational
                      </span>
                      <span class="inline-flex items-center gap-1.5 rounded-sm bg-warning-soft px-2 py-0.5 text-xs font-medium text-warning">
                        <ng-icon name="lucideClock" class="icon-4" aria-hidden="true" />
                        Review
                      </span>
                      <span class="inline-flex items-center gap-1.5 rounded-sm bg-danger-soft px-2 py-0.5 text-xs font-medium text-danger">
                        <ng-icon name="lucideCircleAlert" class="icon-4" aria-hidden="true" />
                        Blocked
                      </span>
                    </div>
                  </div>

                  <div class="overflow-hidden rounded-lg border border-border bg-card shadow-panel">
                    <div class="p-5">
                      <arc-stepper
                        [steps]="checkoutSteps"
                        [(activeStep)]="checkoutStep"
                        [linear]="true"
                        label="Checkout flow"
                      />
                    </div>
                    <div class="flex items-center justify-between border-t border-border px-5 py-3">
                      <button
                        hlmBtn
                        variant="outline"
                        size="sm"
                        type="button"
                        [disabled]="checkoutStep() === 0"
                        (click)="prevStep()"
                      >
                        Back
                      </button>
                      <span class="text-xs text-muted-foreground tabular-nums">
                        {{ checkoutStep() < 3 ? 'Step ' + (checkoutStep() + 1) + ' of 3' : 'Done' }}
                      </span>
                      <button hlmBtn size="sm" type="button" (click)="nextStep()">
                        {{ checkoutStep() >= 3 ? 'Restart' : checkoutStep() === 2 ? 'Confirm' : 'Next' }}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Right preview column -->
                <div class="grid min-w-0 content-start gap-5">
                  <div class="rounded-lg border border-border bg-card p-5 shadow-panel">
                    <h2 class="mb-3 text-sm font-semibold text-foreground">AI prompt composer</h2>
                    <arc-prompt-input
                      placeholder="Ask about workspace revenue or churn"
                      [allowAttachments]="false"
                      [tools]="promptTools"
                      [(activeTools)]="activeTools"
                      [suggestions]="promptSuggestions"
                      [contextUsage]="{ used: 9400, limit: 32000 }"
                      [(value)]="promptDraft"
                    />
                  </div>

                  <div class="rounded-lg border border-border bg-card p-5 shadow-panel">
                    <arc-range-histogram
                      label="Monthly seat budget"
                      prefix="$"
                      [bins]="budgetBins"
                      [min]="0"
                      [max]="500"
                      [step]="25"
                      [(value)]="budgetRange"
                    />
                  </div>

                  <arc-activity-feed
                    title="Recent activity"
                    description="Latest workspace events."
                    [items]="activityItems"
                    [clickableItems]="false"
                  />
                </div>
              </div>
            </section>
          } @else {
            <section aria-label="CSS of your theme" class="grid min-w-0 gap-3">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <p class="max-w-[60ch] text-sm text-muted-foreground">
                  Paste this at the end of your <code class="font-mono">styles.css</code>, below every <code class="font-mono">&#64;import</code>.
                  It works with components you have already installed.
                </p>
                <button hlmBtn variant="outline" size="sm" type="button" class="pointer-coarse:min-h-11" (click)="downloadCss()">
                  <ng-icon name="lucideDownload" aria-hidden="true" />
                  Download CSS
                </button>
              </div>
              <app-code-block language="css" label="arc-theme.css" [code]="customizer.generatedCss()" />
            </section>
          }
        </div>
      </div>
    </div>
  `,
})
export class ThemesPage {
  private readonly document = inject(DOCUMENT);
  private readonly location = inject(Location);
  protected readonly customizer = inject(ThemeCustomizerService);

  protected readonly presets = THEME_PRESETS;
  protected readonly samples = SAMPLES;
  protected readonly materials = MATERIAL_OPTIONS;
  protected readonly densities = DENSITY_OPTIONS;
  protected readonly buttonShapes = BUTTON_SHAPE_OPTIONS;
  protected readonly fonts = FONT_STYLE_OPTIONS;
  protected readonly radii = RADIUS_PRESETS;
  protected readonly aiModes = AI_MODE_OPTIONS;
  protected readonly directions = DIR_OPTIONS;
  protected readonly panelTabOptions = PANEL_TAB_OPTIONS;
  protected readonly stageTabOptions = STAGE_TAB_OPTIONS;
  protected readonly modeOptions = MODE_OPTIONS;
  protected readonly periods = PERIODS;
  protected readonly activityItems = ACTIVITY_ITEMS;
  protected readonly checkoutSteps = CHECKOUT_STEPS;
  protected readonly promptTools = PROMPT_TOOLS;
  protected readonly promptSuggestions = ['Summarize Q4 churn', 'Draft release notes'];
  protected readonly tagSuggestions = ['Spartan', 'OKLCH', 'RTL'];
  protected readonly budgetBins = [4, 7, 13, 21, 29, 34, 27, 20, 14, 9, 6, 4];

  protected readonly panelTab = signal<PanelTab>('brand');
  protected readonly stageTab = signal<'preview' | 'css'>('preview');
  protected readonly previewDir = signal<'ltr' | 'rtl'>('ltr');
  protected readonly period = signal<'month' | 'quarter'>('month');
  protected readonly activeStats = computed(() => STATS_BY_PERIOD[this.period()]);

  protected readonly alertsEnabled = signal(true);
  protected readonly digestEnabled = signal(false);
  protected readonly tags = signal<readonly string[]>(['Angular 22', 'Signals', 'Tailwind v4']);
  protected readonly checkoutStep = signal(1);
  protected readonly promptDraft = signal('');
  protected readonly activeTools = signal<readonly string[]>(['docs']);
  protected readonly budgetRange = signal<readonly [number, number]>([100, 325]);

  /** What is in the text field, also while it is not a whole colour yet. */
  protected readonly brandText = linkedSignal(() => this.customizer.config().brand ?? '');
  protected readonly brandInvalid = signal(false);
  protected readonly colorHex = computed(
    () => this.customizer.config().brand ?? toHex(resolveModeTokens(this.customizer.config(), false).primary),
  );

  protected readonly brandNote = computed(() => {
    if (this.brandInvalid()) return 'Use a hex colour, such as #2563eb.';
    const config = this.customizer.config();
    if (!config.brand) return 'We make shades of it that are easy to read in light and dark mode.';
    const light = isBrandExact(config, false);
    const dark = isBrandExact(config, true);
    const red = looksLikeDanger(resolveModeTokens(config, false).primary) ? ' Close to the red of Delete.' : '';
    if (light && dark) return `Your exact colour, in light and dark mode.${red}`;
    if (light) return `Your exact colour in light mode, and a lighter one in dark mode.${red}`;
    if (dark) return `Your exact colour in dark mode, and a darker one in light mode.${red}`;
    return `Darker in light and lighter in dark mode, so text is readable.${red}`;
  });

  protected readonly summary = computed(() => {
    const corners = RADIUS_PRESETS.find((item) => item.value === this.customizer.config().radius)?.label;
    return `${this.customizer.resolvedDensity().label} spacing, ${corners} corners`;
  });

  constructor() {
    inject(Meta).updateTag({ name: 'description', content: DESCRIPTION });
    const load = () => {
      const search = this.document.defaultView?.location.search ?? '';
      this.customizer.load(search);
      // The choices are saved now. Left in the address, they would undo later changes on a reload.
      if (search) this.location.replaceState('/themes');
    };
    // Coming from another page of the site, nothing was prerendered, so the saved theme can be there at once.
    if (inject(Router).navigated) load();
    else afterNextRender(load);
  }

  protected set(key: Exclude<keyof ThemeConfig, 'preset' | 'brand'>, value: string): void {
    this.customizer.update({ [key]: value });
  }

  protected setBrand(brand: string | null): void {
    this.brandInvalid.set(false);
    this.brandText.set(brand ?? '');
    this.customizer.update({ brand });
  }

  protected pickColor(event: Event): void {
    this.setBrand((event.target as HTMLInputElement).value);
  }

  /** Follows whole colours only, because `#2563` is on its way to `#2563eb`. */
  protected typeColor(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.brandInvalid.set(false);
    this.brandText.set(text);
    if (!text.trim()) this.customizer.update({ brand: null });
    else if (text.trim().replace('#', '').length === 6 && parseHex(text)) this.customizer.update({ brand: parseHex(text) });
  }

  protected finishColor(): void {
    const text = this.brandText().trim();
    if (!text) return;
    const brand = parseHex(text);
    if (brand) this.setBrand(brand);
    else this.brandInvalid.set(true);
  }

  protected prevStep(): void {
    this.checkoutStep.update((step) => Math.max(0, step - 1));
  }

  protected nextStep(): void {
    this.checkoutStep.update((step) => (step >= 3 ? 0 : step + 1));
  }

  protected downloadCss(): void {
    const url = URL.createObjectURL(new Blob([this.customizer.generatedCss()], { type: 'text/css;charset=utf-8' }));
    const link = this.document.createElement('a');
    link.href = url;
    link.download = 'arc-theme.css';
    link.click();
    URL.revokeObjectURL(url);
  }
}
