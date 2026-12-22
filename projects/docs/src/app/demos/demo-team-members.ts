import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import {
  HlmAvatarImports,
  HlmBadgeImports,
  HlmButtonImports,
  HlmCardImports,
  HlmInputImports,
} from '@arc-ng/ui';

export type TeamRole = 'Owner' | 'Admin' | 'Editor' | 'Viewer';
export interface TeamMember {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: TeamRole;
  readonly status: 'Active' | 'Pending' | 'Suspended';
  readonly lastActive: string;
  readonly initials: string;
}
export interface TeamInvitePayload {
  readonly email: string;
  readonly role: Exclude<TeamRole, 'Owner'>;
}

const DEMO_TEAM: readonly TeamMember[] = [
  {
    id: 'm1',
    name: 'Maya Patel',
    email: 'maya@northstarlabs.example',
    role: 'Owner',
    status: 'Active',
    lastActive: 'Now',
    initials: 'MP',
  },
  {
    id: 'm2',
    name: 'Liam Chen',
    email: 'liam@northstarlabs.example',
    role: 'Admin',
    status: 'Active',
    lastActive: '25m ago',
    initials: 'LC',
  },
  {
    id: 'm3',
    name: 'Hannah Brooks',
    email: 'hannah@northstarlabs.example',
    role: 'Viewer',
    status: 'Pending',
    lastActive: 'Invited',
    initials: 'HB',
  },
];

/**
 * Independently authored demo-only preview for the `team-members` docs page and templates.
 * Isolated from the private Pro `ArcTeamMembers` implementation.
 */
@Component({
  selector: 'app-demo-team-members',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAvatarImports, HlmBadgeImports, HlmButtonImports, HlmCardImports, HlmInputImports],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard>
      <div hlmCardHeader>
        <h2 hlmCardTitle>{{ title() }}</h2>
        <p hlmCardDescription>
          {{ description() }} {{ people().length }} of {{ seatLimit() }} seats used.
        </p>
      </div>
      <div hlmCardContent class="grid gap-4">
        <form class="flex flex-col gap-2 sm:flex-row" novalidate (submit)="invite($event)">
          <input
            hlmInput
            type="email"
            class="flex-1"
            aria-label="Email to invite"
            placeholder="name@company.com"
            [value]="address()"
            (input)="onAddress($event)"
          />
          <button hlmBtn type="submit" size="sm" [disabled]="!canInvite()">Send invite</button>
        </form>
        <input
          hlmInput
          type="search"
          aria-label="Filter teammates"
          placeholder="Filter by name or email"
          [value]="needle()"
          (input)="onNeedle($event)"
        />

        <!-- Keeps the height of the full list while filtering. -->
        <ul class="divide-y divide-border" [style.min-height.rem]="people().length * 4">
          @for (person of visible(); track person.id) {
            <li class="flex flex-wrap items-center min-h-16 gap-3 py-2 text-sm">
              <hlm-avatar size="sm"
                ><span hlmAvatarFallback>{{ person.initials }}</span></hlm-avatar
              >
              <div class="min-w-40 flex-1">
                <p class="truncate font-medium">{{ person.name }}</p>
                <p class="truncate text-sm text-muted-foreground">{{ person.email }}</p>
              </div>
              @if (person.status !== 'Active') {
                <span hlmBadge variant="secondary">{{ person.status }}</span>
              }
              @if (person.role === 'Owner') {
                <span hlmBadge variant="outline">Owner</span>
              } @else {
                <select
                  hlmInput
                  class="w-auto"
                  [attr.aria-label]="'Role for ' + person.name"
                  (change)="onRole(person, $event)"
                >
                  @for (role of roles; track role) {
                    <option [value]="role" [selected]="role === person.role">{{ role }}</option>
                  }
                </select>
                <button
                  hlmBtn
                  type="button"
                  variant="ghost"
                  size="xs"
                  [attr.aria-label]="'Remove ' + person.name"
                  (click)="remove(person)"
                >
                  Remove
                </button>
              }
            </li>
          } @empty {
            <li class="py-6 text-center text-sm text-muted-foreground">
              No teammates match. Try another name or email.
            </li>
          }
        </ul>
      </div>
    </section>
  `,
})
export class DemoTeamMembers {
  /** Card heading. */
  readonly title = input('Team');
  /** Supporting text under the heading. */
  readonly description = input('Invite people and set their access.');
  /** Current members and pending invites. */
  readonly members = input<readonly TeamMember[]>(DEMO_TEAM);
  /** Seats included in the plan. */
  readonly seatLimit = input(5);

  /** Emits a new invitation. */
  readonly memberInvite = output<TeamInvitePayload>();
  /** Emits when a member's role changes. */
  readonly roleChange = output<{ readonly member: TeamMember; readonly role: TeamRole }>();
  /** Emits the removed member. */
  readonly memberRemove = output<TeamMember>();

  protected readonly roles = ['Admin', 'Editor', 'Viewer'] as const;
  protected readonly address = signal('');
  protected readonly needle = signal('');

  /** Local copy so the demo works alone; a parent that updates `members` replaces it. */
  protected readonly people = linkedSignal(() => this.members());

  protected readonly visible = computed(() => {
    const needle = this.needle().trim().toLowerCase();
    return this.people().filter((p) => `${p.name} ${p.email}`.toLowerCase().includes(needle));
  });
  protected readonly canInvite = computed(
    () => /^\S+@\S+\.\S+$/.test(this.address()) && this.people().length < this.seatLimit(),
  );

  protected onAddress(event: Event): void {
    this.address.set((event.target as HTMLInputElement).value.trim());
  }

  protected onNeedle(event: Event): void {
    this.needle.set((event.target as HTMLInputElement).value);
  }

  protected invite(event: Event): void {
    event.preventDefault();
    if (!this.canInvite()) return;
    const email = this.address();
    this.people.update((list) => [
      ...list,
      {
        id: `invite-${email}`,
        name: email.split('@')[0],
        email,
        role: 'Viewer',
        status: 'Pending',
        lastActive: 'Invited',
        initials: email.slice(0, 2).toUpperCase(),
      },
    ]);
    this.address.set('');
    this.memberInvite.emit({ email, role: 'Viewer' });
  }

  protected onRole(member: TeamMember, event: Event): void {
    const role = (event.target as HTMLSelectElement).value as TeamRole;
    this.people.update((list) => list.map((p) => (p.id === member.id ? { ...p, role } : p)));
    this.roleChange.emit({ member, role });
  }

  protected remove(member: TeamMember): void {
    this.people.update((list) => list.filter((p) => p.id !== member.id));
    this.memberRemove.emit(member);
  }
}
