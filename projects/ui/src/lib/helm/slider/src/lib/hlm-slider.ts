import { afterRenderEffect, ChangeDetectionStrategy, Component, effect, ElementRef, input, untracked, viewChildren } from '@angular/core';
import type { FieldTree } from '@angular/forms/signals';
import { BrnSlider, BrnSliderImports, injectBrnSlider } from '@spartan-ng/brain/slider';
import { classes } from '@arc-ng/ui/utils';

let nextSliderId = 0;

@Component({
  selector: 'hlm-slider, brn-slider [hlm]',
  exportAs: 'hlmSlider',
  imports: [BrnSliderImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: BrnSlider,
      inputs: [
        'id',
        'value',
        'disabled',
        'min',
        'max',
        'step',
        'minStepsBetweenThumbs',
        'maxStepsBetweenThumbs',
        'preventStepOverThumb',
        'inverted',
        'orientation',
        'showTicks',
        'maxTicks',
        'tickLabelInterval',
        'formatTick',
        'draggableRange',
        'draggableRangeOnly',
        'aria-label',
        'aria-labelledby',
      ],
      outputs: ['valueChange'],
    },
  ],
  template: `
    <div
      class="relative flex w-full items-center group-data-vertical:w-auto group-data-vertical:flex-col"
    >
      <div
        brnSliderTrack
        class="bg-accent rounded-full data-horizontal:h-1.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1.5 relative grow overflow-hidden"
      >
        <div
          class="bg-primary absolute select-none data-draggable-range:cursor-move data-horizontal:h-full data-vertical:w-full"
          brnSliderRange
        ></div>
      </div>

      @for (i of _slider.thumbIndexes(); track i) {
        <span
          #thumb
          [id]="_id + '-thumb-' + i"
          [attr.aria-valuetext]="valueText()?.(_slider.normalizedValue()[i]) ?? null"
          [attr.aria-disabled]="_slider.mutableDisabled() ? 'true' : null"
          class="border-primary size-4 cursor-grab rounded-full border-2 bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:cursor-grabbing absolute block shrink-0 select-none after:absolute after:-inset-3.5"
          brnSliderThumb
        ></span>
      }
    </div>

    @if (_slider.showTicks()) {
      <div
        class="px-2 group-data-vertical:px-0 group-data-vertical:py-2 text-muted-foreground mt-3 flex w-full items-start justify-between gap-1 text-xs font-medium group-data-horizontal:group-data-inverted:flex-row-reverse group-data-vertical:ms-3 group-data-vertical:mt-0 group-data-vertical:w-auto group-data-vertical:flex-col-reverse group-data-vertical:group-data-inverted:flex-col"
      >
        <div
          *brnSliderTick="let tick; let formattedTick = formattedTick"
          class="group flex w-0 flex-col items-center justify-center gap-2 group-data-vertical:h-0 group-data-vertical:w-auto group-data-vertical:flex-row"
        >
          <div
            class="bg-muted-foreground/70 h-1 w-px group-data-vertical:h-px group-data-vertical:w-1 group-data-horizontal:group-data-[skip]:h-0.5 group-data-vertical:group-data-[skip]:w-0.5"
          ></div>
          <div class="text-center group-data-[skip]:opacity-0">{{ formattedTick }}</div>
        </div>
      </div>
    }
  `,
})
export class HlmSlider {
  protected readonly _slider = injectBrnSlider();

  /**
   * Field of a signal form. Import `FormField` too, so that errors show.
   * The slider reads it itself, because Angular expects `min` and `max` to have the type of the value, here a list.
   */
  public readonly formField = input<FieldTree<number[]>>();

  /** Says a value with its unit to screen readers, such as `(value) => value + ' seats'`. */
  public readonly valueText = input<(value: number) => string>();

  /** What the handles of a range are called, lowest first. Added to the name of the slider. */
  public readonly thumbLabels = input<readonly string[]>(['minimum', 'maximum']);

  protected readonly _id = `hlm-slider-${++nextSliderId}`;
  private readonly _thumbs = viewChildren<ElementRef<HTMLElement>>('thumb');

  constructor() {
    // After rendering, because Brain names every handle after the whole slider.
    afterRenderEffect(() => {
      const thumbs = this._thumbs();
      const labelledBy = this._slider.ariaLabelledby();
      const label = this._slider.ariaLabel();
      const words = this.thumbLabels();
      if (thumbs.length < 2 || (!labelledBy && !label)) return;
      thumbs.forEach(({ nativeElement: thumb }, i) => {
        const word = words.length === thumbs.length ? words[i] : `${i + 1} of ${thumbs.length}`;
        // A handle that names itself in `aria-labelledby` adds its own `aria-label`.
        thumb.setAttribute('aria-label', labelledBy ? word : `${label}, ${word}`);
        if (labelledBy) thumb.setAttribute('aria-labelledby', `${labelledBy} ${thumb.id}`);
      });
    });
    effect(() => {
      const field = this.formField()?.();
      if (!field) return;
      this._slider.registerOnChange((value: number[]) => field.controlValue.set(value));
      this._slider.registerOnTouched(() => field.markAsTouched());
      this._slider.setDisabledState(field.disabled());
      const value = field.value();
      untracked(() => this._slider.writeValue(value));
    });
    classes(() => [
      'group flex w-full touch-none flex-col select-none data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-row data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
    ]);
  }
}
