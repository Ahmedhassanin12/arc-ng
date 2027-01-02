import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChartColumn, lucideFileInput, lucideLayoutTemplate, lucideSparkles, lucideUsersRound } from '@ng-icons/lucide';
import { itemPath, itemsOf } from '../site-data';

/** What each group of Pro blocks does for an app. A test checks that no Pro block is left out. */
export const PRO_GROUPS = [
  { title: 'An AI assistant', icon: 'lucideSparkles', text: 'Chat, visible steps, and approval before it acts.', categories: ['AI'] },
  { title: 'Data people work with', icon: 'lucideChartColumn', text: 'Search, sort, drag and compare, not only look.', categories: ['Data', 'Metrics and charts'] },
  { title: 'Forms that finish', icon: 'lucideFileInput', text: 'Dates, files and long forms, step by step.', categories: ['Forms'] },
  { title: 'Accounts and teams', icon: 'lucideUsersRound', text: 'Settings, invites, roles and notifications.', categories: ['Account', 'Navigation', 'Feedback'] },
  { title: 'Launch and marketing', icon: 'lucideLayoutTemplate', text: 'Pricing comparisons, FAQs and footers.', categories: ['Marketing'] },
].map(({ categories, ...group }) => ({
  ...group,
  blocks: itemsOf('block').filter((block) => block.tier === 'pro' && categories.includes(block.category)),
}));

/** All Pro blocks, by what they do for an app. */
@Component({
  selector: 'app-pro-groups',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, RouterLink],
  providers: [provideIcons({ lucideChartColumn, lucideFileInput, lucideLayoutTemplate, lucideSparkles, lucideUsersRound })],
  host: { class: 'block' },
  template: `
    <ul class="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      @for (group of groups; track group.title) {
        <li>
          <h3 class="flex items-center gap-2.5 font-semibold">
            <ng-icon [name]="group.icon" class="icon-5 shrink-0" aria-hidden="true" />
            {{ group.title }}
          </h3>
          <p class="mt-1.5 text-sm/6 text-muted-foreground">{{ group.text }}</p>
          <ul class="mt-4 flex flex-wrap gap-2">
            @for (block of group.blocks; track block.name) {
              <li>
                <a
                  [routerLink]="path(block)"
                  class="flex h-8 items-center rounded-full border border-outline px-3 text-sm outline-none transition-colors duration-(--duration-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
                  >{{ block.title }}</a
                >
              </li>
            }
          </ul>
        </li>
      }
    </ul>
  `,
})
export class ProGroups {
  protected readonly groups = PRO_GROUPS;
  protected readonly path = itemPath;
}
