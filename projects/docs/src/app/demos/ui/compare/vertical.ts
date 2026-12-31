import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcCompare } from '@arc-ng/ui';

@Component({
  selector: 'app-compare-vertical-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCompare],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-compare
      class="w-full max-w-lg"
      orientation="vertical"
      [(position)]="split"
      beforeLabel="Original RAW"
      afterLabel="Color graded"
      label="Compare original RAW and color graded studio photo vertically"
    >
      <img
        before
        src="/compare/studio-raw.jpg"
        alt="Sunlit modern architectural studio interior in flat monochrome RAW"
        draggable="false"
        width="960"
        height="600"
        class="pointer-events-none block h-72 w-full select-none object-cover sm:h-80"
      />
      <img
        after
        src="/compare/studio-graded.jpg"
        alt="Sunlit modern architectural studio interior after warm color grading"
        draggable="false"
        width="960"
        height="600"
        class="pointer-events-none block h-72 w-full select-none object-cover sm:h-80"
      />
    </arc-compare>
  `,
})
export class CompareVerticalExample {
  protected readonly split = signal(50);
}
