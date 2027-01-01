import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoAuditLog, type AuditEvent } from '../../demo-audit-log';

@Component({
  selector: 'app-audit-log-trail-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAuditLog],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-audit-log
      description="Filter by severity or search, then expand an event to inspect details and diffs."
      [events]="events"
      (exportCsv)="notice.set('Exported ' + $event.length + ' events.')"
    />
    @if (notice()) {
      <p class="mt-3 text-center text-sm text-muted-foreground" role="status">{{ notice() }}</p>
    }
  `,
})
export class AuditLogTrailExample {
  protected readonly notice = signal('');
  protected readonly events: readonly AuditEvent[] = [
    {
      id: 'evt-481',
      actor: 'Maya Patel',
      role: 'Owner',
      action: 'updated',
      resource: 'SSO enforcement',
      category: 'Security',
      severity: 'critical',
      timestamp: '4m',
      ipAddress: '198.51.100.14',
      summary: 'Required SAML sign-in for all non-guest accounts.',
      before: 'SSO optional for workspace members',
      after: 'SSO required for workspace members',
    },
    {
      id: 'evt-480',
      actor: 'Liam Chen',
      role: 'Admin',
      action: 'rotated',
      resource: 'webhook signing key',
      category: 'API',
      severity: 'warning',
      timestamp: '38m',
      ipAddress: '203.0.113.42',
      summary: 'Rotated signing secret across 4 active production endpoints.',
      before: 'Key ending 9f2a, expires in 2 days',
      after: 'Key ending 4c8e, expires in 90 days',
    },
    {
      id: 'evt-479',
      actor: 'Hannah Brooks',
      role: 'Finance',
      action: 'exported',
      resource: 'December invoices CSV',
      category: 'Billing',
      severity: 'info',
      timestamp: '2h',
      ipAddress: '192.0.2.88',
      summary: 'Downloaded 48 paid receipts for monthly reconciliation.',
    },
    {
      id: 'evt-478',
      actor: 'Nadia Mansour',
      role: 'Admin',
      action: 'invited',
      resource: 'Omar Haddad',
      category: 'Team',
      severity: 'info',
      timestamp: 'Yesterday',
      ipAddress: '198.51.100.27',
      summary: 'Granted Editor access to Core Workspace.',
    },
  ];
}
