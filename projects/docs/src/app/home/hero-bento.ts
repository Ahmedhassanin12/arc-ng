import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArcCopyButton, ArcCountUp, ArcMetricDelta } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideActivity,
  lucideArrowUp,
  lucideCalendar,
  lucideChartArea,
  lucideGlobe,
  lucideLayers,
  lucideLightbulb,
  lucidePause,
  lucidePlay,
  lucideSparkles,
  lucideSquare,
  lucideTerminal,
  lucideUsers,
} from '@ng-icons/lucide';
import { SITE_COUNTS } from '../site-data';

type InstallMode = 'cli' | 'mcp';
type Runner = 'npx' | 'pnpm' | 'bun';
type PromptMode = 'search' | 'think' | 'canvas';
type DiffTone = 'shorter' | 'clearer' | 'technical';
type DynamicTab = 'components' | 'blocks' | 'mcp';
type ChartRange = '7d' | '30d' | '90d';

interface UseCase {
  readonly label: string;
  readonly icon: string;
  readonly color: string;
}

const USE_CASES: readonly UseCase[] = [
  { label: 'analytics dashboard', icon: 'lucideChartArea', color: 'text-(--site-cobalt-text)' },
  { label: 'AI agent workspace', icon: 'lucideSparkles', color: 'text-(--site-violet)' },
  { label: 'customer portal', icon: 'lucideUsers', color: 'text-(--site-emerald)' },
  { label: 'booking workflow', icon: 'lucideCalendar', color: 'text-(--site-amber)' },
];

const STACK = ['Angular 22', 'Signals', 'Tailwind v4', 'Spartan'] as const;

const DIFFS: Record<DiffTone, { readonly before: string; readonly after: string; readonly note: string }> = {
  shorter: {
    before: 'Generate consistent Angular UI components straight into your repository without lock-in.',
    after: 'Own every Angular 22 component you install.',
    note: 'Cut 5 words, kept the promise.',
  },
  clearer: {
    before: 'Leverage our reactive signal-based architecture and token primitives.',
    after: 'Built with Angular signals and Tailwind v4 tokens.',
    note: 'Plain language over jargon.',
  },
  technical: {
    before: 'Easy to customize styles and accessible interactive menus.',
    after: 'OnPush standalone components on @spartan-ng/brain and oklch tokens.',
    note: 'Exact stack contract.',
  },
};

const DYNAMIC_TABS: Record<DynamicTab, { readonly label: string; readonly badge: string; readonly body: string }> = {
  components: {
    label: 'Components',
    badge: `${SITE_COUNTS.components} free`,
    body: 'Accessible buttons, dialogs, comboboxes, calendars, and form fields ready to customize.',
  },
  blocks: {
    label: 'Blocks',
    badge: `${SITE_COUNTS.blocks} total`,
    body: 'Finished sign-in screens, sidebars, pricing pickers, AI composers, and data tables.',
  },
  mcp: {
    label: 'MCP',
    badge: 'Live',
    body: 'Connect Claude Code, Cursor, or VS Code so agents install tested Angular 22 code.',
  },
};

const CHART_DATA: Record<
  ChartRange,
  {
    readonly value: number;
    readonly delta: number;
    readonly labels: readonly string[];
    readonly primary: readonly number[];
    readonly secondary: readonly number[];
  }
> = {
  '7d': {
    value: 14_280,
    delta: 0.124,
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    primary: [34, 48, 44, 62, 58, 76, 86],
    secondary: [18, 26, 22, 34, 30, 42, 48],
  },
  '30d': {
    value: 68_420,
    delta: 0.186,
    labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7'],
    primary: [28, 38, 52, 46, 68, 74, 92],
    secondary: [14, 24, 28, 32, 40, 46, 56],
  },
  '90d': {
    value: 194_900,
    delta: 0.273,
    labels: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'],
    primary: [18, 30, 44, 52, 64, 80, 95],
    secondary: [10, 18, 24, 34, 38, 50, 62],
  },
};

const WHEEL_WORDS = ['dialogs', 'charts', 'tables', 'prompts', 'sidebars'] as const;

/**
 * Sticky split hero paired with a living, interactive component bento
 * showcasing Arc-NG's colors, motion, signals, and AI/MCP craft above the fold.
 */
