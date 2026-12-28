import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArcEmptyState } from '@arc-ng/blocks';
import { HlmButtonImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideReceipt } from '@ng-icons/lucide';

@Component({
  selector: 'app-empty-states-your-own-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcEmptyState, HlmButtonImports, NgIcon, RouterLink],
  providers: [provideIcons({ lucideReceipt })],
  host: { class: 'block min-w-0' },
  template: `
    <arc-empty-state title="No invoices yet" description="The first one shows up here when a customer pays.">
      <ng-template #icon><ng-icon name="lucideReceipt" class="block icon-5" /></ng-template>
      <ng-template #actions>
        <a hlmBtn size="sm" routerLink="/blocks/pricing-picker">See the plans</a>
        <a hlmBtn size="sm" variant="outline" routerLink="/docs">Read the guide</a>
      </ng-template>
    </arc-empty-state>
  `,
})
export class EmptyStatesYourOwnExample {}
