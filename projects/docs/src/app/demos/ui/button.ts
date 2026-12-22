import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';

@Component({
  selector: 'app-button-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucidePlus })],
  template: `
    <button hlmBtn type="button">
      <ng-icon name="lucidePlus" aria-hidden="true" />
      Invite member
    </button>
  `,
})
export class ButtonDemo {}
