import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronsUpDown, lucideSparkles } from '@ng-icons/lucide';

export interface ModelOption {
  readonly id: string;
  readonly name: string;
  readonly provider?: string;
  readonly description?: string;
  readonly icon?: string;
}

/** Independently authored demo-only preview for the `model-picker` docs page. No Pro source is used. */
@Component({
  selector: 'app-demo-model-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideChevronsUpDown, lucideSparkles })],
  host: { class: 'inline-block max-w-full' },
  template: `
    <button hlmBtn variant="outline" type="button" class="max-w-full pointer-coarse:min-h-11" [disabled]="disabled() || !models().length" [attr.aria-label]="'Model: ' + (current()?.name ?? 'none')" [hlmDropdownMenuTrigger]="list">
      @if (current()?.icon; as logo) {
        <ng-icon [svg]="logo" aria-hidden="true" />
      } @else {
        <ng-icon name="lucideSparkles" aria-hidden="true" />
      }
      <span class="truncate">{{ current()?.name ?? 'No models' }}</span>
      <ng-icon name="lucideChevronsUpDown" class="icon-muted-foreground" aria-hidden="true" />
    </button>
    <ng-template #list>
      <hlm-dropdown-menu class="w-72">
        <hlm-dropdown-menu-group>
          @for (row of models(); track row.id; let i = $index) {
            @if (row.provider && row.provider !== models()[i - 1]?.provider) {
              <hlm-dropdown-menu-label class="text-muted-foreground">{{ row.provider }}</hlm-dropdown-menu-label>
            }
            <button hlmDropdownMenuRadio type="button" [checked]="row.id === current()?.id" [keepOpen]="false" (triggered)="modelId.set(row.id)">
              <hlm-dropdown-menu-radio-indicator />
              <span class="flex min-w-0 items-center gap-3">
                <span class="grid size-8 shrink-0 place-items-center rounded-md border border-border" aria-hidden="true">
                  @if (row.icon) {
                    <ng-icon [svg]="row.icon" class="icon-4" />
                  } @else {
                    <ng-icon name="lucideSparkles" class="icon-4" />
                  }
                </span>
                <span class="min-w-0">
                  <span class="block truncate font-medium">{{ row.name }}</span>
                  @if (row.description) {
                    <span class="block truncate text-muted-foreground">{{ row.description }}</span>
                  }
                </span>
              </span>
            </button>
          }
        </hlm-dropdown-menu-group>
      </hlm-dropdown-menu>
    </ng-template>
  `,
})
export class DemoModelPicker {
  readonly models = input.required<readonly ModelOption[]>();
  readonly disabled = input(false);
  readonly modelId = model<string | null>(null);
  protected readonly current = computed(() => this.models().find((row) => row.id === this.modelId()) ?? this.models()[0]);
}
