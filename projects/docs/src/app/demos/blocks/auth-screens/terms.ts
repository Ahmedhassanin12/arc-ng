import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ArcAuthScreens, type AuthMode } from '@arc-ng/blocks';

@Component({
  selector: 'app-auth-screens-terms-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcAuthScreens],
  host: { class: 'block min-w-0' },
  template: `
    <arc-auth-screens brandName="Northstar" [providers]="[]" [(mode)]="mode">
      <ng-template #terms>
        <p>By creating an account you agree to the</p>
        <a href="/terms" class="rounded-sm text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">Terms of service</a>
      </ng-template>
    </arc-auth-screens>
  `,
})
export class AuthScreensTermsExample {
  protected readonly mode = signal<AuthMode>('sign-up');
}
