import {
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
  model,
  output,
  signal,
} from '@angular/core';
import {
  HlmBadgeImports,
  HlmButtonImports,
  HlmCardImports,
  HlmDialogImports,
  HlmInputImports,
  HlmSkeletonImports,
  HlmSwitchImports,
  HlmTabsImports,
} from '@arc-ng/ui';

export type SettingsTabId = 'profile' | 'team' | 'billing' | 'danger';
export interface SettingsProfile {
  readonly name: string;
  readonly email: string;
  readonly role: string;
  readonly timezone: string;
  readonly bio: string;
  readonly emailUpdates: boolean;
  readonly securityAlerts: boolean;
}
export interface SettingsTeamMember {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: 'Owner' | 'Admin' | 'Member';
  readonly status: 'Active' | 'Pending';
  readonly initials: string;
}
export interface SettingsBillingInfo {
  readonly planName: string;
  readonly priceLabel: string;
  readonly renewalDate: string;
  readonly seatsUsed: number;
  readonly seatsLimit: number;
  readonly paymentMethod: string;
}

const DEMO_PROFILE: SettingsProfile = {
  name: 'Maya Patel',
  email: 'maya@northstarlabs.example',
  role: 'Operations',
  timezone: 'Europe/Berlin',
  bio: '',
  emailUpdates: true,
  securityAlerts: true,
};
const DEMO_PEOPLE: readonly SettingsTeamMember[] = [
  {
    id: 'p1',
    name: 'Maya Patel',
    email: 'maya@northstarlabs.example',
    role: 'Owner',
    status: 'Active',
    initials: 'MP',
  },
  {
    id: 'p2',
    name: 'Liam Chen',
    email: 'liam@northstarlabs.example',
    role: 'Admin',
    status: 'Active',
    initials: 'LC',
  },
  {
    id: 'p3',
    name: 'Sofia Alvarez',
    email: 'sofia@northstarlabs.example',
    role: 'Member',
    status: 'Pending',
    initials: 'SA',
  },
];
const DEMO_BILLING: SettingsBillingInfo = {
  planName: 'Team plan',
  priceLabel: '$90 / month',
  renewalDate: 'Jan 14, 2027',
  seatsUsed: 3,
  seatsLimit: 10,
  paymentMethod: 'Card ending in 4242',
};

/**
 * Independently authored demo-only preview for the `settings-sections` docs page and templates.
 * Isolated from the private Pro `ArcSettingsSections` implementation.
 */
