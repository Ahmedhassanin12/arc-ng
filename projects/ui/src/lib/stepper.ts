import { ChangeDetectionStrategy, Component, computed, effect, input, model, output, untracked } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideCircleAlert } from '@ng-icons/lucide';

export interface StepperStep {
  /** Unique stable id for the step. */
  readonly id: string;
  /** Short step heading. */
  readonly title: string;
  /** Optional one-line supporting detail. */
  readonly description?: string;
  /** Optional timestamp or duration shown beside or below the step. */
  readonly meta?: string;
  /** Optional explicit status override for errors or completed milestones. */
  readonly status?: 'error' | 'complete';
  /** Marks the step as optional. */
  readonly optional?: boolean;
}

/** Words of the stepper, for other languages. */
export interface StepperLabels {
  /** Read out before the title of a finished step. */
  readonly completed: string;
  /** Read out before the title of a step that failed. */
  readonly error: string;
  /** Shown after the title of an optional step. */
  readonly optional: string;
  /** Shown when there are no steps. */
  readonly empty: string;
}

const LABELS: StepperLabels = {
  completed: 'Completed:',
  error: 'Error:',
  optional: '(Optional)',
  empty: 'No steps configured.',
};

/**
 * Accessible horizontal or vertical step progress indicator with completed checkmarks,
 * error indicators, optional timestamps, connector rails, and linear locking.
 *
 * With `linear`, people can return to every step they reached, but not go past it or past an error.
 * To start again from the first step, bind `furthestStep` and set it to `0` too.
 *
 * @example
 * <arc-stepper [steps]="steps" [(activeStep)]="step" />
 */
