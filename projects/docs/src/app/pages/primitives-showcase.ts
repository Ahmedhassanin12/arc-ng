import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ArcCopyButton,
  ArcCountUp,
  ArcMetricDelta,
  ArcSegmented,
  ArcSparkline,
  HlmAvatarImports,
  HlmBadgeImports,
  HlmButtonImports,
  HlmCardImports,
  HlmLabelImports,
  HlmSeparatorImports,
  HlmSwitchImports,
  HlmTextareaImports,
} from '@arc-ng/ui';

@Component({
  selector: 'app-primitives-showcase',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HlmButtonImports,
    HlmCardImports,
    HlmBadgeImports,
    HlmAvatarImports,
    HlmLabelImports,
    HlmTextareaImports,
    HlmSwitchImports,
    HlmSeparatorImports,
    ArcCopyButton,
    ArcMetricDelta,
    ArcCountUp,
    ArcSegmented,
    ArcSparkline,
  ],
  template: `
    <div class="flex flex-col gap-12 pb-12">
      <header>
        <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">UI Primitives &amp; Composites</h1>
        <p class="mt-1.5 max-w-2xl text-sm text-muted-foreground">
          Foundational Wave 1 building blocks powering Arc-NG blocks. All styling flows from semantic
          Tailwind v4 design tokens in light and dark modes.
        </p>
      </header>

      <!-- Section 1: Spartan Helm Primitives -->
      <section aria-labelledby="spartan-wave1-heading" class="flex flex-col gap-6">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="spartan-wave1-heading" class="text-xl font-semibold tracking-tight">
              Spartan Helm Primitives (Wave 1)
            </h2>
            <p class="mt-0.5 text-sm text-muted-foreground">
              Accessible primitives built on <code class="rounded bg-muted px-1 py-0.5 text-xs">&#64;spartan-ng/brain</code>
              and exposed via <code class="rounded bg-muted px-1 py-0.5 text-xs">&#64;arc-ng/ui/*</code>.
            </p>
          </div>
          <span hlmBadge variant="secondary">MIT · 8 Wave 1 primitives</span>
        </div>

        <div class="grid gap-6 md:grid-cols-2">
          <!-- Button -->
          <article hlmCard>
            <div hlmCardHeader>
              <h3 hlmCardTitle>Button</h3>
              <p hlmCardDescription>Required base for actions and ArcCopyButton.</p>
            </div>
            <div hlmCardContent class="flex flex-col gap-3">
              <div class="flex flex-wrap items-center gap-2">
                <button hlmBtn type="button">Primary</button>
                <button hlmBtn variant="secondary" type="button">Secondary</button>
                <button hlmBtn variant="outline" type="button">Outline</button>
                <button hlmBtn variant="ghost" type="button">Ghost</button>
                <button hlmBtn variant="destructive" type="button">Destructive</button>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <button hlmBtn size="xs" type="button">XS</button>
                <button hlmBtn size="sm" type="button">SM</button>
                <button hlmBtn size="default" type="button">Default</button>
                <button hlmBtn disabled type="button">Disabled</button>
              </div>
            </div>
          </article>

          <!-- Badge -->
          <article hlmCard>
            <div hlmCardHeader>
              <h3 hlmCardTitle>Badge</h3>
              <p hlmCardDescription>Status, tier, and metadata pills.</p>
            </div>
            <div hlmCardContent class="flex flex-col gap-3">
              <div class="flex flex-wrap items-center gap-2">
                <span hlmBadge>Default</span>
                <span hlmBadge variant="secondary">Secondary</span>
                <span hlmBadge variant="outline">Outline</span>
                <span hlmBadge variant="destructive">Destructive</span>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <span hlmBadge variant="secondary" class="border-transparent bg-success-soft text-success">Active</span>
                <span hlmBadge variant="secondary" class="border-transparent bg-warning-soft text-warning">Past due</span>
                <span hlmBadge variant="secondary" class="border-transparent bg-danger-soft text-danger">Revoked</span>
              </div>
            </div>
          </article>

          <!-- Avatar & AvatarGroup -->
          <article hlmCard>
            <div hlmCardHeader>
              <h3 hlmCardTitle>Avatar &amp; AvatarGroup</h3>
              <p hlmCardDescription>Identity fallbacks, sizes, and overlapping groups.</p>
            </div>
            <div hlmCardContent class="flex flex-col gap-4">
              <div class="flex flex-wrap items-center gap-3">
                <hlm-avatar size="sm">
                  <span hlmAvatarFallback>MP</span>
                </hlm-avatar>
                <hlm-avatar>
                  <span hlmAvatarFallback>LC</span>
                </hlm-avatar>
                <hlm-avatar size="lg">
                  <span hlmAvatarFallback>SA</span>
                </hlm-avatar>
              </div>
              <div class="flex items-center gap-3">
                <hlm-avatar-group>
                  <hlm-avatar><span hlmAvatarFallback>MP</span></hlm-avatar>
                  <hlm-avatar><span hlmAvatarFallback>LC</span></hlm-avatar>
                  <hlm-avatar><span hlmAvatarFallback>HB</span></hlm-avatar>
                  <hlm-avatar><span hlmAvatarFallback>DK</span></hlm-avatar>
                  <hlm-avatar-group-count>+6</hlm-avatar-group-count>
                </hlm-avatar-group>
                <span class="text-xs text-muted-foreground">10 active collaborators</span>
              </div>
            </div>
          </article>

          <!-- Switch & Label -->
          <article hlmCard>
            <div hlmCardHeader>
              <h3 hlmCardTitle>Switch &amp; Label</h3>
              <p hlmCardDescription>Keyboard-accessible boolean controls with role="switch".</p>
            </div>
            <div hlmCardContent class="flex flex-col gap-4">
              <div class="flex items-center justify-between gap-4">
                <label hlmLabel for="prim-sw-digest" class="cursor-pointer">
                  Weekly summary emails ({{ weeklyDigest() ? 'On' : 'Off' }})
                </label>
                <hlm-switch
                  inputId="prim-sw-digest"
                  [checked]="weeklyDigest()"
                  aria-label="Weekly summary emails"
                  (checkedChange)="weeklyDigest.set($event)"
                />
              </div>
              <hlm-separator />
              <div class="flex items-center justify-between gap-4">
                <label hlmLabel for="prim-sw-sso" class="cursor-pointer">
                  Enforce SAML SSO ({{ enforceSso() ? 'On' : 'Off' }})
                </label>
                <hlm-switch
                  inputId="prim-sw-sso"
                  size="sm"
                  [checked]="enforceSso()"
                  aria-label="Enforce SAML SSO"
                  (checkedChange)="enforceSso.set($event)"
                />
              </div>
              <hlm-separator />
              <div class="flex items-center justify-between gap-4 opacity-70">
                <label hlmLabel for="prim-sw-audit">Immutable audit log (locked)</label>
                <hlm-switch
                  inputId="prim-sw-audit"
                  [checked]="true"
                  [disabled]="true"
                  aria-label="Immutable audit log"
                />
              </div>
            </div>
          </article>

          <!-- Textarea & Label -->
          <article hlmCard>
            <div hlmCardHeader>
              <h3 hlmCardTitle>Textarea &amp; Label</h3>
              <p hlmCardDescription>Multi-line text input with label association and disabled state.</p>
            </div>
            <div hlmCardContent class="flex flex-col gap-3">
              <div class="grid gap-1.5">
                <label hlmLabel for="prim-notes">Release notes</label>
                <textarea
                  hlmTextarea
                  id="prim-notes"
                  placeholder="Describe what shipped in this release..."
                  [value]="notes()"
                  (input)="onNotesInput($event)"
                ></textarea>
                <p class="text-xs text-muted-foreground">{{ notes().length }} characters</p>
              </div>
              <div class="grid gap-1.5">
                <label hlmLabel for="prim-readonly">Read-only webhook policy</label>
                <textarea
                  hlmTextarea
                  id="prim-readonly"
                  disabled
                >Retries use exponential backoff up to 6 attempts.</textarea>
              </div>
            </div>
          </article>

          <!-- Card & Separator -->
          <article hlmCard>
            <div hlmCardHeader>
              <h3 hlmCardTitle>Card &amp; Separator</h3>
              <p hlmCardDescription>Composable card sections with horizontal &amp; vertical dividers.</p>
            </div>
            <div hlmCardContent class="flex flex-col gap-4">
              <div class="flex flex-wrap items-center gap-4 text-sm">
                <span>Angular 22</span>
                <hlm-separator orientation="vertical" [decorative]="false" class="h-4" />
                <span>Tailwind v4</span>
                <hlm-separator orientation="vertical" [decorative]="false" class="h-4" />
                <span>Zoneless Signals</span>
              </div>
              <hlm-separator />
              <p class="text-xs text-muted-foreground">
                Every card header, content block, and footer aligns automatically via semantic token borders.
              </p>
            </div>
            <div hlmCardFooter class="justify-between text-xs text-muted-foreground">
              <span>Token-backed elevation</span>
              <span hlmBadge variant="outline">v0.1.0</span>
            </div>
          </article>
        </div>
      </section>

      <hlm-separator />

      <!-- Section 2: Arc-NG Composites & Domain Components -->
      <section aria-labelledby="arc-composites-heading" class="flex flex-col gap-6">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="arc-composites-heading" class="text-xl font-semibold tracking-tight">
              Arc-NG Components (Composites &amp; Domain)
            </h2>
            <p class="mt-0.5 text-sm text-muted-foreground">
              Purpose-built Angular 22 signal components layered on top of Spartan primitives.
            </p>
          </div>
          <span hlmBadge variant="outline">MIT · &#64;arc-ng/ui</span>
        </div>

        <div class="grid gap-6 md:grid-cols-2">
          <!-- ArcCopyButton -->
          <article hlmCard>
            <div hlmCardHeader>
              <h3 hlmCardTitle>ArcCopyButton <span class="ms-1 text-xs font-normal text-muted-foreground">(Composite)</span></h3>
              <p hlmCardDescription>
                SSR-safe Clipboard API button with polite live announcements and error emission.
              </p>
            </div>
            <div hlmCardContent class="flex flex-col gap-4">
              <div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2">
                <code class="text-xs font-medium text-foreground">npx arc-ng add stats-overview</code>
                <arc-copy-button
                  value="npx arc-ng add stats-overview"
                  (copied)="lastCopyEvent.set('Copied: ' + $event)"
                  (copyError)="lastCopyEvent.set('Error: ' + $event.message)"
                />
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <arc-copy-button
                  value="arc_pk_demo_01"
                  label="Copy key"
                  variant="secondary"
                  size="sm"
                  (copied)="lastCopyEvent.set('Copied: ' + $event)"
                  (copyError)="lastCopyEvent.set('Error: ' + $event.message)"
                />
                <arc-copy-button
                  value="https://arc-ng.dev"
                  size="icon"
                  ariaLabel="Copy docs URL"
                  (copied)="lastCopyEvent.set('Copied URL: ' + $event)"
                  (copyError)="lastCopyEvent.set('Error: ' + $event.message)"
                />
                <arc-copy-button value="locked" label="Disabled" [disabled]="true" />
              </div>

              @if (lastCopyEvent()) {
                <p class="text-xs text-muted-foreground" aria-live="polite">{{ lastCopyEvent() }}</p>
              }
            </div>
          </article>

          <!-- ArcMetricDelta -->
          <article hlmCard>
            <div hlmCardHeader>
              <h3 hlmCardTitle>ArcMetricDelta <span class="ms-1 text-xs font-normal text-muted-foreground">(Domain · KPI)</span></h3>
              <p hlmCardDescription>
                Semantic KPI delta badge with lowerIsBetter polarity and sr-only direction labels.
              </p>
            </div>
            <div hlmCardContent class="flex flex-col gap-4">
              <div class="flex flex-wrap items-center gap-3">
                <div class="flex items-center gap-2 text-sm">
                  <span class="text-muted-foreground">MRR:</span>
                  <arc-metric-delta [value]="0.126" />
                </div>
                <div class="flex items-center gap-2 text-sm">
                  <span class="text-muted-foreground">Conversion:</span>
                  <arc-metric-delta [value]="-0.024" />
                </div>
                <div class="flex items-center gap-2 text-sm">
                  <span class="text-muted-foreground">Flat:</span>
                  <arc-metric-delta [value]="0" />
                </div>
              </div>
              <hlm-separator />
              <div class="flex flex-wrap items-center gap-3">
                <div class="flex items-center gap-2 text-sm">
                  <span class="text-muted-foreground">Churn (lowerIsBetter):</span>
                  <arc-metric-delta [value]="-0.06" [lowerIsBetter]="true" />
                </div>
                <div class="flex items-center gap-2 text-sm">
                  <span class="text-muted-foreground">Latency (lowerIsBetter):</span>
                  <arc-metric-delta [value]="0.085" [lowerIsBetter]="true" />
                </div>
              </div>
            </div>
          </article>

          <!-- Existing Arc data/motion primitives -->
          <article hlmCard class="md:col-span-2">
            <div hlmCardHeader>
              <h3 hlmCardTitle>ArcCountUp, ArcSegmented &amp; ArcSparkline <span class="ms-1 text-xs font-normal text-muted-foreground">(Existing Data Primitives)</span></h3>
              <p hlmCardDescription>Animated number tweening, segmented control, and SVG sparkline.</p>
            </div>
            <div hlmCardContent class="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div class="flex flex-col gap-2">
                <arc-segmented [options]="rangeOptions" [(value)]="selectedRange" label="Metric range" />
                <div class="flex items-baseline gap-3">
                  <span class="text-3xl font-semibold tracking-tight">
                    <arc-count-up [value]="selectedRange() === '30d' ? 48210 : 131900" format="currency" />
                  </span>
                  <arc-metric-delta [value]="selectedRange() === '30d' ? 0.126 : 0.218" />
                </div>
              </div>
              <arc-sparkline
                class="h-12 w-full sm:w-56"
                [points]="selectedRange() === '30d' ? [30, 34, 33, 38, 41, 44, 48] : [80, 90, 97, 105, 118, 125, 132]"
                tone="success"
              />
            </div>
          </article>
        </div>
      </section>
    </div>
  `,
})
export class PrimitivesShowcase {
  protected readonly weeklyDigest = signal(true);
  protected readonly enforceSso = signal(false);
  protected readonly notes = signal('Added Wave 1 primitives and isolated Vitest coverage.');
  protected readonly lastCopyEvent = signal('');
  protected readonly rangeOptions = [
    { value: '30d' as const, label: '30 days' },
    { value: '90d' as const, label: '90 days' },
  ];
  protected readonly selectedRange = signal<'30d' | '90d'>('30d');

  protected onNotesInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement | null;
    this.notes.set(target?.value ?? '');
  }
}
