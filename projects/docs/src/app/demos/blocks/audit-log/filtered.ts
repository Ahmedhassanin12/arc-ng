import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoAuditLog, type AuditEvent, type AuditSeverity } from '../../demo-audit-log';

@Component({
  selector: 'app-audit-log-filtered-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoAuditLog],
  host: { class: 'mx-auto block max-w-2xl min-w-0' },
  template: `
    <app-demo-audit-log
      title="Security warnings"
      description="Pre-filtered to warnings requiring operator review."
      [events]="events"
      [(severity)]="severity"
    />
  `,
})
export class AuditLogFilteredExample {
  protected readonly severity = signal<'all' | AuditSeverity>('warning');
  protected readonly events: readonly AuditEvent[] = [
    {
      id: 'e1',
      actor: 'API bot',
      role: 'Service',
      action: 'retried',
      resource: 'webhook.deliver',
      category: 'API',
      severity: 'warning',
      timestamp: '12m',
      ipAddress: '203.0.113.19',
      summary: 'Endpoint returned HTTP 502; queued retry attempt 3 of 5.',
    },
    {
      id: 'e2',
      actor: 'Nadia Mansour',
      role: 'Admin',
      action: 'approved',
      resource: 'role update',
      category: 'Security',
      severity: 'info',
      timestamp: '1h',
      ipAddress: '198.51.100.27',
      summary: 'Promoted Omar Haddad from Viewer to Editor.',
    },
  ];
}
