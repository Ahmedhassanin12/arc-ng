import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoTeamMembers } from '../../demo-team-members';

@Component({
  selector: 'app-team-members-loading-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoTeamMembers],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-team-members title="Team" [members]="[]" [loading]="true" />
  `,
})
export class TeamMembersLoadingExample {}
