import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@arc-ng/ui/button';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArchive, lucideCopy, lucidePencil, lucidePlay } from '@ng-icons/lucide';
import { COLOR_GROUPS, DURATIONS, RADII, TYPE_SIZES } from '../generated/site/foundations';
import { CodeBlock } from '../shared/code-block';
import { PageToc } from '../shared/page-toc';

type Theme = 'light' | 'dark';

const DESCRIPTION = 'The colours, type, spacing and motion that every component and block is made of.';

const COLOR_TEXT: Readonly<Record<string, string>> = {
  surfaces: 'In the dark, a surface gets lighter as it rises. In the light, white panels sit on a grey page.',
  text: 'Two strengths are enough. Use size and weight for the rest.',
  lines: 'Lines are quiet where they separate, and strong enough to find where you can type.',
  current: 'Near-black, or off-white in the dark. It marks only what is current. Set these three for your brand.',
  brand: 'One strong colour for the pages that sell, in marketing blocks only. Change brand, its foreground and its text, and every scene follows.',
  ai: 'One hue for the assistant, in AI blocks only. Change these three to give your AI its own colour.',
  status: 'Hues mean something here, so always add an icon or a word. Red always means danger.',
  charts: 'Use them in order. Neighbours stay apart for people with colour blindness.',
};

const [title, figure, display] = TYPE_SIZES;

