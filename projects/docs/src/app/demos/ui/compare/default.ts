import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcCompare } from '@arc-ng/ui';

@Component({
  selector: 'app-compare-default-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCompare],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-compare
      class="w-full max-w-lg"
      [(position)]="split"
      beforeLabel="RAW"
      afterLabel="Graded"
      label="Compare RAW and graded studio photo horizontally"
    >
      <img
        before
        src="/compare/studio-raw.jpg"
        alt="Sunlit modern architectural studio interior in flat monochrome RAW"
        draggable="false"
        width="960"
        height="600"
        class="pointer-events-none block h-64 w-full select-none object-cover sm:h-72"
      />
      <img
        after
        src="/compare/studio-graded.jpg"
        alt="Sunlit modern architectural studio interior after warm color grading"
        draggable="false"
        width="960"
        height="600"
        class="pointer-events-none block h-64 w-full select-none object-cover sm:h-72"
      />
    </arc-compare>
  `,
})
export class CompareDefaultExample {
  protected readonly split = signal(50);
}