@Component({
  selector: 'app-demo-settings-sections',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HlmBadgeImports,
    HlmButtonImports,
    HlmCardImports,
    HlmDialogImports,
    HlmInputImports,
    HlmSkeletonImports,
    HlmSwitchImports,
    HlmTabsImports,
  ],
  host: { class: 'block min-w-0' },
  template: `
    <section hlmCard>
      <div hlmCardHeader>
        <h2 hlmCardTitle class="text-sm font-semibold">{{ title() }}</h2>
        <p hlmCardDescription>{{ description() ?? 'Manage ' + workspaceName() + '.' }}</p>
      </div>
      <div hlmCardContent>
        @if (loading()) {
          <div class="grid gap-4" role="status" aria-busy="true" aria-label="Loading settings">
            <hlm-skeleton class="h-9 w-full" />
            <hlm-skeleton class="h-14 w-full" />
            <hlm-skeleton class="h-14 w-full" />
            <hlm-skeleton class="h-8 w-32" />
          </div>
        } @else {
        <hlm-tabs [tab]="activeTab()" class="w-full" (tabActivated)="move($event)">
          <hlm-tabs-list aria-label="Settings sections" class="w-full">
            <button hlmTabsTrigger="profile" type="button">Profile</button>
            <button hlmTabsTrigger="team" type="button">Team</button>
            <button hlmTabsTrigger="billing" type="button">Billing</button>
            <button hlmTabsTrigger="danger" type="button">Danger</button>
          </hlm-tabs-list>

          <div hlmTabsContent="profile" class="pt-4">
            <form class="grid gap-4 text-sm" (submit)="save($event)">
              <label class="grid gap-1.5 font-medium">
                Name
                <input hlmInput type="text" [value]="draft().name" (input)="edit('name', $event)" />
              </label>
              <label class="grid gap-1.5 font-medium">
                Email
                <input
                  hlmInput
                  type="email"
                  [value]="draft().email"
                  (input)="edit('email', $event)"
                />
              </label>
              <div class="flex items-center justify-between gap-3">
                <span>Product updates by email</span>
                <hlm-switch
                  aria-label="Product updates by email"
                  [checked]="draft().emailUpdates"
                  (checkedChange)="setUpdates($event)"
                />
              </div>
              <div class="flex items-center gap-3">
                <button hlmBtn type="submit" size="sm" [disabled]="saving()">{{ saving() ? 'Saving' : 'Save changes' }}</button>
                <span class="text-sm text-muted-foreground" aria-live="polite">{{ notice() }}</span>
              </div>
            </form>
          </div>

          <div hlmTabsContent="team" class="pt-4">
            <ul class="divide-y divide-border text-sm">
              @for (person of team(); track person.id) {
                <li class="flex items-center justify-between gap-3 py-3">
                  <div class="min-w-0">
                    <p class="truncate font-medium">{{ person.name }}</p>
                    <p class="truncate text-sm text-muted-foreground">{{ person.email }}</p>
                  </div>
                  <span hlmBadge variant="secondary">
                    {{ person.status === 'Pending' ? 'Invited' : person.role }}
                  </span>
                </li>
              } @empty {
                <li class="py-6 text-center text-muted-foreground">No teammates yet.</li>
              }
            </ul>
          </div>

          <div hlmTabsContent="billing" class="grid gap-3 pt-4 text-sm">
            <p class="flex justify-between gap-3">
              <span class="font-medium">{{ billing().planName }}</span><span>{{
                billing().priceLabel
              }}</span>
            </p>
            <div class="grid gap-1.5">
              {{ billing().seatsUsed }} of {{ billing().seatsLimit }} seats used
              <div class="h-1 overflow-hidden rounded-full bg-accent" aria-hidden="true">
                <div
                  class="h-full rounded-full bg-primary"
                  [style.width.%]="(billing().seatsUsed / billing().seatsLimit) * 100"
                ></div>
              </div>
            </div>
            <p class="text-sm text-muted-foreground">
              Renews {{ billing().renewalDate }}, paid with {{ billing().paymentMethod }}
            </p>
          </div>

          <div hlmTabsContent="danger" class="pt-4">
            <div class="flex flex-wrap items-center justify-between gap-3 py-2 text-sm">
              <p>Delete this workspace and everything in it.</p>
              <hlm-dialog (closed)="typed.set('')">
                <button hlmBtn type="button" variant="destructive" size="sm" hlmDialogTrigger>
                  Delete workspace
                </button>
                <hlm-dialog-content *hlmDialogPortal="let ctx">
                  <hlm-dialog-header>
                    <h3 hlmDialogTitle>Delete {{ workspaceName() }}?</h3>
                    <p hlmDialogDescription>
                      Type the workspace name to confirm. This demo deletes nothing.
                    </p>
                  </hlm-dialog-header>
                  <input
                    hlmInput
                    type="text"
                    aria-label="Workspace name"
                    [placeholder]="workspaceName()"
                    [value]="typed()"
                    (input)="onTyped($event)"
                  />
                  <hlm-dialog-footer>
                    <button hlmBtn type="button" variant="outline" hlmDialogClose>Cancel</button>
                    <button
                      hlmBtn
                      type="button"
                      variant="destructive"
                      [disabled]="typed() !== workspaceName()"
                      (click)="ctx.close()"
                    >
                      Delete workspace
                    </button>
                  </hlm-dialog-footer>
                </hlm-dialog-content>
              </hlm-dialog>
            </div>
          </div>
        </hlm-tabs>
        }
      </div>
    </section>
  `,
})
export class DemoSettingsSections {
  /** Card heading. */
  readonly title = input('Settings');
  /** Supporting text under the heading. */
  readonly description = input<string>();
  /** Name of the workspace being edited. */
  readonly workspaceName = input('Northstar Labs');
  /** Profile being edited. */
  readonly profile = input<SettingsProfile>(DEMO_PROFILE);
  /** People listed in the Team tab. */
  readonly team = input<readonly SettingsTeamMember[]>(DEMO_PEOPLE);
  /** Plan shown in the Billing tab. */
  readonly billing = input<SettingsBillingInfo>(DEMO_BILLING);

  /** Locks the profile while it is being saved. */
  readonly saving = input(false);
  /** Placeholder instead of the settings. */
  readonly loading = input(false);
  /** Open section. */
  readonly activeTab = model<SettingsTabId>('profile');

  /** Emits the edited profile. */
  readonly profileSave = output<SettingsProfile>();

  protected readonly draft = linkedSignal(() => this.profile());
  protected readonly notice = signal('');
  protected readonly typed = signal('');

  protected move(tab: string): void {
    this.activeTab.set(tab as SettingsTabId);
  }

  protected edit(key: 'name' | 'email', event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.draft.update((d) => ({ ...d, [key]: value }));
    this.notice.set('');
  }

  protected setUpdates(emailUpdates: boolean): void {
    this.draft.update((d) => ({ ...d, emailUpdates }));
    this.notice.set('');
  }

  protected save(event: Event): void {
    event.preventDefault();
    this.profileSave.emit(this.draft());
    this.notice.set('Saved');
  }

  protected onTyped(event: Event): void {
    this.typed.set((event.target as HTMLInputElement).value);
  }
}
