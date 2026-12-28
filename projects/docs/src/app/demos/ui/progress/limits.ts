import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmProgressImports } from '@arc-ng/ui';

@Component({
  selector: 'app-progress-limits-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmProgressImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <ul class="grid w-full max-w-sm gap-5 text-sm">
      @for (limit of limits; track limit.name) {
        <li class="grid gap-2">
          <p class="flex justify-between gap-4">
            <span class="font-medium">{{ limit.name }}</span>
            <span class="text-muted-foreground tabular-nums">{{ limit.text }}</span>
          </p>
          <hlm-progress [attr.aria-label]="limit.name" [value]="limit.used">
            <hlm-progress-indicator [tone]="limit.tone" />
          </hlm-progress>
        </li>
      }
    </ul>
  `,
})
export class ProgressLimitsExample {
  protected readonly limits = [
    { name: 'Seats', used: 48, text: '12 of 25', tone: 'primary' },
    { name: 'Storage', used: 86, text: '86 of 100 GB, almost full', tone: 'warning' },
    { name: 'API calls', used: 100, text: '50,000 of 50,000, limit reached', tone: 'danger' },
  ] as const;
}
