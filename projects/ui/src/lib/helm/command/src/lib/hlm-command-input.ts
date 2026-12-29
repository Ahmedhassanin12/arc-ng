import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideSearch } from '@ng-icons/lucide';
import { BrnCommandInput } from '@spartan-ng/brain/command';
import { HlmInputGroupImports } from '@arc-ng/ui/input-group';
import { classes } from '@arc-ng/ui/utils';

@Component({
  selector: 'hlm-command-input',
  exportAs: 'hlmCommandInput',
  imports: [HlmInputGroupImports, NgIcon, BrnCommandInput],
  providers: [provideIcons({ lucideSearch })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'command-input-wrapper',
    // The text field inside carries it.
    '[attr.aria-label]': 'null',
  },
  template: `
    <hlm-input-group
      class="h-11 rounded-none border-0 bg-transparent has-[[data-slot=input-group-control]:focus-visible]:ring-0"
    >
      <input
        brnCommandInput
        data-slot="command-input"
        class="h-full w-full bg-transparent pe-3 text-base outline-none placeholder:text-muted-foreground md:text-sm disabled:cursor-not-allowed disabled:opacity-50"
        [id]="inputId()"
        [placeholder]="placeholder()"
        [attr.aria-label]="ariaLabel() || placeholder() || 'Search'"
      />

      <hlm-input-group-addon>
        <ng-icon name="lucideSearch" class="icon-4 shrink-0 icon-muted-foreground" />
      </hlm-input-group-addon>
    </hlm-input-group>
  `,
})
export class HlmCommandInput {
  /** Id of the text field. */
  public readonly inputId = input<string | undefined>();
  /** Hint shown while the field is empty. */
  public readonly placeholder = input<string>('');
  /** Name of the text field. Without it, the placeholder names it. */
  public readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  constructor() {
    classes(() => 'block border-b border-border');
  }
}
