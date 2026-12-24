import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcCopyButton } from '@arc-ng/ui';

@Component({
  selector: 'app-copy-button-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCopyButton],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-copy-button value="" label="Copy key" size="sm" [disabled]="true" />
  `,
})
export class CopyButtonDisabledExample {}
