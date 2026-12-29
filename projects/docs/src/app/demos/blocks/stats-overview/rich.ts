import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ArcStatsOverview, type StatItem } from '@arc-ng/blocks';
import { provideIcons } from '@ng-icons/core';
import { lucideBanknote, lucideHardDrive, lucideShoppingBag, lucideUsers } from '@ng-icons/lucide';

@Component({
  selector: 'app-stats-overview-rich-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ArcStatsOverview],
  providers: [provideIcons({ lucideBanknote, lucideHardDrive, lucideShoppingBag, lucideUsers })],
  host: { class: 'block w-full' },
  template: `<arc-stats-overview title="This month" appearance="cards" [stats]="stats" />`,
})
export class StatsOverviewRichExample {
  protected readonly stats: StatItem[] = [
    { id: 'revenue', label: 'Revenue', icon: 'lucideBanknote', value: 48210, format: 'currency', delta: 0.126, note: 'from last month', featured: true, color: 2, trend: [30100, 34200, 33000, 38400, 36100, 41000, 39800, 44500, 43100, 48210] },
    { id: 'orders', label: 'Orders', icon: 'lucideShoppingBag', value: 1204, delta: 0.048, note: 'from last month', chart: 'bars', color: 2, trend: [820, 900, 870, 980, 1040, 990, 1120, 1204] },
    { id: 'seats', label: 'Seats used', icon: 'lucideUsers', value: 18, note: 'of 25', limit: 25 },
    { id: 'storage', label: 'Storage in GB', icon: 'lucideHardDrive', value: 34, note: 'of 50', limit: 50, color: 3 },
  ];
}
