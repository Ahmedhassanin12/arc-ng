import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';

/**
 * A frame that shows its content whole: drawn at the width it was designed for, then scaled
 * down until it fits, and centred. For pictures only, so the content cannot be focused.
 */
@Component({
  selector: 'app-fit-stage',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'site-stage relative block overflow-hidden rounded-lg bg-muted',
    inert: '',
    'aria-hidden': 'true',
  },
  template: `
    <!-- In a card, the picture comes a little closer under the pointer. The frame stays as it is. -->
    <div
      class="absolute inset-0 transition-[scale] duration-(--duration-slow) ease-standard motion-safe:group-hover/card:scale-[1.02]"
    >
      <div
        #content
        class="site-stage-content absolute start-1/2 top-1/2"
        [style.--stage-width.rem]="width()"
        [style.transform]="'translate(-50%, -50%) scale(' + (scale() ?? 1) + ')'"
        [class.invisible]="scale() === null"
      >
        <ng-content />
      </div>
    </div>
  `,
})
export class FitStage {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  /** Width the content is drawn at on wide screens, in rem. */
  readonly width = input(20);
  /** Room kept free around the content, in pixels. */
  readonly space = input(24);

  /** Unknown until measured. The content stays hidden until then, so it never changes size in view. */
  protected readonly scale = signal<number | null>(null);

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID)) || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => this.measure());
    afterNextRender(() => {
      observer.observe(this.host);
      observer.observe(this.content().nativeElement);
    });
    inject(DestroyRef).onDestroy(() => observer.disconnect());
  }

  private measure(): void {
    const { offsetWidth, offsetHeight } = this.content().nativeElement;
    if (!offsetWidth || !offsetHeight) return;
    const room = this.space() * 2;
    this.scale.set(
      Math.min(1, (this.host.clientWidth - room) / offsetWidth, (this.host.clientHeight - room) / offsetHeight),
    );
  }
}
