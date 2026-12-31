import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  ArcCompare,
  ArcCopyButton,
  ArcDiffText,
  ArcMetricDelta,
  ArcNumberInput,
  ArcPagination,
  ArcRangeHistogram,
  ArcSegmented,
  ArcSparkline,
  ArcStepper,
  ArcTagInput,
  HlmAccordionImports,
  HlmAlertImports,
  HlmAvatarImports,
  HlmBadgeImports,
  HlmBreadcrumbImports,
  HlmButtonImports,
  HlmCalendarImports,
  HlmCardImports,
  HlmCheckboxImports,
  HlmFieldImports,
  HlmInputGroupImports,
  HlmInputImports,
  HlmInputOtpImports,
  HlmLabelImports,
  HlmProgressImports,
  HlmRadioGroupImports,
  HlmSeparatorImports,
  HlmSkeletonImports,
  HlmSwitchImports,
  HlmTableImports,
  HlmTabsImports,
  HlmTextareaImports,
} from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBell,
  lucideCalendar,
  lucideCheck,
  lucideChevronDown,
  lucideCircleAlert,
  lucideCircleCheck,
  lucideDownload,
  lucideFileText,
  lucideLink,
  lucideLockKeyhole,
  lucideMail,
  lucidePlus,
  lucideRotateCw,
  lucideSearch,
  lucideSettings,
  lucideTrash2,
  lucideUsers,
} from '@ng-icons/lucide';

/**
 * A picture of each component in use, for the overview page. Menus, dialogs and messages are
 * drawn open, because their closed state is only a button. Nothing in here can be used: the
 * working demos are on the page of each component.
 */
