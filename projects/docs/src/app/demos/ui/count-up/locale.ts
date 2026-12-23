import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcCountUp } from '@arc-ng/ui';

@Component({
  selector: 'app-count-up-locale-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcCountUp],
  host: { class: 'flex w-full justify-center' },
  template: `
    <arc-count-up class="text-figure font-semibold" [value]="48210" format="currency" currency="EUR" locale="de-DE" />
  `,
})
export class CountUpLocaleExample {}
