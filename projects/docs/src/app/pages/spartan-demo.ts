import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  HlmButtonImports,
  HlmCheckboxImports,
  HlmDialogImports,
  HlmDropdownMenuImports,
  HlmInputImports,
  HlmPopoverImports,
  HlmSelectImports,
  HlmSkeletonImports,
  HlmTabsImports,
  HlmTooltipImports,
} from '@arc-ng/ui';

@Component({
  selector: 'app-spartan-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HlmButtonImports,
    HlmCheckboxImports,
    HlmDialogImports,
    HlmDropdownMenuImports,
    HlmInputImports,
    HlmPopoverImports,
    HlmSelectImports,
    HlmSkeletonImports,
    HlmTabsImports,
    HlmTooltipImports,
  ],
  template: `
    <header class="mb-8">
      <h1 class="text-2xl font-semibold tracking-tight">Spartan Helm Primitives</h1>
      <p class="mt-1 text-sm text-muted-foreground">
        All 10 generated helm components styled directly by Arc-NG design tokens in light and dark modes.
      </p>
    </header>

    <div class="grid gap-6 md:grid-cols-2">
      <!-- 1. Button -->
      <section class="rounded-xl border bg-card p-6 text-card-foreground shadow-card">
        <h2 class="text-base font-semibold">Button</h2>
        <p class="mt-1 mb-4 text-sm text-muted-foreground">Variants and sizes.</p>
        <div class="flex flex-wrap items-center gap-2">
          <button hlmBtn type="button">Default</button>
          <button hlmBtn variant="secondary" type="button">Secondary</button>
          <button hlmBtn variant="outline" type="button">Outline</button>
          <button hlmBtn variant="ghost" type="button">Ghost</button>
          <button hlmBtn variant="destructive" type="button">Destructive</button>
          <button hlmBtn variant="link" type="button">Link</button>
        </div>
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <button hlmBtn size="xs" type="button">XS</button>
          <button hlmBtn size="sm" type="button">Small</button>
          <button hlmBtn size="default" type="button">Default</button>
          <button hlmBtn size="lg" type="button">Large</button>
          <button hlmBtn disabled type="button">Disabled</button>
        </div>
      </section>

      <!-- 2. Input -->
      <section class="rounded-xl border bg-card p-6 text-card-foreground shadow-card">
        <h2 class="text-base font-semibold">Input</h2>
        <p class="mt-1 mb-4 text-sm text-muted-foreground">Text, email, and disabled states.</p>
        <div class="grid gap-3">
          <label class="grid gap-1.5 text-sm font-medium">
            Workspace name
            <input
              hlmInput
              type="text"
              placeholder="Acme Analytics"
              [value]="workspaceName()"
              (input)="onWorkspaceNameInput($event)"
            />
          </label>
          <label class="grid gap-1.5 text-sm font-medium">
            Email
            <input hlmInput type="email" placeholder="team@acme.dev" />
          </label>
          <label class="grid gap-1.5 text-sm font-medium text-muted-foreground">
            Read-only key
            <input hlmInput type="text" value="arc_live_••••••••" disabled />
          </label>
          <p class="text-xs text-muted-foreground">
            Current value: <span class="font-medium text-foreground">{{ workspaceName() || '(empty)' }}</span>
          </p>
        </div>
      </section>

      <!-- 3. Checkbox -->
      <section class="rounded-xl border bg-card p-6 text-card-foreground shadow-card">
        <h2 class="text-base font-semibold">Checkbox</h2>
        <p class="mt-1 mb-4 text-sm text-muted-foreground">Accessible boolean selection.</p>
        <div class="grid gap-3 text-sm">
          <label class="flex cursor-pointer items-center gap-2.5">
            <hlm-checkbox [checked]="emailDigest()" (checkedChange)="emailDigest.set($event)" />
            <span>Weekly email digest ({{ emailDigest() ? 'On' : 'Off' }})</span>
          </label>
          <label class="flex cursor-pointer items-center gap-2.5">
            <hlm-checkbox [checked]="usageAlerts()" (checkedChange)="usageAlerts.set($event)" />
            <span>Usage threshold alerts ({{ usageAlerts() ? 'On' : 'Off' }})</span>
          </label>
          <label class="flex items-center gap-2.5 text-muted-foreground">
            <hlm-checkbox [checked]="true" [disabled]="true" />
            <span>Audit logging (required)</span>
          </label>
        </div>
      </section>

      <!-- 4. Select -->
      <section class="rounded-xl border bg-card p-6 text-card-foreground shadow-card">
        <h2 class="text-base font-semibold">Select</h2>
        <p class="mt-1 mb-4 text-sm text-muted-foreground">Accessible listbox overlay.</p>
        <div class="flex flex-wrap items-center gap-4">
          <hlm-select
            class="w-56"
            [value]="plan()"
            (valueChange)="onPlanChange($event)"
          >
            <hlm-select-trigger class="w-full">
              <hlm-select-value placeholder="Select a plan" />
            </hlm-select-trigger>
            <hlm-select-content *hlmSelectPortal>
              <hlm-select-group>
                <hlm-select-label>Subscription plan</hlm-select-label>
                <hlm-select-item value="starter">Starter — Free</hlm-select-item>
                <hlm-select-item value="pro">Pro — $119 once</hlm-select-item>
                <hlm-select-item value="team">Team — $299 once</hlm-select-item>
              </hlm-select-group>
            </hlm-select-content>
          </hlm-select>
          <p class="text-sm text-muted-foreground">
            Selected: <span class="font-medium text-foreground">{{ plan() }}</span>
          </p>
        </div>
      </section>

      <!-- 5. Dropdown Menu -->
      <section class="rounded-xl border bg-card p-6 text-card-foreground shadow-card">
        <h2 class="text-base font-semibold">Dropdown Menu</h2>
        <p class="mt-1 mb-4 text-sm text-muted-foreground">Keyboard-navigable action menu.</p>
        <div class="flex flex-wrap items-center gap-4">
          <button
            hlmBtn
            variant="outline"
            type="button"
            [hlmDropdownMenuTrigger]="actionsMenu"
          >
            Actions
          </button>
          <ng-template #actionsMenu>
            <hlm-dropdown-menu class="w-48">
              <hlm-dropdown-menu-label>Workspace</hlm-dropdown-menu-label>
              <hlm-dropdown-menu-separator />
              <hlm-dropdown-menu-group>
                <button hlmDropdownMenuItem type="button" (triggered)="lastAction.set('Export CSV')">
                  Export CSV
                  <hlm-dropdown-menu-shortcut>⌘E</hlm-dropdown-menu-shortcut>
                </button>
                <button hlmDropdownMenuItem type="button" (triggered)="lastAction.set('Duplicate')">
                  Duplicate view
                </button>
                <button hlmDropdownMenuItem type="button" (triggered)="lastAction.set('Share link')">
                  Copy share link
                </button>
              </hlm-dropdown-menu-group>
              <hlm-dropdown-menu-separator />
              <button
                hlmDropdownMenuItem
                variant="destructive"
                type="button"
                (triggered)="lastAction.set('Delete')"
              >
                Delete workspace
              </button>
            </hlm-dropdown-menu>
          </ng-template>
          <p class="text-sm text-muted-foreground">
            Last action: <span class="font-medium text-foreground">{{ lastAction() }}</span>
          </p>
        </div>
      </section>

      <!-- 6. Popover & 7. Tooltip -->
      <section class="rounded-xl border bg-card p-6 text-card-foreground shadow-card">
        <h2 class="text-base font-semibold">Popover &amp; Tooltip</h2>
        <p class="mt-1 mb-4 text-sm text-muted-foreground">Floating anchored overlays.</p>
        <div class="flex flex-wrap items-center gap-3">
          <hlm-popover>
            <button hlmBtn variant="outline" type="button" hlmPopoverTrigger>
              Open popover
            </button>
            <hlm-popover-content *hlmPopoverPortal>
              <hlm-popover-header>
                <h3 hlmPopoverTitle>API rate limit</h3>
                <p hlmPopoverDescription>Adjust burst capacity for this workspace token.</p>
              </hlm-popover-header>
              <div class="grid gap-2 text-sm">
                <label class="grid gap-1 text-xs font-medium text-muted-foreground">
                  Requests per minute
                  <input hlmInput type="number" value="600" />
                </label>
              </div>
            </hlm-popover-content>
          </hlm-popover>

          <button
            hlmBtn
            variant="secondary"
            type="button"
            hlmTooltip="Synced with Arc-NG design tokens"
            position="top"
          >
            Hover or focus for tooltip
          </button>
        </div>
      </section>

      <!-- 8. Dialog -->
      <section class="rounded-xl border bg-card p-6 text-card-foreground shadow-card">
        <h2 class="text-base font-semibold">Dialog</h2>
        <p class="mt-1 mb-4 text-sm text-muted-foreground">Focus-trapped modal overlay.</p>
        <div class="flex flex-wrap items-center gap-4">
          <hlm-dialog>
            <button hlmBtn type="button" hlmDialogTrigger>Open dialog</button>
            <hlm-dialog-content *hlmDialogPortal="let ctx">
              <hlm-dialog-header>
                <h3 hlmDialogTitle>Invite teammate</h3>
                <p hlmDialogDescription>
                  Send an invitation to collaborate in this workspace.
                </p>
              </hlm-dialog-header>
              <label class="grid gap-1.5 text-sm font-medium">
                Email address
                <input hlmInput type="email" placeholder="alex@company.com" />
              </label>
              <hlm-dialog-footer>
                <button hlmBtn variant="outline" type="button" hlmDialogClose>Cancel</button>
                <button hlmBtn type="button" (click)="dialogResult.set('Invite sent'); ctx.close()">
                  Send invite
                </button>
              </hlm-dialog-footer>
            </hlm-dialog-content>
          </hlm-dialog>
          @if (dialogResult()) {
            <span class="rounded-full bg-success-soft px-2.5 py-0.5 text-xs font-medium text-success">
              {{ dialogResult() }}
            </span>
          }
        </div>
      </section>

      <!-- 9. Skeleton -->
      <section class="rounded-xl border bg-card p-6 text-card-foreground shadow-card">
        <h2 class="text-base font-semibold">Skeleton</h2>
        <p class="mt-1 mb-4 text-sm text-muted-foreground">Loading placeholders respecting reduced motion.</p>
        <div class="flex items-center gap-4">
          <hlm-skeleton class="size-12 shrink-0 rounded-full" />
          <div class="grid flex-1 gap-2">
            <hlm-skeleton class="h-4 w-3/4" />
            <hlm-skeleton class="h-3.5 w-1/2" />
          </div>
        </div>
        <div class="mt-4 grid gap-2">
          <hlm-skeleton class="h-3 w-full" />
          <hlm-skeleton class="h-3 w-5/6" />
        </div>
      </section>

      <!-- 10. Tabs -->
      <section class="rounded-xl border bg-card p-6 text-card-foreground shadow-card md:col-span-2">
        <h2 class="text-base font-semibold">Tabs</h2>
        <p class="mt-1 mb-4 text-sm text-muted-foreground">Keyboard-accessible tabbed views.</p>
        <hlm-tabs tab="overview" class="w-full">
          <hlm-tabs-list aria-label="Workspace sections">
            <button hlmTabsTrigger="overview" type="button">Overview</button>
            <button hlmTabsTrigger="analytics" type="button">Analytics</button>
            <button hlmTabsTrigger="notifications" type="button">Notifications</button>
          </hlm-tabs-list>
          <div hlmTabsContent="overview" class="mt-2 rounded-lg border bg-background p-4">
            <p class="font-medium">Workspace overview</p>
            <p class="mt-1 text-muted-foreground">
              Manage active environments, billing seats, and connected repositories from one place.
            </p>
          </div>
          <div hlmTabsContent="analytics" class="mt-2 rounded-lg border bg-background p-4">
            <p class="font-medium">Usage analytics</p>
            <p class="mt-1 text-muted-foreground">
              12,930 active users in the last 30 days with 4.5% average conversion rate.
            </p>
          </div>
          <div hlmTabsContent="notifications" class="mt-2 rounded-lg border bg-background p-4">
            <p class="font-medium">Notification routing</p>
            <p class="mt-1 text-muted-foreground">
              Alerts are delivered to email and Slack channels when thresholds exceed 85%.
            </p>
          </div>
        </hlm-tabs>
      </section>
    </div>
  `,
})
export class SpartanDemo {
  protected readonly workspaceName = signal('Arc-NG Studio');
  protected readonly emailDigest = signal(true);
  protected readonly usageAlerts = signal(false);
  protected readonly plan = signal('pro');
  protected readonly lastAction = signal('None yet');
  protected readonly dialogResult = signal('');

  protected onWorkspaceNameInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    this.workspaceName.set(target?.value ?? '');
  }

  protected onPlanChange(value: string | string[] | null | undefined): void {
    if (typeof value === 'string') {
      this.plan.set(value);
    }
  }
}
