import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcCopyButton } from '@arc-ng/ui';

@Component({
  selector: 'app-copy-button-icon-only-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton],
  host: { class: 'flex w-full justify-center' },
  template: `
    <p class="flex items-center gap-1 text-sm">
      cus_8Fk2LmQ9
      <arc-copy-button value="cus_8Fk2LmQ9" variant="ghost" size="icon" ariaLabel="Copy customer ID" />
    </p>
  `,
})
export class CopyButtonIconOnlyExample {}
