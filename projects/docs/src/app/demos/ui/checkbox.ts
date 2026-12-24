import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { HlmCheckboxImports } from '@arc-ng/ui';

@Component({
  selector: 'app-checkbox-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmCheckboxImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <fieldset class="w-full max-w-sm divide-y divide-border rounded-lg border border-border bg-card text-sm shadow-panel">
      <legend class="sr-only">Emails you get</legend>
      <label class="flex cursor-pointer items-center gap-3 p-4 font-medium">
        <hlm-checkbox [checked]="all()" [indeterminate]="!all() && chosen().length > 0" (checkedChange)="toggleAll()" />
        All emails
        <span class="ms-auto font-normal text-muted-foreground tabular-nums">{{ chosen().length }} of {{ emails.length }}</span>
      </label>
      @for (email of emails; track email.name) {
        <label class="flex cursor-pointer items-start gap-3 p-4">
          <hlm-checkbox class="mt-0.5" [tone]="email.tone" [checked]="chosen().includes(email.name)" (checkedChange)="toggle(email.name)" />
          <span>
            <span class="block font-medium">{{ email.name }}</span>
            <span class="mt-0.5 block text-muted-foreground">{{ email.text }}</span>
          </span>
        </label>
      }
    </fieldset>
  `,
})
export class CheckboxDemo {
  protected readonly emails = [
    { name: 'Payments', text: 'When a customer pays an invoice.', tone: 'success' },
    { name: 'Plan limits', text: 'At 80% and 100% of your plan.', tone: 'warning' },
    { name: 'Failed payments', text: 'When a card is declined.', tone: 'danger' },
  ] as const;
  protected readonly chosen = signal<readonly string[]>(['Payments', 'Failed payments']);
  protected readonly all = computed(() => this.chosen().length === this.emails.length);

  protected toggleAll(): void {
    this.chosen.set(this.all() ? [] : this.emails.map(({ name }) => name));
  }

  protected toggle(name: string): void {
    this.chosen.update((chosen) => (chosen.includes(name) ? chosen.filter((other) => other !== name) : [...chosen, name]));
  }
}