@Component({
  selector: 'arc-stepper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon],
  providers: [provideIcons({ lucideCheck, lucideCircleAlert })],
  host: { class: '@container block w-full min-w-0' },
  template: `
    <nav [attr.aria-label]="label()">
      <ol
        class="flex"
        [class]="orientation() === 'vertical' ? 'flex-col gap-0' : 'flex-col gap-4 @md:flex-row @md:items-start @md:gap-0'"
      >
        @for (step of steps(); track step.id; let i = $index; let last = $last) {
          @let isError = step.status === 'error';
          @let current = i === activeStep();
          @let passed = !isError && (step.status === 'complete' || i < progress());
          @let completed = passed && (step.status === 'complete' || !current);
          @let locked = linear() && i > progress();
          <li
            class="relative flex min-w-0"
            [class]="orientation() === 'vertical' ? 'gap-3 pb-6 last:pb-0' : 'flex-1 @md:flex-col @md:items-start'"
          >
            @if (!last) {
              <!-- Connector rail -->
              <span
                aria-hidden="true"
                class="transition-colors duration-(--duration-base) ease-standard"
                [class]="
                  (orientation() === 'vertical'
                    ? 'absolute start-4 top-9 bottom-1 w-0.5 -translate-x-1/2 rtl:translate-x-1/2'
                    : 'hidden @md:block @md:absolute @md:start-10 @md:end-3 @md:top-4 @md:h-0.5') +
                  ' ' +
                  (passed ? 'bg-primary' : 'bg-border')
                "
              ></span>
            }

            <button
              type="button"
              class="group relative z-10 flex cursor-pointer items-start gap-3 rounded-md p-1 -m-1 text-start outline-none transition-colors duration-(--duration-fast) hover:bg-hover active:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent pointer-coarse:min-h-11"
              [class]="orientation() === 'vertical' ? 'w-full' : 'w-full @md:flex-col @md:gap-2.5 @md:pe-4'"
              [attr.aria-current]="current ? 'step' : null"
              [disabled]="locked"
              (click)="select(step, i)"
            >
              <span
                class="flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-medium transition-colors duration-(--duration-base) ease-standard tabular-nums"
                [class]="
                  isError
                    ? 'border border-danger bg-danger-soft text-danger'
                    : completed
                      ? 'bg-primary text-primary-foreground'
                      : current
                        ? 'border-2 border-primary bg-card font-semibold text-foreground'
                        : 'border border-outline bg-muted text-muted-foreground'
                "
                aria-hidden="true"
              >
                @if (isError) {
                  <ng-icon name="lucideCircleAlert" class="icon-4 icon-danger" />
                } @else if (completed) {
                  <ng-icon name="lucideCheck" class="icon-4" />
                } @else {
                  {{ i + 1 }}
                }
              </span>

              <span class="grid min-w-0 flex-1 pt-0.5">
                @if (orientation() === 'vertical') {
                  <span class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span
                      class="text-sm font-medium"
                      [class]="isError ? 'text-danger' : current || completed ? 'text-foreground' : 'text-muted-foreground'"
                    >
                      @if (isError) {
                        <span class="sr-only">{{ words().error }} </span>
                      } @else if (completed) {
                        <span class="sr-only">{{ words().completed }} </span>
                      }
                      {{ step.title }}
                      @if (step.optional) {
                        <span class="ms-1 text-xs font-normal text-muted-foreground">{{ words().optional }}</span>
                      }
                    </span>
                    @if (step.meta) {
                      <span class="text-xs text-muted-foreground tabular-nums">{{ step.meta }}</span>
                    }
                  </span>
                } @else {
                  <span
                    class="text-sm font-medium"
                    [class]="isError ? 'text-danger' : current || completed ? 'text-foreground' : 'text-muted-foreground'"
                  >
                    @if (isError) {
                      <span class="sr-only">{{ words().error }} </span>
                    } @else if (completed) {
                      <span class="sr-only">{{ words().completed }} </span>
                    }
                    {{ step.title }}
                    @if (step.optional) {
                      <span class="ms-1 text-xs font-normal text-muted-foreground">{{ words().optional }}</span>
                    }
                  </span>
                }
                @if (step.description) {
                  <span class="mt-0.5 text-xs/5 text-muted-foreground">{{ step.description }}</span>
                }
                @if (orientation() === 'horizontal' && step.meta) {
                  <span class="mt-0.5 text-xs text-muted-foreground tabular-nums">{{ step.meta }}</span>
                }
              </span>
            </button>
          </li>
        } @empty {
          <li class="text-sm text-muted-foreground">{{ words().empty }}</li>
        }
      </ol>
    </nav>
  `,
})
export class ArcStepper {
  /** Ordered list of steps to display. */
  readonly steps = input.required<readonly StepperStep[]>();
  /** Zero-based index of the current active step (two-way bindable). */
  readonly activeStep = model(0);
  /** Zero-based index of the furthest step reached, which `linear` keeps open (two-way bindable). */
  readonly furthestStep = model(0);
  /** Direction of the steps. In a narrow space they always go down. */
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  /** Prevents jumping ahead to steps that were not reached yet when `true`. */
  readonly linear = input(false);
  /** Accessible name for the step navigation landmark. */
  readonly label = input('Progress steps');
  /** Your own words, for example in another language. */
  readonly labels = input<Partial<StepperLabels>>({});

  /** Emits when a user selects an allowed step. */
  readonly stepSelect = output<{ readonly step: StepperStep; readonly index: number }>();

  protected readonly words = computed<StepperLabels>(() => ({ ...LABELS, ...this.labels() }));

  /** Steps before this one are done. In linear mode, steps after it are locked. */
  protected readonly progress = computed(() => {
    const active = this.activeStep();
    if (!this.linear()) return active;
    const error = this.steps().findIndex((step) => step.status === 'error');
    const reached = Math.max(this.furthestStep(), active);
    return error < 0 ? reached : Math.max(active, Math.min(reached, error));
  });

  constructor() {
    effect(() => {
      const active = this.activeStep();
      if (active > untracked(this.furthestStep)) this.furthestStep.set(active);
    });
  }

  protected select(step: StepperStep, index: number): void {
    if (this.linear() && index > this.progress()) return;
    this.activeStep.set(index);
    this.stepSelect.emit({ step, index });
  }
}
