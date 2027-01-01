import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronDown, lucideSparkles } from '@ng-icons/lucide';

export interface ModelOption {
  /** Stable model id. */
  readonly id: string;
  /** Name of the model. */
  readonly name: string;
  /** Who makes it. Models of one maker are listed together. */
  readonly provider?: string;
  /** When to choose it. */
  readonly description?: string;
  /** Logo as SVG, such as `simpleClaude` from `@ng-icons/simple-icons`. A spark is shown when empty. */
  readonly icon?: string;
}

/**
 * Block: AI Model Picker (free)
 * Chooses a model, grouped by maker, each with its own logo. Logos belong to their owners,
 * so you pass the ones you may use.
 *
 * @example
 * <arc-model-picker
 *   [models]="[{ id: 'sonnet', name: 'Claude Sonnet', provider: 'Anthropic', icon: simpleClaude }]"
 *   [(modelId)]="modelId" />
 */
@Component({
  selector: 'arc-model-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideChevronDown, lucideSparkles })],
  host: { class: 'inline-block max-w-full min-w-0' },
  template: `
    @if (pickedModelOption(); as chosen) {
      <button
        hlmBtn
        variant="outline"
        size="sm"
        type="button"
        class="max-w-full pointer-coarse:min-h-11"
        [disabled]="disabled()"
        [attr.aria-label]="label() + ': ' + chosen.name"
        [hlmDropdownMenuTrigger]="menu"
      >
        @if (chosen.icon) {
          <ng-icon [svg]="chosen.icon" aria-hidden="true" />
        } @else {
          <ng-icon name="lucideSparkles" aria-hidden="true" />
        }
        <span class="truncate">{{ chosen.name }}</span>
        <ng-icon name="lucideChevronDown" aria-hidden="true" />
      </button>
      <ng-template #menu>
        <hlm-dropdown-menu class="w-72">
          @for (group of modelsByProvider(); track group.provider; let first = $first) {
            @if (!first) {
              <hlm-dropdown-menu-separator />
            }
            @if (group.provider) {
              <hlm-dropdown-menu-label>{{ group.provider }}</hlm-dropdown-menu-label>
            }
            <hlm-dropdown-menu-group>
              @for (option of group.options; track option.id) {
                <button hlmDropdownMenuRadio type="button" [checked]="option.id === chosen.id" [keepOpen]="false" (triggered)="chooseModelById(option.id)">
                  <hlm-dropdown-menu-radio-indicator />
                  @if (option.icon) {
                    <ng-icon [svg]="option.icon" class="icon-4 shrink-0" aria-hidden="true" />
                  } @else {
                    <ng-icon name="lucideSparkles" class="icon-4 shrink-0" aria-hidden="true" />
                  }
                  <span class="grid min-w-0">
                    <span class="truncate">{{ option.name }}</span>
                    @if (option.description) {
                      <span class="text-muted-foreground">{{ option.description }}</span>
                    }
                  </span>
                </button>
              }
            </hlm-dropdown-menu-group>
          }
        </hlm-dropdown-menu>
      </ng-template>
    } @else {
      <p class="text-sm text-muted-foreground">{{ emptyLabel() }}</p>
    }
  `,
})
export class ArcModelPicker {
  /** Models to choose from. */
  readonly models = input.required<readonly ModelOption[]>();
  /** What is chosen, read out before the name of the model. */
  readonly label = input('Model');
  /** Turns the picker off. */
  readonly disabled = input(false);
  /** Text shown when there are no models. */
  readonly emptyLabel = input('No models available.');
  /** Id of the chosen model (two-way bindable). The first one is used when empty. */
  readonly modelId = model<string | null>(null);

  protected readonly pickedModelOption = computed(() => this.models().find((option) => option.id === this.modelId()) ?? this.models()[0]);
  protected chooseModelById(id: string): void {
    this.modelId.set(id);
  }

  protected readonly modelsByProvider = computed(() => {
    const groups = new Map<string, ModelOption[]>();
    for (const option of this.models()) {
      const provider = option.provider ?? '';
      groups.set(provider, [...(groups.get(provider) ?? []), option]);
    }
    return [...groups].map(([provider, options]) => ({ provider, options }));
  });
}
