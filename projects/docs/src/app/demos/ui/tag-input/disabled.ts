import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcTagInput } from '@arc-ng/ui';

@Component({
  selector: 'app-tag-input-disabled-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcTagInput],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-tag-input class="w-full max-w-md" label="Locked roles" [disabled]="true" [(value)]="tags" />
  `,
})
export class TagInputDisabledExample {
  protected readonly tags = signal<readonly string[]>(['Owner', 'Admin']);
}
