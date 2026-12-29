import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { HlmButtonImports, HlmCardImports, HlmCheckboxImports, HlmInputImports, HlmSelectImports, HlmSkeletonImports } from '@arc-ng/ui';

type FormValues = Readonly<Record<string, string | boolean>>;
export interface FormFieldConfig {
  readonly id: string;
  readonly label: string;
  readonly type: 'text' | 'email' | 'password' | 'number' | 'select' | 'checkbox';
  readonly placeholder?: string;
  readonly hint?: string;
  readonly minLength?: number;
  readonly validator?: (value: string | boolean, allValues: FormValues) => string | null;
  readonly required?: boolean;
  readonly options?: readonly { readonly value: string; readonly label: string }[];
}
export interface MultiStepConfig {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly fields: readonly FormFieldConfig[];
}

const DEMO_STEPS: readonly MultiStepConfig[] = [
  {
    id: 'project',
    title: 'Project',
    description: 'Name it and choose where it runs.',
    fields: [
      {
        id: 'project',
        label: 'Project name',
        type: 'text',
        placeholder: 'Billing API',
        required: true,
      },
      {
        id: 'region',
        label: 'Region',
        type: 'select',
        required: true,
        options: [
          { value: 'eu', label: 'Europe' },
          { value: 'us', label: 'United States' },
        ],
      },
    ],
  },
  {
    id: 'contact',
    title: 'Contact',
    description: 'Who should we notify about incidents?',
    fields: [
      {
        id: 'contact',
        label: 'Contact email',
        type: 'email',
        placeholder: 'ops@northstarlabs.example',
        required: true,
      },
      { id: 'digest', label: 'Send a weekly digest', type: 'checkbox' },
    ],
  },
];

/**
 * Independently authored demo-only preview for the `multi-step-form` docs page and templates.
 * Isolated from the private Pro `ArcMultiStepForm` implementation.
 */
