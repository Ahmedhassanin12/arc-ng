import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { HlmDatePickerImports, HlmLabelImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert } from '@ng-icons/lucide';

@Component({
  selector: 'app-date-picker-invalid-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmDatePickerImports, HlmLabelImports, NgIcon],
  providers: [provideIcons({ lucideCircleAlert })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div class="grid w-64 gap-2">
      <label hlmLabel for="date-picker-invalid">Contract ends</label>
      <hlm-date-picker [date]="end()" [autoCloseOnSelect]="true" (dateChange)="end.set($event ?? undefined)">
        <hlm-date-picker-trigger class="w-full" buttonId="date-picker-invalid" [forceInvalid]="tooEarly()" aria-describedby="date-picker-invalid-text">Choose a date</hlm-date-picker-trigger>
      </hlm-date-picker>
      <p id="date-picker-invalid-text" class="flex min-h-5 items-center gap-1.5 text-sm" [class]="tooEarly() ? 'text-danger' : 'text-muted-foreground'">
        @if (tooEarly()) {
          <ng-icon name="lucideCircleAlert" class="icon-4 shrink-0" aria-hidden="true" />
          Choose a day after 1 January 2027
        } @else {
          Starts on 1 January 2027
        }
      </p>
    </div>
  `,
})
export class DatePickerInvalidExample {
  protected readonly start = new Date(2027, 0, 1);
  protected readonly end = signal<Date | undefined>(new Date(2026, 11, 18));
  protected readonly tooEarly = computed(() => !this.end() || this.end()! <= this.start);
}
