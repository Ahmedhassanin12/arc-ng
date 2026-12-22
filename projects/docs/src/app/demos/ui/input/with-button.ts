import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmInputImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-with-button-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmInputImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <form class="flex w-full max-w-sm gap-2" (submit)="$event.preventDefault()">
      <input hlmInput type="email" placeholder="name&#64;company.com" aria-label="Email address" />
      <button hlmBtn type="submit">Send invite</button>
    </form>
  `,
})
export class InputWithButtonExample {}
