import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmCardImports, HlmInputImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-card-form-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmCardImports, HlmInputImports, HlmLabelImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <section hlmCard class="w-full max-w-sm">
      <div hlmCardHeader>
        <h4 hlmCardTitle>Sign in</h4>
        <p hlmCardDescription>We send a link to your email.</p>
      </div>
      <div hlmCardContent class="grid gap-2">
        <label hlmLabel for="card-email">Email</label>
        <input hlmInput id="card-email" type="email" placeholder="name&#64;company.com" autocomplete="off" />
      </div>
      <div hlmCardFooter>
        <button hlmBtn type="button" class="w-full">Send sign-in link</button>
      </div>
    </section>
  `,
})
export class CardFormExample {}