@Component({
  selector: 'app-hero-bento',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton, ArcCountUp, ArcMetricDelta, NgIcon, RouterLink],
  providers: [
    provideIcons({
      lucideActivity,
      lucideArrowUp,
      lucideCalendar,
      lucideChartArea,
      lucideGlobe,
      lucideLayers,
      lucideLightbulb,
      lucidePause,
      lucidePlay,
      lucideSparkles,
      lucideSquare,
      lucideTerminal,
      lucideUsers,
    }),
  ],
  host: { class: 'block' },
  template: `
    <section aria-labelledby="hero" class="relative px-4 pt-8 pb-14 sm:px-6 lg:px-8 lg:pt-12 lg:pb-20">
      <div class="grid items-start gap-10 lg:grid-cols-[minmax(0,29rem)_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[minmax(0,31rem)_minmax(0,1fr)]">
        <!-- Sticky editorial left rail -->
        <div class="site-arrive relative lg:sticky lg:top-20 lg:self-start">
          <div class="site-dot-grid pointer-events-none absolute -top-4 end-0 -z-10 h-44 w-48" aria-hidden="true"></div>

          <a
            routerLink="/docs/ai"
            class="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card py-1 ps-1.5 pe-3 text-xs font-medium text-muted-foreground shadow-panel outline-none transition-colors duration-(--duration-fast) hover:border-(--site-cobalt-border) hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span class="inline-flex items-center gap-1.5 rounded-full bg-(--site-cobalt-soft) px-2 py-0.5 font-medium text-(--site-cobalt-text)">
              <span class="site-pulse-dot relative size-1.5 rounded-full bg-current" aria-hidden="true"></span>
              New
            </span>
            <span class="truncate">Angular 22 Registry and MCP ready</span>
          </a>

          <h1 id="hero" class="mt-6 text-hero font-semibold tracking-tight text-balance">
            <span class="block text-foreground"><span style="color: #c10007;">Angular</span> interfaces,</span>
            <span class="block text-muted-foreground">crafted with real <span style="color: #2568eb;">taste</span>.</span>
          </h1>

          <p class="mt-5 max-w-[46ch] text-base/7 text-pretty text-muted-foreground">
            {{ counts.components }} components and {{ counts.freeBlocks }} blocks, free for Angular 22, Spartan, and Tailwind CSS v4. Install them straight into your repo via CLI or MCP.
          </p>

          <!-- Interactive rotating use-case line -->
          <div class="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>Ready for your next</span>
            <button
              type="button"
              class="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1 font-medium text-foreground shadow-panel outline-none transition-colors duration-(--duration-fast) hover:border-(--site-cobalt-border) focus-visible:ring-2 focus-visible:ring-ring"
              (click)="nextUseCase()"
              [attr.aria-label]="'Next use case: ' + useCase().label"
            >
              @for (item of [useCase()]; track item.label) {
                <span class="site-appear inline-flex items-center gap-1.5">
                  <ng-icon [name]="item.icon" class="icon-4" [class]="item.color" aria-hidden="true" />
                  <span>{{ item.label }}</span>
                </span>
              }
            </button>
          </div>

          <!-- Primary actions + compact stack matrix -->
          <div class="mt-7 flex flex-wrap items-stretch gap-4">
            <div class="flex flex-wrap items-center gap-3">
              <a
                routerLink="/blocks"
                class="site-btn-cobalt inline-flex h-10 items-center justify-center rounded-lg px-5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background pointer-coarse:min-h-11"
              >
                Explore blocks
              </a>
              <a
                routerLink="/components"
                class="inline-flex h-10 items-center justify-center rounded-lg border border-outline bg-card px-4 text-sm font-medium text-foreground shadow-panel outline-none transition-colors duration-(--duration-fast) hover:bg-hover active:bg-accent focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
              >
                Browse components
              </a>
            </div>
            <ul class="grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-card p-1.5 shadow-panel" aria-label="Built with">
              @for (tech of stack; track tech) {
                <li class="rounded-md bg-muted px-2.5 py-1 text-center text-xs font-medium text-muted-foreground">{{ tech }}</li>
              }
            </ul>
          </div>

          <!-- Double-bezel interactive CLI / MCP installer -->
          <div class="site-bezel mt-7">
            <div class="overflow-hidden rounded-xl border border-border bg-card">
              <div class="flex items-center gap-3 px-3.5 py-2.5">
                <ng-icon name="lucideTerminal" class="icon-4 shrink-0 icon-muted-foreground" aria-hidden="true" />
                <code class="min-w-0 flex-1 truncate font-mono text-sm">
                  <span class="text-muted-foreground">{{ commandParts().prefix }}</span>
                  <span class="font-medium text-(--site-cobalt-text)">{{ commandParts().pkg }}</span>
                </code>
                <arc-copy-button [value]="command()" variant="outline" size="sm" ariaLabel="Copy install command" />
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/40 px-2.5 py-2">
                <div class="flex items-center gap-1" role="group" aria-label="Package runner">
                  @for (item of runners; track item) {
                    <button
                      type="button"
                      class="h-7 cursor-pointer rounded-md px-2.5 font-mono text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-panel"
                      [attr.aria-pressed]="runner() === item"
                      (click)="runner.set(item)"
                    >
                      {{ item }}
                    </button>
                  }
                </div>
                <div class="flex items-center gap-1" role="group" aria-label="Install mode">
                  <button
                    type="button"
                    class="h-7 cursor-pointer rounded-md px-2.5 text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-(--site-cobalt-soft) aria-pressed:text-(--site-cobalt-text)"
                    [attr.aria-pressed]="installMode() === 'cli'"
                    (click)="installMode.set('cli')"
                  >
                    CLI
                  </button>
                  <button
                    type="button"
                    class="h-7 cursor-pointer rounded-md px-2.5 text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-(--site-cobalt-soft) aria-pressed:text-(--site-cobalt-text)"
                    [attr.aria-pressed]="installMode() === 'mcp'"
                    (click)="installMode.set('mcp')"
                  >
                    MCP
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Living kinetic interactive component bento -->
        <div class="site-aura-cobalt relative min-w-0 rounded-2xl border border-border bg-muted/35 p-3 sm:p-4">
          <div class="grid gap-4 sm:grid-cols-2">
            <!-- Tile 1: AI Prompt & Reasoning Composer -->
            <div class="site-bezel site-tile-hover sm:col-span-2">
              <div class="overflow-hidden rounded-xl border border-border bg-card">
                <!-- Faded real Angular 22 signal code peeking at the top -->
                <div dir="ltr" class="relative overflow-hidden border-b border-border bg-muted/35 px-4 pt-3 pb-2 text-start font-mono text-xs/5 text-muted-foreground select-none" aria-hidden="true">
                  <p><span class="code-keyword">readonly</span> region = <span class="code-function">signal</span>(<span class="code-string">'fra1'</span>);</p>
                  <p><span class="code-keyword">readonly</span> latency = <span class="code-function">computed</span>(() =&gt; <span class="code-keyword">this</span>.metrics()[<span class="code-keyword">this</span>.region()]);</p>
                  <div class="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-card to-transparent"></div>
                </div>
                <div class="p-4">
                  <div class="flex items-start justify-between gap-3">
                    <p class="text-sm font-medium text-foreground">Summarize edge cold-start latency across fra1</p>
                    <span class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-(--site-emerald-soft) px-2.5 py-0.5 text-xs font-medium text-(--site-emerald)">
                      <span class="site-pulse-dot relative size-1.5 rounded-full bg-current" aria-hidden="true"></span>
                      {{ traceState() === 'running' ? 'Tracing' : 'Traces on' }}
                    </span>
                  </div>

                  @if (traceState() !== 'idle') {
                    <div class="site-appear mt-3 overflow-hidden rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs">
                      <div class="flex items-center justify-between gap-2 text-muted-foreground">
                        <span>{{ traceState() === 'running' ? 'Inspecting Angular route chunks...' : 'Matched 3 blocks and 1 signal store in 0.4s.' }}</span>
                        <span class="font-mono tabular-nums">{{ traceState() === 'running' ? '...' : '3 files' }}</span>
                      </div>
                      <div class="relative mt-2 h-1 overflow-hidden rounded-full bg-accent">
                        <div
                          class="h-full rounded-full bg-(--site-cobalt) transition-all duration-(--duration-slow) ease-standard"
                          [class.site-beam-track]="traceState() === 'running'"
                          [style.width.%]="traceState() === 'running' ? 62 : 100"
                        ></div>
                      </div>
                    </div>
                  }

                  <div class="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Reasoning modes">
                      @for (mode of promptModes; track mode.id) {
                        <button
                          type="button"
                          class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border px-3 text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-(--site-cobalt-border) aria-pressed:bg-(--site-cobalt-soft) aria-pressed:text-(--site-cobalt-text)"
                          [attr.aria-pressed]="activeModes().includes(mode.id)"
                          (click)="togglePromptMode(mode.id)"
                        >
                          <ng-icon [name]="mode.icon" class="icon-3.5" aria-hidden="true" />
                          {{ mode.label }}
                        </button>
                      }
                    </div>
                    <button
                      type="button"
                      class="site-btn-cobalt inline-flex size-8 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card pointer-coarse:min-h-11 pointer-coarse:min-w-11"
                      aria-label="Run sample trace"
                      (click)="runTrace()"
                    >
                      <ng-icon name="lucideArrowUp" class="icon-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tile 2: Living Iridescent AI Voice Orb -->
            <div class="site-bezel site-tile-hover flex">
              <div class="flex flex-1 flex-col items-center justify-between rounded-xl border border-border bg-card p-5 text-center">
                <div class="relative flex size-28 items-center justify-center">
                  <div class="site-orb size-22" [class.site-orb-live]="orbActive()" aria-hidden="true"></div>
                </div>

                <div class="mt-3 flex flex-col items-center gap-2">
                  <div class="flex items-center gap-2 text-xs font-medium" [class]="orbActive() ? 'text-(--site-cobalt-text)' : 'text-muted-foreground'">
                    <span class="flex h-3.5 items-center gap-0.5" aria-hidden="true">
                      @for (bar of waveBars; track $index) {
                        <span
                          class="block h-full w-0.5 rounded-full bg-current"
                          [class.site-wave-bar]="orbActive()"
                          [style.animation-delay.ms]="bar"
                          [style.transform]="orbActive() ? '' : 'scaleY(0.3)'"
                        ></span>
                      }
                    </span>
                    <span>{{ orbActive() ? 'Speaking' : 'Paused' }}</span>
                  </div>
                  <p class="max-w-[26ch] text-xs/5 text-muted-foreground">
                    “Add an accessible AI prompt input with file uploads.”
                  </p>
                  <code class="rounded-md bg-(--site-cobalt-soft) px-2 py-0.5 font-mono text-xs text-(--site-cobalt-text)">npx arc-ng add prompt-input</code>
                </div>

                <button
                  type="button"
                  class="mt-4 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium outline-none transition-colors duration-(--duration-fast) focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                  [class]="orbActive() ? 'border-(--site-coral-soft) bg-(--site-coral-soft) text-(--site-coral) hover:opacity-90' : 'border-(--site-cobalt-border) bg-(--site-cobalt-soft) text-(--site-cobalt-text) hover:opacity-90'"
                  [attr.aria-pressed]="!orbActive()"
                  (click)="orbActive.set(!orbActive())"
                >
                  <ng-icon [name]="orbActive() ? 'lucideSquare' : 'lucidePlay'" class="icon-3" aria-hidden="true" />
                  {{ orbActive() ? 'Interrupt' : 'Resume' }}
                </button>
              </div>
            </div>

            <!-- Tile 3: Stacked Contrast Dynamic Pill + Inline Diff Rewriter -->
            <div class="flex flex-col gap-4">
              <!-- Always-dark high-contrast obsidian Dynamic Pill card (uses real .dark tokens) -->
              <div class="dark site-tile-hover rounded-2xl border border-border bg-background p-4 text-foreground shadow-panel">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <svg viewBox="2 9.5 20 11.5" class="site-logo-mark h-3 w-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
                      <path d="M3.5 19.5a8.5 8.5 0 0 1 17 0" />
                    </svg>
                    <span class="text-xs font-semibold">Arc-NG</span>
                  </div>
                  <span class="inline-flex items-center gap-1.5 rounded-full bg-(--site-emerald-soft) px-2 py-0.5 text-xs font-medium text-(--site-emerald)">
                    <span class="site-pulse-dot relative size-1.5 rounded-full bg-current" aria-hidden="true"></span>
                    {{ currentDynamic().badge }}
                  </span>
                </div>
                @for (shown of [currentDynamic()]; track shown.label) {
                  <p class="site-appear mt-3 min-h-12 text-xs/5 text-muted-foreground">{{ shown.body }}</p>
                }
                <div class="mt-3 grid grid-cols-3 gap-1 rounded-full border border-border bg-card p-1" role="group" aria-label="Arc-NG tiers">
                  @for (key of dynamicKeys; track key) {
                    <button
                      type="button"
                      class="h-7 cursor-pointer rounded-full text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--duration-fast) hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-(--site-cobalt) aria-pressed:text-(--site-cobalt-foreground)"
                      [attr.aria-pressed]="dynamicTab() === key"
                      (click)="dynamicTab.set(key)"
                    >
                      {{ dynamicMap[key].label }}
                    </button>
                  }
                </div>
              </div>

              <!-- Live Inline Copy Diff Rewriter -->
              <div class="site-bezel site-tile-hover flex-1">
                <div class="flex h-full flex-col justify-between rounded-xl border border-border bg-card p-4">
                  <div class="flex flex-wrap gap-1" role="group" aria-label="Rewrite tone">
                    @for (tone of diffTones; track tone.id) {
                      <button
                        type="button"
                        class="h-7 cursor-pointer rounded-md px-2.5 text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--duration-fast) hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-(--site-violet-soft) aria-pressed:text-(--site-violet)"
                        [attr.aria-pressed]="diffTone() === tone.id"
                        (click)="diffTone.set(tone.id)"
                      >
                        {{ tone.label }}
                      </button>
                    }
                  </div>
                  @for (diff of [currentDiff()]; track diff.after) {
                    <p class="site-appear mt-3 text-xs/5">
                      <span class="rounded-sm bg-(--site-coral-soft) px-1 py-0.5 text-(--site-coral) line-through">{{ diff.before }}</span>
                      <span class="ms-1 rounded-sm bg-(--site-emerald-soft) px-1 py-0.5 font-medium text-(--site-emerald)">{{ diff.after }}</span>
                    </p>
                    <p class="mt-2 text-xs text-muted-foreground">{{ diff.note }}</p>
                  }
                </div>
              </div>
            </div>

            <!-- Tile 4: Context Token Meter + Kinetic Word Wheel -->
            <div class="site-bezel site-tile-hover sm:col-span-2">
              <div class="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 sm:items-center sm:gap-6">
                <div class="min-w-0">
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <span class="font-medium text-foreground">Context window</span>
                    <span class="font-mono text-muted-foreground tabular-nums">{{ tokenCount() }} / 16k</span>
                  </div>
                  <div class="mt-2.5 flex gap-0.5" aria-hidden="true">
                    @for (slot of tokenSlots; track slot) {
                      <span
                        class="h-2.5 flex-1 rounded-sm transition-colors duration-(--duration-base) ease-standard"
                        [class]="slot < activeSlots() ? (slot > 17 ? 'bg-(--site-violet-bright)' : 'bg-(--site-cobalt)') : 'bg-accent'"
                      ></span>
                    }
                  </div>
                  <div class="mt-2.5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span class="tabular-nums">{{ tokenPercent() }}% used</span>
                    <button
                      type="button"
                      class="cursor-pointer rounded-md border border-border px-2 py-0.5 font-medium text-foreground outline-none transition-colors duration-(--duration-fast) hover:border-(--site-cobalt-border) hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring"
                      (click)="simulateTokens()"
                    >
                      Simulate turn
                    </button>
                  </div>
                </div>

                <!-- Kinetic vertical word wheel -->
                <div class="flex items-center justify-center gap-2 border-t border-border pt-4 sm:border-s sm:border-t-0 sm:pt-0 sm:ps-6">
                  <span class="text-title font-semibold text-foreground">We animate</span>
                  <span class="site-wheel-mask inline-block h-8 overflow-hidden text-title font-semibold text-(--site-cobalt-text)">
                    <span class="site-wheel-track flex flex-col">
                      @for (word of wheelWords; track word) {
                        <span class="flex h-8 items-center">{{ word }}</span>
                      }
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <!-- Tile 5: Interactive Spring Area Chart -->
            <div class="site-bezel site-tile-hover sm:col-span-2">
              <div class="rounded-xl border border-border bg-card p-4">
                <div class="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p class="text-xs font-medium text-muted-foreground">Sample shop revenue</p>
                    <p class="mt-0.5 flex items-baseline gap-2">
                      <arc-count-up class="text-figure font-semibold tabular-nums" [value]="chart().value" format="currency" />
                      <arc-metric-delta [value]="chart().delta" />
                    </p>
                  </div>
                  <div class="flex items-center gap-1 rounded-lg border border-border bg-muted p-0.5" role="group" aria-label="Chart range">
                    @for (range of chartRanges; track range) {
                      <button
                        type="button"
                        class="h-7 cursor-pointer rounded-md px-2.5 text-xs font-medium text-muted-foreground outline-none transition-colors duration-(--duration-fast) hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-panel"
                        [attr.aria-pressed]="chartRange() === range"
                        (click)="chartRange.set(range)"
                      >
                        {{ range }}
                      </button>
                    }
                  </div>
                </div>

                <svg viewBox="0 0 420 120" class="mt-3 h-28 w-full overflow-visible" role="img" [attr.aria-label]="'Area chart of sample shop revenue, $' + chart().value.toLocaleString('en-US') + ' over ' + chartRange()">
                  <defs>
                    <linearGradient id="hero-cobalt-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" style="stop-color: var(--site-cobalt); stop-opacity: 0.24" />
                      <stop offset="100%" style="stop-color: var(--site-cobalt); stop-opacity: 0" />
                    </linearGradient>
                    <linearGradient id="hero-emerald-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" style="stop-color: var(--site-emerald-bright); stop-opacity: 0.18" />
                      <stop offset="100%" style="stop-color: var(--site-emerald-bright); stop-opacity: 0" />
                    </linearGradient>
                  </defs>
                  <line x1="0" y1="30" x2="420" y2="30" stroke="var(--border)" stroke-dasharray="3 4" />
                  <line x1="0" y1="68" x2="420" y2="68" stroke="var(--border)" stroke-dasharray="3 4" />
                  <line x1="0" y1="104" x2="420" y2="104" stroke="var(--border)" />
                  <path [attr.d]="primaryArea()" fill="url(#hero-cobalt-fill)" />
                  <path [attr.d]="secondaryArea()" fill="url(#hero-emerald-fill)" />
                  <path [attr.d]="primaryLine()" fill="none" stroke="var(--site-cobalt)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                  <path [attr.d]="secondaryLine()" fill="none" stroke="var(--site-emerald-bright)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                  @let lastP = primaryPoints()[primaryPoints().length - 1];
                  @let lastS = secondaryPoints()[secondaryPoints().length - 1];
                  <circle [attr.cx]="lastP.x" [attr.cy]="lastP.y" r="4" fill="var(--site-cobalt)" stroke="var(--card)" stroke-width="2" />
                  <circle [attr.cx]="lastS.x" [attr.cy]="lastS.y" r="3.5" fill="var(--site-emerald-bright)" stroke="var(--card)" stroke-width="2" />
                </svg>
                <div class="mt-1 flex justify-between text-xs text-muted-foreground tabular-nums">
                  @for (label of chart().labels; track $index) {
                    <span>{{ label }}</span>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class HeroBento {
  private readonly window = inject(DOCUMENT).defaultView;
  private ticker: ReturnType<typeof setInterval> | undefined;
  private traceTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly counts = SITE_COUNTS;
  protected readonly stack = STACK;
  protected readonly runners: readonly Runner[] = ['npx', 'pnpm', 'bun'];
  protected readonly wheelWords = WHEEL_WORDS;
  protected readonly waveBars = [0, 180, 320, 120, 260];
  protected readonly tokenSlots = Array.from({ length: 24 }, (_, i) => i);

  protected readonly installMode = signal<InstallMode>('cli');
  protected readonly runner = signal<Runner>('npx');
  protected readonly commandParts = computed(() => {
    const r = this.runner();
    const run = r === 'pnpm' ? 'pnpm dlx' : r === 'bun' ? 'bunx' : 'npx';
    if (this.installMode() === 'mcp') {
      return { prefix: 'claude mcp add arc-ng -- ', pkg: `${run} -y arc-ng-mcp` };
    }
    return { prefix: `${run} `, pkg: 'arc-ng init' };
  });
  protected readonly command = computed(() => `${this.commandParts().prefix}${this.commandParts().pkg}`);

  private readonly useCaseIndex = signal(0);
  protected readonly useCase = computed(() => USE_CASES[this.useCaseIndex()]);

  protected readonly promptModes = [
    { id: 'search' as const, label: 'Deep Search', icon: 'lucideGlobe' },
    { id: 'think' as const, label: 'Think', icon: 'lucideLightbulb' },
    { id: 'canvas' as const, label: 'Canvas', icon: 'lucideLayers' },
  ];
  protected readonly activeModes = signal<readonly PromptMode[]>(['think']);
  protected readonly traceState = signal<'idle' | 'running' | 'done'>('idle');

  protected readonly orbActive = signal(true);

  protected readonly dynamicKeys: readonly DynamicTab[] = ['components', 'blocks', 'mcp'];
  protected readonly dynamicMap = DYNAMIC_TABS;
  protected readonly dynamicTab = signal<DynamicTab>('components');
  protected readonly currentDynamic = computed(() => DYNAMIC_TABS[this.dynamicTab()]);

  protected readonly diffTones: readonly { readonly id: DiffTone; readonly label: string }[] = [
    { id: 'shorter', label: 'Shorter' },
    { id: 'clearer', label: 'Clearer' },
    { id: 'technical', label: 'Technical' },
  ];
  protected readonly diffTone = signal<DiffTone>('shorter');
  protected readonly currentDiff = computed(() => DIFFS[this.diffTone()]);

  private readonly tokenStep = signal(0);
  private readonly tokenSamples = [1_711, 5_420, 10_880, 13_640];
  protected readonly tokenCount = computed(() => this.tokenSamples[this.tokenStep()].toLocaleString('en-US'));
  protected readonly tokenPercent = computed(() => Math.round((this.tokenSamples[this.tokenStep()] / 16_000) * 100));
  protected readonly activeSlots = computed(() => Math.max(2, Math.round((this.tokenPercent() / 100) * 24)));

  protected readonly chartRanges: readonly ChartRange[] = ['7d', '30d', '90d'];
  protected readonly chartRange = signal<ChartRange>('30d');
  protected readonly chart = computed(() => CHART_DATA[this.chartRange()]);
  protected readonly primaryPoints = computed(() => this.toPoints(this.chart().primary));
  protected readonly secondaryPoints = computed(() => this.toPoints(this.chart().secondary));
  protected readonly primaryLine = computed(() => this.toLine(this.primaryPoints()));
  protected readonly secondaryLine = computed(() => this.toLine(this.secondaryPoints()));
  protected readonly primaryArea = computed(() => this.toArea(this.primaryPoints()));
  protected readonly secondaryArea = computed(() => this.toArea(this.secondaryPoints()));

  constructor() {
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      const reduced = this.window?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      if (!reduced) {
        this.ticker = setInterval(() => this.nextUseCase(), 3200);
      }
    });
    destroy.onDestroy(() => {
      clearInterval(this.ticker);
      clearTimeout(this.traceTimer);
    });
  }

  protected nextUseCase(): void {
    this.useCaseIndex.update((i) => (i + 1) % USE_CASES.length);
  }

  protected togglePromptMode(mode: PromptMode): void {
    this.activeModes.update((list) => (list.includes(mode) ? list.filter((m) => m !== mode) : [...list, mode]));
  }

  protected runTrace(): void {
    clearTimeout(this.traceTimer);
    this.traceState.set('running');
    this.traceTimer = setTimeout(() => this.traceState.set('done'), 900);
  }

  protected simulateTokens(): void {
    this.tokenStep.update((s) => (s + 1) % this.tokenSamples.length);
  }

  private toPoints(values: readonly number[]): readonly { x: number; y: number }[] {
    const width = 412;
    const step = width / (values.length - 1);
    return values.map((v, i) => ({ x: Math.round(4 + i * step), y: Math.round(102 - v * 0.9) }));
  }

  private toLine(points: readonly { x: number; y: number }[]): string {
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
  }

  private toArea(points: readonly { x: number; y: number }[]): string {
    const first = points[0];
    const last = points[points.length - 1];
    return `${this.toLine(points)} L${last.x} 104 L${first.x} 104 Z`;
  }
}
