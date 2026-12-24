import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoTeamMembers } from '../../demo-team-members';

@Component({
  selector: 'app-team-members-empty-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DemoTeamMembers],
  host: { class: 'block min-w-0' },
  template: `
    <app-demo-team-members title="Team" [members]="[]" emptyTitle="You are on your own" emptyDescription="Invite the people you work with. They get an email." />
  `,
})
export class TeamMembersEmptyExample {}