@Component({
  selector: 'app-demo-multi-step-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCardImports, HlmCheckboxImports, HlmInputImports, HlmSelectImports, HlmSkeletonImports],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard>
      <div hlmCardHeader>
        <h2 hlmCardTitle class="text-sm font-semibold">{{ title() }}</h2>
        @if (description()) {
          <p hlmCardDescription>{{ description() }}</p>
        }
      </div>
      <div hlmCardContent>
        @if (loading()) {
          <div class="grid gap-5" role="status" aria-busy="true" aria-label="Loading the form">
            <hlm-skeleton class="h-8 w-full" />
            <hlm-skeleton class="h-14 w-full" />
            <hlm-skeleton class="h-14 w-full" />
          </div>
        } @else if (!steps().length) {
          <div class="grid min-h-48 place-content-center text-center">
            <p class="font-medium">{{ emptyTitle() }}</p>
            <p class="mt-1 text-muted-foreground">{{ emptyDescription() }}</p>
          </div>
        } @else if (finished()) {
          <div class="grid justify-items-center gap-3 py-8 text-center" role="status">
            <p class="font-medium">All done. This demo sent nothing.</p>
            <button hlmBtn type="button" variant="outline" size="sm" (click)="restart()">
              Start over
            </button>
          </div>
        } @else {
          <ol class="mb-5 flex gap-2">
            @for (entry of steps(); track entry.id) {
              <li
                class="flex-1 border-t-2 border-border pt-2 text-sm"
                [class]="
                  $index === activeStep() ? 'border-primary text-foreground' : $index < activeStep() ? 'border-input text-foreground' : 'text-muted-foreground'
                "
                [attr.aria-current]="$index === activeStep() ? 'step' : null"
              >
                {{ $index + 1 }}. {{ entry.title }}
              </li>
            }
          </ol>

          @if (step(); as step) {
            <form class="grid gap-4" novalidate (submit)="advance($event)">
              @if (step.description) {
                <p class="text-sm text-muted-foreground">{{ step.description }}</p>
              }
              @for (field of step.fields; track field.id) {
                @let problem = problems()[field.id];
                @if (field.type === 'checkbox') {
                  <label class="flex cursor-pointer items-center gap-2 text-sm">
                    <hlm-checkbox
                      [checked]="values()[field.id] === true"
                      (checkedChange)="answer(field.id, $event)"
                    />
                    {{ field.label }}
                  </label>
                } @else {
                  <div class="grid gap-1.5 text-sm">
                    <label class="font-medium" [attr.for]="uid + field.id">{{
                      field.label
                    }}</label>
                    @if (field.type === 'select') {
                      <hlm-select [value]="words(field.id) || null" [itemToString]="optionLabel(field)" (valueChange)="answer(field.id, $event ?? '')">
                        <hlm-select-trigger
                          class="w-full"
                          [buttonId]="uid + field.id"
                          [forceInvalid]="!!problem"
                          [aria-describedby]="problem ? uid + 'problem-' + field.id : null"
                        >
                          <hlm-select-value placeholder="Choose one" />
                        </hlm-select-trigger>
                        <hlm-select-content *hlmSelectPortal>
                          <hlm-select-group>
                            @for (option of field.options; track option.value) {
                              <hlm-select-item [value]="option.value">{{ option.label }}</hlm-select-item>
                            }
                          </hlm-select-group>
                        </hlm-select-content>
                      </hlm-select>
                    } @else {
                      <input
                        hlmInput
                        [id]="uid + field.id"
                        [type]="field.type"
                        [placeholder]="field.placeholder ?? ''"
                        [value]="words(field.id)"
                        [forceInvalid]="!!problem"
                        [attr.aria-invalid]="!!problem"
                        [attr.aria-describedby]="problem ? uid + 'problem-' + field.id : field.hint ? uid + 'hint-' + field.id : null"
                        (input)="onInput(field.id, $event)"
                      />
                    }
                    <div class="min-h-5 text-sm">
                      @if (problem) {
                        <p class="text-danger" role="alert" [id]="uid + 'problem-' + field.id">
                          {{ problem }}
                        </p>
                      } @else if (field.hint) {
                        <p class="text-muted-foreground" [id]="uid + 'hint-' + field.id">{{ field.hint }}</p>
                      }
                    </div>
                  </div>
                }
              }
              <div class="flex justify-between gap-2">
                <button
                  hlmBtn
                  type="button"
                  variant="outline"
                  size="sm"
                  [disabled]="activeStep() === 0 || submitting()"
                  (click)="goBack()"
                >
                  Back
                </button>
                <button hlmBtn type="submit" size="sm" [disabled]="submitting()">
                  {{ submitting() ? 'Saving' : isFinal() ? submitLabel() : 'Continue' }}
                </button>
              </div>
            </form>
          }
        }
      </div>
    </section>
  `,
})
export class DemoMultiStepForm {
  private static count = 0;
  protected readonly uid = `demo-form-${++DemoMultiStepForm.count}-`;

  /** Card heading. */
  readonly title = input('Create a project');
  /** Supporting text under the heading. */
  readonly description = input<string>();
  /** Steps and their fields. */
  readonly steps = input<readonly MultiStepConfig[]>(DEMO_STEPS);
  /** Text of the final button. */
  readonly submitLabel = input('Finish');

  /** Locks the form while it is being sent. */
  readonly submitting = input(false);
  /** Placeholder instead of the form. */
  readonly loading = input(false);
  /** Heading when there are no steps. */
  readonly emptyTitle = input('No steps configured');
  /** What to do when there are no steps. */
  readonly emptyDescription = input('Add at least one step to show this form.');
  /** Open step, starting at 0. */
  readonly activeStep = model(0);
  /** Answers so far, by field. */
  readonly values = model<FormValues>({});

  /** Emits all answers after the last step. */
  readonly completed = output<FormValues>();

  protected readonly finished = signal(false);
  protected readonly problems = signal<Readonly<Record<string, string>>>({});
  protected readonly step = computed(() => this.steps()[this.activeStep()]);
  protected readonly isFinal = computed(() => this.activeStep() >= this.steps().length - 1);

  /** Shows the label of the chosen option instead of its value. */
  protected optionLabel(field: FormFieldConfig): (value: string) => string {
    return (value) => field.options?.find((option) => option.value === value)?.label ?? value;
  }

  protected words(id: string): string {
    return String(this.values()[id] ?? '');
  }

  protected onInput(id: string, event: Event): void {
    this.answer(id, (event.target as HTMLInputElement).value);
  }

  protected answer(id: string, value: string | boolean): void {
    this.values.update((all) => ({ ...all, [id]: value }));
    this.problems.update((all) => ({ ...all, [id]: '' }));
  }

  protected advance(event: Event): void {
    event.preventDefault();
    const found: Record<string, string> = {};
    for (const field of this.step().fields) {
      const value = this.words(field.id).trim();
      const own = field.validator?.(this.values()[field.id] ?? '', this.values());
      if (field.required && !value) found[field.id] = `${field.label} is required`;
      else if (field.type === 'email' && value && !/^\S+@\S+\.\S+$/.test(value)) {
        found[field.id] = 'Enter a valid email address';
      } else if (field.minLength && value.length < field.minLength) found[field.id] = `Use at least ${field.minLength} characters`;
      else if (own) found[field.id] = own;
    }
    this.problems.set(found);
    if (Object.keys(found).length > 0) return;
    if (!this.isFinal()) return this.activeStep.update((n) => n + 1);
    this.finished.set(true);
    this.completed.emit(this.values());
  }

  protected goBack(): void {
    this.problems.set({});
    this.activeStep.update((n) => Math.max(0, n - 1));
  }

  protected restart(): void {
    this.values.set({});
    this.activeStep.set(0);
    this.finished.set(false);
  }
}
