import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { DemoTeamMembers, type TeamInvitePayload, type TeamMember, type TeamRole } from '../../demo-team-members';

const TEAM: readonly TeamMember[] = [
  { id: '1', name: 'Maya Patel', email: 'maya@northstar.example', role: 'Owner', status: 'Active', lastActive: 'Now', initials: 'MP' },
  { id: '2', name: 'Liam Chen', email: 'liam@northstar.example', role: 'Admin', status: 'Active', lastActive: '25m ago', initials: 'LC' },
  { id: '3', name: 'Hannah Brooks', email: 'hannah@northstar.example', role: 'Editor', status: 'Suspended', lastActive: '3 weeks ago', initials: 'HB' },
  { id: '4', name: 'Sofia Alvarez', email: 'sofia@northstar.example', role: 'Viewer', status: 'Pending', lastActive: 'Invited', initials: 'SA' },
];

@Component({
  selector: 'app-team-members-keep-in-sync-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoTeamMembers],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-team-members title="Team" [members]="team()" (memberInvite)="invite($event)" (roleChange)="change($event)" (memberRemove)="remove($event)" />
  `,
})
export class TeamMembersKeepInSyncExample {
  protected readonly team = signal(TEAM);

  protected invite({ email, role }: TeamInvitePayload): void {
    this.team.update((team) => [...team, { id: email, name: email, email, role, status: 'Pending', lastActive: 'Invited', initials: email.slice(0, 2).toUpperCase() }]);
  }

  protected change({ member, role }: { member: TeamMember; role: TeamRole }): void {
    this.team.update((team) => team.map((person) => (person.id === member.id ? { ...person, role } : person)));
  }

  protected remove(member: TeamMember): void {
    this.team.update((team) => team.filter((person) => person.id !== member.id));
  }
}
