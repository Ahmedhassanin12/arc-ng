import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { HlmButtonImports, HlmCardImports, HlmCheckboxImports, HlmInputImports, HlmSelectImports } from '@arc-ng/ui';

interface DemoFormField {
  readonly id: string;
  readonly label: string;
  readonly type: 'text' | 'email' | 'password' | 'number' | 'select' | 'checkbox';
  readonly placeholder?: string;
  readonly required?: boolean;
  readonly options?: readonly { readonly value: string; readonly label: string }[];
}
export interface MultiStepConfig {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly fields: readonly DemoFormField[];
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
  imports: [HlmButtonImports, HlmCardImports, HlmCheckboxImports, HlmInputImports, HlmSelectImports],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard>
      <div hlmCardHeader>
        <h2 hlmCardTitle>{{ title() }}</h2>
        <p hlmCardDescription>{{ description() }}</p>
      </div>
      <div hlmCardContent>
        @if (finished()) {
          <div class="grid justify-items-center gap-3 py-8 text-center" role="status">
            <p class="font-medium">All done. Nothing was sent, this is a demo.</p>
            <button hlmBtn type="button" variant="outline" size="sm" (click)="restart()">
              Start over
            </button>
          </div>
        } @else {
          <ol class="mb-5 flex gap-2">
            @for (entry of steps(); track entry.id) {
              <li
                class="flex-1 border-t-2 pt-2 text-sm"
                [class]="
                  $index === position() ? 'border-primary text-foreground' : 'text-muted-foreground'
                "
                [attr.aria-current]="$index === position() ? 'step' : null"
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
                  <label class="flex items-center gap-2 text-sm">
                    <hlm-checkbox
                      [checked]="answers()[field.id] === 'yes'"
                      (checkedChange)="answer(field.id, $event ? 'yes' : '')"
                    />
                    {{ field.label }}
                  </label>
                } @else {
                  <div class="grid gap-1.5 text-sm">
                    <label class="font-medium" [attr.for]="'demo-ms-' + field.id">{{
                      field.label
                    }}</label>
                    @if (field.type === 'select') {
                      <hlm-select [value]="answers()[field.id] || null" [itemToString]="optionLabel(field)" (valueChange)="answer(field.id, $event ?? '')">
                        <hlm-select-trigger
                          class="w-full"
                          [buttonId]="'demo-ms-' + field.id"
                          [attr.aria-invalid]="!!problem"
                          [attr.aria-describedby]="problem ? 'demo-ms-problem-' + field.id : null"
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
                        [id]="'demo-ms-' + field.id"
                        [type]="field.type"
                        [placeholder]="field.placeholder ?? ''"
                        [value]="answers()[field.id] ?? ''"
                        [attr.aria-invalid]="!!problem"
                        [attr.aria-describedby]="problem ? 'demo-ms-problem-' + field.id : null"
                        (input)="onInput(field.id, $event)"
                      />
                    }
                    @if (problem) {
                      <p class="text-sm text-danger" [id]="'demo-ms-problem-' + field.id">
                        {{ problem }}
                      </p>
                    }
                  </div>
                }
              }
              <div class="flex justify-between gap-2">
                <button
                  hlmBtn
                  type="button"
                  variant="outline"
                  size="sm"
                  [disabled]="position() === 0"
                  (click)="goBack()"
                >
                  Back
                </button>
                <button hlmBtn type="submit" size="sm">
                  {{ isFinal() ? submitLabel() : 'Continue' }}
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
  /** Card heading. */
  readonly title = input('Create a project');
  /** Supporting text under the heading. */
  readonly description = input('Two short steps.');
  /** Steps and their fields. */
  readonly steps = input<readonly MultiStepConfig[]>(DEMO_STEPS);
  /** Text of the final button. */
  readonly submitLabel = input('Finish');

  protected readonly position = signal(0);
  protected readonly finished = signal(false);
  protected readonly answers = signal<Readonly<Record<string, string>>>({});
  protected readonly problems = signal<Readonly<Record<string, string>>>({});
  protected readonly step = computed(() => this.steps()[this.position()]);
  protected readonly isFinal = computed(() => this.position() >= this.steps().length - 1);

  /** Shows the label of the chosen option instead of its value. */
  protected optionLabel(field: DemoFormField): (value: string) => string {
    return (value) => field.options?.find((option) => option.value === value)?.label ?? value;
  }

  protected onInput(id: string, event: Event): void {
    this.answer(id, (event.target as HTMLInputElement).value);
  }

  protected answer(id: string, value: string): void {
    this.answers.update((all) => ({ ...all, [id]: value }));
    this.problems.update((all) => ({ ...all, [id]: '' }));
  }

  protected advance(event: Event): void {
    event.preventDefault();
    const found: Record<string, string> = {};
    for (const field of this.step().fields) {
      const value = (this.answers()[field.id] ?? '').trim();
      if (field.required && !value) found[field.id] = `${field.label} is required`;
      else if (field.type === 'email' && value && !/^\S+@\S+\.\S+$/.test(value)) {
        found[field.id] = 'Enter a valid email address';
      }
    }
    this.problems.set(found);
    if (Object.keys(found).length > 0) return;
    if (this.isFinal()) this.finished.set(true);
    else this.position.update((n) => n + 1);
  }

  protected goBack(): void {
    this.problems.set({});
    this.position.update((n) => Math.max(0, n - 1));
  }

  protected restart(): void {
    this.answers.set({});
    this.position.set(0);
    this.finished.set(false);
  }
}
