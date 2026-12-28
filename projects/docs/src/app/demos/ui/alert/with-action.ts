import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmAlertImports, HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleAlert } from '@ng-icons/lucide';

@Component({
  selector: 'app-alert-with-action-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAlertImports, HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideCircleAlert })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <div hlmAlert variant="destructive" class="max-w-md">
      <ng-icon name="lucideCircleAlert" aria-hidden="true" />
      <p hlmAlertTitle>Sync stopped</p>
      <p hlmAlertDescription>{{ trying() ? 'Connecting to the CRM.' : 'The CRM did not answer.' }}</p>
      <div hlmAlertAction>
        <button hlmBtn variant="outline" size="sm" type="button" [disabled]="trying()" (click)="retry()">Try again</button>
      </div>
    </div>
  `,
})
export class AlertWithActionExample {
  protected readonly trying = signal(false);

  protected retry(): void {
    this.trying.set(true);
    setTimeout(() => this.trying.set(false), 1500);
  }
}
