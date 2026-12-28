import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmButtonImports, HlmDropdownMenuImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideEllipsis, lucideSend } from '@ng-icons/lucide';

@Component({
  selector: 'app-button-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmDropdownMenuImports, NgIcon],
  providers: [provideIcons({ lucideCheck, lucideEllipsis, lucideSend })],
  template: `
    <div class="w-full max-w-md rounded-lg border border-border bg-card p-5 shadow-panel">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h3 class="text-title font-semibold">Invoice INV-2041</h3>
          <p class="mt-1 text-sm text-muted-foreground">Northstar Labs owes $4,820.00</p>
        </div>
        <button hlmBtn variant="ghost" size="icon-sm" type="button" aria-label="More actions" align="end" [hlmDropdownMenuTrigger]="more">
          <ng-icon name="lucideEllipsis" aria-hidden="true" />
        </button>
      </div>

      <div class="mt-6 flex flex-wrap gap-2">
        <button hlmBtn type="button" class="min-w-36" [loading]="sending()" (click)="send()">
          <ng-icon [name]="sent() ? 'lucideCheck' : 'lucideSend'" aria-hidden="true" />
          {{ sent() ? 'Send again' : 'Send invoice' }}
        </button>
        <button hlmBtn variant="outline" type="button">Preview</button>
        <button hlmBtn variant="destructive" type="button">Void</button>
      </div>
    </div>

    <ng-template #more>
      <hlm-dropdown-menu class="w-44">
        <button hlmDropdownMenuItem type="button">Duplicate</button>
        <button hlmDropdownMenuItem type="button">Download PDF</button>
      </hlm-dropdown-menu>
    </ng-template>
  `,
  host: { class: 'flex w-full justify-center' },
})
export class ButtonDemo {
  protected readonly sending = signal(false);
  protected readonly sent = signal(false);

  protected send(): void {
    this.sending.set(true);
    setTimeout(() => {
      this.sending.set(false);
      this.sent.set(true);
    }, 1500);
  }
}
