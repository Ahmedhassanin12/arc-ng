import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcTagInput } from '@arc-ng/ui';

@Component({
  selector: 'app-tag-input-limit-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcTagInput],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-tag-input class="w-full max-w-md" label="Labels" [maxTags]="3" [(value)]="tags" />
  `,
})
export class TagInputLimitExample {
  protected readonly tags = signal<readonly string[]>(['Bug', 'High priority']);
}
