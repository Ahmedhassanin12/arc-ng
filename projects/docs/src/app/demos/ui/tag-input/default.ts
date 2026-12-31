import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcTagInput } from '@arc-ng/ui';

@Component({
  selector: 'app-tag-input-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcTagInput],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-tag-input class="w-full max-w-md" label="Topics" [(value)]="tags" [suggestions]="suggestions" />
  `,
})
export class TagInputDefaultExample {
  protected readonly tags = signal<readonly string[]>(['Angular', 'Signals']);
  protected readonly suggestions = ['Tailwind v4', 'Spartan', 'Accessibility'];
}
