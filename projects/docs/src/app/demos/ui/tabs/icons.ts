import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HlmTabsImports } from '@arc-ng/ui';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChartColumn, lucideTable2 } from '@ng-icons/lucide';

@Component({
  selector: 'app-tabs-icons-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmTabsImports, NgIcon],
  providers: [provideIcons({ lucideChartColumn, lucideTable2 })],
  host: { class: 'flex w-full justify-center' },
  template: `
    <hlm-tabs tab="chart" class="w-full max-w-sm">
      <hlm-tabs-list aria-label="Show as">
        <button hlmTabsTrigger="chart" type="button">
          <ng-icon name="lucideChartColumn" aria-hidden="true" />
          Chart
        </button>
        <button hlmTabsTrigger="table" type="button">
          <ng-icon name="lucideTable2" aria-hidden="true" />
          Table
        </button>
      </hlm-tabs-list>
      <p hlmTabsContent="chart" class="mt-3 min-h-10 text-sm">Signups for each week.</p>
      <p hlmTabsContent="table" class="mt-3 min-h-10 text-sm">The same numbers in rows.</p>
    </hlm-tabs>
  `,
})
export class TabsIconsExample {}