/** The design system: every token, drawn with the token itself. Values come from `tokens.css`. */
@Component({
  selector: 'app-foundations',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CodeBlock, HlmButtonImports, NgIcon, PageToc, RouterLink],
  providers: [provideIcons({ lucideArchive, lucideCopy, lucidePencil, lucidePlay })],
  template: `
    <div class="flex gap-10">
      <article class="min-w-0 flex-1 py-10 lg:py-12">
        <header class="max-w-[68ch]">
          <h1 class="text-display font-semibold">Design system</h1>
          <p class="mt-2 text-base/7 text-pretty text-muted-foreground">{{ description }}</p>
          <div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <a target="_blank" rel="noopener" href="/docs/foundations.md" class="site-link">View as Markdown</a>
            <a routerLink="/themes" class="site-link">Make it yours</a>
          </div>
        </header>

        @for (group of colors; track group.id) {
          <section [attr.aria-labelledby]="group.id" class="mt-16">
            <h2 [id]="group.id" class="scroll-mt-32 text-title font-semibold lg:scroll-mt-20">{{ group.title }}</h2>
            <p class="mt-1 max-w-[68ch] text-base/7 text-pretty text-muted-foreground">{{ colorText[group.id] }}</p>

            @if (group.id === 'surfaces') {
              <div class="mt-6 grid gap-4 md:grid-cols-2" aria-hidden="true">
                @for (theme of themes; track theme) {
                  <div [class]="theme" class="rounded-xl border border-border bg-background p-4 text-sm text-foreground">
                    <p class="flex justify-between gap-2"><span>Page</span><code class="font-mono text-muted-foreground">{{ surface(theme, 'background') }}</code></p>
                    <div class="mt-4 rounded-lg border border-border bg-card p-4 shadow-panel">
                      <p class="flex justify-between gap-2"><span>Card</span><code class="font-mono text-muted-foreground">{{ surface(theme, 'card') }}</code></p>
                      <p class="mt-4 flex justify-between gap-2 rounded-md bg-muted p-3"><span>Filled area</span><code class="font-mono text-muted-foreground">{{ surface(theme, 'muted') }}</code></p>
                      <div class="ms-auto mt-4 w-5/6 rounded-lg border border-border bg-popover p-1.5 shadow-popover">
                        <p class="flex justify-between gap-2 px-2 py-1.5"><span>Menu</span><code class="font-mono text-muted-foreground">{{ surface(theme, 'popover') }}</code></p>
                        <p class="flex items-center gap-2 rounded-sm px-2 py-1.5"><ng-icon name="lucidePencil" class="icon-4 icon-muted-foreground" />Rename</p>
                        <p class="flex items-center gap-2 rounded-sm bg-accent px-2 py-1.5">
                          <ng-icon name="lucideCopy" class="icon-4 icon-muted-foreground" />Selected
                          <code class="ms-auto font-mono text-muted-foreground">{{ surface(theme, 'accent') }}</code>
                        </p>
                        <p class="flex items-center gap-2 rounded-sm px-2 py-1.5"><ng-icon name="lucideArchive" class="icon-4 icon-muted-foreground" />Archive</p>
                      </div>
                    </div>
                  </div>
                }
              </div>
            }

            <div class="mt-6 overflow-x-auto rounded-lg border border-border bg-card shadow-panel" tabindex="0" role="region" [attr.aria-label]="group.title + ' tokens'">
              <table class="w-full min-w-120 table-fixed sm:min-w-2xl text-start text-sm">
                <thead class="text-muted-foreground">
                  <tr class="border-b border-border">
                    <th scope="col" class="w-48 px-4 py-2.5 text-start font-medium sm:w-52">Token</th>
                    <th scope="col" class="hidden px-4 py-2.5 text-start font-medium sm:table-cell">Use</th>
                    <th scope="col" class="w-44 px-4 py-2.5 text-start font-medium">Light</th>
                    <th scope="col" class="w-44 px-4 py-2.5 text-start font-medium">Dark</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-border">
                  @for (token of group.tokens; track token.name) {
                    <tr>
                      <th scope="row" class="px-4 py-3 text-start font-normal"><code class="font-mono whitespace-nowrap">--{{ token.name }}</code><span class="block text-muted-foreground sm:hidden">{{ token.use }}</span></th>
                      <td class="hidden px-4 py-3 text-muted-foreground sm:table-cell">{{ token.use }}</td>
                      @for (theme of themes; track theme) {
                        <td class="px-4 py-3">
                          <div class="flex items-center gap-3">
                            <span [class]="theme" class="grid size-8 shrink-0 place-items-center rounded-md border border-border bg-background" aria-hidden="true">
                              <span class="size-5 rounded-sm border border-border" [style.background]="'var(--' + token.name + ')'"></span>
                            </span>
                            <span>
                              <code class="block font-mono whitespace-nowrap">{{ token[theme] }}</code>
                              @if (token.contrast; as contrast) {
                                <span class="block text-xs whitespace-nowrap text-muted-foreground">at least {{ contrast[theme] }}:1</span>
                              }
                            </span>
                          </div>
                        </td>
                      }
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        }

        <section aria-labelledby="type" class="mt-16">
          <h2 id="type" class="scroll-mt-32 text-title font-semibold lg:scroll-mt-20">Type</h2>
          <p class="mt-1 max-w-[68ch] text-base/7 text-pretty text-muted-foreground">
            Hanken Grotesk for everything people read, JetBrains Mono for commands, versions and code. Numbers have equal widths, so columns line up.
          </p>
          <ul class="mt-6 divide-y divide-border border-y border-border">
            @for (size of type; track size.class) {
              <li class="grid items-baseline gap-x-8 gap-y-2 py-5 lg:grid-cols-[minmax(0,1fr)_15rem]">
                <p [class]="size.class" class="min-w-0 wrap-break-word">{{ size.sample }}</p>
                <p class="text-sm">
                  <code class="font-mono">{{ size.name }}</code>
                  <span class="block text-muted-foreground">{{ size.detail }}</span>
                </p>
              </li>
            }
          </ul>
        </section>

        <section aria-labelledby="spacing" class="mt-16">
          <h2 id="spacing" class="scroll-mt-32 text-title font-semibold lg:scroll-mt-20">Spacing</h2>
          <p class="mt-1 max-w-[68ch] text-base/7 text-pretty text-muted-foreground">
            Nine steps. Controls are 32 or 36px high, and at least 44px on touch screens. This website also uses 96 and 128px between sections.
          </p>
          <ul class="mt-6 grid gap-2">
            @for (step of spacing; track step) {
              <li class="flex items-center gap-4 text-sm">
                <code class="w-10 text-end font-mono">{{ step }}</code>
                <span class="h-4 rounded-xs bg-muted-foreground" [style.width.px]="step" aria-hidden="true"></span>
              </li>
            }
          </ul>
        </section>

        <section aria-labelledby="radius" class="mt-16">
          <h2 id="radius" class="scroll-mt-32 text-title font-semibold lg:scroll-mt-20">Radius</h2>
          <p class="mt-1 max-w-[68ch] text-base/7 text-pretty text-muted-foreground">
            Larger things are rounder. Change <code class="font-mono text-sm">--radius</code> to change all four.
          </p>
          <ul class="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
            @for (radius of radii; track radius.name) {
              <li class="text-sm">
                <div class="h-20 border-s border-t border-input bg-card" [style.border-start-start-radius.px]="radius.px" aria-hidden="true"></div>
                <p class="mt-3"><code class="font-mono">rounded-{{ radius.name }}</code></p>
                <p class="text-muted-foreground">{{ radius.px }}px, {{ radiusUse[radius.name] }}</p>
              </li>
            }
          </ul>
        </section>

        <section aria-labelledby="depth" class="mt-16">
          <h2 id="depth" class="scroll-mt-32 text-title font-semibold lg:scroll-mt-20">Edges and depth</h2>
          <p class="mt-1 max-w-[68ch] text-base/7 text-pretty text-muted-foreground">
            A 1px line does the work. Panels also get a light line along the top in the dark, and only things that float have a shadow.
          </p>
          <div class="mt-6 grid gap-4 md:grid-cols-2">
            @for (theme of themes; track theme) {
              <ul [class]="theme" class="grid grid-cols-3 gap-4 overflow-hidden rounded-xl border border-border bg-background p-6 text-sm text-foreground sm:p-8">
                <li class="grid h-28 content-end rounded-lg border border-border bg-card p-3 shadow-panel">Panel</li>
                <li class="grid h-28 content-end rounded-lg border border-border bg-popover p-3 shadow-popover">Menu</li>
                <li class="grid h-28 content-end rounded-xl border border-border bg-popover p-3 shadow-dialog">Dialog</li>
              </ul>
            }
          </div>
          <p class="mt-3 text-sm text-muted-foreground">
            <code class="font-mono">shadow-panel</code>, <code class="font-mono">shadow-popover</code> and <code class="font-mono">shadow-dialog</code>
          </p>
        </section>

        <section aria-labelledby="motion" class="mt-16">
          <h2 id="motion" class="scroll-mt-32 text-title font-semibold lg:scroll-mt-20">Motion</h2>
          <p class="mt-1 max-w-[68ch] text-base/7 text-pretty text-muted-foreground">
            Things move only when they change: opened, moved, confirmed or updated. When someone asks for reduced motion, all four times drop to almost zero.
          </p>
          <div class="mt-6 rounded-lg border border-border bg-card shadow-panel">
            <ul class="grid gap-6 p-5">
              @for (duration of durations; track duration.name) {
                <li class="grid items-center gap-x-6 gap-y-2 text-sm sm:grid-cols-[14rem_minmax(0,1fr)]">
                  <p>
                    <code class="font-mono">--duration-{{ duration.name }}</code>
                    <span class="block text-muted-foreground">{{ duration.ms }}ms, {{ motionUse[duration.name] }}</span>
                  </p>
                  <div class="@container rounded-full bg-muted p-1" aria-hidden="true">
                    <div
                      class="size-5 rounded-full bg-primary transition-transform"
                      [class.ease-spring]="duration.name === 'spring'"
                      [class.ease-standard]="duration.name !== 'spring'"
                      [style.transition-duration]="'var(--duration-' + duration.name + ')'"
                      [class]="moved() ? 'translate-x-[calc(100cqw-100%)] rtl:-translate-x-[calc(100cqw-100%)]' : ''"
                    ></div>
                  </div>
                </li>
              }
            </ul>
            <div class="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3 text-sm">
              <button hlmBtn variant="outline" size="sm" type="button" (click)="moved.set(!moved())">
                <ng-icon name="lucidePlay" aria-hidden="true" />
                Play motion
              </button>
              <span class="font-mono text-muted-foreground"><code>ease-standard</code>, <code>ease-spring</code></span>
            </div>
          </div>
        </section>

        <section aria-labelledby="brand" class="mt-16 max-w-3xl">
          <h2 id="brand" class="scroll-mt-32 text-title font-semibold lg:scroll-mt-20">Use your own values</h2>
          <p class="mt-1 text-base/7 text-pretty text-muted-foreground">
            Set a token in your own stylesheet and it wins over ours. The tokens file has no rules for elements, so it does not change the rest of your app.
          </p>
          <app-code-block class="mt-6 block" [code]="brandCode" language="css" />
          <p class="mt-4 text-base/7"><a routerLink="/docs" fragment="change-the-look" class="site-link">How to change the look</a></p>
        </section>
      </article>

      <app-page-toc
        class="sticky top-14 hidden h-fit w-52 shrink-0 py-12 xl:block"
        [entries]="headings"
      />
    </div>
  `,
})
export class Foundations {
  protected readonly description = DESCRIPTION;
  protected readonly themes: readonly Theme[] = ['light', 'dark'];
  protected readonly colors = COLOR_GROUPS;
  protected readonly colorText = COLOR_TEXT;
  protected readonly radii = RADII;
  protected readonly durations = DURATIONS;
  protected readonly spacing = [4, 8, 12, 16, 20, 24, 32, 48, 64] as const;
  protected readonly radiusUse: Readonly<Record<string, string>> = {
    sm: 'items in a menu',
    md: 'controls',
    lg: 'cards and menus',
    xl: 'dialogs',
  };
  protected readonly motionUse: Readonly<Record<string, string>> = {
    fast: 'hover and focus',
    base: 'menus and switches',
    slow: 'dialogs and charts',
    spring: 'switches and gliding indicators',
  };
  protected readonly type = [
    { name: 'text-hero', class: 'text-hero font-semibold', sample: 'Built block by block', detail: '40 to 68px, this website only' },
    { name: 'text-headline', class: 'text-headline font-semibold', sample: 'Everything on one page', detail: '30 to 48px, this website only' },
    { name: 'text-display', class: 'text-display font-semibold', sample: 'Team settings', detail: `${display.px}px, page headings` },
    { name: 'text-figure', class: 'text-figure font-semibold', sample: '$48,290.50', detail: `${figure.px}px, key figures` },
    { name: 'text-title', class: 'text-title font-semibold', sample: 'Invoices due this week', detail: `${title.px}px, titles` },
    { name: 'text-base', class: 'text-base/7', sample: 'We sent the invoice to your billing contact. They have 14 days to pay it.', detail: '16px, reading' },
    { name: 'text-sm', class: 'text-sm', sample: 'Send a reminder', detail: '14px, interface' },
    { name: 'text-xs', class: 'text-xs', sample: 'Updated at 12:40', detail: '12px, axis labels and timestamps' },
    { name: 'font-mono', class: 'font-mono text-sm', sample: 'npx arc-ng add data-table', detail: 'Commands, versions and code' },
  ] as const;
  protected readonly headings = [
    ...COLOR_GROUPS.map(({ id, title: text }) => ({ id, title: text })),
    { id: 'type', title: 'Type' },
    { id: 'spacing', title: 'Spacing' },
    { id: 'radius', title: 'Radius' },
    { id: 'depth', title: 'Edges and depth' },
    { id: 'motion', title: 'Motion' },
    { id: 'brand', title: 'Use your own values' },
  ];
  protected readonly brandCode = `:root {
  --primary: oklch(0.45 0.16 265);
  --primary-hover: oklch(0.39 0.16 265);
  --primary-foreground: oklch(0.985 0 0);
  --radius: 0.5rem;
}

.dark {
  --primary: oklch(0.74 0.12 275);
  --primary-hover: oklch(0.8 0.1 275);
  --primary-foreground: oklch(0.16 0 0);
}`;
  /** Which end the motion samples are at. */
  protected readonly moved = signal(false);

  constructor() {
    inject(Meta).updateTag({ name: 'description', content: DESCRIPTION });
  }

  protected surface(theme: Theme, name: string): string {
    return COLOR_GROUPS[0].tokens.find((token) => token.name === name)?.[theme] ?? '';
  }
}
