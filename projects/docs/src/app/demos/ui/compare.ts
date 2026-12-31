import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcCompare } from '@arc-ng/ui';

@Component({
  selector: 'app-compare-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCompare],
  template: `
    <arc-compare
      class="w-full max-w-lg"
      [(position)]="position"
      beforeLabel="Original RAW"
      afterLabel="Color graded"
      label="Compare original RAW and color graded studio photo"
    >
      <img
        before
        src="/compare/studio-raw.jpg"
        alt="Sunlit modern architectural studio interior in flat monochrome RAW"
        draggable="false"
        width="960"
        height="600"
        class="pointer-events-none block h-64 w-full select-none object-cover"
      />
      <img
        after
        src="/compare/studio-graded.jpg"
        alt="Sunlit modern architectural studio interior after warm color grading"
        draggable="false"
        width="960"
        height="600"
        class="pointer-events-none block h-64 w-full select-none object-cover"
      />
    </arc-compare>
  `,
})
export class CompareDemo {
  protected readonly position = signal(50);
}
