import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmButtonImports, HlmDialogImports } from '@arc-ng/ui';

@Component({
  selector: 'app-dialog-scrolling-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDialogImports],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-dialog>
      <button hlmBtn variant="outline" type="button" hlmDialogTrigger>What changed in January</button>
      <hlm-dialog-content *hlmDialogPortal="let ctx">
        <hlm-dialog-header>
          <h2 hlmDialogTitle>January changes</h2>
          <p hlmDialogDescription>{{ changes.length }} improvements this month.</p>
        </hlm-dialog-header>
        <ul class="-mx-6 max-h-48 divide-y divide-border overflow-y-auto border-y border-border px-6" tabindex="0" aria-label="Changes">
          @for (change of changes; track change) {
            <li class="py-3">{{ change }}</li>
          }
        </ul>
        <hlm-dialog-footer>
          <button hlmBtn type="button" (click)="ctx.close()">Done</button>
        </hlm-dialog-footer>
      </hlm-dialog-content>
    </hlm-dialog>
  `,
})
export class DialogScrollingExample {
  protected readonly changes = [
    'Exports include archived projects.',
    'Reports load twice as fast.',
    'You can invite people by link.',
    'Invoices show the VAT number.',
    'Search also finds comments.',
    'The audit log keeps 12 months.',
    'Charts can be copied as images.',
    'Reminders respect your time zone.',
  ];
}
