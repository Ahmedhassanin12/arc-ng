import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmInputImports, HlmLabelImports } from '@arc-ng/ui';

@Component({
  selector: 'app-input-read-only-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputImports, HlmLabelImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-full max-w-xs gap-2">
      <label hlmLabel for="input-read-only">Webhook address</label>
      <input hlmInput id="input-read-only" type="url" class="bg-muted font-mono" readonly value="https://hooks.northstar.example/v1/7f3a" />
    </div>
  `,
})
export class InputReadOnlyExample {}
