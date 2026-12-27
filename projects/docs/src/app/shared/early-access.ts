import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  ArcCopyButton,
  HlmButtonImports,
  HlmCheckboxImports,
  HlmInputImports,
  HlmLabelImports,
  HlmTextareaImports,
} from '@arc-ng/ui';
import { SITE_CONFIG } from '../site.config';

const PRO_FEATURES = [
  'Data Table',
  'Kanban Board',
  'Date Range Picker',
  'Multi-Step Form',
  'AI Chat / MCP integration',
  'Full-page SaaS templates',
  'Other',
] as const;

const EXPERIENCE_LEVELS = [
  { id: '', label: 'Skip' },
  { id: 'New to Angular', label: 'New to Angular' },
  { id: '1-3 years', label: '1–3 years' },
  { id: '3+ years', label: '3+ years' },
] as const;

const PAY_OPTIONS = [
  { id: '', label: 'Skip' },
  { id: 'Yes, for personal projects', label: 'Yes, personally' },
  { id: 'Yes, for my team or company', label: 'Yes, for my team' },
  { id: 'Maybe, depends on scope', label: 'Maybe' },
  { id: 'Free tier only', label: 'Free tier only' },
] as const;

/**
 * Zero-cost early-access interest composer.
 * Builds a pre-filled GitHub issue URL (or copies a plain Markdown summary) so nothing is
 * silently discarded without a backend.
 */
@Component({
  selector: 'app-early-access',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ArcCopyButton,
    HlmButtonImports,
    HlmCheckboxImports,
    HlmInputImports,
    HlmLabelImports,
    HlmTextareaImports,
  ],
  host: { class: 'block' },
  template: `
    <div class="rounded-lg border border-border bg-card p-6 shadow-panel sm:p-8">
      <div class="grid gap-6">
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="grid gap-2">
            <label hlmLabel for="ea-name">Name or GitHub username <span class="font-normal text-muted-foreground">(optional)</span></label>
            <input
              hlmInput
              id="ea-name"
              type="text"
              autocomplete="username"
              placeholder="@your-handle"
              [value]="name()"
              (input)="name.set(read($event))"
            />
          </div>
          <div class="grid gap-2">
            <label hlmLabel for="ea-contact">Preferred contact <span class="font-normal text-muted-foreground">(optional)</span></label>
            <input
              hlmInput
              id="ea-contact"
              type="text"
              placeholder="GitHub handle or public contact"
              [value]="contact()"
              (input)="contact.set(read($event))"
            />
          </div>
        </div>

        <div class="grid gap-2">
          <label hlmLabel for="ea-interest">What interests you most about Arc-NG? <span class="font-normal text-muted-foreground">(optional)</span></label>
          <input
            hlmInput
            id="ea-interest"
            type="text"
            placeholder="Angular 22 signals, copy-paste ownership, RTL, MCP workflow..."
            [value]="interest()"
            (input)="interest.set(read($event))"
          />
        </div>

        <fieldset class="grid gap-3">
          <legend class="text-sm font-medium">Which Pro features would you actually use?</legend>
          <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            @for (feature of features; track feature; let i = $index) {
              <label [for]="'ea-feature-' + i" class="flex cursor-pointer items-center gap-2.5 text-sm">
                <hlm-checkbox
                  [inputId]="'ea-feature-' + i"
                  [checked]="selectedFeatures().includes(feature)"
                  (checkedChange)="toggleFeature(feature, $event)"
                />
                <span>{{ feature }}</span>
              </label>
            }
          </div>
        </fieldset>

        <div class="grid gap-6 sm:grid-cols-2">
          <fieldset class="grid gap-2.5">
            <legend class="text-sm font-medium">Angular experience <span class="font-normal text-muted-foreground">(optional)</span></legend>
            <div class="flex flex-wrap gap-2">
              @for (option of experienceLevels; track option.id) {
                <label
                  class="flex cursor-pointer items-center rounded-md border border-outline px-3 py-1.5 text-sm transition-colors duration-(--duration-fast) hover:bg-accent has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring pointer-coarse:min-h-11"
                >
                  <input
                    type="radio"
                    name="ea-experience"
                    class="sr-only"
                    [value]="option.id"
                    [checked]="experience() === option.id"
                    (change)="experience.set(option.id)"
                  />
                  {{ option.label }}
                </label>
              }
            </div>
          </fieldset>

          <fieldset class="grid gap-2.5">
            <legend class="text-sm font-medium">Would you consider paying for this? <span class="font-normal text-muted-foreground">(optional)</span></legend>
            <div class="flex flex-wrap gap-2">
              @for (option of payOptions; track option.id) {
                <label
                  class="flex cursor-pointer items-center rounded-md border border-outline px-3 py-1.5 text-sm transition-colors duration-(--duration-fast) hover:bg-accent has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring pointer-coarse:min-h-11"
                >
                  <input
                    type="radio"
                    name="ea-pay"
                    class="sr-only"
                    [value]="option.id"
                    [checked]="willingness() === option.id"
                    (change)="willingness.set(option.id)"
                  />
                  {{ option.label }}
                </label>
              }
            </div>
          </fieldset>
        </div>

        <div class="grid gap-2">
          <label hlmLabel for="ea-problem">What problem are you currently trying to solve that Arc-NG Pro could help with?</label>
          <textarea
            hlmTextarea
            id="ea-problem"
            rows="3"
            placeholder="Describe the app, screen, or workflow you are building..."
            [value]="problem()"
            (input)="problem.set(read($event))"
          ></textarea>
        </div>

        <div class="flex flex-wrap items-center gap-3 border-t border-border pt-5">
          <a hlmBtn target="_blank" rel="noopener" [href]="issueUrl()">
            {{ hasInput() ? 'Open pre-filled GitHub issue' : 'Request Early Access on GitHub' }}
          </a>
          <arc-copy-button [value]="summary()" label="Copy summary" variant="outline" size="default" />
          <a target="_blank" rel="noopener" [href]="site.feedbackIssueUrl" class="site-link text-sm">
            Share general feedback instead
          </a>
        </div>

        <p class="max-w-[68ch] text-xs/5 text-muted-foreground">
          This site runs no form backend or paid tracking service during validation. The button opens a GitHub issue in a new tab so you can review and submit it directly — nothing is sent or stored by this page. GitHub issues are public, so leave out private email addresses if you prefer contact via your GitHub handle.
        </p>
      </div>
    </div>
  `,
})
export class EarlyAccess {
  protected readonly site = SITE_CONFIG;
  protected readonly features = PRO_FEATURES;
  protected readonly experienceLevels = EXPERIENCE_LEVELS;
  protected readonly payOptions = PAY_OPTIONS;

