import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmToasterImports, toastPosition, type HlmToastPosition } from '@arc-ng/ui';
import { toast } from '@spartan-ng/brain/sonner';

@Component({
  selector: 'app-sonner-positions-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmToasterImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid grid-cols-3 gap-2" dir="ltr">
      @for (position of positions; track position.value) {
        <button hlmBtn variant="outline" type="button" (click)="show(position.value)">{{ position.label }}</button>
      }
    </div>
    <!-- Place this once in your app. -->
    <hlm-toaster />
  `,
})
export class SonnerPositionsExample {
  protected readonly positions: readonly { value: HlmToastPosition; label: string }[] = [
    { value: 'top-left', label: 'Top left' },
    { value: 'top-center', label: 'Top' },
    { value: 'top-right', label: 'Top right' },
    { value: 'middle-left', label: 'Left' },
    { value: 'middle-center', label: 'Middle' },
    { value: 'middle-right', label: 'Right' },
    { value: 'bottom-left', label: 'Bottom left' },
    { value: 'bottom-center', label: 'Bottom' },
    { value: 'bottom-right', label: 'Bottom right' },
  ];

  protected show(position: HlmToastPosition): void {
    toast('Changes saved', { position: toastPosition(position) });
  }
}
