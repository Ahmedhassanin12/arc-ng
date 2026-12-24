import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoTeamMembers, type TeamMember } from '../../demo-team-members';

const TEAM: readonly TeamMember[] = [
  { id: '1', name: 'Maya Patel', email: 'maya@northstar.example', role: 'Owner', status: 'Active', lastActive: 'Now', initials: 'MP' },
  { id: '2', name: 'Liam Chen', email: 'liam@northstar.example', role: 'Admin', status: 'Active', lastActive: '25m ago', initials: 'LC' },
  { id: '3', name: 'Hannah Brooks', email: 'hannah@northstar.example', role: 'Editor', status: 'Suspended', lastActive: '3 weeks ago', initials: 'HB' },
  { id: '4', name: 'Sofia Alvarez', email: 'sofia@northstar.example', role: 'Viewer', status: 'Pending', lastActive: 'Invited', initials: 'SA' },
];

@Component({
  selector: 'app-team-members-invite-error-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoTeamMembers],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-team-members title="Team" inviteErrorMessage="sofia@northstar.example already has an invite. Send it again from the list." [members]="team" />
  `,
})
export class TeamMembersInviteErrorExample {
  protected readonly team = TEAM;
}
