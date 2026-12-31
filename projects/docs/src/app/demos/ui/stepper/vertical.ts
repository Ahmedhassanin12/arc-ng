import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ArcStepper, HlmButtonImports, type StepperStep } from '@arc-ng/ui';

@Component({
  selector: 'app-stepper-vertical-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcStepper, HlmButtonImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="w-full max-w-md overflow-hidden rounded-lg border border-border bg-card shadow-panel">
      <div class="flex items-center justify-between border-b border-border px-5 py-3.5">
        <div>
          <p class="text-sm font-semibold text-foreground">Release v2.4.0</p>
          <p class="text-xs text-muted-foreground">Production rollout</p>
        </div>
        @if (hasError()) {
          <span class="rounded-sm bg-danger-soft px-2 py-0.5 text-xs font-medium text-danger">Failed</span>
        } @else {
          <span class="rounded-sm bg-success-soft px-2 py-0.5 text-xs font-medium text-success">Deployed</span>
        }
      </div>

      <div class="p-5">
        <arc-stepper
          orientation="vertical"
          [linear]="true"
          [steps]="steps()"
          [(activeStep)]="activeStep"
          label="Deployment pipeline"
        />
      </div>

      <div class="flex min-h-14 flex-wrap items-center justify-between gap-2 border-t border-border px-5 py-3">
        @if (hasError()) {
          <p class="text-xs text-danger">Lock timeout on invoices table</p>
          <button hlmBtn size="sm" type="button" (click)="retryMigration()">Retry migration</button>
        } @else {
          <p class="text-xs text-muted-foreground">All checks passed in 2m 03s</p>
          <button hlmBtn variant="outline" size="sm" type="button" (click)="simulateFailure()">Simulate failure</button>
        }
      </div>
    </div>
  `,
})
export class StepperVerticalExample {
  protected readonly hasError = signal(true);
  protected readonly activeStep = signal(2);

  protected readonly steps = computed<readonly StepperStep[]>(() => {
    const failed = this.hasError();
    return [
      { id: 'build', title: 'Build container', description: 'Compiled Angular bundle and assets.', meta: '24s' },
      { id: 'test', title: 'Run tests', description: 'Unit, accessibility, and browser checks.', meta: '1m 12s' },
      {
        id: 'migrate',
        title: 'Migrate database',
        description: failed ? 'Timed out waiting for table lock.' : 'Applied 2 schema migrations.',
        meta: failed ? 'Failed' : '18s',
        status: failed ? 'error' : undefined,
      },
      {
        id: 'deploy',
        title: 'Deploy to edge',
        description: failed ? 'Blocked until migration succeeds.' : 'Live across 14 regions.',
        meta: failed ? 'Queued' : '9s',
      },
    ];
  });

  protected retryMigration(): void {
    this.hasError.set(false);
    this.activeStep.set(4);
  }

  protected simulateFailure(): void {
    this.hasError.set(true);
    this.activeStep.set(2);
  }
}
