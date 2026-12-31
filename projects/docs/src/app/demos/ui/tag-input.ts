import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcTagInput } from '@arc-ng/ui';

@Component({
  selector: 'app-tag-input-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcTagInput],
  template: `
    <arc-tag-input
      class="w-full max-w-md"
      label="Skills"
      placeholder="Add a skill..."
      [(value)]="tags"
      [suggestions]="suggestions"
    />
  `,
})
export class TagInputDemo {
  protected readonly tags = signal<readonly string[]>(['Angular 22', 'Signals']);
  protected readonly suggestions = ['Tailwind v4', 'Spartan', 'Accessibility', 'TypeScript'];
}
