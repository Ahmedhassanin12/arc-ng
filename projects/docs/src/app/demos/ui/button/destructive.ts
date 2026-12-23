import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTrash2 } from '@ng-icons/lucide';

@Component({
  selector: 'app-button-destructive-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideTrash2 })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <button hlmBtn variant="destructive" type="button">
      <ng-icon name="lucideTrash2" aria-hidden="true" />
      Delete project
    </button>
  `,
})
export class ButtonDestructiveExample {}