@Component({
  selector: 'app-component-picture',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ArcCompare,
    ArcCopyButton,
    ArcDiffText,
    ArcMetricDelta,
    ArcNumberInput,
    ArcPagination,
    ArcRangeHistogram,
    ArcSegmented,
    ArcSparkline,
    ArcStepper,
    ArcTagInput,
    HlmAccordionImports,
    HlmAlertImports,
    HlmAvatarImports,
    HlmBadgeImports,
    HlmBreadcrumbImports,
    HlmButtonImports,
    HlmCalendarImports,
    HlmCardImports,
    HlmCheckboxImports,
    HlmFieldImports,
    HlmInputGroupImports,
    HlmInputImports,
    HlmInputOtpImports,
    HlmLabelImports,
    HlmProgressImports,
    HlmRadioGroupImports,
    HlmSeparatorImports,
    HlmSkeletonImports,
    HlmSwitchImports,
    HlmTableImports,
    HlmTabsImports,
    HlmTextareaImports,
    NgIcon,
  ],
  providers: [
    provideIcons({
      lucideBell,
      lucideCalendar,
      lucideCheck,
      lucideChevronDown,
      lucideCircleAlert,
      lucideCircleCheck,
      lucideDownload,
      lucideFileText,
      lucideLink,
      lucideLockKeyhole,
      lucideMail,
      lucidePlus,
      lucideRotateCw,
      lucideSearch,
      lucideSettings,
      lucideTrash2,
      lucideUsers,
    }),
  ],
  host: { class: 'block text-sm' },
  template: `
    @switch (name()) {
      @case ('button') {
        <div class="grid justify-items-center gap-3">
          <button hlmBtn type="button"><ng-icon name="lucidePlus" /> Invite member</button>
          <div class="flex gap-2">
            <button hlmBtn variant="outline" class="bg-card" type="button"><ng-icon name="lucideDownload" /> Export CSV</button>
            <button hlmBtn variant="outline" size="icon" class="bg-card" type="button"><ng-icon name="lucideRotateCw" /></button>
          </div>
          <button hlmBtn variant="destructive" type="button"><ng-icon name="lucideTrash2" /> Delete project</button>
        </div>
      }
      @case ('copy-button') {
        <div class="grid gap-3">
          <div class="flex items-center justify-between gap-2 rounded-md border border-border bg-card py-1.5 ps-3 pe-1.5">
            <code>npx arc-ng add button</code>
            <arc-copy-button value="" variant="ghost" />
          </div>
          <div class="flex h-12 items-center justify-between gap-2 rounded-md border border-border bg-card ps-3 pe-4">
            <code>INV-2041</code>
            <span class="flex items-center gap-1.5 font-medium text-success"><ng-icon name="lucideCheck" class="icon-4" /> Copied</span>
          </div>
        </div>
      }
      @case ('combobox') {
        <div class="mx-auto grid w-60 gap-1">
          <p class="flex h-9 items-center justify-between rounded-md border border-ring bg-card ps-2.5 pe-2 ring-1 ring-ring">
            ber <ng-icon name="lucideChevronDown" class="icon-4 icon-muted-foreground" />
          </p>
          <div class="rounded-lg bg-popover p-1 shadow-popover ring-1 ring-foreground/10">
            <p class="rounded-sm bg-accent px-2 py-1.5">Berlin</p>
            <p class="px-2 py-1.5">Bern</p>
            <p class="px-2 py-1.5">Canberra</p>
          </div>
        </div>
      }
      @case ('command') {
        <div class="overflow-hidden rounded-xl border border-border bg-popover shadow-dialog">
          <p class="flex items-center gap-2 border-b border-border px-3 py-3"><ng-icon name="lucideSearch" class="icon-4 icon-muted-foreground" /> cust</p>
          <div class="grid p-1">
            <p class="px-2 py-1.5 text-xs text-muted-foreground">Go to</p>
            <p class="flex items-center gap-2 rounded-md bg-accent px-2 py-2"><ng-icon name="lucideUsers" class="icon-4" /> Customers</p>
            <p class="flex items-center gap-2 px-2 py-2"><ng-icon name="lucideFileText" class="icon-4" /> Customer invoices</p>
            <p class="flex items-center gap-2 px-2 py-2"><ng-icon name="lucideSettings" class="icon-4" /> Customer fields</p>
          </div>
        </div>
      }
      @case ('dropdown-menu') {
        <div class="mx-auto grid w-52 gap-1">
          <button hlmBtn variant="outline" class="w-fit bg-card" type="button">Invoice actions <ng-icon name="lucideChevronDown" /></button>
          <div class="rounded-lg bg-popover p-1 shadow-popover ring-1 ring-foreground/10">
            <p class="flex justify-between rounded-sm px-2 py-1.5">Download PDF <span class="text-xs text-muted-foreground">⌘D</span></p>
            <p class="rounded-sm bg-accent px-2 py-1.5">Send reminder</p>
            <p class="px-2 py-1.5">Mark as paid</p>
            <p class="-mx-1 mt-1 border-t border-border px-3 pt-2.5 pb-1.5 text-danger">Void invoice</p>
          </div>
        </div>
      }
      @case ('input') {
        <div class="grid gap-4">
          <div class="grid gap-2">
            <span hlmLabel>Workspace name</span>
            <input hlmInput class="border-ring ring-1 ring-ring" type="text" value="Northstar Labs" />
          </div>
          <div class="grid gap-2">
            <span hlmLabel>Billing email</span>
            <input hlmInput class="border-danger" type="text" value="billing@northstar" />
            <p class="text-danger">Add the ending, such as .com</p>
          </div>
        </div>
      }
      @case ('input-group') {
        <div class="grid gap-3">
          <hlm-input-group class="bg-card">
            <input hlmInputGroupInput type="text" placeholder="Search customers" />
            <hlm-input-group-addon><ng-icon name="lucideSearch" /></hlm-input-group-addon>
          </hlm-input-group>
          <hlm-input-group class="bg-card">
            <input hlmInputGroupInput type="text" value="250.00" />
            <hlm-input-group-addon>$</hlm-input-group-addon>
            <hlm-input-group-addon align="inline-end">per month</hlm-input-group-addon>
          </hlm-input-group>
          <hlm-input-group class="bg-card">
            <input hlmInputGroupInput type="text" value="northstar" />
            <hlm-input-group-addon><ng-icon name="lucideLink" /></hlm-input-group-addon>
            <hlm-input-group-addon align="inline-end"><ng-icon name="lucideCheck" class="icon-success" /></hlm-input-group-addon>
          </hlm-input-group>
        </div>
      }
      @case ('label') {
        <div class="grid gap-2">
          <span hlmLabel class="justify-between">Company name <span class="font-normal text-muted-foreground">Optional</span></span>
          <input hlmInput type="text" value="Helios Freight" />
          <p class="text-muted-foreground">Shown on your invoices.</p>
        </div>
      }
      @case ('field') {
        <div class="grid gap-4">
          <hlm-field>
            <span hlmFieldLabel>Full name</span>
            <input hlmInput type="text" value="Maya Patel" />
          </hlm-field>
          <hlm-field>
            <span hlmFieldLabel>Work email</span>
            <input hlmInput class="border-danger" type="text" value="maya@northstar" />
            <span class="text-danger">Add the ending, such as .com</span>
          </hlm-field>
        </div>
      }
      @case ('textarea') {
        <div class="grid gap-2">
          <span hlmLabel>Release notes</span>
          <textarea hlmTextarea rows="4" class="resize-none">Exports now include archived projects.

Reports load twice as fast.</textarea>
          <p class="text-end text-muted-foreground tabular-nums">66 of 500</p>
        </div>
      }
      @case ('checkbox') {
        <div class="grid gap-3 rounded-lg shadow-panel border border-border bg-card p-4">
          <p class="flex items-center gap-2.5 font-medium"><hlm-checkbox [indeterminate]="true" /> Email notifications</p>
          <p class="flex items-center gap-2.5 ps-6"><hlm-checkbox [checked]="true" /> New invoices</p>
          <p class="flex items-center gap-2.5 ps-6"><hlm-checkbox [checked]="true" /> Failed payments</p>
          <p class="flex items-center gap-2.5 ps-6"><hlm-checkbox /> Product news</p>
        </div>
      }
      @case ('radio-group') {
        <hlm-radio-group class="gap-0 divide-y divide-border rounded-lg border border-border bg-card px-4 shadow-panel" value="team">
          <div class="flex items-center gap-3 py-3"><hlm-radio value="me" /> Only you</div>
          <div class="flex items-center gap-3 py-3 font-medium"><hlm-radio value="team" /> Design team</div>
          <div class="flex items-center gap-3 py-3"><hlm-radio value="all" /> Everyone</div>
        </hlm-radio-group>
      }
      @case ('switch') {
        <div class="divide-y divide-border rounded-lg shadow-panel border border-border bg-card px-4">
          @for (row of switches; track row.title) {
            <div class="flex items-center justify-between gap-4 py-3">
              <div>
                <p class="font-medium">{{ row.title }}</p>
                <p class="text-muted-foreground">{{ row.detail }}</p>
              </div>
              <hlm-switch [checked]="row.on" />
            </div>
          }
        </div>
      }
      @case ('select') {
        <div class="mx-auto grid w-60 gap-1">
          <p class="flex h-9 items-center justify-between rounded-md border border-ring bg-card ps-2.5 pe-2 ring-1 ring-ring">
            Frankfurt <ng-icon name="lucideChevronDown" class="icon-4 icon-muted-foreground" />
          </p>
          <div class="rounded-lg bg-popover p-1 shadow-popover ring-1 ring-foreground/10">
            <p class="flex items-center justify-between rounded-sm px-2 py-1.5">Frankfurt <ng-icon name="lucideCheck" class="icon-4" /></p>
            <p class="rounded-sm bg-accent px-2 py-1.5">Virginia</p>
            <p class="px-2 py-1.5">Singapore</p>
            <p class="px-2 py-1.5">São Paulo</p>
          </div>
        </div>
      }
      @case ('slider') {
        <div class="grid gap-6 rounded-lg shadow-panel border border-border bg-card p-4">
          <div class="grid gap-3">
            <p class="flex justify-between"><span class="font-medium">Seats</span> <span class="tabular-nums">25 of 50</span></p>
            <span class="relative my-1 block h-1.5 rounded-full bg-accent">
              <span class="absolute inset-y-0 start-0 w-1/2 rounded-full bg-primary"></span>
              <span class="absolute start-1/2 top-1/2 size-4 -translate-1/2 rounded-full border-2 border-primary bg-card"></span>
            </span>
          </div>
          <div class="grid gap-3">
            <p class="flex justify-between"><span class="font-medium">Order value</span> <span class="tabular-nums">$250 to $750</span></p>
            <span class="relative my-1 block h-1.5 rounded-full bg-accent">
              <span class="absolute inset-y-0 start-1/4 w-1/2 rounded-full bg-primary"></span>
              <span class="absolute start-1/4 top-1/2 size-4 -translate-1/2 rounded-full border-2 border-primary bg-card"></span>
              <span class="absolute start-3/4 top-1/2 size-4 -translate-1/2 rounded-full border-2 border-primary bg-card"></span>
            </span>
          </div>
        </div>
      }
      @case ('segmented') {
        <div class="grid gap-4 rounded-lg shadow-panel border border-border bg-card p-4">
          <div class="flex items-center justify-between"><p class="font-medium">Signups</p><arc-segmented [options]="periods" value="week" label="Period" /></div>
          <div class="flex h-24 items-end gap-2">
            @for (bar of bars; track $index) {
              <span class="flex-1 rounded-t-sm" [style.height.%]="bar" [style.background-color]="$last ? 'var(--chart-1)' : 'var(--chart-past)'"></span>
            }
          </div>
        </div>
      }
      @case ('calendar') {
        <hlm-calendar class="mx-auto w-fit rounded-lg shadow-panel border border-border bg-card" [date]="day" />
      }
      @case ('date-picker') {
        <div class="mx-auto grid w-fit gap-1">
          <p class="flex h-9 items-center gap-2 rounded-md border border-ring bg-card px-3 ring-1 ring-ring">
            <ng-icon name="lucideCalendar" class="icon-4 icon-muted-foreground" /> 11 to 15 January 2027
          </p>
          <hlm-calendar-range class="rounded-lg bg-popover shadow-popover ring-1 ring-foreground/10" [startDate]="from" [endDate]="day" />
        </div>
      }
      @case ('alert-dialog') {
        <div class="grid gap-5 rounded-xl border border-border bg-popover p-5 shadow-dialog">
          <div class="grid gap-2">
            <p class="font-medium">Delete project?</p>
            <p class="text-muted-foreground">You cannot undo this.</p>
          </div>
          <div class="flex justify-end gap-2">
            <button hlmBtn variant="outline" type="button">Cancel</button>
            <button hlmBtn variant="destructive-soft" type="button">Delete</button>
          </div>
        </div>
      }
      @case ('dialog') {
        <div class="grid gap-5 rounded-xl border border-border bg-popover p-5 shadow-dialog">
          <div class="grid gap-2">
            <p class="font-medium">Rename project</p>
            <p class="text-muted-foreground">Links to the project keep working.</p>
          </div>
          <input hlmInput type="text" value="Website relaunch" />
          <div class="flex justify-end gap-2">
            <button hlmBtn variant="outline" type="button">Cancel</button>
            <button hlmBtn type="button">Rename project</button>
          </div>
        </div>
      }
      @case ('sheet') {
        <div class="flex h-56 justify-end overflow-hidden rounded-lg border border-border bg-muted">
          <div class="flex w-3/5 flex-col gap-3 border-s border-border bg-popover p-4 shadow-dialog">
            <p class="font-medium">Order 2041</p>
            <p class="flex justify-between"><span class="text-muted-foreground">Items</span> 3</p>
            <p class="flex justify-between tabular-nums"><span class="text-muted-foreground">Total</span> $412.00</p>
            <button hlmBtn size="sm" class="mt-auto" type="button">Send invoice</button>
          </div>
        </div>
      }
      @case ('popover') {
        <div class="mx-auto grid w-72 justify-items-center gap-1.5">
          <button hlmBtn variant="outline" class="bg-card" type="button">Set spending limit</button>
          <div class="grid w-full gap-4 rounded-lg bg-popover p-4 shadow-popover ring-1 ring-foreground/10">
            <div class="grid gap-1">
              <p class="font-medium">Spending limit</p>
              <p class="text-muted-foreground">We email you when you reach it.</p>
            </div>
            <hlm-input-group>
              <input hlmInputGroupInput type="text" value="250" />
              <hlm-input-group-addon>$</hlm-input-group-addon>
              <hlm-input-group-addon align="inline-end">per month</hlm-input-group-addon>
            </hlm-input-group>
          </div>
        </div>
      }
      @case ('tooltip') {
        <div class="grid justify-items-center gap-3">
          <p class="relative rounded-md bg-foreground px-3 py-1.5 text-background">
            Last synced 4 minutes ago
            <span class="absolute -bottom-1 start-1/2 size-2.5 -translate-x-1/2 rotate-45 rounded-xs bg-foreground"></span>
          </p>
          <div class="flex gap-1 rounded-lg shadow-panel border border-border bg-card p-1">
            <button hlmBtn variant="ghost" size="icon" type="button"><ng-icon name="lucideDownload" /></button>
            <button hlmBtn variant="ghost" size="icon" class="bg-accent" type="button"><ng-icon name="lucideRotateCw" /></button>
            <button hlmBtn variant="ghost" size="icon" type="button"><ng-icon name="lucideSettings" /></button>
          </div>
        </div>
      }
      @case ('sonner') {
        <div class="relative pt-3">
          <span class="absolute inset-x-4 top-0 h-14 rounded-lg border border-border bg-popover"></span>
          <div class="relative flex items-center gap-3 rounded-lg border border-border bg-popover p-4 shadow-popover">
            <ng-icon name="lucideCircleCheck" class="icon-5 shrink-0 icon-success" />
            <div class="flex-1">
              <p class="font-medium">Project archived</p>
              <p class="text-muted-foreground">You can restore it for 30 days.</p>
            </div>
            <button hlmBtn size="sm" type="button">Undo</button>
          </div>
        </div>
      }
      @case ('tabs') {
        <div class="rounded-lg shadow-panel border border-border bg-card p-4">
          <hlm-tabs tab="usage" class="w-full">
            <hlm-tabs-list aria-label="Plan">
              <button hlmTabsTrigger="usage" type="button">Usage</button>
              <button hlmTabsTrigger="invoices" type="button">Invoices</button>
              <button hlmTabsTrigger="limits" type="button">Limits</button>
            </hlm-tabs-list>
          </hlm-tabs>
          <p class="mt-4 flex justify-between"><span>Requests</span> <span class="text-muted-foreground tabular-nums">18,240 of 25,000</span></p>
          <span class="mt-2 block h-2 overflow-hidden rounded-full bg-accent"><span class="block h-full w-3/4 bg-(--chart-1)"></span></span>
        </div>
      }
      @case ('card') {
        <div hlmCard class="w-full">
          <div hlmCardHeader>
            <p hlmCardTitle>Backups</p>
            <p hlmCardDescription>Every night at 02:00, kept for 30 days.</p>
          </div>
          <p hlmCardContent class="flex items-center gap-2"><ng-icon name="lucideCircleCheck" class="icon-4 icon-success" /> Finished today at 02:04</p>
          <div hlmCardFooter><button hlmBtn variant="outline" size="sm" type="button">Back up now</button></div>
        </div>
      }
      @case ('table') {
        <div hlmTableContainer class="rounded-lg border border-border bg-card shadow-panel">
          <table hlmTable>
            <thead hlmTHead><tr hlmTr><th hlmTh>Invoice</th><th hlmTh class="text-end">Total</th></tr></thead>
            <tbody hlmTBody>
              <tr hlmTr><td hlmTd>INV-2041</td><td hlmTd class="text-end tabular-nums">$4,820</td></tr>
              <tr hlmTr><td hlmTd>INV-2040</td><td hlmTd class="text-end tabular-nums">$1,280</td></tr>
              <tr hlmTr><td hlmTd>INV-2039</td><td hlmTd class="text-end tabular-nums">$640</td></tr>
            </tbody>
          </table>
        </div>
      }
      @case ('alert') {
        <div class="grid gap-3">
          <div hlmAlert variant="success" role="note">
            <ng-icon name="lucideCircleCheck" />
            <p hlmAlertTitle>Domain verified</p>
          </div>
          <div hlmAlert variant="destructive" role="note">
            <ng-icon name="lucideCircleAlert" />
            <p hlmAlertTitle>Payment failed</p>
            <p hlmAlertDescription>Try another card.</p>
          </div>
        </div>
      }
      @case ('badge') {
        <div class="divide-y divide-border rounded-lg shadow-panel border border-border bg-card px-4">
          <p class="flex items-center justify-between py-3">Growth plan <span hlmBadge>Current plan</span></p>
          <p class="flex items-center justify-between py-3">Release notes <span hlmBadge variant="secondary">Draft</span></p>
          <p class="flex items-center justify-between py-3">Design team <span hlmBadge variant="outline">3 seats</span></p>
        </div>
      }
      @case ('avatar') {
        <div class="grid justify-items-center gap-4">
          <hlm-avatar-group>
            @for (person of people; track person) {
              <hlm-avatar size="lg"><span hlmAvatarFallback>{{ person }}</span></hlm-avatar>
            }
            <hlm-avatar-group-count>+6</hlm-avatar-group-count>
          </hlm-avatar-group>
          <p class="text-muted-foreground">10 people can edit this project</p>
        </div>
      }
      @case ('count-up') {
        <div class="grid justify-items-center gap-1">
          <p class="text-muted-foreground">Revenue this month</p>
          <p class="text-display font-semibold tabular-nums">$48,210</p>
          <arc-metric-delta [value]="0.126" />
        </div>
      }
      @case ('metric-delta') {
        <div class="divide-y divide-border rounded-lg shadow-panel border border-border bg-card px-4">
          @for (metric of metrics; track metric.label) {
            <p class="flex items-center gap-4 py-3">
              <span class="flex-1">{{ metric.label }}</span>
              <span class="font-medium tabular-nums">{{ metric.value }}</span>
              <arc-metric-delta class="w-16 justify-end" [value]="metric.change" [lowerIsBetter]="metric.lower" />
            </p>
          }
        </div>
      }
      @case ('sparkline') {
        <div class="rounded-lg shadow-panel border border-border bg-card p-4">
          <p class="text-muted-foreground">Active users</p>
          <p class="mt-1 text-figure font-semibold tabular-nums">12,930</p>
          <arc-sparkline class="mt-4 h-16 pe-1" [points]="users" />
        </div>
      }
      @case ('progress') {
        <div class="grid gap-5 rounded-lg border border-border bg-card p-4 shadow-panel">
          <div class="grid gap-2">
            <p class="flex justify-between"><span class="font-medium">Import</span> <span class="tabular-nums">312 of 480</span></p>
            <hlm-progress aria-label="Import" [value]="65"><hlm-progress-indicator /></hlm-progress>
          </div>
          <div class="grid gap-2">
            <p class="flex justify-between"><span class="font-medium">Storage</span> <span class="tabular-nums">86 of 100 GB</span></p>
            <hlm-progress aria-label="Storage" [value]="86"><hlm-progress-indicator tone="warning" /></hlm-progress>
          </div>
        </div>
      }
      @case ('separator') {
        <div class="grid gap-4 rounded-lg shadow-panel border border-border bg-card p-4">
          <div>
            <p class="font-medium">Northstar Labs</p>
            <p class="text-muted-foreground">Customer since March 2024</p>
          </div>
          <hlm-separator />
          <div class="flex h-5 items-center gap-4">
            14 members
            <hlm-separator orientation="vertical" />
            3 projects
            <hlm-separator orientation="vertical" />
            Frankfurt
          </div>
        </div>
      }
      @case ('collapsible') {
        <div class="rounded-lg border border-border bg-card shadow-panel">
          <p class="flex items-center justify-between p-4 font-medium">Deployment 318 <ng-icon name="lucideChevronDown" class="rotate-180 icon-4 icon-muted-foreground" /></p>
          <div class="divide-y divide-border border-t border-border px-4">
            <p class="flex justify-between py-2.5">Run tests <span class="text-muted-foreground tabular-nums">41 s</span></p>
            <p class="flex justify-between py-2.5">Publish <span class="text-muted-foreground tabular-nums">23 s</span></p>
          </div>
        </div>
      }
      @case ('skeleton') {
        <div class="grid gap-4 rounded-lg shadow-panel border border-border bg-card p-4">
          <div class="flex items-center gap-3">
            <hlm-skeleton class="size-10 shrink-0 rounded-full" />
            <div class="grid flex-1 gap-2"><hlm-skeleton class="h-4 w-2/3" /><hlm-skeleton class="h-4 w-1/3" /></div>
          </div>
          <hlm-skeleton class="h-20 w-full" />
        </div>
      }
      @case ('accordion') {
        <hlm-accordion>
          <hlm-accordion-item [opened]="true">
            <hlm-accordion-trigger>Can I change my plan later?</hlm-accordion-trigger>
            <hlm-accordion-content>Yes. You pay the difference for the rest of the month.</hlm-accordion-content>
          </hlm-accordion-item>
          <hlm-accordion-item><hlm-accordion-trigger>Do you offer refunds?</hlm-accordion-trigger></hlm-accordion-item>
        </hlm-accordion>
      }
      @case ('breadcrumb') {
        <nav hlmBreadcrumb class="flex justify-center">
          <ol hlmBreadcrumbList>
            <li hlmBreadcrumbItem><span class="px-1">Home</span></li>
            <li hlmBreadcrumbSeparator></li>
            <li hlmBreadcrumbItem><span class="px-1">Invoices</span></li>
            <li hlmBreadcrumbSeparator></li>
            <li hlmBreadcrumbItem><span hlmBreadcrumbPage>INV-2041</span></li>
          </ol>
        </nav>
      }
      @case ('pagination') {
        <div class="flex justify-center"><arc-pagination class="w-auto" [totalItems]="240" [page]="3" /></div>
      }
      @case ('number-input') {
        <div class="mx-auto grid w-44 gap-2">
          <span hlmLabel>Seats</span>
          <arc-number-input label="Seats" [value]="5" />
        </div>
      }
      @case ('input-otp') {
        <div class="grid justify-items-center gap-3">
          <span hlmLabel>Code from your email</span>
          <hlm-input-otp label="Code from your email" [groupSize]="3" value="4829" />
        </div>
      }
      @case ('tag-input') {
        <arc-tag-input label="Skills" [value]="['Angular 22', 'Signals', 'Tailwind']" [suggestions]="['Spartan']" />
      }
      @case ('range-histogram') {
        <arc-range-histogram label="Nightly rate" prefix="$" [bins]="histogramBins" [min]="0" [max]="400" [value]="[80, 260]" />
      }
      @case ('compare') {
        <arc-compare [position]="50" beforeLabel="RAW" afterLabel="Graded">
          <img
            before
            src="/compare/studio-raw.jpg"
            alt="Original RAW architectural studio"
            draggable="false"
            width="960"
            height="600"
            class="pointer-events-none block h-36 w-full select-none object-cover"
          />
          <img
            after
            src="/compare/studio-graded.jpg"
            alt="Color graded architectural studio"
            draggable="false"
            width="960"
            height="600"
            class="pointer-events-none block h-36 w-full select-none object-cover"
          />
        </arc-compare>
      }
      @case ('diff-text') {
        <arc-diff-text before="Build simple Angular screens." after="Build polished Angular apps." [showSummary]="true" />
      }
      @case ('stepper') {
        <div class="rounded-lg border border-border bg-card p-4 shadow-panel">
          <arc-stepper [steps]="pictureSteps" [activeStep]="1" />
        </div>
      }
    }
  `,
})
export class ComponentPicture {
  /** Registry name of the component. */
  readonly name = input.required<string>();

  protected readonly switches = [
    { title: 'Two-factor sign in', detail: 'Required for everyone', on: true },
    { title: 'Public profile', detail: 'Anyone with the link', on: false },
  ];
  protected readonly periods = [
    { value: 'week' as const, label: 'Week' },
    { value: 'month' as const, label: 'Month' },
  ];
  protected readonly bars = [46, 58, 52, 70, 64, 82, 96];
  protected readonly from = new Date(2027, 0, 11);
  protected readonly day = new Date(2027, 0, 15);
  protected readonly people = ['MP', 'LC', 'HB', 'DK'];
  protected readonly metrics = [
    { label: 'Revenue', value: '$48,210', change: 0.126, lower: false },
    { label: 'Churn', value: '2.1%', change: -0.06, lower: true },
    { label: 'Conversion', value: '4.5%', change: -0.024, lower: false },
  ];
  protected readonly users = [100, 104, 101, 110, 108, 118, 115, 125, 129];
  protected readonly histogramBins = [4, 8, 14, 22, 28, 24, 18, 11, 7, 4];
  protected readonly pictureSteps = [
    { id: '1', title: 'Shipping' },
    { id: '2', title: 'Payment' },
    { id: '3', title: 'Review' },
  ];
}
