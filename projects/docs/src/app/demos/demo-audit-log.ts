import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { ArcDiffText, ArcSegmented, HlmButtonImports, HlmInputImports, type SegmentOption } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideInfo, lucideOctagonAlert, lucideTriangleAlert } from '@ng-icons/lucide';

export type AuditSeverity = 'info' | 'warning' | 'critical';

export interface AuditEvent {
  readonly id: string;
  readonly actor: string;
  readonly role?: string;
  readonly action: string;
  readonly resource: string;
  readonly category: string;
  readonly severity: AuditSeverity;
  readonly timestamp: string;
  readonly ipAddress?: string;
  readonly summary?: string;
  readonly before?: string;
  readonly after?: string;
}

const LEVELS = {
  info: ['lucideInfo', 'icon-muted-foreground', 'Info'],
  warning: ['lucideTriangleAlert', 'icon-warning', 'Warning'],
  critical: ['lucideOctagonAlert', 'icon-danger', 'Critical'],
} as const;

/** Independently authored demo-only preview for the `audit-log` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-audit-log',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcDiffText, ArcSegmented, HlmButtonImports, HlmInputImports, NgIcon],
  providers: [provideIcons({ lucideInfo, lucideOctagonAlert, lucideTriangleAlert })],
  host: { class: 'block min-w-0' },
  template: `
    <div class="rounded-lg border border-border bg-card text-sm shadow-panel">
      <div class="grid gap-4 p-5">
        <div>
          <h2 class="text-title font-semibold">{{ title() }}</h2>
          <p class="text-muted-foreground">{{ description() }}</p>
        </div>
        <arc-segmented label="Level" class="max-w-full" [options]="levelTabs" [value]="severity()" (valueChange)="$event && severity.set($event)" />
        <div class="flex gap-2">
          <input hlmInput class="min-w-0 flex-1" aria-label="Find an event" placeholder="Find an event" [value]="query()" (input)="query.set($any($event.target).value)" />
          <button hlmBtn variant="outline" type="button" class="pointer-coarse:min-h-11" [disabled]="!found().length" (click)="exportCsv.emit(found())">Export</button>
        </div>
      </div>
      @for (row of found(); track row.id) {
        @let look = looks[row.severity];
        <details class="border-t border-border" name="audit-events">
          <summary class="flex cursor-pointer items-center gap-3 px-5 py-3 outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset pointer-coarse:min-h-11">
            <ng-icon [name]="look[0]" [class]="'icon-4 shrink-0 ' + look[1]" role="img" [attr.aria-label]="look[2]" />
            <span class="min-w-0 flex-1">{{ row.actor }} {{ row.action }} <strong class="font-medium">{{ row.resource }}</strong></span>
            <span class="shrink-0 text-muted-foreground">{{ row.timestamp }}</span>
          </summary>
          <div class="grid gap-3 px-5 pb-4">
            <p class="text-muted-foreground">{{ row.summary }}</p>
            <p class="text-muted-foreground">{{ row.role }} <span class="font-mono" dir="ltr">{{ row.ipAddress }}</span></p>
            @if (row.before && row.after) {
              <arc-diff-text [before]="row.before" [after]="row.after" [showSummary]="false" />
            }
          </div>
        </details>
      } @empty {
        <p class="border-t border-border p-8 text-center text-muted-foreground">{{ events().length ? emptyLabel() : noEventsLabel() }}</p>
      }
    </div>
  `,
})
export class DemoAuditLog {
  readonly title = input('Audit log');
  readonly description = input<string>();
  readonly events = input.required<readonly AuditEvent[]>();
  readonly emptyLabel = input('No event fits. Try another word or level.');
  readonly noEventsLabel = input('Nothing happened yet.');
  readonly query = model('');
  readonly severity = model<'all' | AuditSeverity>('all');
  readonly exportCsv = output<readonly AuditEvent[]>();

  protected readonly looks = LEVELS;
  protected readonly levelTabs: SegmentOption<'all' | AuditSeverity>[] = [
    { value: 'all', label: 'All' },
    { value: 'info', label: 'Info' },
    { value: 'warning', label: 'Warning' },
    { value: 'critical', label: 'Critical' },
  ];
  protected readonly found = computed(() => {
    const words = this.query().toLowerCase();
    return this.events()
      .filter((row) => this.severity() === 'all' || row.severity === this.severity())
      .filter((row) => Object.values(row).join(' ').toLowerCase().includes(words));
  });
}
