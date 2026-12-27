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
  HlmDropdownMenuImports,
  HlmInputGroupImports,
  HlmInputImports,
  HlmSelectImports,
  HlmSkeletonImports,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEllipsis, lucideMail, lucideSearch, lucideUserMinus } from '@ng-icons/lucide';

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
  imports: [
    HlmAvatarImports,
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmDropdownMenuImports,
    HlmInputGroupImports,
    HlmInputImports,
    HlmSelectImports,
    HlmSkeletonImports,
    NgIcon,
  ],
  providers: [provideIcons({ lucideEllipsis, lucideMail, lucideSearch, lucideUserMinus })],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard>
      <div hlmCardHeader>
        <h2 hlmCardTitle class="text-sm font-semibold">{{ title() }}</h2>
        <p hlmCardDescription>
          {{ description() }}
          @if (seatLimit(); as seats) {
            {{ people().length }} of {{ seats }} seats used.
          }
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
          <button hlmBtn type="submit" [disabled]="!canInvite() || inviting()">{{ inviting() ? 'Sending' : 'Send invite' }}</button>
        </form>
        @if (inviteErrorMessage(); as problem) {
          <p class="-mt-2 text-sm text-danger" role="alert">{{ problem }}</p>
        }
        <hlm-input-group>
          <input
            hlmInputGroupInput
            type="search"
            aria-label="Filter teammates"
            placeholder="Filter by name or email"
            [value]="needle()"
            (input)="onNeedle($event)"
          />
          <hlm-input-group-addon><ng-icon name="lucideSearch" aria-hidden="true" /></hlm-input-group-addon>
        </hlm-input-group>

        @if (loading()) {
          <div class="divide-y divide-border" role="status" aria-busy="true" aria-label="Loading the team">
            @for (line of [1, 2, 3, 4]; track line) {
              <div class="flex h-16 items-center gap-3">
                <hlm-skeleton class="size-8 rounded-full" />
                <hlm-skeleton class="h-4 w-40" />
                <hlm-skeleton class="ms-auto h-8 w-28" />
              </div>
            }
          </div>
        } @else {
        <!-- Keeps the height of the full list while filtering. -->
        <ul class="divide-y divide-border" [style.min-height.rem]="people().length * 4">
          @for (person of visible(); track person.id) {
            <li class="flex flex-wrap items-center min-h-16 gap-3 py-2 text-sm">
              <hlm-avatar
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
                <span class="w-28 px-3">Owner</span>
                <span class="size-8" aria-hidden="true"></span>
              } @else {
                <hlm-select [value]="person.role" (valueChange)="onRole(person, $event)">
                  <hlm-select-trigger size="sm" class="w-28" [aria-label]="'Role for ' + person.name">
                    <hlm-select-value />
                  </hlm-select-trigger>
                  <hlm-select-content *hlmSelectPortal>
                    <hlm-select-group>
                      @for (role of roles; track role) {
                        <hlm-select-item [value]="role">{{ role }}</hlm-select-item>
                      }
                    </hlm-select-group>
                  </hlm-select-content>
                </hlm-select>
                <button
                  hlmBtn
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  align="end"
                  [attr.aria-label]="'Actions for ' + person.name"
                  [hlmDropdownMenuTrigger]="memberMenu"
                >
                  <ng-icon name="lucideEllipsis" aria-hidden="true" />
                </button>
                <ng-template #memberMenu>
                  <hlm-dropdown-menu class="w-48">
                    <a hlmDropdownMenuItem [href]="'mailto:' + person.email">
                      <ng-icon name="lucideMail" aria-hidden="true" />
                      Send an email
                    </a>
                    <hlm-dropdown-menu-separator />
                    <button hlmDropdownMenuItem variant="destructive" type="button" (triggered)="remove(person)">
                      <ng-icon name="lucideUserMinus" aria-hidden="true" />
                      Remove from team
                    </button>
                  </hlm-dropdown-menu>
                </ng-template>
              }
            </li>
          } @empty {
            <li class="py-6 text-center text-sm text-muted-foreground">
              @if (people().length) {
                No teammates match. Try another name or email.
              } @else {
                <span class="block font-medium text-foreground">{{ emptyTitle() }}</span>
                {{ emptyDescription() }}
              }
            </li>
          }
        </ul>
        }
      </div>
    </section>
  `,
})
export class DemoTeamMembers {
  /** Card heading. */
  readonly title = input('Team');
  /** Supporting text under the heading. */
  readonly description = input<string>();
  /** Current members and pending invites. */
  readonly members = input<readonly TeamMember[]>(DEMO_TEAM);
  /** Seats included in the plan. */
  readonly seatLimit = input<number>();
  /** Placeholder rows instead of the team. */
  readonly loading = input(false);
  /** Heading when there is nobody yet. */
  readonly emptyTitle = input('No team members');
  /** What to do when there is nobody yet. */
  readonly emptyDescription = input('Invite teammates to collaborate in this workspace.');
  /** Whether an invite is being sent. */
  readonly inviting = input(false);
  /** Why the last invite failed. */
  readonly inviteErrorMessage = input<string | null>();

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
    () => /^\S+@\S+\.\S+$/.test(this.address()) && this.people().length < (this.seatLimit() ?? Infinity),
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

  protected onRole(member: TeamMember, role: TeamRole | null | undefined): void {
    if (!role || role === member.role) return;
    this.people.update((list) => list.map((p) => (p.id === member.id ? { ...p, role } : p)));
    this.roleChange.emit({ member, role });
  }

  protected remove(member: TeamMember): void {
    this.people.update((list) => list.filter((p) => p.id !== member.id));
    this.memberRemove.emit(member);
  }
}
