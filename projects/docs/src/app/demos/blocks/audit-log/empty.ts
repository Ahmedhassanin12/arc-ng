import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoAuditLog } from '../../demo-audit-log';

@Component({
  selector: 'app-audit-log-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAuditLog],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-audit-log [events]="[]" noEventsLabel="No audit events recorded yet." />
  `,
})
export class AuditLogEmptyExample {}