  protected readonly name = signal('');
  protected readonly contact = signal('');
  protected readonly interest = signal('');
  protected readonly experience = signal('');
  protected readonly willingness = signal('');
  protected readonly problem = signal('');
  protected readonly selectedFeatures = signal<readonly string[]>([]);

  protected readonly hasInput = computed(
    () =>
      Boolean(
        this.name().trim() ||
          this.contact().trim() ||
          this.interest().trim() ||
          this.experience() ||
          this.willingness() ||
          this.problem().trim() ||
          this.selectedFeatures().length,
      ),
  );

  protected readonly summary = computed(() => {
    const lines = [
      '### Early Access Request',
      '',
      `- **Name / GitHub:** ${this.name().trim() || 'Not specified'}`,
      `- **Preferred contact:** ${this.contact().trim() || 'GitHub handle'}`,
      `- **Angular experience:** ${this.experience() || 'Not specified'}`,
      `- **What interests me most:** ${this.interest().trim() || 'Not specified'}`,
      `- **Pro features I would use:** ${this.selectedFeatures().length ? this.selectedFeatures().join(', ') : 'Not specified'}`,
      `- **Would consider paying:** ${this.willingness() || 'Not specified'}`,
      '',
      '### Problem I am trying to solve',
      this.problem().trim() || 'Not specified',
    ];
    return lines.join('\n');
  });

  protected readonly issueUrl = computed(() => {
    if (!this.hasInput()) return SITE_CONFIG.earlyAccessIssueUrl;
    const focus = this.selectedFeatures()[0] ?? 'Arc-NG Pro';
    const title = `[Early Access] ${focus}`;
    const params = new URLSearchParams({
      labels: 'early-access',
      title,
      body: this.summary(),
    });
    return `${SITE_CONFIG.githubUrl}/issues/new?${params.toString()}`;
  });

  protected read(event: Event): string {
    return (event.target as HTMLInputElement | HTMLTextAreaElement).value;
  }

  protected toggleFeature(feature: string, checked: boolean): void {
    this.selectedFeatures.update((current) =>
      checked
        ? current.includes(feature)
          ? current
          : [...current, feature]
        : current.filter((item) => item !== feature),
    );
  }
}
