import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmRadioGroupImports } from '@arc-ng/ui';

@Component({
  selector: 'app-radio-group-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmRadioGroupImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="w-full max-w-sm rounded-lg border border-border bg-card text-sm shadow-panel">
      <hlm-radio-group class="gap-0 divide-y divide-border" aria-label="Who can see this project" [value]="access()" (valueChange)="access.set($event)">
        @for (option of options; track option.value) {
          <label class="flex cursor-pointer items-start gap-3 p-4">
            <hlm-radio class="mt-0.5" [value]="option.value" />
            <span>
              <span class="block font-medium">{{ option.label }}</span>
              <span class="mt-0.5 block text-muted-foreground">{{ option.text }}</span>
            </span>
          </label>
        }
      </hlm-radio-group>
    </div>
  `,
})
export class RadioGroupDemo {
  protected readonly access = signal<unknown>('team');
  protected readonly options = [
    { value: 'me', label: 'Only you', text: 'Nobody else finds it in search.' },
    { value: 'team', label: 'Design team', text: '8 people can open and edit it.' },
    { value: 'all', label: 'Everyone at Northstar Labs', text: '42 people can open it.' },
  ];
}
